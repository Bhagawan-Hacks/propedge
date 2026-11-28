'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  TrendingUp, 
  ShieldCheck, 
  Zap, 
  Award, 
  ArrowRight, 
  Check, 
  DollarSign, 
  Clock, 
  Scale, 
  Globe, 
  HelpCircle,
  Activity,
  CheckCircle2,
  ChevronDown,
  Sparkles,
  Flame,
  Star,
  Users,
  LineChart,
  BookOpen,
  Send,
  MessageCircle,
  X,
  CreditCard,
  Layers,
  Lock,
  ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

// Challenge account tiers
interface AccountTier {
  size: number;
  label: string;
  price: number;
  discountPrice: number;
  phase1Target: string;
  phase2Target: string;
  maxDailyLoss: string;
  maxTotalLoss: string;
  leverage: string;
  minTradingDays: string;
  refund: string;
}

const ACCOUNT_TIERS: AccountTier[] = [
  { size: 5000, label: '$5,000', price: 39, discountPrice: 31, phase1Target: '$400 (8%)', phase2Target: '$250 (5%)', maxDailyLoss: '$250 (5%)', maxTotalLoss: '$500 (10%)', leverage: '1:20', minTradingDays: '0 Days', refund: '100% on 1st Payout' },
  { size: 10000, label: '$10,000', price: 69, discountPrice: 55, phase1Target: '$800 (8%)', phase2Target: '$500 (5%)', maxDailyLoss: '$500 (5%)', maxTotalLoss: '$1,000 (10%)', leverage: '1:20', minTradingDays: '0 Days', refund: '100% on 1st Payout' },
  { size: 25000, label: '$25,000', price: 149, discountPrice: 119, phase1Target: '$2,000 (8%)', phase2Target: '$1,250 (5%)', maxDailyLoss: '$1,250 (5%)', maxTotalLoss: '$2,500 (10%)', leverage: '1:20', minTradingDays: '0 Days', refund: '100% on 1st Payout' },
  { size: 50000, label: '$50,000', price: 269, discountPrice: 215, phase1Target: '$4,000 (8%)', phase2Target: '$2,500 (5%)', maxDailyLoss: '$2,500 (5%)', maxTotalLoss: '$5,000 (10%)', leverage: '1:20', minTradingDays: '0 Days', refund: '100% on 1st Payout' },
  { size: 100000, label: '$100,000', price: 449, discountPrice: 359, phase1Target: '$8,000 (8%)', phase2Target: '$5,000 (5%)', maxDailyLoss: '$5,000 (5%)', maxTotalLoss: '$10,000 (10%)', leverage: '1:20', minTradingDays: '0 Days', refund: '100% on 1st Payout' },
  { size: 200000, label: '$200,000', price: 849, discountPrice: 679, phase1Target: '$16,000 (8%)', phase2Target: '$10,000 (5%)', maxDailyLoss: '$10,000 (5%)', maxTotalLoss: '$20,000 (10%)', leverage: '1:20', minTradingDays: '0 Days', refund: '100% on 1st Payout' },
];

const REWARDS = [
  { initials: 'MB', name: 'Marcus B.', country: 'United States', account: '$100,000 Funded', payout: '$8,420.00', date: 'Yesterday', certId: 'PE-CERT-9041' },
  { initials: 'AS', name: 'Aarav S.', country: 'India', account: '$50,000 Funded', payout: '$4,180.50', date: '2 days ago', certId: 'PE-CERT-9038' },
  { initials: 'OT', name: 'Oliver T.', country: 'United Kingdom', account: '$200,000 Funded', payout: '$16,940.00', date: '3 days ago', certId: 'PE-CERT-9034' },
  { initials: 'SK', name: 'Sven K.', country: 'Germany', account: '$100,000 Funded', payout: '$9,210.00', date: '4 days ago', certId: 'PE-CERT-9029' },
  { initials: 'TM', name: 'Tariq M.', country: 'United Arab Emirates', account: '$200,000 Funded', payout: '$18,450.00', date: '5 days ago', certId: 'PE-CERT-9025' },
];

const TESTIMONIALS = [
  { initials: 'DK', name: 'David K.', location: 'London, UK', account: '$100K Master Account', quote: 'PropEdge has the most transparent daily loss calculation in the industry. Received my $7,400 payout in under 90 minutes via USDT.', rating: 5 },
  { initials: 'JR', name: 'Julian R.', location: 'Frankfurt, DE', account: '$200K Master Account', quote: 'The TradingView terminal integration is unbeatable. No slippage spikes during volatile US session crypto opens.', rating: 5 },
  { initials: 'EL', name: 'Elena L.', location: 'Madrid, ES', account: '$50K Master Account', quote: 'Passed Phase 1 and Phase 2 with zero stress because there are no arbitrary time limits. Customer support on Discord is 10/10.', rating: 5 },
  { initials: 'AM', name: 'Ahmed M.', location: 'Dubai, UAE', account: '$200K Master Account', quote: 'Fee was 100% refunded with my first payout. Scaling plan gives me confidence to make this my primary income source.', rating: 5 },
  { initials: 'SL', name: 'Sam L.', location: 'Toronto, CA', account: '$100K Master Account', quote: 'Bi-weekly on-demand payouts and clean dashboard rules progress tracker make this the best prop firm in 2026.', rating: 5 },
  { initials: 'CW', name: 'Chen W.', location: 'Singapore', account: '$50K Master Account', quote: 'Smooth onboarding, instant simulated credentials, and zero hidden restrictions on weekend trading.', rating: 5 },
];

