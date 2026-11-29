# Architektur

Lernspur ist eine reine Browser-App aus statischen Dateien: Nach dem ersten Laden braucht sie keine Internetverbindung und sendet keine Daten.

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

Nur der Datenzugriff berührt den Speicher; die Sicherungsdatei ist der einzige Weg, auf dem Daten das Gerät verlassen.

## Bausteine

| Baustein | Wahl | Warum |
| --- | --- | --- |
| Sprache | TypeScript im strengen Modus | Fehler im Datenmodell fallen beim Bauen auf, nicht bei den Nutzern |
| Oberfläche | React mit Vite | Weit verbreitet, also niedrige Hürde für Mitwirkende |
| Navigation | React Router mit Hash-Adressen | Funktioniert auf GitHub Pages ohne Serverregeln |
| Gestaltung | Tailwind CSS mit wenigen eigenen Bausteinen | Einheitliches Aussehen ohne große Komponentenbibliothek |
| Speicher | IndexedDB über Dexie | Datenbank im Browser, hält viele tausend Einträge, bringt Versionierung mit |
| Prüfregeln | Zod | Dieselben Regeln für Formulare, Import und Lehrplan-Pakete |
| Diagramme | Eigene kleine SVG-Diagramme | Zwei Diagrammarten rechtfertigen keine große Bibliothek |
| Offline und Installation | Service Worker über das Vite-PWA-Plugin | App läuft ohne Netz und lässt sich auf den Startbildschirm legen |
| Verschlüsselung der Sicherung | Web Crypto im Browser (AES-GCM, Schlüssel aus Passwort) | Keine fremde Kryptobibliothek nötig |
| Tests | Vitest, Testing Library, Playwright | Logik, Bausteine und ganze Abläufe im echten Browser |
| Auslieferung | GitHub Pages über GitHub Actions | Kostenlos, jede Änderung im Hauptzweig wird automatisch veröffentlicht |

Die genauen Versionen stehen in `package.json`. Die laufende App hat keine bekannten Sicherheitslücken in ihren Abhängigkeiten (`npm audit --omit=dev`); vier Meldungen mittlerer Stufe betreffen nur Werkzeuge für den Bau.

## Schichten

1. **Oberfläche:** Bildschirme und Formulare. Enthält keine Rechenregeln.
2. **Fachlogik:** reine Funktionen für Durchschnitt, Fortschritt, Trends und Bericht. Ohne Browser testbar.
3. **Datenzugriff:** eine Stelle, die liest und schreibt, Prüfregeln anwendet und den Lernstands-Verlauf mitschreibt.
4. **Speicher:** IndexedDB auf dem Gerät.

Die Lehrplan-Pakete liegen als Dateien neben der App und werden erst geladen, wenn ein Kind die Schulform und das Fach braucht.

## Sicherung

- Export schreibt alle Daten in eine einzige Datei (`lernspur-sicherung-JJJJ-MM-TT.json`) mit Formatversion.
- Mit Passwort wird der Inhalt verschlüsselt; ohne Passwort ist die Datei lesbar und so auch für andere Programme nutzbar.
- Import prüft die Datei vollständig, bevor etwas geschrieben wird, und bietet „ersetzen“ oder „zusammenführen“ an.
- Die App bittet den Browser um dauerhaften Speicher und erinnert nach 14 Tagen ohne Sicherung.

## Aufbau des Repos

| Ordner oder Datei | Inhalt |
| --- | --- |
| `README.md` | Was das Projekt ist, für wen, Stand |
| `docs/` | Konzept, Architektur, Datenmodell, Lehrplan-Format, Datenschutz, Fahrplan |
| `curricula/de-nw/` | Lehrplan-Paket Nordrhein-Westfalen |
| `curricula/schema/` | Formatbeschreibung der Pakete |
| `src/domain/` | Fachlogik: Noten, Fortschritt, Hinweise, Bericht, Zeitleiste, Datum |
| `src/data/` | Datenstrukturen, Datenbank, Datenzugriff, Sicherungsdatei, Beispieldaten |
| `src/curriculum/` | Format, Regeln und Lader der Lehrplan-Pakete |
| `src/pages/`, `src/components/` | Bildschirme und Bausteine der Oberfläche |
| `src/i18n/de.ts` | Alle Texte der Oberfläche |
| `src/**/*.test.ts` und `e2e/` | Automatische Tests: Logik und Bausteine neben dem Code, Abläufe im Browser unter `e2e/` |
| `scripts/` | Prüfskript für Lehrplan-Pakete |
| `.github/` | Vorlagen für Fehlerberichte, Wünsche und Lehrplan-Beiträge, automatische Prüfungen |

## Qualitätssicherung

Version 1 gilt als fertig, wenn ein einziger Befehl, `npm run check`, alle sechs Prüfungen ohne Fehler durchläuft.

| Prüfung | Befehl | Was sie sichert |
| --- | --- | --- |
| Stil und typische Fehler | `npm run lint` | Einheitlicher Code ohne Warnungen |
| Typen | `npm run typecheck` | Datenmodell und Code passen zusammen |
| Logik und Bausteine | `npm run test` | Durchschnitt, Fortschritt, Trends, Import, Umstellung alter Daten; mindestens 90 % Abdeckung der Fachlogik |
| Lehrplan-Pakete | `npm run validate:curricula` | Kennungen eindeutig, Quellen vorhanden, alle Fächer der drei Schulformen enthalten |
| Bau | `npm run build` | Die App lässt sich vollständig erzeugen |
| Abläufe im Browser | `npm run e2e` | Die Wege echter Nutzer funktionieren |

### Abläufe, die im Browser geprüft werden

1. Kind anlegen, Schulform und Fächer wählen, Lehrplan erscheint.
2. Lernstand setzen, Seite neu laden, Stand ist erhalten und im Verlauf sichtbar.
3. Noten eintragen, Durchschnitt und Verlauf stimmen.
4. Stunde mit Lernzielen eintragen, Zeitleiste zeigt sie.
5. Bericht erzeugen, Druckansicht enthält Fortschritt und Noten.
6. Sicherung exportieren, alles löschen, importieren, alle Daten sind wieder da; dasselbe mit Passwort.
7. Kind löschen entfernt alle zugehörigen Einträge.
8. App funktioniert ohne Netzverbindung.
9. Jeder Bildschirm besteht die automatische Prüfung auf Barrierefreiheit und ist bei 360 Pixeln Breite bedienbar.

### Weitere Abnahmekriterien

- Die App stellt nach dem Laden keine Verbindung zu fremden Adressen her; ein Test überwacht das.
- Die Dokumentation erklärt Installation, Nutzung, Datenschutz und das Beitragen eines Lehrplans.
- Dieselben Prüfungen laufen automatisch bei jedem Änderungsvorschlag auf GitHub.
