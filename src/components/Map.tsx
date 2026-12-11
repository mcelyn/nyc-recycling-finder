'use client';

import React, { useEffect, useRef, useState } from 'react';
import 'maplibre-gl/dist/maplibre-gl.css';
import {
  AttributionControl,
  Map as MapLibreMap,
  Marker,
  NavigationControl,
  Popup,
  setWorkerUrl,
} from 'maplibre-gl';
import { RecyclingSite } from '@/types/recycling';
import { getCleanLightMapStyle } from '@/utils/mapStyle';

interface MapProps {
  sites: RecyclingSite[];
  selectedSite: RecyclingSite | null;
  onSelectSite: (site: RecyclingSite) => void;
  hoveredSiteId: string | null;
  onHoverSite: (id: string | null) => void;
  userLocation: { lat: number; lng: number } | null;
}

const DEFAULT_CENTER: [number, number] = [-73.98, 40.7128];

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function createTeardropPinElement(
  facilityType: string,
  isSelected: boolean,
  isHovered: boolean,
  label: string
): HTMLButtonElement {
  const isDsny = facilityType === 'dsny_special_waste';
  const fill = isDsny
    ? isSelected
      ? '#FF864B'
      : '#f59e0b'
    : '#2563eb';
  const stroke = isSelected ? '#0f172a' : isDsny ? '#b45309' : '#1d4ed8';
  const size = isSelected ? 40 : isHovered ? 34 : 30;

  const button = document.createElement('button');
  button.type = 'button';
  button.ariaLabel = label;
  button.className = 'maplibregl-pin-btn';
  button.style.cssText = `
    background: transparent;
    border: 0;
    padding: 0;
    cursor: pointer;
    width: ${size}px;
    height: ${size + 6}px;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: ${isSelected ? 30 : isHovered ? 20 : 1};
  `;

  button.innerHTML = `
    <svg width="${size}" height="${size + 6}" viewBox="0 0 32 39" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="16" cy="37" rx="${isSelected ? 6.5 : 5}" ry="1.8" fill="rgba(15, 23, 42, 0.22)"/>
      <path d="M16 1C8.268 1 2 7.268 2 15c0 9.65 11.43 19.65 13.18 21.12a1.25 1.25 0 0 0 1.64 0C18.57 34.65 30 24.65 30 15 30 7.268 23.732 1 16 1Z" fill="${fill}" stroke="${stroke}" stroke-width="${isSelected ? '2.2' : '1.5'}"/>
      <circle cx="16" cy="14.5" r="4.75" fill="#ffffff"/>
    </svg>
  `;

  return button;
}

function createUserLocationElement(): HTMLDivElement {
  const el = document.createElement('div');
  el.style.cssText =
    'position:relative;width:28px;height:28px;display:flex;align-items:center;justify-content:center;';
  el.innerHTML = `
    <span style="position:absolute;inset:0;border-radius:9999px;background:rgba(15,23,42,0.14);"></span>
    <span style="position:relative;width:14px;height:14px;border-radius:9999px;background:#0f172a;border:2.5px solid #ffffff;box-shadow:0 2px 6px rgba(15,23,42,0.3);"></span>
  `;
  return el;
}

