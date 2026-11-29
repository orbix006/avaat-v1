-- =====================================================================
-- Migration: Dynamic Legal Pages (Terms & Conditions, Privacy Policy)
-- Date: 2026-11-29
-- =====================================================================

CREATE TABLE IF NOT EXISTS public.site_legal_pages (
  slug       TEXT PRIMARY KEY,
  title      TEXT NOT NULL,
  subtitle   TEXT NOT NULL DEFAULT '',
  content    TEXT NOT NULL,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.site_legal_pages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "site_legal_pages: public can read" ON public.site_legal_pages;
CREATE POLICY "site_legal_pages: public can read"
  ON public.site_legal_pages
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "site_legal_pages: admins can insert" ON public.site_legal_pages;
CREATE POLICY "site_legal_pages: admins can insert"
  ON public.site_legal_pages
  FOR INSERT
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "site_legal_pages: admins can update" ON public.site_legal_pages;
CREATE POLICY "site_legal_pages: admins can update"
  ON public.site_legal_pages
  FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "site_legal_pages: admins can delete" ON public.site_legal_pages;
CREATE POLICY "site_legal_pages: admins can delete"
  ON public.site_legal_pages
  FOR DELETE
  USING (public.is_admin());

INSERT INTO public.site_legal_pages (slug, title, subtitle, content)
VALUES
  (
    'terms-and-conditions',
    'Terms & Conditions',
    'Governing architectural consultations, design engagements, intellectual property, and studio services at AVAAT Designs.',
    E'## 1. Acceptance of Terms\nBy accessing avaatdesigns.in or engaging AVAAT Designs ("the Studio") for architectural, interior design, renovation, or turnkey consultation services, you agree to be bound by these Terms & Conditions.\n\n## 2. Scope of Architectural & Interior Services\nAll design proposals, concept boards, 3D visualizations, technical drawings, and execution schedules are governed by a formal project agreement executed between the client and AVAAT Designs.\n- Initial website inquiries and consultations are exploratory and do not constitute a binding architectural contract until a formal Letter of Engagement is signed.\n- Project timelines and deliverables depend on timely client approvals, statutory clearances, and site readiness.\n\n## 3. Intellectual Property & Design Ownership\nAll architectural drawings, floor plans, 3D renders, material specifications, photographs, and spatial concepts published on this website or shared during consultations remain the exclusive intellectual property of AVAAT Designs.\n- Designs may not be reproduced, distributed, or executed by third parties without prior written consent from the Studio.\n\n## 4. Client Responsibilities & Site Access\nClients agree to provide accurate site dimensions, ownership authorizations, and timely feedback at each milestone. Any structural modifications or third-party vendor changes outside the agreed scope may affect project cost and delivery schedules.\n\n## 5. Fees, Estimates & Revisions\nDesign fees, procurement estimates, and execution budgets shared during preliminary discussions are indicative. Final pricing is detailed in the signed project quotation. Additional design revisions beyond the agreed scope will be billed separately.\n\n## 6. Limitation of Liability\nAVAAT Designs exercises professional care in design specification and execution oversight. The Studio is not liable for delays caused by force majeure, municipal approval timelines, material supply disruptions, or unauthorized site alterations.\n\n## 7. Contact Information\nFor questions regarding these Terms & Conditions, please contact us at avaatdesigns.info@gmail.com.'
  ),
  (
    'privacy-policy',
    'Privacy Policy',
    'How AVAAT Designs collects, safeguards, and uses personal and project inquiry information shared on our platform.',
    E'## 1. Information We Collect\nWhen you submit a consultation request, subscribe to updates, or create an account on avaatdesigns.in, we collect the details you voluntarily provide:\n- Contact details including your full name, email address, and phone number.\n- Project brief details such as project type, estimated budget range, location, and spatial requirements.\n- Technical usage data such as browser type, device information, and anonymized analytics.\n\n## 2. How We Use Your Information\nAVAAT Designs uses your information solely to deliver and improve our architectural and interior design services:\n- Scheduling consultations and responding to project inquiries.\n- Sending booking confirmations and project communication emails.\n- Maintaining account security, including email OTP verification and password recovery.\n\n## 3. Data Storage & Security\nYour consultation records and account credentials are stored securely via Supabase with Row Level Security (RLS) access controls. Only authorized AVAAT Designs studio administrators can review client inquiry submissions.\n\n## 4. Third-Party Services\nWe rely on trusted infrastructure providers (including Supabase for authentication and database storage, Vercel for hosting, and transactional email delivery services) strictly as necessary to operate the platform. We never sell or rent your personal information to third parties.\n\n## 5. Cookies & Theme Preferences\nWe use essential browser cookies for authentication sessions and local storage to remember your preferred light or dark display theme.\n\n## 6. Your Rights & Data Deletion\nYou may request access to, correction of, or deletion of your personal inquiry data at any time by writing to avaatdesigns.info@gmail.com.\n\n## 7. Policy Updates\nAVAAT Designs may update this Privacy Policy periodically to reflect studio or regulatory changes. Any revisions will be published on this page with an updated revision timestamp.'
  )
ON CONFLICT (slug) DO NOTHING;
