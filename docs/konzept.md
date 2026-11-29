# Konzept

Lernspur ist eine kostenlose Open-Source-App für Nachhilfe und Lernbegleitung: Sie zeigt den Lehrplan eines Kindes als Liste von Lernzielen und hält fest, was das Kind davon schon kann, welche Noten es hat und was in den Stunden aufgefallen ist.

## Feste Entscheidungen

| Entscheidung | Festlegung |
| --- | --- |
| Zielgruppe | Nachhilfe und Lernbegleitung: einzelne Kinder oder kleine Gruppen aus verschiedenen Schulen und Klassen |
| Lehrplan | Nordrhein-Westfalen zuerst (Grundschule, Realschule, Gymnasium), so gebaut, dass weitere Bundesländer als Datenpaket dazukommen |
| App-Form | Läuft im Browser, alle Daten bleiben auf dem eigenen Gerät; Sicherung über Export und Import als Datei |
| Veröffentlichung | Öffentliches GitHub-Repo, Code unter MIT, Inhalte unter CC BY 4.0 |

## Ziele

Lernspur beantwortet für jedes betreute Kind drei Fragen: Was steht im Lehrplan? Was davon sitzt schon? Was kommt als Nächstes?

- Den Lehrplan pro Kind sichtbar machen: Schulform, Klasse und Fächer auswählen, Lernziele erscheinen als abhakbare Liste.
- Lernfortschritt und Noten über Monate festhalten, damit Entwicklung sichtbar wird und nicht nur der letzte Test.
- Notizen aus den Stunden an einem Ort sammeln, statt in Heften, Chats und Tabellen.
- Eltern auf Knopfdruck einen verständlichen Lernstandsbericht geben.
- Ohne Konto, ohne Server und ohne Kosten nutzbar sein.
- So offen gebaut sein, dass andere Lehrpläne weiterer Bundesländer beisteuern können.

## Bewusst nicht Teil der ersten Version

- Kein Ersatz für Schulverwaltungssoftware: keine Zeugnisse, keine Klassenbücher, keine Stundenpläne ganzer Schulen.
- Keine Lerninhalte, Aufgaben oder Übungen. Lernspur verwaltet, was gelernt wird, und liefert kein Unterrichtsmaterial.
- Keine Konten für Kinder oder Eltern und keine Synchronisation zwischen Geräten.
- Keine Oberstufe (Sekundarstufe II) und keine weiteren Schulformen wie Gesamtschule oder Hauptschule. Das Datenformat lässt beides später zu.
- Keine Abrechnung von Nachhilfestunden.

## Zielgruppe und Anwendungsfälle

Lernspur ist für Menschen gebaut, die wenige Kinder intensiv begleiten: Nachhilfelehrkräfte, Lerntherapeuten, Studierende mit Nachhilfeschülern und kleine Lerninstitute.

Das unterscheidet sie von Lehrkräften an Schulen. Die Kinder kommen aus verschiedenen Schulen, Schulformen und Klassen, jedes hat andere Fächer und Lücken. Die App denkt deshalb vom einzelnen Kind aus und nicht von der Klasse.

| Situation | Was die Person in Lernspur tut |
| --- | --- |
| Ein neues Kind kommt dazu | Kind anlegen, Schulform und Klasse wählen, betreute Fächer ankreuzen. Der passende Lehrplan ist sofort da. |
| Erste Stunde: Wo steht das Kind? | Lernziele der Klasse durchgehen und den Stand je Ziel setzen. Lücken aus früheren Klassen lassen sich ebenfalls markieren. |
| Nach jeder Stunde | Stunde mit Datum eintragen, bearbeitete Lernziele verknüpfen, Stand anpassen, kurze Notiz und Hausaufgabe festhalten. |
| Eine Klassenarbeit kommt zurück | Note mit Fach, Datum und Art eintragen, dazu ein Kommentar, was schiefging. |
| Vor der nächsten Stunde | Kind öffnen und sehen: letzte Notizen, offene Lernziele, Notenverlauf. |
| Elterngespräch | Lernstandsbericht für einen Zeitraum erzeugen und drucken oder als PDF speichern. |
| Gerätewechsel oder Sicherung | Alle Daten als Datei exportieren und auf dem neuen Gerät importieren. |
| Kind hört auf | Kind archivieren oder mit allen Daten endgültig löschen. |

Ein typischer Umfang sind 3 bis 30 Kinder pro Person. Die App muss mit einigen hundert Kindern und mehreren tausend Einträgen flüssig bleiben, mehr ist kein Ziel.

## Funktionsumfang

| Bereich | Version 1 | Später |
| --- | --- | --- |
| Kinder | Anlegen, bearbeiten, archivieren, löschen; Name oder Kürzel, Schulform, Klasse, betreute Fächer, freie Notiz; Suche und Filter | Foto, Kontaktdaten der Eltern, Schuljahreswechsel mit einem Klick |
| Lerngruppen | Kinder in Gruppen ordnen (z. B. „Dienstag 16 Uhr“), Gruppe als Filter | Gruppenstunden mit gemeinsamer Notiz, Farben |
| Lehrplan | NRW-Paket für Grundschule, Realschule, Gymnasium; Lehrplan durchsuchen; eigene Lernziele je Kind ergänzen | Weitere Bundesländer, weitere Schulformen, Oberstufe |
| Fortschritt | Stand je Lernziel in vier Stufen, Datum und Notiz, Verlauf der Änderungen, Fortschrittsbalken je Fach und Bereich | Lernziele als „aktueller Schwerpunkt“ planen, Wiedervorlage |
| Noten | Noten 1 bis 6 mit Tendenz, Art (Klassenarbeit, Test, mündlich, Zeugnis), Datum, Gewicht, Kommentar; Verlauf und Durchschnitt je Fach | Punkte 0 bis 15, eigene Notenskalen |
| Stunden | Stunde mit Datum, Dauer, Fach, verknüpften Lernzielen, Notiz, Hausaufgabe | Wiederkehrende Termine, Kalenderexport |
| Kommentare | Freie Notizen am Kind, am Lernziel, an der Note und an der Stunde; Zeitleiste aller Einträge je Kind | Schlagworte, Anhänge |
| Bericht | Lernstandsbericht je Kind und Zeitraum, druckbar und als PDF über den Browser | Eigene Berichtsvorlagen, Logo |
| Daten | Export und Import als Datei, optional mit Passwort verschlüsselt; Erinnerung an die Sicherung; Beispieldaten zum Ausprobieren | Freiwillige Synchronisation über einen eigenen Server |
| Bedienung | Deutsch, Handy und Desktop, offline nutzbar, als App installierbar, heller und dunkler Modus | Englisch und weitere Sprachen |

