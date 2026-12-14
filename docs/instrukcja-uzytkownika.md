# CerberDoc. Instrukcja użytkownika

CerberDoc sprawdza dokumenty prawne i biznesowe. Wgrywasz plik PDF, JPG albo PNG, a aplikacja rozpoznaje typ dokumentu, sprawdza, czy ma wszystkie wymagane elementy, i opcjonalnie przygotowuje uwagi prawne z pomocą modelu językowego. Dane osobowe są zamaskowane na serwerze CerberDoc, zanim dokument trafi do usług w chmurze.

Instrukcja opisuje wersję końcową aplikacji. Interfejs jest po angielsku, dlatego nazwy przycisków i ekranów podaję w oryginalnym brzmieniu, w cudzysłowie. Dokumenty na zrzutach zawierają wyłącznie fikcyjne dane.

Wyniki analizy mają charakter pomocniczy i nie są poradą prawną. Ostateczną ocenę dokumentu zawsze robi człowiek.

## 1. Pierwsze kroki

Aplikacja działa w przeglądarce pod adresem [cerberdoc.com](https://cerberdoc.com). Nie trzeba niczego instalować. Najlepiej korzystać z aktualnej wersji Chrome, Edge, Firefox albo Safari.

![Przebieg pracy z aplikacją](img/sciezka_uzytkownika.svg)

*Rys. 1. Typowa praca z CerberDoc od założenia konta do pobrania raportu.*

### 1.1. Zakładanie konta

Na stronie logowania kliknij „Sign up”. W formularzu podaj imię („Name”), nazwisko („Surname”), opcjonalnie nazwę firmy („Company”), adres e-mail i dwa razy hasło. Hasło musi mieć co najmniej 8 znaków. Zakładając konto, akceptujesz regulamin i politykę prywatności, do których prowadzą linki pod formularzem.

![Formularz rejestracji](img/zrzuty/02_rejestracja.png){.narrow}

*Rys. 2. Formularz rejestracji.*

Po kliknięciu „Register” aplikacja wysyła wiadomość z linkiem potwierdzającym. Link działa 24 godziny i tylko raz. Jeśli wiadomość nie dotarła, sprawdź folder spam albo kliknij „Send a new link”. Nowy link można wysłać raz na minutę i najwyżej pięć razy dziennie.

![Ekran po rejestracji](img/zrzuty/03_rejestracja_sprawdz_poczte.png){.narrow}

*Rys. 3. Prośba o potwierdzenie adresu e-mail.*

Po otwarciu linku zobaczysz komunikat „Email confirmed”. Kliknij „Go to login” i zaloguj się.

![Potwierdzony adres e-mail](img/zrzuty/04_email_potwierdzony.png){.narrow}

*Rys. 4. Adres e-mail potwierdzony.*

### 1.2. Logowanie

Podaj adres e-mail i hasło, a potem kliknij „Login”. Sesja trwa do 7 dni, więc na tym samym urządzeniu nie trzeba logować się codziennie. Jeśli spróbujesz zalogować się przed potwierdzeniem adresu, aplikacja przypomni o tym i pozwoli wysłać nowy link.

![Strona logowania](img/zrzuty/01_logowanie.png)

*Rys. 5. Strona logowania.*

### 1.3. Zapomniane hasło

Kliknij „Forgot your password?” pod polem hasła, wpisz adres e-mail i kliknij „Send reset link”. Wiadomość z linkiem do zmiany hasła przyjdzie tylko wtedy, gdy konto istnieje, ale ekran zawsze wygląda tak samo, żeby nikt nie mógł w ten sposób sprawdzać cudzych adresów. Link działa 30 minut.

![Prośba o reset hasła](img/zrzuty/06_zapomniane_haslo.png){.narrow}

*Rys. 6. Formularz „Forgot your password?”.*

Link otwiera ekran „Set a new password”. Po zmianie hasła wszystkie dotychczasowe sesje zostają wylogowane, także na innych urządzeniach.

![Ustawianie nowego hasła](img/zrzuty/08_nowe_haslo.png){.narrow}

*Rys. 7. Ustawianie nowego hasła.*

## 2. Poruszanie się po aplikacji

Po zalogowaniu widzisz pulpit. Nazwa „CerberDoc” w lewym górnym rogu zawsze prowadzi na pulpit, a ścieżka pod nią pokazuje, gdzie jesteś. Okrągły przycisk z inicjałami w prawym górnym rogu otwiera menu.

![Menu aplikacji](img/zrzuty/12_menu.png)

*Rys. 8. Menu z listą ekranów, ustawieniami konta i wylogowaniem.*

| Pozycja menu | Co tam znajdziesz |
|---|---|
| „Dashboard” | pulpit z ostatnimi analizami i statystykami |
| „Analysis history” | wszystkie analizy z wyszukiwarką |
| „Document Analysis” | wgrywanie dokumentów i start analizy |
| „Custom profiles” | własne zestawy reguł sprawdzania |
| „Account details” | dane konta i zmiana hasła |
| „Terms of Service”, „Privacy Policy”, „Contact us” | regulamin, polityka prywatności i formularz kontaktowy |
| „Log out” | wylogowanie |

## 3. Pulpit

Pulpit („Dashboard”) wita Cię imieniem i zbiera najważniejsze informacje w trzech kartach.

![Pulpit](img/zrzuty/26_pulpit.png)

*Rys. 9. Pulpit z ostatnimi analizami, liczbą dokumentów wymagających uwagi i statystykami.*

**„Last analysis”** pokazuje dziesięć ostatnich analiz: nazwę pliku z identyfikatorem, status i datę. Kolorowe liczby obok oznaczają uwagi znalezione w dokumencie: czerwona to uwagi krytyczne, pomarańczowa wysokie, a żółta średnie. Przycisk „View” otwiera wynik albo, gdy analiza jeszcze trwa, ekran postępu. Krzyżyk usuwa zakończoną analizę. Lista odświeża się sama co kilka sekund, a ikoną strzałek możesz odświeżyć ją ręcznie.

**„Documents requiring attention”** podaje, ile zakończonych analiz ma uwagi krytyczne, wysokie albo średnie. Przycisk „Check your analysis history” prowadzi do pełnej listy.

**„Analysis statistics”** liczy analizy („Total analyses”), wszystkie znalezione uwagi („Irregularities detected”) i analizy zakończone („Completed”).

Analiza może mieć jeden z kilku statusów:

| Status | Znaczenie |
|---|---|
| „Waiting for analysis” | analiza czeka w kolejce |
| „Processing” | analiza trwa |
| „Completed” | wynik jest gotowy |
| „Processing failed” | wystąpił błąd, analizę można ponowić |
| „Cancelling processing...” i „Processing cancelled” | analiza jest przerywana albo została przerwana |

Przyciski „Custom profiles” i „New Document Analysis” w prawym górnym rogu prowadzą do własnych profili reguł i do nowej analizy.

## 4. Nowa analiza

Kliknij „New Document Analysis” na pulpicie albo wybierz „Document Analysis” w menu.

![Ekran nowej analizy](img/zrzuty/21_nowa_analiza_pusta.png)

*Rys. 10. Ekran nowej analizy przed dodaniem plików.*

### 4.1. Dodawanie dokumentów

Pliki możesz przeciągnąć na pole „Drop files here” albo wybrać przyciskiem „Select files”. Obsługiwane są pliki PDF, JPG i PNG do 20 MB. Dokument wgrany wcześniej wybierzesz z listy „Previously uploaded” i dodasz przyciskiem „Add”, bez ponownego wysyłania pliku.

Za jednym razem możesz dodać kilka dokumentów. Pojawią się w tabeli „Documents” i będą analizowane po kolei.

### 4.2. Profil sprawdzania

Dla każdego dokumentu w kolumnie „Validation profile” wybierasz, według jakich reguł ma być sprawdzony.

![Lista profili](img/zrzuty/22_lista_profili.png){.half}

*Rys. 11. Wybór profilu dla dokumentu.*

| Profil | Kiedy go wybrać |
|---|---|
| „Auto-detect” | domyślnie: aplikacja sama rozpozna typ dokumentu |
| „Contract”, „Invoice”, „Patent”, „Lawsuit”, „Power of Attorney”, „Job Application / CV”, „Pre-trial Demand Letter” | gdy znasz typ dokumentu i chcesz pominąć rozpoznawanie |
| własne profile z grupy „Custom profiles” | gdy chcesz sprawdzić dokument według reguł, które sam ułożyłeś (rozdział 7) |

Przy dwóch i więcej dokumentach możesz zaznaczyć kilka wierszy i ustawić im ten sam profil przyciskiem „Apply for selected” albo usunąć je przyciskiem „Remove selected”.

![Kolejka dokumentów i ustawienia analizy](img/zrzuty/23_nowa_analiza_kolejka.png)

*Rys. 12. Trzy dokumenty w kolejce, umowa z własnym profilem, poniżej ustawienia analizy.*

### 4.3. Ustawienia analizy

Ustawienia w sekcji „Analysis settings” dotyczą wszystkich dokumentów z tabeli. Aplikacja zapamiętuje je w przeglądarce na następny raz.

**Anonimizacja.** Pole „Anonymize personal data” jest domyślnie zaznaczone. Dane osobowe są wtedy zakrywane na serwerze CerberDoc, zanim obraz dokumentu trafi do usługi OCR w chmurze Azure. W polu „Data to anonymize” wybierasz, co ukryć: imiona i nazwiska, adresy, daty, numery PESEL, adresy e-mail i numery telefonów. Numery takie jak NIP, numer rachunku czy dowodu osobistego oraz podpisy są maskowane zawsze, gdy anonimizacja jest włączona. Daty warto zostawić odznaczone, jeśli ważne jest sprawdzenie terminów w dokumencie, bo zamaskowanej daty nie da się zweryfikować.

**Analiza AI.** Pole „AI legal analysis” włącza uwagi prawne przygotowane przez model językowy. Bez niego aplikacja wykona tylko sprawdzenie formalne, co jest szybsze, ale nie da streszczenia ani listy przepisów. W polu „AI model” wybierasz model. Przy każdym widać względny koszt, szybkość i dokładność, a „Compare models” pokazuje porównanie na tym samym dokumencie testowym.

![Porównanie modeli](img/zrzuty/24_porownanie_modeli.png)

*Rys. 13. Ustawienia anonimizacji i rozwinięte porównanie modeli AI.*

Na koniec kliknij „Analyze documents”.

## 5. Przetwarzanie

Po kliknięciu „Analyze documents” aplikacja przechodzi do ekranu „Legal Analysis”, na którym widać postęp bieżącego dokumentu.

![Ekran przetwarzania](img/zrzuty/25_przetwarzanie.png){.narrow}

*Rys. 14. Analiza umowy na etapie Azure OCR. Drugi dokument czeka w kolejce.*

Analiza ma cztery etapy:

1. **„Local OCR”.** Serwer CerberDoc odczytuje tekst dokumentu, żeby znaleźć dane osobowe.
2. **„Anonymization”.** Znalezione dane są zakrywane czarnymi polami z opisem, na przykład `[UTAJNIONO: PESEL]`.
3. **„Azure OCR”.** Zamaskowany obraz trafia do usługi rozpoznawania tekstu w chmurze Azure.
4. **„Legal analysis”.** Model językowy przygotowuje streszczenie, uwagi i listę przepisów. Etap jest pomijany, gdy analiza AI jest wyłączona.

Pod etapami widać procent postępu, a po rozpoznaniu typu także wykryty typ dokumentu i pewność rozpoznania. Na jednym koncie w danej chwili trwa jedna analiza. Pozostałe dokumenty czekają w sekcji „Up next” z numerem w kolejce, a zakończone trafiają do sekcji „Finished”. Kliknięcie dokumentu na liście przełącza widok na niego.

Analiza jednostronicowego dokumentu trwa zwykle od kilkunastu sekund do minuty. Nie musisz czekać na tym ekranie: analiza toczy się na serwerze, a wynik znajdziesz później na pulpicie i w historii. Przycisk „Cancel” przerywa analizę. Jeśli coś pójdzie nie tak, pojawi się komunikat o błędzie i przycisk „Try again”.

Gdy analizujesz jeden dokument, wynik otwiera się sam chwilę po zakończeniu. Przy kilku dokumentach użyj przycisku „View results”.

## 6. Wyniki analizy

Ekran „Analysis details” zbiera wszystko, co aplikacja ustaliła o dokumencie.

![Wyniki analizy faktury](img/zrzuty/28_wyniki.png)

*Rys. 15. Górna część wyników analizy faktury.*

Pod tytułem jest typ dokumentu albo nazwa własnego profilu, status i model AI użyty w analizie. Przyciski u góry pozwalają pobrać raport PDF („Download Report”), usunąć analizę („Delete”), zobaczyć rozpoznany tekst („View Extracted Text”) i rozpocząć nową analizę. Pod nimi jest data oraz identyfikatory dokumentu i analizy, które kopiuje się kliknięciem.

Karta „Analysis Settings” przypomina, z jakimi ustawieniami wykonano analizę: model AI i kategorie anonimizowanych danych.

### 6.1. Kompletność formalna

Karta „Document Completeness” pokazuje wynik sprawdzenia formalnego według profilu. Na górze jest krótka ocena i liczba znalezionych braków („Issues found”) oraz elementów do ręcznego sprawdzenia („Manual review”). Niżej są karty poszczególnych sprawdzeń z polskimi nazwami elementów dokumentu.

![Kompletność formalna](img/zrzuty/29_kompletnosc.png){.narrow}

*Rys. 16. Kompletność formalna umowy sprawdzonej własnym profilem. Rozwinięty fragment wskazuje, gdzie brakuje danych.*

| Oznaczenie | Znaczenie |
|---|---|
| „Passed” | element jest w dokumencie i spełnia wymagania |
| „Issue found” | elementu brakuje albo jest niepoprawny, na przykład data nie istnieje |
| „Manual review” | aplikacja nie mogła tego rozstrzygnąć, na przykład podpisu, pola zamaskowanego albo nieczytelnego fragmentu, więc trzeba to sprawdzić samemu |
| „Not required” | sprawdzenie nie dotyczy tego dokumentu |
| „Unavailable” | sprawdzenia nie dało się wykonać |

Spełnione sprawdzenia są zwinięte pod „Other checks”. „View document fragment” pokazuje, na której stronie i w którym miejscu jest dany element. Kliknięcie karty zaznacza to miejsce na podglądzie dokumentu.

### 6.2. Uwagi AI

Karta „Issues Found” z oznaczeniem „Artificial Intelligence” zawiera uwagi przygotowane przez model językowy. Każda uwaga ma poziom ważności (krytyczny, wysoki, średni, niski albo informacyjny), numer strony i cytat z dokumentu, którego dotyczy. Uwagi możesz przeszukiwać i filtrować zakładkami według ważności.

![Uwagi AI](img/zrzuty/30_uwagi.png){.narrow}

*Rys. 17. Uwagi do faktury, między innymi brak kwoty podatku VAT i różnica w kwocie do zapłaty.*

Kliknięcie uwagi przenosi do miejsca w dokumencie, którego dotyczy, i otwiera okienko z jej treścią. Przyciskami „Previous” i „Next” przechodzisz między uwagami, a klawiszem Esc zamykasz okienko.

![Uwaga na podglądzie dokumentu](img/zrzuty/34_uwaga_na_podgladzie.png)

*Rys. 18. Uwaga wybrana z listy i zaznaczona na podglądzie strony.*

Poniżej uwag jest karta „Applicable Laws” z przepisami, które mają zastosowanie do dokumentu, a po prawej stronie karta „Summary” z krótkim streszczeniem. Obie karty pojawiają się tylko wtedy, gdy analiza AI była włączona.

![Przepisy](img/zrzuty/31_przepisy.png){.narrow}

*Rys. 19. Przepisy wskazane dla faktury.*

### 6.3. Podgląd dokumentu

Karta „Document Preview” pokazuje strony dokumentu z kolorowymi zaznaczeniami uwag. Kolor ramki odpowiada ważności uwagi, zgodnie z legendą pod podglądem. Przełącznik „Redacted” pokazuje stronę w takiej postaci, w jakiej trafiła do Azure, czyli z maskami. „Original” pokazuje oryginał, który widzisz tylko Ty. „Download original” pobiera wgrany plik.

![Podgląd z maskami](img/zrzuty/32_podglad_maski.png){.narrow}

*Rys. 20. Podgląd umowy w wersji zamaskowanej. Dane osobowe zastąpiono opisami, a treść paragrafów pozostała czytelna.*

Anonimizacja działa także na dokumentach wypełnionych odręcznie, ale pismo odręczne jest trudniejsze do odczytania niż druk. Przy takich dokumentach warto przejrzeć wersję zamaskowaną i sprawdzić, czy nic nie zostało pominięte.

![Umowa wypełniona odręcznie](img/zrzuty/38_odreczna.png)

*Rys. 21. Umowa wypełniona odręcznie: po lewej wersja wysłana do Azure, po prawej oryginał.*

### 6.4. Typ dokumentu

Jeżeli aplikacja nie rozpoznała typu dokumentu z wystarczającą pewnością, pod tytułem pojawi się komunikat „The document type was not recognized. Which type is it?”, a kompletność formalna poprosi o wybór typu.

![Nierozpoznany typ dokumentu](img/zrzuty/36_nieznany_typ.png)

*Rys. 22. Pełnomocnictwo, którego typ nie został rozpoznany.*

Kliknij „Choose type” albo „Change type”, wybierz typ z listy i kliknij „Save and analyze again”. Aplikacja wykona nową analizę z tymi samymi ustawieniami. Poprzedni wynik zostaje w historii, więc możesz je porównać. Tak samo poprawisz typ rozpoznany błędnie.

![Zmiana typu dokumentu](img/zrzuty/37_zmiana_typu.png)

*Rys. 23. Wybór typu i ponowna analiza.*

### 6.5. Raport PDF

Przycisk „Download Report” pobiera raport z analizy w formacie PDF. Raport zawiera dane dokumentu, tabelę kompletności formalnej, streszczenie, listę uwag z ważnością i cytatami, przepisy oraz podgląd stron z ponumerowanymi zaznaczeniami. Numery w raporcie odpowiadają numerom na podglądzie, dzięki czemu łatwo znaleźć każdą uwagę w dokumencie. Raport można wydrukować albo przekazać dalej.

![Raport PDF](img/raport_pdf.png)

*Rys. 24. Pierwsza i ostatnia strona raportu PDF z analizy umowy.*

### 6.6. Rozpoznany tekst

„View Extracted Text” pokazuje tekst odczytany przez Azure: liczbę stron i słów, pełny tekst z przyciskiem „Copy” oraz podział na strony i akapity. W miejscu danych osobowych są etykiety `[UTAJNIONO: ...]`, co potwierdza, że usługa w chmurze nie widziała tych danych. Sekcja „Raw OCR” zawiera dane techniczne i zwykle nie jest potrzebna.

![Rozpoznany tekst](img/zrzuty/35_tekst_ocr.png)

*Rys. 25. Tekst umowy odczytany przez Azure, z etykietami w miejscu danych osobowych.*

## 7. Własne profile reguł

Wbudowane profile sprawdzają typowe elementy dokumentów. Jeżeli w Twojej firmie umowy muszą mieć coś więcej, na przykład kwotę wynagrodzenia albo numer zamówienia w określonym formacie, możesz ułożyć własny profil. Kliknij „Custom profiles” na pulpicie albo w menu, a potem „New custom profile”.

![Edytor profilu](img/zrzuty/17_profil_katalog.png)

*Rys. 26. Edytor profilu. Po prawej katalog gotowych sprawdzeń.*

### 7.1. Nazwa i reguły

W sekcji „Profile details” podaj nazwę profilu i opcjonalnie opis. Profil może mieć do 40 reguł. Reguły dodajesz na dwa sposoby:

1. **Z katalogu.** Po prawej stronie są „Common checks”, czyli sprawdzenia wspólne dla wielu dokumentów, oraz „Built-in rule catalogue” z regułami każdego wbudowanego profilu. Przycisk „+” dodaje jedną regułę, „Copy all checks” wszystkie reguły danego typu. Możesz też skopiować reguły z profili zapisanych wcześniej.
2. **Własna reguła.** Przycisk „Add custom rule” dodaje pustą regułę do uzupełnienia.

Każdą regułę z katalogu można potem zmienić: nazwę, pole do sprawdzenia, wymagany format, komunikat i wagę. Waga „Required” oznacza brak, który obniża ocenę dokumentu, a „Warning” tylko ostrzeżenie.

![Reguła z katalogu](img/zrzuty/18_profil_regula_wbudowana.png)

*Rys. 27. Reguła sprawdzająca datę zawarcia umowy, dodana z katalogu.*

### 7.2. Reguła wygenerowana przez AI

Zamiast ustawiać warunki ręcznie, możesz opisać regułę zwykłym językiem w polu „Describe the rule”, na przykład „Umowa musi zawierać kwotę wynagrodzenia w złotych”, i kliknąć „Generate with AI”. Model zamieni opis na warunki, które pojawią się w sekcji „Rule conditions”. Możesz je poprawić ręcznie: wybrać, czy mają być spełnione wszystkie („Match all”), czy wystarczy jeden („Match any”), i zmienić frazy albo wyrażenia regularne.

Przed zapisaniem sprawdź regułę przyciskiem „Test rule”. Wpisz przykładowy tekst, który powinien przejść, i taki, który nie powinien, a potem kliknij „Run test”.

![Reguła wygenerowana przez AI](img/zrzuty/19_profil_regula_ai.png)

*Rys. 28. Reguła „Kwota wynagrodzenia” wygenerowana z opisu i sprawdzona na dwóch przykładach.*

Reguła zaczyna działać dopiero po kliknięciu „Save profile”. Wygenerować można do 10 reguł na minutę.

### 7.3. Lista profili

Zapisane profile są na liście „Saved profiles”. Przycisk „Edit” otwiera edytor, a „Delete” usuwa profil na stałe. Analizy wykonane wcześniej z tym profilem zostają w historii bez zmian. Żeby użyć profilu, wybierz go w kolumnie „Validation profile” przy dodawaniu dokumentu (rozdział 4.2).

![Lista własnych profili](img/zrzuty/20_profile_lista.png)

*Rys. 29. Lista zapisanych profili.*

## 8. Historia analiz

Ekran „Analysis history” zawiera wszystkie Twoje analizy, od najnowszej. Dla każdej widać nazwę pliku z identyfikatorem, datę, profil albo typ dokumentu i status.

![Historia analiz](img/zrzuty/27_historia.png)

*Rys. 30. Historia analiz. Pełnomocnictwo występuje dwa razy, bo zostało przeanalizowane ponownie po zmianie typu.*

Pole „Search by document name or ID...” filtruje listę po nazwie pliku, identyfikatorze, statusie albo profilu. „View” otwiera wynik, a krzyżyk usuwa analizę po potwierdzeniu. Usunięcia nie da się cofnąć. Sam plik zostaje na koncie i możesz go wybrać ponownie z listy „Previously uploaded” przy nowej analizie.

## 9. Konto

Ekran „Account details” otworzysz z menu. Możesz tam zmienić imię, nazwisko i nazwę firmy, a potem kliknąć „Save changes”. Adresu e-mail i roli nie da się zmienić samodzielnie.

![Dane konta](img/zrzuty/13_konto.png)

*Rys. 31. Dane konta i zmiana hasła.*

Żeby zmienić hasło, wpisz obecne hasło, dwa razy nowe i kliknij „Change password”. Zostaniesz wylogowany na wszystkich innych urządzeniach. Jeżeli chcesz zmienić adres e-mail albo usunąć konto, napisz do nas przez formularz kontaktowy.

## 10. Kontakt, regulamin i polityka prywatności

Formularz „Contact us” jest dostępny z menu i ze strony logowania, także bez konta. Podaj adres e-mail, opcjonalnie imię i temat oraz wiadomość od 10 do 5000 znaków. Z jednego adresu IP można wysłać trzy wiadomości dziennie.

![Formularz kontaktowy](img/zrzuty/14_kontakt.png)

*Rys. 32. Formularz kontaktowy.*

Regulamin („Terms of Service”) i polityka prywatności („Privacy Policy”) są dostępne z menu, ze strony logowania i z formularza rejestracji. Polityka prywatności opisuje, jakie dane przetwarza aplikacja, w jakim celu i jak długo je przechowuje.

## 11. Rozwiązywanie problemów

| Problem | Co zrobić |
|---|---|
| Nie przychodzi e-mail z linkiem | Sprawdź folder spam. Na ekranie logowania albo po rejestracji kliknij „Send a new link”. |
| „This link does not work” albo „Link is no longer valid” | Link wygasł albo został już użyty. Poproś o nowy na tym samym ekranie. |
| „Invalid email or password” | Sprawdź adres i hasło. Jeśli nie pamiętasz hasła, użyj „Forgot your password?”. |
| „Too many requests” | Odczekaj chwilę. Logowanie, rejestracja i wysyłanie linków mają limity na adres IP. |
| Analiza czeka w kolejce | Na Twoim koncie trwa inna analiza. Kolejna wystartuje sama, gdy poprzednia się skończy. |
| „Processing failed” | Kliknij „Try again” na ekranie przetwarzania. Jeśli błąd się powtarza, sprawdź, czy plik się otwiera i ma mniej niż 20 MB. |
| Typ dokumentu rozpoznany źle | Na ekranie wyników użyj „Change type” i uruchom analizę ponownie. |
| Uwaga „Manual review” | Aplikacja nie mogła rozstrzygnąć tego elementu, na przykład dlatego, że był zamaskowany albo nieczytelny. Sprawdź go w podglądzie. |
| Nieczytelne pismo odręczne | Zeskanuj dokument w lepszej jakości, najlepiej 300 dpi, równo i bez cieni. |
