import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ServiceCard } from '@/components/ui/ServiceCard';
import { getActiveServices } from '@/lib/supabase/queries';
import { SERVICES } from '@/lib/constants/services';
import { ServicesContent } from '@/lib/content-types';

interface ServicesProps {
  content?: ServicesContent;
}

// Refined Skeleton Loading component matching the exact luxury design system
export function ServiceCardSkeleton() {
  return (
    <div className="relative p-8 md:p-10 rounded-2xl bg-white/75 border border-softBorder overflow-hidden flex flex-col h-full animate-pulse select-none">
      {/* Icon Frame Placeholder */}
      <div className="w-12 h-12 bg-charcoal/5 border border-softBorder rounded-xl mb-6" />
      {/* Title Placeholder */}
      <div className="h-6 w-2/3 bg-charcoal/10 mb-4 rounded" />
      {/* Description Line 1 Placeholder */}
      <div className="h-4 w-full bg-charcoal/5 mb-2 rounded" />
      {/* Description Line 2 Placeholder */}
      <div className="h-4 w-5/6 bg-charcoal/5 mb-8 rounded" />
    </div>
  );
}

export function ServicesSkeleton() {
  return (
    <section className="section-pad bg-transparent relative overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-16">
          <div className="h-4 w-24 bg-terracotta/20 mx-auto mb-3 rounded animate-pulse" />
          <div className="h-10 w-80 bg-charcoal/10 mx-auto mb-6 rounded animate-pulse" />
          <div className="h-4 w-[450px] bg-charcoal/5 mx-auto rounded animate-pulse hidden md:block" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {Array.from({ length: 3 }).map((_, i) => (
            <ServiceCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

// Complete Services Server Component
export async function Services({ content }: ServicesProps = {}) {
  try {
    let services = await getActiveServices();

    if (!services || services.length === 0) {
      services = SERVICES as any;
    }

    return (
      <section id="services" className="section-pad bg-transparent relative overflow-hidden">
        {/* Soft background luxury glow mapping */}
        <div className="absolute left-1/4 top-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-sandstone/[0.05] blur-[150px] pointer-events-none" />

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <SectionHeading
              eyebrow={content?.eyebrow || 'Scope & Practice'}
              heading={content?.heading || 'Architectural Disciplines'}
              subheading={content?.description || 'From masterplanning and spatial flow engineering to custom furniture procurement and art curation, our atelier delivers end-to-end realization.'}
              center
            />
          </div>

          {/* Grid with luxury spacing */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {services.map((service, i) => (
              <ServiceCard key={service.id} service={service} index={i} />
            ))}
          </div>

          <div className="mt-16 text-center">
            <Link
              href={content?.btnHref || '/services'}
              id="services-view-all"
              className="inline-flex items-center gap-3 font-mono text-xs tracking-[0.2em] uppercase text-charcoal hover:text-terracotta transition-all duration-300 group"
            >
              {content?.btnText || 'Explore All Disciplines'}
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
            </Link>
          </div>
        </div>
      </section>
    );
  } catch (error) {
    console.error('Error rendering Services section:', error);
    return (
      <section id="services" className="section-pad bg-transparent relative overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {SERVICES.map((service, i) => (
              <ServiceCard key={service.id} service={service} index={i} />
            ))}
          </div>
        </div>
      </section>
    );
  }
}