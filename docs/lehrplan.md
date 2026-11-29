# Lehrplan-Format

Der Lehrplan steckt nicht im Programmcode, sondern in Datenpaketen: ein Paket pro Bundesland, das jede Person ohne Programmierkenntnisse ergänzen kann. Nordrhein-Westfalen ist das erste Paket.

## Aufbau

Jedes Lernziel hängt an fünf Ebenen.

```mermaid
flowchart TD
    a["Bundesland<br/>z. B. Nordrhein-Westfalen"] --> b["Schulform<br/>z. B. Gymnasium"]
    b --> c["Fach<br/>z. B. Mathematik"]
    c --> d["Stufe<br/>z. B. Erprobungsstufe (Klassen 5 und 6)"]
    d --> e["Bereich<br/>z. B. Arithmetik und Algebra"]
    e --> f["Lernziel<br/>z. B. Kann Brüche mit gleichem Nenner addieren"]
```

Ein neues Bundesland oder Fach ergänzt nur Einträge auf diesen Ebenen; am Programm ändert sich nichts.

Die Ebene „Stufe“ folgt den amtlichen Vorgaben. Die NRW-Kernlehrpläne legen Erwartungen nicht pro Klasse fest, sondern zum Ende von Abschnitten. Im Kernlehrplan Deutsch für das Gymnasium (Heft 3409, siehe [BASS-Übersicht](https://bass.schule.nrw/Inhalt/18579.htm)) sind das das Ende der Erprobungsstufe und danach eine erste und eine zweite Stufe bis zum Ende der Sekundarstufe I. Lernspur zeigt einem Kind die Stufe, in der seine Klasse liegt, und auf Wunsch die Stufen davor.

## Fächer in Nordrhein-Westfalen

| Schulform | Klassen | Fächer | Quelle |
| --- | --- | --- | --- |
| Grundschule | 1 bis 4 | Deutsch, Mathematik, Sachunterricht, Englisch, Kunst, Musik, Sport, Evangelische Religionslehre, Katholische Religionslehre, Praktische Philosophie | [BASS 15-1, Lehrpläne Primarstufe](https://bass.schule.nrw/Inhalt/19449.htm) |
| Realschule | 5 bis 10 | Deutsch, Mathematik, Englisch, Gesellschaftslehre (Geschichte, Erdkunde, Politik, Wirtschaft), Naturwissenschaften (Biologie, Chemie, Physik), Informatik, Kunst, Musik, Textilgestaltung, Religionslehre oder Praktische Philosophie, Sport, Wahlpflichtfach ab Klasse 7 | [Stundentafel Realschule, APO-S I Anlage 2](https://recht.nrw.de/system/files/BA/21864-53796-sgv_223_20121102_1_anlage2.pdf) |
| Gymnasium (G9) | 5 bis 10 | Deutsch, Mathematik, Englisch, zweite Fremdsprache, Gesellschaftslehre (Erdkunde, Geschichte, Wirtschaft-Politik), Naturwissenschaften (Biologie, Chemie, Physik), Informatik, Kunst, Musik, Religionslehre oder Praktische Philosophie, Sport, Wahlpflichtunterricht ab Klasse 9 | [Schulministerium NRW, Sekundarstufe I G9](https://www.schulministerium.nrw/sekundarstufe-i-g9) |

Die Grundschullehrpläne stammen von 2021 und gelten für Kinder, die ab dem Schuljahr 2022/2023 eingeschult wurden ([Schulministerium NRW](https://www.schulministerium.nrw/04082021-neue-lehrplaene-fuer-die-primarstufe)). Maßgeblich für alle Angaben ist der [Lehrplannavigator NRW](https://www.lehrplannavigator.nrw.de).

## Tiefe in Version 1

Alle Fächer der drei Schulformen sind von Anfang an auswählbar, aber nicht alle gleich tief ausgearbeitet.

| Tiefe | Fächer | Inhalt |
| --- | --- | --- |
| Voll ausgearbeitet | Deutsch, Mathematik, Englisch in allen drei Schulformen | Stufen, Bereiche und einzelne Lernziele |
| Gerüst | Alle übrigen Fächer | Fach und Klassenbänder; Bereiche und Lernziele ergänzt man selbst oder sie kommen später als Beitrag |

Der Grund ist Qualität: Ein vollständiger Satz Lernziele für alle Fächer umfasst mehrere tausend Einträge, und ein falsches Lernziel schadet mehr als ein fehlendes. Nachhilfe dreht sich außerdem meist um die drei Kernfächer.

## Formulierung und Quellen

- Lernziele stehen in eigenen, kurzen Worten, die auch Eltern verstehen, zum Beispiel „Kann Brüche mit gleichem Nenner addieren“.
- Ein Lernziel beschreibt genau eine beobachtbare Fähigkeit und beginnt mit „Kann …“ oder „Kennt …“.
- Jedes Lernziel verweist auf den amtlichen Lehrplan mit Titel, Abschnitt und Link.
- Amtliche Texte werden nicht kopiert.
- Jede Fachdatei sagt, ob sie gegen das amtliche Dokument gelesen wurde. Den Stand aller Dateien zeigt das [Prüfprotokoll](lehrplan-pruefung.md); offene Dateien kennzeichnet die App mit einem Hinweis.

## Regeln für das Datenpaket

- Ein Ordner pro Bundesland (`curricula/de-nw/`), darin eine Übersichtsdatei und eine Datei pro Schulform und Fach.
- Jedes Lernziel hat eine feste Kennung, die sich nie ändert. So bleibt der Fortschritt eines Kindes erhalten, wenn das Paket aktualisiert wird.
- Veraltete Lernziele werden als „abgelöst“ markiert und nicht gelöscht.
- Jedes Paket trägt eine Versionsnummer und das Datum der amtlichen Fassung.
- Ein Prüfskript (`npm run validate:curricula`) weist fehlerhafte Pakete automatisch zurück: doppelte Kennungen, fehlende Quellen, unbekannte Stufen.
- Eigene Lernziele einer Nutzerin liegen in ihren Daten und nicht im Paket.

## Dateiaufbau

Den genauen Aufbau mit Beispielen beschreibt [curricula/schema/README.md](../curricula/schema/README.md).

```text
curricula/
  schema/README.md           Formatbeschreibung der Pakete
  de-nw/
    manifest.json            Paketversion, Schulformen, Fächer
    grundschule/
      mathematik.json        Quelle, Prüfstand, Stufen, Bereiche und Lernziele eines Fachs
      deutsch.json
    realschule/
      ...
    gymnasium/
      ...
```

## Einen Lehrplan beitragen

Die Schritt-für-Schritt-Anleitung steht in [CONTRIBUTING.md](../CONTRIBUTING.md). Kurz:

1. Im [Lehrplannavigator](https://www.lehrplannavigator.nrw.de) oder dem Portal des eigenen Bundeslandes den amtlichen Lehrplan öffnen.
2. Die Datei des Fachs nach Vorlage ausfüllen, mit eigenen Formulierungen und Quelle je Lernziel.
3. Das Prüfskript laufen lassen.
4. Als Änderungsvorschlag einreichen. Eine zweite Person liest gegen den amtlichen Text.
