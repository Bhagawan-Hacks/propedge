'use client';

import React, { useState, useEffect } from 'react';
import { Sparkles, ArrowRight, X, Clock, Flame } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function SimulationBanner() {
  const pathname = usePathname();
  const [dismissed, setDismissed] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ days: 3, hours: 14, minutes: 28, seconds: 45 });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  if (pathname?.startsWith('/terminal') || dismissed) return null;

  return (
    <div className="bg-[#0b0d12] border-b border-[#1f2430] text-slate-300 px-4 py-2 text-xs font-medium flex items-center justify-between shadow-sm sticky top-0 z-50 backdrop-blur-md">
      <div className="flex items-center space-x-3 container mx-auto justify-center sm:justify-start">
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#d4ff00]/15 border border-[#d4ff00]/30 text-[#d4ff00] font-bold text-[10px] uppercase tracking-wider">
          <Flame className="h-3 w-3 fill-[#d4ff00]" />
          Special Event
        </span>
        <span className="text-slate-300 text-xs">
          <strong className="text-white font-semibold">BLACK FRIDAY OFFER:</strong> Get <span className="text-[#d4ff00] font-extrabold">20% OFF</span> all challenge tiers with code <span className="bg-[#141822] text-[#d4ff00] font-mono px-1.5 py-0.5 rounded border border-[#d4ff00]/20">PROPEDGE20</span>
        </span>

        {/* Live Countdown Badge */}
        <div className="hidden md:flex items-center gap-1.5 text-[11px] font-mono bg-[#141822] px-2 py-0.5 rounded border border-[#232938] text-slate-300">
          <Clock className="h-3 w-3 text-[#d4ff00]" />
          <span>{String(timeLeft.days).padStart(2, '0')}d</span>:
          <span>{String(timeLeft.hours).padStart(2, '0')}h</span>:
          <span>{String(timeLeft.minutes).padStart(2, '0')}m</span>:
          <span className="text-[#d4ff00] font-bold">{String(timeLeft.seconds).padStart(2, '0')}s</span>
        </div>

        <Link href="/pricing" className="hidden lg:inline-flex items-center text-[#d4ff00] hover:text-[#b8e600] font-bold text-xs ml-1 group transition">
          Claim Deal <ArrowRight className="h-3 w-3 ml-1 transition group-hover:translate-x-0.5" />
        </Link>
      </div>

      <button
        onClick={() => setDismissed(true)}
        className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800 transition shrink-0"
        aria-label="Dismiss banner"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
