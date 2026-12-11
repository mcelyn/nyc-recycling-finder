'use client';

import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import itemsData from '@/data/items.json';
import { WASTE_CATEGORIES } from '@/data/categories';
import { RecyclingItem, WasteCategory } from '@/types/recycling';
import {
  CheckCircle2,
  XCircle,
  Lightbulb,
  MapPin,
  Search,
  ArrowRight,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  BatteryCharging,
  MonitorSmartphone,
  PaintBucket,
  Car,
  Refrigerator,
} from 'lucide-react';

const CATEGORY_ICON_MAP: Record<
  WasteCategory,
  { icon: React.ComponentType<{ className?: string }>; wrapClass: string }
> = {
  hazardous: {
    icon: FlaskConical,
    wrapClass: 'bg-amber-50 border-amber-200 text-amber-700',
  },
  batteries: {
    icon: BatteryCharging,
    wrapClass: 'bg-rose-50 border-rose-200 text-rose-600',
  },
  electronics: {
    icon: MonitorSmartphone,
    wrapClass: 'bg-blue-50 border-blue-200 text-blue-600',
  },
  paint: {
    icon: PaintBucket,
    wrapClass: 'bg-[#22c55d]/12 border-[#22c55d]/30 text-[#22c55d]',
  },
  automotive: {
    icon: Car,
    wrapClass: 'bg-slate-100 border-slate-200 text-slate-700',
  },
  mercury_lighting: {
    icon: Lightbulb,
    wrapClass: 'bg-teal-50 border-teal-200 text-teal-700',
  },
  appliances: {
    icon: Refrigerator,
    wrapClass: 'bg-sky-50 border-sky-200 text-sky-700',
  },
};

function DisposalGuidesContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') as WasteCategory | null;
  const initialItemId = searchParams.get('item');
  const validInitialCategory =
    initialCategory && WASTE_CATEGORIES.some((c) => c.id === initialCategory)
      ? initialCategory
      : null;

  const allItems = itemsData as RecyclingItem[];
  const matchedInitialItem = initialItemId
    ? allItems.find((i) => i.id === initialItemId) ?? null
    : null;
  const startCategory = validInitialCategory ?? matchedInitialItem?.category ?? null;

  const [selectedItemByCategory, setSelectedItemByCategory] = useState<Record<string, string | null>>(() =>
    matchedInitialItem ? { [matchedInitialItem.category]: matchedInitialItem.id } : {}
  );
  const [searchQuery, setSearchQuery] = useState('');
  const carouselRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!startCategory) return;
    const timer = setTimeout(() => {
      document
        .getElementById(startCategory)
        ?.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
    }, 80);
    return () => clearTimeout(timer);
  }, [startCategory]);

  const scrollCarousel = (direction: 'left' | 'right') => {
    if (!carouselRef.current) return;
    const distance = Math.max(480, Math.round(carouselRef.current.clientWidth * 0.72));
    carouselRef.current.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  };

  const handleSelectBranchItem = (categoryId: WasteCategory, itemId: string) => {
    setSelectedItemByCategory((prev) => ({
      ...prev,
      [categoryId]: prev[categoryId] === itemId ? null : itemId,
    }));
  };

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return WASTE_CATEGORIES.map((cat) => {
      const categoryItems = allItems.filter((item) => {
        if (item.category !== cat.id) return false;
        if (!q) return true;
        return (
          item.name.toLowerCase().includes(q) ||
          item.disposalSummary.toLowerCase().includes(q) ||
          item.aliases.some((alias) => alias.toLowerCase().includes(q)) ||
          cat.title.toLowerCase().includes(q)
        );
      });
      return { ...cat, items: categoryItems };
    }).filter((cat) => cat.items.length > 0);
  }, [allItems, searchQuery]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Navigation */}
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" className="group block" title="Reload Offcycle landing page">
            <div className="font-sans text-2xl sm:text-[26px] font-extrabold tracking-tight text-[#22c55d] group-hover:text-[#16a34a] leading-tight transition-colors">
              Offcycle
            </div>
          </a>

          <nav className="flex items-center gap-5 sm:gap-7 text-xs sm:text-sm font-medium text-slate-900 shrink-0">
            <Link
              href="/#finder-section"
              className="hover:text-[#15803d] transition-colors"
            >
              Listings
            </Link>
            <Link
              href="/disposal-guides"
              className="text-[#15803d] font-semibold underline decoration-[#22c55d] decoration-2 underline-offset-8"
            >
              Disposal Guides
            </Link>
            <Link
              href="/#mission-section"
              className="hidden sm:inline hover:text-[#15803d] transition-colors"
            >
              Mission
            </Link>
          </nav>
        </div>
      </header>

      {/* Editorial Page Header & Category Pill Row */}
      <section className="bg-[#f7f8f5] border-b border-slate-200 pt-10 pb-8 sm:pt-12 sm:pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <h1 className="font-sans text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
                Disposal Guides
              </h1>
              <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
                Explore safe handling, packaging, and legal disposal rules for every special waste category before heading to an NYC drop-off facility.
              </p>
            </div>

            {/* Filter Search Input */}
            <div className="w-full lg:w-80 shrink-0">
              <div className="relative flex items-center">
                <Search className="absolute left-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Filter disposal guides"
                  placeholder="Filter guides (e.g., paint, battery, TV)..."
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-2xl text-sm text-slate-800 placeholder-slate-400 shadow-xs focus:outline-none focus:ring-2 focus:ring-[#22c55d]/40 focus:border-[#22c55d]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Horizontal Scrollable Category Card Carousel */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {filteredCategories.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-xs">
            <p className="font-sans text-2xl font-bold text-slate-900 mb-2">
              No matching disposal guides
            </p>
            <p className="text-sm text-slate-500 mb-5">
              Try clearing your filter to view all categories.
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="px-4 py-2 rounded-full bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
            >
              Show all categories
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Carousel Controls */}
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => scrollCarousel('left')}
                aria-label="Scroll categories left"
                className="w-9 h-9 rounded-full bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 flex items-center justify-center shadow-2xs transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel('right')}
                aria-label="Scroll categories right"
                className="w-9 h-9 rounded-full bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 flex items-center justify-center shadow-2xs transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div
              ref={carouselRef}
              className="flex gap-5 items-start overflow-x-auto snap-x snap-mandatory scroll-smooth pb-4 -mx-4 px-4 sm:mx-0 sm:px-0"
            >
              {filteredCategories.map((category) => {
                const explicitItemId = selectedItemByCategory[category.id];
                const activeItem = explicitItemId
                  ? category.items.find((i) => i.id === explicitItemId) ?? null
                  : searchQuery.trim()
                  ? category.items[0] ?? null
                  : null;
                const activeIsDsny = activeItem
                  ? activeItem.acceptedFacilityTypes.includes('dsny_special_waste')
                  : false;
                const categoryIconConfig = CATEGORY_ICON_MAP[category.id];
                const CategoryIcon = categoryIconConfig.icon;

                return (
                  <article
                    key={category.id}
                    id={category.id}
                    className={`w-[90vw] sm:w-[620px] md:w-[720px] lg:w-[820px] shrink-0 snap-start bg-white rounded-2xl border transition-all duration-200 overflow-hidden scroll-mt-24 ${
                      activeItem
                        ? 'border-slate-400 shadow-md ring-1 ring-slate-200'
                        : 'border-slate-200 shadow-2xs hover:border-slate-300 hover:shadow-xs'
                    }`}
                  >
                    {/* Top Horizontal Card Summary (Heading, Caption & Rule on Left, Larger Editorial Image on Right) */}
                    <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                      <div className="flex-1 min-w-0 space-y-2.5">
                        <div>
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${categoryIconConfig.wrapClass}`}
                              aria-hidden="true"
                            >
                              <CategoryIcon className="w-5 h-5" />
                            </div>
                            <h2 className="font-sans text-xl font-bold tracking-tight text-slate-900 leading-snug">
                              {category.title}
                            </h2>
                          </div>
                          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-2">
                            {category.tagline}
                          </p>
                        </div>

                        <div className="flex items-start gap-2 pt-1 text-xs text-slate-700">
                          <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                          <span>
                            <strong className="font-semibold text-slate-900">Key NYC Rule: </strong>
                            {category.safetyHighlight}
                          </span>
                        </div>
                      </div>

                      <div className="relative w-full h-36 sm:w-44 sm:h-32 rounded-xl overflow-hidden bg-[#f7f8f5] border border-slate-100 shrink-0">
                        <Image
                          src={category.image}
                          alt={category.title}
                          fill
                          sizes="(max-width: 640px) 90vw, 176px"
                          className="object-cover object-center"
                        />
                      </div>
                    </div>

                    {/* Always-Visible Subcategories & Single-Item Steps Drawer */}
                    <div className="border-t border-slate-100 bg-slate-50/70 p-6 space-y-4">
                      {/* Subcategory Selector Buttons */}
                      <div className="flex flex-wrap gap-2">
                        {category.items.map((item) => {
                          const isItemSelected = activeItem?.id === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              aria-pressed={isItemSelected}
                              onClick={() => handleSelectBranchItem(category.id, item.id)}
                              className={`px-3.5 py-2 rounded-xl border text-xs font-semibold text-left transition-all ${
                                isItemSelected
                                  ? 'bg-slate-900 border-slate-900 text-white shadow-xs'
                                  : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                              }`}
                            >
                              {item.name}
                            </button>
                          );
                        })}
                      </div>

                      {/* Selected Item Preparation Steps (only 1 item shown at a time) */}
                      {activeItem && (
                        <div
                          id={activeItem.id}
                          className="bg-white rounded-xl border border-slate-200 p-5 space-y-3 scroll-mt-24"
                        >
                          <div>
                            <h3 className="font-bold text-sm text-slate-900 leading-snug mb-1">
                              {activeItem.name}
                            </h3>
                            <p className="text-xs text-slate-600 leading-relaxed">
                              {activeItem.disposalSummary}
                            </p>
                          </div>

                          {/* Curbside & Trash Verdict Pills */}
                          <div className="flex flex-wrap gap-1.5">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                                activeItem.curbsideAllowed
                                  ? 'bg-[#22c55d]/12 border-[#22c55d]/30 text-[#15803d]'
                                  : 'bg-rose-50 border-rose-200 text-rose-800'
                              }`}
                            >
                              {activeItem.curbsideAllowed ? (
                                <CheckCircle2 className="w-3 h-3 text-[#22c55d]" />
                              ) : (
                                <XCircle className="w-3 h-3 text-rose-600" />
                              )}
                              Curbside: {activeItem.curbsideAllowed ? 'Allowed' : 'Prohibited'}
                            </span>

                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                                activeItem.canPutInTrash
                                  ? 'bg-amber-50 border-amber-200 text-amber-800'
                                  : 'bg-rose-50 border-rose-200 text-rose-800'
                              }`}
                            >
                              {activeItem.canPutInTrash ? (
                                <CheckCircle2 className="w-3 h-3 text-amber-600" />
                              ) : (
                                <XCircle className="w-3 h-3 text-rose-600" />
                              )}
                              Trash: {activeItem.canPutInTrash ? 'With Precautions' : 'Prohibited'}
                            </span>
                          </div>

                          {/* Preparation Steps */}
                          <div className="space-y-1.5">
                            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                              Preparation Steps
                            </div>
                            <ol className="space-y-1.5">
                              {activeItem.stepByStepInstructions.map((step, idx) => (
                                <li
                                  key={idx}
                                  className="flex items-start gap-2 text-xs text-slate-700 bg-slate-50 p-2 rounded-lg border border-slate-100"
                                >
                                  <span className="w-4 h-4 rounded-full bg-slate-900 text-white font-bold flex items-center justify-center shrink-0 mt-0.5 text-[10px]">
                                    {idx + 1}
                                  </span>
                                  <span className="leading-relaxed">{step}</span>
                                </li>
                              ))}
                            </ol>
                          </div>

                          {/* Handling Tip */}
                          {activeItem.handlingTips && (
                            <div className="flex items-start gap-2 p-2.5 rounded-lg bg-blue-50/80 border border-blue-100 text-[11px] text-blue-900">
                              <Lightbulb className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                              <span>
                                <strong>Pro Tip: </strong>
                                {activeItem.handlingTips}
                              </span>
                            </div>
                          )}

                          {/* Item facility type */}
                          <div className="pt-2 border-t border-slate-100 flex items-center text-[11px] text-slate-500">
                            <span>
                              {activeItem.acceptedFacilityTypes.length === 0
                                ? 'DSNY 311 / CFC Appointment'
                                : activeIsDsny
                                ? 'DSNY / Partner Sites'
                                : 'Partner Drop-Offs'}
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Category Find Disposal Sites CTA */}
                      <div className="flex items-center justify-end">
                        <Link
                          href={
                            activeItem && activeItem.acceptedFacilityTypes.length > 0
                              ? `/?item=${activeItem.id}#map-section`
                              : `/?category=${category.id}#map-section`
                          }
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors shadow-xs"
                        >
                          <MapPin className="w-3.5 h-3.5 text-white" />
                          <span>
                            {category.id === 'appliances'
                              ? 'Find Small-Appliance Sites'
                              : 'Find Disposal Sites'}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </article>
              );
            })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function DisposalGuidesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-500">
          Loading Disposal Guides...
        </div>
      }
    >
      <DisposalGuidesContent />
    </Suspense>
  );
}
