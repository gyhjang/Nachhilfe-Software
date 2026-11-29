# Lernspur

**Open-Source-Lernbegleitung für Nachhilfe.** Lernspur zeigt den Lehrplan eines Kindes als Liste von Lernzielen und hält fest, was das Kind davon schon kann, welche Noten es hat und was in den Stunden aufgefallen ist. Die App läuft im Browser, ohne Konto und ohne Server. Alle Daten bleiben auf dem eigenen Gerät.

> **Stand:** Version 0.1.0 ist gebaut und geprüft: alle Funktionen der Tabelle unten sind vorhanden. Die Lernziele für Gymnasium Mathematik und Englisch sind noch nicht gegen die amtlichen Lehrpläne gegengelesen, siehe [Prüfprotokoll](docs/lehrplan-pruefung.md). Vor dem Einsatz mit echten Kindern bitte das [Handbuch](docs/handbuch.md) und die Seite zum [Datenschutz](docs/datenschutz.md) lesen.

## Für wen ist das?

Für Menschen, die wenige Kinder intensiv begleiten: Nachhilfelehrkräfte, Lerntherapeutinnen, Studierende mit Nachhilfeschülern und kleine Lerninstitute.

Die Kinder kommen aus verschiedenen Schulen, Schulformen und Klassen, und jedes hat andere Fächer und Lücken. Lernspur denkt deshalb vom einzelnen Kind aus und nicht von der Klasse.

## Was kann Version 1?

| Bereich | Funktion |
| --- | --- |
| Kinder | Anlegen mit Schulform, Klasse und betreuten Fächern; Gruppen; archivieren und vollständig löschen |
| Lehrplan | Lernziele für Grundschule, Realschule und Gymnasium in Nordrhein-Westfalen; eigene Lernziele ergänzen |
| Lernstand | Stand je Lernziel in vier Stufen (offen, angefangen, mit Hilfe, sicher) mit Notiz, Verlauf und Fortschrittsbalken |
| Noten | Noten 1 bis 6 mit Tendenz, Gewicht und Kommentar; Durchschnitt und Verlauf je Fach |
| Stunden | Stunde mit Datum, bearbeiteten Lernzielen, Notiz und Hausaufgabe |
| Bericht | Lernstandsbericht für Eltern, druckbar und als PDF |
| Sicherung | Export und Import als Datei, auf Wunsch mit Passwort verschlüsselt |
| Bedienung | Handy und Desktop, offline nutzbar, als App installierbar |

## Drei Grundsätze

1. **Die Daten gehören auf das eigene Gerät.** Kein Server, kein Konto, keine Statistik. Daten von Kindern verlassen das Gerät nur über eine Sicherungsdatei, die man selbst erstellt.
2. **Der Lehrplan ist Daten, kein Code.** Jedes Bundesland ist ein Datenpaket, das man ohne Programmierkenntnisse ergänzen kann. Nordrhein-Westfalen ist das erste.
3. **Jedes Lernziel hat eine Quelle.** Lernziele stehen in eigenen, verständlichen Worten und verweisen auf den amtlichen Lehrplan.

## So ist die App aufgebaut

```mermaid
flowchart LR
    pages["GitHub Pages<br/>liefert App und Lehrplan-Pakete,<br/>einmalig beim Laden"]
    backup["Sicherungsdatei<br/>Export und Import,<br/>optional verschlüsselt"]
    subgraph browser["Browser auf dem eigenen Gerät"]
        ui["Oberfläche<br/>Bildschirme und Formulare"]
        logic["Fachlogik<br/>Durchschnitt, Fortschritt, Bericht"]
        data["Datenzugriff<br/>liest, schreibt und prüft"]
        db[("Speicher (IndexedDB)<br/>Kinder, Lernstände, Noten, Stunden")]
        packs["Lehrplan-Pakete<br/>nur lesbar"]
        ui --> logic --> data --> db
        packs --> data
    end
    pages --> browser
    backup <--> data
```

