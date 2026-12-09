# Prototyp nowej strony Fundacji Nautilus (nautilus.org.pl)

Stan 09.12.2026 – prototyp strony głównej (statyczny HTML, `index.html` + `fonts/`).

- Obecna strona: autorski CMS PHP (silnik „skynet” 6.6.17, PHP 8.3, nginx/Plesk), autor Marcin „szczygliś” Szczygliński. Nie WordPress. Brak robots.txt, sitemap.xml i JSON-LD.
- Koncepcja: przewijanie = zanurzenie (głębokościomierz jako nawigacja, strefy od powierzchni do dna), księżyc w bieżącej fazie nad linią wody, bioluminescencja poniżej 600 m, impuls sonaru przy numerze zgłoszeń.
- Kroje: Bona Nova (nagłówki/tekst) + Familjen Grotesk (UI), self-hosted, latin-ext.
- Lighthouse mobile: Perf 100, A11y 100, BP 100, SEO 66 (tylko przez celowy `noindex` prototypu).
- Placeholdery: `[DO UZUPEŁNIENIA: ...]` (zdjęcia, daty, formularz z RODO, og:image).

## Historia obecnej strony (Wayback Machine, sprawdzone 09.12.2026)
- Do 01.2017: starszy serwis. Od ok. 06.2017: obecny silnik „skynet” (ten sam autor), układ 3-kolumnowy z logo „Fundacja Nautilus” w nagłówku.
- 2019–02.2025: wersja bootstrap silnika 6.4.0. 02–03.2025: aktualizacja silnika do 6.6.17 i odświeżone CSS – wygląd i układ praktycznie bez zmian.
- Na serwerze CSS z 19.03.2026, jQuery 3.7.1 z 21.10.2026 → autor nadal na bieżąco utrzymuje stronę.
- Zrzuty porównawcze: shots/wb-2017.png, shots/wb-20250215073832.png, shots/obecna-2026.png.

## Prototyp – podstrony (09.12.2026)
- Struktura: `src/*.html` (źródła z docelowymi adresami URL) + `src/_head|_header|_footer.html` → `python3 build.py` składa gotowe pliki w katalogu głównym (linki spoza prototypu dostają `href="#"` i `data-docelowo`).
- Strony: `index.html`, `artykul.html` (NewsArticle, okruszki, pasek postępu czytania), `archiwum-ufo.html` (CollectionPage, działy z liczbą artykułów), `xxi-pietro.html` (formularz relacji/zgłoszenia – w prototypie nic nie wysyła), `o-fundacji.html` (AboutPage, dane z KRS, okręt drogowy, wsparcie).
- Style/skrypt wspólne: `assets/site.css`, `assets/site.js`.
- Lighthouse mobile (09.12.2026): Perf 93–100, A11y 100, BP 100 na wszystkich; SEO 66 tylko przez `noindex` prototypu.
- Decyzja 09.12.2026: docelowa platforma WordPress (motyw własny).

## Wersja 2 – „z duszą” (09.12.2026)
Po uwadze Przemka („bez życia”) strona przebudowana wokół podróży okrętem w głąb:
- powierzchnia: nocne niebo z migoczącymi gwiazdami (canvas), Księżyc w bieżącej fazie z odbiciem na wodzie, co kilkanaście sekund przelatuje „nieznane światło” – kliknięcie prowadzi do zgłoszenia;
- instrumenty okrętu (HUD): mosiężny głębokościomierz ze wskazówką, temperatura i ciśnienie zmieniające się z głębokością, nawigacja po strefach, przycisk „Dźwięk głębin” (WebAudio: szum głębin + ping sonaru, domyślnie wyłączony);
- morski śnieg i bioluminescencja (canvas, unosi się przy zanurzaniu), promienie światła przy powierzchni;
- najnowsze artykuły w mosiężnych iluminatorach, zgłoszenia w kadrze kamery (narożniki, REC), XXI Piętro jako listy na papierze ze stemplem, koło sterowe obracające się przy przewijaniu w Dzienniku;
- archiwum jako sonar – wiązka odsłania działy, kropki i lista podświetlają się nawzajem;
- meduzy przy pytaniach, na dnie reflektor (podąża za kursorem) odsłania wrak Nautilusa, kotwicę i żabnicę.
- Zdjęcia: prawdziwe z nautilus.org.pl (img/, WebP). Liczby artykułów w działach na stronie głównej = suma poddziałów z listy kategorii obecnej strony (do weryfikacji).
- Wszystkie animacje wyłączane przy `prefers-reduced-motion`; pętle działają tylko, gdy element jest na ekranie.
- Lighthouse mobile: Perf 99–100, A11y 100, BP 100 (SEO 66–69 tylko przez `noindex`).

## v3 (09.12.2026): oryginalne logo i elementy ze starej strony

