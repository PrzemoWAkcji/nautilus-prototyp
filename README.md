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
