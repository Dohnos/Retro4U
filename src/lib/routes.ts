import type { Category, Lang, Product, Seller } from '../data/types';
import { categories, decades, origins } from '../data/taxonomy';
import { designers, manufacturers } from '../data/makers';
import { products } from '../data/products';
import { sellers } from '../data/market';
import { categoryPath, inCategory, productsInDecade } from './catalog';
import { langs } from './i18n';

/** Every public URL is built here. Pages, sitemap, hreflang and links all read from it. */
const seg = {
  catalog: { en: 'catalog', cs: 'katalog' },
  category: { en: 'category', cs: 'kategorie' },
  product: { en: 'product', cs: 'predmet' },
  designers: { en: 'designers', cs: 'designeri' },
  designer: { en: 'designer', cs: 'designer' },
  manufacturers: { en: 'manufacturers', cs: 'vyrobci' },
  manufacturer: { en: 'manufacturer', cs: 'vyrobce' },
  period: { en: 'period', cs: 'obdobi' },
  country: { en: 'country', cs: 'zeme' },
  sellers: { en: 'sellers', cs: 'prodejci' },
  seller: { en: 'seller', cs: 'prodejce' },
  wanted: { en: 'wanted', cs: 'poptavky' },
  collection: { en: 'collection', cs: 'sbirka' },
  account: { en: 'account', cs: 'ucet' },
} as const;

type StaticView = 'home' | 'catalog' | 'designers' | 'manufacturers' | 'sellers' | 'wanted' | 'collection' | 'account';

export type RouteKey =
  | { view: StaticView }
  | { view: 'product' | 'designer' | 'manufacturer' | 'seller' | 'category' | 'period' | 'country'; id: string };

const base = import.meta.env.BASE_URL.replace(/\/$/, '');
const join = (lang: Lang, ...parts: string[]) => [...(lang === 'en' ? [] : [lang]), ...parts].join('/');

function productParts(p: Product, lang: Lang) {
  return [p.designers[0] ?? 'unknown-designer', p.manufacturer, p.slug[lang]];
}

function categoryParts(id: string, lang: Lang) {
  const top = categories.find((g) => g.id === id);
  if (top) return [top.slug[lang]];
  const { group, leaf } = categoryPath(id);
  return [group.slug[lang], leaf.slug[lang]];
}

/** Path without base or slashes at the ends, e.g. "cs/predmet/a/b/c". */
export function routePath(lang: Lang, key: RouteKey): string {
  switch (key.view) {
    case 'home':
      return join(lang);
    case 'product':
      return join(lang, seg.product[lang], ...productParts(products.find((p) => p.id === key.id)!, lang));
    case 'category':
      return join(lang, seg.category[lang], ...categoryParts(key.id, lang));
    case 'country':
      return join(lang, seg.country[lang], origins.find((o) => o.id === key.id)!.slug[lang]);
    case 'designer':
    case 'manufacturer':
    case 'seller':
    case 'period':
      return join(lang, seg[key.view][lang], key.view === 'period' ? (lang === 'en' ? `${key.id}s` : key.id) : key.id);
    default:
      return join(lang, seg[key.view][lang]);
  }
}

export const asset = (path: string) => `${base}/${path}`;

export function href(lang: Lang, view: RouteKey['view'], id?: string): string {
  const path = routePath(lang, { view, id } as RouteKey);
  return path ? `${base}/${path}/` : `${base}/`;
}

export const absolute = (path: string) => new URL(path, import.meta.env.SITE).href;

export interface Route {
  key: RouteKey;
  /** Personal or empty pages stay out of search engines. */
  index: boolean;
}

const leaves: Category[] = categories.flatMap((g) => [g, ...(g.children ?? [])]);

export const routes: Route[] = [
  ...(['home', 'catalog', 'designers', 'manufacturers', 'sellers', 'wanted'] as const).map((view) => ({ key: { view }, index: true })),
  { key: { view: 'collection' }, index: true },
  { key: { view: 'account' }, index: false },
  ...products.map((p) => ({ key: { view: 'product' as const, id: p.id }, index: true })),
  ...designers.map((d) => ({ key: { view: 'designer' as const, id: d.id }, index: products.some((p) => p.designers.includes(d.id)) })),
  ...manufacturers.map((m) => ({ key: { view: 'manufacturer' as const, id: m.id }, index: products.some((p) => p.manufacturer === m.id) })),
  ...sellers.map((s: Seller) => ({ key: { view: 'seller' as const, id: s.id }, index: true })),
  ...leaves.map((c) => ({ key: { view: 'category' as const, id: c.id }, index: inCategory(c).length > 0 })),
  ...decades.map((d) => ({ key: { view: 'period' as const, id: String(d) }, index: productsInDecade(d).length > 0 })),
  ...origins.map((o) => ({ key: { view: 'country' as const, id: o.id }, index: products.some((p) => p.country === o.id) })),
];

export const staticPaths = () =>
  langs.flatMap((lang) =>
    routes.map((route) => ({ params: { path: routePath(lang, route.key) || undefined }, props: { lang, route } })),
  );
