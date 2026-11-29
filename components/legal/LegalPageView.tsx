import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { LegalPageData, parseLegalContent } from '@/lib/legal-types';

interface LegalPageViewProps {
  page: LegalPageData;
  alternateLink: { label: string; href: string };
}

export function LegalPageView({ page, alternateLink }: LegalPageViewProps) {
  const blocks = parseLegalContent(page.content);
  const formattedDate = (() => {
    try {
      return new Date(page.updatedAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return 'November 29, 2026';
    }
  })();

  return (
    <section className="pt-32 pb-24 min-h-screen">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
        <div className="mb-8 flex items-center justify-between gap-4 flex-wrap">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-warmMuted hover:text-terracotta dark:hover:text-gold transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>
          <Link
            href={alternateLink.href}
            className="font-mono text-[11px] uppercase tracking-[0.2em] text-terracotta dark:text-gold hover:underline underline-offset-4"
          >
            {alternateLink.label} →
          </Link>
        </div>

        <article className="bg-white/80 dark:bg-neutral-900/80 border border-softBorder dark:border-white/10 rounded-3xl p-8 sm:p-12 lg:p-14 shadow-sm backdrop-blur-md">
          <header className="pb-8 mb-10 border-b border-softBorder dark:border-white/10">
            <span className="font-mono text-[11px] tracking-[0.25em] uppercase text-terracotta dark:text-gold font-semibold block mb-3">
              AVAAT Designs • Studio Governance
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl font-light text-charcoal dark:text-[#F5EFE6] tracking-tight leading-tight">
              {page.title}
            </h1>
            {page.subtitle && (
              <p className="font-jost text-sm sm:text-base text-warmMuted dark:text-neutral-300 mt-3 leading-relaxed">
                {page.subtitle}
              </p>
            )}
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-warmMuted/80 dark:text-neutral-400 mt-5">
              Last Updated: {formattedDate}
            </p>
          </header>

          <div className="space-y-6">
            {blocks.map((block, index) => {
              if (block.type === 'h2') {
                return (
                  <h2
                    key={index}
                    className="font-serif text-2xl sm:text-3xl font-normal text-charcoal dark:text-[#F5EFE6] pt-4 first:pt-0 tracking-tight"
                  >
                    {block.text}
                  </h2>
                );
              }
              if (block.type === 'h3') {
                return (
                  <h3
                    key={index}
                    className="font-serif text-xl font-medium text-charcoal dark:text-[#F5EFE6] pt-2"
                  >
                    {block.text}
                  </h3>
                );
              }
              if (block.type === 'ul') {
                return (
                  <ul key={index} className="space-y-2.5 pl-5 list-disc marker:text-terracotta dark:marker:text-gold">
                    {block.items.map((item, itemIdx) => (
                      <li
                        key={itemIdx}
                        className="font-jost text-sm sm:text-base text-warmMuted dark:text-neutral-300 leading-relaxed"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                );
              }
              return (
                <p
                  key={index}
                  className="font-jost text-sm sm:text-base text-warmMuted dark:text-neutral-300 leading-relaxed"
                >
                  {block.text}
                </p>
              );
            })}
          </div>
        </article>
      </div>
    </section>
  );
}