- **Logo**: wektorowa rekonstrukcja oryginalnego znaku „Fundacja Nautilus” (z rastra 490 px starej strony, potrace) w `src/_logo.svg`, wstawiana przez `{{LOGO}}`. Talerz UFO to osobna ścieżka `.logo-ufo` i porusza się po najechaniu. Favicon (`favicon.svg`) i `apple-touch-icon.png` zrobione z tego samego znaku. **Przed wdrożeniem trzeba poprosić fundację o oryginalny plik wektorowy.**
- Przeniesione ze starej strony:
  - **Szalupa ratunkowa FN** (10 m): codzienny wykład; a „Dziś jest…” (data z JS) i cytat dnia są w pasku nad nagłówkiem, tak jak na starej stronie.
  - **Nautilus HD** (500 m): film z YouTube wczytywany dopiero po kliknięciu (youtube-nocookie, lokalny kadr). Do tego czasu nic nie trafia do Google, więc RODO jest zachowane.
  - **Projekty fundacji i Mapa zjawisk X-Files** (1800 m). Na podglądzie mapy są Emilcin, Wylatowo, Suwałki i Warszawa. [DO UZUPEŁNIENIA: punkty z pełnej mapy oraz opisy projektów].
  - **Pytania do FN**: ostatnie pytania czytelników i adres pytania@nautilus.org.pl.
  - „**Zapamiętajcie ten numer!**” pod numerem telefonu.
  - W nagłówku: **Wejście na pokład** (logowanie) i link **English**.
- Lighthouse mobile, strona główna: Perf 98, A11y 100, BP 100. SEO 69 wynika tylko z noindex prototypu.
- **Mapa zjawisk** (09.12.2026, wersja 2): stylizowana mapa nawigacyjna na papierze z dokładnymi granicami Polski i województw (dane: ppatrzyk/polska-geojson, uproszczone przez shapely). Ma siatkę współrzędnych, różę wiatrów i trasy z bazy fundacji. Plik generuje `mapa.py` (w narzędziach poza repo) do `src/_mapa.svg`, a build wstawia go przez `{{MAPA}}`. Na WordPressie punkty powinny pochodzić z bazy zgłoszeń.
- **Podstrona Artykuły** (`src/artykuly.html`, adres docelowy /artykuly, 09.12.2026). Zawiera 12 najnowszych prawdziwych artykułów ze starej strony: tytuły, zajawki, daty, liczby odczytów i zdjęcia (WebP w img/). Strona generuje się skryptem `gen_artykuly.py` (narzędzia poza repo). Ma wyszukiwarkę, główny tekst i dwa boczne, filtr działów (JS, działa w obrębie bieżącej strony), ranking „Najczęściej czytane” według odczytów i stronicowanie 1/335. **Przypisanie artykułów do działów jest robocze**: stara strona nie pokazuje kategorii przy artykule, więc trzeba je potwierdzić z fundacją.
- Wskaźnik głębokości ma podziałkę liczoną od maksymalnej głębokości danej strony. Wcześniej na krótszych podstronach etykiety się nakładały.
- **Kolejność strony głównej jak na starej stronie** (09.12.2026). Stara strona miała u góry pokaz slajdów w kolejności: Artykuł → XXI Piętro → Dziennik pokładowy → Nautilus HD → Zdjęcie dnia → FN24 → Pytania do FN. Pod nim były artykuły, a w bocznej kolumnie Echosonda, Film FN, Audycje, Recenzje i Szalupa. Nowa kolejność głębokości:
  - 50 m: artykuły
  - 120 m: XXI Piętro
  - 200 m: Dziennik
  - 350 m: Nautilus HD z archiwalnymi audycjami
  - 500 m: FN24 i zdjęcie dnia
  - 800 m: Pytania do FN i Echosonda (ankieta nr 473 z prawdziwymi wynikami; w prototypie głos liczy się tylko lokalnie)
  - 1000 m: Szalupa ratunkowa i Recenzje FN
  - 1800 m: Projekty i mapa
  - 2500 m: Archiwum
  - 3500 m: FAQ
  - 4000 m: Kontakt i wsparcie
- Pominięte celowo: lewe drzewo ponad 150 kategorii (zastępuje je sonar archiwum i strona Artykuły), blok „Najnowsze w serwisie” (dubluje sekcje) oraz Kajuta załogi (do ustalenia z fundacją).
- **Przekrój okrętu** (20 m, `#przekroj`, 09.12.2026): mapa wszystkich działów pod hasłem, odpowiednik zakładek slajdera ze starej strony. Działy są pogrupowane w 4 przedziały okrętu:
  - Czytelnia: Artykuły, Dziennik, Szalupa, Recenzje
  - Radiostacja: XXI Piętro, FN24, Zdjęcie dnia, Pytania do FN, Echosonda
  - Kabina projekcyjna: Nautilus HD, Audycje
  - Mostek: Projekty, Mapa zjawisk, Archiwum

  Przy każdym dziale jest najnowszy wpis i skok do sekcji. Na telefonie przedziały są zwartymi kartami. Przycisk „Zanurz się” prowadzi teraz do przekroju.
- **Menu „Działy”** (09.12.2026) na każdej podstronie: rozwijany panel z tymi samymi 4 przedziałami co przekrój okrętu. Zamyka się przez Esc, kliknięcie obok lub wybór linku, a na telefonie rozwija się w menu. Główne menu skrócone do: Działy, Artykuły, Historie czytelników, Filmy, O fundacji, Kontakt. W prototypie działy bez własnej podstrony prowadzą do swojej sekcji na stronie głównej (mapowanie w `build.py`).
