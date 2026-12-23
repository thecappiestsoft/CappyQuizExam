CREATE TABLE autorzy (id INT PRIMARY KEY, imie VARCHAR(30), nazwisko VARCHAR(40), kraj CHAR(2)) ENGINE=InnoDB;
CREATE TABLE ksiazki (id INT AUTO_INCREMENT PRIMARY KEY, tytul VARCHAR(80) NOT NULL, autor_id INT, cena DECIMAL(6,2), rok INT, dzial VARCHAR(30), FOREIGN KEY (autor_id) REFERENCES autorzy(id)) ENGINE=InnoDB;
CREATE TABLE wypozyczenia (id INT AUTO_INCREMENT PRIMARY KEY, ksiazka_id INT, osoba VARCHAR(30), data_od DATE, data_do DATE NULL) ENGINE=InnoDB;
INSERT INTO autorzy VALUES (1,'Anna','Nowak','PL'),(2,'Jan','Kowal','PL'),(3,'Eva','Black','UK'),(4,'Piotr','Zima','PL');
INSERT INTO ksiazki VALUES (1,'HTML od zera',1,40,2020,'WWW'),(2,'CSS w praktyce',1,50,2022,'WWW'),(3,'SQL bez stresu',2,60,2021,'Bazy'),(4,'PHP i MySQL',2,80,2023,'WWW'),(5,'Python dla Ciebie',3,70,2023,'Programowanie'),(6,'Notatnik',NULL,10,2019,NULL);
INSERT INTO wypozyczenia VALUES (1,1,'Ola','2026-01-10','2026-01-20'),(2,1,'Jan','2026-02-01',NULL),(3,3,'Ola','2026-02-05',NULL),(4,5,'Ewa','2026-03-01','2026-03-15');
