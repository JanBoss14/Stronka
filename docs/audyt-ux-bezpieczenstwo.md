# Furomat: ocena UX, tekstów i bezpieczeństwa

Stan na 17.12.2026. Oceniany podgląd Emergent `sklep-admin-1--0wy226cu.preview.emergentagent.com`
oraz kod w `frontend/`. Backendu (FastAPI) nie widziałem, więc jego ocena opiera się wyłącznie
na zachowaniu API z zewnątrz.

Priorytety: 🔴 blokuje start sprzedaży · 🟠 poprawić przed startem · 🟡 warto poprawić.

## 1. Sprawy krytyczne

| # | Problem | Gdzie | Co zrobić |
|---|---|---|---|
| 🔴 1 | **Fikcyjny numer konta w danych do przelewu**: `PL 12 1090 0000 0000 0001 2345 6789`, „Furomat Studio”, Santander. Klient po zamówieniu dostaje te dane i może zrobić przelew na nieistniejące lub cudze konto. | `src/lib/format.ts` (`BANK_DETAILS`) | Wpisać prawdziwe dane. Najlepiej podawać je z backendu (konfiguracja), a nie trzymać na sztywno we froncie. |
| 🔴 2 | **Cała strona, także publiczna, czeka na Clerk.** `ClerkAuthProvider` zwraca `null`, dopóki nie pobierze `/api/clerk/config` i nie załaduje Clerk JS. Gdy Clerk jest wolny, zablokowany (adblock, firmowy firewall) albo leży, klient widzi pusty ekran. W teście pierwsza treść pojawiła się po ok. 6–7 s. Przy 20 nieudanych próbach pojawia się tylko komunikat „Logowanie jest chwilowo niedostępne”, bez oferty. To kłóci się z hasłem „Ładuje się w mniej niż sekundę”. Szkodzi też SEO: roboty dostają pusty `<div id="root">`. | `src/App.tsx`, `src/components/auth/ClerkAuthProvider.tsx` | Renderować `/` bez czekania na Clerk: provider ładowany leniwie, a przyciski logowania jako stan „ładowanie”. Do rozważenia prerender strony głównej (SSG). |
| 🔴 3 | **Klucz Clerk w trybie testowym** (`pk_test_…`, instancja `cute-dinosaur-467.clerk.accounts.dev`). Instancja deweloperska ma limity, branding Clerk i nie nadaje się na produkcję. | `/api/clerk/config` | Przed startem utworzyć instancję produkcyjną Clerk z własną domeną. |
| 🔴 4 | **Cena „netto” jest pokazywana jako „Do zapłaty”** i taka kwota trafia do danych przelewu. Na karcie pakietu jest „299 zł netto”, a w podsumowaniu i przy przelewie „Do zapłaty 299 zł”. Albo klient zapłaci za mało (VAT), albo kwota jest myląca. Prawne skutki opisuje `audyt-prawny.md`. | `Home.tsx`, `Checkout.tsx` | Zdecydować o modelu: B2C, czyli ceny brutto, albo wyłącznie B2B z wyraźnym komunikatem. Pokazywać netto, VAT i brutto spójnie w całym procesie. |
| 🔴 5 | **Przycisk zamówienia „Zamawiam za 649 zł”** nie spełnia wymogu sformułowania „zamówienie z obowiązkiem zapłaty”. Brak też regulaminu, polityki prywatności i danych firmy. Szczegóły w `audyt-prawny.md`. | `Checkout.tsx`, stopka | Zob. raport prawny. |

## 2. Bezpieczeństwo

**Co działa dobrze**
- Endpointy chronione zwracają `401` bez tokenu: `/api/admin/orders`, `/api/admin/stats`,
  `/api/admin/inquiries`, `/api/users`, `/api/orders/mine`, `/api/me` (sprawdzone 17.12.2026).
- Autoryzacja tokenem Bearer z Clerk, a nie ciasteczkiem, więc CSRF praktycznie nie grozi.
- Przy zmianie sesji czyszczony jest cache React Query (`lib/session.ts`), więc dane jednego konta nie wyciekają do kolejnego.
- Backend nie pozwala usunąć ostatniego admina (409).
- Rola admina jest sprawdzana na backendzie. Ukrycie linku we froncie jest tylko kosmetyką, co jest poprawnym podejściem.

**Do poprawy**

| # | Problem | Rekomendacja |
|---|---|---|
| 🟠 6 | **Publiczny formularz zapytań bez ochrony przed spamem** (`POST /api/inquiries`): brak captchy, honeypota i, sądząc po froncie, limitu żądań. | Limit żądań per IP na backendzie, honeypot w formularzu, opcjonalnie Cloudflare Turnstile. |
| 🟠 7 | **CORS `Access-Control-Allow-Origin: *`** ze wszystkimi metodami, także PATCH i DELETE. Przy tokenie Bearer ryzyko jest ograniczone, ale front i API działają w jednej domenie, więc CORS w ogóle nie jest potrzebny. | Ograniczyć do własnej domeny albo wyłączyć. |
| 🟠 8 | **Brak nagłówków bezpieczeństwa**: CSP, HSTS, `X-Frame-Options`/`frame-ancestors`, `X-Content-Type-Options`, `Referrer-Policy`. Podgląd Emergent tego nie ustawia, trzeba to zrobić na hostingu produkcyjnym. | Ustawić na proxy lub hostingu, np. w pliku `_headers` na Cloudflare Pages. |
| 🟠 9 | **Upload zdjęć** (`POST /api/admin/upload`, serwowane przez `GET /api/files/{path}`). Front ogranicza typy i rozmiar do 8 MB, ale to jedynie wygoda. Nie wiem, czy backend sprawdza typ MIME i treść pliku, normalizuje ścieżkę (path traversal w `{path}`) i ustawia `Content-Type`/`nosniff`. | Przejrzeć backend: biała lista MIME na podstawie treści, losowe nazwy plików, brak `..` w ścieżce, `Content-Disposition` dla nie-obrazów. |
| 🟡 10 | **Walidacja zamówienia**: NIP bez sprawdzania sumy kontrolnej, telefon `minLength=5`, adres opcjonalny także przy płatności za pobraniem. | Walidować NIP po stronie backendu (suma kontrolna) i wymagać adresu przy pobraniu. |
| 🟡 11 | `redirect_url` budowany z `window.location.href`. Clerk sprawdza dozwolone adresy przekierowań, ale warto potwierdzić, że lista w panelu Clerk obejmuje tylko własną domenę. | Sprawdzić ustawienia „Allowed redirect URLs” w Clerk. |
| 🟡 12 | Zdjęcia ładowane bezpośrednio z `images.unsplash.com` i `images.pexels.com`: zależność od cudzych serwerów i przekazywanie im adresów IP użytkowników. | Hostować zdjęcia u siebie. Licencja Unsplash i Pexels na to pozwala. |

