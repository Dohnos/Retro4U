import type { Category, Lang, Product } from '../data/types';
import { categories, origins } from '../data/taxonomy';
import { designers, manufacturers } from '../data/makers';
import { products } from '../data/products';
import { demands, offers, sellers } from '../data/market';

const must = <T>(value: T | undefined, what: string): T => {
  if (value === undefined) throw new Error(`Catalogue data: unknown ${what}`);
  return value;
};

export const designerById = (id: string) => must(designers.find((d) => d.id === id), `designer ${id}`);
export const manufacturerById = (id: string) => must(manufacturers.find((m) => m.id === id), `manufacturer ${id}`);
export const originById = (id: string) => must(origins.find((o) => o.id === id), `origin ${id}`);
export const productById = (id: string) => must(products.find((p) => p.id === id), `product ${id}`);
export const sellerById = (id: string) => must(sellers.find((s) => s.id === id), `seller ${id}`);

/** Group and leaf for a leaf category id. */
export function categoryPath(id: string): { group: Category; leaf: Category } {
  for (const group of categories) {
    const leaf = group.children?.find((c) => c.id === id);
    if (leaf) return { group, leaf };
  }
  throw new Error(`Catalogue data: unknown category ${id}`);
}

export const inCategory = (cat: Category) => {
  const ids = cat.children ? cat.children.map((c) => c.id) : [cat.id];
  return products.filter((p) => ids.includes(p.category));
};

export const productsInDecade = (decade: number) =>
  products.filter((p) => p.yearFrom <= decade + 9 && (p.yearTo ?? p.yearFrom) >= decade);

export const designerName = (id: string) => {
  const d = designerById(id);
  return `${d.first} ${d.last}`;
};

export const designerNames = (p: Product, unknown: string) =>
  p.designers.length ? p.designers.map(designerName).join(', ') : unknown;

export const offersFor = (id: string) => offers.filter((o) => o.productId === id).sort((a, b) => a.price - b.price);
export const demandsFor = (id: string) => demands.filter((d) => d.productId === id);
export const rating = (id: string) => {
  const r = sellerById(id).reviews;
  return r.length ? r.reduce((sum, x) => sum + x.rating, 0) / r.length : 0;
};

export const decadeLabel = (decade: number, lang: Lang) => (lang === 'cs' ? `${decade % 100}. léta` : `${decade}s`);
