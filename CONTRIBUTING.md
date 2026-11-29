# Mitmachen

Danke, dass Sie Lernspur besser machen wollen. Es gibt drei Wege, und für die ersten beiden braucht man keine Programmierkenntnisse.

| Weg | Für wen | Aufwand |
| --- | --- | --- |
| Fehler melden oder Wunsch äußern | Alle | Fünf Minuten |
| Lehrplan beitragen oder korrigieren | Lehrkräfte, Nachhilfekräfte, Studierende | Eine Stunde bis mehrere Abende |
| Code beitragen | Entwicklerinnen und Entwickler | Je nach Aufgabe |

Für alle Beiträge gilt der [Verhaltenskodex](CODE_OF_CONDUCT.md).

## Fehler melden oder Wunsch äußern

Bitte nutzen Sie die [Vorlagen](https://github.com/gyhjang/Nachhilfe-Software/issues/new/choose). Schreiben Sie keine echten Namen oder Daten von Kindern in einen Bericht, auch nicht in Bildschirmfotos.

## Lehrplan beitragen oder korrigieren

Die Regeln beschreibt [docs/lehrplan.md](docs/lehrplan.md), das Dateiformat mit Beispielen [curricula/schema/README.md](curricula/schema/README.md). Welche Dateien noch gegen die amtliche Quelle gelesen werden müssen, zeigt das [Prüfprotokoll](docs/lehrplan-pruefung.md). Das Wichtigste:

1. **Amtliche Quelle öffnen.** Für NRW ist das der [Lehrplannavigator](https://www.lehrplannavigator.nrw.de).
2. **Eigene Worte verwenden.** Ein Lernziel beschreibt genau eine beobachtbare Fähigkeit, kurz und für Eltern verständlich, zum Beispiel „Kann Brüche mit gleichem Nenner addieren“. Bitte keine amtlichen Texte kopieren.
3. **Quelle angeben.** Jedes Lernziel nennt Titel, Abschnitt und Link des amtlichen Lehrplans.
4. **Kennungen nie ändern.** Bestehende Lernziele behalten ihre Kennung. Was nicht mehr gilt, wird als „abgelöst“ markiert und nicht gelöscht.
5. **Prüfstand eintragen.** Das Feld `review` der Datei sagt, ob sie gegen das amtliche Dokument gelesen wurde, und das Prüfprotokoll bekommt eine Zeile.
6. **Prüfen.** `npm run validate:curricula` muss ohne Fehler durchlaufen.
7. **Einreichen.** Als Änderungsvorschlag (Pull Request) mit der Angabe, welche amtliche Fassung zugrunde liegt.

Wer mit Git nicht vertraut ist, kann einen Lehrplan-Beitrag auch über die Vorlage „Lehrplan-Beitrag“ als Text einreichen. Jemand aus dem Projekt überträgt ihn dann.

Jeder Lehrplan-Beitrag wird von einer zweiten Person gegen den amtlichen Text gelesen, bevor er aufgenommen wird.

## Code beitragen

Voraussetzung sind Node.js ab Version 22 und ein installiertes Google Chrome für die Browsertests. Den Aufbau erklärt [docs/architektur.md](docs/architektur.md).

```bash
git clone https://github.com/gyhjang/Nachhilfe-Software.git
cd Nachhilfe-Software
npm install
npm run dev      # App lokal starten
npm run check    # alle Prüfungen
```

### Regeln

- Jede Änderung läuft über einen Änderungsvorschlag und muss `npm run check` bestehen.
- Rechenregeln gehören in `src/domain/` und brauchen dort mindestens 90 % Testabdeckung. Bildschirme enthalten keine Rechenregeln.
- Alle Texte der Oberfläche stehen in `src/i18n/de.ts`.
- Nur `src/data/repo.ts` liest und schreibt die Datenbank.
- Ein Änderungsvorschlag behandelt ein Thema. Kleine Vorschläge werden schneller geprüft.
- Neue Fachlogik braucht Tests. Fehlerbehebungen bringen einen Test mit, der den Fehler zeigt.
- Oberfläche und Dokumentation sind auf Deutsch, Bezeichner im Code auf Englisch.
- Keine Abhängigkeit, die Daten nach außen sendet. Lernspur lädt nach der Auslieferung nichts nach.
- Bei größeren Vorhaben bitte zuerst ein Thema (Issue) öffnen, damit niemand umsonst arbeitet.

### Commit-Nachrichten

Kurz, im Imperativ und auf Deutsch oder Englisch, zum Beispiel „Notendurchschnitt nach Halbjahr filtern“.

## Lizenz der Beiträge

Mit einem Beitrag erklären Sie sich einverstanden, dass Code unter der [MIT-Lizenz](LICENSE) und Lehrplan-Inhalte sowie Dokumentation unter [CC BY 4.0](LICENSE-CONTENT.md) veröffentlicht werden.
