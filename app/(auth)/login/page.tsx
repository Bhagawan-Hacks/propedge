'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Lock, Mail, ArrowRight, AlertCircle, Sparkles, UserCheck, ChevronRight, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { createClient } from '@/lib/supabase/client';
import { sanitizeRedirectPath } from '@/lib/sanitize';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = sanitizeRedirectPath(searchParams.get('redirectTo'), '/dashboard');
  const errorMsg = searchParams.get('error');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(errorMsg);
  const supabase = createClient();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const cleanEmail = email.trim();

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (authError) {
        // Fallback exclusively for offline local mock dev environment if Supabase is offline
        const isMockDev = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').includes('mockprojectid');

        if (isMockDev && (authError.message.includes('fetch') || authError.message.includes('mock') || authError.message.includes('Failed to fetch'))) {
          window.location.href = redirectTo;
          return;
        }
        throw authError;
      }

      // Check if user is admin to route to admin or redirectTo
      if (data?.user) {
        try {
          const { data: profile } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', data.user.id)
            .single();

          if (profile?.role === 'admin' && redirectTo === '/dashboard') {
            window.location.href = '/admin';
            return;
          }
        } catch {
          // If profile fetch fails or table is pending, proceed to dashboard
        }
      }

      // Use full navigation to guarantee cookies are flushed into the Next.js middleware
      window.location.href = redirectTo;
    } catch (err: any) {
      setError(err.message || 'Failed to sign in. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setLoading(true);
    setError(null);
    try {
      const safeRedirect = encodeURIComponent(redirectTo);
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${safeRedirect}`,
        },
      });
      if (authError) throw authError;
    } catch (err: any) {
      setError(err.message || 'Google OAuth failed.');
      setLoading(false);
    }
  }

  function fillDemoTrader() {
    setEmail('trader@propedge.demo');
    setPassword('TraderPass123!');
  }

  function fillDemoAdmin() {
    setEmail('admin@propedgebg.com');
    setPassword('admin123');
  }

  return (
    <div className="flex-1 flex min-h-screen bg-[#06080f]">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-5/12 relative overflow-hidden bg-[#070a16] border-r border-[#141e32] flex-col justify-between p-12">
        {/* Purple glow top */}
        <div className="absolute top-0 left-0 right-0 h-96 bg-[radial-gradient(ellipse_at_top_left,rgba(139,92,246,0.18)_0%,transparent_60%)] pointer-events-none" />
        
        {/* Logo */}
        <div className="flex items-center space-x-3 relative z-10">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center text-white shadow-[0_0_20px_rgba(139,92,246,0.5)]">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="m13 17 5-5-5-5M6 17l5-5-5-5" />
            </svg>
          </div>
          <div>
            <span className="font-extrabold text-xl text-white">
              Funding<span className="text-violet-400">Pips</span>
            </span>
            <div className="text-[9px] text-slate-400 font-mono uppercase tracking-wider">
              Your Skill is Our Capital
            </div>
          </div>
        </div>

        {/* Middle Testimonial / Stats */}
        <div className="relative z-10 space-y-8">
          <div className="space-y-3">
            <h2 className="text-3xl font-extrabold text-white leading-tight">
              Trade with up to<br />
              <span className="text-violet-400">$300,000</span> in<br />
              simulated capital.
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
              Pass the 2-phase evaluation to trade with real profit share and on-demand bi-weekly payouts.
            </p>
          </div>

          {/* Quick Metrics highlight */}
          <div className="grid grid-cols-2 gap-4 border-t border-[#141e32] pt-8 max-w-xs">
            <div>
              <div className="text-2xl font-bold text-white font-mono">$2.4M+</div>
              <div className="text-xs text-slate-500">Paid to Traders</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-violet-400 font-mono">100%</div>
              <div className="text-xs text-slate-500">Profit Split</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-emerald-400 font-mono">&lt; 2h</div>
              <div className="text-xs text-slate-500">Payout Processing</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-white font-mono">0</div>
              <div className="text-xs text-slate-500">Time Limits</div>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="relative z-10 text-xs text-slate-500">
          Simulated trading accounts. No risk to trader capital.
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-md space-y-8">
          {/* Header */}
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-semibold">
              <Sparkles className="h-3 w-3" />
              Trader Portal Access
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight">
              Welcome Back
            </h1>
            <p className="text-sm text-slate-400">
              Sign in to your trading dashboard to monitor active evaluations and request payouts.
            </p>
          </div>

          {/* Error notification */}
          {error && (
            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm flex items-start space-x-2.5">
              <AlertCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Quick Demo Fill Buttons */}
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={fillDemoTrader}
              className="w-full text-xs rounded-lg"
            >
              <UserCheck className="h-3.5 w-3.5 mr-1.5 text-emerald-400" />
              Demo Trader
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={fillDemoAdmin}
              className="w-full text-xs rounded-lg"
            >
              <ShieldCheck className="h-3.5 w-3.5 mr-1.5 text-amber-400" />
              Demo Admin
            </Button>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wide">Email Address</label>
              <div className="relative">
                <Mail className="h-4 w-4 absolute left-3.5 top-3.5 text-slate-500" />
                <Input
                  type="email"
                  inputMode="email"
                  autoCapitalize="none"
                  placeholder="trader@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wide">Password</label>
                <Link href="/reset-password" className="text-xs text-violet-400 hover:text-violet-300 transition font-medium">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="h-4 w-4 absolute left-3.5 top-3.5 text-slate-500" />
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full rounded-xl bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold shadow-[0_0_25px_rgba(139,92,246,0.4)] border border-violet-400/30 mt-2"
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  Authenticating...
                </span>
              ) : (
                <>Sign In to Dashboard <ArrowRight className="h-4 w-4 ml-1.5" /></>
              )}
            </Button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#1b2234]" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-[#06080f] px-3 text-slate-500 font-medium tracking-wider">Or continue with</span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="lg"
            className="w-full rounded-xl"
            onClick={handleGoogleLogin}
            disabled={loading}
          >
            <svg className="h-4 w-4 mr-2.5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Continue with Google
          </Button>

          <p className="text-center text-xs text-slate-400">
            Don&apos;t have an account?{' '}
            <Link href="/signup" className="text-violet-400 hover:text-violet-300 font-semibold transition">
              Create Account <ChevronRight className="inline h-3 w-3" />
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex-1 flex items-center justify-center p-8 text-xs text-slate-400">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
