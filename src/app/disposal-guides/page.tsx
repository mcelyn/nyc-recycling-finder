'use client';

import React, { Suspense, useMemo, useState } from 'react';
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
  ArrowLeft,
  ArrowRight,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

function DisposalGuidesContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') as WasteCategory | null;
  const validInitialCategory =
    initialCategory && WASTE_CATEGORIES.some((c) => c.id === initialCategory)
      ? initialCategory
      : null;

  const allItems = itemsData as RecyclingItem[];
  const [selectedCategory, setSelectedCategory] = useState<WasteCategory | 'all'>(
    validInitialCategory ?? 'all'
  );
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>(() =>
    validInitialCategory ? { [validInitialCategory]: true } : {}
  );
  const [searchQuery, setSearchQuery] = useState('');

  const toggleCategoryExpand = (id: WasteCategory) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return WASTE_CATEGORIES.filter((cat) =>
      selectedCategory === 'all' ? true : cat.id === selectedCategory
    )
      .map((cat) => {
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
      })
      .filter((cat) => cat.items.length > 0);
  }, [allItems, selectedCategory, searchQuery]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Navigation */}
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" className="group block" title="Reload NYC Special Waste landing page">
            <div className="font-sans text-2xl sm:text-[26px] font-extrabold tracking-tight text-[#22c55d] group-hover:text-[#16a34a] leading-tight transition-colors">
              NYC Special Waste
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Safe disposal for electronics, hazardous waste, batteries &amp; special items
            </p>
          </a>

          <nav className="flex items-center gap-5 sm:gap-7 text-xs sm:text-sm font-medium text-slate-900 shrink-0">
            <Link
              href="/#finder-section"
              className="hover:text-[#22c55d] transition-colors"
            >
              Listings
            </Link>
            <Link
              href="/disposal-guides"
              className="text-[#22c55d] font-semibold underline decoration-[#22c55d] decoration-2 underline-offset-8"
            >
              Disposal Guides
            </Link>
            <Link
              href="/#mission-section"
              className="hidden sm:inline hover:text-[#22c55d] transition-colors"
            >
              Mission
            </Link>
          </nav>
        </div>
      </header>

      {/* Editorial Page Header & Category Pill Row */}
      <section className="bg-[#f7f8f5] border-b border-slate-200 pt-10 pb-8 sm:pt-12 sm:pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#22c55d] mb-5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Drop-Off Finder</span>
          </Link>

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

          {/* Category Filter Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 mt-7">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === 'all'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300'
              }`}
            >
              All Categories ({WASTE_CATEGORIES.length})
            </button>

            {WASTE_CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-[#22c55d] text-white shadow-xs'
                      : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  {cat.shortLabel}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Scannable 3-Column Category Card Deck (underneath pill row) */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {filteredCategories.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-xs">
            <p className="font-sans text-2xl font-bold text-slate-900 mb-2">
              No matching disposal guides
            </p>
            <p className="text-sm text-slate-500 mb-5">
              Try clearing your filter or switching back to all categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
              }}
              className="px-4 py-2 rounded-full bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
            >
              Show all categories
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
            {filteredCategories.map((category) => {
              const isExpanded = !!expandedCategories[category.id] || !!searchQuery.trim();

              return (
                <article
                  key={category.id}
                  id={category.id}
                  className={`bg-white rounded-2xl border transition-all duration-200 overflow-hidden scroll-mt-24 ${
                    isExpanded
                      ? 'border-[#22c55d] shadow-md ring-2 ring-[#22c55d]/15'
                      : 'border-slate-200 shadow-2xs hover:border-slate-300 hover:shadow-xs'
                  }`}
                >
                  {/* Top Horizontal Card Summary (Heading + Caption + Details Pill on Left, Editorial Image on Right) */}
                  <div className="p-5 flex items-center justify-between gap-4 min-h-[168px]">
                    <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                      <div>
                        <h2 className="font-sans text-[17px] font-bold tracking-tight text-slate-900 leading-snug">
                          {category.title}
                        </h2>
                        <p className="text-xs text-slate-600 leading-relaxed mt-1.5 line-clamp-3">
                          {category.tagline}
                        </p>
                      </div>

                      <div>
                        <button
                          type="button"
                          onClick={() => toggleCategoryExpand(category.id)}
                          aria-expanded={isExpanded}
                          className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                            isExpanded
                              ? 'bg-slate-900 text-white'
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-900'
                          }`}
                        >
                          <span>Details</span>
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="relative w-28 h-24 sm:w-32 sm:h-28 rounded-xl overflow-hidden bg-[#f7f8f5] border border-slate-100 shrink-0">
                      <Image
                        src={category.image}
                        alt={category.title}
                        fill
                        sizes="128px"
                        className="object-cover object-center"
                      />
                    </div>
                  </div>

                  {/* Expandable Dropdown showing Preparation Steps & Items */}
                  {isExpanded && (
                    <div className="border-t border-slate-100 bg-slate-50/70 p-5 space-y-4">
                      {/* Key NYC Rule */}
                      <div className="flex items-start gap-2.5 p-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-700">
                        <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                          <strong className="text-slate-900">Key NYC Rule: </strong>
                          {category.safetyHighlight}
                        </div>
                      </div>

                      {/* Items & Preparation Steps */}
                      <div className="space-y-3">
                        {category.items.map((item) => {
                          const isDsny = item.acceptedFacilityTypes.includes('dsny_special_waste');
                          return (
                            <div
                              key={item.id}
                              id={item.id}
                              className="bg-white rounded-xl border border-slate-200 p-4 space-y-3 scroll-mt-24"
                            >
                              <div>
                                <h3 className="font-bold text-sm text-slate-900 leading-snug mb-1">
                                  {item.name}
                                </h3>
                                <p className="text-xs text-slate-600 leading-relaxed">
                                  {item.disposalSummary}
                                </p>
                              </div>

                              {/* Curbside & Trash Verdict Pills */}
                              <div className="flex flex-wrap gap-1.5">
                                <span
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                                    item.curbsideAllowed
                                      ? 'bg-[#22c55d]/12 border-[#22c55d]/30 text-[#16a34a]'
                                      : 'bg-rose-50 border-rose-200 text-rose-800'
                                  }`}
                                >
                                  {item.curbsideAllowed ? (
                                    <CheckCircle2 className="w-3 h-3 text-[#22c55d]" />
                                  ) : (
                                    <XCircle className="w-3 h-3 text-rose-600" />
                                  )}
                                  Curbside: {item.curbsideAllowed ? 'Allowed' : 'Prohibited'}
                                </span>

                                <span
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                                    item.canPutInTrash
                                      ? 'bg-amber-50 border-amber-200 text-amber-800'
                                      : 'bg-rose-50 border-rose-200 text-rose-800'
                                  }`}
                                >
                                  {item.canPutInTrash ? (
                                    <CheckCircle2 className="w-3 h-3 text-amber-600" />
                                  ) : (
                                    <XCircle className="w-3 h-3 text-rose-600" />
                                  )}
                                  Trash: {item.canPutInTrash ? 'With Precautions' : 'Prohibited'}
                                </span>
                              </div>

                              {/* Preparation Steps */}
                              <div className="space-y-1.5">
                                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                  Preparation Steps
                                </div>
                                <ol className="space-y-1.5">
                                  {item.stepByStepInstructions.map((step, idx) => (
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
                              {item.handlingTips && (
                                <div className="flex items-start gap-2 p-2.5 rounded-lg bg-blue-50/80 border border-blue-100 text-[11px] text-blue-900">
                                  <Lightbulb className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                                  <span>
                                    <strong>Pro Tip: </strong>
                                    {item.handlingTips}
                                  </span>
                                </div>
                              )}

                              {/* Item footer link */}
                              <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px]">
                                <span className="text-slate-500">
                                  {item.acceptedFacilityTypes.length === 0
                                    ? 'DSNY 311 / CFC Appointment'
                                    : isDsny
                                    ? 'DSNY / Partner Sites'
                                    : 'Partner Drop-Offs'}
                                </span>

                                {item.acceptedFacilityTypes.length > 0 && (
                                  <Link
                                    href={`/?item=${item.id}#map-section`}
                                    className="inline-flex items-center gap-1 font-semibold text-[#16a34a] hover:text-[#22c55d] shrink-0"
                                  >
                                    <span>Find disposal sites</span>
                                    <ArrowRight className="w-3 h-3" />
                                  </Link>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Category Find Disposal Sites CTA */}
                      <Link
                        href={`/?category=${category.id}#map-section`}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors shadow-xs"
                      >
                        <MapPin className="w-3.5 h-3.5 text-white" />
                        <span>Find Disposal Sites</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  )}
                </article>
              );
            })}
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
