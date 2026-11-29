-- =====================================================================
-- Migration: Pending Signups Table for Pre-Account Email OTP Verification
-- Date: 2026-11-29
-- =====================================================================

CREATE TABLE IF NOT EXISTS public.pending_signups (
  email      TEXT PRIMARY KEY,
  otp_code   TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.pending_signups ENABLE ROW LEVEL SECURITY;

-- Intentionally no public RLS policies:
-- Only server-side API routes authenticated with SUPABASE_SERVICE_ROLE_KEY can read/write this table.
