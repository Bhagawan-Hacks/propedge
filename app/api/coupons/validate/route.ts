import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { validateCoupon } from '@/lib/coupons';
import { rateLimiter, RATE_LIMIT_PRESETS, getClientIp } from '@/lib/rate-limit';
import { sanitizeString } from '@/lib/sanitize';

const couponValidateSchema = z.object({
  code: z.string().min(1).max(30),
});

export async function POST(req: NextRequest) {
  try {
    // Rate limit to prevent brute force discovery of coupon codes
    const ip = getClientIp(req);
    const rateCheck = rateLimiter.check(`coupon:${ip}`, RATE_LIMIT_PRESETS.COUPON);
    if (!rateCheck.success) {
      return NextResponse.json(
        { valid: false, error: 'Too many coupon attempts. Please try again shortly.' },
        { status: 429, headers: { 'Retry-After': String(rateCheck.reset) } }
      );
    }

    const body = await req.json();
    const validation = couponValidateSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ valid: false, error: 'Please enter a valid coupon code.' }, { status: 400 });
    }

    const cleanCode = sanitizeString(validation.data.code);
    const coupon = validateCoupon(cleanCode);

    if (!coupon) {
      return NextResponse.json({ valid: false, error: 'Invalid or expired coupon code.' }, { status: 404 });
    }

    return NextResponse.json({
      valid: true,
      coupon: {
        code: coupon.code,
        discountPct: coupon.discountPct,
        description: coupon.description,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ valid: false, error: 'Failed to validate coupon' }, { status: 500 });
  }
}
