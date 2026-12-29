import type { Lang } from '../data/types';

export const langs: Lang[] = ['en', 'cs'];

const en = {
  tagline: 'European retro design, 1920–1989',
  demo: 'Demo preview. Sellers, prices and reviews are fictional.',
  skip: 'Skip to content', menu: 'Menu', close: 'Close', previous: 'Previous', next: 'Next', search: 'Search', searchHint: 'Designer, maker, model…',
  catalog: 'Catalogue', designers: 'Designers', designer: 'Designer', manufacturers: 'Manufacturers', manufacturer: 'Manufacturer',
  sellers: 'Sellers', wanted: 'Wanted', collection: 'My collection', account: 'Account', home: 'Home',
  heroTitle: 'Every piece has a story. Find yours.',
  heroText: 'A catalogue of European design from 1920 to 1989. See who sells a piece, say you are looking for one, and arrange your own collection on virtual shelves.',
  browse: 'Browse the catalogue', openCollection: 'Arrange a collection',
  onShelf: 'On the shelf', all: 'All', allPieces: 'All pieces', categories: 'Categories', mostWanted: 'Most wanted', mostWantedText: 'Nobody offers these right now. Have one at home?',
  how: 'How it works',
  how1: 'Find a piece', how1t: 'Each model has one permanent page with its designer, maker, year and dimensions.',
  how2: 'Offer or ask', how2t: 'Sellers add offers. When there are none, collectors leave a request that sellers can answer.',
  how3: 'Agree directly', how3t: 'Buyer and seller write to each other. We take no payments and no commission.',
  yourShelf: 'Your collection, on your shelves', yourShelfText: 'Glass, ceramics, chairs, lamps. Sort pieces into sections, drag them into order and see them in true scale.',
  results: 'Found', category: 'Category', period: 'Period', origin: 'Origin', availability: 'Availability', any: 'Any', available: 'For sale now', notAvailable: 'Not for sale', reset: 'Reset filters', noResults: 'Nothing matches these filters.',
  emptyCategory: 'No pieces in this category yet.', from: 'from', noOffer: 'No offer', people: 'Requests',
  year: 'Year', pattern: 'Pattern / model no.', materials: 'Materials', dimensions: 'Dimensions', approx: 'approx.', w: 'W', d: 'D', h: 'H',
  unknownDesigner: 'Unknown designer', offers: 'Offers', offersNone: 'Nobody offers this piece at the moment.', addOffer: 'I have one to sell', addDemand: 'I am looking for this', demandCount: 'People looking for this',
  demandNone: 'Nobody has asked for it yet.', demandHasOffers: 'Requests open when there is no offer.', contactSeller: 'Contact seller', contactBuyer: 'Contact', addToCollection: 'Add to my collection', inCollection: 'Added to your collection',
  similar: 'More pieces', about: 'About this piece', illustration: 'Illustration. Photo coming soon.', condition: 'Condition', price: 'Price', maxPrice: 'Maximum price', upTo: 'up to', note: 'Note',
  excellent: 'Excellent', 'very-good': 'Very good', good: 'Good', restore: 'Needs restoration',
  company: 'Company', private: 'Private seller', since: 'Member since', sold: 'Sold', active: 'Active offers', rating: 'Rating', reviews: 'Reviews', allCountries: 'All countries',
  yourOffer: 'Your offer', yourDemand: 'Your request', remove: 'Remove', edit: 'Edit', save: 'Save', send: 'Send', cancel: 'Cancel', add: 'Add',
  yourName: 'Your name or company', sellerType: 'You sell as', country: 'Country', city: 'City', message: 'Message', messageTo: 'Message to',
  demoSaved: 'Saved in this browser only.', demoMessage: 'Demo: the message is stored in your browser and is not delivered.', sent: 'Message saved', offerAdded: 'Offer added', demandAdded: 'Request added',
  storageFull: 'The browser storage is full. Remove some photos and try again.',
  profile: 'Profile', myOffers: 'My offers', myDemands: 'My requests', messages: 'Messages', noOffersMine: 'You have no offers yet. Open a piece and choose “I have one to sell”.', noDemandsMine: 'You have no requests yet.', noMessages: 'No messages yet.',
  accountText: 'Your profile, offers, requests and messages. Everything stays in this browser for now.',
  wantedText: 'Pieces collectors are looking for. If you have one, write to them.', wantedNone: 'No open requests.',
  designersText: 'The people behind the pieces.', manufacturersText: 'Factories, workshops and glassworks.', sellersText: 'Dealers and private collectors from the EU.',
  collectionText: 'Arrange your pieces by section, put them in order and look at them the way they stand at home.',
  addPiece: 'Add piece', fromCatalog: 'From the catalogue', ownPiece: 'My own piece', ownPieceText: 'Fill in the details yourself. Only you can see the piece.', arrange: 'Arrange', done: 'Done', sortBy: 'Sort once by', height: 'Height',
  shelfStyle: 'Shelf', white: 'White', black: 'Black', line: 'Line', perShelf: 'Per shelf', trueScale: 'True scale', newSection: 'New section', sectionName: 'Section name', renameSection: 'Rename section', deleteSection: 'Delete section', deleteSectionAsk: 'Delete this section and its pieces?',
  emptyShelf: 'This shelf is empty.', sample: 'Fill with a sample', title: 'Name of the piece', heightCm: 'Height (cm)', photo: 'Photo', photoHint: 'A photo on a white or transparent background looks best.', section: 'Section', moveLeft: 'Move left', moveRight: 'Move right', openPage: 'Open in catalogue', arrangeHint: 'Drag pieces to reorder them, or use the arrows.',
  secGlass: 'Glass', secCeramics: 'Ceramics', secSeating: 'Seating', secLighting: 'Lighting', secStorage: 'Tables & storage', secOther: 'Art & other',
  notFound: 'This page is not on the shelf', notFoundText: 'It may have moved. Try the catalogue.',
  footer: 'We do not handle payments. Buyer and seller agree directly.', language: 'Česky',
};

