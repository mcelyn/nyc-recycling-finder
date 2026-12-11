'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Borough } from '@/types/recycling';
import { MapPin, Navigation, Loader2, X, ChevronDown, Check } from 'lucide-react';
import { NYC_ZIP_MAP, getBoroughFromZip } from '@/utils/zipCodes';

interface LocationSearchProps {
  selectedBorough: Borough | 'All';
  onSelectBorough: (borough: Borough | 'All') => void;
  selectedZip: string | null;
  onSelectZip: (zip: string | null) => void;
  onRequestLocation: () => void;
  isLocating: boolean;
  hasUserLocation: boolean;
  onClearLocation: () => void;
  embedded?: boolean;
  variant?: 'card' | 'pill';
}

const BOROUGHS: (Borough | 'All')[] = [
  'All',
  'Manhattan',
  'Brooklyn',
  'Queens',
  'Bronx',
  'Staten Island',
];

export default function LocationSearch({
  selectedBorough,
  onSelectBorough,
  selectedZip,
  onSelectZip,
  onRequestLocation,
  isLocating,
  hasUserLocation,
  onClearLocation,
  embedded = false,
  variant = 'card',
}: LocationSearchProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [draftInput, setDraftInput] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const derivedInput = useMemo(() => {
    if (hasUserLocation) {
      return 'Current Location (GPS)';
    }
    if (selectedZip) {
      const info = NYC_ZIP_MAP[selectedZip];
      return info ? `${selectedZip} (${info.neighborhood || info.borough})` : selectedZip;
    }
    if (selectedBorough !== 'All') {
      return selectedBorough;
    }
    return '';
  }, [hasUserLocation, selectedZip, selectedBorough]);

  const inputValue = draftInput !== null ? draftInput : derivedInput;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setDraftInput(null);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
        setDraftInput(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const zipSuggestions = useMemo(() => {
    const clean = (inputValue || '').trim().replace(/\D/g, '');
    if (!clean) return [];
    return Object.values(NYC_ZIP_MAP)
      .filter((item) => item.zip.startsWith(clean))
      .slice(0, 5);
  }, [inputValue]);

  const handleSelectBorough = (boro: Borough | 'All') => {
    setDraftInput(null);
    onSelectZip(null);
    onSelectBorough(boro);
    setIsOpen(false);
  };

  const handleSelectZipItem = (zip: string) => {
    setDraftInput(null);
    onSelectZip(zip);
    const boro = getBoroughFromZip(zip);
    if (boro) {
      onSelectBorough(boro);
    }
    setIsOpen(false);
  };

  const handleNearMeClick = () => {
    setDraftInput(null);
    onRequestLocation();
    setIsOpen(false);
  };

  const handleClear = () => {
    setDraftInput(null);
    onClearLocation();
    setIsOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const clean = inputValue.trim().replace(/\D/g, '');
      if (clean.length === 5) {
        handleSelectZipItem(clean);
      } else {
        const match = BOROUGHS.find(
          (b) => b.toLowerCase() === inputValue.trim().toLowerCase()
        );
        if (match) {
          handleSelectBorough(match);
        }
      }
    }
  };

  const isFiltered = hasUserLocation || selectedZip || selectedBorough !== 'All';

  return (
    <div ref={containerRef} className={`relative w-full ${embedded ? '' : 'sm:w-64'}`}>
      <div className="relative flex items-center">
        {hasUserLocation ? (
          <Navigation className="absolute left-3.5 w-4 h-4 text-[#22c55d] fill-[#22c55d] pointer-events-none" />
        ) : (
          <MapPin className="absolute left-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
        )}

        <input
          type="text"
          value={inputValue}
          onChange={(e) => {
            setDraftInput(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          aria-label="Filter by NYC borough, ZIP code, or GPS location"
          placeholder="Borough, ZIP, or Near Me..."
          className={`w-full pl-10 pr-9 text-slate-800 placeholder-slate-400 text-sm focus:outline-none transition-all ${
            embedded
              ? 'bg-transparent py-3'
              : variant === 'pill'
              ? 'bg-[#fafaf5]/95 border border-slate-500/80 rounded-full shadow-xs hover:border-slate-700 focus:bg-white focus:border-[#22c55d] focus:ring-4 focus:ring-[#22c55d]/15 py-3 sm:py-3.5 text-slate-900 placeholder-slate-500'
              : 'bg-white border border-slate-200 rounded-2xl shadow-xs hover:border-slate-300 focus:ring-2 focus:ring-[#22c55d]/40 focus:border-[#22c55d] py-3'
          }`}
        />

        {isFiltered ? (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-2.5 p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            title="Clear location filter"
            aria-label="Clear location filter"
          >
            <X className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="absolute right-2.5 p-1 rounded-full text-slate-400 hover:text-slate-600 transition-colors"
            aria-label="Toggle location options"
          >
            <ChevronDown className="w-4 h-4" />
          </button>
        )}
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden z-50">
          {/* Action 1: Near Me (GPS) */}
          <div className="p-2 border-b border-slate-100 bg-slate-50/70">
            <button
              type="button"
              onClick={handleNearMeClick}
              disabled={isLocating}
              className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left text-xs font-semibold transition-colors ${
                hasUserLocation
                  ? 'bg-[#22c55d]/15 text-[#15803d] border border-[#22c55d]/40'
                  : 'bg-white hover:bg-[#22c55d]/10 text-slate-700 border border-slate-200'
              }`}
            >
              <div className="flex items-center gap-2">
                {isLocating ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#22c55d]" />
                ) : (
                  <Navigation
                    className={`w-4 h-4 text-[#22c55d] ${
                      hasUserLocation ? 'fill-[#22c55d]' : ''
                    }`}
                  />
                )}
                <span>
                  {isLocating
                    ? 'Detecting GPS location...'
                    : 'Find Locations Near Me'}
                </span>
              </div>
              {hasUserLocation && <Check className="w-4 h-4 text-[#22c55d]" />}
            </button>
          </div>

          {/* Action 2: ZIP code autocomplete */}
          {zipSuggestions.length > 0 && (
            <div className="p-2 border-b border-slate-100">
              <div className="text-[10px] uppercase font-bold text-slate-400 px-2 py-1 tracking-wider">
                Matching NYC ZIP Codes
              </div>
              {zipSuggestions.map((item) => (
                <button
                  key={item.zip}
                  type="button"
                  onClick={() => handleSelectZipItem(item.zip)}
                  className={`w-full flex items-center justify-between p-2 rounded-lg text-left text-xs transition-colors hover:bg-[#22c55d]/10 ${
                    selectedZip === item.zip
                      ? 'bg-[#22c55d]/15 font-bold text-[#15803d]'
                      : 'text-slate-700'
                  }`}
                >
                  <div>
                    <span className="font-semibold text-slate-900 mr-2">
                      {item.zip}
                    </span>
                    <span className="text-slate-500">
                      {item.neighborhood || item.borough} ({item.borough})
                    </span>
                  </div>
                  {selectedZip === item.zip && (
                    <Check className="w-3.5 h-3.5 text-[#22c55d]" />
                  )}
                </button>
              ))}
            </div>
          )}

          {/* Action 3: Borough Selection */}
          <div className="p-2 max-h-56 overflow-y-auto">
            <div className="text-[10px] uppercase font-bold text-slate-400 px-2 py-1 tracking-wider">
              Select Borough
            </div>
            {BOROUGHS.map((boro) => {
              const isSelected =
                !hasUserLocation && !selectedZip && selectedBorough === boro;
              return (
                <button
                  key={boro}
                  type="button"
                  onClick={() => handleSelectBorough(boro)}
                  className={`w-full flex items-center justify-between p-2 rounded-lg text-left text-xs transition-colors ${
                    isSelected
                      ? 'bg-slate-900 text-white font-semibold'
                      : 'hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  <span>{boro === 'All' ? 'All Boroughs (NYC)' : boro}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
