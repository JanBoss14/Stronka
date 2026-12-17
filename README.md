# Po Twojej Stronie — microstrony i wizytówki mobilne (dawniej: Furomat)

Sklep z pakietami microstron / wizytówek NFC (Start, Biznes, Premium), z kontem klienta
(Clerk), zamówieniami (przelew / pobranie), formularzem zapytań i panelem admina.

## Struktura

- `frontend/` — React 19 + TypeScript + Vite + Tailwind 4 + shadcn (Base UI), TanStack Query, Clerk.
- Backend (FastAPI, prefiks `/api`) **nie jest w tym repozytorium** — patrz niżej.
- `docs/audyt-ux-bezpieczenstwo.md` — ocena UX, copy i bezpieczeństwa.
- `docs/audyt-prawny.md` — audyt zgodności prawnej (stan na 17.12.2026).

## Pochodzenie kodu

Frontend odtworzono 1:1 z podglądu Emergent (źródła z source map serwera deweloperskiego).
Wyjątek: `src/lib/types.ts` zawierał same typy (po kompilacji pusty moduł) i został
zrekonstruowany na podstawie użycia — należy go porównać z modelami Pydantic backendu.
Pliki konfiguracyjne (`package.json`, `vite.config.ts`, `tsconfig*.json`, `index.html`)
odtworzono na podstawie importów; wersje zależności to aktualne wersje z npm.

## Uruchomienie

```bash
cd frontend
npm install
npm run dev        # http://localhost:3000, /api proxowane na http://localhost:8001
npm run build      # typecheck + build do dist/
```

`VITE_API_PROXY` zmienia adres backendu w trybie dev. `VITE_CLERK_PUBLISHABLE_KEY` (opcjonalnie)
pozwala pominąć pobieranie konfiguracji Clerk z `/api/clerk/config`.

## Przed publikacją (obowiązkowe)

1. Uzupełnij wszystkie pola `⬛` w `frontend/src/config/company.ts` (dane firmy, konto bankowe,
   dostawa, termin realizacji, hosting po 12 mies., poprawki) oraz w `frontend/src/content/*.md`.
2. `npm run check:legal` musi przejść; do wdrożenia używaj `npm run build:prod`.
3. Backend: zapisuj w zamówieniu `terms_version` i `early_performance_request`, wysyłaj e-mail
   z potwierdzeniem zamówienia (regulamin + pouczenie o odstąpieniu + formularz), a jeśli
   `package.price` to cena netto, licz kwoty do zapłaty brutto.
4. Treść regulaminu i polityki prywatności: `frontend/src/content/` (Markdown, zmienne `{{…}}`
   z `config/company.ts`). Po każdej zmianie podnieś `SERVICE.termsVersion` / `privacyVersion`.

## API używane przez frontend

| Metoda | Ścieżka | Dostęp |
|---|---|---|
| GET | `/api/clerk/config` | publiczny |
| GET | `/api/packages`, `/api/packages/{id}` | publiczny |
| POST | `/api/inquiries` | publiczny |
| GET | `/api/me` | zalogowany |
| POST | `/api/orders` | zalogowany |
| GET | `/api/orders/mine` | zalogowany |
| GET | `/api/admin/orders`, `/api/admin/inquiries`, `/api/admin/packages`, `/api/admin/stats` | admin |
| PATCH | `/api/admin/orders/{id}/status`, `/api/admin/inquiries/{id}/status` | admin |
| POST/PUT/DELETE | `/api/admin/packages[/{id}]` | admin |
| POST | `/api/admin/upload` | admin |
| GET | `/api/files/{path}` | publiczny (zdjęcia pakietów) |
| GET | `/api/users`, PATCH `/api/users/{id}/role` | admin |
