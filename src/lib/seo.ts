import type { Lang, Product } from '../data/types';
import { countryName, ui } from './i18n';
import { categoryTrail, designerName, offersFor, sellerById } from './catalog';
import { absolute, href } from './routes';

export interface Crumb { name: string; url: string }

export const breadcrumbLd = (items: Crumb[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: absolute(c.url) })),
});

export const listLd = (name: string, items: Product[], lang: Lang) => ({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name,
  numberOfItems: items.length,
  itemListElement: items.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: absolute(href(lang, 'product', p.id)) })),
});

const conditions = { excellent: 'UsedCondition', 'very-good': 'UsedCondition', good: 'UsedCondition', restore: 'DamagedCondition' } as const;

export function productLd(p: Product, lang: Lang, image: string, maker: string) {
  const offers = offersFor(p.id);
  const cm = (value?: number) => (value ? { '@type': 'QuantitativeValue', value, unitCode: 'CMT' } : undefined);
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${p.name[lang]}${p.designers.length ? `, ${designerName(p.designers[0])}` : ''}`,
    description: p.text[lang],
    image,
    url: absolute(href(lang, 'product', p.id)),
    category: categoryTrail(p.category).at(-1)!.name[lang],
    material: p.materials[lang],
    model: p.pattern,
    productionDate: String(p.yearFrom),
    brand: { '@type': 'Brand', name: maker },
    manufacturer: { '@type': 'Organization', name: maker },
    height: cm(p.size.h),
    width: cm(p.size.w ?? p.size.diameter),
    depth: cm(p.size.d),
    ...(offers.length && {
      offers: {
        '@type': 'AggregateOffer',
        priceCurrency: 'EUR',
        lowPrice: offers[0].price,
        highPrice: offers[offers.length - 1].price,
        offerCount: offers.length,
        offers: offers.map((o) => {
          const s = sellerById(o.sellerId);
          return {
            '@type': 'Offer', price: o.price, priceCurrency: 'EUR',
            availability: 'https://schema.org/InStock',
            itemCondition: `https://schema.org/${conditions[o.condition]}`,
            seller: { '@type': s.type === 'company' ? 'Organization' : 'Person', name: s.name },
          };
        }),
      },
    }),
  };
}

export const homeLd = (lang: Lang) => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Retro4U',
  description: ui[lang].tagline,
  inLanguage: lang,
  url: absolute(href(lang, 'home')),
});

export const place = (city: string, code: string, lang: Lang) => `${city}, ${countryName(code, lang)}`;
