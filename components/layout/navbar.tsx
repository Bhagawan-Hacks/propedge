'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  Menu, 
  X, 
  Sparkles, 
  ArrowRight, 
  User, 
  ShieldCheck, 
  LogOut,
  LayoutDashboard,
  LineChart
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/client';

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    async function loadUser() {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      if (user) {
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
        setProfile(data);
      }
    }
    loadUser();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setUser(session?.user || null);
        if (session?.user) {
          const { data } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();
          setProfile(data);
        } else {
          setProfile(null);
        }
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [supabase]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  }

  // Hide navbar on terminal so TradingView fills 100% of the screen
  if (pathname?.startsWith('/terminal')) {
    return null;
  }

  return (
    <header className="border-b border-[#1b202c] bg-[#08090c]/90 backdrop-blur-xl sticky top-0 z-40 transition-all">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center space-x-2.5 group">
          <div className="relative flex items-center justify-center">
            <div className="h-9 w-9 rounded-xl bg-[#141720] border border-[#232938] flex items-center justify-center text-[#d4ff00] shadow-[0_0_20px_rgba(212,255,0,0.2)] group-hover:border-[#d4ff00]/50 transition-colors">
              <svg 
                className="w-5 h-5" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2.5" 
                strokeLinecap="round" 
                strokeLinejoin="round"
              >
                <path d="m13 17 5-5-5-5M6 17l5-5-5-5" />
              </svg>
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#d4ff00] ring-2 ring-[#08090c]" />
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-xl tracking-tight text-white">
                Prop<span className="text-[#d4ff00]">Edge</span>
              </span>
              <span className="text-[9px] uppercase font-mono px-1.5 py-0.2 rounded bg-[#d4ff00]/10 text-[#d4ff00] font-bold border border-[#d4ff00]/20">
                PRO
              </span>
            </div>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center space-x-7 text-xs font-semibold text-slate-300">
          <Link href="/#challenges" className="hover:text-[#d4ff00] transition">
            Challenges
          </Link>
          <Link href="/#how-it-works" className="hover:text-[#d4ff00] transition">
            How It Works
          </Link>
          <Link href="/#why-us" className="hover:text-[#d4ff00] transition">
            Why Choose Us
          </Link>
          <Link href="/terminal" className="hover:text-[#d4ff00] flex items-center gap-1 transition">
            <LineChart className="h-3.5 w-3.5 text-[#d4ff00]" />
            Trading Platform
          </Link>
          <Link href="/#academy" className="hover:text-[#d4ff00] transition">
            Academy
          </Link>
          <Link href="/#faq" className="hover:text-[#d4ff00] transition">
            FAQ
          </Link>
        </nav>

        {/* Right Action Buttons */}
        <div className="flex items-center space-x-3">
          {user ? (
            <div className="flex items-center space-x-2">
              <Link href="/dashboard">
                <Button 
                  size="sm"
                  className="rounded-xl bg-[#d4ff00] hover:bg-[#b8e600] text-[#08090c] font-black text-xs px-3.5 shadow-[0_0_20px_rgba(212,255,0,0.35)] transition-transform active:scale-95"
                >
                  <LayoutDashboard className="h-3.5 w-3.5 mr-1.5 text-[#08090c]" />
                  Dashboard
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="rounded-xl h-8 text-xs text-slate-400 hover:text-white hover:bg-[#151923]"
              >
                <LogOut className="h-3.5 w-3.5" />
              </Button>
            </div>
          ) : (
            <div className="flex items-center space-x-2.5">
              <Link href="/login">
                <Button 
                  variant="ghost" 
                  size="sm"
                  className="text-xs text-slate-300 hover:text-white hover:bg-[#141822] rounded-xl font-medium"
                >
                  Client Portal
                </Button>
              </Link>
              <Link href="/#challenges">
                <Button 
                  size="sm"
                  className="rounded-xl bg-[#d4ff00] hover:bg-[#b8e600] text-[#08090c] font-black text-xs px-4 shadow-[0_0_20px_rgba(212,255,0,0.35)] transition-transform active:scale-95"
                >
                  Start Challenge
                  <ArrowRight className="h-3.5 w-3.5 ml-1 text-[#08090c]" />
                </Button>
              </Link>
            </div>
          )}

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-[#141822]"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#1b202c] bg-[#0b0d14] px-4 py-4 space-y-3">
          <Link 
            href="/#challenges" 
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-slate-300 hover:text-[#d4ff00]"
          >
            Challenges
          </Link>
          <Link 
            href="/#how-it-works" 
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-slate-300 hover:text-[#d4ff00]"
          >
            How It Works
          </Link>
          <Link 
            href="/#why-us" 
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-slate-300 hover:text-[#d4ff00]"
          >
            Why Choose Us
          </Link>
          <Link 
            href="/terminal" 
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-slate-300 hover:text-[#d4ff00]"
          >
            Trading Platform
          </Link>
          <Link 
            href="/#academy" 
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-slate-300 hover:text-[#d4ff00]"
          >
            Academy
          </Link>
          <Link 
            href="/#faq" 
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-slate-300 hover:text-[#d4ff00]"
          >
            FAQ
          </Link>
        </div>
      )}
    </header>
  );
}
