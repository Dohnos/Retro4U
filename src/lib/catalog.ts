import type { Category, Lang, Product } from '../data/types';
import { categories, countries, designers, manufacturers, products } from '../data/catalog';
import { decades } from '../data/geo';
import * as market from '../data/market';

const must = <T>(value: T | undefined, what: string): T => {
  if (value === undefined) throw new Error(`Catalogue data: unknown ${what}`);
  return value;
};
const finder = <T extends { id: string }>(rows: T[], what: string) => {
  const map = new Map(rows.map((r) => [r.id, r]));
  return (id: string) => must(map.get(id), `${what} ${id}`);
};

export const designerById = finder(designers, 'designer');
export const manufacturerById = finder(manufacturers, 'manufacturer');
export const originById = finder(countries, 'country');
export const productById = finder(products, 'product');
export const categoryById = finder(categories, 'category');
export const sellerById = finder(market.sellers, 'seller');

/* Demo offers and requests of a piece deleted in the admin are left out. */
const exists = (x: { productId: string }) => products.some((p) => p.id === x.productId);
export const offers = market.offers.filter(exists);
export const demands = market.demands.filter(exists);
export const collections = market.collections.map((c) => ({ ...c, products: c.products.filter((id) => exists({ productId: id })) }));

/** From the top-level category down to the given one. */
export function categoryTrail(id: string): Category[] {
  const c = categoryById(id);
  return c.parent ? [...categoryTrail(c.parent), c] : [c];
}

export const inCategory = (id: string) => products.filter((p) => categoryTrail(p.category).some((c) => c.id === id));

/** Subcategories that hold at least one piece. */
export const childrenOf = (id: string | null) =>
  categories.filter((c) => c.parent === id && inCategory(c.id).length > 0).sort((a, b) => a.order - b.order);

export const productsInDecade = (decade: number) =>
  products.filter((p) => p.yearFrom <= decade + 9 && (p.yearTo ?? p.yearFrom) >= decade);

/* The site shows only makers, categories, countries and decades that have a piece. */
export const usedDesigners = designers.filter((d) => products.some((p) => p.designers.includes(d.id)));
export const usedManufacturers = manufacturers.filter((m) => products.some((p) => p.manufacturer === m.id));
export const usedCategories = categories.filter((c) => inCategory(c.id).length > 0);
export const usedCountries = countries.filter((c) => products.some((p) => p.country === c.id));
export const usedDecades = decades.filter((d) => productsInDecade(d).length > 0);

/** Makers with the most pieces in the catalogue first. */
const mostPieces = <T extends { id: string }>(rows: T[], has: (p: Product, id: string) => boolean) => {
  const count = new Map(rows.map((r) => [r.id, products.filter((p) => has(p, r.id)).length]));
  return [...rows].sort((a, b) => count.get(b.id)! - count.get(a.id)!);
};
export const topDesigners = mostPieces(usedDesigners, (p, id) => p.designers.includes(id));
export const topManufacturers = mostPieces(usedManufacturers, (p, id) => p.manufacturer === id);

export const designerName = (id: string) => {
  const d = designerById(id);
  return [d.first, d.last].filter(Boolean).join(' ');
};

export const designerNames = (p: Product, unknown: string) =>
  p.designers.length ? p.designers.map(designerName).join(', ') : unknown;

export const offersFor = (id: string) => offers.filter((o) => o.productId === id).sort((a, b) => a.price - b.price);
/** Pieces for the home page. Offers added last come first. */
export const newestOffered = [...new Set([...offers].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((o) => o.productId))].map(productById);
/** Pieces without a date are older than those with one, among them the last in the file is the newest. */
export const newestProducts = [...products].reverse().sort((a, b) => (b.addedAt ?? '').localeCompare(a.addedAt ?? ''));
/** Picked in the admin, in its order. */
export const picked = products.filter((p) => p.featured).sort((a, b) => Number(a.featured) - Number(b.featured));
export const demandsFor = (id: string) => demands.filter((d) => d.productId === id);
export const rating = (id: string) => {
  const r = sellerById(id).reviews;
  return r.length ? r.reduce((sum, x) => sum + x.rating, 0) / r.length : 0;
};

export const initials = (name: string) =>
  name.replace(/^Demo /, '').split(/\s+/).map((w) => w[0]).filter((c) => /[\p{L}\d]/u.test(c)).slice(0, 2).join('').toUpperCase();

export const decadeLabel = (decade: number, lang: Lang) => (lang === 'cs' ? `${decade % 100}. léta` : `${decade}s`);
