# Retro4U

Webový katalog evropského retro designu 1920–1989 s nabídkami, poptávkami a virtuální sbírkou.

**Verze:** 0.2.1 · **Stav:** ukázka s testovacími daty · **Změny:** [CHANGELOG.md](CHANGELOG.md)

## Rozhodnutí

| Téma | Rozhodnutí |
|---|---|
| Katalog | Předměty spravuje jen správce webu. Uživatelé je nepřidávají. |
| Nabídky | Prodejci je přidávají k předmětům z katalogu. |
| Poptávky | Lze zadat jen u předmětu bez nabídky. Je vidět počet zájemců a lze je oslovit. |
| Kontakt | Kupující a prodejce si píšou přímo. Platby web neřeší. |
| Sbírka | Kusy z katalogu i vlastní. U vlastních vyplní sběratel vše sám, katalog nic nepředvyplní. |
| Období a původ | 1920–1989, území EU a také Británie, Švýcarsko a Norsko. Prodejci jen z EU. |
| Jazyky | Angličtina (hlavní) a čeština. Později francouzština a němčina. |
| Vzhled | Galerijní, černobílý, kulaté moderní prvky. Police podle sklo-union.eu. |
| Fotky | Jen vlastní nebo se svolením či volnou licencí. Barevné, s průhledným pozadím. Práva k fotkám H-269 a U-452 vlastník webu potvrdil. |
| Doména | retro4u.eu, zatím nekoupená. |
| Hosting | Test na GitHub Pages, později Cloudflare (Workers, D1) a Cloudinary na fotky. |

## Struktura

| Kde | Co |
|---|---|
| `src/data/` | Katalog, designéři, výrobci, kategorie, ukázkoví prodejci |
| `src/lib/routes.ts` | Jediné místo, kde vznikají URL. Čte z něj web, sitemap i hreflang. |
| `src/lib/meta.ts`, `src/lib/seo.ts` | Titulky, popisy a strukturovaná data |
| `src/lib/i18n.ts` | Texty v obou jazycích |
| `src/views/` | Jednotlivé typy stránek |
| `src/scripts/store.ts` | Data návštěvníka. Rozhraní `DataStore`, dnes `LocalStore`. |
| `src/assets/products/` | Fotky předmětů, návod je uvnitř |
| `cloudflare/schema.sql` | Návrh databáze |

## Příkazy

```
npm install
npm run dev      # vývoj na http://localhost:4321
npm run build    # kontrola typů a sestavení do dist/
```

Nastavení je popsané v `.env.example`.

## Omezení ukázky

- Nabídky, poptávky, zprávy a sbírka zůstávají v prohlížeči toho, kdo je zadal. Zprávy se nikomu neodesílají.
- Prodejci, ceny, hodnocení a poptávky jsou smyšlené.
- Rozměry předmětů pocházejí z inzerátů prodejců a jsou přibližné. Výrobce servisu Elka uvádějí zdroje různě (Pirkenhammer, Lesov).
- VNTG blokuje automatické načítání, kategorie proto pocházejí z veřejných výsledků vyhledávání.

## Plán

- [x] **0.1** Katalog, SEO stránky, nabídky, poptávky, sbírky
- [x] **0.2** První vlastní fotky (H-269, U-452)
- [ ] Fotky zbývajících 8 předmětů
- [ ] **0.3** Cloudflare: databáze D1, API, přihlášení, `ApiStore` místo `LocalStore`
- [ ] **0.4** Skutečné zprávy s upozorněním e-mailem, hodnocení prodejců, ochrana proti spamu
- [ ] **0.5** Správa katalogu, nahrávání fotek do Cloudinary
- [ ] **1.0** Spuštění na retro4u.eu

### Před spuštěním
- [ ] Odstranit ukázková data ze `src/data/market.ts` a černou lištu s upozorněním
- [ ] Ověřit údaje o předmětech v muzejních nebo dobových zdrojích
- [ ] Doplnit podmínky, ochranu osobních údajů a údaje o provozovateli
- [ ] Nastavit `PUBLIC_INDEXABLE=true` a odeslat sitemap do Google Search Console

## Verzování

SemVer. Oprava zvyšuje poslední číslo, nová funkce prostřední, zásadní změna první. Při každé změně:
1. zvýšit verzi v `package.json` a nahoře v tomto souboru,
2. zapsat změnu do `CHANGELOG.md`,
3. upravit Rozhodnutí a Plán, pokud se jich změna týká.
