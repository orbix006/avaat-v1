'use client';
import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FeatureCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  index?: number;
  className?: string;
}

export function FeatureCard({ icon: Icon, title, description, index = 0, className }: FeatureCardProps) {
  // Staggered delay for scroll-reveal animation
  const delay = index * 0.08;

  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.75, delay, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -4 }}
      className={cn(
        'group relative p-8 md:p-10 rounded-2xl bg-white/85 dark:bg-neutral-900 backdrop-blur-md border border-neutral-200 dark:border-neutral-800 hover:border-terracotta/40 dark:hover:border-gold/40 hover:shadow-[0_16px_36px_-12px_rgba(22,21,20,0.08)] dark:hover:shadow-[0_16px_36px_-12px_rgba(0,0,0,0.45)] transition-all duration-400 flex flex-col h-full overflow-hidden',
        className
      )}
    >
      {/* Index indicator */}
      <span className="font-mono text-[11px] text-terracotta dark:text-gold font-semibold uppercase tracking-[0.2em] mb-4 block">
        0{index + 1} / STANDARD
      </span>

      {/* Icon Frame */}
      <div className="w-12 h-12 rounded-xl border border-neutral-300/70 dark:border-white/10 bg-neutral-200/80 dark:bg-white/10 flex items-center justify-center text-neutral-900 dark:text-white group-hover:text-terracotta dark:group-hover:text-gold transition-colors duration-300 mb-6 flex-shrink-0">
        <Icon className="w-5 h-5 relative z-10 stroke-[1.75]" />
      </div>

      {/* Title */}
      <h3 className="font-serif text-2xl sm:text-3xl text-neutral-900 dark:text-white group-hover:text-terracotta dark:group-hover:text-gold transition-colors duration-300 mb-3 font-normal tracking-tight">
        {title}
      </h3>

      {/* Description */}
      <p className="font-jost text-sm sm:text-base text-neutral-700 dark:text-neutral-300 leading-relaxed flex-grow font-normal">
        {description}
      </p>
    </motion.div>
  );
}
