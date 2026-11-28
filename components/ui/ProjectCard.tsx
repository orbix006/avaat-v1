'use client';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { PublishedProject } from '@/types/database';
import { Project as StaticProject } from '@/types/project';
import { cn } from '@/lib/utils';

interface ProjectCardProps {
  project: PublishedProject | StaticProject;
  index?: number;
  className?: string;
}

// Map slug/category keys to customer-facing capitalised labels
const categoryLabels: Record<string, string> = {
  residential: 'Residential',
  commercial: 'Commercial',
  architecture: 'Architecture',
  hospitality: 'Hospitality',
  renovation: 'Renovation',
};

// Demo architectural & interior design photographs matching the HTML reference aesthetic
const DEMO_ARCHITECTURAL_IMAGES: Record<string, string> = {
  '1': 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80', // Kyoto Terraces / Cantilevered architecture
  '2': 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80', // Villa Valmond / Warm sandstone living space
  '3': 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80', // Casa Mirador / Cliffside villa architecture
  '4': 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80', // Belvedere Penthouse / Double-height volume
  '5': 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80', // Lake Geneva Residences / Concrete & water pavilion
  '6': 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80', // Engadin Alpine Refuge / Mountain villa
};

export function ProjectCard({ project, index = 0, className }: ProjectCardProps) {
  // Staggered delay logic for entry reveal animation
  const delay = index * 0.08;

  // Resolve category fallback
  const resolvedCategory = project.category
    ? categoryLabels[project.category.toLowerCase()] ||
    project.category.charAt(0).toUpperCase() + project.category.slice(1)
    : 'Architecture';

  // Resolve location/city fallback text
  const locationText = (() => {
    const proj = project as any;
    if (proj.location && proj.city) {
      return `${proj.location}, ${proj.city}`;
    }
    if (proj.location) {
      return proj.location;
    }
    if (proj.client) {
      return proj.client;
    }
    return 'AVAAT Studio';
  })();

  const projectYear = 'completionYear' in project ? project.completionYear : project.year;
  const descriptionText = 'shortDescription' in project && project.shortDescription
    ? project.shortDescription
    : ('description' in project ? project.description : '');

  // Select cover image: preserves original upload if present, applies architectural demo photograph if placeholder
  const rawCover = project.coverImage;
  const isPlaceholder = !rawCover || rawCover.includes('picsum.photos');
  const demoList = Object.values(DEMO_ARCHITECTURAL_IMAGES);
  const displayImage = isPlaceholder
    ? (DEMO_ARCHITECTURAL_IMAGES[project.id] || demoList[index % demoList.length])
    : rawCover;

  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.75, delay, ease: [0.16, 1, 0.3, 1] }}
      className={cn('project-item group flex flex-col h-full', className)}
    >
      <Link href={`/portfolio/${project.slug}`} className="flex flex-col h-full">
        {/* Main Cover Image Block - 4/5 Aspect Ratio matching HTML reference */}
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-stoneBase border border-softBorder group-hover:border-terracotta/30 transition-all duration-500 shadow-sm">
          {displayImage ? (
            <Image
              src={displayImage}
              alt={project.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              priority={index < 3}
            />
          ) : (
            <div className="absolute inset-0 bg-stoneBase flex flex-col items-center justify-center p-6 text-center select-none">
              <span className="font-serif text-2xl text-charcoal tracking-widest uppercase mb-2">AVAAT</span>
              <span className="font-mono text-[9px] text-warmMuted tracking-[0.3em] uppercase">Bespoke Monograph</span>
            </div>
          )}

          {/* Minimal Year Badge in Top Right */}
          {projectYear && (
            <div className="absolute top-4 right-4 z-10">
              <span className="bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-mono tracking-widest uppercase text-charcoal font-semibold shadow-sm">
                {projectYear}
              </span>
            </div>
          )}

          {/* Category Pill in Top Left */}
          <div className="absolute top-4 left-4 z-10">
            <span className="bg-charcoal/85 backdrop-blur-md text-white px-3 py-1 rounded-full text-[9px] font-mono tracking-widest uppercase font-medium shadow-sm">
              {resolvedCategory}
            </span>
          </div>

          {/* Subtle Hover Reveal Overlay */}
          <div className="absolute inset-0 bg-charcoal/0 group-hover:bg-charcoal/20 transition-all duration-500 flex items-center justify-center">
            <span className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 bg-white/90 text-charcoal font-mono text-[10px] uppercase tracking-wider translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 shadow-lg">
              <span>View Monograph</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>

        {/* Project Meta Info Row */}
        <div className="pt-4 flex flex-col flex-grow">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="font-serif text-2xl text-charcoal group-hover:text-terracotta transition-colors font-normal tracking-tight">
              {project.title}
            </h3>
            <span className="text-[10px] font-mono uppercase text-warmMuted flex-shrink-0">
              {locationText}
            </span>
          </div>
          {descriptionText && (
            <p className="text-xs sm:text-sm text-warmMuted mt-1.5 leading-relaxed line-clamp-2">
              {descriptionText}
            </p>
          )}
        </div>
      </Link>
    </motion.div>
  );
}