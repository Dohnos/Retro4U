# Značka Retro4U

Pravidla jsou v [Retro4U-manual-znacky.pdf](Retro4U-manual-znacky.pdf).

**Věta značky:** Kupujte, prodávejte, sbírejte evropské retro a veďte si svou sbírku.
**Anglicky:** Buy, sell and collect European retro, and keep track of your collection.

## Co kam nahrát

| Kam | Soubor |
|---|---|
| Profilová fotka všude | `social/profile.png` |
| Facebook, úvodní fotka | `social/facebook-cover-cs.png` nebo `-en.png` |
| Pinterest, obálka profilu | `social/pinterest-cover-cs.png` nebo `-en.png` |
| Instagram, tři příspěvky vedle sebe | `social/instagram-3.png`, pak `-2.png`, nakonec `-1.png` |
| Příspěvek s citátem, Instagram a Facebook | `social/quote-instagram-cs.jpg` nebo `-en.jpg` |
| Příspěvek s citátem, Pinterest | `social/quote-pinterest-cs.jpg` nebo `-en.jpg` |
| Web, tisk, faktury | `logo/` (SVG, PNG s průhledným pozadím) |

## Bio

**Facebook:** Kupujte, prodávejte, sbírejte evropské retro a veďte si svou sbírku.

**Instagram:** Kupujte, prodávejte, sbírejte evropské retro a veďte si svou sbírku. Design 1920–1989 s autory a výrobci.

**Pinterest:** Kupujte, prodávejte, sbírejte evropské retro a veďte si svou sbírku. Katalog designu z let 1920–1989: křesla, svítidla, sklo a keramika s autory a výrobci.

Anglické verze:

**Facebook:** Buy, sell and collect European retro, and keep track of your collection.

**Instagram:** Buy, sell and collect European retro, and keep track of your collection. Design 1920–1989 with its makers.

**Pinterest:** Buy, sell and collect European retro, and keep track of your collection. A catalogue of design from 1920 to 1989: chairs, lamps, glass and ceramics with their designers and makers.

## Úpravy

Všechno se vyrábí z `brand/src/`. Změň větu, fotku nebo barvu v `build.mjs` a spusť `node brand/src/build.mjs` (potřebuje Playwright s Chromiem). Přepíše obrázky, manuál i ikony webu. Texty v tomto souboru a na webu (`src/lib/i18n.ts`) uprav ručně.

Tvar loga je v `src/lib/logo.json`, web i manuál ho berou odtud. Kreslí ho `brand/src/outline.py`. Písma Unbounded a Instrument Sans mají licenci OFL.
