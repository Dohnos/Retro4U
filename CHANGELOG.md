# Changelog

Formát podle [Keep a Changelog](https://keepachangelog.com/cs/1.1.0/), verze podle [SemVer](https://semver.org/lang/cs/).

## [0.3.6] - 2026-12-30

### Přidáno
- Postup, jak po přesunu na Cloudflare překládat přes Workers AI.

### Opraveno
- Automatický překlad už nevrací názvy psané celé velkými písmeny.

## [0.3.5] - 2026-12-29

### Přidáno
- Administrace sama překládá české texty do angličtiny u předmětů, kategorií, designérů, výrobců a zemí.

### Změněno
- Menší vlaječky na celém webu.
- Menší úvodní průvodce.

## [0.3.4] - 2026-12-29

### Změněno
- Nové logo: 4U je jedna ohnutá linka, která vyjíždí z černého kruhu. Inspirací je područka křesla H-269.
- Logo je vyměněné na webu, v ikonách, profilové fotce, bannerech, náhledech při sdílení i v manuálu značky.

## [0.3.3] - 2026-12-29

### Změněno
- Náhled předmětu při sdílení odkazu má logo, polici a kruh.

## [0.3.2] - 2026-12-29

### Přidáno
- Manuál značky, logo v SVG a PNG, bannery na Facebook, Instagram a Pinterest a texty do bio ve složce `brand/`.
- Ikony webu pro prohlížeče a telefony.

### Změněno
- Nové logo: v kruhu je celé 4U, ne jen čtyřka.
- Nová věta značky na úvodní stránce.
- Náhled odkazu při sdílení webu má logo.

## [0.3.1] - 2026-12-29

### Přidáno
- Postup přesunu na Cloudflare a Cloudinary v `cloudflare/README.md`.

### Změněno
- Pořadí v plánu: nejdřív katalog, administrace a fotky, potom účty.

## [0.3.0] - 2026-12-29

### Přidáno
- Administrace `/admin/`: předměty, kategorie (vnořování, pořadí), designéři, výrobci, země a jejich fotky. Publikuje jedním commitem.
- Editor fotek: ořez, otočení, narovnání, odstranění pozadí, štětec na okraje, dva druhy stínu, světlo a barvy.
- Databáze 526 designérů a 540 výrobců. Převzaté záznamy jsou označené k ověření.
- Medailonky designéra a výrobce na detailu předmětu.
- Registrace. Bez účtu nejde nabízet, poptávat ani psát.
- Soukromá nebo veřejná sbírka, sdílení odkazem a stránka Sbírky.
- Kulaté vlaječky evropských zemí ve filtrech, u prodejců, poptávek a profilů.
- Grafický profil s přehledem a filtrem nabídek, poptávek a zpráv.
- Úvodní průvodce při první návštěvě, znovu ho otevře odkaz v patičce.
- Kontrola dat katalogu při sestavení, schéma D1 s vazbami a import `npm run db:seed`.

### Změněno
- Katalog je v souborech JSON místo TypeScriptu, jeden soubor na tabulku.
- Prázdné kategorie, země a období se na webu neukazují a jejich stránky zanikly.

## [0.2.1] - 2026-12-29

### Opraveno
- Průhledné pozadí mezi područkou a opěradlem na fotce křesla H-269.

## [0.2.0] - 2026-12-29

### Přidáno
- Vlastní fotky křesla H-269 a komody U-452 s průhledným pozadím.

### Změněno
- Skříňka U-450 je nově komoda U-452 v kategorii Sideboardy: nový název, URL, rozměry a popis podle fotky.
- Křeslo H-269 má období 1933 až 50. léta místo 30. let.

## [0.1.0] - 2026-12-29

### Přidáno
- Katalog s 10 testovacími předměty a filtry (kategorie, designér, výrobce, období, původ, dostupnost, text).
- URL předmětů `/product/designér/výrobce/předmět/` a české `/cs/predmet/designér/výrobce/předmět/`.
- Stránky designérů, výrobců, kategorií, období, zemí a prodejců.
- Kategorie podle filtru VNTG, navíc „Keramika a porcelán“ a „Rádia a audio“.
- Nabídky, poptávky s počtem zájemců, zprávy a účet (vše v localStorage).
- Moje sbírka: sekce, police ve třech stylech, řazení, přetahování, skutečný poměr velikostí, vlastní kusy s fotkou.
- Angličtina a čeština.
- SEO: canonical, hreflang, sitemap, JSON-LD, obrázky pro sdílení. Indexace je zatím vypnutá.
- Nasazení na GitHub Pages, návrh databáze D1 a podpora Cloudinary.
