# CerberDoc. Dokumentacja techniczna frontendu

Dokument jest przeznaczony dla zespołu, który przejmie rozwój interfejsu CerberDoc. Opisuje, jak zbudowana jest aplikacja, jak rozmawia z API, gdzie szukać poszczególnych ekranów i na co uważać przy zmianach. Opis odpowiada stanowi gałęzi `develop` z 13 grudnia 2026 roku (commit `dea5b0c`).

Przebieg analizy dokumentu, model danych, API i bezpieczeństwo po stronie serwera opisuje dokumentacja techniczna backendu (`docs/dokumentacja-techniczna.md` w repozytorium `proj_inzyn_backend`). Ekrany z punktu widzenia użytkownika pokazuje instrukcja użytkownika w tym repozytorium (`docs/instrukcja-uzytkownika.md`).

## 1. Miejsce frontendu w systemie

Frontend to aplikacja jednostronicowa (SPA), którą w produkcji serwuje nginx pod adresem `cerberdoc.com`. Przeglądarka łączy się bezpośrednio z API pod `api.cerberdoc.com`, a sesję trzymają ciasteczka HttpOnly ustawiane przez backend. Frontend nie ma własnego serwera ani bazy danych. Cała logika biznesowa, łącznie z walidacją formalną i anonimizacją, działa na backendzie, a interfejs ją wywołuje i pokazuje wyniki.

## 2. Technologie

| Obszar | Biblioteka | Uwagi |
|---|---|---|
| Widok | React 19, TypeScript 5 | tryb `StrictMode` |
| Budowanie | Vite 8 | alias `@` wskazuje na `src`, w trybie deweloperskim proxy `/api` do backendu |
| Routing | `react-router-dom` 7 | `BrowserRouter`, trasy w `src/App.tsx` |
| Dane z API | TanStack Query 5 | domyślnie jedna ponowna próba i dane świeże przez 5 minut |
| Klient API | orval | hooki React Query generowane z `src/api/openapi.json` |
| Style | Tailwind CSS 4 | konfiguracja przez `@tailwindcss/vite`, bez pliku `tailwind.config` |
| Komponenty | shadcn/ui na Radix UI | pliki w `src/components/ui`, ikony `lucide-react` |
| Czcionka | Geist (`@fontsource-variable/geist`) | dołączona w pakiecie, bez zapytań do Google Fonts |
| Testy | `node --test` z `--experimental-strip-types` | wymaga Node 22 albo nowszego |

## 3. Struktura katalogów

| Katalog | Zawartość |
|---|---|
| `src/pages` | jeden plik na ekran, na przykład `Dashboard.tsx`, `DocumentAnalysis.tsx`, `AnalysisDetails.tsx`, `RuleProfileForm.tsx`, a w `legal` regulamin i polityka prywatności |
| `src/features` | większe moduły używane przez strony: `processing` (ekran przetwarzania i kolejka), `document-viewer` (podgląd stron z zaznaczeniami i lista uwag), `profiles` (edytor profili reguł), `analysis` (ustawienia analizy, okno usuwania) |
| `src/components` | `layout/AppLayout.tsx` (nagłówek, menu, ścieżka nawigacji), `ProtectedRoute.tsx`, karty wyników w `analysis`, elementy stron logowania w `auth` i stron publicznych w `public` |
| `src/components/ui` | komponenty shadcn/ui, dodawane poleceniem `npx shadcn add`. ESLint je pomija |
| `src/hooks` | hooki pogrupowane według obszaru: `analysis`, `auth`, `document`, `navigation` |
| `src/lib` | logika niezależna od widoku: statusy i kroki analizy, opcje analizy, składanie raportu formalnego, polskie komunikaty walidacji, formularz kontaktowy, formatowanie dat |
| `src/api` | klient API: katalog `generated` z orvala, ręcznie pisane moduły i opakowania (rozdział 5) |
| `src/context` | kontekst logowania (`AuthContext`) |
| `tests` | testy jednostkowe funkcji z `src/lib` i `src/features/processing` |

