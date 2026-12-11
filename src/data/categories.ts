import { WasteCategory, RecyclingItem } from '@/types/recycling';

export type DisposalTierId =
  | 'special_waste'
  | 'safety_retail'
  | 'partner_ewaste'
  | 'home_curbside';

export interface DisposalTierMeta {
  id: DisposalTierId;
  label: string;
  shortAction: string;
  prepSummary: string;
  destinationSummary: string;
  dotClass: string;
  topBorderClass: string;
  leftBorderClass: string;
  pillClass: string;
  calloutClass: string;
  summaryCardClass: string;
  summaryIconBgClass: string;
  summaryEyebrowClass: string;
  summaryHeadingClass: string;
  summaryLocationPillClass: string;
  summaryLocationIconClass: string;
}

export const DISPOSAL_TIERS: Record<DisposalTierId, DisposalTierMeta> = {
  special_waste: {
    id: 'special_waste',
    label: 'Municipal Special Waste',
    shortAction: 'Seal → DSNY / Auto Shop',
    prepSummary: 'Keep sealed in original or leakproof container',
    destinationSummary: 'DSNY Special Waste Site, SAFE Event, or NY Auto Shop',
    dotClass: 'bg-amber-500',
    topBorderClass: 'border-t-4 border-t-amber-500',
    leftBorderClass: 'border-l-4 border-l-amber-500',
    pillClass: 'bg-amber-50 text-amber-900 border-amber-200',
    calloutClass: 'bg-amber-50/70 border-amber-200 text-amber-950',
    summaryCardClass: 'bg-amber-50 border-amber-300/80 text-amber-950',
    summaryIconBgClass: 'bg-amber-600 text-white',
    summaryEyebrowClass: 'text-amber-800',
    summaryHeadingClass: 'text-amber-950',
    summaryLocationPillClass: 'bg-white/85 border-amber-200 text-amber-900',
    summaryLocationIconClass: 'text-amber-600',
  },
  safety_retail: {
    id: 'safety_retail',
    label: 'Safety-Prep Retail Take-Back',
    shortAction: 'Tape or Wrap → Store',
    prepSummary: 'Tape battery terminals or wrap fragile glass bulbs',
    destinationSummary: 'Hardware & Tech Retailers (Best Buy, Home Depot, Staples) or DSNY',
    dotClass: 'bg-rose-500',
    topBorderClass: 'border-t-4 border-t-rose-500',
    leftBorderClass: 'border-l-4 border-l-rose-500',
    pillClass: 'bg-rose-50 text-rose-900 border-rose-200',
    calloutClass: 'bg-rose-50/70 border-rose-200 text-rose-950',
    summaryCardClass: 'bg-rose-50 border-rose-300/80 text-rose-950',
    summaryIconBgClass: 'bg-rose-600 text-white',
    summaryEyebrowClass: 'text-rose-800',
    summaryHeadingClass: 'text-rose-950',
    summaryLocationPillClass: 'bg-white/85 border-rose-200 text-rose-900',
    summaryLocationIconClass: 'text-rose-600',
  },
  partner_ewaste: {
    id: 'partner_ewaste',
    label: 'Partner & Retail E-Waste',
    shortAction: 'Wipe Data → 100+ Sites',
    prepSummary: 'Back up & factory-reset devices before drop-off',
    destinationSummary: '100+ Authorized NYC Retail, Nonprofit & DSNY E-Waste Sites',
    dotClass: 'bg-blue-600',
    topBorderClass: 'border-t-4 border-t-blue-600',
    leftBorderClass: 'border-l-4 border-l-blue-600',
    pillClass: 'bg-blue-50 text-blue-900 border-blue-200',
    calloutClass: 'bg-blue-50/70 border-blue-200 text-blue-950',
    summaryCardClass: 'bg-blue-50 border-blue-300/80 text-blue-950',
    summaryIconBgClass: 'bg-blue-600 text-white',
    summaryEyebrowClass: 'text-blue-800',
    summaryHeadingClass: 'text-blue-950',
    summaryLocationPillClass: 'bg-white/85 border-blue-200 text-blue-900',
    summaryLocationIconClass: 'text-blue-600',
  },
  home_curbside: {
    id: 'home_curbside',
    label: 'Home & 311 Curbside',
    shortAction: 'Prep at Home → Bin / 311',
    prepSummary: 'Prep at home (Blue Bin, dry solid trash, or 311 Freon tag)',
    destinationSummary: 'NYC Curbside Blue Bin, Household Trash (prepped), or 311 Pickup',
    dotClass: 'bg-teal-600',
    topBorderClass: 'border-t-4 border-t-teal-600',
    leftBorderClass: 'border-l-4 border-l-teal-600',
    pillClass: 'bg-teal-50 text-teal-900 border-teal-200',
    calloutClass: 'bg-teal-50/70 border-teal-200 text-teal-950',
    summaryCardClass: 'bg-teal-50 border-teal-300/80 text-teal-950',
    summaryIconBgClass: 'bg-teal-600 text-white',
    summaryEyebrowClass: 'text-teal-800',
    summaryHeadingClass: 'text-teal-950',
    summaryLocationPillClass: 'bg-white/85 border-teal-200 text-teal-900',
    summaryLocationIconClass: 'text-teal-600',
  },
};

