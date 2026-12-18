import type { CatalogCategory, FurnitureType } from '../api/types';

/**
 * Normalises Arabic text for forgiving search: removes diacritics and tatweel,
 * unifies alef / yaa / taa marbuta forms, lower-cases Latin letters.
 */
export function normalizeArabic(s: string): string {
  return s
    .toLowerCase()
    .replace(/[ً-ٰٟـ]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Every word of the query must appear in the product name or description. */
export function matchesSearch(query: string, ...fields: string[]): boolean {
  const words = normalizeArabic(query).split(' ').filter(Boolean);
  if (words.length === 0) return true;
  const haystack = normalizeArabic(fields.join(' '));
  return words.every((w) => haystack.includes(w));
}

/** Parses the max-price input. Returns null for empty/invalid values. */
export function parseMaxPrice(s: string): number | null {
  const t = s.trim();
  if (!t) return null;
  const n = Number(t);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export function discountPercent(price: number, oldPrice: number | null): number {
  if (!oldPrice || oldPrice <= price) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}

/** Maps known category slugs to an illustration used when a product has no photo. */
const SLUG_GLYPH: Record<string, FurnitureType> = {
  sofas: 'sofa',
  armchairs: 'armchair',
  chairs: 'armchair',
  tables: 'coffee_table',
  'tv-units': 'tv_unit',
  storage: 'bookshelf',
  rugs: 'rug',
};

/** Illustration type for a product, from its category name (list) or category id (details). */
export function glyphFor(categories: CatalogCategory[], categoryName: string, categoryId?: string): string {
  const cat = categories.find((c) => (categoryId ? c.id === categoryId : c.name === categoryName));
  return (cat && SLUG_GLYPH[cat.slug]) ?? categoryName;
}

/** Arabic counted noun for products: "منتج واحد", "منتجان", "5 منتجات", "20 منتجًا". */
export function productsLabel(n: number): string {
  if (n === 0) return 'لا منتجات';
  if (n === 1) return 'منتج واحد';
  if (n === 2) return 'منتجان';
  const mod = n % 100;
  return mod >= 3 && mod <= 10 ? `${n} منتجات` : `${n} منتجًا`;
}
