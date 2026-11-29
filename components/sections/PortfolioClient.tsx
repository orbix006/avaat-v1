'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ProjectCard } from '@/components/ui/ProjectCard';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { PublishedProject } from '@/types/database';
import { Project as StaticProject } from '@/types/project';
import { cn } from '@/lib/utils';
import { PortfolioContent } from '@/lib/content-types';

type PortfolioProject = PublishedProject | StaticProject;

interface PortfolioClientProps {
  projects: PortfolioProject[];
  content?: PortfolioContent;
}

type Filter = 'all' | 'residential' | 'commercial' | 'architecture' | 'hospitality' | 'renovation';

const FILTERS: { label: string; value: Filter }[] = [
  { label: 'All Works', value: 'all' },
  { label: 'Residential', value: 'residential' },
  { label: 'Architecture', value: 'architecture' },
  { label: 'Commercial', value: 'commercial' },
  { label: 'Hospitality', value: 'hospitality' },
  { label: 'Renovation', value: 'renovation' },
];

export function PortfolioClient({ projects, content }: PortfolioClientProps) {
  const [activeFilter, setActiveFilter] = useState<Filter>('all');

  // Perform case-insensitive category filtering
  const filteredProjects = activeFilter === 'all'
    ? projects
    : projects.filter((p) => p.category?.toLowerCase() === activeFilter);

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
      {/* Row containing section heading and custom categorized tabs */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 mb-14">
        <SectionHeading
          eyebrow={content?.eyebrow || 'Architectural Portfolio'}
          heading={content?.heading || 'Selected Projects'}
          subheading={content?.description}
        />

        {/* Filter buttons matching HTML pill tabs */}
        <div className="flex flex-wrap gap-2.5">
          {FILTERS.map(({ label, value }) => (
            <button
              key={value}
              id={`portfolio-filter-${value}`}
              onClick={() => setActiveFilter(value)}
              className={cn(
                'font-mono text-[10px] tracking-wider uppercase px-4 py-2 rounded-full transition-all duration-300 select-none',
                activeFilter === value
                  ? 'bg-charcoal dark:bg-gold text-white dark:text-[#161514] shadow-sm'
                  : 'bg-white/80 dark:bg-neutral-900 text-neutral-900 dark:text-neutral-200 border border-neutral-200 dark:border-neutral-800 hover:border-charcoal dark:hover:border-gold hover:bg-white dark:hover:bg-neutral-800'
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid wrapper with Framer Motion layout transitions */}
      {filteredProjects.length > 0 ? (
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project, i) => (
              <motion.div
                key={project.id}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.4, ease: 'easeInOut' }}
              >
                <ProjectCard project={project} index={i} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        /* Empty category state fallback */
        <div className="text-center py-20 rounded-2xl border border-dashed border-softBorder bg-white/40">
          <p className="font-mono text-xs text-warmMuted tracking-wider uppercase">
            No monographs found in this category.
          </p>
        </div>
      )}
    </div>
  );
}
