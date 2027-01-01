# Woher die Tipps in `ki/tipps.js` kommen

Stand 1. Jänner 2027. Die App lernt nicht selbst aus Videos. Videos wurden als Transkript gelesen,
um Themen und Behauptungen zu sammeln. Eingebaut ist nur, was eine Fachquelle stützt, in eigenen Worten.

## Angesehene Videos
- MAITHINK X: Protein-Hype wissenschaftlich geprüft (youtube.com/watch?v=a2OsUsnHeJM)
- Jeff Nippard: What To Eat Before, During & After Training (PM8kiHcAD7Q)
- DoktorWeigl: Ernährung & Sport (PTX01GInnQw)
- Children's Hospital Colorado, Sport-Diätologin: Young Athletes (DG62RReOV9Y)
- Prof. Ingo Froböse: Top-5-Lebensmittel für Ausdauer (30WKXRGXjtc)

## Eingebaut
| Regel | Beleg |
|---|---|
| Unter 5 h Sport pro Woche kein Mehrbedarf an Eiweiß (19 bis unter 65) | DGE 2020, Positionspapier Proteinzufuhr im Sport |
| Muskelaufbau: etwas mehr Eiweiß, auf 3 bis 4 Mahlzeiten verteilt | DGE 2020; ISSN 2017 „protein and exercise“ |
| Kein enges Zeitfenster nach dem Training, Tagesmenge zählt mehr | ISSN 2017 „nutrient timing“ |
| Wirkung des Trainings auf den Muskelaufbau hält mindestens 24 h | ISSN 2017 „protein and exercise“ |
| Kohlenhydrate vorher und währenddessen vor allem bei langer, harter Belastung | ISSN 2017 „nutrient timing“ (über 60 bis 90 min) |
| Obst und Gemüse jeden Tag reichlich | WHO, Healthy diet |
| Beim Gewicht zählt vor allem das Essen, Training allein wenig | ACSM 2009, Gewichtsabnahme (nur Zusammenfassungen gelesen) |
| Junge Sportler: satt essen, Bedarf aus normalem Essen, keine Nahrungsergänzung auf eigene Faust | DGE „Ernährung und Sport“; Sports Dietitians Australia 2014; Übersicht 2025 (PMC12430154) |
| Energydrinks nicht zum Training | BfR, Stellungnahme zu Energydrinks |

Links: https://pmc.ncbi.nlm.nih.gov/articles/PMC5596471/ · https://pmc.ncbi.nlm.nih.gov/articles/PMC5477153/ ·
https://www.dge.de/presse/meldungen/2020/positionspapier-zur-proteinzufuhr-im-sport/ ·
https://www.who.int/news-room/fact-sheets/detail/healthy-diet

## Nicht übernommen
- „3 bis 4 g Eiweiß pro kg sind unbedenklich“ (widerspricht der Vorsicht der DGE ab 2 g/kg).
- „Ingwer beschleunigt die Heilung“ (kein Beleg geprüft).
- „Die Mahlzeit vor dem Training ist die wichtigste des Tages“ (Meinung).
- Feste Gramm- und Kalorienvorgaben rund ums Training (unter 18 keine Zahlen, sonst unnötig).
- Kreatin und andere Supplements (die App empfiehlt keine).

## Warum kein neues Netz
Die Tipps sind wenige belegte Regeln. Ein Netz könnte sie nur nachahmen und wäre schlechter prüfbar.
Bei den vorgeschlagenen Gerichten zählt mit, was der Nutzer mag (wie beim Essensplan).

## Prüfen
`node ki/training/pruefe_ki.js tipps 20000 11` prüft Allergien, Ernährungsweise, unter 18, Zahlen,
Druckwörter und Lebensmittelnamen in den Texten.
