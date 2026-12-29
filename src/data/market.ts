import type { Demand, Offer, PublicCollection, Seller } from './types';

/** Fictional demo data. Remove before launch. */
export const sellers: Seller[] = [
  {
    id: 'demo-gallery-brno', name: 'Demo Gallery Brno', type: 'company', country: 'CZ', city: 'Brno', since: 2019, sold: 128,
    about: { en: 'Czechoslovak furniture from the 1930s to the 1960s, restored in our own workshop.', cs: 'Československý nábytek 30. až 60. let, renovovaný ve vlastní dílně.' },
    reviews: [
      { author: 'Klára', rating: 5, date: '2026-11-04', text: { en: 'Exactly as described and very well packed.', cs: 'Přesně podle popisu a výborně zabalené.' } },
      { author: 'Jonas', rating: 4, date: '2026-09-18', text: { en: 'Beautiful chair, delivery took a week longer.', cs: 'Krásné křeslo, doručení trvalo o týden déle.' } },
    ],
  },
  {
    id: 'demo-glas-berlin', name: 'Demo Glas Berlin', type: 'company', country: 'DE', city: 'Berlin', since: 2021, sold: 342,
    about: { en: 'Pressed and studio glass from Central Europe.', cs: 'Lisované a ateliérové sklo ze střední Evropy.' },
    reviews: [
      { author: 'Petr', rating: 5, date: '2026-12-01', text: { en: 'Not a single chip. Will buy again.', cs: 'Ani jeden oťuk. Rád nakoupím znovu.' } },
      { author: 'Sofie', rating: 5, date: '2026-10-22', text: { en: 'Quick answers and extra photos on request.', cs: 'Rychlé odpovědi a další fotky na požádání.' } },
      { author: 'Luca', rating: 4, date: '2026-08-09', text: { en: 'Good vase, small scratch on the base.', cs: 'Pěkná váza, drobný škrábanec na dně.' } },
    ],
  },
  {
    id: 'demo-nordic-aarhus', name: 'Demo Nordic Aarhus', type: 'company', country: 'DK', city: 'Aarhus', since: 2017, sold: 516,
    about: { en: 'Danish chairs with verified maker’s marks.', cs: 'Dánské židle s ověřenou značkou výrobce.' },
    reviews: [
      { author: 'Eva', rating: 5, date: '2026-11-27', text: { en: 'Four chairs, all original.', cs: 'Čtyři židle, všechny původní.' } },
    ],
  },
  {
    id: 'demo-marta-krakow', name: 'Marta (demo)', type: 'private', country: 'PL', city: 'Kraków', since: 2024, sold: 7,
    about: { en: 'Private collector making room for new pieces.', cs: 'Soukromá sběratelka, která dělá místo novým kusům.' },
    reviews: [
      { author: 'Tomáš', rating: 4, date: '2026-07-13', text: { en: 'Friendly and honest about the condition.', cs: 'Milé jednání a poctivý popis stavu.' } },
    ],
  },
];

export const offers: Offer[] = [
  { id: 'o1', productId: 'halabala-h269', sellerId: 'demo-gallery-brno', price: 890, condition: 'excellent', note: 'Restored, new grey bouclé upholstery.', createdAt: '2026-12-12' },
  { id: 'o2', productId: 'halabala-h269', sellerId: 'demo-marta-krakow', price: 420, condition: 'restore', note: 'Original fabric, frame is solid.', createdAt: '2026-12-02' },
  { id: 'o3', productId: 'jiroutek-u452', sellerId: 'demo-gallery-brno', price: 1150, condition: 'very-good', note: 'Original label inside.', createdAt: '2026-11-20' },
  { id: 'o4', productId: 'jurnikl-692', sellerId: 'demo-glas-berlin', price: 95, condition: 'excellent', note: 'Clear glass, no chips.', createdAt: '2026-12-18' },
  { id: 'o5', productId: 'vizner-13139', sellerId: 'demo-glas-berlin', price: 75, condition: 'very-good', note: 'Light wear on the base.', createdAt: '2026-12-15' },
  { id: 'o6', productId: 'vizner-13139', sellerId: 'demo-marta-krakow', price: 60, condition: 'good', note: 'Tiny bubble in the glass.', createdAt: '2026-10-30' },
  { id: 'o7', productId: 'jacobsen-3107', sellerId: 'demo-nordic-aarhus', price: 380, condition: 'very-good', note: 'Marked and dated, price per chair.', createdAt: '2026-12-08' },
];

/** Demands exist only for pieces nobody offers at the moment. */
export const demands: Demand[] = [
  { id: 'd1', productId: 'jezek-elka', name: 'Klára', country: 'CZ', maxPrice: 300, note: 'Complete set for six.', createdAt: '2026-12-20' },
  { id: 'd2', productId: 'jezek-elka', name: 'Anneke', country: 'NL', note: 'A single pot is fine too.', createdAt: '2026-12-11' },
  { id: 'd3', productId: 'jezek-elka', name: 'Pierre', country: 'FR', maxPrice: 450, note: '', createdAt: '2026-11-29' },
  { id: 'd4', productId: 'braun-sk4', name: 'Jonas', country: 'DE', maxPrice: 900, note: 'Working, with the original lid.', createdAt: '2026-12-16' },
  { id: 'd5', productId: 'braun-sk4', name: 'Ilse', country: 'BE', note: '', createdAt: '2026-12-03' },
  { id: 'd6', productId: 'navratil-vertex', name: 'Tomáš', country: 'SK', maxPrice: 200, note: 'Looking for a pair.', createdAt: '2026-12-09' },
];

export const collections: PublicCollection[] = [
  {
    id: 'pressed-glass', owner: 'Petr (demo)', country: 'CZ', style: 'white',
    title: { en: 'Pressed glass from Bohemia', cs: 'Lisované sklo z Čech' },
    about: { en: 'Started with one vase from a flea market, now it needs its own wall.', cs: 'Začalo to jednou vázou z blešáku, dnes už potřebuje vlastní stěnu.' },
    products: ['jurnikl-692', 'vizner-13139', 'jezek-elka'],
  },
  {
    id: 'reading-corner', owner: 'Sofie (demo)', country: 'DK', style: 'black',
    title: { en: 'My reading corner', cs: 'Můj čtecí kout' },
    about: { en: 'Two chairs, one lamp and something to listen to.', cs: 'Dvě sezení, jedna lampa a něco k poslechu.' },
    products: ['halabala-h269', 'hurka-1621', 'jacobsen-3107', 'braun-sk4'],
  },
  {
    id: 'colour-fifties', owner: 'Luca (demo)', country: 'IT', style: 'line',
    title: { en: 'Colour after the war', cs: 'Barvy po válce' },
    about: { en: 'Pieces that made grey flats brighter.', cs: 'Kousky, které rozsvítily šedé byty.' },
    products: ['jiroutek-u452', 'bianconi-fazzoletto', 'navratil-vertex', 'hurka-1621'],
  },
];
