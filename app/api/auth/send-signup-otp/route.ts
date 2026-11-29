import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createAdminClient, adminUserExistsByEmail } from '@/lib/supabase/admin';
import { sendSignupOtpEmail } from '@/lib/mailer';

const sendOtpSchema = z.object({
  email: z.string().trim().min(1, 'Email is required').email('Please enter a valid email address'),
});

const OTP_TTL_MINUTES = 10;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = sendOtpSchema.safeParse(body);

    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || 'Please enter a valid email address.';
      return NextResponse.json({ success: false, error: firstError }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase();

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

    // Ensure no account already exists before sending an OTP
    const exists = await adminUserExistsByEmail(supabaseAdmin, email);
    if (exists) {
      return NextResponse.json(
        {
          success: false,
          error: 'An account with this email already exists. Please log in instead.',
        },
        { status: 409 }
      );
    }

    // Generate cryptographically random 6-digit OTP
    const otpCode = crypto.randomInt(100000, 1000000).toString();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + OTP_TTL_MINUTES * 60 * 1000).toISOString();

    // Upsert into pending_signups — do NOT call supabase.auth.signUp() yet
    const { error: upsertError } = await (supabaseAdmin.from('pending_signups' as any) as any).upsert(
      {
        email,
        otp_code: otpCode,
        expires_at: expiresAt,
        created_at: now.toISOString(),
      },
      { onConflict: 'email' }
    );

    if (upsertError) {
      console.error('[SEND SIGNUP OTP DB ERROR]:', upsertError);
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to store pending verification. Please ensure pending_signups migration is applied.',
        },
        { status: 500 }
      );
    }

    const emailRes = await sendSignupOtpEmail(email, otpCode);
    if (!emailRes.success) {
      console.error('[SEND SIGNUP OTP EMAIL ERROR]:', emailRes.error);
      return NextResponse.json(
        {
          success: false,
          error: emailRes.error || 'Failed to send verification email.',
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `A 6-digit verification code has been sent to ${email}.`,
      expiresInMinutes: OTP_TTL_MINUTES,
    });
  } catch (err: any) {
    console.error('[SEND SIGNUP OTP EXCEPTION]:', err);
    return NextResponse.json(
      { success: false, error: err?.message || 'Unexpected error sending verification code.' },
      { status: 500 }
    );
  }
}
