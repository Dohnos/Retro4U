# Retro4U

Webový katalog evropského retro designu 1920–1989 s nabídkami, poptávkami a virtuální sbírkou.

**Verze:** 0.3.19 · **Stav:** ukázka s testovacími daty · **Změny:** [CHANGELOG.md](CHANGELOG.md)

## Rozhodnutí

| Téma | Rozhodnutí |
|---|---|
| Katalog | Předměty spravuje jen správce webu v administraci `/admin/`. Uživatelé je nepřidávají. |
| Zobrazení | Designéři, výrobci, kategorie, země a období se na webu ukážou, až mají aspoň jeden předmět. |
| Účet | Nabízet, poptávat a psát ostatním mohou jen registrovaní. |
| Nabídky | Prodejci je přidávají k předmětům z katalogu. |
| Poptávky | Lze zadat jen u předmětu bez nabídky. Je vidět počet zájemců a lze je oslovit. |
| Kontakt | Kupující a prodejce si píšou přímo. Platby web neřeší. |
| Sdílení sbírky | Sbírka je soukromá, dokud ji majitel nezveřejní. |
| Vlaječky | Kulaté, všechny evropské země a historické státy. Zdroj circle-flags (MIT). |
| Sbírka | Kusy z katalogu i vlastní. U vlastních vyplní sběratel vše sám, katalog nic nepředvyplní. |
| Sekce sbírky | Sbírka začíná prázdná. Sekce má vlastní název, nebo je z kategorií katalogu. Podkategorie stojí na vlastních policích pod společným nadpisem hlavní kategorie. |
| Statistiky sbírky | Počet kusů, autoři, značky, roky podle desetiletí a země s vlajkami. U veřejné sbírky je vidí všichni. |
| Wishlist | Soukromý seznam přes srdíčko u předmětu. Bez účtu je v prohlížeči, po přihlášení se přidá k seznamu v účtu. Poptávka je něco jiného, tu vidí prodejci. |
| Hlavní stránka | Pořadí: úvod, police s vybranými předměty, karta s citátem, kategorie, právě v nabídce (4), výrobci (10), designéři (10), nejhledanější (4), jak to funguje, sbírka. Výrobci a designéři podle počtu předmětů v katalogu. |
| Úvodní video | Nad nadpisem hlavní stránky, 7 s, bez zvuku a textu, přehraje se jednou a jde zastavit nebo pustit znovu. Vytvořila ho AI podle vlastních fotek H-269 a U-452 a podle fotek hračky a lustru, které dodal vlastník webu. Ty dvě fotky na webu ani v repozitáři nejsou. Lustr je 3D model vložený do videa dodatečně, proto jde měnit jeho velikost i místo. Soubory jsou v `public/video/`, pro telefon menší verze. |
| Období a původ | 1920–1989, území EU a také Británie, Švýcarsko a Norsko. Prodejci jen z EU. |
| Jazyky | Angličtina (hlavní) a čeština. Později francouzština a němčina. |
| Vzhled | Galerijní, černobílý, kulaté moderní prvky. Police podle sklo-union.eu. |
| Logo | Slovo Retro a černý kruh, kterým prochází 4U jako jedna ohnutá linka podle područky křesla H-269. Linka je průhledná a nahoře vyjíždí z kruhu ven. |
| Police v úvodu | Až 10 předmětů, které správce vybere a seřadí v administraci na záložce Úvodní stránka (pole `featured`, 1–10). Bez výběru se ukážou nejnovější. |
| Právě v nabídce | Čtyři předměty s naposledy přidanou nabídkou. Když žádná nabídka není, čtyři nejnovější předměty. Datum přidání předmětu je v poli `addedAt`, administrace ho vyplní sama. |
| Filtry | Tlačítko Filtry otevře okno, na telefonu vyjede zdola. Je v katalogu, v kategoriích, obdobích, zemích a u autorů a výrobců s více předměty. V každé skupině jde vybrat jedna možnost a ostatní skupiny nabídnou jen to, co k ní existuje. Pod tlačítkem Filtry je nápověda se šipkou a po jednom příkladu autora, výrobce a země z aktuálního seznamu, po použití filtru nebo hledání zmizí. Hledání v okně prochází všechny možnosti: autory, výrobce, země i podkategorie. Počty jsou v tmavém kruhu. Výběr je v adrese a přenese se i do podkategorie. |
| Citát o lidské práci | „Navrhli lidé. Dávno před AI. Čím víc toho vytvoří AI, tím větší cenu má to, co vytvořil člověk.“ Anglicky „Designed by people. Long before AI. The more AI creates, the more human work is worth.“ Mluví o předmětech v katalogu, ne o webu: ten AI používá. Kresbu (`public/quote.webp`) vytvořila AI podle vlastní fotky H-269. Na telefonu se při scrollování postupně dokreslí na prázdný papír (`public/quote-blank.webp`), na počítači je hned celá. Obrázky na sítě jsou v `brand/social/quote-*.jpg`. |
| Sbírka a wishlist podle účtu | Každý účet má vlastní. Bez přihlášení jsou uložené jen v prohlížeči a web upozorní, že se můžou smazat. Po přihlášení se sloučí s účtem bez duplicit (`src/lib/collection.ts`) a sbírka zůstane soukromá. |
| Vlaječka EU | U věty pod nadpisem hlavní stránky. Obrázek `public/eu.webp` vytvořila AI. Prodejci jsou z EU, designéři a výrobci z celé Evropy, proto věta říká „evropští“. Nesmí působit jako záštita EU a není součástí loga. |
| Ikony kategorií | 41 ikon v `public/categories.svg` (vytvořila AI, převedené na vektory). Název symbolu je id kategorie, seznam je v `src/lib/category-icon.ts`. Správce může v administraci vybrat jinou (pole `icon`). Vlastní fotka kategorie má vždy přednost, nová kategorie bez ikony si půjčí ikonu nadřazené. |
| Ikony menu a patička | Sada linkových ikon v `public/icons.svg` a fotka křesla H-269 v `public/footer.webp`, obojí vytvořila AI, fotku podle vlastní fotky. Citát v patičce je vlastní, ne od konkrétní osoby: „Dobrý design nestárne. Jen mění majitele.“ |
| Věta značky | Kupujte, prodávejte, sbírejte evropské retro a veďte si svou sbírku. |
| Fotky | Jen vlastní nebo se svolením či volnou licencí. Barevné, s průhledným pozadím. Práva k fotkám H-269 a U-452 vlastník webu potvrdil. |
| Doména | retro4u.eu, zatím nekoupená. |
| Hosting | Test na GitHub Pages, později Cloudflare (Workers, D1) a Cloudinary na fotky. |

