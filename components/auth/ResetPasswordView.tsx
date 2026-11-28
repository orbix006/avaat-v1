'use client';

import React, { useEffect, useRef, useState, useTransition, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Lock,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
  ShieldAlert,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { AuthShowcase } from '@/components/auth/AuthShowcase';
import { useToast } from '@/components/ui/Toast';

const resetPasswordSchema = z
  .object({
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(8, 'Confirm password is required'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

type RecoveryStatus = 'checking' | 'ready' | 'invalid';

// Module-level deduplication ensures Strict Mode double-mounts never exchange a single-use code/OTP twice.
let pendingExchangeKey: string | null = null;
let pendingExchangePromise: Promise<{ error: string | null }> | null = null;

function runSingleExchange(
  key: string,
  fn: () => Promise<{ error: { message?: string } | null }>
): Promise<{ error: string | null }> {
  if (pendingExchangeKey === key && pendingExchangePromise) {
    return pendingExchangePromise;
  }
  pendingExchangeKey = key;
  pendingExchangePromise = fn()
    .then(({ error }) => ({ error: error?.message || null }))
    .catch((err: any) => ({ error: err?.message || 'Recovery link is invalid or has expired.' }));
  return pendingExchangePromise;
}

function ResetPasswordForm() {
  const [status, setStatus] = useState<RecoveryStatus>('checking');
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [sessionError, setSessionError] = useState<string | null>(null);
  const [redirectTarget, setRedirectTarget] = useState<string>('/auth/login');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isPending, startTransition] = useTransition();
  const exchangeGuardRef = useRef<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  useEffect(() => {
    let active = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (
        event === 'PASSWORD_RECOVERY' ||
        ((event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'INITIAL_SESSION') &&
          session)
      ) {
        setSessionError(null);
        setStatus('ready');
      }
    });

    const initializeRecoverySession = async () => {
      let exchangeErrorMessage: string | null = null;

      try {
        // 1. Await @supabase/ssr client initialization (detectSessionInUrl) & check if a session is already active
        const {
          data: { session: initialSession },
        } = await supabase.auth.getSession();
        const {
          data: { user: initialUser },
        } = initialSession
          ? { data: { user: initialSession.user } }
          : await supabase.auth.getUser();

        if (!active) return;

        if (initialSession || initialUser) {
          if (
            typeof window !== 'undefined' &&
            (window.location.search.includes('code=') ||
              window.location.hash.includes('access_token='))
          ) {
            window.history.replaceState({}, '', window.location.pathname);
          }
          setSessionError(null);
          setStatus('ready');
          return;
        }

        // 2. Fallback: exchange PKCE ?code= at most once if automatic URL detection did not run
        const code = searchParams.get('code');
        if (code && exchangeGuardRef.current !== `code:${code}`) {
          exchangeGuardRef.current = `code:${code}`;
          const { error } = await runSingleExchange(`code:${code}`, () =>
            supabase.auth.exchangeCodeForSession(code)
          );
          if (error) {
            exchangeErrorMessage = error;
          }
        }

        // 3. Fallback: verify token_hash + type=recovery at most once if present
        const tokenHash = searchParams.get('token_hash');
        const type = searchParams.get('type');
        if (!exchangeErrorMessage && tokenHash && type === 'recovery' && exchangeGuardRef.current !== `otp:${tokenHash}`) {
          exchangeGuardRef.current = `otp:${tokenHash}`;
          const { error } = await runSingleExchange(`otp:${tokenHash}`, () =>
            supabase.auth.verifyOtp({
              token_hash: tokenHash,
              type: 'recovery',
            })
          );
          if (error) {
            exchangeErrorMessage = error;
          }
        }

        // 4. Fallback: handle implicit hash tokens (#access_token=...&refresh_token=...)
        if (typeof window !== 'undefined' && window.location.hash) {
          const hashParams = new URLSearchParams(window.location.hash.substring(1));
          const hashError = hashParams.get('error_description') || hashParams.get('error');
          if (hashError && !exchangeErrorMessage) {
            exchangeErrorMessage = hashError;
          }

          const accessToken = hashParams.get('access_token');
          const refreshToken = hashParams.get('refresh_token');
          if (accessToken && refreshToken && exchangeGuardRef.current !== `hash:${accessToken}`) {
            exchangeGuardRef.current = `hash:${accessToken}`;
            const { error } = await runSingleExchange(`hash:${accessToken}`, () =>
              supabase.auth.setSession({
                access_token: accessToken,
                refresh_token: refreshToken,
              })
            );
            if (error) {
              exchangeErrorMessage = error;
            }
          }
        }

        // 5. Final check via getSession() and getUser() before showing any error
        const {
          data: { session: finalSession },
        } = await supabase.auth.getSession();
        const {
          data: { user: finalUser },
        } = finalSession
          ? { data: { user: finalSession.user } }
          : await supabase.auth.getUser();

        if (!active) return;

        if (finalSession || finalUser) {
          if (
            typeof window !== 'undefined' &&
            (window.location.search.includes('code=') ||
              window.location.hash.includes('access_token='))
          ) {
            window.history.replaceState({}, '', window.location.pathname);
          }
          setSessionError(null);
          setStatus('ready');
          return;
        }

        const errorParam = searchParams.get('error_description') || searchParams.get('error');
        setSessionError(
          errorParam ||
            exchangeErrorMessage ||
            'No active recovery session was found. Please request a new reset link.'
        );
        setStatus('invalid');
      } catch (err: any) {
        if (!active) return;
        setSessionError(err?.message || 'Unable to verify your recovery session.');
        setStatus('invalid');
      }
    };

    initializeRecoverySession();

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [searchParams]);

  const resolveDestination = async (): Promise<string> => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return '/auth/login';
      if (user.email === 'admin@example.com') return '/admin/dashboard';

      const { data: profile } = await (supabase.from('profiles' as any) as any)
        .select('role')
        .eq('id', user.id)
        .maybeSingle();

      const role = profile?.role;
      if (role === 'admin' || role === 'super_admin' || role === 'Super Admin') {
        return '/admin/dashboard';
      }
    } catch {
      // Fallback to login page
    }
    return '/auth/login';
  };

  const onSubmit = async (data: ResetPasswordInput) => {
    setSubmitError(null);
    toast('Updating your password...', 'loading');

    startTransition(async () => {
      try {
        const { error } = await supabase.auth.updateUser({
          password: data.password,
        });

        if (error) {
          setSubmitError(error.message);
          toast(error.message, 'error');
          return;
        }

        const destination = await resolveDestination();
        setRedirectTarget(destination);
        setSubmitted(true);
        toast('Password updated successfully.', 'success');

        setTimeout(() => {
          router.push(destination);
          router.refresh();
        }, 1500);
      } catch (err: any) {
        const message = err?.message || 'An unexpected error occurred.';
        setSubmitError(message);
        toast(message, 'error');
      }
    });
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: 'spring', stiffness: 200, damping: 22 },
    },
  };

  const isDashboardRedirect = redirectTarget === '/admin/dashboard';

  return (
    <div className="min-h-screen w-full flex bg-[#FDFBF7] dark:bg-[#0F0F10] text-[#141417] dark:text-[#F5EFE6] font-jost overflow-hidden relative transition-colors duration-500">
      <AuthShowcase />

      <div className="w-full lg:w-[45%] flex flex-col justify-center items-center p-6 sm:p-12 relative z-10 bg-transparent">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="w-full max-w-[500px] bg-white/80 dark:bg-[#151516]/90 border border-[#E5E5E5] dark:border-white/10 rounded-3xl p-8 sm:p-10 shadow-[0_30px_70px_rgba(0,0,0,0.06)] dark:shadow-[0_30px_70px_rgba(0,0,0,0.4)] backdrop-blur-xl relative overflow-hidden"
        >
          <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-[#D4AF37]/50 via-[#E6C26E] to-[#D4AF37]/50" />

          <AnimatePresence mode="wait">
            {status === 'checking' && !submitted && (
              <motion.div
                key="checking-session"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="py-12 flex flex-col items-center justify-center text-center space-y-4"
              >
                <div className="w-10 h-10 border-2 border-[#D4AF37]/30 border-t-[#D4AF37] rounded-full animate-spin" />
                <p className="text-xs uppercase tracking-widest text-muted/80 dark:text-[#F5EFE6]/60">
                  Verifying Recovery Session...
                </p>
              </motion.div>
            )}

            {status === 'invalid' && !submitted && (
              <motion.div
                key="invalid-session"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="text-center py-4 flex flex-col items-center"
              >
                <div className="w-16 h-16 bg-red-500/10 text-red-500 border border-red-500/20 rounded-full flex items-center justify-center mb-6">
                  <ShieldAlert className="w-8 h-8" />
                </div>
                <h2 className="font-cormorant text-3xl font-bold text-[#141417] dark:text-[#F5EFE6] mb-3">
                  Reset Link Expired
                </h2>
                <p className="text-sm text-muted/80 dark:text-[#F5EFE6]/60 leading-relaxed max-w-xs mb-8">
                  {sessionError || 'This password reset link is invalid or has expired. Please request a new one.'}
                </p>
                <div className="w-full space-y-3">
                  <Link
                    href="/auth/forgot-password"
                    className="w-full bg-[#141417] dark:bg-[#D4AF37] hover:bg-[#D4AF37] dark:hover:bg-[#E6C26E] text-white dark:text-black font-jost py-4 rounded-xl flex justify-center items-center gap-2 shadow-lg transition-all duration-300 font-semibold tracking-wider uppercase text-xs"
                  >
                    <span>Request New Reset Link</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/auth/login"
                    className="w-full inline-flex items-center justify-center gap-2 text-xs font-semibold text-muted/80 hover:text-[#D4AF37] transition-colors uppercase tracking-wider py-2"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to Login</span>
                  </Link>
                </div>
              </motion.div>
            )}

            {status === 'ready' && !submitted && (
              <motion.div
                key="reset-form"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                {/* Logo / Header */}
                <div className="text-center pb-6 border-b border-[#F0EFEA] dark:border-[#262626] mb-8">
                  <div className="flex justify-center items-center gap-3 mb-3">
                    <Image
                      src="/images/logo.png"
                      alt="Avaat Design Logo"
                      width={40}
                      height={40}
                      className="h-10 w-auto object-contain"
                      priority
                    />
                    <span className="font-cormorant text-xl tracking-wider text-[#141417] dark:text-[#F5EFE6] font-semibold uppercase">
                      Avaat Design
                    </span>
                    <span className="text-[8px] bg-[#D4AF37]/10 text-[#D4AF37] px-1.5 py-0.5 border border-[#D4AF37]/25 tracking-widest uppercase rounded">
                      Studio
                    </span>
                  </div>
                  <h2 className="font-cormorant text-3xl font-bold tracking-wide text-[#141417] dark:text-[#F5EFE6]">
                    Set New Password
                  </h2>
                  <p className="text-xs text-muted/80 dark:text-[#F5EFE6]/60 mt-1.5 font-jost">
                    Choose a strong new password for your Avaat Design account.
                  </p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  {submitError && (
                    <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs rounded-xl flex items-start gap-2.5">
                      <ShieldAlert className="w-4.5 h-4.5 shrink-0 mt-0.5" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  {/* New Password field */}
                  <motion.div variants={itemVariants} className="space-y-1.5">
                    <label
                      htmlFor="password"
                      className="text-[11px] text-[#141417]/70 dark:text-[#F5EFE6]/70 uppercase tracking-wider font-semibold"
                    >
                      New Password
                    </label>
                    <div className="relative group">
                      <Lock className="w-4.5 h-4.5 text-muted/60 absolute left-4.5 top-1/2 -translate-y-1/2 group-focus-within:text-[#D4AF37] transition-colors" />
                      <input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="••••••••••••"
                        disabled={isPending}
                        {...register('password')}
                        className={`bg-[#FAF8F5] dark:bg-[#1E1E20] border text-sm text-[#141417] dark:text-[#F5EFE6] rounded-xl pl-12 pr-12 py-3.5 w-full focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/20 focus:border-[#D4AF37] transition-all duration-300 placeholder:text-muted/30 ${
                          errors.password ? 'border-red-500/50' : 'border-[#E5E5E5] dark:border-white/10'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        tabIndex={-1}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-muted/75 hover:text-[#D4AF37] transition-colors"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="text-[10px] text-red-500 dark:text-red-400 font-semibold mt-1">
                        {errors.password.message}
                      </p>
                    )}
                  </motion.div>

                  {/* Confirm Password field */}
                  <motion.div variants={itemVariants} className="space-y-1.5">
                    <label
                      htmlFor="confirmPassword"
                      className="text-[11px] text-[#141417]/70 dark:text-[#F5EFE6]/70 uppercase tracking-wider font-semibold"
                    >
                      Confirm Password
                    </label>
                    <div className="relative group">
                      <Lock className="w-4.5 h-4.5 text-muted/60 absolute left-4.5 top-1/2 -translate-y-1/2 group-focus-within:text-[#D4AF37] transition-colors" />
                      <input
                        id="confirmPassword"
                        type={showConfirmPassword ? 'text' : 'password'}
                        placeholder="••••••••••••"
                        disabled={isPending}
                        {...register('confirmPassword')}
                        className={`bg-[#FAF8F5] dark:bg-[#1E1E20] border text-sm text-[#141417] dark:text-[#F5EFE6] rounded-xl pl-12 pr-12 py-3.5 w-full focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/20 focus:border-[#D4AF37] transition-all duration-300 placeholder:text-muted/30 ${
                          errors.confirmPassword ? 'border-red-500/50' : 'border-[#E5E5E5] dark:border-white/10'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        tabIndex={-1}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-muted/75 hover:text-[#D4AF37] transition-colors"
                        aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                      >
                        {showConfirmPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                      </button>
                    </div>
                    {errors.confirmPassword && (
                      <p className="text-[10px] text-red-500 dark:text-red-400 font-semibold mt-1">
                        {errors.confirmPassword.message}
                      </p>
                    )}
                  </motion.div>

                  {/* Submit Action Button */}
                  <motion.div
                    variants={itemVariants}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className="pt-4"
                  >
                    <button
                      type="submit"
                      disabled={isPending}
                      className="w-full bg-[#141417] dark:bg-[#D4AF37] hover:bg-[#D4AF37] dark:hover:bg-[#E6C26E] text-white dark:text-black font-jost py-4 rounded-xl flex justify-center items-center gap-2 shadow-lg transition-all duration-300 font-semibold tracking-wider uppercase text-xs disabled:opacity-55 disabled:cursor-not-allowed"
                    >
                      {isPending ? (
                        <>
                          <Loader2 className="w-4.5 h-4.5 animate-spin" />
                          <span>Updating Password...</span>
                        </>
                      ) : (
                        <>
                          <span>Update Password</span>
                          <ArrowRight className="w-4.5 h-4.5" />
                        </>
                      )}
                    </button>
                  </motion.div>
                </form>
              </motion.div>
            )}

            {submitted && (
              <motion.div
                key="success-screen"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                className="text-center py-4 flex flex-col items-center"
              >
                <motion.div
                  initial={{ scale: 0, rotate: -45 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.1, type: 'spring', stiffness: 150 }}
                  className="w-16 h-16 bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20 rounded-full flex items-center justify-center mb-6"
                >
                  <CheckCircle2 className="w-8 h-8" />
                </motion.div>

                <h3 className="font-cormorant text-2xl font-bold text-[#141417] dark:text-[#F5EFE6] mb-3">
                  Password Updated
                </h3>
                <p className="text-sm text-muted/80 dark:text-[#F5EFE6]/60 leading-relaxed max-w-xs mb-8">
                  Your password has been updated. Redirecting you to the{' '}
                  {isDashboardRedirect ? 'admin dashboard' : 'login page'}...
                </p>

                <div className="w-full">
                  <button
                    onClick={() => {
                      router.push(redirectTarget);
                      router.refresh();
                    }}
                    className="w-full bg-[#141417] dark:bg-[#D4AF37] hover:bg-[#D4AF37] dark:hover:bg-[#E6C26E] text-white dark:text-black font-jost py-4 rounded-xl flex justify-center items-center gap-2 shadow-lg transition-all duration-300 font-semibold tracking-wider uppercase text-xs"
                  >
                    <span>{isDashboardRedirect ? 'Go to Admin Dashboard' : 'Proceed to Login'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}

export function ResetPasswordView() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FDFBF7] dark:bg-[#0F0F10] flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-[#D4AF37]/30 border-t-[#D4AF37] rounded-full animate-spin" />
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
