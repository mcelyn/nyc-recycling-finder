'use client';

import React, { Suspense, useState, useMemo, useEffect } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import sitesData from '@/data/sites.json';
import itemsData from '@/data/items.json';
import { CATEGORY_MAP } from '@/data/categories';
import { RecyclingSite, RecyclingItem, Borough, WasteCategory } from '@/types/recycling';
import SiteCard from '@/components/SiteCard';
import ResultsSummaryCard from '@/components/ResultsSummaryCard';
import LandingHero from '@/components/LandingHero';
import ItemSearch from '@/components/ItemSearch';
import LocationSearch from '@/components/LocationSearch';
import { calculateDistanceInMiles, getDirectionsUrl } from '@/utils/geo';
import { NYC_ZIP_MAP } from '@/utils/zipCodes';
import {
  MapPin,
  Database,
  AlertCircle,
  RotateCcw,
  List,
  Map as MapIcon,
  Navigation,
  Flame,
  Cpu,
  Droplets,
} from 'lucide-react';

const MISSION_CARDS = [
  {
    title: 'Prevent Sanitation Fires',
    description:
      'Lithium-ion batteries and flammable solvents can ignite inside collection trucks. Tape battery terminals and use dedicated drop-off sites.',
    icon: Flame,
    iconWrapClass: 'bg-amber-50 border-amber-200 text-amber-600',
  },
  {
    title: 'Recover Critical Metals',
    description:
      'New York State bans electronics from curbside trash. Over 100 retail & municipal partners safely recover copper, gold, and rare earths.',
    icon: Cpu,
    iconWrapClass: 'bg-blue-50 border-blue-200 text-blue-600',
  },
  {
    title: 'Protect Local Waterways',
    description:
      'A single gallon of motor oil or household paint thinner can contaminate waterways. DSNY Special Waste sites handle safe containment free for NYC residents.',
    icon: Droplets,
    iconWrapClass: 'bg-[#22c55d]/12 border-[#22c55d]/30 text-[#22c55d]',
  },
];

// Dynamic import for Leaflet map to disable SSR
const RecyclingMap = dynamic(() => import('@/components/Map'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[450px] bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 text-sm animate-pulse border border-slate-200">
      Loading NYC Interactive Map...
    </div>
  ),
});

