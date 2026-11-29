'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getUserRole, signOut } from '@/lib/auth';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { NavContent } from '@/lib/content-types';

interface NavbarProps {
  content?: NavContent;
}

// Defined exact navigation links requested
const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Portfolio', href: '/#portfolio' },
  { label: 'Process', href: '/#process' },
  { label: 'Contact', href: '/#contact' },
];

export function Navbar({ content }: NavbarProps = {}) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [role, setRole] = useState<string | null>(null);
  const [loadingRole, setLoadingRole] = useState(true);
  const pathname = usePathname();

  useEffect(() => {
    let mounted = true;
    async function checkRole() {
      const currentRole = await getUserRole();
      if (mounted) {
        setRole(currentRole);
        setLoadingRole(false);
      }
    }
    checkRole();
    return () => { mounted = false; };
  }, []);

  const handleLogout = async () => {
    await signOut();
    setRole(null);
    window.location.href = '/';
  };

  const configuredLinks = (content?.links && content.links.length > 0) ? content.links : NAV_LINKS;
  const centerLinks = [...configuredLinks];
  if (role === 'admin' || role === 'super_admin') {
    centerLinks.push({ label: 'Admin Panel', href: '/admin' });
  }

  const mobileLinks: { label: string; href: string; onClick?: () => void }[] = [
    ...configuredLinks,
  ];

  if (role === 'admin' || role === 'super_admin') {
    mobileLinks.push({ label: 'Admin Panel', href: '/admin' });
  }

  if (role) {
    mobileLinks.push({
      label: 'Logout',
      href: '#',
      onClick: handleLogout
    });
  } else {
    mobileLinks.push({
      label: 'Login',
      href: '/auth/login'
    });
  }

  mobileLinks.push({ label: 'Book Consultation', href: '/#contact' });

  // Scroll handler for dynamic background transformation
  useEffect(() => {
    let isScrolled = false;
    const onScroll = () => {
      const shouldScroll = window.scrollY > 30;
      if (shouldScroll !== isScrolled) {
        isScrolled = shouldScroll;
        setScrolled(shouldScroll);
      }
    };
    // Run on mount to check initial scroll position
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile menu on route change and reset body scroll
  useEffect(() => {
    setMenuOpen(false);
    document.body.style.overflow = '';
  }, [pathname]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  return (
    <>
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className={cn(
          'fixed top-0 inset-x-0 z-50 transition-all duration-500',
          scrolled
            ? 'bg-sand/90 dark:bg-neutral-950/90 backdrop-blur-md border-b border-softBorder dark:border-white/10 py-3.5 shadow-sm'
            : 'bg-transparent py-5'
        )}
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center justify-between h-14">
            {/* Logo Image + Brand Name Text */}
            <Link
              href="/"
              className="group flex items-baseline gap-2.5 leading-none z-50 select-none"
            >
              <Image
                src="/images/logo.png"
                alt="Avaat Design Logo"
                width={36}
                height={36}
                className="h-8 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                priority
              />
              <span className="font-serif text-2xl tracking-[0.22em] uppercase font-light text-charcoal dark:text-[#F5EFE6]">
                {content?.brandTitle || 'AVAAT'}
              </span>
              <span className="text-[9px] font-mono uppercase tracking-widest text-warmMuted dark:text-neutral-400 hidden sm:inline">
                &bull; {content?.tagline || 'Architecture & Interiors'}
              </span>
            </Link>

            {/* Desktop Navigation Links */}
            <ul className="hidden md:flex items-center gap-8">
              {centerLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className={cn(
                        'relative py-2 font-mono text-[11px] tracking-[0.2em] uppercase transition-colors duration-300 group block font-medium',
                        isActive
                          ? 'text-charcoal dark:text-[#F5EFE6]'
                          : 'text-warmMuted dark:text-neutral-400 hover:text-charcoal dark:hover:text-[#F5EFE6]'
                      )}
                    >
                      {link.label}
                      {/* Interactive Terracotta Slide Underline */}
                      <span
                        className={cn(
                          'absolute bottom-0 left-0 h-px bg-terracotta transition-all duration-300',
                          isActive ? 'w-full' : 'w-0 group-hover:w-full'
                        )}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="hidden md:flex items-center gap-5">
              {!loadingRole && (
                role ? (
                  <button
                    onClick={handleLogout}
                    className="font-mono text-[10px] text-warmMuted hover:text-charcoal uppercase tracking-[0.2em] transition-colors"
                  >
                    Logout
                  </button>
                ) : (
                  <Link
                    href="/auth/login"
                    className="font-mono text-[10px] text-warmMuted hover:text-charcoal uppercase tracking-[0.2em] transition-colors"
                  >
                    Login
                  </Link>
                )
              )}

              <ThemeToggle />

              {/* CTA Option: Book Consultation */}
              <Link
                href={content?.ctaHref || '/#contact'}
                id="navbar-cta"
                className="hidden md:inline-flex items-center px-5 py-2.5 rounded-full bg-charcoal dark:bg-gold text-white dark:text-[#161514] font-mono text-[10px] uppercase tracking-[0.18em] font-semibold hover:bg-terracotta dark:hover:bg-gold-light transition-colors shadow-sm"
              >
                {content?.ctaText || 'Book Consultation'}
              </Link>
            </div>

            {/* Mobile Right Action Group: Theme Toggle + Hamburger/Close Trigger */}
            <div className="flex items-center gap-2 md:hidden relative z-50">
              <ThemeToggle />
              <button
                id="mobile-menu-toggle"
                onClick={() => setMenuOpen((o) => !o)}
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={menuOpen}
                className="text-ivory dark:text-neutral-100 hover:text-gold transition-colors p-2 -mr-2"
              >
                {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </nav>
        </div>
      </motion.header>

      {/* Mobile Full-Screen Overlay Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: 'easeInOut' }}
            className="fixed inset-0 z-40 bg-[#F7F5F0] dark:bg-neutral-950 flex flex-col items-center justify-center"
          >
            {/* Top gold line accent */}
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-gold to-transparent opacity-30" />

            {/* Decorative layout elements */}
            <div className="absolute top-0 left-[10%] w-px h-1/4 bg-gradient-to-b from-transparent to-gold/10" />
            <div className="absolute bottom-0 right-[10%] w-px h-1/4 bg-gradient-to-t from-transparent to-gold/10" />

            <nav className="w-full text-center">
              <ul className="flex flex-col items-center gap-6">
                {!loadingRole && mobileLinks.map((link, i) => {
                  const isActive = pathname === link.href;
                  return (
                    <motion.li
                      key={link.label + '-' + link.href}
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 15 }}
                      transition={{
                        delay: i * 0.05 + 0.1,
                        duration: 0.5,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                    >
                      {link.onClick ? (
                        <button
                          onClick={() => {
                            setMenuOpen(false);
                            link.onClick?.();
                          }}
                          className="font-cormorant text-4xl sm:text-5xl tracking-wide text-ivory dark:text-neutral-100 hover:text-gold transition-colors duration-300 block py-1 w-full text-center"
                        >
                          {link.label}
                        </button>
                      ) : (
                        <Link
                          href={link.href}
                          onClick={() => setMenuOpen(false)}
                          className={cn(
                            'font-cormorant text-4xl sm:text-5xl tracking-wide transition-colors duration-300 block py-1',
                            isActive ? 'text-gold italic font-medium' : 'text-ivory dark:text-neutral-100 hover:text-gold'
                          )}
                        >
                          {link.label}
                        </Link>
                      )}
                    </motion.li>
                  );
                })}
              </ul>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}