Zasada, której warto się trzymać: wszystko, co da się policzyć bez Reacta (mapowanie statusów, składanie danych do kart, walidacja pól), trafia do `src/lib` albo do pliku `*Model.ts` w module i dostaje test w katalogu `tests`. Komponenty tylko to wyświetlają.

![Warstwy frontendu](img/frontend_warstwy.svg)

*Rys. 1. Warstwy aplikacji i droga zapytania do API. Linie przerywane oznaczają zależności, które występują tylko w części ekranów.*

## 4. Trasy i dostęp

| Trasa | Ekran | Dostęp |
|---|---|---|
| `/` | logowanie (`Home.tsx`) | publiczny |
| `/register`, `/forgot-password`, `/reset-password`, `/verify-email` | rejestracja, reset hasła, potwierdzenie e-mail; dwie ostatnie czytają `token` z adresu | publiczny |
| `/contact`, `/terms`, `/privacy` | formularz kontaktowy, regulamin, polityka prywatności | publiczny, także po zalogowaniu |
| `/dashboard` | pulpit | zalogowany |
| `/history` | historia analiz | zalogowany |
| `/document-analysis` | nowa analiza | zalogowany |
| `/document-analysis/processing?ids=...&selected=...` | ekran przetwarzania kilku analiz | zalogowany |
| `/rule-profiles`, `/rule-profiles/new`, `/rule-profiles/:id/edit` | lista i edytor profili reguł | zalogowany |
| `/account-details` | dane konta i zmiana hasła | zalogowany |
| `/analysis/:analysisId` | wyniki analizy | zalogowany |
| `/analysis/:analysisId/ocr` | tekst odczytany przez Azure | zalogowany |
| `*` | strona 404 | publiczny |

Trasy dla zalogowanych są zagnieżdżone w `ProtectedRoute` i `AppLayout`. `ProtectedRoute` pyta `GET /api/v1/users/me` przez hook `useMe` i przy braku sesji przekierowuje na `/`. Rola użytkownika jest tylko wyświetlana w menu i na ekranie konta. Frontend nie ma osobnych ekranów dla administratora, uprawnienia sprawdza wyłącznie backend.

## 5. Komunikacja z API

### 5.1. Klient generowany przez orval

Plik `src/api/openapi.json` to kopia specyfikacji OpenAPI z backendu. Polecenie `npm run api:generate` (konfiguracja w `orval.config.ts`) tworzy z niej katalog `src/api/generated`: po jednym pliku z hookami TanStack Query na grupę endpointów (`auth`, `documents`, `redactions`, `reports`, `users`, `validation-profiles`, `contact`, `health`) i typy w `generated/model`. Katalogu `generated` nie edytuje się ręcznie, bo każde generowanie czyści go od nowa.

Po zmianie API w backendzie trzeba:

1. uruchomić backend lokalnie i pobrać specyfikację: `curl http://localhost:8000/openapi.json -o src/api/openapi.json`,
2. uruchomić `npm run api:generate`,
3. poprawić miejsca, które przestały się kompilować (`npm run typecheck`), i zacommitować `openapi.json` razem z `generated`.

### 5.2. Adres API i ciasteczka

Orval wpisuje adres serwera na stałe do wygenerowanego kodu, a przy generowaniu bez zmiennej `VITE_API_URL` jest to `http://localhost:8000`. Żeby ten sam kod działał w produkcji, `src/main.tsx` podmienia globalne `fetch`: zamienia `http://localhost:8000` na wartość `VITE_API_URL` i do każdego zapytania dodaje `credentials: 'include'`, dzięki czemu przeglądarka wysyła ciasteczka sesji. Dlatego klienta należy generować bez ustawionego `VITE_API_URL` albo z adresem lokalnym. Wygenerowanie go z adresem produkcyjnym sprawi, że lokalny frontend zacznie łączyć się z produkcją.

