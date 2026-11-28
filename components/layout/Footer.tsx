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
    <footer className="bg-sand/80 backdrop-blur-md border-t border-softBorder">
      {/* Large wordmark banner */}
      <div className="border-b border-softBorder overflow-hidden py-10">
        <p className="font-serif text-[8rem] md:text-[12rem] lg:text-[16rem] text-charcoal/[0.03] leading-none text-center tracking-[0.2em] select-none whitespace-nowrap font-light">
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
                <span className="font-serif text-2xl tracking-wider text-charcoal font-medium uppercase">
                  {content?.brandTitle || 'Avaat Design'}
                </span>
              </div>
              <p className="font-jost text-sm text-warmMuted leading-relaxed mt-1 max-w-md font-normal">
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
                  className="text-warmMuted hover:text-terracotta transition-colors duration-300"
                >
                  <Icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Company Column */}
          <div>
            <h4 className="font-mono text-[11px] tracking-[0.25em] uppercase text-charcoal font-semibold mb-7">
              Company
            </h4>
            <ul className="space-y-3.5">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="font-mono text-xs text-warmMuted hover:text-charcoal transition-colors duration-300"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <a
                href="mailto:avaatdesigns.info@gmail.com"
                className="flex items-center gap-2.5 font-mono text-xs text-warmMuted hover:text-terracotta transition-colors"
              >
                <Mail className="w-3.5 h-3.5 flex-shrink-0 text-terracotta" />
                avaatdesigns.info@gmail.com
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-softBorder">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col items-center justify-center gap-4 text-center">
          <p className="font-mono text-xs text-warmMuted tracking-wide">
            {content?.copyright || '© 2026 AVAAT Design Studio. All architectural rights reserved.'}
          </p>
          <div className="flex items-center gap-6">
            <Link
              href="/privacy"
              className="font-jost text-xs text-muted/50 hover:text-gold transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="font-jost text-xs text-muted/50 hover:text-gold transition-colors"
            >
              Terms of Service
            </Link>
          </div>
          <p className="font-mono text-[11px] text-warmMuted/80 dark:text-neutral-400 tracking-wide">
            Made by{' '}
            <a
              href="https://github.com/orbix006"
              target="_blank"
              rel="noopener noreferrer"
              className="text-charcoal/80 dark:text-neutral-300 hover:text-terracotta dark:hover:text-gold underline-offset-4 hover:underline transition-colors duration-300"
            >
              orbix
            </a>{' '}
            💜
          </p>
        </div>
      </div>
    </footer>
  );
}