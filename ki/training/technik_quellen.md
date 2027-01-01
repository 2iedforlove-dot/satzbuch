# Woher die Regeln für Technik-Check und Frage-Antworten kommen

Stand 1.1.2027. Nur belegte Aussagen sind eingebaut; Texte sind selbst formuliert.

## Technik-Check (ki/technik.js)

| Prüfpunkt | Beleg |
|---|---|
| Kniebeuge: tief gehen ist bei gesunden Knien und sauberer Technik unbedenklich | Review 2024, Frontiers in Sports and Active Living (10.3389/fspor.2024.1477796) |
| Kniebeuge: Knie in Richtung der Füße, Fersen am Boden | NSCA-Technikblatt (wiu.edu, exercise_science/lift.pdf) |
| Knie dürfen etwas über die Zehen: deshalb **kein** Prüfpunkt dafür | Fry 2003 (pubmed 14636100, nur als Suchergebnis gesehen) |
| Liegestütz: Körper in einer Linie | ACE Exercise Library „Push-up“ |
| Kreuzheben: Stange nah am Körper | NSCA-Technikblatt (wie oben). Als Technikhinweis, nicht als bewiesener Rückenschutz |

**Die Zahlen** (z. B. „Hüfte höchstens 0,22 Oberschenkellängen über dem Knie“, „Rumpf kippt über 60°“, „unter 0,6 s abgelassen“) sind eigene Faustregeln für ein Handyvideo, keine Werte aus der Literatur.

**Bewusst nicht bewertet:** runder Rücken (keine Punkte an der Wirbelsäule), Ellbogenwinkel zum Körper beim Liegestütz von der Seite, Gewicht.

**Geprüft:** `node ki/training/pruefe_technik.js 500` (berechnete Strichfiguren). Mit echten Videos von Menschen ist das noch nicht abgeglichen.

## Frage-Antworten (ki/frag.js)

| Thema | Beleg |
|---|---|
| Jugendliche: Krafttraining sicher und nützlich mit guter Anleitung | NSCA Position Statement Youth Resistance Training 2009 |
| Häufigkeit: bis 17 Jahre an 3 Tagen muskelstärkend, Erwachsene an 2 oder mehr | WHO, Physical Activity |
| Muskelaufbau: etwa 10 Sätze pro Muskel und Woche (Erwachsene) | ACSM 2026 (nur Zusammenfassung gesehen, Seite gesperrt) |
| Satzpausen: große Übungen 2 min oder mehr, kleine 1–2 min | NSCA PTQ 10.1.3 |
| Schlaf: 13–18 Jahre 8–10 h, Erwachsene mindestens 7 h | AASM |
| Muskelkater ist kein Maß für Erfolg | Schoenfeld & Contreras 2013 (Übersichtsarbeit) |
| Aufwärmen: 5–10 min locker, dann leichte Sätze | Human Kinetics, Fachbuchauszug |
| Fieber: kein Sport | IOC-Konsens, BJSM 2022 |
| Kreatin: unter 18 keine Empfehlung der App | ISSN erlaubt es nur unter Aufsicht und mit Vorsicht, AAP sieht keinen Zusatznutzen in der Pubertät |
| Hilfe: Telefonseelsorge 142, Rat auf Draht 147 | gesundheit.gv.at |

Essensfragen: `ernaehrung_quellen.md`.