### 5.3. Dwie warstwy zapytań

Obok hooków z orvala w projekcie są ręcznie pisane moduły, które powstały wcześniej albo potrzebują czegoś, czego generator nie daje:

| Plik | Do czego służy |
|---|---|
| `src/api/auth/auth.ts` | logowanie, rejestracja, wylogowanie oraz `authorizedFetch`, który po odpowiedzi 401 wywołuje `POST /api/v1/auth/refresh` i ponawia zapytanie, a gdy odświeżenie się nie uda, przenosi na stronę logowania |
| `src/api/documentApi/documentApi.ts` | wgrywanie plików, start analizy, statusy, anulowanie, pobieranie raportu PDF i podglądów stron, wszystko przez `authorizedFetch` |
| `src/api/validationProfiles.ts` | profile reguł, test reguły i generowanie reguły przez AI |
| `src/api/auth-wrapper.ts`, `src/api/documents-wrapper.ts` | cienkie opakowania na hooki z orvala z ustawieniami zapytań i unieważnianiem pamięci podręcznej |

Odświeżanie tokenu po 401 robi tylko `authorizedFetch`. Hooki z orvala używane bezpośrednio (na przykład `useMe`, ekran konta, tekst z OCR) go nie mają, więc po wygaśnięciu tokenu dostępu (60 minut) taki hook dostanie 401. Przy nowych funkcjach najlepiej korzystać z hooków orvala i dodać do nich wspólny mechanizm odświeżania (rozdział 11).

## 6. Stan i odświeżanie danych

Stan serwera trzyma TanStack Query, a stan lokalny zwykły `useState`. Klucze zapytań generowane przez orval to ścieżki endpointów, na przykład `['/api/v1/users/me']`, i po nich unieważnia się dane po mutacjach.

| Miejsce | Odświeżanie |
|---|---|
| status analizy (`hooks/analysis/useAnalysisTracking.ts`) | co 3 s, także w tle, dopóki analiza nie ma statusu końcowego |
| pulpit i historia | co kilka sekund, gdy na liście jest analiza w toku |
| ekran przetwarzania | statusy wszystkich analiz z adresu, a wynik pojedynczej analizy otwiera się sam po zakończeniu |

Ustawienia analizy (anonimizacja, kategorie danych, analiza AI, model) zapisuje `src/lib/analysisOptions.ts` w `localStorage` pod kluczem `cerberdoc.analysis-settings`. Przy odczycie wartości są sprawdzane, więc stary albo uszkodzony wpis nie psuje formularza.

## 7. Najważniejsze moduły

**Nowa analiza** (`pages/DocumentAnalysis.tsx`, `hooks/analysis/useFileSelection.ts`, `lib/analysisSubmission.ts`). Każdy plik jest najpierw wgrywany, a potem dla każdego startuje osobna analiza z wybranym profilem. Plik wgrany wcześniej nie jest wysyłany drugi raz, a po błędzie jednej analizy pozostałe idą dalej. Logika kolejności i ponowień ma testy w `tests/analysisSubmission.test.ts`.

**Ekran przetwarzania** (`pages/DocumentProcessing.tsx`, `features/processing`). `processingModel.ts` zamienia status i etap z API na cztery kroki, procent postępu i kolejność analiz na liście. `useCreepingProgress.ts` płynnie przesuwa pasek między etapami, żeby nie stał w miejscu podczas długiego kroku.

**Wyniki analizy** (`pages/AnalysisDetails.tsx`, `components/analysis`, `features/document-viewer`). Kartę kompletności formalnej zasila `lib/formalMessages.ts`: funkcja `formalReportRows` składa wyniki reguł w wiersze karty, a pozostałe funkcje zamieniają kody przyczyn z backendu na polskie komunikaty i nadają polom nazwy. Przeglądarka dokumentu pobiera podglądy stron w wersji zamaskowanej albo oryginalnej i rysuje na nich prostokąty uwag ze współrzędnych względnych (0 do 1), które sprawdza `lib/formalLocation.ts`. Kolory poziomów ważności są zdefiniowane w `features/document-viewer/severity.ts`.

