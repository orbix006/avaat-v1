import type { Metadata } from 'next';
import { Contact } from '@/components/sections/Contact';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Start a project with AVAAT Design. Tell us about your vision and we\'ll get back to you within 24 hours.',
};

export default async function ContactPage() {
  return (
    <>
      {/* Hero banner */}
      <section className="relative pt-44 pb-4 bg-transparent overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <span className="font-mono text-[11px] tracking-[0.25em] uppercase text-terracotta font-semibold block mb-4">Let&apos;s Talk</span>
          <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl text-charcoal leading-tight mb-6 font-normal tracking-tight">
            Start a <em className="italic font-light">Conversation</em>
          </h1>
          <div className="w-20 h-px bg-terracotta mx-auto mb-6" />
          <p className="font-jost text-warmMuted text-base md:text-lg max-w-xl mx-auto leading-relaxed">
            Every great space starts with a conversation. Share your vision and we&apos;ll collaborate to bring it into reality.
          </p>
        </div>
      </section>

      {/* Full contact section */}
      <Contact />

      {/* FAQ */}
      <section className="section-pad bg-stoneBase/30 border-t border-softBorder">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl">
          <div className="text-center mb-14">
            <span className="font-mono text-[11px] tracking-[0.25em] uppercase text-terracotta font-semibold block mb-3">FAQ</span>
            <h2 className="font-serif text-4xl md:text-5xl text-charcoal font-normal tracking-tight">Common Questions</h2>
            <div className="w-16 h-px bg-softBorder mx-auto mt-6" />
          </div>
          <div className="space-y-0 divide-y divide-softBorder">
            {[
              {
                q: 'How does an architectural or interior project begin?',
                a: 'Every project begins with a personal discovery meeting to review your site, spatial needs, aesthetics, timeline, and budget. From there, we prepare a bespoke concept proposal.',
              },
              {
                q: 'Do you take on projects outside your primary city?',
                a: 'Yes, AVAAT Design undertakes select residential and commercial projects across India and internationally. Our workflow integrates digital site models and structured milestones.',
              },
              {
                q: 'What is your studio design methodology?',
                a: 'We operate through an end-to-end framework: Spatial Conceptualization → Material & Millwork Strategy → 3D Visualization → Technical Documentation → Execution & Site Supervision.',
              },
              {
                q: 'What is the typical timeline for an architectural or interior project?',
                a: 'Timelines vary by scale. A residential interior typically spans 3–6 months, while full architectural new builds range from 9–18 months depending on scope.',
              },
            ].map(({ q, a }) => (
              <details key={q} className="group py-6 cursor-pointer list-none">
                <summary className="flex items-center justify-between font-serif text-2xl text-charcoal group-open:text-terracotta transition-colors list-none">
                  {q}
                  <span className="text-terracotta text-2xl group-open:rotate-45 transition-transform duration-300 ml-4 flex-shrink-0">
                    +
                  </span>
                </summary>
                <p className="font-jost text-sm text-warmMuted leading-relaxed mt-4 pr-8">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}