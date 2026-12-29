# Pokyny pro práci na projektu

- Kontext, rozhodnutí a plán jsou v `PROJECT.md`. Přečti ho před začátkem práce.
- Přesun na Cloudflare a Cloudinary má postup v `cloudflare/README.md`.
- Push z cloudové session nasazení na Pages nespustí. Spusť ho ručně: `gh api -X POST repos/dohnos/retro4u/actions/workflows/473456277/dispatches -f ref=main`.
- Po každé změně zvyš verzi podle SemVer v `package.json`, `package-lock.json` a `PROJECT.md` a zapiš ji do `CHANGELOG.md`.
- URL tvoř jen přes `src/lib/routes.ts`, texty přidávej v obou jazycích do `src/lib/i18n.ts`.
- Před prací stáhni `main`: správce do něj commituje změny katalogu z administrace.
- Katalog je v `src/data/catalog/*.json` (odsazení jedna mezera). Pravidla hlídá `src/lib/validate.ts`.
- Data návštěvníka čti a zapisuj jen přes rozhraní `DataStore` v `src/scripts/store.ts`.
- Vzhled je černobílý, bez barevného akcentu. Pravidla značky jsou v `brand/`, logo na webu kresli přes `src/components/Logo.astro`.
- Před odesláním spusť `npm run build`.