**Profile reguł** (`pages/RuleProfiles.tsx`, `pages/RuleProfileForm.tsx`, `features/profiles`). `ProfileEditor.tsx` trzyma cały profil, `ProfileRuleCatalogue.tsx` pokazuje katalog sprawdzeń z backendu, `RuleEditor.tsx` i `DocumentRuleEditor.tsx` edytują pojedyncze reguły, a `RuleTestPanel.tsx` wywołuje test reguły. Zapis wysyła numer rewizji, z którą profil został otwarty, więc backend odrzuci zapis (409), jeśli ktoś w międzyczasie zmienił profil w innej karcie.

**Konto i strony publiczne.** Formularz kontaktowy ma walidację i czyszczenie tekstu w `lib/contactForm.ts`, zgodne z limitami backendu (od 10 do 5000 znaków, najwyżej 3 linki). Linki z wiadomości e-mail (weryfikacja, reset hasła) odczytuje `lib/emailLinks.ts`.

## 8. Wygląd i teksty

Interfejs używa komponentów shadcn/ui i klas Tailwind bezpośrednio w JSX, bez osobnych plików CSS dla komponentów. Globalne zmienne kolorów i czcionki są w `src/index.css`. Nowy komponent bazowy dodaje się poleceniem `npx shadcn add <nazwa>` (ustawienia w `components.json`), które zapisuje go w `src/components/ui`.

Teksty interfejsu są po angielsku i wpisane bezpośrednio w komponentach. Wyjątkiem są komunikaty walidacji formalnej i nazwy pól dokumentu, które są po polsku, bo dotyczą treści polskich dokumentów. Katalog `src/locales` z plikami `en` i `pl` istnieje, ale jest pusty i nie ma biblioteki do tłumaczeń.

## 9. Uruchomienie i konfiguracja

```bash
npm ci --legacy-peer-deps
cp .env.example .env
npm run dev
```

Aplikacja startuje pod `http://localhost:5173`. Jedyna zmienna środowiskowa to `VITE_API_URL`, czyli adres backendu (lokalnie `http://localhost:8000`). Vite wstawia ją do kodu w czasie budowania, więc zmiana adresu wymaga nowego buildu, a nie tylko restartu kontenera. Do działania potrzebny jest uruchomiony backend. Bez niego działają tylko strony publiczne bez formularzy.

Backend domyślnie przyjmuje zapytania z dowolnego źródła (`APP_ALLOWED_HOSTS`), więc lokalnie nie trzeba nic ustawiać. Linki w wiadomościach e-mail budowane są z `FRONTEND_URL` backendu, który domyślnie wskazuje `http://localhost:5173`.

## 10. Testy i jakość kodu

| Polecenie | Co robi |
|---|---|
| `npm test` | testy jednostkowe z katalogu `tests` (43 testy w 6 plikach) |
| `npm run lint` | ESLint bez katalogu `src/components/ui` |
| `npm run typecheck` | TypeScript bez generowania plików |
| `npm run format:check`, `npm run format` | sprawdzenie i poprawienie formatowania przez Prettier |
| `npm run build` | sprawdzenie typów i build produkcyjny do `dist` |

Testy importują pliki TypeScript bezpośrednio, bez kompilacji, dlatego mogą sięgać tylko do modułów bez JSX i bez aliasu `@`. To kolejny powód, żeby logikę trzymać w `src/lib`.

Hooki pre-commit (`.pre-commit-config.yaml`) uruchamiają ESLint, TypeScript i Prettier, a commitizen sprawdza format wiadomości commita (Conventional Commits). Hooki wchodzą najpierw do katalogu `frontend` (`cd frontend && ...`), więc zakładają, że repozytorium jest sklonowane jako podkatalog `frontend` w szerszym katalogu projektu i tam uruchamiane. W samodzielnym klonie trzeba to dostosować.

