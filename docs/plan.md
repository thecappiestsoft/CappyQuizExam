# CappyQuizExam – plan (22.12.2026)

Trener części pisemnej egzaminów INF.03 i INF.04. Nieoficjalny, niezwiązany z CKE.

## 1. Co wiemy o egzaminie

| Fakt | Źródło |
| --- | --- |
| 40 zadań zamkniętych, 4 odpowiedzi, 1 poprawna, 60 minut, komputer (SIOEZ) | [OKE Warszawa, O egzaminie, formuła 2019](https://egzaminy.gov.pl/okewarszawa/egzamin-zawodowy/formula-2019/o-egzaminie), [informator CKE, technik programista, akt. 25.08.2022](https://cke.gov.pl/images/_EGZAMIN_ZAWODOWY/Formula_2019/Informatory/technik_programista.pdf) |
| Zadania są losowane z bazy CKE **osobno dla każdej osoby** | OKE Warszawa, jw. (w pomyśle było to jeszcze niewiadomą) |
| Próg 50%, czyli 20 z 40 | informator CKE |
| Efekty kształcenia i minimalne godziny jednostek | podstawa programowa, Dz.U. 2019 poz. 991: [technik informatyk](https://zse.olsztyn.eu/wp-content/uploads/2025/05/Podstawa-programowa-technik-informatyk-351203.pdf), [technik programista](https://zse.olsztyn.eu/wp-content/uploads/2025/05/Podstawa-programowa-technik-programista-351406.pdf) |

**Założenie:** CKE nie podaje, ile zadań przypada na jednostkę. Proporcje liczymy z minimalnych godzin (40 × godziny / suma), a potem zaokrąglamy. Kompetencje społeczne nie mają godzin, więc dostają około jednego zadania razem z językiem zawodowym. Podział wewnątrz jednostki (np. JS i PHP po równo) to nasza decyzja. Wszystko jest w `js/sections.js`, a nauczyciel może zmienić liczby w aplikacji.

| INF.03 | godz. | zadań | INF.04 | godz. | zadań |
| --- | --- | --- | --- | --- | --- |
| BHP | 30 | 2 | BHP | 15 | 1 |
| Podstawy informatyki | 30 | 2 | Podstawy informatyki | 30 | 1 |
| Strony: HTML 2, CSS 3, grafika/CMS/publikacja 2 | 90 | 7 | Projektowanie: algorytmy 2, projekt i wzorce 2 | 75 | 4 |
| Bazy: projekt 3, SQL 6, administracja 2 | 150 | 11 | Programowanie: język 3, obiektowość 4 | 150 | 7 |
| Programowanie: JS 7, PHP 7, środowisko i testy 1 | 210 | 15 | Desktop | 120 | 6 |
| Język zawodowy i zespół | 30 | 3 | Mobilne | 150 | 7 |
| | | | Zaawansowane webowe | 150 | 8 |
| | | | Testowanie i dokumentacja | 60 | 3 |
| | | | Język zawodowy i zespół | 60 | 3 |

## 2. Baza pytań

- Własne pytania, bez kopiowania z arkuszy CKE. Zakres lekcji i odnośniki pochodzą z kursów CappyPasta (wszystkie 13 repozytoriów: MIT). Kursy nie przechowują jawnych odpowiedzi i mają jedno wyjaśnienie na zadanie, a tu potrzebne jest osobne dla każdej pułapki, więc pytania powstają od nowa.
- Źródło: `content/*.txt`, prosty format tekstowy bez znaków ucieczki (opis w README). `tools/build.js` robi z niego `js/bank.js`.
- Każde pytanie: PL i EN, poprawna odpowiedź z wyjaśnieniem, trzy pułapki, każda z powodem „dlaczego ktoś mógł to wybrać i co jest nie tak”, odnośnik do lekcji.
- BHP, podstawy informatyki i język zawodowy mają w obu kwalifikacjach te same efekty, więc pytania są wspólne. Liczby podajemy z podziałem na wspólne i osobne.
- **Pytania z parametrami** (`js/gen.js`): systemy liczbowe, U2, jednostki, czas pobierania, pętle, modulo, specyficzność… Pułapki to wyniki typowych błędów, liczone, a nie losowe. Liczymy je osobno, jako szablony.

### Kontrola poprawności

1. `tools/test.js`: cztery różne odpowiedzi, jedna poprawna, komplet powodów i tłumaczeń, brak duplikatów, istniejący odnośnik do lekcji, poprawna nie wyróżnia się długością, a po tasowaniu także pozycją.
2. `tools/check-code.js`: pytania z kodem uruchamiane naprawdę – Node, PHP 8.2, Python 3.13, C# (.NET), SQL na MariaDB 10.4 (z XAMPP, osobny katalog danych i port), C++ (MSVC), Java, HTML/CSS w Chrome bez okna. Dla pytań „które polecenie…” uruchamiane są **wszystkie cztery** odpowiedzi i tylko poprawna może dać oczekiwany wynik.
3. Przegląd „adwokata pułapki”: przy każdej błędnej odpowiedzi pytanie, czy da się jej obronić. Treść ma wtedy zawężać („usuwa tabelę razem ze strukturą”).

## 3. Tryby

| Tryb | Zasada |
| --- | --- |
| Egzamin próbny | 40 pytań w proporcjach, 60 min, siatka, „wrócę do tego”, wynik po oddaniu. Odświeżenie strony nie kasuje próby |
| Szybka dziesiątka | 10 pytań, wyjaśnienie od razu, ok. 5 min |
| Trening działu | dowolny dział, najpierw nowe, potem najsłabsze |
| Powtórki | błąd wraca po 1, 3 i 7 dniach; trzy dobre z rzędu kończą powtórki, błąd zaczyna od nowa |
| Plan do egzaminu | data → dzienny przydział: powtórki + słabe działy ważone liczbą zadań na egzaminie, próbny egzamin co tydzień i 2 dni przed |
| Fabryka pułapek | trzy pułapki do pytania, kontrola jakości, zestaw do pliku lub linku, rozwiązywanie, wynik autora: ile osób wpadło w którą |
| Raport | zapas/brak do progu, działy, gdzie uciekł czas, zmiany odpowiedzi, pomyłki z powodami i lekcjami, historia |
| Wydruk | zestaw A4 w wariantach A/B, karta odpowiedzi, klucz; seed odtwarza zestaw |
| Panel nauczyciela | pliki uczniów → mapa klasy, najczęstsze pułapki, proporcje, zatwierdzanie pułapek |

Zasady gry: bez kar za błąd (na egzaminie ich nie ma), bez serii, które karzą za dzień przerwy, bez pośpiechu poza egzaminem. Nagrodą jest widoczny postęp w działach.

## 4. Wygląd

Karta odpowiedzi do czytnika optycznego: blady papier, różowy druk „znikający” dla skanera, czarne znaczniki przy krawędzi, zamalowane kółka A B C D. Kółko jest wspólnym elementem wszystkich ekranów, a znaczniki przy krawędzi pokazują postęp. Tryb nocny. Bez emoji.

## 5. Warstwa klasowa

Gotowa, na module CappyRoom 1.1.0: pojedynek, drużyny, narada i wspólna Fabryka. Opis: [klasa.md](klasa.md).

## 6. Kolejność

1. Format, budowanie i testy bazy → 2. pytania (wspólne, INF.03, INF.04) → 3. sprawdzanie kodu → 4. rdzeń i tryby → 5. Fabryka, nauczyciel, wydruk → 6. reguły klasowe → 7. README, dist, przegląd na komputerze i telefonie.
