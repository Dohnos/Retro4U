import type { Category, Country } from './types';

const c = (id: string, enSlug: string, csSlug: string, en: string, cs: string): Category => ({
  id,
  slug: { en: enSlug, cs: csSlug },
  name: { en, cs },
});

/** Mirrors the category filter of vntg.com, plus ceramics and audio under Various. */
export const categories: Category[] = [
  {
    ...c('seating', 'seating', 'sezeni', 'Seating', 'Sezení'),
    children: [
      c('armchairs', 'armchairs', 'kresla', 'Armchairs', 'Křesla'),
      c('lounge-chairs', 'lounge-chairs', 'odpocinkova-kresla', 'Lounge chairs', 'Odpočinková křesla'),
      c('dining-chairs', 'dining-chairs', 'jidelni-zidle', 'Dining chairs', 'Jídelní židle'),
      c('office-chairs', 'office-chairs', 'kancelarske-zidle', 'Office chairs', 'Kancelářské židle'),
      c('rocking-chairs', 'rocking-chairs', 'houpaci-kresla', 'Rocking chairs', 'Houpací křesla'),
      c('sofas', 'sofas', 'pohovky', 'Sofas', 'Pohovky'),
      c('daybeds', 'daybeds', 'lehatka', 'Daybeds', 'Lehátka'),
      c('benches', 'benches', 'lavice', 'Benches', 'Lavice'),
      c('stools', 'stools', 'stolicky', 'Stools', 'Stoličky'),
      c('seating-groups', 'seating-groups', 'sedaci-soupravy', 'Seating groups', 'Sedací soupravy'),
    ],
  },
  {
    ...c('lighting', 'lighting', 'svitidla', 'Lighting', 'Svítidla'),
    children: [
      c('desk-lamps', 'desk-lamps', 'stolni-lampy', 'Desk lamps', 'Stolní lampy'),
      c('floor-lamps', 'floor-lamps', 'stojaci-lampy', 'Floor lamps', 'Stojací lampy'),
      c('hanging-lamps', 'hanging-lamps', 'zavesna-svitidla', 'Hanging lamps', 'Závěsná svítidla'),
      c('ceiling-lamps', 'ceiling-lamps', 'stropni-svitidla', 'Ceiling lamps', 'Stropní svítidla'),
      c('wall-lamps', 'wall-lamps', 'nastenna-svitidla', 'Wall lamps', 'Nástěnná svítidla'),
    ],
  },
  {
    ...c('tables', 'tables', 'stoly', 'Tables', 'Stoly'),
    children: [
      c('coffee-tables', 'coffee-tables', 'konferencni-stolky', 'Coffee tables', 'Konferenční stolky'),
      c('dining-tables', 'dining-tables', 'jidelni-stoly', 'Dining tables', 'Jídelní stoly'),
      c('side-tables', 'side-tables', 'odkladaci-stolky', 'Side tables', 'Odkládací stolky'),
      c('nesting-tables', 'nesting-tables', 'zasouvaci-stolky', 'Nesting tables', 'Zasouvací stolky'),
      c('serving-trolleys', 'serving-trolleys', 'servirovaci-stolky', 'Serving trolleys', 'Servírovací stolky'),
      c('writing-desks', 'writing-desks', 'psaci-stoly', 'Writing desks', 'Psací stoly'),
    ],
  },
  {
    ...c('storage', 'storage', 'ulozne-prostory', 'Storage', 'Úložné prostory'),
    children: [
      c('cabinets', 'cabinets', 'skrine', 'Cabinets', 'Skříně'),
      c('sideboards', 'sideboards', 'sideboardy', 'Sideboards', 'Sideboardy'),
      c('chests-of-drawers', 'chests-of-drawers', 'komody', 'Chests of drawers', 'Komody'),
      c('wall-units', 'wall-units', 'stenove-systemy', 'Wall units', 'Stěnové systémy'),
    ],
  },
  {
    ...c('various', 'various', 'ostatni', 'Various', 'Ostatní'),
    children: [
      c('vases', 'vases', 'vazy', 'Vases', 'Vázy'),
      c('ceramics', 'ceramics-porcelain', 'keramika-porcelan', 'Ceramics & porcelain', 'Keramika a porcelán'),
      c('audio', 'radio-audio', 'radia-audio', 'Radio & audio', 'Rádia a audio'),
      c('art', 'art', 'umeni', 'Art', 'Umění'),
      c('clocks', 'clocks', 'hodiny', 'Clocks', 'Hodiny'),
      c('mirrors', 'mirrors', 'zrcadla', 'Mirrors', 'Zrcadla'),
      c('coat-racks', 'coat-racks', 'vesaky', 'Coat racks', 'Věšáky'),
      c('magazine-holders', 'magazine-holders', 'stojany-na-casopisy', 'Magazine holders', 'Stojany na časopisy'),
      c('childrens-furniture', 'childrens-furniture', 'detsky-nabytek', 'Children’s furniture', 'Dětský nábytek'),
      c('dining-sets', 'dining-sets', 'jidelni-sety', 'Dining sets', 'Jídelní sety'),
      c('miscellaneous', 'miscellaneous', 'ruzne', 'Miscellaneous', 'Různé'),
    ],
  },
];

const k = (id: string, csSlug: string, en: string, cs: string): Country => ({
  id,
  slug: { en: id, cs: csSlug },
  name: { en, cs },
});

/** Countries of origin. EU territory plus the UK, Switzerland and Norway. */
export const origins: Country[] = [
  k('czechoslovakia', 'ceskoslovensko', 'Czechoslovakia', 'Československo'),
  k('denmark', 'dansko', 'Denmark', 'Dánsko'),
  k('germany', 'nemecko', 'Germany', 'Německo'),
  k('italy', 'italie', 'Italy', 'Itálie'),
];

/** Decades covered by the catalogue: 1920–1989. */
export const decades = [1920, 1930, 1940, 1950, 1960, 1970, 1980];

/** EU member states, for sellers and buyers. Names come from Intl.DisplayNames. */
export const euCodes = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE',
  'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
];