GitHub Actions (`.github/workflows/CI.yml`) przy każdym pull requeście uruchamia ESLint, testy i build na Node 22. Sprawdzanie typów jest w CI zakomentowane, a Prettier nie jest uruchamiany wcale, choć README twierdzi inaczej.

## 11. Build i wdrożenie

`Dockerfile` ma dwa etapy. Pierwszy na obrazie `node:20-alpine` instaluje zależności i buduje aplikację z argumentem `VITE_API_URL`, drugi kopiuje katalog `dist` do obrazu `nginx:alpine`. Konfiguracja `nginx.conf` kieruje każdy nieznany adres na `index.html`, żeby działało odświeżanie strony na dowolnej trasie, i ustawia roczne buforowanie dla plików statycznych (Vite dodaje do ich nazw skrót zawartości).

Push do `main` uruchamia `.github/workflows/release.yml`: build obrazu z `VITE_API_URL=https://api.cerberdoc.com`, publikację w GitHub Container Registry jako `ghcr.io/dawubn/proj_inzyn_frontend` z tagami `latest`, `sha-<commit>` i nazwą gałęzi, a potem webhook Coolify, który podmienia kontener na serwerze według `docker-compose.prod.yml`. Webhook potrzebuje sekretu repozytorium `COOLIFY_TOKEN`.

## 12. Znane problemy i dalsze kroki

- **Rejestracja z krótkim hasłem** (błąd B1 w raporcie z testów). Gdy backend odrzuci hasło krótsze niż 8 znaków, odpowiedź 422 ma listę błędów, a `src/pages/Registration.tsx` (wiersz 67) przekazuje ją do `setError` jako tekst. React nie umie wyświetlić tablicy obiektów i strona robi się biała. Wystarczy sprawdzać długość hasła w formularzu, tak jak na ekranie zmiany hasła, i zamieniać błąd 422 na komunikat.
- **Odświeżanie sesji tylko w części zapytań.** Warto przenieść logikę `authorizedFetch` do podmienionego `fetch` w `main.tsx` albo do własnej funkcji `mutator` w orvalu, żeby obejmowała wszystkie hooki.
- **Podmiana adresu w `fetch`.** Zamiast zamiany tekstu `http://localhost:8000` lepiej ustawić w orvalu adres względny i czytać `VITE_API_URL` w jednym miejscu.
- **Podwójne sprawdzanie sesji.** Przy starcie `App.tsx` i `AuthContext.tsx` niezależnie wywołują `GET /api/v1/users/me`, a `ProtectedRoute` robi to trzeci raz przez `useMe`. Kontekst można zastąpić samym `useMe`.
- **Nieużywany kod.** `pages/AnalysisResults.tsx`, `hooks/document/useDocumentsFromLast7Days.ts` i `api/documentApi/documentApi.Service.ts` nie są nigdzie importowane, `features/Upload.tsx` jest pusty, zależność `tiff.js` nie jest używana, a trasa `/test` została po wczesnych próbach.
- **Formatowanie i CI.** 19 plików nie spełnia konfiguracji Prettier. Wystarczy jednorazowo uruchomić `npm run format` i dodać do CI `typecheck` oraz `format:check`.
- **Rozmiar pakietu.** Główny plik JavaScript ma 657 kB (193 kB po kompresji). Rzadziej używane strony, na przykład edytor profili i strony prawne, można ładować przez `React.lazy`.
- **README** opisuje jeszcze stan z MVP: nieaktualną strukturę katalogów, przykładowe endpointy, których już nie ma, obsługę dwóch języków i sprawdzanie typów w CI. Ten dokument opisuje stan bieżący.
- **Tłumaczenia.** Jeżeli interfejs ma być po polsku, trzeba dodać bibliotekę (na przykład `react-i18next`), przenieść teksty z komponentów do `src/locales` i dodać przełącznik języka.
