# Änderungen

Alle nennenswerten Änderungen an Lernspur stehen in dieser Datei. Die Versionsnummern folgen dem Schema Hauptversion.Nebenversion.Korrektur.

## Unveröffentlicht

## 0.1.0 – 29.11.2026

Erste vollständige Fassung. Noch nicht als Release markiert.

### Neu

- Dokumentation (Phase 12): Handbuch, Mustervorlage für die Elterninformation, Beitragsanleitung für das echte Lehrplan-Format, Veröffentlichung über GitHub Pages vorbereitet.
- Kinder und Gruppen (Phase 5): anlegen, bearbeiten, archivieren, löschen mit Rückgängig, Suche und Gruppenfilter.
- Lernstand (Phase 6): Lehrplan-Ansicht je Kind, Stand mit einem Tipp, Notiz je Lernziel, Fortschrittsbalken, eigene Lernziele.
- Noten (Phase 7): Eingabe mit Tendenz, Art und Gewicht, Durchschnitt je Halbjahr, Verlaufsdiagramm, Zielnote, Einschätzung in Worten für die Klassen 1 und 2.
- Stunden und Notizen (Phase 8): Stunde mit Lernzielen und Bewertung, Notizen, Zeitleiste.
- Startseite und Bericht (Phase 9): Übersicht mit Hinweis „braucht Aufmerksamkeit“, Lernstandsbericht mit Druckansicht.
- Sicherung (Phase 10): Export und Import mit optionalem Passwort, Ersetzen oder Zusammenführen, Erinnerung nach 14 Tagen, Beispieldaten, alles löschen.
- Feinschliff (Phase 11): Offline-Betrieb und Installation als App, strenge Inhaltsrichtlinie, geprüfte Barrierefreiheit in hellem und dunklem Modus, Handyansicht ab 360 Pixeln.
- Datenspeicher (Phase 2): geprüfte Datenstrukturen, Datenbank im Browser mit Versionierung, Datenzugriff mit Lernstands-Verlauf, Löschen mit Wiederherstellung, Sicherung mit optionaler Verschlüsselung.
- Lehrplan-Format (Phase 3): Formatbeschreibung, Prüfskript mit Regeln für Kennungen, Quellen, Stufen und Mindestumfang.
- Lehrplan-Paket Nordrhein-Westfalen 0.1.0 (Phase 4): 45 Fächer in drei Schulformen, 545 Lernziele für Deutsch, Mathematik und Englisch, Prüfprotokoll.
- Grundgerüst der App (Phase 1): React, Vite und TypeScript im strengen Modus, Navigation mit vier Bereichen, deutsche Textsammlung an einer Stelle.
- Prüfbefehl `npm run check` mit Stil, Typen, Tests samt Abdeckungsgrenze für die Fachlogik, Lehrplan-Prüfung, Bau und Browsertests auf Desktop und 360 Pixeln Breite.
- Automatische Prüfungen auf GitHub bei jedem Änderungsvorschlag.
- Notenrechnung: Tendenzen und gewichteter Durchschnitt ohne Zeugnisnoten.
- Konzept und Projektdokumentation: Ziele, Zielgruppe, Funktionsumfang, Lehrplan-Format, Datenmodell, Architektur, Datenschutz, Fahrplan.
- Lizenzen: MIT für Code, CC BY 4.0 für Lehrplan-Pakete und Dokumentation.
- Beitragsregeln, Verhaltenskodex, Meldeweg für Sicherheitslücken.
- Vorlagen für Fehlerberichte, Wünsche, Lehrplan-Beiträge und Änderungsvorschläge.

### Bekannte Lücken

- Die Lernziele für Gymnasium Mathematik und Englisch sind noch nicht gegen die amtlichen Kernlehrpläne gegengelesen.
- Noten, Stunden und Notizen lassen sich löschen, aber nicht nachträglich bearbeiten.
- Gruppenstunden und weitere Bundesländer fehlen noch.
