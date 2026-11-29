import type { Metadata } from 'next';
import { getLegalPage } from '@/lib/legal-pages';
import { LegalPageView } from '@/components/legal/LegalPageView';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getLegalPage('privacy-policy');
  return {
    title: page.title,
    description: page.subtitle || 'Privacy Policy for AVAAT Designs.',
  };
}

export default async function PrivacyPolicyPage() {
  const page = await getLegalPage('privacy-policy');

  return (
    <LegalPageView
      page={page}
      alternateLink={{ label: 'Terms & Conditions', href: '/terms-and-conditions' }}
    />
  );
}
