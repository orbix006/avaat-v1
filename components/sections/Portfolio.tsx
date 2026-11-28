import { PortfolioClient } from '@/components/sections/PortfolioClient';
import { getPublishedProjects } from '@/lib/supabase/queries';
import { PROJECTS } from '@/lib/constants/projects';
import { PortfolioContent } from '@/lib/content-types';

interface PortfolioProps {
  content?: PortfolioContent;
}

// Project Card Skeleton UI
export function ProjectCardSkeleton() {
  return (
    <div className="relative aspect-[4/5] w-full rounded-2xl bg-stoneBase/60 border border-softBorder overflow-hidden animate-pulse">
      {/* Category badge skeleton */}
      <div className="absolute top-4 left-4 w-20 h-6 bg-charcoal/10 rounded-full z-10" />
      {/* Info overlay skeleton */}
      <div className="absolute bottom-4 left-4 right-4 h-12 bg-charcoal/5 rounded-xl" />
    </div>
  );
}

// Portfolio Section Skeleton UI
export function PortfolioSkeleton() {
  return (
    <section className="section-pad bg-transparent relative select-none">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-10 mb-14">
          <div>
            <div className="h-4 w-24 bg-terracotta/20 mb-3 rounded animate-pulse" />
            <div className="h-10 w-64 bg-charcoal/10 rounded animate-pulse" />
          </div>
          {/* Mock filters placeholder */}
          <div className="flex flex-wrap gap-2.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="w-20 h-9 bg-stoneBase rounded-full border border-softBorder animate-pulse" />
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
          {Array.from({ length: 3 }).map((_, i) => (
            <ProjectCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

// Complete Portfolio Server Component
export async function Portfolio({ content }: PortfolioProps = {}) {
  try {
    let projects = await getPublishedProjects();

    // If database returned empty or is not configured, fall back to project portfolio
    if (!projects || projects.length === 0) {
      projects = PROJECTS as any;
    }

    // Sort:
    // 1. Featured projects first (featured === true comes first)
    // 2. Ordering sort order ascending
    // 3. Newest projects descending as fallback
    const sortedProjects = [...projects].sort((a, b) => {
      if (a.featured !== b.featured) {
        return a.featured ? -1 : 1;
      }
      if (a.order !== undefined && b.order !== undefined && a.order !== b.order) {
        return a.order - b.order;
      }
      return 0;
    });

    return (
      <section id="portfolio" className="section-pad bg-transparent relative overflow-hidden">
        {/* Soft background luxury glow mapping */}
        <div className="absolute right-0 top-1/3 w-[500px] h-[500px] rounded-full bg-sandstone/[0.05] blur-[120px] pointer-events-none" />
        
        <PortfolioClient projects={sortedProjects} content={content} />
      </section>
    );
  } catch (error) {
    console.error('Error rendering Portfolio section:', error);
    return (
      <section id="portfolio" className="section-pad bg-transparent relative overflow-hidden">
        <PortfolioClient projects={PROJECTS as any} content={content} />
      </section>
    );
  }
}