# Format der Lehrplan-Pakete

Ein Paket ist ein Ordner unter `curricula/`, benannt nach dem Bundesland (`de-nw` für Nordrhein-Westfalen). Er enthält eine Übersichtsdatei `manifest.json` und pro Schulform und Fach eine Datei.

Die verbindlichen Regeln stehen als Code in [`src/curriculum/schema.ts`](../../src/curriculum/schema.ts) (Aufbau der Dateien) und [`src/curriculum/validate.ts`](../../src/curriculum/validate.ts) (Regeln über Dateien hinweg). `npm run validate:curricula` prüft alle Pakete.

## `manifest.json`

```json
{
  "id": "de-nw",
  "name": "Nordrhein-Westfalen",
  "version": "0.1.0",
  "schoolTypes": [
    {
      "id": "gymnasium",
      "name": "Gymnasium (G9)",
      "grades": [5, 6, 7, 8, 9, 10],
      "subjects": [
        { "id": "mathematik", "name": "Mathematik", "depth": "full", "file": "gymnasium/mathematik.json" },
        { "id": "biologie", "name": "Biologie", "depth": "skeleton", "group": "Naturwissenschaften", "file": "gymnasium/biologie.json" }
      ]
    }
  ]
}
```

| Feld | Bedeutung |
| --- | --- |
| `id` | Kennung des Pakets, gleich dem Ordnernamen |
| `version` | Version des Pakets im Schema Hauptversion.Nebenversion.Korrektur |
| `schoolTypes[].id` | `grundschule`, `realschule` oder `gymnasium` |
| `subjects[].depth` | `full`: Stufen, Bereiche und Lernziele. `skeleton`: Fach und Stufen, Lernziele ergänzen Nutzer selbst |
| `subjects[].group` | Optionaler Lernbereich, zum Beispiel „Naturwissenschaften“ |
| `subjects[].file` | Pfad der Fachdatei im Paket |

## Fachdatei

```json
{
  "id": "de-nw.gym.mathematik",
  "packageId": "de-nw",
  "schoolType": "gymnasium",
  "subject": "mathematik",
  "name": "Mathematik",
  "source": {
    "title": "Kernlehrplan Mathematik für die Sekundarstufe I, Gymnasium (Heft 3401)",
    "url": "https://www.lehrplannavigator.nrw.de",
    "officialVersion": "Runderlass vom 23.06.2019"
  },
  "review": { "status": "offen", "note": "Noch nicht gegen den amtlichen Kernlehrplan gegengelesen." },
  "stages": [{ "id": "erprobungsstufe", "name": "Erprobungsstufe (Klassen 5 und 6)", "grades": [5, 6] }],
  "areas": [{ "id": "arithmetik-algebra", "name": "Arithmetik/Algebra" }],
  "goals": [
    {
      "id": "de-nw.gym.mathematik.arithmetik-algebra.006",
      "title": "Kann Brüche addieren, subtrahieren, multiplizieren und dividieren",
      "stage": "erprobungsstufe",
      "area": "arithmetik-algebra",
      "section": "Kompetenzerwartungen bis zum Ende der Erprobungsstufe – Arithmetik/Algebra",
      "status": "aktiv"
    }
  ]
}
```

| Feld | Bedeutung |
| --- | --- |
| `source` | Das amtliche Dokument: Titel, Adresse auf einer amtlichen Seite, Fassung |
| `review.status` | `geprueft`: gegen das amtliche Dokument gelesen. `offen`: noch nicht |
| `review.note` | Was geprüft wurde oder was offen ist; die App zeigt den Hinweis beim Fach |
| `stages` | Stufen laut Lehrplan mit den Klassen, die sie abdecken |
| `areas` | Bereiche des Fachs (Inhaltsfelder oder Kompetenzbereiche) |
| `goals[].id` | Feste Kennung: Dateikennung, Bereich, laufende Nummer. Ändert sich nie |
| `goals[].title` | Eine beobachtbare Fähigkeit in eigenen Worten, beginnt mit „Kann“ oder „Kennt“ |
| `goals[].description` | Optionale Erläuterung oder Beispielaufgabe |
| `goals[].section` | Abschnitt des amtlichen Dokuments, der das Lernziel abdeckt |
| `goals[].status` | `aktiv` oder `abgeloest` |

## Regeln

- Kennungen von Lernzielen sind im ganzen Paket eindeutig und beginnen mit der Kennung der Datei.
- Jedes Lernziel nennt eine Stufe und einen Bereich, die in der Datei definiert sind.
- Die Adresse der Quelle liegt auf einer amtlichen Seite des Landes.
- Voll ausgearbeitete Fächer haben mindestens 40 aktive Lernziele, mindestens 3 je Bereich und mindestens eines je Stufe.
- Ein Paket mit bekannter Fächerliste (derzeit `de-nw`) muss alle Fächer aller Schulformen enthalten, und Deutsch, Mathematik und Englisch müssen voll ausgearbeitet sein.
- Ein Lernziel wird nie gelöscht. Was nicht mehr gilt, bekommt den Status `abgeloest`; so bleibt der Lernstand der Kinder erhalten.
- Neue Lernziele bekommen die nächste freie Nummer ihres Bereichs. Vergebene Nummern werden nicht neu verwendet.
