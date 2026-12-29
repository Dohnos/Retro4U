import type { Designer, Manufacturer } from './types';

export const designers: Designer[] = [
  {
    id: 'jindrich-halabala', first: 'Jindřich', last: 'Halabala', born: 1903, died: 1978, country: 'czechoslovakia',
    bio: {
      en: 'Chief designer of UP Závody in Brno. He brought functionalism into ordinary homes with furniture made in series, and his armchairs remain the best known Czech seating of the 20th century.',
      cs: 'Hlavní návrhář brněnských UP závodů. Sériově vyráběným nábytkem dostal funkcionalismus do běžných domácností a jeho křesla patří k nejznámějšímu českému sezení 20. století.',
    },
  },
  {
    id: 'jiri-jiroutek', first: 'Jiří', last: 'Jiroutek', country: 'czechoslovakia',
    bio: {
      en: 'Czech furniture designer behind the modular U series for Interiér Praha, recognised by its coloured drawer fronts.',
      cs: 'Český návrhář nábytku a autor modulární řady U pro Interiér Praha, kterou poznáte podle barevných čel zásuvek.',
    },
  },
  {
    id: 'miroslav-navratil', first: 'Miroslav', last: 'Navrátil', born: 1913, died: 1999, country: 'czechoslovakia',
    bio: {
      en: 'Architect and designer from Brno who explored fibreglass shells for everyday seating.',
      cs: 'Brněnský architekt a návrhář, který pro běžné sezení využíval sklolaminátové skořepiny.',
    },
  },
  {
    id: 'josef-hurka', first: 'Josef', last: 'Hůrka', country: 'czechoslovakia',
    bio: {
      en: 'Lighting designer for Napako. His lamps were shown in the Czechoslovak pavilion at Expo 58 in Brussels.',
      cs: 'Návrhář svítidel pro Napako. Jeho lampy byly k vidění v československém pavilonu na Expo 58 v Bruselu.',
    },
  },
  {
    id: 'rudolf-jurnikl', first: 'Rudolf', last: 'Jurnikl', country: 'czechoslovakia',
    bio: {
      en: 'Designer of pressed glass for the glassworks later joined under Sklo Union.',
      cs: 'Návrhář lisovaného skla pro sklárny, které později spojil podnik Sklo Union.',
    },
  },
  {
    id: 'frantisek-vizner', first: 'František', last: 'Vízner', born: 1936, died: 2011, country: 'czechoslovakia',
    bio: {
      en: 'One of the most respected Czech glass artists. Before his studio work he designed pressed glass for industrial production.',
      cs: 'Jeden z nejuznávanějších českých sklářských výtvarníků. Před ateliérovou tvorbou navrhoval lisované sklo pro průmyslovou výrobu.',
    },
  },
  {
    id: 'jaroslav-jezek', first: 'Jaroslav', last: 'Ježek', born: 1923, died: 2002, country: 'czechoslovakia',
    bio: {
      en: 'Porcelain designer whose Elka set won the Grand Prix for ceramics at Expo 58 in Brussels.',
      cs: 'Návrhář porcelánu, jehož servis Elka získal Grand Prix za keramiku na Expo 58 v Bruselu.',
    },
  },
  {
    id: 'arne-jacobsen', first: 'Arne', last: 'Jacobsen', born: 1902, died: 1971, country: 'denmark',
    bio: {
      en: 'Danish architect who designed whole buildings down to the door handle. His moulded plywood chairs are still in production.',
      cs: 'Dánský architekt, který navrhoval celé budovy včetně klik. Jeho židle z tvarované překližky se vyrábějí dodnes.',
    },
  },
  {
    id: 'fulvio-bianconi', first: 'Fulvio', last: 'Bianconi', born: 1915, died: 1996, country: 'italy',
    bio: {
      en: 'Italian graphic artist and glass designer who gave Venini some of its most playful post-war pieces.',
      cs: 'Italský grafik a návrhář skla, autor nejhravějších poválečných kusů sklárny Venini.',
    },
  },
  {
    id: 'dieter-rams', first: 'Dieter', last: 'Rams', born: 1932, country: 'germany',
    bio: {
      en: 'Long-time head of design at Braun and author of the ten principles of good design.',
      cs: 'Dlouholetý šéf designu značky Braun a autor deseti zásad dobrého designu.',
    },
  },
  {
    id: 'hans-gugelot', first: 'Hans', last: 'Gugelot', born: 1920, died: 1965, country: 'germany',
    bio: {
      en: 'Architect and teacher at the Ulm School of Design who shaped the early look of Braun audio.',
      cs: 'Architekt a pedagog školy designu v Ulmu, který určil ranou podobu audiotechniky Braun.',
    },
  },
];

export const manufacturers: Manufacturer[] = [
  {
    id: 'up-zavody', name: 'UP Závody', city: 'Brno', country: 'czechoslovakia',
    bio: { en: 'Furniture maker from Brno and a pioneer of affordable modern interiors.', cs: 'Brněnský výrobce nábytku a průkopník dostupného moderního bydlení.' },
  },
  {
    id: 'interier-praha', name: 'Interiér Praha', city: 'Praha', country: 'czechoslovakia',
    bio: { en: 'State company that produced the U series of cabinets and sideboards.', cs: 'Národní podnik, který vyráběl skříňky a komody řady U.' },
  },
  {
    id: 'vertex', name: 'Vertex', city: 'Litomyšl', country: 'czechoslovakia',
    bio: { en: 'Glass fibre producer from Litomyšl that also made laminate shell chairs.', cs: 'Litomyšlský výrobce skleněných vláken, který dělal i skořepinové laminátové židle.' },
  },
  {
    id: 'napako', name: 'Napako', country: 'czechoslovakia',
    bio: { en: 'Czechoslovak maker of metal household goods and lamps.', cs: 'Československý výrobce kovového zboží pro domácnost a svítidel.' },
  },
  {
    id: 'rosice', name: 'Rosice', city: 'Rosice', country: 'czechoslovakia',
    bio: { en: 'Pressed glass works, later part of Sklo Union.', cs: 'Sklárna na lisované sklo, později součást podniku Sklo Union.' },
  },
  {
    id: 'rudolfova-hut', name: 'Rudolfova huť', city: 'Dubí', country: 'czechoslovakia',
    bio: { en: 'Glassworks in Dubí known for bold pressed glass vases of the 1960s, later part of Sklo Union.', cs: 'Sklárna v Dubí známá výraznými lisovanými vázami 60. let, později součást podniku Sklo Union.' },
  },
  {
    id: 'pirkenhammer', name: 'Pirkenhammer', city: 'Březová', country: 'czechoslovakia',
    bio: { en: 'Porcelain factory in Březová near Karlovy Vary.', cs: 'Porcelánka v Březové u Karlových Varů.' },
  },
  {
    id: 'fritz-hansen', name: 'Fritz Hansen', country: 'denmark',
    bio: { en: 'Danish furniture maker and long-time partner of Arne Jacobsen.', cs: 'Dánský výrobce nábytku a dlouholetý partner Arneho Jacobsena.' },
  },
  {
    id: 'venini', name: 'Venini', city: 'Murano', country: 'italy',
    bio: { en: 'Murano glassworks that invited artists and architects to design modern glass.', cs: 'Muránská sklárna, která k návrhům moderního skla zvala výtvarníky a architekty.' },
  },
  {
    id: 'braun', name: 'Braun', country: 'germany',
    bio: { en: 'German electronics brand that set the standard for reduced product design.', cs: 'Německá značka elektroniky, která určila směr střídmému produktovému designu.' },
  },
];
