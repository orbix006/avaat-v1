'use client';

import React, { useEffect, useRef, useState, useTransition } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  Loader2,
  ArrowRight,
  ArrowLeft,
  ShieldAlert,
  CheckCircle2,
  KeyRound,
  RefreshCw,
} from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { AuthShowcase } from '@/components/auth/AuthShowcase';
import { useToast } from '@/components/ui/Toast';

const signupSchema = z
  .object({
    fullName: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().min(1, 'Email address is required').email('Please enter a valid email address'),
    password: z.string().min(8, 'Password must contain at least 8 characters.'),
    confirmPassword: z.string().min(8, 'Confirm password must contain at least 8 characters.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type SignupInput = z.infer<typeof signupSchema>;
type SignupStep = 'details' | 'otp' | 'verified';

interface PendingSignupDetails {
  fullName: string;
  email: string;
  password: string;
}

const OTP_LENGTH = 6;
const RESEND_COOLDOWN_SECONDS = 60;

function formatAndLogAuthError(context: string, err: unknown, fallback: string): string {
  const record =
    err && typeof err === 'object'
      ? (err as {
          message?: unknown;
          error_description?: unknown;
          msg?: unknown;
          error?: unknown;
          details?: unknown;
          hint?: unknown;
          status?: unknown;
          code?: unknown;
          name?: unknown;
        })
      : null;

  console.error(`[AUTH SIGNUP - ${context}]`, {
    message: record?.message,
    status: record?.status,
    code: record?.code,
    name: record?.name,
    error_description: record?.error_description,
    raw: err,
  });

  let extracted: string | null = null;
  if (typeof err === 'string') {
    const trimmed = err.trim();
    if (trimmed && trimmed !== '{}') extracted = trimmed;
  } else if (record) {
    for (const candidate of [
      record.message,
      record.error_description,
      record.msg,
      record.error,
      record.details,
      record.hint,
    ]) {
      if (typeof candidate === 'string') {
        const trimmed = candidate.trim();
        if (trimmed && trimmed !== '{}') {
          extracted = trimmed;
          break;
        }
      }
    }
  }

  const statusTag =
    record && (typeof record.status === 'number' || typeof record.status === 'string')
      ? `status ${record.status}`
      : null;
  const codeTag =
    record && typeof record.code === 'string' && record.code.trim()
      ? `code: ${record.code.trim()}`
      : null;
  const metaParts = [codeTag, statusTag].filter(Boolean);
  const metaSuffix = metaParts.length > 0 ? ` (${metaParts.join(', ')})` : '';

  if (extracted) {
    if (process.env.NODE_ENV === 'development' || record?.status === 500) {
      return `${extracted}${metaSuffix}`;
    }
    return extracted;
  }

  if (metaParts.length > 0) {
    return `${fallback}${metaSuffix}`;
  }

  return fallback;
}

export default function SignupPage() {
  const [step, setStep] = useState<SignupStep>('details');
  const [pendingDetails, setPendingDetails] = useState<PendingSignupDetails | null>(null);
  const [otpDigits, setOtpDigits] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [cooldown, setCooldown] = useState<number>(0);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const verifyingRef = useRef(false);
  const otpInputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const router = useRouter();
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  // Cooldown timer for Resend OTP
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  // Focus first OTP box when entering OTP verification step
  useEffect(() => {
    if (step === 'otp') {
      const id = setTimeout(() => {
        otpInputsRef.current[0]?.focus();
      }, 50);
      return () => clearTimeout(id);
    }
  }, [step]);

  // Step 1: Validate inputs locally and send 6-digit OTP via Supabase Auth
  const onSubmitDetails = async (data: SignupInput) => {
    setSubmitError(null);
    setOtpError(null);
    const normalizedEmail = data.email.trim().toLowerCase();
    const trimmedName = data.fullName.trim();

    toast('Sending 6-digit verification code...', 'loading');

    startTransition(async () => {
      try {
        const { error } = await supabase.auth.signInWithOtp({
          email: normalizedEmail,
          options: {
            shouldCreateUser: true,
            data: { full_name: trimmedName },
          },
        });

        if (error) {
          const errMsg = formatAndLogAuthError(
            'SEND_OTP',
            error,
            'Failed to send verification code. Please try again.'
          );
          setSubmitError(errMsg);
          toast(errMsg, 'error');
          return;
        }

        setPendingDetails({
          fullName: trimmedName,
          email: normalizedEmail,
          password: data.password,
        });
        setOtpDigits(Array(OTP_LENGTH).fill(''));
        setCooldown(RESEND_COOLDOWN_SECONDS);
        setStep('otp');
        toast(`6-digit verification code sent to ${normalizedEmail}`, 'success');
      } catch (err: unknown) {
        const errMsg = formatAndLogAuthError(
          'SEND_OTP_EXCEPTION',
          err,
          'Failed to send verification code. Please try again.'
        );
        setSubmitError(errMsg);
        toast(errMsg, 'error');
      }
    });
  };

  const handleOtpChange = (index: number, rawValue: string) => {
    const cleaned = rawValue.replace(/\D/g, '');
    setOtpError(null);

    if (!cleaned) {
      const updated = [...otpDigits];
      updated[index] = '';
      setOtpDigits(updated);
      return;
    }

    if (cleaned.length > 1) {
      const updated = [...otpDigits];
      for (let i = 0; i < OTP_LENGTH; i++) {
        updated[i] = cleaned[i] || '';
      }
      setOtpDigits(updated);
      const nextFocus = Math.min(cleaned.length, OTP_LENGTH - 1);
      otpInputsRef.current[nextFocus]?.focus();
      return;
    }

    const updated = [...otpDigits];
    updated[index] = cleaned;
    setOtpDigits(updated);

    if (index < OTP_LENGTH - 1) {
      otpInputsRef.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (!pasted) return;

    setOtpError(null);
    const updated = Array(OTP_LENGTH).fill('');
    for (let i = 0; i < pasted.length; i++) {
      updated[i] = pasted[i];
    }
    setOtpDigits(updated);
    const nextFocus = Math.min(pasted.length, OTP_LENGTH - 1);
    otpInputsRef.current[nextFocus]?.focus();
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputsRef.current[index - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      otpInputsRef.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < OTP_LENGTH - 1) {
      e.preventDefault();
      otpInputsRef.current[index + 1]?.focus();
    }
  };

  // Step 2: Verify 6-digit OTP -> attach password & full_name via updateUser -> sync profile -> redirect
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingDetails || verifyingRef.current || isVerifying) return;

    const cleanEmail = pendingDetails.email.trim().toLowerCase();
    const cleanToken = otpDigits.join('').trim();
    if (cleanToken.length !== OTP_LENGTH) {
      setOtpError('Please enter the complete 6-digit verification code.');
      return;
    }

    verifyingRef.current = true;
    setOtpError(null);
    setIsVerifying(true);
    toast('Verifying code and finalizing account...', 'loading');

    try {
      let { data: verifyData, error: verifyError } = await supabase.auth.verifyOtp({
        email: cleanEmail,
        token: cleanToken,
        type: 'email',
      });

      // Fallback: if Supabase issued a signup-confirmation OTP token instead of an email OTP token, retry once with type: 'signup'
      if (verifyError) {
        const errText = (verifyError.message || '').toLowerCase();
        if (errText.includes('expired') || errText.includes('invalid') || verifyError.code === 'otp_expired') {
          const fallbackRes = await supabase.auth.verifyOtp({
            email: cleanEmail,
            token: cleanToken,
            type: 'signup',
          });
          if (!fallbackRes.error) {
            verifyData = fallbackRes.data;
            verifyError = null;
          }
        }
      }

      if (verifyError) {
        const msg = formatAndLogAuthError(
          'VERIFY_OTP',
          verifyError,
          'Invalid or expired verification code. Please try again.'
        );
        setOtpError(msg);
        toast(msg, 'error');
        return;
      }

      const { error: updateError } = await supabase.auth.updateUser({
        password: pendingDetails.password,
        data: {
          full_name: pendingDetails.fullName,
        },
      });

      if (updateError) {
        const msg = formatAndLogAuthError(
          'UPDATE_USER',
          updateError,
          'Verified email, but failed to save password. Please try again.'
        );
        setOtpError(msg);
        toast(msg, 'error');
        return;
      }

      const verifiedUser = verifyData.user || verifyData.session?.user;
      if (verifiedUser) {
        try {
          await (supabase.from('profiles' as any) as any).upsert(
            {
              id: verifiedUser.id,
              full_name: pendingDetails.fullName,
              email: cleanEmail,
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'id' }
          );
        } catch {
          // Profile trigger also initializes row on user creation
        }
      }

      // Clear sensitive password from memory
      setPendingDetails({
        fullName: pendingDetails.fullName,
        email: cleanEmail,
        password: '',
      });

      setStep('verified');
      toast('Email verified and account activated!', 'success');
      router.push('/');
      router.refresh();
    } catch (err: unknown) {
      const msg = formatAndLogAuthError(
        'VERIFY_OTP_EXCEPTION',
        err,
        'Verification failed. Please try again.'
      );
      setOtpError(msg);
      toast(msg, 'error');
    } finally {
      verifyingRef.current = false;
      setIsVerifying(false);
    }
  };

  const handleResendOtp = async () => {
    if (!pendingDetails || cooldown > 0 || isResending || isVerifying) return;

    const cleanEmail = pendingDetails.email.trim().toLowerCase();
    setOtpError(null);
    setOtpDigits(Array(OTP_LENGTH).fill(''));
    setIsResending(true);

    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: cleanEmail,
        options: {
          shouldCreateUser: true,
          data: { full_name: pendingDetails.fullName },
        },
      });

      if (error) {
        const errMsg = formatAndLogAuthError(
          'RESEND_OTP',
          error,
          'Failed to send verification code. Please try again.'
        );
        setOtpError(errMsg);
        toast(errMsg, 'error');
        return;
      }

      setCooldown(RESEND_COOLDOWN_SECONDS);
      toast(`New 6-digit code sent to ${cleanEmail}`, 'success');
      setTimeout(() => {
        otpInputsRef.current[0]?.focus();
      }, 0);
    } catch (err: unknown) {
      const msg = formatAndLogAuthError(
        'RESEND_OTP_EXCEPTION',
        err,
        'Failed to send verification code. Please try again.'
      );
      setOtpError(msg);
      toast(msg, 'error');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-[#FDFBF7] dark:bg-[#0F0F10] text-[#141417] dark:text-[#F5EFE6] font-jost overflow-hidden relative transition-colors duration-500">
      <AuthShowcase />

      <div className="w-full lg:w-[45%] flex flex-col justify-center items-center p-6 sm:p-12 relative z-10 bg-transparent">
        <div className="w-full max-w-[500px] bg-white/80 dark:bg-[#151516]/90 border border-[#E5E5E5] dark:border-white/10 rounded-3xl p-8 sm:p-10 shadow-[0_30px_70px_rgba(0,0,0,0.06)] dark:shadow-[0_30px_70px_rgba(0,0,0,0.4)] backdrop-blur-xl relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-[#D4AF37]/50 via-[#E6C26E] to-[#D4AF37]/50" />

          {step === 'details' && (
            <div>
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
                  Create Account
                </h2>
                <p className="text-xs text-muted/80 dark:text-[#F5EFE6]/60 mt-1.5 font-jost">
                  Verify your email with a 6-digit OTP before activating your account.
                </p>
              </div>

              <form onSubmit={handleSubmit(onSubmitDetails)} className="space-y-4">
                {submitError && (
                  <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs rounded-xl flex items-start gap-2.5">
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{submitError}</span>
                  </div>
                )}

                {/* Full Name */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="fullName"
                    className="text-[11px] text-[#141417]/70 dark:text-[#F5EFE6]/70 uppercase tracking-wider font-semibold"
                  >
                    Full Name
                  </label>
                  <div className="relative group">
                    <User className="w-4 h-4 text-muted/60 absolute left-4 top-1/2 -translate-y-1/2 group-focus-within:text-[#D4AF37] transition-colors" />
                    <input
                      id="fullName"
                      type="text"
                      placeholder="Jane Smith"
                      disabled={isPending}
                      {...register('fullName')}
                      className={`bg-[#FAF8F5] dark:bg-[#1E1E20] border text-sm text-[#141417] dark:text-[#F5EFE6] rounded-xl pl-11 pr-4 py-3.5 w-full focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/20 focus:border-[#D4AF37] transition-all duration-300 placeholder:text-muted/30 ${
                        errors.fullName ? 'border-red-500/50' : 'border-[#E5E5E5] dark:border-white/10'
                      }`}
                    />
                  </div>
                  {errors.fullName && (
                    <p className="text-[10px] text-red-500 dark:text-red-400 font-semibold mt-1">
                      {errors.fullName.message}
                    </p>
                  )}
                </div>

                {/* Email */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="email"
                    className="text-[11px] text-[#141417]/70 dark:text-[#F5EFE6]/70 uppercase tracking-wider font-semibold"
                  >
                    Email Address
                  </label>
                  <div className="relative group">
                    <Mail className="w-4 h-4 text-muted/60 absolute left-4 top-1/2 -translate-y-1/2 group-focus-within:text-[#D4AF37] transition-colors" />
                    <input
                      id="email"
                      type="email"
                      placeholder="name@gmail.com"
                      disabled={isPending}
                      {...register('email')}
                      className={`bg-[#FAF8F5] dark:bg-[#1E1E20] border text-sm text-[#141417] dark:text-[#F5EFE6] rounded-xl pl-11 pr-4 py-3.5 w-full focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/20 focus:border-[#D4AF37] transition-all duration-300 placeholder:text-muted/30 ${
                        errors.email ? 'border-red-500/50' : 'border-[#E5E5E5] dark:border-white/10'
                      }`}
                    />
                  </div>
                  {errors.email && (
                    <p className="text-[10px] text-red-500 dark:text-red-400 font-semibold mt-1">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                {/* Password */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="password"
                    className="text-[11px] text-[#141417]/70 dark:text-[#F5EFE6]/70 uppercase tracking-wider font-semibold"
                  >
                    Password
                  </label>
                  <div className="relative group">
                    <Lock className="w-4 h-4 text-muted/60 absolute left-4 top-1/2 -translate-y-1/2 group-focus-within:text-[#D4AF37] transition-colors" />
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••••••"
                      disabled={isPending}
                      {...register('password')}
                      className={`bg-[#FAF8F5] dark:bg-[#1E1E20] border text-sm text-[#141417] dark:text-[#F5EFE6] rounded-xl pl-11 pr-11 py-3.5 w-full focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/20 focus:border-[#D4AF37] transition-all duration-300 placeholder:text-muted/30 ${
                        errors.password ? 'border-red-500/50' : 'border-[#E5E5E5] dark:border-white/10'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      tabIndex={-1}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-muted/75 hover:text-[#D4AF37] transition-colors"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-[10px] text-red-500 dark:text-red-400 font-semibold mt-1">
                      {errors.password.message}
                    </p>
                  )}
                </div>

                {/* Confirm Password */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="confirmPassword"
                    className="text-[11px] text-[#141417]/70 dark:text-[#F5EFE6]/70 uppercase tracking-wider font-semibold"
                  >
                    Confirm Password
                  </label>
                  <div className="relative group">
                    <Lock className="w-4 h-4 text-muted/60 absolute left-4 top-1/2 -translate-y-1/2 group-focus-within:text-[#D4AF37] transition-colors" />
                    <input
                      id="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="••••••••••••"
                      disabled={isPending}
                      {...register('confirmPassword')}
                      className={`bg-[#FAF8F5] dark:bg-[#1E1E20] border text-sm text-[#141417] dark:text-[#F5EFE6] rounded-xl pl-11 pr-11 py-3.5 w-full focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/20 focus:border-[#D4AF37] transition-all duration-300 placeholder:text-muted/30 ${
                        errors.confirmPassword ? 'border-red-500/50' : 'border-[#E5E5E5] dark:border-white/10'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((v) => !v)}
                      tabIndex={-1}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-muted/75 hover:text-[#D4AF37] transition-colors"
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-[10px] text-red-500 dark:text-red-400 font-semibold mt-1">
                      {errors.confirmPassword.message}
                    </p>
                  )}
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={isPending}
                    className="w-full bg-[#141417] dark:bg-[#D4AF37] hover:bg-[#D4AF37] dark:hover:bg-[#E6C26E] text-white dark:text-black font-jost py-4 rounded-xl flex justify-center items-center gap-2 shadow-lg transition-all duration-300 font-semibold tracking-wider uppercase text-xs disabled:opacity-55 disabled:cursor-not-allowed"
                  >
                    {isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Sending Verification OTP...</span>
                      </>
                    ) : (
                      <>
                        <span>Send Verification Code</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </form>

              <div className="text-center mt-8 pt-6 border-t border-[#F0EFEA] dark:border-[#262626] text-xs text-muted/80 dark:text-[#F5EFE6]/50">
                <span>Already have an account? </span>
                <Link
                  href="/auth/login"
                  className="text-[#D4AF37] hover:text-[#E6C26E] font-semibold transition-colors tracking-wide"
                >
                  Login
                </Link>
              </div>
            </div>
          )}

          {step === 'otp' && pendingDetails && (
            <div className="py-2">
              <div className="text-center pb-6 border-b border-[#F0EFEA] dark:border-[#262626] mb-7">
                <div className="w-14 h-14 mx-auto bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/25 rounded-2xl flex items-center justify-center mb-4">
                  <KeyRound className="w-7 h-7" />
                </div>
                <h2 className="font-cormorant text-3xl font-bold tracking-wide text-[#141417] dark:text-[#F5EFE6]">
                  Verify Your Email
                </h2>
                <p className="text-xs text-muted/80 dark:text-[#F5EFE6]/65 mt-2 font-jost leading-relaxed">
                  Enter the 6-digit verification code sent to{' '}
                  <span className="font-semibold text-[#141417] dark:text-[#F5EFE6]">
                    {pendingDetails.email}
                  </span>
                </p>
              </div>

              <form onSubmit={handleVerifyOtp} className="space-y-6">
                {otpError && (
                  <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs rounded-xl flex items-start gap-2.5">
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{otpError}</span>
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-[11px] text-[#141417]/70 dark:text-[#F5EFE6]/70 uppercase tracking-wider font-semibold block text-center">
                    6-Digit Verification Code
                  </label>
                  <div className="grid grid-cols-6 gap-2 sm:gap-3">
                    {otpDigits.map((digit, index) => (
                      <input
                        key={index}
                        ref={(el) => {
                          otpInputsRef.current[index] = el;
                        }}
                        type="text"
                        inputMode="numeric"
                        autoComplete={index === 0 ? 'one-time-code' : 'off'}
                        maxLength={OTP_LENGTH}
                        value={digit}
                        disabled={isVerifying}
                        onChange={(e) => handleOtpChange(index, e.target.value)}
                        onPaste={handleOtpPaste}
                        onFocus={(e) => e.target.select()}
                        onKeyDown={(e) => handleOtpKeyDown(index, e)}
                        aria-label={`Verification digit ${index + 1}`}
                        className="h-12 sm:h-14 text-center text-lg sm:text-xl font-mono font-bold bg-[#FAF8F5] dark:bg-[#1E1E20] border border-[#E5E5E5] dark:border-white/15 rounded-xl text-[#141417] dark:text-[#F5EFE6] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37] transition-all"
                      />
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isVerifying || otpDigits.join('').length !== OTP_LENGTH}
                  className="w-full bg-[#141417] dark:bg-[#D4AF37] hover:bg-[#D4AF37] dark:hover:bg-[#E6C26E] text-white dark:text-black font-jost py-4 rounded-xl flex justify-center items-center gap-2 shadow-lg transition-all duration-300 font-semibold tracking-wider uppercase text-xs disabled:opacity-55 disabled:cursor-not-allowed"
                >
                  {isVerifying ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Verifying &amp; Creating Account...</span>
                    </>
                  ) : (
                    <>
                      <span>Verify &amp; Create Account</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              <div className="mt-6 pt-5 border-t border-[#F0EFEA] dark:border-[#262626] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={cooldown > 0 || isResending}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#D4AF37] hover:text-[#E6C26E] disabled:text-muted/50 disabled:cursor-not-allowed transition-colors"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isResending ? 'animate-spin' : ''}`} />
                  <span>
                    {cooldown > 0 ? `Resend OTP in ${cooldown}s` : 'Resend OTP'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setStep('details');
                    setOtpError(null);
                    setOtpDigits(Array(OTP_LENGTH).fill(''));
                  }}
                  className="inline-flex items-center gap-1.5 text-muted/80 hover:text-[#141417] dark:hover:text-[#F5EFE6] transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Change Email</span>
                </button>
              </div>
            </div>
          )}

          {step === 'verified' && (
            <div className="text-center py-4 flex flex-col items-center">
              <div className="w-16 h-16 bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20 rounded-full flex items-center justify-center mb-6">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <h3 className="font-cormorant text-2xl font-bold text-[#141417] dark:text-[#F5EFE6] mb-3">
                Account Verified &amp; Activated
              </h3>
              <p className="text-sm text-muted/80 dark:text-[#F5EFE6]/60 leading-relaxed max-w-xs mb-8">
                Your email address has been verified and your AVAAT Design account is active. Redirecting...
              </p>

              <div className="w-full">
                <button
                  type="button"
                  onClick={() => {
                    router.push('/');
                    router.refresh();
                  }}
                  className="w-full bg-[#141417] dark:bg-[#D4AF37] hover:bg-[#D4AF37] dark:hover:bg-[#E6C26E] text-white dark:text-black font-jost py-4 rounded-xl flex justify-center items-center gap-2 shadow-lg transition-all duration-300 font-semibold tracking-wider uppercase text-xs"
                >
                  <span>Continue to AVAAT Designs</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
