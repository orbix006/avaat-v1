import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createAdminClient } from '@/lib/supabase/admin';

const verifyOtpSchema = z.object({
  email: z.string().trim().min(1, 'Email is required').email('Invalid email address'),
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Verification code must be a 6-digit number'),
  password: z.string().min(8, 'Password must contain at least 8 characters.'),
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters'),
});

function timingSafeMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = verifyOtpSchema.safeParse(body);

    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || 'Invalid verification details.';
      return NextResponse.json({ success: false, error: firstError }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase();
    const { otp, password, fullName } = parsed.data;

    const supabaseAdmin = createAdminClient();
    if (!supabaseAdmin) {
      return NextResponse.json(
        {
          success: false,
          error: 'Server configuration error: SUPABASE_SERVICE_ROLE_KEY is not configured.',
        },
        { status: 500 }
      );
    }

    // 1. Fetch pending verification record
    const { data: pending, error: fetchError } = await (
      supabaseAdmin.from('pending_signups' as any) as any
    )
      .select('email, otp_code, expires_at')
      .eq('email', email)
      .maybeSingle();

    if (fetchError) {
      console.error('[VERIFY SIGNUP OTP DB FETCH ERROR]:', fetchError);
      return NextResponse.json(
        { success: false, error: 'Unable to validate verification code.' },
        { status: 500 }
      );
    }

    if (!pending) {
      return NextResponse.json(
        {
          success: false,
          error: 'No pending verification found for this email. Please request a new code.',
        },
        { status: 400 }
      );
    }

    // 2. Check expiration
    const expiresAtMs = new Date(pending.expires_at).getTime();
    if (Number.isNaN(expiresAtMs) || Date.now() > expiresAtMs) {
      await (supabaseAdmin.from('pending_signups' as any) as any)
        .delete()
        .eq('email', email);

      return NextResponse.json(
        {
          success: false,
          error: 'Verification code has expired. Please request a new code.',
        },
        { status: 400 }
      );
    }

    // 3. Verify 6-digit OTP matches
    if (!timingSafeMatch(String(pending.otp_code), otp)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid 6-digit verification code. Please check your inbox and try again.',
        },
        { status: 400 }
      );
    }

    // 4. OTP verified — NOW create the confirmed user in Supabase Auth
    const { data: createdData, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: fullName,
      },
    });

    if (createError || !createdData?.user) {
      console.error('[VERIFY SIGNUP OTP CREATE USER ERROR]:', createError);
      const message = createError?.message || 'Failed to create verified account.';
      const status = message.toLowerCase().includes('already') ? 409 : 400;
      return NextResponse.json({ success: false, error: message }, { status });
    }

    const newUser = createdData.user;
    const nowIso = new Date().toISOString();

    // 5. Ensure profile row exists and carries verified full_name & email
    const { error: profileError } = await (supabaseAdmin.from('profiles' as any) as any).upsert(
      {
        id: newUser.id,
        full_name: fullName,
        email,
        role: 'user',
        updated_at: nowIso,
      },
      { onConflict: 'id' }
    );

    if (profileError) {
      console.warn('[VERIFY SIGNUP OTP PROFILE UPSERT WARNING]:', profileError.message);
    }

    // 6. Remove consumed pending_signups record
    await (supabaseAdmin.from('pending_signups' as any) as any)
      .delete()
      .eq('email', email);

    return NextResponse.json({
      success: true,
      userId: newUser.id,
    });
  } catch (err: any) {
    console.error('[VERIFY SIGNUP OTP EXCEPTION]:', err);
    return NextResponse.json(
      { success: false, error: err?.message || 'Unexpected error verifying signup code.' },
      { status: 500 }
    );
  }
}
