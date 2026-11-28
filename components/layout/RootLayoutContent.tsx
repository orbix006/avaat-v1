'use client';
import { ReactNode, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

interface RootLayoutContentProps {
  children: ReactNode;
}

export function RootLayoutContent({ children }: RootLayoutContentProps) {
  const pathname = usePathname();
  const router = useRouter();
  const isHome = pathname === '/';
  const isAdmin = pathname?.startsWith('/admin');
  const isAuth = pathname?.startsWith('/auth') || pathname?.startsWith('/reset-password');
  const isResetPage = pathname === '/reset-password' || pathname === '/auth/reset-password';

  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (isHome && window.location.hash.includes('type=recovery')) {
      router.replace(`/reset-password${window.location.hash}`);
      return;
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY' && !isResetPage) {
        router.replace('/reset-password');
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [isHome, isResetPage, router]);

  return (
    <>
      {!isHome && !isAdmin && !isAuth && <Navbar />}
      <main className="flex-1 relative z-10">{children}</main>
      {!isHome && !isAdmin && !isAuth && <Footer />}
    </>
  );
}
