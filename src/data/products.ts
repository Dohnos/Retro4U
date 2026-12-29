import type { Product } from './types';

/**
 * Test catalogue. Dimensions come from dealer listings and are approximate;
 * check them against a primary source before switching indexing on.
 */
export const products: Product[] = [
  {
    id: 'halabala-h269', slug: { en: 'armchair-h269', cs: 'kreslo-h269' }, name: { en: 'Armchair H-269', cs: 'Křeslo H-269' },
    designers: ['jindrich-halabala'], manufacturer: 'up-zavody', category: 'armchairs', country: 'czechoslovakia',
    yearFrom: 1933, yearTo: 1959, yearLabel: { en: '1933–1950s', cs: '1933 až 50. léta' }, pattern: 'H-269',
    materials: { en: 'Bent beech, sprung upholstery', cs: 'Ohýbaný buk, pružinové čalounění' }, size: { w: 71, d: 91, h: 71 },
    text: {
      en: 'The sweeping bentwood armrest runs in one line from the back to the floor and carries the whole chair. The low, deep seat made the H-269 a favourite reading chair, and most surviving pieces have been reupholstered at least once.',
      cs: 'Ohýbaná područka běží jedním tahem od opěradla až k podlaze a nese celé křeslo. Díky nízkému a hlubokému sedáku je H-269 oblíbené křeslo na čtení. Většina dochovaných kusů už prošla alespoň jedním přečalouněním.',
    },
  },
  {
    id: 'jiroutek-u452', slug: { en: 'sideboard-u452', cs: 'komoda-u452' }, name: { en: 'Sideboard U-452', cs: 'Komoda U-452' },
    designers: ['jiri-jiroutek'], manufacturer: 'interier-praha', category: 'sideboards', country: 'czechoslovakia',
    yearFrom: 1958, yearTo: 1969, yearLabel: { en: '1958–1960s', cs: '1958 až 60. léta' }, pattern: 'U-452',
    materials: { en: 'Oak veneer, lacquered sliding doors', cs: 'Dubová dýha, lakovaná posuvná dvířka' }, size: { w: 110, d: 45, h: 76 },
    text: {
      en: 'Part of the Universal series that Jiroutek designed for Interiér Praha in 1958. A plain veneered body on slanted legs is closed by two sliding doors in contrasting colours, here pink and off-white. Doors came in several colours, so check whether the paint is original.',
      cs: 'Součást řady Universal, kterou Jiroutek navrhl v roce 1958 pro Interiér Praha. Jednoduchý dýhovaný korpus na šikmých nohách uzavírá dvojice posuvných dvířek v kontrastních barvách, tady růžové a krémově bílé. Dvířka se dělala ve více barvách, zkontrolujte proto, jestli je lak původní.',
    },
  },
  {
    id: 'navratil-vertex', slug: { en: 'fibreglass-chair', cs: 'laminatova-zidle' }, name: { en: 'Fibreglass shell chair', cs: 'Laminátová skořepinová židle' },
    designers: ['miroslav-navratil'], manufacturer: 'vertex', category: 'dining-chairs', country: 'czechoslovakia',
    yearFrom: 1959, yearLabel: { en: '1959', cs: '1959' },
    materials: { en: 'Fibreglass shell, steel legs', cs: 'Sklolaminátová skořepina, ocelové nohy' }, size: { w: 43, h: 78 },
    text: {
      en: 'A one-piece fibreglass shell on a slim steel frame. In good examples you can still see the strands of glass fibre under the surface. Check the mounts under the seat for cracks.',
      cs: 'Skořepina z jednoho kusu sklolaminátu na štíhlém ocelovém rámu. U pěkných kusů jsou pod povrchem stále vidět skleněná vlákna. Zkontrolujte úchyty pod sedákem, jestli nejsou prasklé.',
    },
  },
  {
    id: 'hurka-1621', slug: { en: 'desk-lamp-1621', cs: 'stolni-lampa-1621' }, name: { en: 'Desk lamp 1621', cs: 'Stolní lampa 1621' },
    designers: ['josef-hurka'], manufacturer: 'napako', category: 'desk-lamps', country: 'czechoslovakia',
    yearFrom: 1950, yearTo: 1959, yearLabel: { en: '1950s', cs: '50. léta' }, pattern: '1621',
    materials: { en: 'Lacquered metal, brass', cs: 'Lakovaný kov, mosaz' }, size: { w: 17, d: 30, h: 28 },
    text: {
      en: 'A small lamp in the light, optimistic style of the Brussels Expo years. Original wiring should be replaced by an electrician before use.',
      cs: 'Malá lampa v lehkém a optimistickém duchu bruselského Expa. Původní elektroinstalaci je před používáním potřeba nechat vyměnit elektrikářem.',
    },
  },
  {
    id: 'jurnikl-692', slug: { en: 'vase-692', cs: 'vaza-692' }, name: { en: 'Vase No. 692', cs: 'Váza č. 692' },
    designers: ['rudolf-jurnikl'], manufacturer: 'rosice', category: 'vases', country: 'czechoslovakia',
    yearFrom: 1963, yearLabel: { en: '1963', cs: '1963' }, pattern: '692',
    materials: { en: 'Pressed glass', cs: 'Lisované sklo' }, size: { h: 24.8, diameter: 14 },
    text: {
      en: 'Heavy pressed glass with a strong relief that catches light from every side. The same mould was used for several colours, so collectors often look for a full set.',
      cs: 'Těžké lisované sklo s výrazným reliéfem, který zachytí světlo z každé strany. Stejná forma sloužila pro více barev, sběratelé proto často skládají celou sadu.',
    },
  },
  {
    id: 'vizner-13139', slug: { en: 'vase-13139', cs: 'vaza-13139' }, name: { en: 'Vase No. 13139', cs: 'Váza č. 13139' },
    designers: ['frantisek-vizner'], manufacturer: 'rudolfova-hut', category: 'vases', country: 'czechoslovakia',
    yearFrom: 1961, yearTo: 1962, yearLabel: { en: '1961–1962', cs: '1961–1962' }, pattern: '13139',
    materials: { en: 'Pressed glass', cs: 'Lisované sklo' }, size: { h: 18, diameter: 8.5 },
    text: {
      en: 'A compact cylinder with repeating optical lenses that turn a single flower stem into a pattern. A good first piece for a collection of Czech pressed glass.',
      cs: 'Kompaktní válec s opakujícími se optickými čočkami, které z jediného stonku udělají vzor. Dobrý první kus do sbírky českého lisovaného skla.',
    },
  },
  {
    id: 'jezek-elka', slug: { en: 'coffee-set-elka', cs: 'kavovy-servis-elka' }, name: { en: 'Coffee set Elka', cs: 'Kávový servis Elka' },
    designers: ['jaroslav-jezek'], manufacturer: 'pirkenhammer', category: 'ceramics', country: 'czechoslovakia',
    yearFrom: 1958, yearLabel: { en: '1958', cs: '1958' },
    materials: { en: 'Porcelain', cs: 'Porcelán' }, size: { h: 22 },
    text: {
      en: 'The set that won the Grand Prix for ceramics at Expo 58 in Brussels. Its leaning silhouette became a symbol of the Brussels style. Complete sets with undamaged lids and handles are the most sought after.',
      cs: 'Servis, který na Expo 58 v Bruselu získal Grand Prix za keramiku. Jeho nakloněná silueta se stala symbolem bruselského stylu. Nejžádanější jsou kompletní sady s nepoškozenými víčky a uchy.',
    },
  },
  {
    id: 'jacobsen-3107', slug: { en: 'chair-series-7-3107', cs: 'zidle-series-7-3107' }, name: { en: 'Series 7 chair 3107', cs: 'Židle Series 7 3107' },
    designers: ['arne-jacobsen'], manufacturer: 'fritz-hansen', category: 'dining-chairs', country: 'denmark',
    yearFrom: 1955, yearLabel: { en: '1955', cs: '1955' }, pattern: '3107',
    materials: { en: 'Moulded plywood, chromed steel', cs: 'Tvarovaná překližka, chromovaná ocel' }, size: { w: 50, d: 52, h: 78 },
    text: {
      en: 'A single piece of moulded plywood with a narrow waist on four steel legs. It is light, stackable and widely copied, so check the maker’s mark under the seat.',
      cs: 'Jeden kus tvarované překližky s úzkým pasem na čtyřech ocelových nohách. Je lehká, stohovatelná a často kopírovaná, proto zkontrolujte značku výrobce pod sedákem.',
    },
  },
  {
    id: 'bianconi-fazzoletto', slug: { en: 'vase-fazzoletto', cs: 'vaza-fazzoletto' }, name: { en: 'Fazzoletto vase', cs: 'Váza Fazzoletto' },
    designers: ['fulvio-bianconi'], manufacturer: 'venini', category: 'vases', country: 'italy',
    yearFrom: 1948, yearLabel: { en: '1948', cs: '1948' },
    materials: { en: 'Blown Murano glass', cs: 'Foukané muránské sklo' }, size: { w: 20, d: 20, h: 24 },
    text: {
      en: 'A square of glass caught mid-air like a falling handkerchief, which is what the Italian name means. Made in several sizes and techniques. Vintage pieces usually carry an etched signature on the base.',
      cs: 'Čtverec skla zachycený ve vzduchu jako padající kapesník, což je i význam italského názvu. Vyráběla se v několika velikostech a technikách. Starší kusy mívají na dně leptanou signaturu.',
    },
  },
  {
    id: 'braun-sk4', slug: { en: 'radio-phonograph-sk4', cs: 'gramoradio-sk4' }, name: { en: 'Radio-phonograph SK 4', cs: 'Gramorádio SK 4' },
    designers: ['dieter-rams', 'hans-gugelot'], manufacturer: 'braun', category: 'audio', country: 'germany',
    yearFrom: 1956, yearLabel: { en: '1956', cs: '1956' }, pattern: 'SK 4',
    materials: { en: 'Lacquered metal, elm, acrylic lid', cs: 'Lakovaný kov, jilm, akrylátové víko' }, size: { w: 58, d: 29, h: 24 },
    text: {
      en: 'White metal, wooden sides and a clear lid at a time when radios still pretended to be furniture. The public nicknamed it Snow White’s Coffin. Lids scratch easily and originals raise the price.',
      cs: 'Bílý kov, dřevěné boky a průhledné víko v době, kdy se rádia ještě tvářila jako nábytek. Lidé mu přezdívali Sněhurčina rakev. Víka se snadno škrábou a originál zvyšuje cenu.',
    },
  },
];
