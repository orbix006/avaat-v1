import { createServerClient } from '@supabase/ssr';
import { type EmailOtpType } from '@supabase/supabase-js';
import { NextResponse, type NextRequest } from 'next/server';
import { Database } from '@/types/database';

function getSafeNextPath(rawNext: string | null, type: string | null): string {
  if (rawNext && rawNext.startsWith('/') && !rawNext.startsWith('//')) {
    return rawNext;
  }
  if (type === 'recovery') {
    return '/reset-password';
  }
  return '/';
}

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const { searchParams, origin, pathname } = requestUrl;
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type') as EmailOtpType | null;
  const next = getSafeNextPath(searchParams.get('next'), type);

  const forwardedHost = request.headers.get('x-forwarded-host');
  const isLocalEnv = process.env.NODE_ENV === 'development';
  const redirectOrigin = !isLocalEnv && forwardedHost ? `https://${forwardedHost}` : origin;

  console.log(
    `[AUTH CALLBACK] Path: ${pathname}, Code: ${code ? 'Present' : 'Absent'}, TokenHash: ${tokenHash ? 'Present' : 'Absent'}, Type: ${type || 'None'}, Next: ${next}`
  );

  const cookiesToApply: { name: string; value: string; options: any }[] = [];
  const headersToApply: Record<string, string> = {};

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

  const supabase = createServerClient<Database>(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach((cookie) => cookiesToApply.push(cookie));
        if (headers) {
          Object.assign(headersToApply, headers);
        }
      },
    },
  });

  let exchangeError: string | null = null;

  if (code) {
    try {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) {
        console.error('[AUTH CALLBACK ERROR] Failed to exchange code for session:', error);
        exchangeError = error.message;
      } else {
        console.log('[AUTH CALLBACK SUCCESS] Code successfully exchanged for session.');
      }
    } catch (err: any) {
      console.error('[AUTH CALLBACK EXCEPTION] Unexpected error during code exchange:', err);
      exchangeError = err?.message || 'Unable to verify authentication link.';
    }
  } else if (tokenHash && type) {
    try {
      const { error } = await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type,
      });
      if (error) {
        console.error('[AUTH CALLBACK ERROR] Failed to verify OTP token_hash:', error);
        exchangeError = error.message;
      } else {
        console.log('[AUTH CALLBACK SUCCESS] Token hash verified successfully.');
      }
    } catch (err: any) {
      console.error('[AUTH CALLBACK EXCEPTION] Unexpected error during token_hash verification:', err);
      exchangeError = err?.message || 'Unable to verify authentication link.';
    }
  }

  let destination = new URL(next, redirectOrigin);

  if (exchangeError) {
    const isRecoveryRedirect =
      type === 'recovery' ||
      next.startsWith('/reset-password') ||
      next.startsWith('/auth/reset-password');
    destination = new URL(isRecoveryRedirect ? '/reset-password' : '/auth/login', redirectOrigin);
    destination.searchParams.set('error', exchangeError);
  }

  const response = NextResponse.redirect(destination);

  cookiesToApply.forEach(({ name, value, options }) => {
    response.cookies.set(name, value, options);
  });

  Object.entries(headersToApply).forEach(([key, value]) => {
    response.headers.set(key, value);
  });

  return response;
}