## 3. UX i wydajność

| # | Obserwacja | Rekomendacja |
|---|---|---|
| 🟠 13 | **Na telefonie znika nawigacja** (`hidden md:flex`) i nie ma menu „hamburger”. Na mobile zostaje logo i przyciski konta. Po zalogowaniu w nagłówku mieszczą się jeszcze „Moje zamówienia”, „Panel admina” i avatar, więc na 390 px robi się ciasno. | Dodać menu mobilne (komponent `sheet.tsx` już jest w projekcie). |
| 🟠 14 | **Paczka JS 1,23 MB (370 kB gzip)** ładowana w całości na stronie głównej. Zawiera panel admina, recharts i Clerk UI. | `React.lazy` dla `/admin`, `/moje-zamowienia` i `/zamow`. Recharts tylko w panelu admina. |
| 🟠 15 | **Wymóg konta przed zamówieniem.** Klient, który kliknie „Zamów”, trafia na ekran „Zaloguj się lub załóż konto”. To duży próg przy zakupie za 299 zł. | Pozwolić zamówić jako gość i zaproponować założenie konta po złożeniu zamówienia (albo „magic link” w e-mailu). |
| 🟠 16 | **Kolejność statusów** w „Moich zamówieniach”: Nowe → Oczekuje na płatność → W realizacji → Zakończone. Przy płatności za pobraniem klient widzi „oczekuje na płatność” przed realizacją, co jest mylące. | Inna ścieżka statusów dla pobrania. |
| 🟡 17 | Fonty ładowane z podzbiorami cyrylicy, greki i wietnamskiego (ok. 90 kB zbędnych plików). | Importować tylko `latin` i `latin-ext`. |
| 🟡 18 | Animacje (marquee, float, glow, spring) nie uwzględniają `prefers-reduced-motion`. | `MotionConfig reducedMotion="user"` oraz media query w CSS. |
| 🟡 19 | Formularz zapytania: brak informacji, co stanie się z danymi (zob. RODO), i brak licznika czy podpowiedzi przy treści wiadomości. | Dodać notkę o przetwarzaniu danych pod przyciskiem. |
| 🟡 20 | Kontakt to wyłącznie `kontakt.furomat@gmail.com`: obniża zaufanie i jest prawnie niewystarczający (zob. raport prawny). | Adres w domenie firmy, telefon, dane firmy w stopce. |
| 🟡 21 | `data-testid="nav-link-portfolio"` przy linku „Jak to działa”: kosmetyka nazewnictwa w testach. | — |
| 🟡 22 | Brak `og:image`, `og:title` i danych strukturalnych (`Organization`, `Product`/`Offer`). | Dodać do `index.html`. |

## 4. Teksty sprzedażowe

**Mocne strony:** czytelny podział na 3 pakiety z wyróżnionym środkowym („Najchętniej wybierany”),
konkretne cechy pakietów, interaktywna makieta telefonu, jasny proces w 3 krokach.

**Do poprawy:**
- Liczby w hero: **„300+ wdrożonych wizytówek”**, **„48h szybka realizacja”**, **„wynik 95+ w PageSpeed”**,
  **„Ładuje się w mniej niż sekundę”**. Każda z nich musi być prawdziwa i możliwa do udowodnienia
  (zob. raport prawny, praktyki wprowadzające w błąd). Zmierzony start strony zajmuje dziś ok. 6–7 s
  z powodu Clerk, więc „mniej niż sekunda” obecnie nie jest prawdą.
- „48h” w hero vs. w Pakiecie Premium „realizacja 48h” jako jego wyróżnik: wynika z tego, że w innych
  pakietach nie ma 48h. Trzeba ujednolicić.
- „Bez abonamentu” vs. „Hosting i subdomena 12 mies. gratis”: brak informacji, ile kosztuje hosting
  po 12 miesiącach. Klient tego nie wie, a to istotna cecha oferty.
- „Płacisz… przelewem na podstawie proformy”, ale po zamówieniu klient nie dostaje proformy, tylko dane do przelewu na ekranie.
  Warto wysyłać e-mail z potwierdzeniem i proformą (to także wymóg prawny, zob. raport).
- Stopka: „furomat” małą literą vs. „Furomat” w tytule. Ujednolicić markę.
- Brak sekcji z opiniami i realizacjami (portfolio). Przy deklaracji „300+” to naturalne miejsce na dowód.
