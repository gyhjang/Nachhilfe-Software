# Datenmodell

Im Mittelpunkt steht das Kind; alles andere hängt an ihm oder am Lehrplan.

## Objekte

| Objekt | Wichtige Felder | Hinweis |
| --- | --- | --- |
| Kind | Anzeigename oder Kürzel, Bundesland, Schulform, Klasse, Schuljahr, Schule (frei), Notiz, Status aktiv oder archiviert | Der Klarname ist nicht nötig; ein Kürzel genügt |
| Lerngruppe | Name, zugeordnete Kinder | Ein Kind kann in mehreren Gruppen sein |
| Fachbelegung | Kind, Fach, betreut seit, Zielnote (optional) | Legt fest, welche Fächer beim Kind erscheinen |
| Lernziel (aus dem Paket) | Kennung, Titel, Beschreibung, Stufe, Bereich, Quelle | Nur lesbar, kommt aus dem Lehrplan-Paket |
| Eigenes Lernziel | Titel, Beschreibung, Fach, Kind oder „für alle“ | Für Lücken, die im Lehrplan so nicht stehen |
| Lernstand | Kind, Lernziel, Stufe des Könnens, Datum, Notiz | Genau ein aktueller Stand je Kind und Lernziel |
| Lernstands-Verlauf | Lernstand, alter Wert, neuer Wert, Datum | Wird bei jeder Änderung automatisch geschrieben |
| Note | Kind, Fach, Wert, Tendenz, Art, Datum, Gewicht, Kommentar | Art: Klassenarbeit, Test, mündlich, Zeugnis, Sonstiges |
| Stunde | Kind, Datum, Dauer, Fach, verknüpfte Lernziele, Notiz, Hausaufgabe | Verknüpfte Lernziele lassen sich direkt aus der Stunde bewerten; Gruppenstunden folgen später |
| Notiz | Kind, Art (Notiz oder Einschätzung), Text, Datum, optional Bezug auf Fach | Freier Kommentar ohne Stunde oder Note; die Einschätzung ersetzt Noten in den Klassen 1 und 2 |
| Einstellungen | Farbmodus, Zeitpunkt der letzten Sicherung, gesehene Hinweise | Einmal pro Gerät |

```mermaid
erDiagram
    KIND ||--o{ FACHBELEGUNG : hat
    KIND ||--o{ LERNSTAND : hat
    KIND ||--o{ NOTE : bekommt
    KIND ||--o{ STUNDE : besucht
    KIND ||--o{ NOTIZ : hat
    KIND }o--o{ LERNGRUPPE : gehoert_zu
    LERNZIEL ||--o{ LERNSTAND : wird_bewertet_in
    LERNSTAND ||--o{ LERNSTANDS_VERLAUF : protokolliert
    STUNDE }o--o{ LERNZIEL : behandelt
```

## Regeln für alle Daten

- Jeder Eintrag hat eine zufällige eindeutige Kennung sowie Erstell- und Änderungsdatum.
- Archivieren blendet ein Kind aus, behält aber alles. Löschen entfernt das Kind mit allen Lernständen, Noten, Stunden und Notizen endgültig.
- Die Datenbank trägt eine Versionsnummer. Jede Änderung am Aufbau bringt eine Umstellung mit, die alte Daten automatisch übernimmt.
- Dieselben Prüfregeln gelten beim Speichern und beim Import einer Sicherungsdatei.
- Es gibt bewusst keine Felder für Gesundheit, Diagnosen oder Religion des Kindes.

## Lernstand

Lernspur hält zwei Dinge getrennt fest: was das Kind kann (Lernstand je Lernziel) und was die Schule bewertet hat (Noten).

Jedes Lernziel hat pro Kind eine von vier Stufen.

| Stufe | Bedeutung | Farbe |
| --- | --- | --- |
| Offen | Noch nicht behandelt oder noch nicht eingeschätzt | Grau |
| Angefangen | Thema ist eingeführt, klappt noch nicht | Orange |
| Mit Hilfe | Klappt mit Unterstützung oder mit Fehlern | Gelb |
| Sicher | Klappt selbstständig und wiederholt | Grün |

Die Stufen sind zusätzlich mit Symbol und Text gekennzeichnet, damit sie nicht nur über die Farbe erkennbar sind. Der Fortschritt eines Fachs ist der Anteil der Lernziele auf „Sicher“, dargestellt als gestapelter Balken über alle vier Stufen.

## Noten

- Skala 1 bis 6 mit Tendenz plus oder minus. Für den Durchschnitt zählt die Tendenz 0,3: Eine 2+ rechnet als 1,7, eine 2− als 2,3. Eine 1+ rechnet als 0,7; eine 6− gibt es nicht, sie zählt als 6.
- Jede Note hat ein Gewicht, voreingestellt 1. Der Durchschnitt je Fach ist gewichtet und lässt sich auf ein Halbjahr eingrenzen.
- Zeugnisnoten werden angezeigt, fließen aber nicht in den Durchschnitt ein.
- In den Klassen 1 und 2 ist die Noteneingabe standardmäßig aus, weil die Schuleingangsphase in NRW ohne Noten bewertet wird ([Ausbildungsordnung Grundschule, § 5](https://recht.nrw.de/system/files/BH/7748-25759.htm)). Sie lässt sich pro Kind einschalten. Stattdessen gibt es dort eine kurze Einschätzung in Worten.
- Ist eine Zielnote gesetzt, zeigt die Fachansicht den Abstand zum aktuellen Durchschnitt.

## Auswertungen

| Auswertung | Darstellung | Wo |
| --- | --- | --- |
| Notenverlauf je Fach | Liniendiagramm über die Zeit, beste Note oben | Kind, Reiter Noten |
| Durchschnitt je Fach | Zahl mit Vergleich zum Halbjahr davor | Kind, Übersicht |
| Fortschritt je Fach und Bereich | Gestapelter Balken | Kind, Reiter Lehrplan |
| Zuletzt bearbeitete Lernziele | Liste mit Datum und Stand | Kind, Übersicht |
| Zeitleiste | Stunden, Noten, Notizen und Standsänderungen in zeitlicher Folge | Kind, Reiter Verlauf |
| Wer braucht Aufmerksamkeit? | Kinder ohne Stunde seit mehr als vier Wochen oder mit drei Noten in Folge, die jedes Mal schlechter wurden | Startseite |