## Oberfläche

Die App wird zuerst für das Handy entworfen, weil Stunden meist direkt am Tisch dokumentiert werden; am Desktop nutzt sie die Breite für zwei Spalten.

| Bildschirm | Inhalt | Wichtigste Aktion |
| --- | --- | --- |
| Start | Liste der Kinder mit Klasse, Fächern und letzter Stunde; Suche, Filter nach Gruppe; Hinweis „braucht Aufmerksamkeit“ | Kind hinzufügen |
| Kind anlegen | Drei Schritte: Name oder Kürzel, Schulform und Klasse, Fächer | Speichern |
| Kind, Übersicht | Fortschritt und Durchschnitt je Fach, letzte Notizen, zuletzt bearbeitete Lernziele | Stunde eintragen |
| Kind, Lehrplan | Fach wählen, Bereiche aufklappen, Lernziele mit Stand; Filter nach Stand und Stufe | Stand mit einem Tipp setzen |
| Kind, Noten | Notenliste, Verlauf, Durchschnitt | Note eintragen |
| Kind, Verlauf | Zeitleiste aller Einträge | Notiz schreiben |
| Stunde eintragen | Datum, Dauer, Fach, Lernziele auswählen und gleich bewerten, Notiz, Hausaufgabe | Speichern |
| Bericht | Zeitraum und Fächer wählen, Vorschau | Drucken oder als PDF speichern |
| Lehrplan durchsuchen | Alle Schulformen und Fächer unabhängig von einem Kind, Volltextsuche | Quelle öffnen |
| Gruppen | Gruppen anlegen und Kinder zuordnen | Gruppe anlegen |
| Einstellungen | Sicherung exportieren und importieren, Beispieldaten, Farbmodus, Paket-Versionen, alles löschen | Sicherung erstellen |

### Gestaltungsregeln

- Die häufigste Handlung, eine Stunde eintragen, ist von jedem Bildschirm eines Kindes aus mit einem Tipp erreichbar.
- Den Stand eines Lernziels ändert man direkt in der Liste, ohne ein Formular zu öffnen.
- Jede Löschung fragt nach und nennt, was mitgelöscht wird. Das zuletzt Gelöschte lässt sich für einige Sekunden zurückholen.
- Leere Zustände erklären den nächsten Schritt („Noch keine Noten. Erste Note eintragen“).
- Barrierefreiheit nach WCAG 2.2 Stufe AA: Tastaturbedienung, sichtbarer Fokus, ausreichender Kontrast, Beschriftungen für Screenreader.
- Ruhige, freundliche Gestaltung ohne Spielelemente; die App ist ein Werkzeug für Erwachsene.
- Beim ersten Start kann man Beispieldaten mit drei erfundenen Kindern laden, um alles auszuprobieren.

## Risiken und offene Punkte

Das größte Risiko ist nicht die Technik, sondern die Qualität der Lehrplan-Inhalte.

| Risiko | Folge | Gegenmaßnahme |
| --- | --- | --- |
| Lernziele sind ungenau oder falsch | Nutzer verlieren das Vertrauen | Jedes Lernziel mit Quelle; Kernfächer zuerst; zweiter Prüfdurchgang gegen den amtlichen Text; Fehler lassen sich über eine Vorlage melden |
| Lehrpläne ändern sich | Paket veraltet | Versionsnummer und Datum der amtlichen Fassung je Paket; feste Kennungen; „abgelöst“ statt löschen |
| Datenverlust im Browser | Monate an Einträgen weg | Dauerhaften Speicher anfordern, Sicherungserinnerung, einfacher Export |
| Rechte an amtlichen Lehrplantexten sind für NRW nicht ausdrücklich geklärt | Rechtliche Unsicherheit bei wörtlicher Übernahme | Eigene Formulierungen und Verweis auf die Quelle statt Kopie |
| Nutzer unterschätzen ihre Datenschutzpflicht | Ärger mit Eltern oder Behörden | Datensparsame Voreinstellungen, Hinweisseite, Mustervorlage |
| Kaum Mitwirkende | Es bleibt bei NRW und drei Fächern | Lehrplan-Beitrag ohne Programmierkenntnisse möglich machen; Einstiegsaufgaben markieren |

Offen sind noch:

- Der Name „Lernspur“ ist nicht auf Marken- und Namensgleichheit geprüft.
- Ob NRW die wörtliche Wiedergabe der Kernlehrpläne erlaubt, lässt sich beim Landesinstitut QUA-LiS erfragen. Das Konzept kommt ohne diese Erlaubnis aus.
- Lehrplan-Inhalte sollten vor einer breiten Ankündigung von mindestens einer Lehrkraft je Kernfach gegengelesen werden.
