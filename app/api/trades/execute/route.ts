import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { fetchBinanceBookTicker } from '@/lib/binance/rest';
import { calculateExecutionPrice } from '@/lib/engine/slippage';
import { calculateRequiredMargin, MAX_PROP_LEVERAGE } from '@/lib/engine/margin';
import { isMarketOpen, getMarketClosedMessage } from '@/lib/engine/market-hours';
import { rateLimiter, RATE_LIMIT_PRESETS, getClientIp } from '@/lib/rate-limit';
import { sanitizeString } from '@/lib/sanitize';

const executeOrderSchema = z.object({
  accountId: z.string().uuid(),
  symbol: z.string().min(3).max(12),
  side: z.enum(['BUY', 'SELL']),
  type: z.enum(['MARKET', 'LIMIT']).default('MARKET'),
  size: z.number().positive().max(1000),
  leverage: z.number().int().min(1).max(MAX_PROP_LEVERAGE),
  clientPrice: z.number().positive().optional().nullable(),
  stopLoss: z.number().positive().optional().nullable(),
  takeProfit: z.number().positive().optional().nullable(),
});

export async function POST(req: NextRequest) {
  try {
    // 1. Rate limiting
    const ip = getClientIp(req);
    const rateCheck = rateLimiter.check(`trade_exec:${ip}`, RATE_LIMIT_PRESETS.TRADING);
    if (!rateCheck.success) {
      return NextResponse.json(
        { error: 'Order execution rate limit reached. Please wait a moment.' },
        { status: 429, headers: { 'Retry-After': String(rateCheck.reset) } }
      );
    }

    // 2. Authentication check
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    const isMockDev = process.env.NODE_ENV !== 'production' &&
      (process.env.NEXT_PUBLIC_SUPABASE_URL || '').includes('mockprojectid');

    if (!user && !isMockDev) {
      return NextResponse.json({ error: 'Unauthorized: Authentication required' }, { status: 401 });
    }

    // 3. Input validation
    const body = await req.json();
    const validation = executeOrderSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error.format() }, { status: 400 });
    }

    const { accountId, side, size, leverage, clientPrice, stopLoss, takeProfit } = validation.data;
    const symbol = sanitizeString(validation.data.symbol).replace('/', '').toUpperCase();

    // 4. Market-hours guard (block weekend/closed market execution for Forex & Gold)
    if (!isMarketOpen(symbol)) {
      return NextResponse.json(
        { error: getMarketClosedMessage(symbol) },
        { status: 400 }
      );
    }

    const admin = createAdminClient();

    // 5. Fetch and verify account ownership and status
    const { data: account, error: accError } = await admin
      .from('trading_accounts')
      .select('*')
      .eq('id', accountId)
      .single();

    if (accError || !account) {
      return NextResponse.json({ error: 'Trading account not found' }, { status: 404 });
    }

    const acc = account as any;

    if (user && acc.user_id !== user.id) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

      if (profile?.role !== 'admin') {
        return NextResponse.json({ error: 'Unauthorized: Account does not belong to user' }, { status: 403 });
      }
    }

    if (!['phase1', 'phase2', 'funded'].includes(acc.status)) {
      return NextResponse.json({
        error: `Account is not eligible to trade (current status: ${acc.status})`,
      }, { status: 400 });
    }

    // 6. Fetch live market price (fast concurrent mirrors for crypto; instant for forex/gold)
    const ticker = await fetchBinanceBookTicker(symbol, clientPrice || undefined);

    let basePrice: number;
    if (clientPrice && clientPrice > 0) {
      if (ticker && Math.abs(ticker.midPrice - clientPrice) / clientPrice < 0.05) {
        basePrice = ticker.midPrice;
      } else {
        basePrice = clientPrice;
      }
    } else {
      basePrice = ticker.midPrice;
    }

    const executionDetails = calculateExecutionPrice(side, basePrice);
    const executedPrice = executionDetails.executedPrice;

    // 7. Margin check
    const marginCalc = calculateRequiredMargin(size, executedPrice, leverage);
    if (marginCalc.requiredMargin > Number(acc.free_margin)) {
      return NextResponse.json({
        error: `Insufficient free margin. Required: $${marginCalc.requiredMargin.toFixed(2)}, Available: $${Number(acc.free_margin).toFixed(2)}`,
      }, { status: 400 });
    }

    // 8. Atomic trade execution via Supabase RPC or direct fallback
    const { data: rpcResult, error: rpcError } = await admin.rpc('execute_trade_atomic', {
      p_account_id: accountId,
      p_symbol: symbol,
      p_side: side,
      p_size: size,
      p_executed_price: executedPrice,
      p_leverage: leverage,
      p_stop_loss: stopLoss || null,
      p_take_profit: takeProfit || null,
    });

    if (rpcError) {
      const { data: order } = await admin.from('orders').insert({
        account_id: accountId,
        symbol,
        side,
        type: 'MARKET',
        requested_price: executedPrice,
        executed_price: executedPrice,
        size,
        leverage,
        stop_loss: stopLoss || null,
        take_profit: takeProfit || null,
        status: 'FILLED',
        executed_at: new Date().toISOString(),
      }).select().single();

      const { data: position } = await admin.from('positions').insert({
        account_id: accountId,
        order_id: order?.id,
        symbol,
        side,
        size,
        entry_price: executedPrice,
        current_price: executedPrice,
        leverage,
        margin: marginCalc.requiredMargin,
        stop_loss: stopLoss || null,
        take_profit: takeProfit || null,
        unrealized_pnl: 0,
      }).select().single();

      const newMarginUsed = Number(account.margin_used) + marginCalc.requiredMargin;
      await admin.from('trading_accounts').update({
        margin_used: newMarginUsed,
        free_margin: Number(account.current_equity) - newMarginUsed,
      }).eq('id', accountId);

      return NextResponse.json({
        success: true,
        orderId: order?.id,
        positionId: position?.id,
        executedPrice,
        margin: marginCalc.requiredMargin,
      });
    }

    if (!rpcResult.success) {
      return NextResponse.json({ error: rpcResult.error }, { status: 400 });
    }

    return NextResponse.json(rpcResult);
  } catch (err: any) {
    console.error('Execute order error:', err);
    return NextResponse.json({ error: 'Trade execution failed' }, { status: 500 });
  }
}
