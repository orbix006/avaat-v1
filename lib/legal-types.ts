export type LegalPageSlug = 'terms-and-conditions' | 'privacy-policy';

export interface LegalPageData {
  slug: LegalPageSlug;
  title: string;
  subtitle: string;
  content: string;
  updatedAt: string;
}

export type LegalContentBlock =
  | { type: 'h2'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'p'; text: string };

export const DEFAULT_LEGAL_PAGES: Record<LegalPageSlug, LegalPageData> = {
  'terms-and-conditions': {
    slug: 'terms-and-conditions',
    title: 'Terms & Conditions',
    subtitle:
      'Governing architectural consultations, design engagements, intellectual property, and studio services at AVAAT Designs.',
    content: `## 1. Acceptance of Terms
By accessing avaatdesigns.in or engaging AVAAT Designs ("the Studio") for architectural, interior design, renovation, or turnkey consultation services, you agree to be bound by these Terms & Conditions.

## 2. Scope of Architectural & Interior Services
All design proposals, concept boards, 3D visualizations, technical drawings, and execution schedules are governed by a formal project agreement executed between the client and AVAAT Designs.
- Initial website inquiries and consultations are exploratory and do not constitute a binding architectural contract until a formal Letter of Engagement is signed.
- Project timelines and deliverables depend on timely client approvals, statutory clearances, and site readiness.

## 3. Intellectual Property & Design Ownership
All architectural drawings, floor plans, 3D renders, material specifications, photographs, and spatial concepts published on this website or shared during consultations remain the exclusive intellectual property of AVAAT Designs.
- Designs may not be reproduced, distributed, or executed by third parties without prior written consent from the Studio.

## 4. Client Responsibilities & Site Access
Clients agree to provide accurate site dimensions, ownership authorizations, and timely feedback at each milestone. Any structural modifications or third-party vendor changes outside the agreed scope may affect project cost and delivery schedules.

## 5. Fees, Estimates & Revisions
Design fees, procurement estimates, and execution budgets shared during preliminary discussions are indicative. Final pricing is detailed in the signed project quotation. Additional design revisions beyond the agreed scope will be billed separately.

## 6. Limitation of Liability
AVAAT Designs exercises professional care in design specification and execution oversight. The Studio is not liable for delays caused by force majeure, municipal approval timelines, material supply disruptions, or unauthorized site alterations.

## 7. Contact Information
For questions regarding these Terms & Conditions, please contact us at avaatdesigns.info@gmail.com.`,
    updatedAt: '2026-11-29T00:00:00.000Z',
  },
  'privacy-policy': {
    slug: 'privacy-policy',
    title: 'Privacy Policy',
    subtitle:
      'How AVAAT Designs collects, safeguards, and uses personal and project inquiry information shared on our platform.',
    content: `## 1. Information We Collect
When you submit a consultation request, subscribe to updates, or create an account on avaatdesigns.in, we collect the details you voluntarily provide:
- Contact details including your full name, email address, and phone number.
- Project brief details such as project type, estimated budget range, location, and spatial requirements.
- Technical usage data such as browser type, device information, and anonymized analytics.

## 2. How We Use Your Information
AVAAT Designs uses your information solely to deliver and improve our architectural and interior design services:
- Scheduling consultations and responding to project inquiries.
- Sending booking confirmations and project communication emails.
- Maintaining account security, including email OTP verification and password recovery.

## 3. Data Storage & Security
Your consultation records and account credentials are stored securely via Supabase with Row Level Security (RLS) access controls. Only authorized AVAAT Designs studio administrators can review client inquiry submissions.

## 4. Third-Party Services
We rely on trusted infrastructure providers (including Supabase for authentication and database storage, Vercel for hosting, and transactional email delivery services) strictly as necessary to operate the platform. We never sell or rent your personal information to third parties.

## 5. Cookies & Theme Preferences
We use essential browser cookies for authentication sessions and local storage to remember your preferred light or dark display theme.

## 6. Your Rights & Data Deletion
You may request access to, correction of, or deletion of your personal inquiry data at any time by writing to avaatdesigns.info@gmail.com.

## 7. Policy Updates
AVAAT Designs may update this Privacy Policy periodically to reflect studio or regulatory changes. Any revisions will be published on this page with an updated revision timestamp.`,
    updatedAt: '2026-11-29T00:00:00.000Z',
  },
};

export function legalSettingKey(slug: LegalPageSlug): string {
  return slug === 'terms-and-conditions'
    ? 'legal_terms_and_conditions'
    : 'legal_privacy_policy';
}

export function parseLegalContent(raw: string): LegalContentBlock[] {
  const lines = raw.replace(/\r\n/g, '\n').split('\n');
  const blocks: LegalContentBlock[] = [];
  let listBuffer: string[] = [];

  const flushList = () => {
    if (listBuffer.length > 0) {
      blocks.push({ type: 'ul', items: [...listBuffer] });
      listBuffer = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushList();
      continue;
    }

    if (line.startsWith('## ')) {
      flushList();
      blocks.push({ type: 'h2', text: line.slice(3).trim() });
    } else if (line.startsWith('### ')) {
      flushList();
      blocks.push({ type: 'h3', text: line.slice(4).trim() });
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      listBuffer.push(line.slice(2).trim());
    } else {
      flushList();
      blocks.push({ type: 'p', text: line });
    }
  }

  flushList();
  return blocks;
}
