import type { Lang, Product } from '../data/types';
import { products } from '../data/catalog';
import { categoryTrail, collections, decadeLabel, designerById, designerName, designerNames, inCategory, manufacturerById, originById, productById, productsInDecade, sellerById, usedDesigners, usedManufacturers } from './catalog';
import { ui } from './i18n';
import { absolute, asset, href, type RouteKey } from './routes';
import { breadcrumbLd, homeLd, listLd, place, productLd, type Crumb } from './seo';

export interface Meta { title: string; description: string; heading: string; crumbs: Crumb[]; ld: object[]; image?: string }

/** Pieces shown on a listing page. */
export function listingProducts(view: string, id?: string): Product[] {
  if (view === 'category') return inCategory(id!);
  if (view === 'period') return productsInDecade(Number(id));
  if (view === 'country') return products.filter((p) => p.country === id);
  if (view === 'designer') return products.filter((p) => p.designers.includes(id!));
  if (view === 'manufacturer') return products.filter((p) => p.manufacturer === id);
  return products;
}

export async function pageMeta(lang: Lang, key: RouteKey): Promise<Meta> {
  const t = ui[lang];
  const cs = lang === 'cs';
  const home: Crumb = { name: t.home, url: href(lang, 'home') };
  const catalog: Crumb = { name: t.catalog, url: href(lang, 'catalog') };
  const id = 'id' in key ? key.id : undefined;
  const self = (name: string): Crumb => ({ name, url: href(lang, key.view, id) });
  const make = (heading: string, title: string, description: string, trail: Crumb[], ld: object[] = [], image?: string): Meta => {
    const crumbs = [home, ...trail, self(heading)];
    return { heading, title, description, crumbs, ld: [breadcrumbLd(crumbs), ...ld], image };
  };
  const list = (name: string) => listLd(name, listingProducts(key.view, id), lang);

  switch (key.view) {
    case 'home':
      return { heading: t.heroTitle, title: `Retro4U | ${t.tagline}`, description: t.heroText, crumbs: [], ld: [homeLd(lang)] };
    case 'product': {
      const p = productById(key.id);
      const maker = manufacturerById(p.manufacturer).name;
      const who = designerNames(p, '');
      const image = asset(`og/${p.id}.png`);
      const title = [`${p.name[lang]}`, who, `${maker}, ${p.yearLabel[lang]}`].filter(Boolean).join(' | ');
      const description = cs
        ? `${p.name.cs}${who ? `, autor ${who}` : ''}, výrobce ${maker}, ${p.yearLabel.cs}. Rozměry, materiál, aktuální nabídky a poptávky.`
        : `${p.name.en}${who ? ` by ${who}` : ''} for ${maker}, ${p.yearLabel.en}. Dimensions, materials, current offers and requests.`;
      return make(p.name[lang], title, description, [
        catalog,
        ...categoryTrail(p.category).map((c) => ({ name: c.name[lang], url: href(lang, 'category', c.id) })),
      ], [productLd(p, lang, absolute(image), maker)], image);
    }
    case 'category': {
      const trail = categoryTrail(key.id);
      const name = trail.at(-1)!.name[lang];
      return make(name, cs ? `${name}: retro a vintage design` : `Vintage ${name.toLowerCase()} from Europe`,
        cs ? `${name} z let 1920–1989 od evropských designérů a výrobců. Rozměry, roky, nabídky prodejců a poptávky sběratelů.` : `${name} from 1920 to 1989 by European designers and makers. Dimensions, years, seller offers and collector requests.`,
        [catalog, ...trail.slice(0, -1).map((c) => ({ name: c.name[lang], url: href(lang, 'category', c.id) }))], [list(name)]);
    }
    case 'period': {
      const name = decadeLabel(Number(key.id), lang);
      return make(cs ? `Design: ${name} 20. století` : `Design of the ${name}`, cs ? `Retro design, ${name} 20. století` : `Vintage design from the ${name}`,
        cs ? `Nábytek, sklo, svítidla a další evropský design, ${name} 20. století.` : `European furniture, glass, lighting and objects from the ${name}.`, [catalog], [list(name)]);
    }
    case 'country': {
      const name = originById(key.id).name[lang];
      return make(name, cs ? `Retro design, ${name}` : `Vintage design from ${name}`, cs ? `Nábytek, sklo a předměty z let 1920–1989. Země původu: ${name}.` : `Furniture, glass and objects made in ${name} between 1920 and 1989.`, [catalog], [list(name)]);
    }
    case 'designer': {
      const d = designerById(key.id);
      const name = designerName(d.id);
      const about = d.bio?.[lang] || (cs ? `${name}, ${originById(d.country).name.cs}. Předměty v katalogu Retro4U.` : `${name}, ${originById(d.country).name.en}. Pieces in the Retro4U catalogue.`);
      return make(name, cs ? `${name}: retro nábytek a design` : `${name}: vintage pieces and designs`, about, [{ name: t.designers, url: href(lang, 'designers') }], [
        { '@context': 'https://schema.org', '@type': 'Person', name, givenName: d.first, familyName: d.last, birthDate: d.born && String(d.born), deathDate: d.died && String(d.died), description: about, url: absolute(href(lang, 'designer', d.id)) },
        list(name),
      ]);
    }
    case 'manufacturer': {
      const m = manufacturerById(key.id);
      const about = m.bio?.[lang] || (cs ? `${m.name}, ${originById(m.country).name.cs}. Předměty v katalogu Retro4U.` : `${m.name}, ${originById(m.country).name.en}. Pieces in the Retro4U catalogue.`);
      return make(m.name, cs ? `${m.name}: retro výrobky a modely` : `${m.name}: vintage models and pieces`, about, [{ name: t.manufacturers, url: href(lang, 'manufacturers') }], [
        { '@context': 'https://schema.org', '@type': 'Organization', name: m.name, description: about, url: absolute(href(lang, 'manufacturer', m.id)) },
        list(m.name),
      ]);
    }
    case 'seller': {
      const s = sellerById(key.id);
      return make(s.name, `${s.name}, ${place(s.city, s.country, lang)}`, s.about[lang], [{ name: t.sellers, url: href(lang, 'sellers') }]);
    }
    case 'catalog':
      return make(t.catalog, cs ? 'Katalog retro designu 1920–1989' : 'Catalogue of European retro design 1920–1989', t.heroText, [], [list(t.catalog)]);
    case 'designers':
      return make(t.designers, cs ? 'Designéři 20. století' : '20th-century European designers', `${t.designersText} ${usedDesigners.slice(0, 5).map((d) => designerName(d.id)).join(', ')}.`, []);
    case 'manufacturers':
      return make(t.manufacturers, cs ? 'Výrobci retro nábytku, skla a svítidel' : 'Makers of vintage furniture, glass and lighting', `${t.manufacturersText} ${usedManufacturers.slice(0, 6).map((m) => m.name).join(', ')}.`, []);
    case 'sellers':
      return make(t.sellers, cs ? 'Prodejci retro předmětů z EU' : 'Vintage design sellers in the EU', t.sellersText, []);
    case 'wanted':
      return make(t.wanted, cs ? 'Poptávky po retro předmětech' : 'Wanted vintage design', t.wantedText, []);
    case 'collections':
      return make(t.collections, cs ? 'Sbírky retro designu' : 'Collections of vintage design', t.collectionsText, []);
    case 'collector': {
      const c = collections.find((x) => x.id === key.id)!;
      return make(c.title[lang], `${c.title[lang]}, ${c.owner}`, c.about[lang], [{ name: t.collections, url: href(lang, 'collections') }], [listLd(c.title[lang], c.products.map(productById), lang)]);
    }
    case 'shared':
      return make(t.shared, t.shared, t.sharedText, [{ name: t.collections, url: href(lang, 'collections') }]);
    case 'admin':
      return make(t.admin, t.admin, t.admin, []);
    case 'collection':
      return make(t.collection, cs ? 'Virtuální police pro vaši sbírku' : 'Virtual shelves for your collection', t.collectionText, []);
    case 'wishlist':
      return make(t.wishlist, t.wishlist, t.wishPrivate, []);
    case 'account':
      return make(t.account, t.account, t.accountText, []);
  }
}
