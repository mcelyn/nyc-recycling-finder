'use client';

import React from 'react';
import { RecyclingItem, Borough } from '@/types/recycling';
import { DISPOSAL_TIERS, DisposalTierId, getItemDisposalTier } from '@/data/categories';
import { Flame, Radio, ShieldAlert, Home, MapPin } from 'lucide-react';

interface ResultsSummaryCardProps {
  totalCount: number;
  dsnyCount: number;
  electronicsCount: number;
  selectedItem: RecyclingItem | null;
  selectedBorough: Borough | 'All';
  selectedZip: string | null;
  hasUserLocation: boolean;
}

const TIER_ICONS: Record<DisposalTierId, React.ComponentType<{ className?: string }>> = {
  special_waste: Flame,
  safety_retail: ShieldAlert,
  partner_ewaste: Radio,
  home_curbside: Home,
};

export default function ResultsSummaryCard({
  totalCount,
  dsnyCount,
  electronicsCount,
  selectedItem,
  selectedBorough,
  selectedZip,
  hasUserLocation,
}: ResultsSummaryCardProps) {
  // Selected location label
  const locationLabel = hasUserLocation
    ? 'Near Your Location'
    : selectedZip
    ? `ZIP ${selectedZip}`
    : selectedBorough !== 'All'
    ? selectedBorough
    : 'All 5 Boroughs';

  // Researched item uses the 4-color Destination + Prep tier system
  if (selectedItem) {
    const tierId = getItemDisposalTier(selectedItem);
    const tier = DISPOSAL_TIERS[tierId];
    const TierIcon = TIER_ICONS[tierId];
    const matchingCount = tierId === 'special_waste' ? dsnyCount : totalCount;

    return (
      <div
        className={`border rounded-2xl p-3.5 shadow-xs transition-all animate-in fade-in duration-200 ${tier.summaryCardClass}`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${tier.summaryIconBgClass}`}
            >
              <TierIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div
                className={`text-[10px] uppercase font-bold tracking-wider flex items-center gap-1 flex-wrap ${tier.summaryEyebrowClass}`}
              >
                <span>{tier.label}</span>
                <span>&bull;</span>
                <span>{tier.shortAction}</span>
              </div>
              <div className={`text-sm font-extrabold ${tier.summaryHeadingClass}`}>
                {selectedItem.acceptedFacilityTypes.length === 0
                  ? 'Curbside 311 CFC Appointment'
                  : tierId === 'home_curbside'
                  ? `${matchingCount} Optional Drop-Off ${matchingCount === 1 ? 'Site' : 'Sites'}`
                  : `${matchingCount} ${matchingCount === 1 ? 'Location' : 'Locations'} Available`}
              </div>
            </div>
          </div>

          <div
            className={`flex items-center gap-1 text-[11px] font-semibold border px-2.5 py-1 rounded-full shrink-0 shadow-2xs ${tier.summaryLocationPillClass}`}
          >
            <MapPin className={`w-3 h-3 ${tier.summaryLocationIconClass}`} />
            <span>{locationLabel}</span>
          </div>
        </div>

        <p className="mt-2 pt-2 border-t border-black/8 text-[11px] leading-snug opacity-90">
          <strong className="font-bold">Prep: </strong>
          {tier.prepSummary}
        </p>
      </div>
    );
  }

  // General view (All facility types showing — matches Amber/Blue map pin colors)
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-3.5 shadow-xs text-slate-800">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-0.5">
            Drop-Off Facilities in {locationLabel}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
              <span className="w-2 h-2 rounded-full bg-amber-600"></span>
              {dsnyCount} Special Waste
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-800 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full">
              <span className="w-2 h-2 rounded-full bg-blue-600"></span>
              {electronicsCount} Electronics &amp; Batteries
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1 text-[11px] font-semibold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full self-start sm:self-auto shrink-0">
          <MapPin className="w-3 h-3 text-slate-400" />
          <span>{totalCount} Total Locations</span>
        </div>
      </div>
    </div>
  );
}
