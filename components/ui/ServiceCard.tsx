'use client';
import { motion } from 'framer-motion';

import {
  Sparkles,
  Compass,
  Hammer,
  Layout,
  Box,
  Layers,
  Palette,
  Shield,
  Building,
  Heart,
  Award,
  PenTool,
  Home,
} from 'lucide-react';
import { Service as DBService } from '@/types/database';
import { Service as StaticService } from '@/types/service';
import { cn } from '@/lib/utils';

const LucideIconMap: Record<string, any> = {
  Sparkles,
  Compass,
  Hammer,
  Layout,
  Box,
  Layers,
  Palette,
  Shield,
  Building,
  Heart,
  Award,
  PenTool,
  Home,
};

interface ServiceCardProps {
  service: DBService | StaticService;
  index?: number;
  className?: string;
}

// Dynamically retrieves and renders the appropriate icon based on name, inline SVG, or fallback
const renderServiceIcon = (iconName: string | null | undefined, iconSvg: string | null | undefined) => {
  // 1. If inline SVG is provided, render it safely
  if (iconSvg) {
    return (
      <div
        className="w-5 h-5 text-gold flex items-center justify-center [&>svg]:w-full [&>svg]:h-full [&>svg]:stroke-current"
        dangerouslySetInnerHTML={{ __html: iconSvg }}
      />
    );
  }

  // 2. If icon name is provided, look it up in Lucide icons map
  if (iconName) {
    const LucideIconComponent = LucideIconMap[iconName];
    if (LucideIconComponent) {
      return <LucideIconComponent className="w-5 h-5 text-gold stroke-[1.5]" />;
    }
  }

  // 3. Fallback: Luxury themed Sparkles icon if no matching icon is found
  return <Sparkles className="w-5 h-5 text-gold stroke-[1.5]" />;
};

export function ServiceCard({ service, index = 0, className }: ServiceCardProps) {
  // Staggered reveal delay animation calculation
  const animationDelay = index * 0.08;

  // Fallback to description if shortDescription is missing, with a final luxury text fallback if both are empty
  const displayDescription =
    (('shortDescription' in service && service.shortDescription) || service.description) ||
    'Bespoke design curation and spatial execution services tailored to your aesthetic vision.';

  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.7, delay: animationDelay, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -4 }}
      className={cn(
        'group relative p-8 md:p-10 rounded-2xl bg-white/75 backdrop-blur-md border border-softBorder hover:border-terracotta/30 hover:shadow-[0_16px_36px_-12px_rgba(22,21,20,0.06)] transition-all duration-400 flex flex-col h-full overflow-hidden',
        className
      )}
    >
      {/* Phase Indicator */}
      <span className="font-mono text-[11px] text-terracotta font-semibold uppercase tracking-[0.2em] mb-4 block">
        Phase 0{index + 1}
      </span>

      {/* Icon Frame */}
      <div className="w-12 h-12 rounded-xl border border-softBorder bg-sand/60 flex items-center justify-center text-charcoal group-hover:text-terracotta transition-colors duration-300 mb-6 flex-shrink-0">
        {renderServiceIcon(service.iconName, 'iconSvg' in service ? service.iconSvg : undefined)}
      </div>

      {/* Service Title */}
      <h3 className="font-serif text-2xl sm:text-3xl text-charcoal group-hover:text-terracotta transition-colors duration-300 mb-3 font-normal tracking-tight">
        {service.title}
      </h3>

      {/* Description */}
      <p className="font-jost text-sm sm:text-base text-warmMuted leading-relaxed flex-grow font-normal">
        {displayDescription}
      </p>
    </motion.div>
  );
}