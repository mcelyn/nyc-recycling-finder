'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { RecyclingItem, Borough } from '@/types/recycling';
import ItemSearch from '@/components/ItemSearch';
import LocationSearch from '@/components/LocationSearch';

interface LandingHeroProps {
  items: RecyclingItem[];
  selectedItem: RecyclingItem | null;
  onSelectItem: (item: RecyclingItem | null) => void;
  selectedBorough: Borough | 'All';
  onSelectBorough: (borough: Borough | 'All') => void;
  selectedZip: string | null;
  onSelectZip: (zip: string | null) => void;
  onRequestLocation: () => void;
  isLocating: boolean;
  hasUserLocation: boolean;
  onClearLocation: () => void;
  onNavigateToSection: (section: 'listings' | 'mission') => void;
}

export default function LandingHero({
  items,
  selectedItem,
  onSelectItem,
  selectedBorough,
  onSelectBorough,
  selectedZip,
  onSelectZip,
  onRequestLocation,
  isLocating,
  hasUserLocation,
  onClearLocation,
  onNavigateToSection,
}: LandingHeroProps) {
  return (
    <section
      aria-label="Welcome and item search"
      className="relative bg-[#f7f8f5] border-b border-slate-200 overflow-hidden"
    >
      {/* Top Editorial Navigation Bar */}
      <div className="relative z-20 border-b border-slate-200/80 bg-white/85 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a
            href="/"
            title="Reload NYC Special Waste landing page"
            className="group block text-left"
          >
            <div className="font-sans text-2xl sm:text-[26px] font-extrabold tracking-tight text-[#22c55d] group-hover:text-[#16a34a] leading-tight transition-colors">
              NYC Special Waste
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Safe disposal for electronics, hazardous waste, batteries &amp; special items
            </p>
          </a>

          <nav className="flex items-center gap-5 sm:gap-7 text-xs sm:text-sm font-medium text-slate-900 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateToSection('listings')}
              className="hover:text-[#22c55d] transition-colors"
            >
              Listings
            </button>
            <Link
              href="/disposal-guides"
              className="hover:text-[#22c55d] transition-colors"
            >
              Disposal Guides
            </Link>
            <button
              type="button"
              onClick={() => onNavigateToSection('mission')}
              className="hover:text-[#22c55d] transition-colors"
            >
              Mission
            </button>
          </nav>
        </div>
      </div>

      {/* Hero Centerpiece + Studio Still-Life Backdrop */}
      <div className="relative min-h-[540px] sm:min-h-[600px] lg:min-h-[640px] flex flex-col items-center justify-start pt-12 sm:pt-16 pb-48 sm:pb-56 px-4 sm:px-6">
        {/* Background studio photograph anchored to bottom */}
        <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
          <Image
            src="/images/hero-waste-still-life.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-bottom"
          />
          <div className="absolute inset-x-0 top-0 h-3/5 bg-gradient-to-b from-[#f7f8f5] via-[#f7f8f5]/85 to-transparent" />
        </div>

        {/* Center Typography + Paired Pill Search Bars */}
        <div className="relative z-10 max-w-3xl w-full mx-auto text-center">
          <h1 className="text-4xl sm:text-5xl md:text-[56px] font-bold tracking-[-0.03em] text-[#22c55e] leading-[1.08] mb-4">
            Sustainability. Searchability.
          </h1>

          <p className="font-sans text-base sm:text-[20px] font-medium text-slate-700 leading-relaxed max-w-xl mx-auto mb-7">
            NYC Special Waste Finder is a simple way to search open municipal data for safe drop-offs and disposal rules. Find better:
          </p>

          {/* Paired Item Search + Borough / ZIP / Near Me Search Bars */}
          <div className="max-w-2xl mx-auto flex flex-col sm:flex-row items-stretch gap-2.5 text-left">
            <ItemSearch
              variant="pill"
              items={items}
              selectedItem={selectedItem}
              onSelectItem={onSelectItem}
            />
            <LocationSearch
              variant="pill"
              selectedBorough={selectedBorough}
              onSelectBorough={onSelectBorough}
              selectedZip={selectedZip}
              onSelectZip={onSelectZip}
              onRequestLocation={onRequestLocation}
              isLocating={isLocating}
              hasUserLocation={hasUserLocation}
              onClearLocation={onClearLocation}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
