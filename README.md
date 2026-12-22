# BalconyRat — Szczury na balkonie

[Polski](https://tomaszjader.github.io/balcony-rat/) · [English](https://tomaszjader.github.io/balcony-rat/en/) · [简体中文](https://tomaszjader.github.io/balcony-rat/zh/)

Rudy i Pieprz tropią miętę na warszawskim balkonie. Fikcyjna opowieść z serii BalconyFarm, BalconyCow, BalconyPig, BalconyCat i BalconyCapybara. Strona zachowuje dwa oryginalne kadry i poradnik przed adopcją.

- Przewijanie steruje wyciszonym filmem w obie strony. „Posłuchaj” odtwarza go z dźwiękiem. Przy ograniczeniu ruchu film jest pobierany na żądanie, a ujęcie z tunelem pozostaje nieruchome.
- Kalkulator mnoży długość tunelu przez liczbę przejść i rund. Wynik przelicza z centymetrów na metry. To zabawa matematyczna, nie zalecenie dotyczące aktywności zwierząt.
- Minutnik można wstrzymać i wznowić. Zmiana czasu, przeładowanie strony i zmiana języka resetują odliczanie. Po zakończeniu rundy na stronie pojawia się komunikat.
- Formularz otwiera aplikację pocztową lub kopiuje treść z podpisem. O wysłaniu wiadomości decyduje odwiedzający.
- Ilustracje AI pochodzą z pierwotnego projektu. Film z dźwiękiem powstał w Higgsfieldzie na podstawie obrazu rats.webp. Multimedia i czcionki DM Sans i Fraunces z licencjami OFL są w katalogu assets.

## Podgląd lokalny

Uruchom `python3 -m http.server 8000` w katalogu repozytorium i otwórz `http://localhost:8000`.

## Hosting

GitHub Pages korzysta z workflow w `.github/workflows/pages.yml`. Po zmianie gałęzi `main` GitHub Actions publikuje trzy pliki HTML i katalog `assets`. Netlify korzysta z `netlify.toml` i nie wymaga polecenia budowania.

