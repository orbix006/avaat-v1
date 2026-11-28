import dynamic from 'next/dynamic';
import { getPublishedProjects } from '@/lib/supabase/queries';

const BeforeAfterClient = dynamic(
  () => import('@/components/sections/BeforeAfterClient').then((mod) => mod.BeforeAfterClient),
  {
    ssr: false,
    loading: () => (
      <div className="aspect-[4/3] w-full bg-stoneBase/60 rounded-2xl border border-softBorder animate-pulse" />
    ),
  }
);

// Before & After loading placeholder
export function BeforeAfterSkeleton() {
  return (
    <section className="section-pad bg-transparent select-none">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-20 items-center">
          {/* Left Text Column Placeholder */}
          <div className="lg:col-span-5 flex flex-col justify-center animate-pulse">
            <div className="h-4 w-24 bg-terracotta/20 mb-3 rounded" />
            <div className="h-10 w-64 bg-charcoal/10 mb-6 rounded" />
            <div className="space-y-2.5">
              <div className="h-4 w-full bg-charcoal/10 rounded" />
              <div className="h-4 w-5/6 bg-charcoal/10 rounded" />
              <div className="h-4 w-4/5 bg-charcoal/10 rounded" />
            </div>
          </div>
          {/* Right Slider Column Placeholder */}
          <div className="lg:col-span-7">
            <div className="relative aspect-[4/3] w-full bg-stoneBase/60 rounded-2xl border border-softBorder animate-pulse" />
          </div>
        </div>
      </div>
    </section>
  );
}

const DEMO_BEFORE_AFTER_PROJECTS: any[] = [
  {
    id: 'demo-ba-1',
    title: 'The Belvedere Duplex',
    slug: 'belvedere-duplex',
    category: 'residential',
    status: 'published',
    location: 'Zurich',
    city: 'Switzerland',
    completionYear: 2024,
    shortDescription: 'Complete spatial reconfiguration introducing natural light through vaulted embrasures and bespoke travertine millwork.',
    coverImage: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
    beforeAfter: {
      id: 'ba-1',
      projectId: 'demo-ba-1',
      beforeImage: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80',
      afterImage: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
      beforeLabel: 'Initial Condition',
      afterLabel: 'AVAAT Realization',
      metrics: [],
      createdAt: '',
      updatedAt: '',
    },
  },
  {
    id: 'demo-ba-2',
    title: 'Hôtel Particulier Salon',
    slug: 'hotel-particulier',
    category: 'renovation',
    status: 'published',
    location: 'Saint-Germain, Paris',
    city: 'France',
    completionYear: 2024,
    shortDescription: 'Historic 19th-century salon revitalized with lime plaster wash, oiled oak flooring, and custom bronze hearths.',
    coverImage: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80',
    beforeAfter: {
      id: 'ba-2',
      projectId: 'demo-ba-2',
      beforeImage: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1200&q=80',
      afterImage: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80',
      beforeLabel: 'Unrestored Shell',
      afterLabel: 'Completed Monograph',
      metrics: [],
      createdAt: '',
      updatedAt: '',
    },
  },
];

// Complete BeforeAfter Server Component
export async function BeforeAfter() {
  try {
    const projects = await getPublishedProjects();

    // Filter projects containing valid before/after records
    let beforeAfterProjects = projects.filter(
      (p) => p.beforeAfter && p.beforeAfter.beforeImage && p.beforeAfter.afterImage
    );

    // If database returned empty or is not configured, fall back to architectural demo comparisons
    if (!beforeAfterProjects || beforeAfterProjects.length === 0) {
      beforeAfterProjects = DEMO_BEFORE_AFTER_PROJECTS as any;
    }

    return (
      <section id="before-after" className="section-pad bg-transparent relative overflow-hidden">
        {/* Soft background luxury glow mapping */}
        <div className="absolute left-0 top-1/4 w-[400px] h-[400px] rounded-full bg-sandstone/[0.05] blur-[100px] pointer-events-none" />
        
        <BeforeAfterClient projects={beforeAfterProjects} />
      </section>
    );
  } catch (error) {
    console.error('Error rendering BeforeAfter section:', error);
    return (
      <section id="before-after" className="section-pad bg-transparent relative overflow-hidden">
        <BeforeAfterClient projects={DEMO_BEFORE_AFTER_PROJECTS as any} />
      </section>
    );
  }
}