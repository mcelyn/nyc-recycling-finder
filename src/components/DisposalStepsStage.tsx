'use client';

import React, { useState, useEffect } from 'react';
import { RecyclingItem } from '@/types/recycling';
import { ArrowLeft, ArrowRight, Check, MapPin } from 'lucide-react';

interface StepSlide {
  badge: string;
  text: string;
  dotColor: string;
  illustrationType: 'containment' | 'insulate' | 'chemical' | 'facility';
}

const DEFAULT_STEPS: StepSlide[] = [
  {
    badge: 'Step 01 · Identify the Hazard',
    text: 'Keep batteries, solvents, electronics, and mercury bulbs out of blue bins and black trash bags to prevent sanitation truck fires and toxic leachate.',
    dotColor: '#FF864B',
    illustrationType: 'chemical',
  },
  {
    badge: 'Step 02 · Seal & Insulate',
    text: 'Tape lithium battery terminals, seal liquid containers upright in original packaging, and wrap fragile glass tubes before leaving home.',
    dotColor: '#8BD6FB',
    illustrationType: 'insulate',
  },
  {
    badge: 'Step 03 · Drop Off by Category',
    text: 'Bring electronics and rechargeable batteries to 104 retail hubs, or take hazardous chemicals to any of NYC’s 5 DSNY Special Waste sites.',
    dotColor: '#01F17B',
    illustrationType: 'facility',
  },
];