const cs: typeof en = {
  tagline: 'Evropský retro design 1920–1989',
  demo: 'Ukázková verze. Prodejci, ceny a hodnocení jsou smyšlené.',
  skip: 'Přejít na obsah', menu: 'Menu', close: 'Zavřít', previous: 'Předchozí', next: 'Další', search: 'Hledat', searchHint: 'Designér, výrobce, model…',
  catalog: 'Katalog', designers: 'Designéři', designer: 'Designér', manufacturers: 'Výrobci', manufacturer: 'Výrobce',
  sellers: 'Prodejci', wanted: 'Poptávky', collection: 'Moje sbírka', account: 'Účet', home: 'Domů',
  heroTitle: 'Každý kus má příběh. Najděte ten svůj.',
  heroText: 'Katalog evropského designu z let 1920 až 1989. Zjistěte, kdo předmět prodává, dejte vědět, co hledáte, a uspořádejte si vlastní sbírku na virtuálních policích.',
  browse: 'Prohlédnout katalog', openCollection: 'Uspořádat sbírku',
  onShelf: 'Na polici', all: 'Vše', allPieces: 'Všechny předměty', categories: 'Kategorie', mostWanted: 'Nejhledanější', mostWantedText: 'Tyto kusy teď nikdo nenabízí. Nemáte je doma?',
  how: 'Jak to funguje',
  how1: 'Najděte předmět', how1t: 'Každý model má jednu trvalou stránku s autorem, výrobcem, rokem a rozměry.',
  how2: 'Nabídněte, nebo poptejte', how2t: 'Prodejci přidávají nabídky. Když žádná není, sběratelé zadají poptávku a prodejci je mohou oslovit.',
  how3: 'Domluvte se přímo', how3t: 'Kupující a prodejce si píšou spolu. Neřešíme platby a nebereme provizi.',
  yourShelf: 'Vaše sbírka na vašich policích', yourShelfText: 'Sklo, keramika, křesla, lampy. Rozdělte kusy do sekcí, přetáhněte je do pořadí a prohlédněte si je ve skutečném poměru velikostí.',
  results: 'Nalezeno', category: 'Kategorie', period: 'Období', origin: 'Původ', availability: 'Dostupnost', any: 'Vše', available: 'Právě v prodeji', notAvailable: 'Bez nabídky', reset: 'Zrušit filtry', noResults: 'Těmto filtrům nic neodpovídá.',
  emptyCategory: 'V této kategorii zatím nic není.', from: 'od', noOffer: 'Bez nabídky', people: 'Poptávky',
  year: 'Rok', pattern: 'Číslo vzoru / modelu', materials: 'Materiál', dimensions: 'Rozměry', approx: 'cca', w: 'Š', d: 'H', h: 'V',
  unknownDesigner: 'Neznámý autor', offers: 'Nabídky', offersNone: 'Tento předmět teď nikdo nenabízí.', addOffer: 'Mám ho na prodej', addDemand: 'Tento předmět hledám', demandCount: 'Kolik lidí ho hledá',
  demandNone: 'Zatím ho nikdo nepoptává.', demandHasOffers: 'Poptávku lze zadat, když není žádná nabídka.', contactSeller: 'Napsat prodejci', contactBuyer: 'Napsat', addToCollection: 'Přidat do sbírky', inCollection: 'Přidáno do sbírky',
  similar: 'Další předměty', about: 'O předmětu', illustration: 'Ilustrace. Fotku připravujeme.', condition: 'Stav', price: 'Cena', maxPrice: 'Nejvyšší cena', upTo: 'do', note: 'Poznámka',
  excellent: 'Výborný', 'very-good': 'Velmi dobrý', good: 'Dobrý', restore: 'K renovaci',
  company: 'Firma', private: 'Soukromý prodejce', since: 'Na webu od', sold: 'Prodáno', active: 'Aktivní nabídky', rating: 'Hodnocení', reviews: 'Recenze', allCountries: 'Všechny země',
  yourOffer: 'Vaše nabídka', yourDemand: 'Vaše poptávka', remove: 'Odebrat', edit: 'Upravit', save: 'Uložit', send: 'Odeslat', cancel: 'Zrušit', add: 'Přidat',
  yourName: 'Vaše jméno nebo firma', sellerType: 'Prodáváte jako', country: 'Země', city: 'Město', message: 'Zpráva', messageTo: 'Zpráva pro',
  demoSaved: 'Uloženo jen v tomto prohlížeči.', demoMessage: 'Ukázka: zpráva se uloží ve vašem prohlížeči a nikomu se neodešle.', sent: 'Zpráva uložena', offerAdded: 'Nabídka přidána', demandAdded: 'Poptávka přidána',
  storageFull: 'Úložiště prohlížeče je plné. Odeberte některé fotky a zkuste to znovu.',
  profile: 'Profil', myOffers: 'Moje nabídky', myDemands: 'Moje poptávky', messages: 'Zprávy', noOffersMine: 'Zatím nemáte žádnou nabídku. Otevřete předmět a zvolte „Mám ho na prodej“.', noDemandsMine: 'Zatím nemáte žádnou poptávku.', noMessages: 'Zatím žádné zprávy.',
  accountText: 'Váš profil, nabídky, poptávky a zprávy. Vše zatím zůstává jen v tomto prohlížeči.',
  wantedText: 'Předměty, které sběratelé hledají. Máte některý? Napište jim.', wantedNone: 'Žádné otevřené poptávky.',
  designersText: 'Lidé, kteří za předměty stojí.', manufacturersText: 'Továrny, dílny a sklárny.', sellersText: 'Obchodníci a soukromí sběratelé z EU.',
  collectionText: 'Rozdělte předměty do sekcí, srovnejte je a prohlížejte si je tak, jak stojí doma.',
  addPiece: 'Přidat kus', fromCatalog: 'Z katalogu', ownPiece: 'Vlastní kus', ownPieceText: 'Údaje vyplňte sami. Kus uvidíte jen vy.', arrange: 'Uspořádat', done: 'Hotovo', sortBy: 'Jednou seřadit podle', height: 'Výška',
  shelfStyle: 'Police', white: 'Bílá', black: 'Černá', line: 'Linka', perShelf: 'Na polici', trueScale: 'Skutečný poměr', newSection: 'Nová sekce', sectionName: 'Název sekce', renameSection: 'Přejmenovat sekci', deleteSection: 'Smazat sekci', deleteSectionAsk: 'Smazat tuto sekci i s předměty?',
  emptyShelf: 'Tato police je prázdná.', sample: 'Naplnit ukázkou', title: 'Název předmětu', heightCm: 'Výška (cm)', photo: 'Fotka', photoHint: 'Nejlépe vypadá fotka na bílém nebo průhledném pozadí.', section: 'Sekce', moveLeft: 'Posunout doleva', moveRight: 'Posunout doprava', openPage: 'Otevřít v katalogu', arrangeHint: 'Pořadí změníte přetažením nebo šipkami.',
  secGlass: 'Sklo', secCeramics: 'Keramika', secSeating: 'Sezení', secLighting: 'Svítidla', secStorage: 'Stoly a skříně', secOther: 'Umění a ostatní',
  notFound: 'Tahle stránka na polici není', notFoundText: 'Možná se přesunula. Zkuste katalog.',
  footer: 'Platby neřešíme. Kupující a prodejce se domlouvají přímo.', language: 'English',
};

export const ui = { en, cs };
export type Dict = typeof en;

export const money = (n: number, lang: Lang) =>
  new Intl.NumberFormat(lang, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n);

export const countryName = (code: string, lang: Lang) =>
  new Intl.DisplayNames([lang], { type: 'region' }).of(code) ?? code;

export const formatDate = (iso: string, lang: Lang) =>
  new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso));
