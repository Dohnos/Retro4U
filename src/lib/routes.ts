import type { Lang, Product } from '../data/types';
import { products } from '../data/catalog';
import { sellers } from '../data/market';
import { categoryTrail, collections, originById, productById, usedCategories, usedCountries, usedDecades, usedDesigners, usedManufacturers } from './catalog';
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
  wishlist: { en: 'wishlist', cs: 'wishlist' },
  collections: { en: 'collections', cs: 'sbirky' },
  shared: { en: 'shared-collection', cs: 'sdilena-sbirka' },
  account: { en: 'account', cs: 'ucet' },
  admin: { en: 'admin', cs: 'admin' },
} as const;

type StaticView = 'home' | 'catalog' | 'designers' | 'manufacturers' | 'sellers' | 'wanted' | 'collections' | 'collection' | 'shared' | 'wishlist' | 'account' | 'admin';

export type RouteKey =
  | { view: StaticView }
  | { view: 'product' | 'designer' | 'manufacturer' | 'seller' | 'category' | 'period' | 'country' | 'collector'; id: string };

const base = import.meta.env.BASE_URL.replace(/\/$/, '');
const join = (lang: Lang, ...parts: string[]) => [...(lang === 'en' ? [] : [lang]), ...parts].join('/');

function productParts(p: Product, lang: Lang) {
  return [p.designers[0] ?? 'unknown-designer', p.manufacturer, p.slug[lang]];
}

/** Path without base or slashes at the ends, e.g. "cs/predmet/a/b/c". */
export function routePath(lang: Lang, key: RouteKey): string {
  switch (key.view) {
    case 'home':
      return join(lang);
    case 'product':
      return join(lang, seg.product[lang], ...productParts(productById(key.id), lang));
    case 'category':
      return join(lang, seg.category[lang], ...categoryTrail(key.id).map((c) => c.slug[lang]));
    case 'country':
      return join(lang, seg.country[lang], originById(key.id).slug[lang]);
    case 'collector':
      return join(lang, seg.collections[lang], key.id);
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

export const routes: Route[] = [
  ...(['home', 'catalog', 'designers', 'manufacturers', 'sellers', 'wanted', 'collections', 'collection'] as const).map((view) => ({ key: { view }, index: true })),
  ...(['shared', 'wishlist', 'account', 'admin'] as const).map((view) => ({ key: { view }, index: false })),
  ...products.map((p) => ({ key: { view: 'product' as const, id: p.id }, index: true })),
  ...usedDesigners.map((d) => ({ key: { view: 'designer' as const, id: d.id }, index: true })),
  ...usedManufacturers.map((m) => ({ key: { view: 'manufacturer' as const, id: m.id }, index: true })),
  ...sellers.map((s) => ({ key: { view: 'seller' as const, id: s.id }, index: true })),
  ...collections.map((c) => ({ key: { view: 'collector' as const, id: c.id }, index: true })),
  ...usedCategories.map((c) => ({ key: { view: 'category' as const, id: c.id }, index: true })),
  ...usedDecades.map((d) => ({ key: { view: 'period' as const, id: String(d) }, index: true })),
  ...usedCountries.map((c) => ({ key: { view: 'country' as const, id: c.id }, index: true })),
];

export const staticPaths = () =>
  langs.flatMap((lang) =>
    routes.map((route) => ({ params: { path: routePath(lang, route.key) || undefined }, props: { lang, route } })),
  );
