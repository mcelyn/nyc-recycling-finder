'use client';

import React, { useState } from 'react';
import { RecyclingSite, RecyclingItem, Borough } from '@/types/recycling';
import {
  ArrowLeft,
  Navigation,
  ExternalLink,
  Phone,
  Copy,
  Check,
  MapPin,
  Clock,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { getDirectionsUrl } from '@/utils/geo';

interface GoogleMapsSidebarProps {
  sites: RecyclingSite[];
  selectedSite: RecyclingSite | null;
  onSelectSite: (site: RecyclingSite) => void;
  onClearSite: () => void;
  hoveredSiteId: string | null;
  onHoverSite: (id: string | null) => void;
  selectedItem: RecyclingItem | null;
  selectedBorough: Borough | 'All';
  selectedZip: string | null;
  hasUserLocation: boolean;
  onResetFilters: () => void;
  onScrollToScience: () => void;
}

export default function GoogleMapsSidebar({
  sites,
  selectedSite,
  onSelectSite,
  onClearSite,
  hoveredSiteId,
  onHoverSite,
  selectedItem,
  selectedBorough,
  selectedZip,
  hasUserLocation,
  onResetFilters,
  onScrollToScience,
}: GoogleMapsSidebarProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const locationSummary = hasUserLocation
    ? 'Near your location'
    : selectedZip
    ? `Near ZIP ${selectedZip}`
    : selectedBorough !== 'All'
    ? selectedBorough
    : 'All 5 NYC boroughs';

  const isDsnyFiltered = selectedItem
    ? selectedItem.acceptedFacilityTypes.includes('dsny_special_waste') &&
      !selectedItem.acceptedFacilityTypes.includes('electronics_partner')
    : false;

  const isElectronicsFiltered = selectedItem ? !isDsnyFiltered : false;

  const handleCopyAddress = (site: RecyclingSite) => {
    navigator.clipboard?.writeText(`${site.address}, ${site.borough}, NY ${site.zipCode || ''}`);
    setCopiedId(site.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  // DETAIL VIEW (Mesh hero summary + editorial cards + solid icon anchors)
  if (selectedSite) {
    const isDsny = selectedSite.facilityType === 'dsny_special_waste';
    const requirementBullets = selectedSite.requirements
      ? selectedSite.requirements
          .replace(/e\.g\./gi, '__EG__')
          .split(/\.\s+/)
          .map((s) => s.replace(/__EG__/g, 'e.g.').trim())
          .filter(Boolean)
          .map((s) => (s.endsWith('.') ? s : `${s}.`))
      : [];

    const hourLines = selectedSite.hours.includes(': ')
      ? selectedSite.hours.split(/:\s+/, 2)
      : [selectedSite.hours];

    return (
      <div className="bg-white h-full flex flex-col text-[#003A00]">
        {/* Top Bar: Back arrow + single-line address */}
        <div className="px-4 py-3 border-b border-[#003A00]/10 flex items-center gap-2.5 bg-white">
          <button
            type="button"
            onClick={onClearSite}
            aria-label="Back to drop-off locations list"
            className="btn-ghost !px-2 -ml-1 shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <span className="text-[13px] font-semibold text-[#003A00] truncate">
            {selectedSite.address}, {selectedSite.borough}
            {selectedSite.zipCode ? `, NY ${selectedSite.zipCode}` : ''}
          </span>
        </div>

        {/* Clean Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-[#F2F2F2]/60">
          {/* Active Featured Mesh Card (Image 1 soft gradient + solid dark icon buttons) */}
          <article className="card-mesh-eco p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="status-pill">
                <span
                  className={`w-2 h-2 rounded-full ${isDsny ? 'bg-[#FF864B]' : 'bg-[#00DB9F]'}`}
                  aria-hidden="true"
                />
                {isDsny ? 'DSNY Special Waste' : 'Electronics Hub'}
              </span>

              {selectedSite.distanceInMiles !== undefined && (
                <span className="status-pill tabular-nums">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#01F17B]" aria-hidden="true" />
                  {selectedSite.distanceInMiles} mi away
                </span>
              )}
            </div>

            <h2 className="font-editorial text-2xl font-medium text-[#003A00] leading-tight heading-balance">
              {selectedSite.name}
            </h2>

            <div className="mt-4 pt-3.5 border-t border-[#003A00]/10 flex items-center justify-between gap-3">
              <div className="text-xs text-[#003A00]/75">
                <span className="block font-semibold text-[#003A00]">{selectedSite.borough}</span>
                <span>{selectedSite.neighborhood || 'NYC Authorized Site'}</span>
              </div>

              {/* Tier 4: Solid Dark Squircle Action Anchor Icons */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleCopyAddress(selectedSite)}
                  title="Copy facility address"
                  aria-label="Copy facility address"
                  className="btn-icon-solid"
                >
                  {copiedId === selectedSite.id ? (
                    <Check className="w-4 h-4 text-[#01F17B]" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
                {selectedSite.website && (
                  <a
                    href={selectedSite.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Official DSNY webpage"
                    aria-label="Official DSNY webpage"
                    className="btn-icon-solid"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
                {selectedSite.phone && (
                  <a
                    href={`tel:${selectedSite.phone}`}
                    title={`Call ${selectedSite.phone}`}
                    aria-label={`Call ${selectedSite.phone}`}
                    className="btn-icon-solid"
                  >
                    <Phone className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          </article>

          {/* Researched Item Guidance (when an item is active) */}
          {selectedItem && (
            <article className="card-surface p-5">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <h3 className="font-editorial text-xl font-medium text-[#003A00]">
                  {selectedItem.name}
                </h3>
                <button
                  type="button"
                  onClick={onScrollToScience}
                  className="btn-ghost !py-1 !px-2.5 shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#00DB9F]" />
                  Visual guide
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="status-pill">
                  {selectedItem.curbsideAllowed ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#003A00]" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5 text-[#FF864B]" />
                  )}
                  Curbside: {selectedItem.curbsideAllowed ? 'Allowed' : 'Prohibited'}
                </span>
                <span className="status-pill">
                  {selectedItem.canPutInTrash ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#003A00]" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5 text-[#FF864B]" />
                  )}
                  Trash: {selectedItem.canPutInTrash ? 'Permitted' : 'Prohibited'}
                </span>
              </div>

              <ul className="list-disc pl-5 space-y-1.5 text-[13px] text-[#003A00]/80 leading-relaxed body-pretty">
                {selectedItem.stepByStepInstructions.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ul>
            </article>
          )}

          {/* Operating Hours */}
          <article className="card-surface p-5">
            <h3 className="text-[13px] font-semibold uppercase tracking-wider text-[#003A00]/65 mb-2">
              Operating Hours
            </h3>
            <div className="text-[13px] text-[#003A00] leading-relaxed space-y-1 font-medium">
              {hourLines.map((line, idx) => (
                <p key={idx}>{line}</p>
              ))}
            </div>
          </article>

          {/* Drop-Off Requirements (Soft Solar + Coral Warm Mesh Card) */}
          {requirementBullets.length > 0 && (
            <article className="card-mesh-warm p-5">
              <div className="flex items-center gap-2 mb-2.5">
                <span className="w-2 h-2 rounded-full bg-[#FF864B]" aria-hidden="true" />
                <h3 className="text-[14px] font-bold text-[#003A00]">
                  Drop-Off Requirements
                </h3>
              </div>
              <ul className="list-disc pl-5 space-y-1.5 text-[13px] text-[#003A00]/85 leading-relaxed">
                {requirementBullets.map((req, idx) => (
                  <li key={idx}>{req}</li>
                ))}
              </ul>
            </article>
          )}

          {/* Accepted At This Site (Soft Sage Tinted Card) */}
          {selectedSite.acceptedItemsText && selectedSite.acceptedItemsText.length > 0 && (
            <article className="bg-[#A7D09B]/28 border border-[#003A00]/14 rounded-[20px] p-5">
              <div className="flex items-center gap-2 mb-2.5">
                <span className="w-2 h-2 rounded-full bg-[#01F17B] border border-[#003A00]/30" aria-hidden="true" />
                <h3 className="text-[14px] font-bold text-[#003A00]">
                  Accepted At This Site
                </h3>
              </div>
              <ul className="list-disc pl-5 space-y-1.5 text-[13px] text-[#003A00]/85 leading-relaxed">
                {selectedSite.acceptedItemsText.map((mat, idx) => (
                  <li key={idx}>{mat}</li>
                ))}
              </ul>
            </article>
          )}

          <p className="text-[11px] text-[#003A00]/55 px-1">
            Source: {selectedSite.sourceDataset}
          </p>
        </div>

        {/* Sticky Bottom Tier 1 Primary CTA */}
        <div className="px-4 py-3.5 bg-white border-t border-[#003A00]/10">
          <a
            href={getDirectionsUrl(
              selectedSite.coordinates.lat,
              selectedSite.coordinates.lng,
              selectedSite.address
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary w-full"
          >
            <Navigation className="w-4 h-4 text-[#01F17B]" />
            <span>Get Directions</span>
          </a>
        </div>
      </div>
    );
  }

  // LIST VIEW (Clean Directory Cards & Status Pills)
  return (
    <div className="bg-white h-full flex flex-col text-[#003A00]">
      {/* Compact Header Summary Strip */}
      <div
        className={`px-5 py-3.5 border-b border-[#003A00]/12 flex items-center justify-between gap-2 ${
          isDsnyFiltered
            ? 'bg-[#FFFC56]/25'
            : isElectronicsFiltered
            ? 'bg-[#8BD6FB]/22'
            : 'bg-[#F2F2F2]/75'
        }`}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full shrink-0 border border-[#003A00]/25 ${
                isDsnyFiltered
                  ? 'bg-[#FF864B]'
                  : isElectronicsFiltered
                  ? 'bg-[#00DB9F]'
                  : 'bg-[#01F17B]'
              }`}
              aria-hidden="true"
            />
            <span className="text-[14px] font-semibold text-[#003A00] truncate tabular-nums">
              {sites.length} {sites.length === 1 ? 'location' : 'locations'}
              {isDsnyFiltered
                ? ' · DSNY Special Waste'
                : isElectronicsFiltered
                ? ' · Electronics & Batteries'
                : ''}
            </span>
          </div>

          <p className="text-[11px] text-[#003A00]/65 mt-0.5 pl-4.5 truncate">
            {locationSummary}
            {selectedItem ? ` · For ${selectedItem.name}` : ' · Select a site for steps & directions'}
          </p>
        </div>

        {(selectedItem || selectedBorough !== 'All' || selectedZip || hasUserLocation) && (
          <button
            type="button"
            onClick={onResetFilters}
            className="btn-ghost shrink-0"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
        )}
      </div>

      {/* Scrollable Clean Facility Rows */}
      <div className="flex-1 overflow-y-auto divide-y divide-[#003A00]/10">
        {sites.length === 0 ? (
          <div className="p-8 text-center">
            <MapPin className="w-7 h-7 text-[#003A00]/30 mx-auto mb-2" />
            <p className="font-editorial text-lg font-medium text-[#003A00] mb-1">
              No drop-off sites found
            </p>
            <p className="text-xs text-[#003A00]/65 mb-4">
              Try clearing your borough, ZIP, or item filter.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="btn-primary"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          sites.map((site) => {
            const isDsny = site.facilityType === 'dsny_special_waste';
            const isHovered = hoveredSiteId === site.id;

            return (
              <button
                key={site.id}
                id={`site-card-${site.id}`}
                type="button"
                onClick={() => onSelectSite(site)}
                onMouseEnter={() => onHoverSite(site.id)}
                onMouseLeave={() => onHoverSite(null)}
                className={`w-full px-4 py-3.5 text-left transition-colors flex items-start justify-between gap-3 ${
                  isHovered ? 'bg-[#A7D09B]/22' : 'bg-white hover:bg-[#F2F2F2]/70'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="text-[14px] font-semibold text-[#003A00] leading-snug truncate">
                    {site.name}
                  </div>

                  <div className="text-[13px] text-[#003A00]/72 leading-snug mt-0.5 truncate">
                    {site.address}
                    {site.neighborhood ? `, ${site.neighborhood}` : ''} · {site.borough}
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-[#003A00]/65 mt-1.5">
                    <span className="status-pill !py-0.5 !px-2 !text-[10px] shrink-0">
                      <span
                        className={`inline-block w-1.5 h-1.5 rounded-full ${
                          isDsny ? 'bg-[#FF864B]' : 'bg-[#00DB9F]'
                        }`}
                        aria-hidden="true"
                      />
                      {isDsny ? 'DSNY Waste' : 'Electronics'}
                    </span>
                    <span className="inline-flex items-center gap-1 truncate">
                      <Clock className="w-3 h-3 shrink-0" />
                      <span className="truncate">{site.hours}</span>
                    </span>
                  </div>
                </div>

                {site.distanceInMiles !== undefined && (
                  <div className="text-right shrink-0 pt-0.5">
                    <span className="status-pill tabular-nums !px-2 !py-0.5">
                      {site.distanceInMiles} mi
                    </span>
                  </div>
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
