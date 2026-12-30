# Přesun na Cloudflare a Cloudinary

Postup pro verze 0.4 až 0.6. Nic z toho zatím není hotové, kromě návrhu databáze (`schema.sql`) a importu katalogu (`npm run db:seed`). Obojí je ověřené jen v SQLite, ne v opravdové D1.

## Co připraví vlastník webu

- [ ] Účet na Cloudflare. Na počítači pak stačí `npx wrangler login`.
- [ ] Účet na Cloudinary: cloud name, API key a API secret.
- [ ] Později doménu retro4u.eu. Do té doby web poběží na adrese `*.workers.dev`.

Tajné údaje nepatří do chatu ani do gitu. Vkládají se příkazem `npx wrangler secret put NÁZEV`, pro vývoj do `.dev.vars` (přidat do `.gitignore`).

## Rozhodnout na začátku

| Otázka | Doporučení |
|---|---|
| Jak se změna katalogu dostane na web | Stránky vyrábí Worker z D1 (adaptér `@astrojs/cloudflare`) a krátce je drží v cache. Změna je vidět hned, bez přestavby webu. |
| Přihlášení správce | Cloudflare Access před `/admin/`, `/cs/admin/` a administračním API. Worker navíc ověří podpis Access tokenu. |
| Přihlášení uživatelů | Jednorázový kód do e-mailu, bez hesel. Potřebuje službu na odesílání e-mailů a ta obvykle vlastní doménu. |
| Překlad do angličtiny | Rozhodnuto: Workers AI místo MyMemory. Zdarma je 10 000 neuronů denně pro celý účet. |
| Co s GitHub Pages | Nechat běžet, dokud nová verze neprojde testy. Pak vypnout. |

## Krok 1 (0.4): katalog, administrace a fotky

1. Založit D1, přidat `main` a `d1_databases` do `wrangler.jsonc`, spustit `schema.sql` a `seed.sql`. Schéma převést na migrace.
2. Před importem stáhnout `main`, ať se vezmou i poslední úpravy katalogu.
3. `src/data/catalog.ts` dnes načítá JSON při sestavení a `src/lib/catalog.ts` a `src/lib/routes.ts` z něj počítají hned při načtení modulu. Čtení z D1 je asynchronní, takže se musí změnit na funkce volané pro každý požadavek.
4. Administrace: `src/scripts/admin/github.ts` nahradit voláním API. Koncept, formuláře a editor fotek zůstanou. API znovu ověří data přes `src/lib/validate.ts`.
5. Fotky nahrávat z administrace do Cloudinary s podpisem, který vydá Worker. API secret nesmí do prohlížeče.
6. Převést stávající fotky ze `src/assets/` do Cloudinary a v datech změnit cestu na `cloudinary:<public id>`.

Na co si dát pozor:

- `src/lib/images.ts` označuje každou fotku z Cloudinary jako `flat: true`, tedy s bílým pozadím. Průhledné fotky by se na polici prolnuly špatně. Údaj, šířku a výšku je potřeba uložit do `product_photos`, sloupce tam chybí.
- `photoUrl` v `src/scripts/admin/draft.ts` pro fotky z Cloudinary vrací prázdnou adresu.
- `src/pages/og/[id].png.ts` používá `sharp` a čte soubory z disku a fotky z Cloudinary přeskakuje. Ve Workeru `sharp` neběží, náhledy pro sdílení může skládat Cloudinary.
- `src/lib/images.ts` používá `existsSync` a `astro:assets`, ani to na serveru nepoužívat.
- Adresy stránek se nesmí změnit. `BASE_PATH` bude `/`, dnes je web pod `/Retro4U`.
- Modely na odstranění pozadí jsou schválně rozdělené pod 25 MB, což je limit jednoho souboru na Cloudflare.

### Překlad přes Workers AI

1. Do `wrangler.jsonc` přidat `"ai": { "binding": "AI" }`. Klíč není potřeba.
2. Přidat do administračního API adresu `POST /api/admin/translate`. Musí být za Cloudflare Access, jinak může příděl vyčerpat kdokoli. Omezit délku textu na 3 000 znaků.
3. Worker zavolá `env.AI.run('@cf/meta/m2m100-1.2b', { text, source_lang: 'cs', target_lang: 'en' })`. Podle dokumentace jde o překladový model za 31 050 neuronů na milion tokenů vstupu i výstupu, takže denní příděl stačí zhruba na 320 000 tokenů. Před začátkem ověřit, že je model dál v nabídce a v tarifu zdarma, a jeho parametry. Cloudflare modely průběžně ruší.
4. V `src/scripts/admin/translate.ts` nahradit funkci `online` voláním této adresy a MyMemory odstranit. Zbytek (stejný text jako v katalogu, ručně psaná angličtina, `tidy`, časové limity) zůstane.
5. Porovnat kvalitu na skutečných textech z katalogu. Když bude slabá, zkusit jazykový model z Workers AI, který je v tarifu zdarma.
6. Zůstat v tarifu Workers Free. V placeném tarifu se spotřeba nad příděl účtuje. Po vyčerpání přídělu ukázat stejnou hlášku jako dnes (`trLimit`).
7. Opravit texty `trHint` v `src/lib/i18n.ts`, které zmiňují MyMemory.

## Krok 2 (0.5): účty, nabídky, poptávky a sbírky

1. Napsat `ApiStore` podle rozhraní `DataStore` v `src/scripts/store.ts` a vyměnit export. Přihlášení bude potřebovat další krok pro kód z e-mailu.
2. Doplnit schéma: tabulky pro přihlašovací kódy a relace, sloupec `cols` u `collections`.
3. Ukázková data v `src/data/market.ts` nahradit dotazy do D1. Čte je `src/lib/catalog.ts`, `src/lib/routes.ts` a `src/views/Sellers.astro`.
4. Pravidla hlídat na serveru, ne jen v prohlížeči: nabídka, poptávka a zpráva jen s účtem, poptávka jen u předmětu bez nabídky, každý mění jen svoje.
5. Soukromou sbírku nesmí API vydat nikomu jinému než majiteli. Veřejné ukázat ve Sbírkách všem, i s fotkami vlastních kusů.
6. E-maily uživatelů nikdy neposílat na stránku ani jiným uživatelům.
7. Nabídnout převod dat, která už má návštěvník v `localStorage`.
8. Wishlist (tabulka `wishes`): bez přihlášení zůstává v prohlížeči, po přihlášení se sloučí s účtem bez duplicit, jako dnes `adoptWishes` ve `store.ts`. API ho vydá jen jeho majiteli.

## Krok 3 (0.6): zprávy

Upozornění na zprávu e-mailem, hodnocení prodejců, omezení počtu požadavků a ochrana proti spamu (Cloudflare Turnstile).

## Hotovo je, když

- český text v administraci se přeloží přes Workers AI a bez přihlášení správce adresa nepřekládá,
- změna v administraci je na webu vidět bez přestavby a bez klíče ke GitHubu,
- dva různé účty si na dvou zařízeních vymění zprávu a uvidí nabídku toho druhého,
- cizí účet nedostane soukromou sbírku, cizí wishlist ani cizí e-mail,
- wishlist je po přihlášení stejný na telefonu i na počítači,
- sedí adresy stránek, sitemap a strukturovaná data jako ve verzi 0.3.
