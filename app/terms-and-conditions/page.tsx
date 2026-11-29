import type { Metadata } from 'next';
import { getLegalPage } from '@/lib/legal-pages';
import { LegalPageView } from '@/components/legal/LegalPageView';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getLegalPage('terms-and-conditions');
  return {
    title: page.title,
    description: page.subtitle || 'Terms & Conditions for AVAAT Designs.',
  };
}

export default async function TermsAndConditionsPage() {
  const page = await getLegalPage('terms-and-conditions');

  return (
    <LegalPageView
      page={page}
      alternateLink={{ label: 'Privacy Policy', href: '/privacy-policy' }}
    />
  );
}
