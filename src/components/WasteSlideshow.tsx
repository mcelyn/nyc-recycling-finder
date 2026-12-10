'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { RecyclingItem } from '@/types/recycling';
import { ArrowLeft, ArrowRight, CheckCircle2, XCircle, Sparkles } from 'lucide-react';

interface WasteSlideConfig {
  id: string;
  title: string;
  scienceTag: string;
  image: string;
  backdrop: string;
  dotColor: string;
}

const WASTE_SLIDES: WasteSlideConfig[] = [
  {
    id: 'nail-polish',
    title: 'Nail Polish',
    scienceTag: 'Flammable Solvent',
    image: '/images/waste/nail-polish.jpg',
    backdrop: '#FF864B',
    dotColor: '#FF864B',
  },
  {
    id: 'lithium-batteries',
    title: 'Lithium Batteries',
    scienceTag: 'Thermal Runaway Risk',
    image: '/images/waste/lithium-batteries.jpg',
    backdrop: '#FFFC56',
    dotColor: '#FFFC56',
  },
  {
    id: 'computers-laptops',
    title: 'Old Laptops',
    scienceTag: 'NYS E-Waste Ban',
    image: '/images/waste/computers-laptops.jpg',
    backdrop: '#8BD6FB',
    dotColor: '#8BD6FB',
  },
  {
    id: 'oil-paint',
    title: 'Oil-Based Paint',
    scienceTag: 'Volatile Compounds',
    image: '/images/waste/oil-paint.jpg',
    backdrop: '#A7D09B',
    dotColor: '#A7D09B',
  },
  {
    id: 'motor-oil',
    title: 'Motor Oil',
    scienceTag: 'Waterway Contaminant',
    image: '/images/waste/motor-oil.jpg',
    backdrop: '#FF864B',
    dotColor: '#FF864B',
  },
  {
    id: 'televisions',
    title: 'Televisions',
    scienceTag: 'Heavy Metals & Lead',
    image: '/images/waste/televisions.jpg',
    backdrop: '#8BD6FB',
    dotColor: '#8BD6FB',
  },
  {
    id: 'fluorescent-bulbs',
    title: 'CFL & Tube Bulbs',
    scienceTag: 'Mercury Containment',
    image: '/images/waste/fluorescent-bulbs.jpg',
    backdrop: '#00DB9F',
    dotColor: '#00DB9F',
  },
];

interface WasteSlideshowProps {
  items: RecyclingItem[];
  selectedItem: RecyclingItem | null;
  onSelectItem: (item: RecyclingItem) => void;
}

