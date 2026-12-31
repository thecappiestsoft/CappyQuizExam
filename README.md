# CappyQuizExam

🌐 **Opis, zrzuty ekranu i wskazówki dla nauczycieli:** [CappyQuizExam na CappySoft.pl](https://cappysoft.pl/2026/12/25/cappyquizexam/)

**Trener części pisemnej egzaminów INF.03 i INF.04.** Własne pytania, wyjaśnienie przy każdej odpowiedzi, powtórki, plan do dnia egzaminu, Fabryka pułapek i głosowanie na żywo w klasie. Działa w przeglądarce, bez konta i instalacji, po polsku i angielsku. Poza lekcją na żywo nie potrzebuje internetu.

Nieoficjalna pomoc naukowa, niezwiązana z CKE ani OKE. Pytania nie pochodzą z arkuszy.

**Uruchomienie:** otwórz `index.html` albo jednoplikową wersję `dist/CappyQuizExam.html`.

## Baza pytań

| | INF.03 | INF.04 |
| --- | --- | --- |
| Pytania razem | **326** | **304** |
| w tym tylko dla tej kwalifikacji | 249 | 227 |
| w tym wspólne (BHP, podstawy informatyki, język zawodowy) | 77 | 77 |

Różnych pytań jest 553. Do tego 30 szablonów, które losują liczby (systemy liczbowe, pętle, model pudełkowy, LEFT JOIN…), a pułapki liczą z typowych błędów. Każde pytanie ma trzy pułapki z wyjaśnieniem i odnośnik do lekcji CappyPasta lub do źródła.

## Tryby

- **Egzamin próbny**: 40 pytań, 60 minut, próg 20, karta odpowiedzi jako mapa pytań. Odświeżenie strony nie kasuje próby. Można wydłużyć czas.
- **Szybka dziesiątka** i **trening działu**: wyjaśnienie od razu.
- **Powtórki**: błąd wraca po 1, 3 i 7 dniach. Trzy dobre powtórki z rzędu kończą sprawę.
- **Plan**: przydział na każdy dzień do egzaminu. Opuszczony dzień nic nie psuje.
- **Raport**: działy, czas, zmiany odpowiedzi, omówienie wszystkich pytań.
- **Fabryka pułapek**: własne pytania z kontrolą jakości, wymiana linkiem lub plikiem, wynik autora.

## Dla nauczyciela

- **Na żywo**: pytanie na rzutniku, odpowiedzi z telefonów. Pojedynek, drużyny, narada z drugą odpowiedzią i wspólna Fabryka, w której nic od uczniów nie trafia na rzutnik bez zgody. Szczegóły: [docs/klasa.md](docs/klasa.md).
- **Mapa klasy** z plików uczniów: działy, próbne egzaminy, najczęstsze pułapki.
- **Zestaw i wydruk**: dwa warianty, karta odpowiedzi i klucz. Ten sam numer zawsze daje te same pytania, także z linku.
- **Proporcje** działów do zmiany.

Lekcja na żywo wymaga internetu i otwartej karty prowadzącego. Pośredniczą publiczne serwery, które widzą adresy IP, ale nie treść; filtr szkolny może je blokować. Telefony wchodzą na `…/CappyQuizExam/klasa/`, więc strona musi być opublikowana.

## Co jest pewne, a co założone

Pewne ([CKE](https://cke.gov.pl/images/_EGZAMIN_ZAWODOWY/Formula_2019/Informatory/technik_programista.pdf), [OKE Warszawa](https://egzaminy.gov.pl/okewarszawa/egzamin-zawodowy/formula-2019/o-egzaminie)): 40 zadań zamkniętych, 60 minut, 50% do zaliczenia.

**Założenie:** liczba zadań z działu. CKE jej nie podaje, więc wynika z minimalnych godzin w podstawie programowej (Dz.U. 2019 poz. 991). Obliczenia i źródła: [docs/plan.md](docs/plan.md).

## Budowa

Czysty HTML, CSS i JavaScript, bez bibliotek. Pytania są w `content/*.txt`, a `js/bank.js` powstaje z nich automatycznie.

```
node tools/build.js          content/*.txt → js/bank.js
node tools/test.js           pytania, losowanie, powtórki, plan, pliki, reguły klasowe
node tools/check-code.js     uruchamia kod z pytań: JS, PHP, Python, SQL, HTML/CSS, C#, C++, Java
node tools/bundle.js         dist/CappyQuizExam.html i dist/klasa.html
node tools/browser-test.js   Chrome lub Edge: nauka, panele, lekcja z czterema telefonami
```

`check-code.js` potrzebuje zainstalowanych języków. Bazę MariaDB uruchamia osobno, we własnym folderze tymczasowym. Przy pytaniach typu „które polecenie…” wykonuje wszystkie cztery odpowiedzi i sprawdza, że tylko poprawna daje podany wynik.

### Format pytań

```
= sql                                      dział
@ Bazy-Danych/like                         lekcja (albo https://adres|tytuł PL|tytuł EN)
? Pytanie po polsku ¦ Question in English
~sql                                       kod (~js! = wynik kodu musi równać się odpowiedzi)
SELECT …
~
+ poprawna ¦ correct § dlaczego ¦ why
- pułapka ¦ trap § dlaczego kusi i co jest nie tak ¦ why it is wrong      (trzy razy)
%sql $ => oczekiwany wynik                 test: w miejsce $ wchodzi każda odpowiedź
```

Kopię `js/kapi-room.js` zmienia się tylko w repozytorium CappyRoom. Licencja MIT. © 2026 [CappySoft.pl](https://cappysoft.pl)

## Program na Windows, macOS i Linux

Gotowe wersje, które działają bez internetu i przeglądarki, są w [wydaniach](https://github.com/thecappiestsoft/CappyQuizExam/releases/latest). Nie mają płatnego podpisu, więc przy pierwszym uruchomieniu system pokaże ostrzeżenie.

Buduje je GitHub Actions z folderu [`desktop/`](desktop): podnieś wersję w `desktop/package.json`, scal zmianę i dodaj tag z tym samym numerem, np. `v1.0.1`. Paczki trafią do szkicu wydania.
