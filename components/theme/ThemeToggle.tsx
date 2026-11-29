'use client';

import { useState, useEffect } from 'react';
import { useTheme } from 'next-themes';
import { Sun, Moon } from 'lucide-react';

export function ThemeToggle() {
  const [mounted, setMounted] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();

  // Ensure SSR safety to prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    // Return a placeholder of matching size to prevent layout shift and keep SSR clean
    return (
      <div
        className="w-11 h-11 md:w-9 md:h-9 border border-gold/20 rounded-full"
        aria-hidden="true"
      />
    );
  }

  const isDark = resolvedTheme === 'dark';

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className="relative p-2 rounded-full border border-charcoal/15 dark:border-gold/30 hover:border-terracotta dark:hover:border-gold bg-white/70 dark:bg-neutral-900/80 hover:bg-white dark:hover:bg-neutral-800 transition-all focus:outline-none focus:ring-2 focus:ring-terracotta dark:focus:ring-gold focus:ring-offset-2 focus:ring-offset-sand dark:focus:ring-offset-neutral-950 w-11 h-11 md:w-9 md:h-9 flex items-center justify-center group"
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
    >
      <div className="relative w-5 h-5 flex items-center justify-center">
        {/* Sun Icon (visible in light mode, rotates out in dark mode) */}
        <Sun className="h-4 w-4 transition-all duration-300 text-gold-dark dark:text-gold transform rotate-0 scale-100 dark:-rotate-90 dark:scale-0 absolute" />

        {/* Moon Icon (visible in dark mode) */}
        <Moon className="h-4 w-4 transition-all duration-300 text-gold-dark dark:text-gold transform rotate-90 scale-0 dark:rotate-0 dark:scale-100 absolute" />
      </div>
    </button>
  );
}