export default function WasteSlideshow({
  items,
  selectedItem,
  onSelectItem,
}: WasteSlideshowProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');

  const handleScrollSync = useCallback(() => {
    const track = trackRef.current;
    if (!track || !track.firstElementChild) return;
    const cardWidth = track.firstElementChild.getBoundingClientRect().width;
    if (cardWidth <= 0) return;
    const index = Math.round(track.scrollLeft / cardWidth);
    const bounded = Math.max(0, Math.min(index, WASTE_SLIDES.length - 1));
    setActiveIndex(bounded);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let rafId = 0;
    const onScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(handleScrollSync);
    };
    track.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      track.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [handleScrollSync]);

  const scrollBySlide = (direction: 'prev' | 'next') => {
    const track = trackRef.current;
    if (!track || !track.firstElementChild) return;
    const cardWidth = track.firstElementChild.getBoundingClientRect().width;

    let targetIndex = direction === 'next' ? activeIndex + 1 : activeIndex - 1;
    if (targetIndex >= WASTE_SLIDES.length) targetIndex = 0;
    if (targetIndex < 0) targetIndex = WASTE_SLIDES.length - 1;

    track.scrollTo({ left: targetIndex * cardWidth });
    setActiveIndex(targetIndex);
    setStatusMessage(`Slide ${targetIndex + 1} of ${WASTE_SLIDES.length}: ${WASTE_SLIDES[targetIndex].title}`);
  };

  return (
    <section
      id="waste-gallery"
      aria-roledescription="carousel"
      aria-label="Special waste objects gallery"
      className="bg-[#F2F2F2] pt-14 pb-2"
    >
      {/* Editorial Section Header */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="status-pill mb-3">
            <Sparkles className="w-3.5 h-3.5 text-[#00DB9F]" />
            Hover any object to reveal rules
          </span>
          <h2 className="font-editorial text-3xl sm:text-4xl font-medium tracking-tight text-[#003A00] heading-balance">
            Special Waste Field Guide
          </h2>
        </div>

        <p className="text-sm text-[#003A00]/75 max-w-md leading-relaxed body-pretty">
          Everyday household items that require specialized chemical or electronic recovery—hover to inspect proper disposal rules, or click to filter NYC drop-off sites.
        </p>
      </div>

      {/* Full-Bleed 3-Up Color-Blocked Slideshow */}
      <div className="relative border-y border-[#003A00]/15">
        {/* Tier 2 Circular Left / Right Carousel Controls */}
        <div className="pointer-events-none absolute inset-y-0 left-3 right-3 z-30 flex items-center justify-between">
          <button
            type="button"
            onClick={() => scrollBySlide('prev')}
            aria-label="Previous waste item slide"
            className="pointer-events-auto btn-secondary !w-11 !h-11 !min-h-0 !p-0 shadow-md"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => scrollBySlide('next')}
            aria-label="Next waste item slide"
            className="pointer-events-auto btn-secondary !w-11 !h-11 !min-h-0 !p-0 shadow-md"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Native Horizontal Scroll Track */}
        <div
          ref={trackRef}
          tabIndex={0}
          role="group"
          aria-label="Waste object slides"
          className="waste-carousel-track flex flex-row flex-nowrap overflow-x-auto snap-x snap-mandatory overscroll-x-contain divide-x divide-[#003A00]/15"
        >
          {WASTE_SLIDES.map((slide, idx) => {
            const matchedItem = items.find((item) => item.id === slide.id);
            if (!matchedItem) return null;
            const isSelected = selectedItem?.id === slide.id;

            return (
              <article
                key={slide.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${idx + 1} of ${WASTE_SLIDES.length}: ${slide.title}`}
                style={{ backgroundColor: slide.backdrop }}
                className="waste-card relative shrink-0 w-full sm:w-1/2 lg:w-1/3 aspect-[4/5] max-h-[540px] snap-start overflow-hidden group"
              >
                {/* Top Centered Title & Status Micro-tag */}
                <div className="absolute top-0 inset-x-0 z-10 pt-6 px-5 text-center pointer-events-none">
                  <div className="status-pill mb-2 bg-white/90 backdrop-blur-xs">
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: slide.dotColor }}
                      aria-hidden="true"
                    />
                    <span>{slide.scienceTag}</span>
                  </div>
                  <h3 className="font-editorial text-2xl sm:text-[28px] font-medium tracking-tight text-[#003A00]">
                    {slide.title}
                  </h3>
                </div>

                {/* Studio Object Photograph */}
                <img
                  src={slide.image}
                  alt={matchedItem.name}
                  className="pointer-events-none w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                  loading={idx < 3 ? 'eager' : 'lazy'}
                />

                {/* Active Filter Indicator Badge */}
                {isSelected && (
                  <div className="absolute bottom-4 left-4 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#003A00] text-[#01F17B] text-xs font-semibold shadow-md">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Filtering Map</span>
                  </div>
                )}

                {/* Touch-screen bottom hint */}
                <div className="waste-card-overlay-hint opacity-0 sm:hidden absolute bottom-4 inset-x-4 z-10 flex justify-center pointer-events-none">
                  <span className="status-pill shadow-sm">
                    Tap to filter &amp; view protocol
                  </span>
                </div>

                {/* Hover / Focus-Within Deep Forest Overlay Revealing Disposal Info */}
                <div className="waste-card-overlay opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 pointer-events-none group-hover:pointer-events-auto group-focus-within:pointer-events-auto transition-opacity duration-200 absolute inset-0 z-20 bg-[#003A00]/92 backdrop-blur-[2px] text-white p-6 sm:px-9 sm:py-7 flex flex-col justify-between">
                  <div className="pt-1">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full bg-[#FFFC56] text-[#003A00]">
                        {slide.scienceTag}
                      </span>
                      <span className="text-[11px] text-[#A7D09B] font-semibold tabular-nums">
                        {matchedItem.acceptedFacilityTypes.includes('electronics_partner')
                          ? '109 Sites'
                          : '5 DSNY Sites'}
                      </span>
                    </div>

                    <h4 className="font-editorial text-2xl font-medium text-white leading-snug mb-3">
                      {matchedItem.name}
                    </h4>

                    {/* Curbside & Trash Rules Pills */}
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/10 border border-white/20 text-white">
                        {matchedItem.curbsideAllowed ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#01F17B]" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 text-[#FF864B]" />
                        )}
                        Curbside: {matchedItem.curbsideAllowed ? 'Allowed' : 'Prohibited'}
                      </span>

                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/10 border border-white/20 text-white">
                        {matchedItem.canPutInTrash ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#FFFC56]" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 text-[#FF864B]" />
                        )}
                        Trash: {matchedItem.canPutInTrash ? 'With Precautions' : 'Illegal'}
                      </span>
                    </div>

                    <p className="text-xs sm:text-[13px] text-white/85 leading-relaxed mb-3 body-pretty">
                      {matchedItem.disposalSummary}
                    </p>

                    {matchedItem.handlingTips && (
                      <div className="p-3 rounded-2xl bg-white/10 border border-white/15 text-[11px] text-white/90 leading-relaxed">
                        <strong className="text-[#01F17B] uppercase tracking-wider text-[10px] block mb-0.5">
                          Safe Handling Note
                        </strong>
                        {matchedItem.handlingTips}
                      </div>
                    )}
                  </div>

                  {/* High-contrast action button on dark forest surface */}
                  <button
                    type="button"
                    onClick={() => onSelectItem(matchedItem)}
                    className={`w-full py-2.5 px-4 rounded-full text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                      isSelected
                        ? 'bg-white text-[#003A00] hover:bg-[#F2F2F2]'
                        : 'bg-[#01F17B] hover:bg-[#00DB9F] text-[#003A00]'
                    }`}
                  >
                    <span>
                      {isSelected ? 'Selected — View Map & Steps' : 'Inspect Steps & Filter Map'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Visually hidden live status announcement for assistive technology */}
        <p className="visually-hidden" role="status" aria-live="polite">
          {statusMessage}
        </p>
      </div>
    </section>
  );
}
