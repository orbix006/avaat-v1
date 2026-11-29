'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactCompareImage from 'react-compare-image';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { PublishedProject } from '@/types/database';
import { cn } from '@/lib/utils';

interface BeforeAfterClientProps {
  projects: PublishedProject[];
}

export function BeforeAfterClient({ projects }: BeforeAfterClientProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeProject = projects[activeIndex];
  const beforeAfter = activeProject.beforeAfter!;

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
      {/* Selector Navigation if multiple projects exist */}
      {projects.length > 1 && (
        <div className="flex flex-wrap gap-2.5 justify-center mb-14 border-b border-softBorder pb-6 max-w-2xl mx-auto">
          {projects.map((project, idx) => (
            <button
              key={project.id}
              onClick={() => setActiveIndex(idx)}
              aria-pressed={activeIndex === idx}
              aria-label={`View before/after for ${project.title}`}
              className={cn(
                'font-mono text-[10px] tracking-wider uppercase px-4 py-2 rounded-full transition-all duration-300 select-none',
                activeIndex === idx
                  ? 'bg-charcoal dark:bg-gold text-white dark:text-[#161514] shadow-sm'
                  : 'bg-white/80 dark:bg-neutral-900 text-neutral-900 dark:text-neutral-200 border border-neutral-200 dark:border-neutral-800 hover:border-charcoal dark:hover:border-gold hover:bg-white dark:hover:bg-neutral-800'
              )}
            >
              {project.title}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-20 items-center">
        
        {/* Left Column: Project Info & Details */}
        <div className="lg:col-span-5 flex flex-col justify-center">
          <SectionHeading
            eyebrow="Transformation"
            heading="Refined Spaces"
          />

          <AnimatePresence mode="wait">
            <motion.div
              key={activeProject.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="space-y-6"
            >
              <div>
                <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-terracotta font-semibold">Case Study</span>
                <h3 className="font-serif text-3xl sm:text-4xl text-charcoal mt-1 font-normal tracking-tight">{activeProject.title}</h3>
                <p className="font-mono text-xs text-warmMuted mt-1.5">
                  {activeProject.location} {activeProject.city ? `\u00B7 ${activeProject.city}` : ''}
                </p>
              </div>

              {activeProject.shortDescription && (
                <p className="font-jost text-base text-warmMuted leading-relaxed font-normal max-w-md">
                  {activeProject.shortDescription}
                </p>
              )}

              {/* Display custom metrics if they exist in the DB */}
              {beforeAfter.metrics && Array.isArray(beforeAfter.metrics) && beforeAfter.metrics.length > 0 && (
                <div className="border-t border-softBorder pt-6">
                  <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-warmMuted block mb-4">Key Metrics</span>
                  <div className="grid grid-cols-2 gap-6">
                    {beforeAfter.metrics.map((m: any, idx: number) => {
                      const value = typeof m === 'object' ? m.value : m;
                      const label = typeof m === 'object' ? m.label : 'Result';
                      return (
                        <div key={idx}>
                          <p className="font-serif text-3xl text-charcoal">{value}</p>
                          <p className="font-mono text-[9px] text-warmMuted tracking-wider uppercase mt-1">{label}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Right Column: Comparative Slider */}
        <div className="lg:col-span-7">
          <div
            role="img"
            aria-label={`Before and after comparison for ${activeProject.title}`}
            className="relative aspect-[4/3] w-full rounded-2xl bg-stoneBase border border-softBorder shadow-xl overflow-hidden select-none"
          >
            <ReactCompareImage
              leftImage={beforeAfter.beforeImage}
              rightImage={beforeAfter.afterImage}
              leftImageLabel={beforeAfter.beforeLabel || 'Before'}
              rightImageLabel={beforeAfter.afterLabel || 'After'}
              sliderLineColor="#161514"
              handle={
                <div className="w-10 h-10 rounded-full bg-white border border-charcoal/30 shadow-md flex items-center justify-center cursor-ew-resize">
                  <svg className="w-3.5 h-3.5 text-charcoal" fill="currentColor" viewBox="0 0 16 16">
                    <path d="M5 4l-3 4 3 4M11 4l3 4-3 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
                  </svg>
                </div>
              }
              sliderLineWidth={1.5}
            />
          </div>
        </div>

      </div>
    </div>
  );
}