Mehr dazu in der [Architektur](docs/architektur.md).

## Lehrplan-Abdeckung

| Bundesland | Schulformen | Voll ausgearbeitet | Als Gerüst |
| --- | --- | --- | --- |
| Nordrhein-Westfalen | Grundschule (1 bis 4), Realschule (5 bis 10), Gymnasium G9 (5 bis 10) | Deutsch, Mathematik, Englisch | Alle übrigen Fächer |

„Gerüst“ heißt: Das Fach ist auswählbar, Lernziele ergänzt man selbst oder sie kommen als Beitrag dazu. Das Paket enthält 545 Lernziele; welche Dateien gegen die amtlichen Lehrpläne gelesen sind, steht im [Prüfprotokoll](docs/lehrplan-pruefung.md). Weitere Bundesländer sind willkommen, siehe [Lehrplan-Format](docs/lehrplan.md).

## Dokumentation

| Seite | Inhalt |
| --- | --- |
| [Handbuch](docs/handbuch.md) | Die App Schritt für Schritt benutzen |
| [Konzept](docs/konzept.md) | Ziele, Zielgruppe, Funktionsumfang, Oberfläche, Risiken |
| [Lehrplan-Format](docs/lehrplan.md) | Aufbau der Lehrplan-Pakete, Fächer in NRW, Regeln, Quellen |
| [Prüfprotokoll](docs/lehrplan-pruefung.md) | Welche Lehrplan-Dateien gegen die amtliche Quelle gelesen sind |
| [Datenmodell](docs/datenmodell.md) | Objekte, Lernstand, Noten, Auswertungen |
| [Architektur](docs/architektur.md) | Technik, Schichten, Sicherung, Qualitätssicherung |
| [Datenschutz](docs/datenschutz.md) | Was die App sicherstellt und was bei den Nutzern bleibt |
| [Fahrplan](docs/fahrplan.md) | Bauphasen und aktueller Stand |

## Lokal starten

Voraussetzung ist Node.js ab Version 22. Die Browsertests nutzen ein installiertes Google Chrome.

```bash
git clone https://github.com/gyhjang/Nachhilfe-Software.git
cd Nachhilfe-Software
npm install
npm run dev      # App im Browser starten
npm run check    # alle Prüfungen: Stil, Typen, Tests, Lehrplan, Bau, Browsertests
```

## Mitmachen

Es gibt zwei Wege, und für den ersten braucht man keine Programmierkenntnisse:

- **Lehrplan beitragen oder korrigieren:** Lernziele für ein Fach oder ein weiteres Bundesland ergänzen.
- **Code beitragen:** Fehler beheben, Funktionen bauen, Tests schreiben.

Beides erklärt [CONTRIBUTING.md](CONTRIBUTING.md). Fehler und Wünsche bitte über die [Vorlagen](https://github.com/gyhjang/Nachhilfe-Software/issues/new/choose) melden. Für den Umgang miteinander gilt der [Verhaltenskodex](CODE_OF_CONDUCT.md).

## Lizenz

- Programmcode: [MIT](LICENSE)
- Lehrplan-Pakete und Dokumentation: [CC BY 4.0](LICENSE-CONTENT.md)

Lernspur ist ein privates Open-Source-Projekt und steht in keiner Verbindung zu einem Schulministerium. Die Lehrplan-Pakete sind eigene Zusammenfassungen und ersetzen nicht die amtlichen Lehrpläne.

## English summary

Lernspur is an open-source progress tracker for private tutors in Germany. For each child it shows the state curriculum as a list of learning goals and records mastery per goal, school grades and session notes. It is a local-first browser app: no account, no server, all data stays on the device, with file export and import for backup. Curricula are data packages that anyone can contribute; North Rhine-Westphalia (primary school, Realschule, Gymnasium) comes first. Code is MIT-licensed, curriculum data and documentation are CC BY 4.0. The interface and documentation are in German.