const FAQS = [
  {
    q: 'How does the PropEdge evaluation process work?',
    a: 'Our evaluation is structured across two phases. In Phase 1, you reach an 8% simulated profit target. In Phase 2, you confirm consistency with a 5% target. Once achieved while respecting the 5% daily loss and 10% maximum total drawdown, you earn a simulated Master Account with up to 100% profit split.',
  },
  {
    q: 'Are there any time limits or minimum trading days?',
    a: 'There are ZERO time limits on our evaluation challenges. You can take as many days, weeks, or months as you need without forced trading pressure. Minimum trading days is 0 days — if you hit targets responsibly, you advance immediately.',
  },
  {
    q: 'How is the 5% maximum daily loss calculated?',
    a: 'The daily loss limit is calculated using your equity at 00:00:00 UTC at the beginning of each trading day. Your equity cannot drop below 95% of that day-start equity at any point during that 24-hour cycle.',
  },
  {
    q: 'When and how do I receive my payouts?',
    a: 'Traders can request payouts directly from their dashboard on-demand as soon as 14 days after their first trade on a funded account. All payouts are reviewed and disbursed rapidly in under 2 hours via Crypto (USDT, USDC, BTC) or Direct Bank Transfer.',
  },
  {
    q: 'Is my challenge fee really 100% refundable?',
    a: 'Yes! Your initial evaluation fee is 100% refunded directly back to you on your very first successful payout withdrawal.',
  },
  {
    q: 'Can I trade crypto during weekends and hold over news?',
    a: 'Yes, 24/7 weekend crypto trading is fully supported with live Binance depth feeds. Holding trades through high-impact news events is allowed.',
  },
];

