'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Instagram, MessageCircle, MapPin, Mail } from 'lucide-react';
import { NAV_LINKS } from '@/lib/constants/navigation';
import { FooterContent } from '@/lib/content-types';

interface FooterProps {
  content?: FooterContent;
}

export function Footer({ content }: FooterProps = {}) {
  return (
    <footer className="bg-sand/80 dark:bg-neutral-950/90 backdrop-blur-md border-t border-softBorder dark:border-white/10 transition-colors duration-300">
      {/* Large wordmark banner */}
      <div className="border-b border-softBorder dark:border-white/10 overflow-hidden py-10">
        <p className="font-serif text-[8rem] md:text-[12rem] lg:text-[16rem] text-charcoal/[0.03] dark:text-white/[0.03] leading-none text-center tracking-[0.2em] select-none whitespace-nowrap font-light">
          {content?.wordmark || 'AVAAT'}
        </p>
      </div>

      {/* Main grid */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-24">
          {/* Brand Column */}
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <Image
                  src="/images/logo.png"
                  alt="Avaat Design Logo"
                  width={40}
                  height={40}
                  className="h-10 w-auto object-contain"
                />
                <span className="font-serif text-2xl tracking-wider text-charcoal dark:text-white font-medium uppercase">
                  {content?.brandTitle || 'Avaat Design'}
                </span>
              </div>
              <p className="font-jost text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed mt-1 max-w-md font-normal">
                {content?.description || 'Avaat Design is an interior design and architecture studio creating thoughtful spaces that blend functionality, aesthetics, and timeless design.'}
              </p>
            </div>
            
            {/* Social Icons */}
            <div className="flex gap-5 mt-2">
              {[
                { 
                  href: content?.instagramUrl || 'https://www.instagram.com/avaatdesigns/', 
                  Icon: Instagram, 
                  label: 'Instagram' 
                },
                { 
                  href: content?.whatsappUrl || 'https://wa.me/917976267147', 
                  Icon: MessageCircle, 
                  label: 'WhatsApp' 
                },
                { 
                  href: content?.googleMapsUrl || 'https://www.google.com/maps/place/AVAAT+-+Designs/@26.2434387,72.9837706,17z', 
                  Icon: MapPin, 
                  label: 'Google Maps' 
                },
              ].map(({ href, Icon, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="text-neutral-600 dark:text-neutral-300 hover:text-terracotta dark:hover:text-white transition-colors duration-300"
                >
                  <Icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Company Column */}
          <div>
            <h4 className="font-mono text-[11px] tracking-[0.25em] uppercase text-charcoal dark:text-white font-semibold mb-7">
              Company
            </h4>
            <ul className="space-y-3.5">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-block font-mono text-xs text-neutral-600 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white underline-offset-4 hover:underline decoration-terracotta/70 dark:decoration-gold/80 transition-colors duration-300"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <a
                href="mailto:avaatdesigns.info@gmail.com"
                className="inline-flex items-center gap-2.5 font-mono text-xs text-neutral-600 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white transition-colors duration-300"
              >
                <Mail className="w-3.5 h-3.5 flex-shrink-0 text-terracotta dark:text-gold" />
                avaatdesigns.info@gmail.com
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-softBorder dark:border-white/10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col items-center justify-center gap-4 text-center">
          <p className="font-mono text-xs text-neutral-600 dark:text-neutral-400 tracking-wide">
            {content?.copyright || '© 2026 AVAAT Design Studio. All architectural rights reserved.'}
          </p>
          <div className="flex items-center gap-6">
            <Link
              href="/privacy-policy"
              className="font-jost text-xs text-neutral-600 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white underline-offset-4 hover:underline decoration-terracotta/70 dark:decoration-gold/80 transition-colors duration-300"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms-and-conditions"
              className="font-jost text-xs text-neutral-600 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white underline-offset-4 hover:underline decoration-terracotta/70 dark:decoration-gold/80 transition-colors duration-300"
            >
              Terms &amp; Conditions
            </Link>
          </div>
          <p className="font-mono text-[11px] text-neutral-600 dark:text-neutral-400 tracking-wide">
            Made by orbix 💜
          </p>
        </div>
      </div>
    </footer>
  );
}