export const ORDERED_DISPOSAL_TIERS: DisposalTierMeta[] = [
  DISPOSAL_TIERS.special_waste,
  DISPOSAL_TIERS.safety_retail,
  DISPOSAL_TIERS.partner_ewaste,
  DISPOSAL_TIERS.home_curbside,
];

export interface WasteCategoryMeta {
  id: WasteCategory;
  title: string;
  shortLabel: string;
  tagline: string;
  image: string;
  badgeClass: string;
  safetyHighlight: string;
  disposalTier: DisposalTierId;
}

export function getItemDisposalTier(item: RecyclingItem): DisposalTierId {
  if (item.category === 'appliances' || item.curbsideAllowed || item.canPutInTrash) {
    return 'home_curbside';
  }
  if (item.category === 'batteries' || item.category === 'mercury_lighting') {
    return 'safety_retail';
  }
  if (item.category === 'electronics') {
    return 'partner_ewaste';
  }
  return 'special_waste';
}

export const WASTE_CATEGORIES: WasteCategoryMeta[] = [
  {
    id: 'hazardous',
    title: 'Hazardous Chemicals & Solvents',
    shortLabel: 'Hazardous',
    tagline:
      'Flammable, corrosive, and pressurized household products that threaten sanitation workers and groundwater.',
    image: '/images/categories/hazardous.jpg',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-200',
    disposalTier: 'special_waste',
    safetyHighlight:
      'Keep products in original labeled containers and never pour solvents down sinks or storm drains.',
  },
  {
    id: 'batteries',
    title: 'Lithium-Ion & Household Batteries',
    shortLabel: 'Batteries',
    tagline:
      'Rechargeable cells, e-bike packs, and single-use batteries that require terminal insulation before transport.',
    image: '/images/categories/batteries.jpg',
    badgeClass: 'bg-rose-100 text-rose-900 border-rose-200',
    disposalTier: 'safety_retail',
    safetyHighlight:
      'Illegal in NYC trash for lithium-ion & rechargeable cells—tape terminals individually with clear packing tape.',
  },
  {
    id: 'electronics',
    title: 'Consumer Electronics & Screens',
    shortLabel: 'Electronics',
    tagline:
      'Computers, monitors, televisions, phones, and cords banned from curbside disposal under NYS E-Waste law.',
    image: '/images/categories/electronics.jpg',
    badgeClass: 'bg-blue-100 text-blue-900 border-blue-200',
    disposalTier: 'partner_ewaste',
    safetyHighlight:
      'Back up and wipe personal data before dropping off at 100+ authorized NYC retail and nonprofit e-waste sites.',
  },
  {
    id: 'paint',
    title: 'Paints, Stains & Varnishes',
    shortLabel: 'Paint',
    tagline:
      'Different rules apply to solvent-based oil paints versus water-based latex acrylics.',
    image: '/images/categories/paint.jpg',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-200',
    disposalTier: 'special_waste',
    safetyHighlight:
      'Oil-based paints require DSNY Special Waste drop-off; water-based latex paint must be dried solid first.',
  },
  {
    id: 'automotive',
    title: 'Automotive Fluids & Car Batteries',
    shortLabel: 'Automotive',
    tagline:
      'Used motor oil, transmission fluid, antifreeze, and heavy lead-acid vehicle batteries.',
    image: '/images/categories/automotive.jpg',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-200',
    disposalTier: 'special_waste',
    safetyHighlight:
      'NY service stations and auto retailers are legally required to take back used motor oil and car batteries.',
  },
  {
    id: 'mercury_lighting',
    title: 'Fluorescent Tubes & CFL Bulbs',
    shortLabel: 'Mercury Lighting',
    tagline:
      'Spiral CFLs and linear fluorescent tubes containing regulated mercury vapor.',
    image: '/images/categories/mercury-lighting.jpg',
    badgeClass: 'bg-rose-100 text-rose-900 border-rose-200',
    disposalTier: 'safety_retail',
    safetyHighlight:
      'Wrap fragile glass bulbs in paper or original sleeves and drop off at hardware retailers or DSNY sites.',
  },
  {
    id: 'appliances',
    title: 'Appliances & Cooling Units',
    shortLabel: 'Appliances',
    tagline:
      'Small metal household appliances versus refrigerators and ACs requiring Freon recovery.',
    image: '/images/categories/appliances.jpg',
    badgeClass: 'bg-teal-100 text-teal-900 border-teal-200',
    disposalTier: 'home_curbside',
    safetyHighlight:
      'Small metal appliances go in the blue recycling bin; AC units and fridges require a free 311 DSNY CFC appointment (not accepted at retail drop-off sites).',
  },
];

export const CATEGORY_MAP: Record<WasteCategory, WasteCategoryMeta> = WASTE_CATEGORIES.reduce(
  (acc, cat) => {
    acc[cat.id] = cat;
    return acc;
  },
  {} as Record<WasteCategory, WasteCategoryMeta>
);
