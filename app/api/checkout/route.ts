import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { validateCoupon } from '@/lib/coupons';
import { rateLimiter, RATE_LIMIT_PRESETS, getClientIp } from '@/lib/rate-limit';
import { sanitizeString } from '@/lib/sanitize';

const checkoutSchema = z.object({
  planId: z.string().uuid(),
  couponCode: z.string().max(30).optional().nullable(),
  billingDetails: z.object({
    fullName: z.string().min(2).max(100),
    email: z.string().email().max(100),
    country: z.string().max(100).optional(),
    streetAddress: z.string().max(200).optional(),
    city: z.string().max(100).optional(),
    postalCode: z.string().max(20).optional(),
  }).optional(),
});

export async function POST(req: NextRequest) {
  try {
    // 1. Rate limiting
    const ip = getClientIp(req);
    const rateCheck = rateLimiter.check(`checkout:${ip}`, RATE_LIMIT_PRESETS.CHECKOUT);
    if (!rateCheck.success) {
      return NextResponse.json(
        { error: 'Too many checkout attempts. Please try again shortly.' },
        { status: 429, headers: { 'Retry-After': String(rateCheck.reset) } }
      );
    }

    // 2. Authentication check
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    const isMockDev = process.env.NODE_ENV !== 'production' &&
      (process.env.NEXT_PUBLIC_SUPABASE_URL || '').includes('mockprojectid');

    if (!user && !isMockDev) {
      return NextResponse.json(
        { error: 'Authentication required. Please sign in or register to purchase an evaluation account.' },
        { status: 401 }
      );
    }

    const userId = user?.id || '00000000-0000-0000-0000-000000000001';

    // 3. Input validation
    const rawBody = await req.json();
    const validation = checkoutSchema.safeParse(rawBody);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error.format() }, { status: 400 });
    }

    const { planId, billingDetails, couponCode: rawCoupon } = validation.data;
    const couponCode = rawCoupon ? sanitizeString(rawCoupon) : null;

    // 4. Fetch plan details from Supabase admin client
    const admin = createAdminClient();
    const { data: plan, error: planError } = await admin
      .from('plans')
      .select('*')
      .eq('id', planId)
      .single();

    if (planError || !plan) {
      return NextResponse.json({ error: 'Evaluation plan not found' }, { status: 404 });
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    // 5. Validate Coupon if provided
    let discountPct = 0;
    let appliedCouponCode: string | null = null;

    if (couponCode) {
      const verified = validateCoupon(couponCode);
      if (verified) {
        discountPct = verified.discountPct;
        appliedCouponCode = verified.code;
      }
    }

    const originalPrice = Number(plan.price_usd);
    const finalPrice = Math.max(0, originalPrice * (1 - discountPct / 100));

    // Generate unique account number
    const randomAccNum = `PE-${Math.floor(100000 + Math.random() * 900000)}`;

    // 6. Ensure / update profile details with sanitized billing info
    const traderName = billingDetails?.fullName 
      ? sanitizeString(billingDetails.fullName) 
      : user?.user_metadata?.full_name 
      ? sanitizeString(user.user_metadata.full_name) 
      : 'PropEdge Trader';

    const traderEmail = billingDetails?.email 
      ? sanitizeString(billingDetails.email) 
      : user?.email 
      ? sanitizeString(user.email) 
      : 'trader@propedge.test';

    await admin.from('profiles').upsert({
      id: userId,
      email: traderEmail,
      full_name: traderName,
      role: 'user', // Always ensure role is user, never allow role escalation via checkout
    });

    // 7. Provision new trading account in Phase 1
    const { data: newAccount, error: accError } = await admin
      .from('trading_accounts')
      .insert({
        user_id: userId,
        plan_id: plan.id,
        account_number: randomAccNum,
        status: 'phase1',
        initial_balance: plan.starting_balance,
        current_balance: plan.starting_balance,
        current_equity: plan.starting_balance,
        margin_used: 0,
        free_margin: plan.starting_balance,
        high_water_mark: plan.starting_balance,
        day_start_equity: plan.starting_balance,
        trading_days_count: 0,
      })
      .select()
      .single();

    if (accError) {
      console.error('Account provisioning error:', accError);
      return NextResponse.json({ error: 'Failed to provision trading account' }, { status: 500 });
    }

    // 8. Record order payment in payments table
    await admin.from('payments').insert({
      user_id: userId,
      plan_id: plan.id,
      amount: finalPrice,
      currency: 'usd',
      status: 'SUCCEEDED',
      stripe_session_id: `order_${appliedCouponCode ? appliedCouponCode + '_' : ''}${Date.now()}`,
    });

    return NextResponse.json({
      success: true,
      accountNumber: randomAccNum,
      finalAmount: finalPrice,
      discountApplied: discountPct,
      url: `${appUrl}/checkout/success?account_number=${encodeURIComponent(randomAccNum)}`,
    });
  } catch (error: any) {
    console.error('Checkout error:', error);
    return NextResponse.json({ error: 'Checkout failed' }, { status: 500 });
  }
}
