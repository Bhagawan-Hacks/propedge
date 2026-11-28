'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Lock, Mail, User, ArrowRight, AlertCircle, CheckCircle2, ChevronRight, Sparkles, MailCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { createClient } from '@/lib/supabase/client';

export default function SignupPage() {
  const router = useRouter();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [emailConfirmationSent, setEmailConfirmationSent] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string>('');
  const supabase = createClient();

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      setLoading(false);
      return;
    }

    try {
      const { data, error: authError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
          data: {
            full_name: fullName.trim(),
            role: 'user',
          },
        },
      });

      if (authError) {
        // Fallback exclusively for offline local mock dev environment if Supabase is offline
        const isMockDev = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').includes('mockprojectid');
        if (isMockDev && (authError.message.includes('fetch') || authError.message.includes('mock') || authError.message.includes('Failed to fetch'))) {
          setSuccess(true);
          setSuccessMessage('Account created! Entering your dashboard...');
          setTimeout(() => {
            window.location.href = '/dashboard';
          }, 1200);
          return;
        }
        throw authError;
      }

      // Check if email was already registered (Supabase returns empty identities array when email enumeration defense is active)
      if (data?.user && data.user.identities && data.user.identities.length === 0) {
        setError('An account with this email address already exists. Please sign in instead.');
        return;
      }

      // If email confirmation is disabled in Supabase, session is active immediately
      if (data?.session) {
        setSuccess(true);
        setSuccessMessage('Account created! Redirecting to your dashboard...');
        setTimeout(() => {
          window.location.href = '/dashboard';
        }, 1200);
        return;
      }

      // If Supabase has email confirmation enabled (default), user must verify email before logging in
      if (data?.user) {
        setEmailConfirmationSent(true);
        setSuccess(true);
        setSuccessMessage(`Account created! A confirmation link has been sent to ${email}. Please check your inbox and verify your email to log in.`);
        return;
      }

      // Fallback
      setSuccess(true);
      setSuccessMessage('Account created! Redirecting to your dashboard...');
      setTimeout(() => {
        window.location.href = '/dashboard';
      }, 1200);
    } catch (err: any) {
      setError(err.message || 'Failed to sign up.');
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignup() {
    setLoading(true);
    setError(null);
    try {
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
        },
      });
      if (authError) throw authError;
    } catch (err: any) {
      setError(err.message || 'Google signup failed.');
      setLoading(false);
    }
  }

  return (
    <div className="flex-1 flex min-h-screen bg-[#06080f]">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-5/12 relative overflow-hidden bg-[#070a16] border-r border-[#141e32] flex-col justify-between p-12">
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

        {/* Middle content */}
        <div className="relative z-10 space-y-6">
          <div className="space-y-3">
            <h2 className="text-3xl font-extrabold text-white leading-tight">
              Start your journey<br />
              to <span className="text-violet-400">funded trading</span><br />
              today.
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
              Your evaluation fee is 100% refundable. No time limits. On-demand payouts in under 2 hours.
            </p>
          </div>

          {/* Benefits checklist */}
          <div className="space-y-3">
            {[
              'No minimum trading days required',
              'Evaluation fee fully refunded on 1st payout',
              'Trade crypto 24/7 including weekends',
              'Scale up to $2,000,000 simulated capital',
              'Up to 100% profit split on Master accounts',
            ].map((benefit) => (
              <div key={benefit} className="flex items-center gap-2.5 text-xs text-slate-300">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>{benefit}</span>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-4 max-w-xs">
            <div className="flex items-center gap-2 text-violet-300 text-xs font-semibold mb-1">
              <Sparkles className="h-3.5 w-3.5 text-violet-400" />
              Institutional-Grade Engine
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Real-time Binance depth feeds, millisecond latency execution, and 0-trust server slippage controls.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 text-xs text-slate-500">
          Simulated trading accounts. No risk to trader capital.
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-md space-y-8">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-semibold">
              <Sparkles className="h-3 w-3" />
              Instant Account Setup
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight">
              Create Trader Account
            </h1>
            <p className="text-sm text-slate-400">
              Join elite traders worldwide evaluating strategies with funded simulated capital.
            </p>
          </div>

          {/* Error notification */}
          {error && (
            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm flex items-start space-x-2.5">
              <AlertCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Email confirmation card if email verification required */}
          {emailConfirmationSent ? (
            <div className="p-5 rounded-2xl bg-violet-950/40 border border-violet-500/40 text-slate-200 space-y-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-violet-500/20 text-violet-300">
                  <MailCheck className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-bold text-white text-base">Check Your Inbox</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    We sent a confirmation link to <span className="font-semibold text-violet-300">{email}</span>. Please click the link in your email to verify your account.
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-violet-500/20 flex flex-col gap-2">
                <Button
                  type="button"
                  size="lg"
                  className="w-full rounded-xl bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold"
                  onClick={() => router.push('/login')}
                >
                  Go to Sign In <ArrowRight className="h-4 w-4 ml-1.5" />
                </Button>
                <button
                  type="button"
                  onClick={() => setEmailConfirmationSent(false)}
                  className="text-center text-xs text-slate-400 hover:text-white transition py-1"
                >
                  Use a different email
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Normal Success message */}
              {success && (
                <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm flex items-start space-x-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{successMessage}</span>
                </div>
              )}

              {/* Google first */}
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="w-full rounded-xl"
                onClick={handleGoogleSignup}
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

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#1b2234]" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-[#06080f] px-3 text-slate-500 font-medium tracking-wider">Or with email</span>
                </div>
              </div>

              <form onSubmit={handleSignup} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wide">Full Name</label>
                  <div className="relative">
                    <User className="h-4 w-4 absolute left-3.5 top-3.5 text-slate-500" />
                    <Input
                      type="text"
                      placeholder="Alex Morgan"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wide">Email Address</label>
                  <div className="relative">
                    <Mail className="h-4 w-4 absolute left-3.5 top-3.5 text-slate-500" />
                    <Input
                      type="email"
                      placeholder="alex@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wide">Password</label>
                  <div className="relative">
                    <Lock className="h-4 w-4 absolute left-3.5 top-3.5 text-slate-500" />
                    <Input
                      type="password"
                      placeholder="At least 6 characters"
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
                      Creating Account...
                    </span>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 mr-1.5 text-violet-200" />
                      Create Account
                    </>
                  )}
                </Button>
              </form>

              <p className="text-center text-xs text-slate-400">
                Already have an account?{' '}
                <Link href="/login" className="text-violet-400 hover:text-violet-300 font-semibold transition">
                  Sign In <ChevronRight className="inline h-3 w-3" />
                </Link>
              </p>

              <p className="text-center text-[10px] text-slate-600 leading-relaxed">
                By creating an account you agree to our Terms of Service and Privacy Policy. All accounts operate in a simulated environment.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
