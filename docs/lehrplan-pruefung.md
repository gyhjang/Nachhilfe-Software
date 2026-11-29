# Prüfprotokoll der Lehrplan-Pakete

Dieses Protokoll hält fest, welche Lehrplan-Dateien gegen welches amtliche Dokument gelesen wurden und was dabei offen blieb. Sieben der neun Kernfach-Dateien für Nordrhein-Westfalen sind gegen die Quelle geprüft, zwei sind es noch nicht.

Der Stand jeder Datei steht auch in der Datei selbst (Feld `review`) und wird in der App beim Fach angezeigt.

## Paket `de-nw`, Version 0.1.0

Geprüft am 29.11.2026. Geprüft heißt: Stufen, Bereiche und jedes Lernziel wurden mit dem amtlichen Dokument abgeglichen. Die Lernziele sind eigene Formulierungen; ein Lernziel fasst oft mehrere amtliche Erwartungen zusammen oder greift eine heraus.

| Datei | Amtliches Dokument | Fassung | Lernziele | Stand |
| --- | --- | --- | --- | --- |
| `grundschule/deutsch.json` | [Lehrplan Deutsch Primarstufe](https://lehrplannavigator.nrw.de/system/files/media/document/file/ps_lp_d_einzeldatei_2021_08_02.pdf) | Runderlass 01.07.2021 | 60 | Geprüft |
| `grundschule/mathematik.json` | [Lehrpläne Primarstufe, Sammelband](https://lehrplannavigator.nrw.de/system/files/media/document/file/ps_lp_sammelband_2021_08_02.pdf) | Runderlass 01.07.2021 | 60 | Geprüft |
| `grundschule/englisch.json` | [Lehrplan Englisch Primarstufe](https://lehrplannavigator.nrw.de/system/files/media/document/file/ps_lp_e_einzeldatei_2021_08_02.pdf) | Runderlass 01.07.2021 | 40 | Geprüft |
| `realschule/deutsch.json` | [Kernlehrplan Deutsch Realschule](https://lehrplannavigator.nrw.de/system/files/media/document/file/rs_d_klp_2022_06_17_0.pdf) | Runderlass 02.06.2022 | 63 | Geprüft |
| `realschule/mathematik.json` | [Kernlehrplan Mathematik Realschule](https://www.qua-lis.nrw.de/system/files/media/document/file/rs_m_klp_2022_06_17.pdf) | Runderlass 02.06.2022 | 60 | Geprüft |
| `realschule/englisch.json` | [Kernlehrplan Englisch Realschule](https://lehrplannavigator.nrw.de/system/files/media/document/file/rs_e_klp_2021_07_14.pdf) | Runderlass 18.06.2021 | 64 | Geprüft |
| `gymnasium/deutsch.json` | Kernlehrplan Deutsch Gymnasium, Heft 3409 | Runderlass 23.06.2019 | 70 | Geprüft |
| `gymnasium/mathematik.json` | Kernlehrplan Mathematik Gymnasium, Heft 3401 | Runderlass 23.06.2019 | 64 | **Offen** |
| `gymnasium/englisch.json` | Kernlehrplan Englisch Gymnasium, Heft 3417 | Runderlass 23.06.2019 | 64 | **Offen** |

## Offene Punkte

- **Gymnasium Mathematik und Englisch sind nicht gegen die Quelle gelesen.** Die amtlichen Dateien waren beim Erstellen nicht abrufbar. Die Lernziele folgen dem üblichen Stoff der Stufen und den geprüften Realschul-Kernlehrplänen derselben Fächer. Einzelne Lernziele können deshalb einer anderen Stufe zugeordnet sein als im Kernlehrplan, und die Bezeichnungen der Bereiche sind für diese beiden Dateien nicht bestätigt.
- **Gymnasium Deutsch** wurde gegen eine Archivkopie des Hefts 3409 beim Georg-Eckert-Institut gelesen, weil der amtliche Dateilink nicht abrufbar war. Die Datei verweist deshalb auf die Startseite des Lehrplannavigators.
- **Zuordnung von Stufen zu Klassen:** Die Kernlehrpläne Deutsch (Gymnasium) und Englisch (Realschule) nennen für ihre Stufen keine Klassen. Die Dateien ordnen die Erprobungsstufe den Klassen 5 und 6 zu, die erste Stufe den Klassen 7 und 8 und die zweite Stufe den Klassen 9 und 10. Das ist die übliche Lesart, steht so aber nicht im Dokument.
- **Englisch in der Grundschule** hat laut Lehrplan nur Erwartungen zum Ende der Klasse 4; die Datei hat deshalb nur eine Stufe.
- **Übrige Fächer** sind Gerüste ohne Lernziele. Ihre Stufen sind Klassenbänder und keine amtliche Gliederung.
- **Fächerlisten:** Grundschule laut [BASS 15-1](https://bass.schule.nrw/Inhalt/19449.htm), Realschule laut [Stundentafel APO-S I Anlage 2](https://recht.nrw.de/system/files/BA/21864-53796-sgv_223_20121102_1_anlage2.pdf), Gymnasium laut [Schulministerium NRW](https://www.schulministerium.nrw/sekundarstufe-i-g9). Ab welcher Klasse einzelne Fächer unterrichtet werden, ist in den Gerüsten nur grob abgebildet.

## Was vor einer breiten Ankündigung noch nötig ist

1. Die beiden offenen Dateien gegen die Kernlehrpläne lesen und den Stand auf „geprüft“ setzen.
2. Jedes Kernfach von einer Lehrkraft gegenlesen lassen. Die Prüfung oben ersetzt kein fachliches Urteil.

Fehler bitte über die Vorlage „Lehrplan-Beitrag oder Korrektur“ melden.