## Struktura

| Kde | Co |
|---|---|
| `src/data/catalog/*.json` | Tabulky katalogu: předměty, kategorie, designéři, výrobci, země. Mění je administrace. |
| `src/data/market.ts` | Ukázkoví prodejci, nabídky, poptávky a sbírky |
| `src/lib/validate.ts` | Pravidla pro data. Hlídá je administrace i sestavení webu. |
| `src/scripts/admin/` | Administrace: koncept, editor fotek, publikování |
| `src/lib/routes.ts` | Jediné místo, kde vznikají URL. Čte z něj web, sitemap i hreflang. |
| `src/lib/meta.ts`, `src/lib/seo.ts` | Titulky, popisy a strukturovaná data |
| `src/lib/i18n.ts` | Texty v obou jazycích |
| `src/views/` | Jednotlivé typy stránek |
| `src/scripts/store.ts` | Data návštěvníka. Rozhraní `DataStore`, dnes `LocalStore`. |
| `src/scripts/pieces.ts`, `src/scripts/stats.ts` | Sekce sbírky a její statistiky, společné pro vlastní i cizí sbírky |
| `src/assets/` | Fotky předmětů, designérů, výrobců a kategorií |
| `brand/` | Manuál značky, logo, bannery na sítě a texty do bio |
| `cloudflare/README.md` | Postup přesunu na Cloudflare a Cloudinary |
| `cloudflare/worker/` | Připravené API pro sbírku a wishlist přihlášeného uživatele, zatím nenasazené |
| `cloudflare/schema.sql` | Návrh databáze. Data katalogu do ní připraví `npm run db:seed`. |

## Příkazy

```
npm install
npm run dev      # vývoj na http://localhost:4321
npm run build    # kontrola typů a sestavení do dist/
npm run db:seed  # katalog jako SQL pro Cloudflare D1
npm run test:api # testy API pro sbírku a wishlist
```

Nastavení je popsané v `.env.example`.

## Administrace