function ScientificIllustration({ type }: { type: StepSlide['illustrationType'] }) {
  if (type === 'chemical') {
    return (
      <svg viewBox="0 0 160 140" className="w-40 h-36 mx-auto" aria-hidden="true">
        <ellipse
          cx="80"
          cy="70"
          rx="54"
          ry="24"
          transform="rotate(-25 80 70)"
          fill="none"
          stroke="#003A00"
          strokeWidth="1.4"
          strokeDasharray="4 4"
          className="opacity-35"
        />
        <ellipse
          cx="80"
          cy="70"
          rx="54"
          ry="24"
          transform="rotate(25 80 70)"
          fill="none"
          stroke="#003A00"
          strokeWidth="1.4"
          className="opacity-25"
        />
        <path
          d="M36 74 C 52 46, 68 46, 80 70 C 92 94, 108 94, 124 66"
          fill="none"
          stroke="#FF864B"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M36 74 C 52 46, 68 46, 80 70 C 92 94, 108 94, 124 66"
          fill="none"
          stroke="#003A00"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="42" cy="44" r="6" fill="#FFFC56" stroke="#003A00" strokeWidth="1.6" />
        <circle cx="122" cy="96" r="5" fill="#003A00" />
      </svg>
    );
  }

  if (type === 'insulate') {
    return (
      <svg viewBox="0 0 160 140" className="w-40 h-36 mx-auto" aria-hidden="true">
        <rect
          x="52"
          y="34"
          width="56"
          height="78"
          rx="12"
          fill="#FFFFFF"
          stroke="#003A00"
          strokeWidth="2"
        />
        <rect
          x="68"
          y="24"
          width="24"
          height="10"
          rx="3"
          fill="#FFFC56"
          stroke="#003A00"
          strokeWidth="2"
        />
        <rect
          x="46"
          y="58"
          width="68"
          height="24"
          rx="5"
          fill="#8BD6FB"
          stroke="#003A00"
          strokeWidth="1.75"
        />
        <path
          d="M78 46 L72 68 L82 68 L76 92"
          fill="none"
          stroke="#003A00"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="126" cy="40" r="8" fill="#01F17B" stroke="#003A00" strokeWidth="1.6" />
        <circle cx="34" cy="98" r="5" fill="#FF864B" stroke="#003A00" strokeWidth="1.6" />
      </svg>
    );
  }

  if (type === 'containment') {
    return (
      <svg viewBox="0 0 160 140" className="w-40 h-36 mx-auto" aria-hidden="true">
        <path
          d="M66 24 H94 V46 L118 98 C121 105 116 114 108 114 H52 C44 114 39 105 42 98 L66 46 Z"
          fill="#FFFFFF"
          stroke="#003A00"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M50 84 H110 L114 96 C116 102 112 108 106 108 H54 C48 108 44 102 46 96 Z"
          fill="#00DB9F"
          stroke="#003A00"
          strokeWidth="1.5"
        />
        <rect
          x="62"
          y="16"
          width="36"
          height="10"
          rx="4"
          fill="#FFFC56"
          stroke="#003A00"
          strokeWidth="1.75"
        />
        <circle cx="72" cy="70" r="4" fill="#003A00" />
        <circle cx="88" cy="60" r="3" fill="#FF864B" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 160 140" className="w-40 h-36 mx-auto" aria-hidden="true">
      <circle
        cx="80"
        cy="72"
        r="46"
        fill="none"
        stroke="#00DB9F"
        strokeWidth="1.6"
        strokeDasharray="5 4"
        className="animate-science-ring"
      />
      <circle cx="80" cy="72" r="32" fill="#FFFFFF" stroke="#003A00" strokeWidth="1.75" />
      <path
        d="M80 34 C65 34 54 45 54 60 C54 78 80 106 80 106 C80 106 106 78 106 60 C106 45 95 34 80 34 Z"
        fill="#01F17B"
        stroke="#003A00"
        strokeWidth="2"
      />
      <circle cx="80" cy="60" r="9" fill="#FFFFFF" stroke="#003A00" strokeWidth="2" />
    </svg>
  );
}

interface DisposalStepsStageProps {
  selectedItem: RecyclingItem | null;
  matchingSitesCount: number;
  onScrollToMap: () => void;
}

export default function DisposalStepsStage({
  selectedItem,
  matchingSitesCount,
  onScrollToMap,
}: DisposalStepsStageProps) {
  const [stepIndex, setStepIndex] = useState(0);

  const slides: StepSlide[] = selectedItem
    ? selectedItem.stepByStepInstructions.map((instruction, idx) => {
        const types: StepSlide['illustrationType'][] = [
          'chemical',
          'insulate',
          'facility',
          'containment',
        ];
        const colors = ['#FF864B', '#8BD6FB', '#01F17B', '#FFFC56'];
        const labels = [
          `Step 0${idx + 1} · Containment`,
          `Step 0${idx + 1} · Preparation`,
          `Step 0${idx + 1} · Drop-Off`,
          `Step 0${idx + 1} · Verification`,
        ];
        return {
          badge: labels[idx] || `Step 0${idx + 1}`,
          text: instruction,
          dotColor: colors[idx % colors.length],
          illustrationType: types[idx % types.length],
        };
      })
    : DEFAULT_STEPS;

  useEffect(() => {
    setStepIndex(0);
  }, [selectedItem?.id]);

  const currentSlide = slides[stepIndex] || slides[0];

  const handlePrev = () => {
    setStepIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    setStepIndex((prev) => (prev + 1) % slides.length);
  };

  const isDsnyOnly = selectedItem
    ? selectedItem.acceptedFacilityTypes.includes('dsny_special_waste') &&
      !selectedItem.acceptedFacilityTypes.includes('electronics_partner')
    : false;

  return (
    <section
      id="disposal-science"
      className="bg-[#F2F2F2] pt-16 pb-20 relative overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        {/* Editorial Serif Headline (Image 2 print-editorial style) */}
        <div className="relative max-w-2xl mx-auto text-center mb-10 sm:mb-14">
          <span className="status-pill mb-4">
            <span className="w-2 h-2 rounded-full bg-[#01F17B]" aria-hidden="true" />
            <span>{selectedItem ? 'Item Disposal Protocol' : 'Environmental Standards'}</span>
          </span>

          <h2 className="font-editorial text-4xl sm:text-5xl font-medium tracking-tight text-[#003A00] leading-[1.12] heading-balance">
            {selectedItem
              ? `Safe disposal protocol for ${selectedItem.name}`
              : 'How safe special waste disposal works'}
          </h2>

          <p className="text-sm sm:text-base text-[#003A00]/75 max-w-xl mx-auto mt-4 leading-relaxed body-pretty">
            {selectedItem ? (
              <>
                Step-by-step handling instructions so{' '}
                <strong className="text-[#003A00] underline decoration-[#01F17B] decoration-2 underline-offset-4">
                  {selectedItem.name}
                </strong>{' '}
                stays safely out of NYC curbside bins and waterways.
              </>
            ) : (
              'Simple, one-step-at-a-time protocols so hazardous compounds and electronics stay out of NYC waterways and landfills.'
            )}
          </p>
        </div>

        {/* Single-Focus Step Card with Soft Eco Mesh & Tier 2 Controls */}
        <div className="relative max-w-4xl mx-auto flex items-center justify-center gap-4 sm:gap-10 mb-14">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous disposal step"
            className="hidden sm:inline-flex btn-secondary !w-12 !h-12 !min-h-0 !p-0 shrink-0 shadow-xs"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <article className="w-full max-w-[460px] card-mesh-eco p-7 sm:p-9 text-center min-h-[320px] flex flex-col justify-between shadow-[0_12px_32px_rgba(0,58,0,0.06)]">
            <div className="flex justify-center mb-4">
              <span className="status-pill !px-3.5 !py-1.5 !text-xs">
                <span
                  className="w-2 h-2 rounded-full border border-[#003A00]/25"
                  style={{ backgroundColor: currentSlide.dotColor }}
                  aria-hidden="true"
                />
                <span>{currentSlide.badge}</span>
              </span>
            </div>

            <p className="text-[15px] sm:text-base text-[#003A00] leading-relaxed font-medium mb-4 body-pretty">
              {currentSlide.text}
            </p>

            <div className="py-2">
              <ScientificIllustration type={currentSlide.illustrationType} />
            </div>

            {/* Mobile prev/next + Step indicator dots */}
            <div className="flex items-center justify-center gap-3 pt-4">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous disposal step"
                className="sm:hidden btn-secondary !w-9 !h-9 !min-h-0 !p-0"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2" role="tablist" aria-label="Disposal steps">
                {slides.map((_, idx) => {
                  const isCurrent = idx === stepIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      role="tab"
                      aria-selected={isCurrent}
                      aria-label={`Step ${idx + 1} of ${slides.length}`}
                      onClick={() => setStepIndex(idx)}
                      className={`h-2.5 rounded-full border border-[#003A00]/35 transition-all ${
                        isCurrent ? 'w-8 bg-[#003A00]' : 'w-2.5 bg-white hover:bg-[#A7D09B]'
                      }`}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Next disposal step"
                className="sm:hidden btn-secondary !w-9 !h-9 !min-h-0 !p-0"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </article>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next disposal step"
            className="hidden sm:inline-flex btn-secondary !w-12 !h-12 !min-h-0 !p-0 shrink-0 shadow-xs"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>

        {/* Hairline 2-Column Editorial Breakdown */}
        <div className="max-w-5xl mx-auto pt-10 border-t border-[#003A00]/15 grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-14 items-start">
          {/* Left: Material / Regulation Profile Table */}
          <div className="md:col-span-5">
            <h3 className="font-editorial text-2xl font-medium text-[#003A00] mb-4">
              {selectedItem ? 'Material Profile' : 'NYC Disposal Standards'}
            </h3>

            <div className="divide-y divide-[#003A00]/15 border-t border-b border-[#003A00]/15 text-[13px]">
              <div className="py-3 flex items-center justify-between gap-4">
                <span className="text-[#003A00]/70">Curbside Blue / Green Bin</span>
                <span className="font-semibold text-[#003A00]">
                  {selectedItem
                    ? selectedItem.curbsideAllowed
                      ? 'Allowed'
                      : 'Prohibited'
                    : 'Prohibited (Special)'}
                </span>
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <span className="text-[#003A00]/70">Regular Household Trash</span>
                <span className="font-semibold text-[#003A00]">
                  {selectedItem
                    ? selectedItem.canPutInTrash
                      ? 'With Precautions'
                      : 'Illegal / Unsafe'
                    : 'Restricted by DSNY'}
                </span>
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <span className="text-[#003A00]/70">Authorized Drop-Offs</span>
                <span className="font-semibold text-[#003A00] tabular-nums">
                  {matchingSitesCount} NYC Locations
                </span>
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <span className="text-[#003A00]/70">NYC Residency Proof</span>
                <span className="font-semibold text-[#003A00]">
                  {isDsnyOnly ? 'Required (NY ID)' : 'DSNY Sites Only'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onScrollToMap}
              className="mt-6 btn-primary"
            >
              <MapPin className="w-4 h-4 text-[#01F17B]" />
              <span>Locate Nearest Drop-Off ({matchingSitesCount})</span>
            </button>
          </div>

          {/* Right: Editorial Safety & Compliance Checklist */}
          <div className="md:col-span-7">
            <h3 className="font-editorial text-2xl font-medium text-[#003A00] mb-4">
              {selectedItem ? 'Safety & Compliance Notes' : 'Why Separate Collection Matters'}
            </h3>

            <div className="divide-y divide-[#003A00]/15 border-t border-b border-[#003A00]/15">
              {(selectedItem
                ? [
                    selectedItem.disposalSummary,
                    selectedItem.handlingTips || 'Always verify site hours before transport.',
                    isDsnyOnly
                      ? 'DSNY sites are open Saturdays and the last Friday of each month (10 AM – 5 PM).'
                      : 'Authorized retailers and e-waste partners accept consumer devices during store hours.',
                    'Verified against NYC Open Data datasets (242c-ru4i & wshr-5vic).',
                  ]
                : [
                    '1 gallon of motor oil can contaminate 1 million gallons of fresh water.',
                    'Lithium-ion batteries pose thermal runaway risks in compaction trucks.',
                    'CRT screens and CFL bulbs contain regulated lead and mercury vapors.',
                    'Certified by NYC Open Data and DSNY Special Waste guidelines.',
                  ]
              ).map((line, idx) => (
                <div
                  key={idx}
                  className="py-3.5 flex items-center justify-between gap-4 text-[13px] sm:text-sm font-medium text-[#003A00]"
                >
                  <span className="leading-snug body-pretty">{line}</span>
                  <span className="w-6 h-6 rounded-full border border-[#003A00]/30 flex items-center justify-center shrink-0 bg-white">
                    <Check className="w-3.5 h-3.5 text-[#003A00]" />
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