export default function HomePage() {
  const [selectedTier, setSelectedTier] = useState<number>(100000);
  const [faqOpen, setFaqOpen] = useState<number | null>(0);
  const [cookieDismissed, setCookieDismissed] = useState(false);
  const [heroCountdown, setHeroCountdown] = useState({ days: 3, hours: 14, minutes: 28, seconds: 45 });

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroCountdown((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const activeTierData = ACCOUNT_TIERS.find((t) => t.size === selectedTier) || ACCOUNT_TIERS[4];

  return (
    <div className="flex-1 flex flex-col bg-[#08090c] text-slate-100 overflow-x-hidden">
      {/* SECTION 3: HERO SECTION WITH FLOATING PROMO BOX */}
      <section className="relative pt-16 pb-20 md:pt-24 md:pb-28 overflow-hidden border-b border-[#1b202c]">
        {/* Soft cosmic atmospheric glows (no photos of people) */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-[radial-gradient(ellipse_at_center,rgba(212,255,0,0.12)_0%,rgba(139,92,246,0.08)_40%,transparent_70%)] pointer-events-none blur-3xl" />
        <div className="absolute top-12 left-10 w-72 h-72 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-24 right-10 w-80 h-80 bg-[#d4ff00]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="container mx-auto px-4 relative z-10 flex flex-col items-center text-center">
          {/* Top Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#131620] border border-[#232938] text-xs font-semibold mb-6 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-[#d4ff00] animate-pulse" />
            <span className="text-slate-300">Special Promotion</span>
            <span className="text-slate-600">|</span>
            <span className="text-[#d4ff00] font-bold">20% Off All Tiers</span>
          </div>

          {/* Heading */}
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-white max-w-4xl leading-[1.1] mb-6">
            Black Friday Is Here.<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-[#d4ff00]">
              Trade Up To $200,000
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-400 max-w-2xl leading-relaxed mb-10">
            Pass our institutional evaluation phases and trade with funded capital. Zero time limits, on-demand payouts in under 2 hours, and an <strong className="text-white">80% to 100% profit split</strong>.
          </p>

          {/* FLOATING PROMO CARD (Matches the center card in the screenshot) */}
          <div className="w-full max-w-md rounded-2xl bg-[#11131a] border-2 border-[#d4ff00] p-6 shadow-[0_0_50px_rgba(212,255,0,0.25)] relative overflow-hidden transition-transform duration-300 hover:scale-[1.01]">
            <div className="absolute top-0 right-0 bg-[#d4ff00] text-[#08090c] text-[10px] font-black uppercase px-3 py-1 rounded-bl-xl tracking-wider">
              Limited Time
            </div>

            <div className="text-center space-y-3">
              <div className="text-xl sm:text-2xl font-black text-white tracking-wide">
                BLACK FRIDAY <span className="text-[#d4ff00]">20% OFF</span>
              </div>
              <p className="text-xs text-slate-400">
                Apply coupon code <span className="font-mono text-[#d4ff00] font-bold bg-[#1a1e28] px-2 py-0.5 rounded border border-[#d4ff00]/20">PROPEDGE20</span> on any account tier
              </p>

              {/* Countdown boxes */}
              <div className="grid grid-cols-4 gap-2 pt-2">
                <div className="bg-[#171a24] rounded-xl p-2.5 border border-[#232a38]">
                  <div className="text-xl font-black text-white font-mono">{String(heroCountdown.days).padStart(2, '0')}</div>
                  <div className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold">Days</div>
                </div>
                <div className="bg-[#171a24] rounded-xl p-2.5 border border-[#232a38]">
                  <div className="text-xl font-black text-white font-mono">{String(heroCountdown.hours).padStart(2, '0')}</div>
                  <div className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold">Hours</div>
                </div>
                <div className="bg-[#171a24] rounded-xl p-2.5 border border-[#232a38]">
                  <div className="text-xl font-black text-white font-mono">{String(heroCountdown.minutes).padStart(2, '0')}</div>
                  <div className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold">Mins</div>
                </div>
                <div className="bg-[#171a24] rounded-xl p-2.5 border border-[#232a38]">
                  <div className="text-xl font-black text-[#d4ff00] font-mono">{String(heroCountdown.seconds).padStart(2, '0')}</div>
                  <div className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold">Secs</div>
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-2">
                <Link href="/#challenges">
                  <Button 
                    size="lg"
                    className="w-full rounded-xl bg-[#d4ff00] hover:bg-[#b8e600] text-[#08090c] font-black text-sm py-6 shadow-[0_0_30px_rgba(212,255,0,0.35)] transition-all active:scale-[0.98]"
                  >
                    BUY NOW
                    <ArrowRight className="h-4 w-4 ml-1.5 text-[#08090c]" />
                  </Button>
                </Link>
              </div>

              <div className="flex items-center justify-center gap-4 text-[11px] text-slate-400 pt-1">
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#d4ff00]" /> 100% Refundable
                </span>
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#d4ff00]" /> Zero Time Limits
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: METRICS & STATS BAR */}
      <section className="py-8 bg-[#0b0d13] border-b border-[#1b202c]">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6 text-center">
            <div className="space-y-1">
              <div className="text-2xl sm:text-3xl font-black text-white font-mono">$2.45M+</div>
              <div className="text-xs text-slate-400 font-medium">Disbursed to Traders</div>
            </div>
            <div className="space-y-1">
              <div className="text-2xl sm:text-3xl font-black text-[#d4ff00] font-mono">&lt; 2 Hours</div>
              <div className="text-xs text-slate-400 font-medium">Average Payout Time</div>
            </div>
            <div className="space-y-1">
              <div className="text-2xl sm:text-3xl font-black text-white font-mono">140+</div>
              <div className="text-xs text-slate-400 font-medium">Countries Supported</div>
            </div>
            <div className="space-y-1">
              <div className="text-2xl sm:text-3xl font-black text-emerald-400 font-mono">100%</div>
              <div className="text-xs text-slate-400 font-medium">Refundable Fee</div>
            </div>
            <div className="col-span-2 md:col-span-1 space-y-1 flex flex-col items-center justify-center">
              <div className="flex items-center gap-1 text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <div className="text-xs text-slate-400 font-medium">4.8 / 5 Trader Rating</div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: REAL TRADERS. REAL REWARDS (Payout Certificates & Rewards) */}
      <section className="py-20 border-b border-[#1b202c] relative">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-3 mb-12">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#131620] border border-[#232938] text-[11px] font-semibold text-[#d4ff00]">
              <Award className="h-3.5 w-3.5 text-[#d4ff00]" />
              Verified Performance
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Real Traders. Real Rewards.
            </h2>
            <p className="text-sm text-slate-400 max-w-xl mx-auto">
              Inspect recent payouts and certified simulated master allocations disbursed to disciplined traders worldwide.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {REWARDS.map((r, i) => (
              <div 
                key={i} 
                className="rounded-2xl bg-[#11131a] border border-[#1f2432] p-5 flex flex-col justify-between hover:border-[#d4ff00]/40 transition group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    {/* Abstract Initials Avatar (No photos of people) */}
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-[#1a202c] to-[#252d3d] border border-[#2a3446] flex items-center justify-center font-bold text-xs text-[#d4ff00] font-mono group-hover:border-[#d4ff00]/50 transition">
                      {r.initials}
                    </div>
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 font-bold">
                      Verified Paid
                    </span>
                  </div>

                  <div>
                    <div className="font-bold text-white text-sm">{r.name}</div>
                    <div className="text-xs text-slate-400">{r.country}</div>
                  </div>

                  <div className="pt-2 border-t border-[#1a1f2b]">
                    <div className="text-[10px] uppercase font-mono text-slate-500">Tier</div>
                    <div className="text-xs font-semibold text-slate-200">{r.account}</div>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-[#1a1f2b] flex items-baseline justify-between">
                  <span className="text-xs text-slate-400">Reward</span>
                  <span className="text-base font-black text-white font-mono">{r.payout}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6: HOW TO GET STARTED? 3 STEP CARDS */}
      <section id="how-it-works" className="py-20 border-b border-[#1b202c] relative">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-3 mb-14">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#131620] border border-[#232938] text-[11px] font-semibold text-[#d4ff00]">
              <Sparkles className="h-3.5 w-3.5 text-[#d4ff00]" />
              Evaluation Blueprint
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              How to Get Started?
            </h2>
            <p className="text-sm text-slate-400 max-w-xl mx-auto">
              Follow our simple three-step evaluation path to unlock institutional simulated capital.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Step 1: Purple card */}
            <div className="relative rounded-2xl bg-gradient-to-b from-[#151128] to-[#0e0e17] border border-violet-500/30 p-7 space-y-5 hover:border-violet-500/60 transition group shadow-[0_0_40px_rgba(139,92,246,0.12)]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-black text-violet-400 bg-violet-500/10 px-3 py-1 rounded-full border border-violet-500/30">
                  STEP 01
                </span>
                <Sparkles className="h-5 w-5 text-violet-400" />
              </div>

              <div className="space-y-2">
                <h3 className="text-xl font-extrabold text-white">Choose Your Account</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Select your preferred challenge capital between $5,000 and $200,000. Instant simulated credentials delivered directly upon checkout.
                </p>
              </div>

              <ul className="space-y-2 text-xs text-slate-300 pt-2 border-t border-violet-500/20">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-violet-400" /> 100% Refundable Evaluation Fee
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-violet-400" /> 1:20 Notional Leverage
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-violet-400" /> Instant Account Activation
                </li>
              </ul>
            </div>

            {/* Step 2: Cyan/Emerald card */}
            <div className="relative rounded-2xl bg-gradient-to-b from-[#0e2124] to-[#0a1417] border border-cyan-500/30 p-7 space-y-5 hover:border-cyan-500/60 transition group shadow-[0_0_40px_rgba(6,182,212,0.12)]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-black text-cyan-400 bg-cyan-500/10 px-3 py-1 rounded-full border border-cyan-500/30">
                  STEP 02
                </span>
                <Activity className="h-5 w-5 text-cyan-400" />
              </div>

              <div className="space-y-2">
                <h3 className="text-xl font-extrabold text-white">Complete Evaluation</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Hit the 8% target in Phase 1 and 5% in Phase 2 while respecting the 5% daily and 10% maximum drawdown limits with zero time constraints.
                </p>
              </div>

              <ul className="space-y-2 text-xs text-slate-300 pt-2 border-t border-cyan-500/20">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-cyan-400" /> Zero Minimum Trading Days
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-cyan-400" /> No Arbitrary Time Deadlines
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-cyan-400" /> Live Binance & Forex Liquidity
                </li>
              </ul>
            </div>

            {/* Step 3: Magenta/Neon card */}
            <div className="relative rounded-2xl bg-gradient-to-b from-[#251020] to-[#120a11] border border-rose-500/30 p-7 space-y-5 hover:border-rose-500/60 transition group shadow-[0_0_40px_rgba(244,63,94,0.12)]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-black text-rose-400 bg-rose-500/10 px-3 py-1 rounded-full border border-rose-500/30">
                  STEP 03
                </span>
                <Award className="h-5 w-5 text-rose-400" />
              </div>

              <div className="space-y-2">
                <h3 className="text-xl font-extrabold text-white">Earn & Scale Capital</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Advance to your Master Account. Keep up to 100% profit split, receive rapid on-demand payouts, and scale up to $2,000,000 capital.
                </p>
              </div>

              <ul className="space-y-2 text-xs text-slate-300 pt-2 border-t border-rose-500/20">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-rose-400" /> Up to 100% Performance Profit Split
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-rose-400" /> On-Demand Bi-Weekly Payouts
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-rose-400" /> Scale Account Every 10% Gain
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: WHY CHOOSE PROPEDGE? (3 ICON COLUMNS) */}
      <section id="why-us" className="py-20 border-b border-[#1b202c] relative bg-[#0b0d13]">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-3 mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Why Traders Choose <span className="text-[#d4ff00]">PropEdge</span>
            </h2>
            <p className="text-sm text-slate-400 max-w-xl mx-auto">
              Built by traders for traders. We eliminated punitive rules to help strategy execution thrive.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center max-w-5xl mx-auto">
            {/* Feature 1 */}
            <div className="flex flex-col items-center space-y-4 p-6 rounded-2xl bg-[#11131a] border border-[#1f2432] hover:border-[#d4ff00]/30 transition">
              <div className="h-16 w-16 rounded-2xl bg-[#d4ff00]/10 border border-[#d4ff00]/30 flex items-center justify-center text-[#d4ff00] shadow-[0_0_25px_rgba(212,255,0,0.2)]">
                <Clock className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-black text-white uppercase tracking-wide">NO TIME LIMITS</h3>
              <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
                Pass within 3 days or take 6 months. There are zero expiry clocks or monthly renewal fees while completing your challenge.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="flex flex-col items-center space-y-4 p-6 rounded-2xl bg-[#11131a] border border-[#1f2432] hover:border-[#d4ff00]/30 transition">
              <div className="h-16 w-16 rounded-2xl bg-[#d4ff00]/10 border border-[#d4ff00]/30 flex items-center justify-center text-[#d4ff00] shadow-[0_0_25px_rgba(212,255,0,0.2)]">
                <DollarSign className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-black text-white uppercase tracking-wide">100% REFUND</h3>
              <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
                Every dollar paid for your evaluation challenge is credited directly into your account on your first verified payout.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="flex flex-col items-center space-y-4 p-6 rounded-2xl bg-[#11131a] border border-[#1f2432] hover:border-[#d4ff00]/30 transition">
              <div className="h-16 w-16 rounded-2xl bg-[#d4ff00]/10 border border-[#d4ff00]/30 flex items-center justify-center text-[#d4ff00] shadow-[0_0_25px_rgba(212,255,0,0.2)]">
                <TrendingUp className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-black text-white uppercase tracking-wide">UP TO 100% PROFIT SPLIT</h3>
              <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
                Start at an 80% split and scale up to 100% as you demonstrate consistency. Payouts processed in under 2 hours.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 8: SCROLLING MARQUEE BANNER */}
      <div className="py-4 bg-[#10131b] border-y border-[#1f2432] overflow-hidden whitespace-nowrap">
        <div className="inline-flex items-center gap-8 animate-marquee text-xs font-black uppercase tracking-wider text-[#d4ff00]">
          <span>⚡ EAS & ALGORITHMS ALLOWED</span>
          <span className="text-slate-600">•</span>
          <span>WITHDRAWAL ON DEMAND</span>
          <span className="text-slate-600">•</span>
          <span>UP TO 100% PROFIT SPLIT</span>
          <span className="text-slate-600">•</span>
          <span>ZERO ARBITRARY TIME LIMITS</span>
          <span className="text-slate-600">•</span>
          <span>WEEKEND CRYPTO TRADING</span>
          <span className="text-slate-600">•</span>
          <span>SCALE CAPITAL TO $2,000,000</span>
          <span className="text-slate-600">•</span>
          <span>100% REFUNDABLE EVALUATION FEE</span>
          <span className="text-slate-600">•</span>
          <span>INSTITUTIONAL BINANCE DEPTH</span>
          <span className="text-slate-600">•</span>
          <span>TRADINGVIEW NATIVE CHARTS</span>
          <span className="text-slate-600">•</span>
          <span>⚡ EAS & ALGORITHMS ALLOWED</span>
          <span className="text-slate-600">•</span>
          <span>WITHDRAWAL ON DEMAND</span>
          <span className="text-slate-600">•</span>
          <span>UP TO 100% PROFIT SPLIT</span>
        </div>
      </div>

      {/* SECTION 9: TESTIMONIALS (INITIALS AVATARS, NO PHOTOS OF PEOPLE) */}
      <section className="py-20 border-b border-[#1b202c]">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-3 mb-14">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#131620] border border-[#232938] text-[11px] font-semibold text-[#d4ff00]">
              <Users className="h-3.5 w-3.5 text-[#d4ff00]" />
              Trader Feedback
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Backed by Funded Traders
            </h2>
            <p className="text-sm text-slate-400 max-w-xl mx-auto">
              Hear directly from community members executing strategies daily on our platform.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, idx) => (
              <div 
                key={idx}
                className="rounded-2xl bg-[#11131a] border border-[#1f2432] p-6 space-y-4 hover:border-[#d4ff00]/30 transition"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    {/* Initials Avatar */}
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-[#1b202c] to-[#242b3a] border border-[#2b3548] flex items-center justify-center font-bold text-xs text-[#d4ff00] font-mono">
                      {t.initials}
                    </div>
                    <div>
                      <div className="font-bold text-white text-sm">{t.name}</div>
                      <div className="text-[11px] text-slate-400">{t.location}</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono bg-[#141822] text-[#d4ff00] px-2 py-0.5 rounded border border-[#d4ff00]/20 font-bold">
                    {t.account}
                  </span>
                </div>

                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(t.rating)].map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  ))}
                </div>

                <p className="text-xs text-slate-300 leading-relaxed italic">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 10: CHALLENGE PLANS & INTERACTIVE RULES TABLE */}
      <section id="challenges" className="py-20 border-b border-[#1b202c] bg-[#0b0d13]">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-3 mb-12">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#131620] border border-[#232938] text-[11px] font-semibold text-[#d4ff00]">
              <Scale className="h-3.5 w-3.5 text-[#d4ff00]" />
              Evaluation Tiers
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Check Out Our Challenges
            </h2>
            <p className="text-sm text-slate-400 max-w-xl mx-auto">
              Select your simulated account capital to inspect trading parameters and discount fees.
            </p>
          </div>

          {/* Account size selector tabs */}
          <div className="flex items-center justify-center gap-2 overflow-x-auto pb-4 max-w-3xl mx-auto mb-8">
            {ACCOUNT_TIERS.map((tier) => (
              <button
                key={tier.size}
                onClick={() => setSelectedTier(tier.size)}
                className={`px-4 py-2.5 rounded-xl font-mono text-xs font-black transition-all whitespace-nowrap border ${
                  selectedTier === tier.size
                    ? 'bg-[#d4ff00] text-[#08090c] border-[#d4ff00] shadow-[0_0_20px_rgba(212,255,0,0.35)] scale-105'
                    : 'bg-[#11131a] text-slate-300 border-[#1f2432] hover:border-slate-600 hover:text-white'
                }`}
              >
                {tier.label}
              </button>
            ))}
          </div>

          {/* Interactive Rules Table (Matches the screenshot layout) */}
          <div className="max-w-4xl mx-auto rounded-2xl bg-[#11131a] border border-[#1f2432] overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-[#1f2432] flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#141722]">
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase font-semibold">Selected Challenge Tier</span>
                <div className="text-2xl font-black text-white font-mono">{activeTierData.label} Simulated Capital</div>
              </div>
              <div className="flex items-baseline gap-3">
                <span className="text-sm text-slate-400 line-through font-mono">${activeTierData.price}</span>
                <span className="text-3xl font-black text-[#d4ff00] font-mono">${activeTierData.discountPrice}</span>
                <span className="text-[10px] bg-[#d4ff00]/15 text-[#d4ff00] px-2 py-0.5 rounded-full font-bold uppercase">
                  20% Off
                </span>
              </div>
            </div>

            {/* Rules rows */}
            <div className="divide-y divide-[#1b202c] text-xs font-mono">
              <div className="p-4 flex items-center justify-between hover:bg-[#141722]/50 transition">
                <span className="text-slate-400 font-sans font-medium">Phase 1 Target</span>
                <span className="font-bold text-white">{activeTierData.phase1Target}</span>
              </div>
              <div className="p-4 flex items-center justify-between hover:bg-[#141722]/50 transition">
                <span className="text-slate-400 font-sans font-medium">Phase 2 Target</span>
                <span className="font-bold text-white">{activeTierData.phase2Target}</span>
              </div>
              <div className="p-4 flex items-center justify-between hover:bg-[#141722]/50 transition">
                <span className="text-slate-400 font-sans font-medium">Daily Loss Limit (Equity Based)</span>
                <span className="font-bold text-rose-400">{activeTierData.maxDailyLoss}</span>
              </div>
              <div className="p-4 flex items-center justify-between hover:bg-[#141722]/50 transition">
                <span className="text-slate-400 font-sans font-medium">Maximum Total Drawdown</span>
                <span className="font-bold text-rose-400">{activeTierData.maxTotalLoss}</span>
              </div>
              <div className="p-4 flex items-center justify-between hover:bg-[#141722]/50 transition">
                <span className="text-slate-400 font-sans font-medium">Notional Leverage</span>
                <span className="font-bold text-white">{activeTierData.leverage}</span>
              </div>
              <div className="p-4 flex items-center justify-between hover:bg-[#141722]/50 transition">
                <span className="text-slate-400 font-sans font-medium">Minimum Trading Days</span>
                <span className="font-bold text-emerald-400">{activeTierData.minTradingDays}</span>
              </div>
              <div className="p-4 flex items-center justify-between hover:bg-[#141722]/50 transition">
                <span className="text-slate-400 font-sans font-medium">Refundable Evaluation Fee</span>
                <span className="font-bold text-emerald-400">{activeTierData.refund}</span>
              </div>
            </div>

            {/* Table Footer CTA */}
            <div className="p-6 bg-[#0e1017] border-t border-[#1f2432] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-slate-400 text-center sm:text-left">
                Apply coupon code <span className="text-[#d4ff00] font-mono font-bold">PROPEDGE20</span> for 20% discount.
              </div>
              <Link href="/pricing">
                <Button 
                  size="lg"
                  className="rounded-xl bg-[#d4ff00] hover:bg-[#b8e600] text-[#08090c] font-black text-xs px-8 shadow-[0_0_25px_rgba(212,255,0,0.35)] transition-transform active:scale-95"
                >
                  START {activeTierData.label} EVALUATION
                  <ArrowRight className="h-4 w-4 ml-1.5 text-[#08090c]" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 11: PROMO BANNER ($200K CHALLENGE TIER) */}
      <section className="py-12 border-b border-[#1b202c]">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="rounded-2xl bg-gradient-to-r from-[#17132a] via-[#101423] to-[#121c16] border border-violet-500/30 p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-[0_0_40px_rgba(139,92,246,0.15)]">
            <div className="space-y-2 text-center md:text-left">
              <span className="text-[10px] font-mono uppercase bg-[#d4ff00]/15 text-[#d4ff00] px-2.5 py-0.5 rounded font-black border border-[#d4ff00]/30">
                Flagship Master Account
              </span>
              <h3 className="text-2xl sm:text-3xl font-black text-white">$200,000 Challenge Allocation</h3>
              <p className="text-xs text-slate-400 max-w-md">
                Get full access to the largest challenge tier. Scale up to $2,000,000 capital and unlock instant bi-weekly on-demand payouts.
              </p>
            </div>
            <Link href="/pricing" className="shrink-0">
              <Button 
                size="lg"
                className="rounded-xl bg-[#d4ff00] hover:bg-[#b8e600] text-[#08090c] font-black text-xs px-6 shadow-[0_0_20px_rgba(212,255,0,0.35)]"
              >
                CLAIM $200K ACCOUNT
                <ArrowRight className="h-4 w-4 ml-1.5 text-[#08090c]" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 12: TRADING PLATFORMS & DASHBOARD MOCKUP */}
      <section className="py-20 border-b border-[#1b202c] relative">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Content */}
            <div className="lg:col-span-5 space-y-6">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#131620] border border-[#232938] text-[11px] font-semibold text-[#d4ff00]">
                <LineChart className="h-3.5 w-3.5 text-[#d4ff00]" />
                Institutional Engine
              </div>

              <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                Trading Platform Designed for Edge
              </h2>

              <p className="text-sm text-slate-400 leading-relaxed">
                Connect directly to TradingView technical charting, live Binance public depth feeds, and zero-trust execution verification.
              </p>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-[#141822] border border-[#232938] text-[#d4ff00] shrink-0 mt-0.5">
                    <Activity className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">Live Binance Order Book Feeds</h4>
                    <p className="text-xs text-slate-400">Millisecond price verification preventing artificial slippage or platform spreads.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-[#141822] border border-[#232938] text-[#d4ff00] shrink-0 mt-0.5">
                    <Layers className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">TradingView Advanced Charting</h4>
                    <p className="text-xs text-slate-400">Over 100+ native indicators, full drawing suite, and multi-timeframe analysis.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-[#141822] border border-[#232938] text-[#d4ff00] shrink-0 mt-0.5">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">Automated Risk Engine</h4>
                    <p className="text-xs text-slate-400">Clear real-time tracking of daily drawdown boundaries and profit target milestones.</p>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <Link href="/terminal">
                  <Button 
                    className="rounded-xl bg-[#d4ff00] hover:bg-[#b8e600] text-[#08090c] font-black text-xs px-6 shadow-[0_0_20px_rgba(212,255,0,0.35)]"
                  >
                    LAUNCH WEB TERMINAL
                    <ArrowRight className="h-3.5 w-3.5 ml-1.5 text-[#08090c]" />
                  </Button>
                </Link>
              </div>
            </div>

            {/* Right: Modern Terminal Mockup (No photos) */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl bg-[#0f121a] border border-[#232938] p-4 shadow-2xl relative overflow-hidden">
                <div className="flex items-center justify-between pb-3 border-b border-[#1f2432] text-xs font-mono text-slate-400">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    <span className="font-bold text-white ml-2">PropEdge Web Terminal</span>
                  </div>
                  <span className="text-[#d4ff00] text-[11px] font-bold">XAUUSD • 3,652.32</span>
                </div>

                {/* Simulated Chart preview */}
                <div className="h-64 sm:h-80 w-full bg-[#131722] rounded-xl my-3 p-4 flex flex-col justify-between border border-[#1b202c] relative">
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                    <div className="flex items-center gap-2">
                      <span className="bg-[#1e222d] text-white px-2 py-0.5 rounded font-bold">5m</span>
                      <span>O: 3,645.58</span>
                      <span>H: 3,652.32</span>
                      <span>L: 3,645.58</span>
                      <span className="text-emerald-400 font-bold">C: 3,652.32 (+2.41%)</span>
                    </div>
                    <span className="text-emerald-400">● Live Feed</span>
                  </div>

                  {/* Visual Candlestick Bars */}
                  <div className="flex items-end justify-between h-44 px-4 pt-4">
                    <div className="w-2.5 bg-rose-500/80 h-16 rounded-sm" />
                    <div className="w-2.5 bg-rose-500/80 h-28 rounded-sm" />
                    <div className="w-2.5 bg-emerald-500/80 h-20 rounded-sm" />
                    <div className="w-2.5 bg-rose-500/80 h-32 rounded-sm" />
                    <div className="w-2.5 bg-emerald-500/80 h-24 rounded-sm" />
                    <div className="w-2.5 bg-emerald-500/80 h-36 rounded-sm" />
                    <div className="w-2.5 bg-rose-500/80 h-14 rounded-sm" />
                    <div className="w-2.5 bg-emerald-500/80 h-40 rounded-sm" />
                    <div className="w-2.5 bg-emerald-500/80 h-32 rounded-sm" />
                    <div className="w-2.5 bg-emerald-500/80 h-44 rounded-sm" />
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono border-t border-[#1f2432] pt-2">
                    <span>14:00</span>
                    <span>16:00</span>
                    <span>18:00</span>
                    <span>20:00</span>
                    <span>22:00</span>
                  </div>
                </div>

                {/* Bottom position bar preview */}
                <div className="rounded-xl bg-[#141822] p-2.5 border border-[#1f2432] flex items-center justify-between text-xs font-mono">
                  <div className="flex items-center gap-2">
                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold text-[10px]">
                      LONG 1.00 XAUUSD
                    </span>
                    <span className="text-slate-400">Entry: $3,640.20</span>
                  </div>
                  <div className="text-emerald-400 font-black">+$1,212.00 (+1.8%)</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 13: ACADEMY SECTION */}
      <section id="academy" className="py-20 border-b border-[#1b202c] bg-[#0b0d13]">
        <div className="container mx-auto px-4">
          <div className="text-center space-y-3 mb-14">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#131620] border border-[#232938] text-[11px] font-semibold text-[#d4ff00]">
              <BookOpen className="h-3.5 w-3.5 text-[#d4ff00]" />
              Trader Education
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Boost Your Trading Skills with <span className="text-[#d4ff00]">PropEdge Academy</span>
            </h2>
            <p className="text-sm text-slate-400 max-w-xl mx-auto">
              Master risk management, liquidity setups, and professional evaluation discipline with our free curriculum.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-2xl bg-[#11131a] border border-[#1f2432] p-6 space-y-4 hover:border-[#d4ff00]/40 transition">
              <div className="h-12 w-12 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center text-violet-400">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-white">Risk Management & Loss Limits</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Learn how institutional traders structure position sizes to ensure the 5% daily loss limit is never breached.
              </p>
              <div className="text-xs font-bold text-[#d4ff00] flex items-center gap-1">
                Read Module <ChevronRight className="h-3.5 w-3.5" />
              </div>
            </div>

            <div className="rounded-2xl bg-[#11131a] border border-[#1f2432] p-6 space-y-4 hover:border-[#d4ff00]/40 transition">
              <div className="h-12 w-12 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <LineChart className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-white">Market Liquidity & Order Blocks</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Discover high-probability entry models utilizing liquidity sweeps, fair value gaps, and London/NY session opens.
              </p>
              <div className="text-xs font-bold text-[#d4ff00] flex items-center gap-1">
                Read Module <ChevronRight className="h-3.5 w-3.5" />
              </div>
            </div>

            <div className="rounded-2xl bg-[#11131a] border border-[#1f2432] p-6 space-y-4 hover:border-[#d4ff00]/40 transition">
              <div className="h-12 w-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <Zap className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-white">Trader Psychology & Discipline</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Eliminate emotional tilt, revenge trading, and over-leveraging through structured journal routines.
              </p>
              <div className="text-xs font-bold text-[#d4ff00] flex items-center gap-1">
                Read Module <ChevronRight className="h-3.5 w-3.5" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 14: FAQ ACCORDION */}
      <section id="faq" className="py-20 border-b border-[#1b202c]">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-center space-y-3 mb-12">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#131620] border border-[#232938] text-[11px] font-semibold text-[#d4ff00]">
              <HelpCircle className="h-3.5 w-3.5 text-[#d4ff00]" />
              Got Questions?
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="text-sm text-slate-400">
              Everything you need to know about evaluation rules, payout terms, and scaling.
            </p>
          </div>

          <div className="space-y-3">
            {FAQS.map((faq, index) => {
              const isOpen = faqOpen === index;
              return (
                <div
                  key={index}
                  className="rounded-xl bg-[#11131a] border border-[#1f2432] overflow-hidden transition"
                >
                  <button
                    type="button"
                    onClick={() => setFaqOpen(isOpen ? null : index)}
                    className="w-full p-5 text-left flex items-center justify-between text-sm font-bold text-white hover:text-[#d4ff00] transition"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown className={`h-4 w-4 text-[#d4ff00] transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 text-xs text-slate-300 leading-relaxed border-t border-[#1a1f2b] pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 15: BIG GRADIENT CTA BANNER */}
      <section className="py-16 border-b border-[#1b202c]">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="rounded-3xl bg-gradient-to-r from-[#d4ff00] via-[#9fff00] to-[#00f0ff] p-8 sm:p-12 text-[#08090c] flex flex-col md:flex-row items-center justify-between gap-8 shadow-[0_0_60px_rgba(212,255,0,0.3)]">
            <div className="space-y-3 text-center md:text-left">
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-tight">
                Ready to Trade Like a Pro?
              </h2>
              <p className="text-sm font-semibold max-w-lg text-[#161a22]">
                Join thousands of traders worldwide. Start your evaluation today and scale up to $2,000,000 in capital.
              </p>
            </div>
            <Link href="/pricing" className="shrink-0">
              <Button 
                size="lg"
                className="rounded-2xl bg-[#08090c] hover:bg-[#151923] text-white font-black text-sm px-8 py-6 shadow-2xl transition-transform active:scale-95"
              >
                START CHALLENGE
                <ArrowRight className="h-4 w-4 ml-2 text-[#d4ff00]" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 16: REFERRAL & COMMUNITY BLOCK */}
      <section className="py-20 border-b border-[#1b202c] bg-[#0b0d13]">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Box 1: Referral */}
            <div className="rounded-2xl bg-[#11131a] border border-[#1f2432] p-8 space-y-4 hover:border-[#d4ff00]/40 transition">
              <div className="h-12 w-12 rounded-xl bg-[#d4ff00]/10 border border-[#d4ff00]/30 flex items-center justify-center text-[#d4ff00]">
                <DollarSign className="h-6 w-6" />
              </div>
              <h3 className="text-2xl font-black text-white">Refer a Friend — Earn 20%</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Receive a 20% recurring affiliate reward on every challenge purchased via your unique referral code. Payouts disbursed directly in USDT or Bank Wire.
              </p>
              <Button 
                variant="outline"
                className="rounded-xl border-[#d4ff00]/30 text-[#d4ff00] hover:bg-[#d4ff00]/10 text-xs font-bold"
              >
                JOIN AFFILIATE PROGRAM
              </Button>
            </div>

            {/* Box 2: Community */}
            <div className="rounded-2xl bg-[#11131a] border border-[#1f2432] p-8 space-y-4 hover:border-[#d4ff00]/40 transition">
              <div className="h-12 w-12 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center text-violet-400">
                <MessageCircle className="h-6 w-6" />
              </div>
              <h3 className="text-2xl font-black text-white">Join Our Community</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Interact with thousands of funded traders, participate in live market breakdown sessions, and receive 24/7 dedicated support from prop desk analysts.
              </p>
              <div className="flex items-center gap-3 pt-1">
                <Button 
                  className="rounded-xl bg-[#5865F2] hover:bg-[#4752C4] text-white text-xs font-bold"
                >
                  Join Discord
                </Button>
                <Button 
                  className="rounded-xl bg-[#0088cc] hover:bg-[#0077b5] text-white text-xs font-bold"
                >
                  Join Telegram
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 17: FOOTER WITH NEWSLETTER & REGULATORY DISCLAIMER */}
      <footer className="py-16 bg-[#06070a] text-slate-400 text-xs">
        <div className="container mx-auto px-4 space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-12 border-b border-[#1b202c]">
            {/* Col 1: Brand & Newsletter */}
            <div className="space-y-4 md:col-span-1">
              <div className="flex items-center space-x-2">
                <span className="font-black text-xl text-white">Prop<span className="text-[#d4ff00]">Edge</span></span>
                <span className="text-[9px] uppercase font-mono px-1.5 py-0.2 rounded bg-[#d4ff00]/10 text-[#d4ff00] font-bold border border-[#d4ff00]/20">PRO</span>
              </div>
              <p className="text-slate-400 text-xs">
                Your Skill is Our Capital. Institutional simulated evaluation for ambitious traders worldwide.
              </p>

              {/* Newsletter */}
              <div className="space-y-2 pt-2">
                <span className="text-[11px] font-bold text-white">Stay Updated</span>
                <div className="flex items-center gap-2">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    className="bg-[#11131a] border border-[#232938] rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-[#d4ff00] w-full"
                  />
                  <Button 
                    size="sm"
                    className="rounded-xl bg-[#d4ff00] hover:bg-[#b8e600] text-[#08090c] font-black shrink-0 px-3"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Col 2: Challenges */}
            <div className="space-y-3">
              <div className="font-bold text-white text-sm">Evaluation</div>
              <ul className="space-y-2">
                <li><Link href="/pricing" className="hover:text-white transition">$5,000 Challenge</Link></li>
                <li><Link href="/pricing" className="hover:text-white transition">$25,000 Challenge</Link></li>
                <li><Link href="/pricing" className="hover:text-white transition">$50,000 Challenge</Link></li>
                <li><Link href="/pricing" className="hover:text-white transition">$100,000 Challenge</Link></li>
                <li><Link href="/pricing" className="hover:text-white transition">$200,000 Challenge</Link></li>
              </ul>
            </div>

            {/* Col 3: Platform & Links */}
            <div className="space-y-3">
              <div className="font-bold text-white text-sm">Platform</div>
              <ul className="space-y-2">
                <li><Link href="/terminal" className="hover:text-white transition">TradingView Web Terminal</Link></li>
                <li><Link href="/dashboard" className="hover:text-white transition">Trader Dashboard</Link></li>
                <li><Link href="/#academy" className="hover:text-white transition">PropEdge Academy</Link></li>
                <li><Link href="/certificate" className="hover:text-white transition">Certificates & Awards</Link></li>
                <li><Link href="/leaderboard" className="hover:text-white transition">Live Leaderboard</Link></li>
              </ul>
            </div>

            {/* Col 4: Legal */}
            <div className="space-y-3">
              <div className="font-bold text-white text-sm">Legal</div>
              <ul className="space-y-2">
                <li><a href="#" className="hover:text-white transition">Terms of Service</a></li>
                <li><a href="#" className="hover:text-white transition">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition">Refund Policy</a></li>
                <li><a href="#" className="hover:text-white transition">Risk Disclosure</a></li>
                <li><a href="#" className="hover:text-white transition">Cookie Preferences</a></li>
              </ul>
            </div>
          </div>

          {/* Payment method badge row */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="text-xs text-slate-500">
              © {new Date().getFullYear()} PropEdge Trading Technologies. All rights reserved.
            </div>
            <div className="flex items-center gap-3 text-[11px] font-mono text-slate-400">
              <span className="px-2 py-1 bg-[#11131a] rounded border border-[#1f2432]">VISA</span>
              <span className="px-2 py-1 bg-[#11131a] rounded border border-[#1f2432]">Mastercard</span>
              <span className="px-2 py-1 bg-[#11131a] rounded border border-[#1f2432]">Crypto (USDT/BTC)</span>
              <span className="px-2 py-1 bg-[#11131a] rounded border border-[#1f2432]">Stripe</span>
            </div>
          </div>

          {/* Mandatory Simulated Trading Risk Disclosure */}
          <div className="p-4 rounded-xl bg-[#0b0c10] border border-[#171a22] text-[10px] text-slate-500 leading-relaxed">
            <strong>Regulatory & Risk Disclosure:</strong> All accounts provided by PropEdge are simulated trading evaluations conducted in a demo environment with virtual funds. Past performance is not indicative of future results. PropEdge does not act as a broker-dealer, custodian, or investment advisor and does not accept client deposits for real market investment. Content on this site is provided exclusively for educational and talent evaluation purposes.
          </div>
        </div>
      </footer>

      {/* SECTION 18: DISMISSIBLE COOKIE BANNER */}
      {!cookieDismissed && (
        <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:max-w-md z-[9999] p-4 rounded-2xl bg-[#11131a]/95 border border-[#232938] shadow-2xl backdrop-blur-xl flex flex-col gap-3">
          <div className="text-xs text-slate-300 leading-relaxed">
            We use cookies to optimize platform performance and customize simulated trading analytics.
          </div>
          <div className="flex items-center gap-2 justify-end">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setCookieDismissed(true)}
              className="h-8 text-xs text-slate-400 hover:text-white"
            >
              Decline
            </Button>
            <Button
              size="sm"
              onClick={() => setCookieDismissed(true)}
              className="h-8 rounded-xl bg-[#d4ff00] hover:bg-[#b8e600] text-[#08090c] font-black text-xs px-4"
            >
              Accept All
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
