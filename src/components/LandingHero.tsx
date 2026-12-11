'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

interface LandingHeroProps {
  onNavigateToSection: (section: 'listings' | 'mission') => void;
}

const HERO_WASTE_EXAMPLES = [
  'broken laptops.',
  'old paint cans.',
  'lithium batteries.',
  'fluorescent bulbs.',
  'cracked phones.',
  'nail polish.',
  'aerosol sprays.',
  'motor oil.',
];

export default function LandingHero({
  onNavigateToSection,
}: LandingHeroProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [phase, setPhase] = useState<'visible' | 'exit' | 'enter'>('visible');

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) return;

    let swapTimer: ReturnType<typeof setTimeout> | null = null;
    let rafOne = 0;
    let rafTwo = 0;

    const interval = setInterval(() => {
      setPhase('exit');
      swapTimer = setTimeout(() => {
        setActiveIndex((prev) => (prev + 1) % HERO_WASTE_EXAMPLES.length);
        setPhase('enter');
        rafOne = requestAnimationFrame(() => {
          rafTwo = requestAnimationFrame(() => {
            setPhase('visible');
          });
        });
      }, 200);
    }, 2400);

    return () => {
      clearInterval(interval);
      if (swapTimer) clearTimeout(swapTimer);
      if (rafOne) cancelAnimationFrame(rafOne);
      if (rafTwo) cancelAnimationFrame(rafTwo);
    };
  }, []);
  return (
    <section
      aria-label="Welcome to Offcycle"
      className="relative bg-[#e3f1e7] border-b border-slate-200 overflow-hidden"
    >
      {/* Top Editorial Navigation Bar */}
      <div className="relative z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a
            href="/"
            title="Reload Offcycle landing page"
            className="group block text-left"
          >
            <div className="font-sans text-2xl sm:text-[26px] font-extrabold tracking-tight text-[#22c55d] group-hover:text-[#16a34a] leading-tight transition-colors">
              Offcycle
            </div>
          </a>

          <nav className="flex items-center gap-5 sm:gap-7 text-xs sm:text-sm font-medium text-slate-900 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateToSection('listings')}
              className="hover:text-[#15803d] transition-colors"
            >
              Listings
            </button>
            <Link
              href="/disposal-guides"
              className="hover:text-[#15803d] transition-colors"
            >
              Disposal Guides
            </Link>
            <button
              type="button"
              onClick={() => onNavigateToSection('mission')}
              className="hover:text-[#15803d] transition-colors"
            >
              Mission
            </button>
          </nav>
        </div>
      </div>

      {/* Hero Centerpiece + Studio Still-Life Backdrop */}
      <div className="relative min-h-[520px] sm:min-h-[580px] lg:min-h-[640px] flex flex-col items-center justify-center py-20 sm:py-24 px-4 sm:px-6">
        {/* Background studio photograph anchored to bottom */}
        <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
          <Image
            src="/images/hero-special-waste-hd.jpg"
            alt=""
            fill
            priority
            quality={95}
            sizes="100vw"
            className="object-cover object-bottom"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#e3f1e7]/80 via-[#e3f1e7]/45 to-transparent" />
        </div>

        {/* Fill-in-the-blank Hero Statement + Animated Recycling Examples */}
        <div className="relative z-10 max-w-4xl w-full mx-auto text-center px-4 py-6 rounded-3xl bg-[radial-gradient(ellipse_at_center,rgba(227,241,231,0.92)_0%,rgba(227,241,231,0.72)_58%,transparent_82%)]">
          <h1 className="text-4xl sm:text-5xl md:text-[54px] font-extrabold tracking-[-0.03em] text-slate-900 leading-[1.15] mb-3">
            <span className="sr-only">
              Drop off and recycle special waste items including broken laptops, old paint cans, lithium batteries, and fluorescent bulbs.
            </span>
            <span
              aria-hidden="true"
              className="flex flex-col items-center justify-center gap-y-2.5"
            >
              <span>Drop off and recycle</span>
              <span className="inline-flex items-center justify-center min-w-[260px] sm:min-w-[430px] border-b-[3px] border-[#22c55d] pb-1 px-4">
                <span
                  className={`text-[#22c55d] whitespace-nowrap leading-tight ${
                    phase === 'visible'
                      ? 'opacity-100 translate-y-0 transition-all duration-300 ease-out'
                      : phase === 'exit'
                      ? 'opacity-0 -translate-y-1.5 transition-all duration-200 ease-in'
                      : 'opacity-0 translate-y-1.5 transition-none'
                  }`}
                >
                  {HERO_WASTE_EXAMPLES[activeIndex]}
                </span>
              </span>
            </span>
          </h1>

          <p className="font-sans text-base sm:text-[18px] font-medium text-slate-800 leading-relaxed max-w-xl mx-auto">
            Find drop-off locations for recycling special waste items in NYC.
          </p>
        </div>
      </div>
    </section>
  );
}
