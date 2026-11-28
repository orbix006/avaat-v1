import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Hero } from '@/components/sections/Hero';
import { About } from '@/components/sections/About';
import { Services, ServicesSkeleton } from '@/components/sections/Services';
import { Portfolio, PortfolioSkeleton } from '@/components/sections/Portfolio';
import { Process } from '@/components/sections/Process';
import { WhyAvaat } from '@/components/sections/WhyAvaat';
import { BeforeAfter, BeforeAfterSkeleton } from '@/components/sections/BeforeAfter';
import { SocialConnect } from '@/components/sections/SocialConnect';
import { Contact } from '@/components/sections/Contact';
import { Footer } from '@/components/layout/Footer';
import { getActiveHeroSlides, getSiteSettings } from '@/lib/supabase/queries';
import { getPublishedContent } from '@/lib/content-store';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const content = await getPublishedContent();
  return {
    title: content.seo.metaTitle || 'AVAAT Design | Premium Architectural & Interior Design Agency',
    description:
      content.seo.metaDescription ||
      'AVAAT Design creates refined architectural and interior environments that balance beauty, functionality, and individuality.',
    openGraph: {
      title: content.seo.ogTitle || 'AVAAT Design — Architecture & Interior Studio',
      description:
        content.seo.ogDescription ||
        'Creating refined architectural and interior environments that balance beauty, functionality, and individuality.',
      images: [content.seo.ogImage || '/og-image.jpg'],
    },
  };
}

export default async function Home() {
  // Fetch active hero slides, settings, and CMS published content in parallel on the server
  const [slides, settings, content] = await Promise.all([
    getActiveHeroSlides(),
    getSiteSettings(),
    getPublishedContent(),
  ]);

  return (
    <>
      <Navbar content={content.nav} />
      <Hero slides={slides} settings={settings} content={content.hero} />
      <About content={content.about} />
      <Suspense fallback={<ServicesSkeleton />}>
        <Services content={content.services} />
      </Suspense>
      <Suspense fallback={<PortfolioSkeleton />}>
        <Portfolio content={content.portfolio} />
      </Suspense>
      <Process content={content.process} />
      <WhyAvaat />
      <Suspense fallback={<BeforeAfterSkeleton />}>
        <BeforeAfter />
      </Suspense>
      <SocialConnect />
      <Contact content={content.contact} />
      <Footer content={content.footer} />
    </>
  );
}
