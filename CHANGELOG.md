# Changelog

Formát podle [Keep a Changelog](https://keepachangelog.com/cs/1.1.0/), verze podle [SemVer](https://semver.org/lang/cs/).

## [0.3.19] - 2026-12-30

### Přidáno
- Upozornění na stránkách Moje sbírka a Wishlist: bez přihlášení se uložený obsah může smazat. Stejné upozornění je i po přidání předmětu.
- Příprava pro Cloudflare: Worker, který ukládá sbírku a wishlist přihlášeného uživatele do databáze (`cloudflare/worker/`), a jeho testy (`npm run test:api`). Zatím není nasazený.

### Změněno
- Sbírka a wishlist patří ke konkrétnímu účtu. Po přihlášení nebo registraci se do něj přesune to, co si návštěvník uložil předtím. Po odhlášení nejsou vidět.
- V jednom prohlížeči může být více účtů, registrace s jiným e-mailem už nepřepíše ten předchozí.
- Databáze: relace přihlášení, počet předmětů na polici, ochrana proti přepsání z druhého zařízení a ID sekcí a předmětů jedinečná jen v rámci jedné sbírky.

## [0.3.18] - 2026-12-30

### Přidáno
- Nápověda pod filtry: kreslená šipka k tlačítku Filtry a rychlé příklady designéra, výrobce a země. Klepnutím se příklad rovnou použije.

## [0.3.17] - 2026-12-30

### Přidáno
- Karta s citátem a velkou kresbou křesla H-269 na úvodní stránce. Na telefonu se kresba při scrollování postupně dokreslí.
- Hledání v okně filtrů: autoři, výrobci, země, období i podkategorie, výsledky se mění při psaní.

### Odstraněno
- Černá lišta s upozorněním na ukázkovou verzi.
- Malá kresba vedle úvodního textu, nahradila ji karta.

## [0.3.16] - 2026-12-30

### Přidáno
- V úvodu citát „Navrhli lidé. Dávno před AI.“ s malou kresbou křesla H-269. Obrázky s citátem na Instagram, Facebook a Pinterest jsou v `brand/social/`.
- Filtry i v kategoriích, podkategoriích, obdobích, zemích a u autorů a výrobců s více předměty. Otevřou se v okně a nabídnou jen možnosti, které k výběru existují.
- V administraci záložka Úvodní stránka: výběr a pořadí až 10 předmětů na polici v úvodu.

### Změněno
- Kratší text v úvodu a logo v horní liště bez symbolu EU.
- Právě v nabídce řadí podle naposledy přidané nabídky. Bez nabídek ukáže nejnovější předměty.
- Počty u kategorií a filtrů jsou v tmavém kruhu.

### Opraveno
- Lupa v horní liště po otevření katalogu rovnou zaměří vyhledávací pole.

## [0.3.15] - 2026-12-30

### Přidáno
- Ve správě kategorie jde nad fotkou vybrat nebo změnit ikonu a vrátit se k výchozí.

## [0.3.14] - 2026-12-30

### Přidáno
- Všech 41 kategorií a podkategorií má svou ikonu: na úvodní stránce, ve filtrech katalogu, u prodejců i v administraci.

### Změněno
- Na úvodní stránce mají kategorie ikonu místo fotky prvního předmětu. Ikonu nahradí jen fotka nahraná ke kategorii v administraci.

## [0.3.13] - 2026-12-30

### Přidáno
- Na telefonu vede v patičce od citátu ke křeslu tenká kreslená šipka.

## [0.3.12] - 2026-12-30

### Změněno
- Patička na telefonu začíná citátem, fotka křesla je až pod ním, je menší a bez paprsku světla.

## [0.3.11] - 2026-12-30

### Přidáno
- Ikony v menu a v patičce.
- Citát a fotka křesla H-269 v patičce.

### Změněno
- Horní lišta má zakulacené spodní rohy jako patička.
- Odkazy v patičce jsou rozdělené do tří skupin, logo je dole.

## [0.3.10] - 2026-12-30

### Přidáno
- Vlaječka EU vedle loga v horní liště.
- Krátká věta s vlaječkou pod nadpisem hlavní stránky: evropští prodejci, designéři a výrobci na jednom místě.

## [0.3.9] - 2026-12-30

### Přidáno
- Tlačítko u úvodního videa, které ho zastaví a po skončení pustí znovu.

### Změněno
- Nové úvodní video: na komodě stojí hračka kočky, mezi křeslem a komodou visí lustr a žena si na závěr sedne do křesla.

## [0.3.8] - 2026-12-30

### Přidáno
- Krátké úvodní video na hlavní stránce, nad nadpisem. Přehraje se jednou, u nového návštěvníka až po zavření průvodce. Telefon stahuje menší verzi. Kdo má v zařízení vypnuté animace, vidí jen obrázek.

## [0.3.7] - 2026-12-30

### Přidáno
- Wishlist: srdíčko u každého předmětu, vlastní stránka, počet v hlavičce a přehled v účtu. Po přihlášení se seznam z prohlížeče přidá k seznamu v účtu.
- Statistiky sbírky: počet kusů, autoři, značky, roky podle desetiletí a země s vlajkami.
- Sekce sbírky lze vybrat z kategorií a podkategorií katalogu, měnit jejich pořadí a přetahovat mezi nimi předměty.
- Výrobci na hlavní stránce.
- Země původu u vlastních kusů.

### Změněno
- Sbírka začíná prázdná, bez předem připravených sekcí. Uložené sbírky zůstaly, zmizely jen prázdné výchozí sekce.
- Všechny sekce sbírky jsou na jedné stránce pod sebou, i u sdílených a veřejných sbírek.
- Hlavní stránka: nové pořadí, „Na polici“ se jmenuje „Právě v nabídce“, výrobci a designéři jsou seřazení podle počtu předmětů (nejvýš 10), nejhledanější jsou nejvýš 4.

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