function HomePageContent() {
  const searchParams = useSearchParams();
  const allSites = sitesData as RecyclingSite[];
  const allItems = itemsData as RecyclingItem[];

  const initialItemParam = searchParams.get('item');
  const initialCategoryParam = searchParams.get('category') as WasteCategory | null;

  const [selectedItem, setSelectedItem] = useState<RecyclingItem | null>(() => {
    if (!initialItemParam) return null;
    return allItems.find((i) => i.id === initialItemParam) ?? null;
  });
  const [selectedCategory, setSelectedCategory] = useState<WasteCategory | null>(() => {
    if (!initialCategoryParam || !CATEGORY_MAP[initialCategoryParam]) return null;
    return initialCategoryParam;
  });
  const [selectedBorough, setSelectedBorough] = useState<Borough | 'All'>('All');
  const [selectedZip, setSelectedZip] = useState<string | null>(null);
  const [selectedSite, setSelectedSite] = useState<RecyclingSite | null>(null);
  const [hoveredSiteId, setHoveredSiteId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  const handleRequestLocation = () => {
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported by your browser.');
      return;
    }
    setIsLocating(true);
    setGeoError(null);
    setSelectedZip(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setSelectedBorough('All');
        setIsLocating(false);
      },
      (err) => {
        console.warn('Geolocation error:', err);
        setGeoError('Could not access your location. Please check browser permissions.');
        setIsLocating(false);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const handleClearLocation = () => {
    setUserLocation(null);
    setSelectedZip(null);
    setSelectedBorough('All');
    setGeoError(null);
  };

  const handleResetAll = () => {
    setSelectedItem(null);
    setSelectedCategory(null);
    setSelectedSite(null);
    handleClearLocation();
  };

  const handleSelectSite = (site: RecyclingSite) => {
    setSelectedSite(site);
    setTimeout(() => {
      const el = document.getElementById(`site-card-${site.id}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }, 50);
  };

  // Determine reference coordinate for proximity sorting (user GPS or selected ZIP code centroid)
  const referencePoint = useMemo(() => {
    if (userLocation) return userLocation;
    if (selectedZip && NYC_ZIP_MAP[selectedZip]) {
      return {
        lat: NYC_ZIP_MAP[selectedZip].lat,
        lng: NYC_ZIP_MAP[selectedZip].lng,
      };
    }
    return null;
  }, [userLocation, selectedZip]);

  // Filter and sort sites
  const filteredSites = useMemo(() => {
    let result = allSites.map((site) => {
      let distanceInMiles: number | undefined;
      if (referencePoint) {
        distanceInMiles = calculateDistanceInMiles(
          referencePoint.lat,
          referencePoint.lng,
          site.coordinates.lat,
          site.coordinates.lng
        );
      }
      return {
        ...site,
        distanceInMiles,
      };
    });

    if (selectedItem) {
      result = result.filter((site) => {
        const matchesCategory = site.acceptedCategories.includes(selectedItem.category);
        const matchesFacilityType = selectedItem.acceptedFacilityTypes.includes(site.facilityType);
        return matchesCategory || matchesFacilityType;
      });
    } else if (selectedCategory) {
      const categoryItems = allItems.filter((i) => i.category === selectedCategory);
      const categoryFacilityTypes = new Set(
        categoryItems.flatMap((i) => i.acceptedFacilityTypes)
      );
      result = result.filter(
        (site) =>
          site.acceptedCategories.includes(selectedCategory) ||
          categoryFacilityTypes.has(site.facilityType)
      );
    }

    if (selectedBorough !== 'All') {
      result = result.filter(
        (site) => site.borough.toLowerCase() === selectedBorough.toLowerCase()
      );
    }

    if (referencePoint) {
      result.sort((a, b) => (a.distanceInMiles ?? 999) - (b.distanceInMiles ?? 999));
    }

    return result;
  }, [allSites, allItems, selectedItem, selectedCategory, selectedBorough, referencePoint]);

  const activeSelectedSite = selectedSite
    ? filteredSites.find((s) => s.id === selectedSite.id) ?? null
    : null;

  const handleToggleExpand = (site: RecyclingSite) => {
    if (activeSelectedSite?.id === site.id) {
      setSelectedSite(null);
    } else {
      handleSelectSite(site);
    }
  };

  const dsnyCount = useMemo(
    () => filteredSites.filter((s) => s.facilityType === 'dsny_special_waste').length,
    [filteredSites]
  );

  const electronicsCount = useMemo(
    () => filteredSites.filter((s) => s.facilityType !== 'dsny_special_waste').length,
    [filteredSites]
  );

  const isFiltered =
    selectedBorough !== 'All' ||
    !!selectedZip ||
    !!userLocation ||
    !!selectedItem ||
    !!selectedCategory;

  const handleNavigateToSection = (section: 'listings' | 'mission') => {
    if (section === 'listings') {
      setMobileView('list');
      document.getElementById('finder-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    document.getElementById('mission-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Scroll reliably to the map/finder when arriving via /?category=...#map-section or /#finder-section
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash) return;

    const timer = setTimeout(() => {
      if (hash === '#map-section' || hash === '#map') {
        setMobileView('map');
        setTimeout(() => {
          const target =
            document.getElementById('map-section') || document.getElementById('finder-section');
          target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      } else if (hash === '#finder-section' || hash === '#results-section' || hash === '#mission-section') {
        document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [initialItemParam, initialCategoryParam]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Editorial Landing Hero (before listings & map) */}
      <LandingHero onNavigateToSection={handleNavigateToSection} />

      {/* Main Content Area (Listings & Map) */}
      <main
        id="finder-section"
        className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 scroll-mt-4"
      >
        {/* Inline Search & Location Controls inside Finder */}
        <div className="bg-white rounded-2xl border border-slate-200 p-2 sm:p-2.5 shadow-xs mb-4 grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
          <div className="md:col-span-7">
            <ItemSearch
              items={allItems}
              selectedItem={selectedItem}
              onSelectItem={(item) => {
                setSelectedItem(item);
                setSelectedCategory(null);
                setSelectedSite(null);
              }}
              embedded
              variant="pill"
            />
          </div>
          <div className="hidden md:flex md:col-span-5 md:border-l md:border-slate-200 md:pl-2.5">
            <div className="w-full">
              <LocationSearch
                selectedBorough={selectedBorough}
                onSelectBorough={(boro) => {
                  setSelectedBorough(boro);
                  setUserLocation(null);
                }}
                selectedZip={selectedZip}
                onSelectZip={(zip) => {
                  setSelectedZip(zip);
                  setUserLocation(null);
                }}
                onRequestLocation={handleRequestLocation}
                isLocating={isLocating}
                hasUserLocation={!!userLocation}
                onClearLocation={handleClearLocation}
                embedded
                variant="pill"
              />
            </div>
          </div>
          <div className="md:hidden">
            <LocationSearch
              selectedBorough={selectedBorough}
              onSelectBorough={(boro) => {
                setSelectedBorough(boro);
                setUserLocation(null);
              }}
              selectedZip={selectedZip}
              onSelectZip={(zip) => {
                setSelectedZip(zip);
                setUserLocation(null);
              }}
              onRequestLocation={handleRequestLocation}
              isLocating={isLocating}
              hasUserLocation={!!userLocation}
              onClearLocation={handleClearLocation}
              embedded
              variant="pill"
            />
          </div>
        </div>

        {/* Geolocation notification error if any */}
        {geoError && (
          <div className="mb-4 p-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{geoError}</span>
          </div>
        )}

        {/* Status Bar & Inline Pin Key above Cards & Map */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 mb-4 px-1">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
            <span>
              Showing <strong className="text-slate-900">{filteredSites.length}</strong>{' '}
              {filteredSites.length === 1 ? 'drop-off location' : 'drop-off locations'}
              {selectedItem ? (
                <span className="text-slate-800 font-semibold ml-1">
                  for {selectedItem.name}
                </span>
              ) : selectedCategory ? (
                <span className="text-slate-800 font-semibold ml-1">
                  for {CATEGORY_MAP[selectedCategory].shortLabel}
                </span>
              ) : null}
              {userLocation ? (
                <span className="text-[#15803d] font-semibold ml-1">
                  (sorted by distance to your current location)
                </span>
              ) : selectedZip ? (
                <span className="text-slate-800 font-semibold ml-1">
                  (near ZIP {selectedZip}
                  {NYC_ZIP_MAP[selectedZip]?.neighborhood
                    ? ` - ${NYC_ZIP_MAP[selectedZip].neighborhood}`
                    : ''}
                  )
                </span>
              ) : selectedBorough !== 'All' ? (
                <span className="text-slate-800 font-semibold ml-1">
                  in {selectedBorough}
                </span>
              ) : !selectedItem && !selectedCategory ? (
                <span> across all 5 NYC boroughs</span>
              ) : null}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[11px] font-medium text-slate-700">
              <span className="w-2 h-2 rounded-full bg-[#f59e0b] shrink-0" aria-hidden="true" />
              <span>{dsnyCount} DSNY Special Waste</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[11px] font-medium text-slate-700">
              <span className="w-2 h-2 rounded-full bg-[#2563eb] shrink-0" aria-hidden="true" />
              <span>{electronicsCount} Electronics &amp; Battery</span>
            </span>

            {isFiltered && (
              <button
                type="button"
                onClick={handleResetAll}
                className="inline-flex items-center gap-1 pl-1 text-[#15803d] hover:text-[#16a34a] font-semibold transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#22c55d]" />
                <span>Reset filters</span>
              </button>
            )}
          </div>
        </div>

        {/* 2-Column Split: Floating Rounded Site Cards + Sticky Rounded Map Card */}
        <div
          id="results-section"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pb-16 lg:pb-0 scroll-mt-24"
        >
          {/* Left Column: Bounded Scrollable Locations Directory (matches map height) */}
          <div
            className={`lg:col-span-5 flex-col gap-3 order-2 lg:order-1 h-[520px] lg:h-[min(680px,calc(100vh-48px))] ${
              mobileView === 'list' ? 'flex' : 'hidden lg:flex'
            }`}
          >
            {isFiltered && (
              <div className="shrink-0">
                <ResultsSummaryCard
                  totalCount={filteredSites.length}
                  dsnyCount={dsnyCount}
                  electronicsCount={electronicsCount}
                  selectedItem={selectedItem}
                  selectedBorough={selectedBorough}
                  selectedZip={selectedZip}
                  hasUserLocation={!!userLocation}
                />
              </div>
            )}

            <div className="flex-1 min-h-0 overflow-y-auto space-y-3 pr-1.5 pb-1">
              {filteredSites.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-xs">
                  <MapPin className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <h3 className="font-bold text-slate-700 text-sm mb-1">
                    No locations found
                  </h3>
                  <p className="text-xs text-slate-500 mb-4">
                    No drop-off facilities match your current item and location filter.
                  </p>
                  <button
                    type="button"
                    onClick={handleResetAll}
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
                  >
                    Reset all filters
                  </button>
                </div>
              ) : (
                filteredSites.map((site) => (
                  <SiteCard
                    key={site.id}
                    site={site}
                    isExpanded={activeSelectedSite?.id === site.id}
                    onToggleExpand={() => handleToggleExpand(site)}
                    selectedItem={selectedItem}
                    isHovered={hoveredSiteId === site.id}
                    onMouseEnter={() => setHoveredSiteId(site.id)}
                    onMouseLeave={() => setHoveredSiteId(null)}
                  />
                ))
              )}
            </div>
          </div>

          {/* Right Column: Interactive Map Card */}
          <div
            id="map-section"
            className={`lg:col-span-7 h-[520px] lg:h-[min(680px,calc(100vh-48px))] order-1 lg:order-2 relative scroll-mt-6 ${
              mobileView === 'map' ? 'block' : 'hidden lg:block'
            }`}
          >
            <RecyclingMap
              sites={filteredSites}
              selectedSite={activeSelectedSite}
              onSelectSite={handleSelectSite}
              hoveredSiteId={hoveredSiteId}
              onHoverSite={setHoveredSiteId}
              userLocation={referencePoint}
            />

            {/* Mobile Pin Preview Card */}
            {mobileView === 'map' && activeSelectedSite && (
              <div className="lg:hidden absolute bottom-16 left-3 right-3 z-[600] bg-white rounded-2xl border border-slate-200 shadow-lg p-3.5">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                      activeSelectedSite.facilityType === 'dsny_special_waste'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}
                  >
                    {activeSelectedSite.facilityType === 'dsny_special_waste'
                      ? 'DSNY Special Waste'
                      : 'Electronics Drop-off'}
                  </span>
                  {activeSelectedSite.distanceInMiles !== undefined && (
                    <span className="text-xs font-bold text-[#16a34a] bg-[#22c55d]/10 px-2 py-0.5 rounded-full border border-[#22c55d]/30">
                      {activeSelectedSite.distanceInMiles} mi
                    </span>
                  )}
                </div>
                <h4 className="font-bold text-sm text-slate-900 leading-snug truncate">
                  {activeSelectedSite.name}
                </h4>
                <p className="text-xs text-slate-500 mb-2 truncate">
                  {activeSelectedSite.address} ({activeSelectedSite.borough})
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileView('list');
                      setTimeout(() => {
                        const el = document.getElementById(`site-card-${activeSelectedSite.id}`);
                        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      }, 100);
                    }}
                    className="flex-1 py-1.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold text-center transition-colors"
                  >
                    View Details
                  </button>
                  <a
                    href={getDirectionsUrl(
                      activeSelectedSite.coordinates.lat,
                      activeSelectedSite.coordinates.lng,
                      activeSelectedSite.address
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-1 py-1.5 px-3 rounded-xl bg-slate-900 text-white text-xs font-semibold transition-colors"
                  >
                    <Navigation className="w-3 h-3" />
                    <span>Navigate</span>
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Floating Mobile View Switcher (List vs Map) */}
        <div className="lg:hidden fixed bottom-5 left-0 right-0 z-[700] flex justify-center pointer-events-none">
          <div className="pointer-events-auto bg-slate-900/95 backdrop-blur-md text-white rounded-full p-1.5 shadow-2xl border border-slate-700/60 flex items-center gap-1">
            <button
              type="button"
              onClick={() => setMobileView('list')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-all ${
                mobileView === 'list'
                  ? 'bg-[#22c55d] text-slate-900 shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List ({filteredSites.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileView('map')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-all ${
                mobileView === 'map'
                  ? 'bg-[#22c55d] text-slate-900 shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span>Map View</span>
            </button>
          </div>
        </div>

        {/* Light Card Mission Band */}
        <section
          id="mission-section"
          className="mt-14 pt-12 border-t border-slate-200 scroll-mt-24"
        >
          <div className="mb-7">
            <div className="inline-flex items-center gap-2.5 mb-2">
              <span className="w-8 h-1 rounded-full bg-[#22c55d]" aria-hidden="true" />
              <p className="text-sm sm:text-base font-extrabold uppercase tracking-[0.14em] text-[#15803d]">
                Our Mission
              </p>
            </div>
            <h2 className="font-sans text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              Keep hazardous &amp; electronic waste out of NYC bins
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {MISSION_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <article
                  key={card.title}
                  className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${card.iconWrapClass}`}
                      aria-hidden="true"
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-sans text-lg sm:text-xl font-bold tracking-tight text-slate-900 leading-snug">
                      {card.title}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {card.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>
      </main>

      {/* Light Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-12 text-slate-500 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-[#22c55d]" />
            <span>
              Powered by <strong className="text-slate-700">NYC Open Data</strong> &amp; DSNY special waste public datasets
            </span>
          </div>
          <div className="flex items-center gap-4 text-slate-500">
            <Link href="/disposal-guides" className="text-[#15803d] hover:text-[#16a34a] hover:underline font-medium">
              Disposal Guides
            </Link>
            <span>&bull;</span>
            <a
              href="https://www.nyc.gov/assets/dsny/site/services/harmful-products/special-waste-drop-offs"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#15803d] hover:text-[#16a34a] hover:underline font-medium"
            >
              DSNY Official Guidelines
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function HomePageWithKey() {
  const searchParams = useSearchParams();
  return <HomePageContent key={searchParams.toString()} />;
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-500">
          Loading Offcycle...
        </div>
      }
    >
      <HomePageWithKey />
    </Suspense>
  );
}
