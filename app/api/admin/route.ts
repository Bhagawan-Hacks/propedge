import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { rateLimiter, RATE_LIMIT_PRESETS, getClientIp } from '@/lib/rate-limit';
import { sanitizeString } from '@/lib/sanitize';

const adminActionSchema = z.object({
  action: z.enum(['force_pass', 'force_breach', 'reset_balance', 'approve_payout', 'reject_payout']),
  accountId: z.string().uuid().optional(),
  payoutId: z.string().uuid().optional(),
  note: z.string().max(500).optional(),
});

export async function POST(req: NextRequest) {
  try {
    // 1. Rate limiting
    const ip = getClientIp(req);
    const rateCheck = rateLimiter.check(`admin:${ip}`, RATE_LIMIT_PRESETS.ADMIN);
    if (!rateCheck.success) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429, headers: { 'Retry-After': String(rateCheck.reset) } }
      );
    }

    // 2. Authenticate session
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    const isMockDev = process.env.NODE_ENV !== 'production' &&
      (process.env.NEXT_PUBLIC_SUPABASE_URL || '').includes('mockprojectid');

    if (!user && !isMockDev) {
      return NextResponse.json({ error: 'Unauthorized: Authentication required' }, { status: 401 });
    }

    // 3. Verify Admin Role
    if (user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

      if (!profile || profile.role !== 'admin') {
        return NextResponse.json({ error: 'Forbidden: Admin privilege required' }, { status: 403 });
      }
    }

    // 4. Validate input payload
    const body = await req.json();
    const validation = adminActionSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error.format() }, { status: 400 });
    }

    const { action, accountId, payoutId, note: rawNote } = validation.data;
    const note = rawNote ? sanitizeString(rawNote) : undefined;
    const admin = createAdminClient();

    // 1. Force Pass Account
    if (action === 'force_pass') {
      if (!accountId) return NextResponse.json({ error: 'accountId is required' }, { status: 400 });

      const { data: account } = await admin
        .from('trading_accounts')
        .select('*')
        .eq('id', accountId)
        .single();

      if (!account) return NextResponse.json({ error: 'Account not found' }, { status: 404 });

      const typedAccount = account as any;
      const nextStatus = typedAccount.status === 'phase1' ? 'phase2' : 'funded';

      await admin
        .from('trading_accounts')
        .update({
          status: nextStatus,
          current_balance: Number(typedAccount.initial_balance),
          current_equity: Number(typedAccount.initial_balance),
          day_start_equity: Number(typedAccount.initial_balance),
          free_margin: Number(typedAccount.initial_balance),
          margin_used: 0,
          updated_at: new Date().toISOString(),
        })
        .eq('id', accountId);

      // Audit event
      await admin.from('rule_events').insert({
        account_id: accountId,
        event_type: 'ADMIN_FORCE_PASS',
        rule_name: `Admin Force Passed to ${nextStatus.toUpperCase()}`,
        threshold_value: 0,
        breached_value: 0,
        metadata: { adminNote: note || 'Manual override by administrator' },
      });

      return NextResponse.json({ success: true, nextStatus });
    }

    // 2. Force Breach / Fail Account
    if (action === 'force_breach') {
      if (!accountId) return NextResponse.json({ error: 'accountId is required' }, { status: 400 });

      // Auto-close any positions
      await admin.from('positions').delete().eq('account_id', accountId);

      await admin
        .from('trading_accounts')
        .update({
          status: 'breached',
          updated_at: new Date().toISOString(),
        })
        .eq('id', accountId);

      // Audit event
      await admin.from('rule_events').insert({
        account_id: accountId,
        event_type: 'ADMIN_FORCE_BREACH',
        rule_name: 'Admin Force Breached Account',
        metadata: { adminNote: note || 'Manual breach triggered by admin' },
      });

      return NextResponse.json({ success: true, status: 'breached' });
    }

    // 3. Reset Account Balance
    if (action === 'reset_balance') {
      if (!accountId) return NextResponse.json({ error: 'accountId is required' }, { status: 400 });

      const { data: account } = await admin
        .from('trading_accounts')
        .select('*')
        .eq('id', accountId)
        .single();

      if (!account) return NextResponse.json({ error: 'Account not found' }, { status: 404 });

      const typedAccount = account as any;
      await admin
        .from('trading_accounts')
        .update({
          status: 'phase1',
          current_balance: Number(typedAccount.initial_balance),
          current_equity: Number(typedAccount.initial_balance),
          day_start_equity: Number(typedAccount.initial_balance),
          free_margin: Number(typedAccount.initial_balance),
          margin_used: 0,
          trading_days_count: 0,
          updated_at: new Date().toISOString(),
        })
        .eq('id', accountId);

      return NextResponse.json({ success: true });
    }

    // 4. Approve Payout
    if (action === 'approve_payout') {
      if (!payoutId) return NextResponse.json({ error: 'payoutId is required' }, { status: 400 });

      const { data: payout } = await admin
        .from('payouts')
        .update({
          status: 'APPROVED',
          processed_at: new Date().toISOString(),
          admin_notes: note ? `Approved: ${note}` : 'Approved by admin',
        })
        .eq('id', payoutId)
        .select()
        .single();

      return NextResponse.json({ success: true, payout });
    }

    // 5. Reject Payout
    if (action === 'reject_payout') {
      if (!payoutId) return NextResponse.json({ error: 'payoutId is required' }, { status: 400 });

      const { data: payout } = await admin
        .from('payouts')
        .update({
          status: 'REJECTED',
          processed_at: new Date().toISOString(),
          admin_notes: note ? `Rejected: ${note}` : 'Rejected by admin',
        })
        .eq('id', payoutId)
        .select()
        .single();

      return NextResponse.json({ success: true, payout });
    }

    return NextResponse.json({ error: 'Invalid admin action' }, { status: 400 });
  } catch (err: any) {
    console.error('Admin API error:', err);
    return NextResponse.json({ error: 'Admin operation failed' }, { status: 500 });
  }
}
