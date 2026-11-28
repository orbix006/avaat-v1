'use client';

import { useEffect, useRef } from 'react';

export function ArchitecturalBackground() {
  const schematicsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          if (schematicsRef.current) {
            const scrollY = window.pageYOffset || document.documentElement.scrollTop;
            // Smooth drift matching reference video
            schematicsRef.current.style.transform = `translate3d(0, ${scrollY * 0.08}px, 0)`;
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none"
    >
      {/* 1. Technical Architectural Grid */}
      <div className="absolute inset-0 arch-grid-bg" />

      {/* 2. Soft Ambient Radial Glows (Sandstone & Terracotta) */}
      <div className="absolute inset-0 ambient-glow-1" />
      <div className="absolute inset-0 ambient-glow-2" />

      {/* 3. Natural Paper / Stone Grain Noise Overlay */}
      <div className="absolute inset-0 noise-overlay" />

      {/* 4. Precision Architectural Drafting Schematics Layer */}
      <div
        ref={schematicsRef}
        id="arch-schematics"
        className="absolute inset-0 transition-transform duration-300 ease-out will-change-transform opacity-80"
      >
        {/* 01. Top Right: Precision Floor Plan Schematic (Structural axes, room tags, columns, doors, dimensions) */}
        <svg
          className="absolute -top-10 -right-16 sm:right-6 lg:right-16 w-[420px] sm:w-[580px] lg:w-[680px] h-[520px]"
          viewBox="0 0 700 520"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Structural Grid Axis Bubbles & Dashed Grid Lines */}
          <g className="arch-vector">
            <line x1="60" y1="50" x2="640" y2="50" strokeDasharray="4,6" />
            <line x1="60" y1="210" x2="640" y2="210" strokeDasharray="4,6" />
            <line x1="60" y1="390" x2="640" y2="390" strokeDasharray="4,6" />
            <line x1="120" y1="20" x2="120" y2="440" strokeDasharray="4,6" />
            <line x1="330" y1="20" x2="330" y2="440" strokeDasharray="4,6" />
            <line x1="560" y1="20" x2="560" y2="440" strokeDasharray="4,6" />
          </g>

          {/* Axis Callout Indicators */}
          <g>
            <circle cx="120" cy="20" r="10" stroke="currentColor" className="stroke-charcoal/20 dark:stroke-sand/20" fill="none" />
            <text x="120" y="23" textAnchor="middle" className="arch-text font-bold">A</text>
            <circle cx="330" cy="20" r="10" stroke="currentColor" className="stroke-charcoal/20 dark:stroke-sand/20" fill="none" />
            <text x="330" y="23" textAnchor="middle" className="arch-text font-bold">B</text>
            <circle cx="560" cy="20" r="10" stroke="currentColor" className="stroke-charcoal/20 dark:stroke-sand/20" fill="none" />
            <text x="560" y="23" textAnchor="middle" className="arch-text font-bold">C</text>

            <circle cx="30" cy="50" r="10" stroke="currentColor" className="stroke-charcoal/20 dark:stroke-sand/20" fill="none" />
            <text x="30" y="53" textAnchor="middle" className="arch-text font-bold">01</text>
            <circle cx="30" cy="210" r="10" stroke="currentColor" className="stroke-charcoal/20 dark:stroke-sand/20" fill="none" />
            <text x="30" y="213" textAnchor="middle" className="arch-text font-bold">02</text>
            <circle cx="30" cy="390" r="10" stroke="currentColor" className="stroke-charcoal/20 dark:stroke-sand/20" fill="none" />
            <text x="30" y="393" textAnchor="middle" className="arch-text font-bold">03</text>
          </g>

          {/* Architectural Outer & Inner Walls */}
          <g strokeWidth="1.8" className="arch-vector">
            <rect x="120" y="50" width="440" height="340" />
            <line x1="330" y1="50" x2="330" y2="240" />
            <line x1="120" y1="210" x2="260" y2="210" />
            <line x1="330" y1="280" x2="330" y2="390" />
            <line x1="330" y1="240" x2="480" y2="240" />
          </g>

          {/* Reinforced Concrete Structural Columns */}
          <g className="fill-charcoal/15 dark:fill-sand/20">
            <rect x="114" y="44" width="12" height="12" />
            <rect x="324" y="44" width="12" height="12" />
            <rect x="554" y="44" width="12" height="12" />
            <rect x="114" y="204" width="12" height="12" />
            <rect x="324" y="204" width="12" height="12" />
            <rect x="554" y="204" width="12" height="12" />
            <rect x="114" y="384" width="12" height="12" />
            <rect x="324" y="384" width="12" height="12" />
            <rect x="554" y="384" width="12" height="12" />
          </g>

          {/* Architectural Door Swings (Arc & Leaf) */}
          <g className="arch-vector-accent" strokeWidth="1">
            <line x1="260" y1="210" x2="260" y2="250" />
            <path d="M 260 250 A 40 40 0 0 0 300 210" strokeDasharray="2,3" />
            <line x1="330" y1="240" x2="365" y2="240" />
            <path d="M 365 240 A 35 35 0 0 1 330 275" strokeDasharray="2,3" />
          </g>

          {/* Window Mullions & Glazing Lines */}
          <g className="arch-vector" strokeWidth="0.8">
            <line x1="170" y1="46" x2="280" y2="46" className="stroke-terracotta/40 dark:stroke-brass/40" />
            <line x1="170" y1="54" x2="280" y2="54" className="stroke-terracotta/40 dark:stroke-brass/40" />
            <line x1="400" y1="46" x2="510" y2="46" className="stroke-terracotta/40 dark:stroke-brass/40" />
            <line x1="400" y1="54" x2="510" y2="54" className="stroke-terracotta/40 dark:stroke-brass/40" />
            <line x1="564" y1="100" x2="564" y2="180" className="stroke-terracotta/40 dark:stroke-brass/40" />
          </g>

          {/* Dimension Strings & Extension Ticks */}
          <g className="arch-vector" strokeWidth="0.75">
            {/* Top Horizontal Dimension Line */}
            <line x1="120" y1="72" x2="330" y2="72" />
            <line x1="117" y1="76" x2="123" y2="68" strokeWidth="1.2" className="stroke-charcoal/30 dark:stroke-sand/30" />
            <line x1="327" y1="76" x2="333" y2="68" strokeWidth="1.2" className="stroke-charcoal/30 dark:stroke-sand/30" />
            <text x="225" y="66" textAnchor="middle" className="arch-text">5 250 MM</text>

            <line x1="330" y1="72" x2="560" y2="72" />
            <line x1="557" y1="76" x2="563" y2="68" strokeWidth="1.2" className="stroke-charcoal/30 dark:stroke-sand/30" />
            <text x="445" y="66" textAnchor="middle" className="arch-text">5 800 MM</text>

            {/* Right Vertical Dimension Line */}
            <line x1="585" y1="50" x2="585" y2="390" />
            <line x1="581" y1="53" x2="589" y2="47" strokeWidth="1.2" className="stroke-charcoal/30 dark:stroke-sand/30" />
            <line x1="581" y1="393" x2="589" y2="387" strokeWidth="1.2" className="stroke-charcoal/30 dark:stroke-sand/30" />
            <text x="615" y="222" textAnchor="middle" transform="rotate(90,615,222)" className="arch-text">8 500 MM</text>
          </g>

          {/* Room Names & Spatial Area Tags */}
          <text x="210" y="140" className="arch-text font-bold">SALON PRINCIPAL</text>
          <text x="210" y="152" className="arch-text">SURF. 44.8 M²</text>
          <text x="210" y="164" className="arch-text-accent">FINISH: TRAVERTINE</text>

          <text x="420" y="140" className="arch-text font-bold">ATELIER • ARCHIVES</text>
          <text x="420" y="152" className="arch-text">SURF. 32.5 M²</text>

          <text x="220" y="300" className="arch-text font-bold">LOGGIA SUD</text>
          <text x="220" y="312" className="arch-text">TERRASSE HONED OAK</text>
        </svg>

        {/* 02. Mid-Left: Section & Elevation Profile (Datum levels, roof cantilever, floor slabs, louvers) */}
        <svg
          className="absolute top-[48vh] -left-12 sm:left-4 lg:left-12 w-[340px] sm:w-[460px] lg:w-[540px] h-[480px]"
          viewBox="0 0 540 480"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Datum Level Indicators (Right side datum callouts) */}
          <g className="arch-vector" strokeWidth="0.8">
            {/* Level +9.60m Roof */}
            <line x1="40" y1="80" x2="440" y2="80" strokeDasharray="3,5" />
            <polygon points="440,80 460,73 460,87" className="fill-terracotta/30 stroke-terracotta/60 dark:fill-brass/30 dark:stroke-brass/60" strokeWidth="0.8" />
            <text x="468" y="83" className="arch-text-accent font-bold">+9.60 M ROOF PARAPET</text>

            {/* Level +6.40m Penthouse */}
            <line x1="40" y1="180" x2="440" y2="180" strokeDasharray="3,5" />
            <polygon points="440,180 460,173 460,187" className="fill-charcoal/15 stroke-charcoal/30 dark:fill-sand/15 dark:stroke-sand/30" strokeWidth="0.8" />
            <text x="468" y="183" className="arch-text">+6.40 M NIVEAU 02</text>

            {/* Level +3.20m Mid Floor */}
            <line x1="40" y1="280" x2="440" y2="280" strokeDasharray="3,5" />
            <polygon points="440,280 460,273 460,287" className="fill-charcoal/15 stroke-charcoal/30 dark:fill-sand/15 dark:stroke-sand/30" strokeWidth="0.8" />
            <text x="468" y="283" className="arch-text">+3.20 M NIVEAU 01</text>

            {/* Level +0.00m Ground Datum */}
            <line x1="20" y1="380" x2="440" y2="380" strokeWidth="1.4" className="stroke-charcoal/40 dark:stroke-sand/40" />
            <polygon points="440,380 460,373 460,387" className="fill-terracotta/50 stroke-terracotta/80 dark:fill-brass/50 dark:stroke-brass/80" strokeWidth="0.8" />
            <text x="468" y="383" className="arch-text-accent font-bold">±0.00 M REZ-DE-CHAUSSÉE</text>
          </g>

          {/* Section Elevation Outlines (Building Silhouette) */}
          <g className="arch-vector" strokeWidth="1.5">
            {/* Overhanging Roof Slab */}
            <rect x="70" y="70" width="340" height="14" className="fill-charcoal/[0.03] dark:fill-sand/[0.04]" />
            {/* Top Floor Slab */}
            <rect x="110" y="172" width="280" height="12" className="fill-charcoal/[0.03] dark:fill-sand/[0.04]" />
            {/* First Floor Cantilever Terrace */}
            <rect x="60" y="272" width="350" height="14" className="fill-charcoal/[0.03] dark:fill-sand/[0.04]" />
            {/* Podium Base Slab */}
            <rect x="40" y="372" width="390" height="20" className="fill-charcoal/[0.05] dark:fill-sand/[0.06]" />

            {/* Structural Columns & Vertical Mullions */}
            <line x1="110" y1="84" x2="110" y2="372" strokeWidth="2" />
            <line x1="240" y1="84" x2="240" y2="372" strokeWidth="2" />
            <line x1="370" y1="84" x2="370" y2="372" strokeWidth="2" />

            {/* Brise-Soleil Vertical Timber Louvers */}
            <g className="stroke-terracotta/25 dark:stroke-brass/30" strokeWidth="0.75">
              <line x1="130" y1="84" x2="130" y2="172" />
              <line x1="140" y1="84" x2="140" y2="172" />
              <line x1="150" y1="84" x2="150" y2="172" />
              <line x1="160" y1="84" x2="160" y2="172" />
              <line x1="170" y1="84" x2="170" y2="172" />
              <line x1="180" y1="84" x2="180" y2="172" />
              <line x1="190" y1="84" x2="190" y2="172" />
              <line x1="200" y1="84" x2="200" y2="172" />
            </g>
          </g>

          {/* Section Elevation Title */}
          <text x="60" y="425" className="arch-text font-bold">COUPE ARCHITECTURALE TRANSVERSALE • AA&apos;</text>
          <text x="60" y="440" className="arch-text">ÉCHELLE: 1:100 • ATELIER AVAAT</text>
        </svg>

        {/* 03. Bottom Right: Compass Rose, Technical Scale Bar & Detail Callout Circle */}
        <svg
          className="absolute bottom-8 right-6 sm:right-16 w-[280px] sm:w-[340px] h-[220px]"
          viewBox="0 0 340 220"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Compass Rose / North Indicator */}
          <g transform="translate(60, 80)">
            <circle cx="0" cy="0" r="34" className="arch-vector" strokeWidth="0.8" strokeDasharray="2,3" />
            <circle cx="0" cy="0" r="30" className="arch-vector" strokeWidth="0.8" />
            {/* North Arrow */}
            <polygon points="0,-28 6,0 0,-4" className="fill-terracotta/85 dark:fill-brass/85" />
            <polygon points="0,-28 -6,0 0,-4" className="fill-charcoal/40 dark:fill-sand/40" />
            <polygon points="0,28 6,0 0,4" className="fill-charcoal/15 dark:fill-sand/15" />
            <polygon points="0,28 -6,0 0,4" className="fill-charcoal/25 dark:fill-sand/25" />
            <text x="0" y="-34" textAnchor="middle" className="arch-text-accent font-bold">N</text>
            <text x="0" y="42" textAnchor="middle" className="arch-text">S</text>
            <text x="38" y="3" textAnchor="middle" className="arch-text">E</text>
            <text x="-38" y="3" textAnchor="middle" className="arch-text">W</text>
            <text x="0" y="3" textAnchor="middle" className="arch-text" fontSize="6px">18°30&apos;E</text>
          </g>

          {/* Detail Callout Indicator */}
          <g transform="translate(220, 70)">
            <circle cx="0" cy="0" r="26" className="stroke-terracotta/50 dark:stroke-brass/50" strokeWidth="1.2" fill="none" />
            <line x1="-26" y1="0" x2="26" y2="0" className="stroke-terracotta/40 dark:stroke-brass/40" strokeWidth="0.8" />
            <text x="0" y="-8" textAnchor="middle" className="arch-text-accent font-bold">DET. 04</text>
            <text x="0" y="14" textAnchor="middle" className="arch-text">A - 108</text>
            {/* Leader Line */}
            <polyline points="24,10 60,30 90,30" className="arch-vector-accent" strokeWidth="0.8" />
            <text x="65" y="24" className="arch-text">FACADE REVEAL</text>
          </g>

          {/* Metric Architectural Scale Bar */}
          <g transform="translate(40, 170)">
            <rect x="0" y="0" width="40" height="5" className="fill-charcoal/30 dark:fill-sand/30" />
            <rect x="40" y="0" width="40" height="5" fill="none" className="stroke-charcoal/30 dark:stroke-sand/30" strokeWidth="0.8" />
            <rect x="80" y="0" width="40" height="5" className="fill-charcoal/30 dark:fill-sand/30" />
            <rect x="120" y="0" width="80" height="5" fill="none" className="stroke-charcoal/30 dark:stroke-sand/30" strokeWidth="0.8" />
            <text x="0" y="-4" textAnchor="middle" className="arch-text">0</text>
            <text x="40" y="-4" textAnchor="middle" className="arch-text">1M</text>
            <text x="80" y="-4" textAnchor="middle" className="arch-text">2M</text>
            <text x="120" y="-4" textAnchor="middle" className="arch-text">3M</text>
            <text x="200" y="-4" textAnchor="middle" className="arch-text">5 METERS</text>
            <text x="100" y="18" textAnchor="middle" className="arch-text">METRIC DRAFTING SCALE • DIN 406</text>
          </g>
        </svg>

        {/* 04. Subtle Crosshairs & Coordinates throughout the canvas */}
        <div className="hidden lg:block absolute top-[28%] left-[24%] arch-text opacity-40">
          <svg width="24" height="24" viewBox="0 0 24 24" className="arch-vector">
            <line x1="12" y1="0" x2="12" y2="24" />
            <line x1="0" y1="12" x2="24" y2="12" />
          </svg>
          <span className="block -mt-1 text-[7px]">GRID POS: X=48.856 Y=2.352</span>
        </div>
        <div className="hidden lg:block absolute top-[75%] left-[54%] arch-text opacity-40">
          <svg width="24" height="24" viewBox="0 0 24 24" className="arch-vector">
            <line x1="12" y1="0" x2="12" y2="24" />
            <line x1="0" y1="12" x2="24" y2="12" />
          </svg>
          <span className="block -mt-1 text-[7px]">AXIS TIE: Z=+14.200</span>
        </div>
      </div>
    </div>
  );
}
