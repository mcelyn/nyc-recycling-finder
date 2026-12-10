import { WasteCategory } from '@/types/recycling';

export interface WasteCategoryMeta {
  id: WasteCategory;
  title: string;
  shortLabel: string;
  tagline: string;
  image: string;
  badgeClass: string;
  safetyHighlight: string;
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
    badgeClass: 'bg-[#22c55d]/15 text-[#16a34a] border-[#22c55d]/30',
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
    badgeClass: 'bg-slate-200 text-slate-900 border-slate-300',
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
    badgeClass: 'bg-teal-100 text-teal-900 border-teal-200',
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
    badgeClass: 'bg-sky-100 text-sky-900 border-sky-200',
    safetyHighlight:
      'Small metal appliances go in the blue recycling bin; AC units and fridges need a free DSNY CFC appointment.',
  },
];

export const CATEGORY_MAP: Record<WasteCategory, WasteCategoryMeta> = WASTE_CATEGORIES.reduce(
  (acc, cat) => {
    acc[cat.id] = cat;
    return acc;
  },
  {} as Record<WasteCategory, WasteCategoryMeta>
);