- Adresa `/admin/` a `/cs/admin/`, odkaz je v patičce.
- Změny se ukládají jako koncept v prohlížeči správce. Tlačítko Publikovat z nich udělá jeden commit do `main` a GitHub web znovu sestaví.
- K publikování je potřeba přístupový klíč GitHubu jen pro tento repozitář s právem Contents: Read and write. Bez klíče si stránku může otevřít kdokoli, ale nic nezmění.
- Angličtina se překládá sama z češtiny u všech dvojjazyčných polí kromě adresy (`src/scripts/admin/translate.ts`). Stejný text, který už v katalogu je, se překládá stejně. Jinak překládá prohlížeč (Chrome a Edge na počítači), nebo služba MyMemory (zdarma, bez klíče, asi 5 000 znaků denně na jednu internetovou adresu). Po přesunu na Cloudflare ji nahradí Workers AI. Ručně napsanou angličtinu překlad nepřepíše.
- Editor fotek umí ořez, otočení, narovnání, odstranění pozadí, štětec, stín a světlo. Vše běží v prohlížeči, fotky se nikam neposílají.
- Pozadí odstraňuje model U²-Net (Apache 2.0) z projektu rembg. Stahuje ho `scripts/fetch-models.mjs` při sestavení, v gitu není.
- Kategorie jdou vnořovat do libovolné hloubky.

## Designéři a výrobci

- V databázi je 526 designérů a 540 výrobců. VNTG blokuje automatické čtení, takže z jeho stránek pochází jen jména vidět ve výsledcích vyhledávání. Zbytek je doplněný z obecných znalostí.
- Převzaté záznamy mají `verified: false`. Jméno, zemi a roky je nutné před použitím ověřit, administrace je značí „K ověření“.

## Omezení ukázky

- Nabídky, poptávky, zprávy, wishlist a sbírka zůstávají v prohlížeči toho, kdo je zadal. Zprávy se nikomu neodesílají.
- Účet je jen v prohlížeči a nemá heslo. Dokud neběží databáze, může se smazat i to, co má v účtu přihlášený uživatel. Nabídky, poptávky a zprávy sdílejí všechny účty jednoho prohlížeče. Skutečné ověření musí hlídat server.
- Veřejná sbírka se sdílí odkazem, ve kterém je celá uložená (bez fotek vlastních kusů). Mezi Sbírkami ji zatím vidí jen její majitel.
- Prodejci, ceny, hodnocení a poptávky jsou smyšlené.
- Rozměry předmětů pocházejí z inzerátů prodejců a jsou přibližné. Výrobce servisu Elka uvádějí zdroje různě (Pirkenhammer, Lesov).
- Publikování z administrace je vyzkoušené jen s napodobeným GitHubem. Editor fotek není vyzkoušený v Safari.
- VNTG blokuje automatické načítání, kategorie proto pocházejí z veřejných výsledků vyhledávání.

## Plán

- [x] **0.1** Katalog, SEO stránky, nabídky, poptávky, sbírky
- [x] **0.2** První vlastní fotky (H-269, U-452)
- [x] **0.3** Administrace s editorem fotek, účty, sdílení sbírek, vlaječky, průvodce
- [ ] Fotky zbývajících 8 předmětů, portréty designérů a loga výrobců
- [ ] **0.4** Cloudflare: katalog v D1, administrace zapisuje přímo do databáze, fotky v Cloudinary, překlad přes Workers AI
- [ ] **0.5** Skutečné účty, nabídky a poptávky, `ApiStore` místo `LocalStore`, veřejné sbírky pro všechny
- [ ] **0.6** Zprávy s upozorněním e-mailem, hodnocení prodejců, ochrana proti spamu
- [ ] **1.0** Spuštění na retro4u.eu

Podrobný postup pro 0.4 až 0.6 je v [cloudflare/README.md](cloudflare/README.md).

### Před spuštěním
- [ ] Odstranit ukázková data ze `src/data/market.ts` (web už na ně neupozorňuje)
- [ ] Ověřit použité designéry a výrobce
- [ ] Ověřit údaje o předmětech v muzejních nebo dobových zdrojích
- [ ] Doplnit podmínky, ochranu osobních údajů a údaje o provozovateli
- [ ] Nastavit `PUBLIC_INDEXABLE=true` a odeslat sitemap do Google Search Console

## Verzování

Úpravy katalogu přes administraci verzi nemění, jejich historie je v commitech.

SemVer. Oprava zvyšuje poslední číslo, nová funkce prostřední, zásadní změna první. Při každé změně:
1. zvýšit verzi v `package.json` a nahoře v tomto souboru,
2. zapsat změnu do `CHANGELOG.md`,
3. upravit Rozhodnutí a Plán, pokud se jich změna týká.
