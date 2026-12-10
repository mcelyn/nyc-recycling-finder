import type { StyleSpecification, LayerSpecification } from 'maplibre-gl';

const BASE_STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';

let cachedStylePromise: Promise<StyleSpecification> | null = null;

function setPaint(layer: LayerSpecification, prop: string, value: unknown) {
  if (!layer.paint) {
    layer.paint = {};
  }
  (layer.paint as Record<string, unknown>)[prop] = value;
}

function setLayout(layer: LayerSpecification, prop: string, value: unknown) {
  if (!layer.layout) {
    layer.layout = {};
  }
  (layer.layout as Record<string, unknown>)[prop] = value;
}

/**
 * Transforms OpenFreeMap's Liberty vector style into a crisp, light Apple-Maps-inspired
 * palette with sky-blue water, soft mint parks, white streets, and indigo-blue parkways.
 */
function applyCleanLightEditorialStyle(raw: StyleSpecification): StyleSpecification {
  const style: StyleSpecification = structuredClone(raw);

  style.layers = style.layers.map((layer) => {
    const id = layer.id;

    if (id === 'background') {
      setPaint(layer, 'background-color', '#f6f7f9');
    } else if (id === 'natural_earth' || id === 'building-3d') {
      setLayout(layer, 'visibility', 'none');
    } else if (id === 'landuse_residential') {
      setPaint(layer, 'fill-color', '#f3f4f7');
      setPaint(layer, 'fill-opacity', 0.8);
    } else if (id === 'water') {
      setPaint(layer, 'fill-color', '#a7d8ff');
    } else if (id === 'waterway_river' || id === 'waterway_other') {
      setPaint(layer, 'line-color', '#a7d8ff');
    } else if (
      id === 'park' ||
      id === 'landcover_grass' ||
      id === 'landcover_wood' ||
      id === 'landuse_pitch'
    ) {
      setPaint(layer, 'fill-color', '#b2e6ac');
      setPaint(layer, 'fill-opacity', 0.85);
      if (id === 'park') {
        setPaint(layer, 'fill-outline-color', '#a0da9a');
      }
    } else if (id === 'park_outline') {
      setLayout(layer, 'visibility', 'none');
    } else if (id === 'landuse_hospital') {
      setPaint(layer, 'fill-color', '#f6d6d6');
      setPaint(layer, 'fill-opacity', 0.75);
    } else if (id === 'landuse_school') {
      setPaint(layer, 'fill-color', '#f2f1eb');
    } else if (id === 'building') {
      setPaint(layer, 'fill-color', '#ebeef3');
      setPaint(layer, 'fill-outline-color', '#e1e5ed');
    } else if (
      id === 'road_motorway' ||
      id === 'bridge_motorway' ||
      id === 'road_motorway_link' ||
      id === 'bridge_motorway_link' ||
      id === 'tunnel_motorway'
    ) {
      setPaint(layer, 'line-color', '#8596d8');
    } else if (
      id === 'road_motorway_casing' ||
      id === 'bridge_motorway_casing' ||
      id === 'road_motorway_link_casing' ||
      id === 'bridge_motorway_link_casing'
    ) {
      setPaint(layer, 'line-color', '#ffffff');
    } else if (
      id === 'road_minor' ||
      id === 'road_secondary_tertiary' ||
      id === 'road_trunk_primary' ||
      id === 'road_link' ||
      id === 'road_service_track' ||
      id === 'bridge_street' ||
      id === 'bridge_secondary_tertiary' ||
      id === 'bridge_trunk_primary' ||
      id === 'bridge_link'
    ) {
      setPaint(layer, 'line-color', '#ffffff');
    } else if (id.endsWith('_casing')) {
      setPaint(layer, 'line-color', '#e2e6ef');
    } else if (
      id === 'highway-name-minor' ||
      id === 'highway-name-major' ||
      id === 'highway-name-path'
    ) {
      setPaint(layer, 'text-color', '#334155');
      setPaint(layer, 'text-halo-color', '#ffffff');
      setPaint(layer, 'text-halo-width', 1.5);
      setLayout(layer, 'text-transform', 'uppercase');
      setLayout(layer, 'text-letter-spacing', 0.04);
    } else if (id === 'label_other' || id === 'label_village' || id === 'label_town') {
      setPaint(layer, 'text-color', '#6e86ad');
      setPaint(layer, 'text-halo-color', '#ffffff');
      setPaint(layer, 'text-halo-width', 1.4);
      setLayout(layer, 'text-font', ['Noto Sans Regular']);
      setLayout(layer, 'text-transform', 'uppercase');
      setLayout(layer, 'text-letter-spacing', 0.12);
    } else if (id === 'label_city') {
      setPaint(layer, 'text-color', '#475569');
      setPaint(layer, 'text-halo-color', '#ffffff');
      setPaint(layer, 'text-halo-width', 1.5);
    } else if (id.startsWith('poi_')) {
      setPaint(layer, 'text-color', '#475569');
      setPaint(layer, 'text-halo-color', '#ffffff');
      setPaint(layer, 'text-halo-width', 1.2);
    }

    return layer;
  });

  return style;
}

export function getCleanLightMapStyle(): Promise<StyleSpecification> {
  if (!cachedStylePromise) {
    cachedStylePromise = fetch(BASE_STYLE_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to fetch map style: ${res.status}`);
        return res.json() as Promise<StyleSpecification>;
      })
      .then(applyCleanLightEditorialStyle)
      .catch((err) => {
        cachedStylePromise = null;
        throw err;
      });
  }
  return cachedStylePromise;
}
