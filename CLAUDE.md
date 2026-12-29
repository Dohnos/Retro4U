# Pokyny pro práci na projektu

- Kontext, rozhodnutí a plán jsou v `PROJECT.md`. Přečti ho před začátkem práce.
- Po každé změně zvyš verzi podle SemVer v `package.json`, `package-lock.json` a `PROJECT.md` a zapiš ji do `CHANGELOG.md`.
- URL tvoř jen přes `src/lib/routes.ts`, texty přidávej v obou jazycích do `src/lib/i18n.ts`.
- Před prací stáhni `main`: správce do něj commituje změny katalogu z administrace.
- Katalog je v `src/data/catalog/*.json` (odsazení jedna mezera). Pravidla hlídá `src/lib/validate.ts`.
- Data návštěvníka čti a zapisuj jen přes rozhraní `DataStore` v `src/scripts/store.ts`.
- Vzhled je černobílý, bez barevného akcentu.
- Před odesláním spusť `npm run build`.
