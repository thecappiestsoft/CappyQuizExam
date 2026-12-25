# Głosowanie na żywo: jak to działa

| Plik | Rola |
| --- | --- |
| `js/live.js` | same reguły: stan + zdarzenie → nowy stan; bez sieci i bez ekranu |
| `js/room.js` | komputer prowadzącego: łączy reguły z CappyRoom, rysuje ekran na rzutnik |
| `js/phone.js`, `klasa/index.html` | telefon |
| `js/livecfg.js` | wspólne: nazwy drużyn, ustawienia pokoju, pytanie z widoku |
| `js/kapi-room.js` | niezmieniona kopia modułu CappyRoom 1.1.0 |

## Co gdzie jest

- **Pełny stan** (z poprawnymi odpowiedziami) jest tylko u prowadzącego, w `setHostData`. Dzięki temu gra wraca po odświeżeniu.
- **Do wszystkich** idzie wyłącznie `KQ.live.view()`. Przed odsłonięciem nie ma w nim poprawnej odpowiedzi, wyjaśnień, identyfikatora pytania ani rozkładu głosów.
- **Do jednej osoby** (`setData`): jej punkty, jej wybór i stan jej pytań. Do telefonu prowadzącego: pytania czekające na zgodę.
- **Strona telefonu nie wczytuje bazy pytań.** Dlatego jest osobna: w głównej aplikacji baza z odpowiedziami jest w pliku. Kto otworzy główną aplikację w drugiej karcie, może tam znaleźć pytanie z bazy. Tego nie da się zablokować, a pytań uczniów to nie dotyczy.

## Tryby

- **Pojedynek**: 100 punktów za dobrą odpowiedź, bez dodatku za szybkość.
- **Drużyny**: średnia na osobę, więc mniejsza drużyna nie traci.
- **Narada**: własna odpowiedź, rozmowa, druga odpowiedź. Liczy się druga, a na rzutniku widać obie.
- **Wspólna Fabryka**: każda osoba wysyła do 3 pytań. Automatyczna kontrola odrzuca niepełne, resztę zatwierdza prowadzący na swoim telefonie albo na komputerze po potwierdzeniu, że rzutnik jest wyłączony. Autor nie odpowiada na swoje pytanie. Dostaje 50 punktów za złapaną osobę (najwyżej 200) i 25 za każdą pułapkę, która kogoś skusiła, ale tylko gdy ktoś odpowiedział dobrze.

## Zdarzenia reguł

`people {list}`, `next`, `vote {id, pos}`, `close`, `again` (druga odpowiedź), `submit {id, trap}`, `judge {trap, ok, note}`, `end`. Zdarzenie nie na miejscu zwraca ten sam stan.

Test bez internetu: `node tools/broker.js` i adres z `?broker=18883` (działa tylko na localhost i z pliku). Cały przebieg: `node tools/browser-test.js pokoj`.