export default function RecyclingMap({
  sites,
  selectedSite,
  onSelectSite,
  hoveredSiteId,
  onHoverSite,
  userLocation,
}: MapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef<Marker[]>([]);
  const userMarkerRef = useRef<Marker | null>(null);
  const hoverPopupRef = useRef<Popup | null>(null);
  const [mapReady, setMapReady] = useState(false);

  const onSelectSiteRef = useRef(onSelectSite);
  const onHoverSiteRef = useRef(onHoverSite);

  useEffect(() => {
    onSelectSiteRef.current = onSelectSite;
    onHoverSiteRef.current = onHoverSite;
  }, [onSelectSite, onHoverSite]);

  // Initialize MapLibre GL map
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    let resizeObserver: ResizeObserver | null = null;
    let resizeTimer: ReturnType<typeof setTimeout> | null = null;

    getCleanLightMapStyle()
      .then((style) => {
        if (cancelled || !containerRef.current) return;

        setWorkerUrl('/api/map-worker');

        const map = new MapLibreMap({
          container: containerRef.current,
          style,
          center: DEFAULT_CENTER,
          zoom: 11.2,
          attributionControl: false,
        });

        map.addControl(
          new NavigationControl({ showCompass: false }),
          'bottom-right'
        );
        map.addControl(new AttributionControl({ compact: true }), 'bottom-left');

        mapRef.current = map;
        setMapReady(true);

        resizeTimer = setTimeout(() => {
          try {
            map.resize();
          } catch {
            // Ignore if unmounted
          }
        }, 120);

        if (typeof ResizeObserver !== 'undefined') {
          resizeObserver = new ResizeObserver(() => {
            try {
              map.resize();
            } catch {
              // Ignore if unmounted
            }
          });
          resizeObserver.observe(container);
        }
      })
      .catch((err) => {
        console.warn('Could not load MapLibre style:', err);
      });

    return () => {
      cancelled = true;
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeObserver?.disconnect();
      hoverPopupRef.current?.remove();
      hoverPopupRef.current = null;
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      userMarkerRef.current?.remove();
      userMarkerRef.current = null;
      mapRef.current?.remove();
      mapRef.current = null;
      setMapReady(false);
    };
  }, []);

  // Sync icon-free solid teardrop site markers
  useEffect(() => {
    const map = mapRef.current;
    if (!mapReady || !map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    sites.forEach((site) => {
      const lat = Number(site.coordinates?.lat);
      const lng = Number(site.coordinates?.lng);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

      const isSelected = selectedSite?.id === site.id;
      const isHovered = hoveredSiteId === site.id;
      const el = createTeardropPinElement(
        site.facilityType,
        isSelected,
        isHovered,
        site.name
      );

      const marker = new Marker({
        element: el,
        anchor: 'bottom',
      })
        .setLngLat([lng, lat])
        .addTo(map);

      el.addEventListener('click', (e) => {
        e.stopPropagation();
        onSelectSiteRef.current(site);
      });

      el.addEventListener('mouseenter', () => {
        onHoverSiteRef.current(site.id);
        hoverPopupRef.current?.remove();
        hoverPopupRef.current = new Popup({
          closeButton: false,
          closeOnClick: false,
          offset: 34,
          className: 'clean-map-popup',
        })
          .setLngLat([lng, lat])
          .setHTML(
            `<div class="text-xs font-semibold text-slate-900">${escapeHtml(
              site.name
            )}<span class="block text-[10px] text-slate-500 font-normal mt-0.5">${escapeHtml(
              site.borough
            )}</span></div>`
          )
          .addTo(map);
      });

      el.addEventListener('mouseleave', () => {
        onHoverSiteRef.current(null);
        hoverPopupRef.current?.remove();
        hoverPopupRef.current = null;
      });

      markersRef.current.push(marker);
    });
  }, [mapReady, sites, selectedSite, hoveredSiteId]);

  // Sync user location marker
  useEffect(() => {
    const map = mapRef.current;
    userMarkerRef.current?.remove();
    userMarkerRef.current = null;

    if (!mapReady || !map || !userLocation) return;

    const lat = Number(userLocation.lat);
    const lng = Number(userLocation.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

    userMarkerRef.current = new Marker({
      element: createUserLocationElement(),
      anchor: 'center',
    })
      .setLngLat([lng, lat])
      .addTo(map);
  }, [mapReady, userLocation]);

  // Fly to selected site
  useEffect(() => {
    const map = mapRef.current;
    if (!mapReady || !map || !selectedSite) return;

    const lat = Number(selectedSite.coordinates?.lat);
    const lng = Number(selectedSite.coordinates?.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

    map.flyTo({ center: [lng, lat], zoom: 14.2, duration: 850 });
  }, [mapReady, selectedSite]);

  // Fly to user location
  useEffect(() => {
    const map = mapRef.current;
    if (!mapReady || !map || !userLocation || selectedSite) return;

    const lat = Number(userLocation.lat);
    const lng = Number(userLocation.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

    map.flyTo({ center: [lng, lat], zoom: 13.2, duration: 850 });
  }, [mapReady, userLocation, selectedSite]);

  return (
    <div className="w-full h-full min-h-[450px] relative rounded-2xl overflow-hidden border border-slate-200 shadow-sm z-0 bg-[#f6f7f9]">
      <div
        ref={containerRef}
        className="w-full h-full"
        style={{ minHeight: '100%', height: '100%', width: '100%' }}
      />
    </div>
  );
}
