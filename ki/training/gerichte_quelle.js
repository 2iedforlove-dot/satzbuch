/* Quelle für ki/gerichte.js. Zutaten mit USDA-Nummer (FoodData Central, SR Legacy, CC0), die Nährwerte rechnet baue_gerichte.js daraus aus.
   Preise sind grobe Schätzungen für österreichische Supermärkte (€/kg) und dienen nur zum Sortieren nach Budget. */

/* id: Name | USDA-Nummer | €/kg | Abteilung | Allergene | Art (leer = vegan, m = Milch/Ei/Honig, fisch, fleisch, rind, schwein) | Gramm je Stück */
const ZUTATEN = `
hafer: Haferflocken | 173904 | 2 | Trocken | gluten
vollbrot: Vollkornbrot | 172688 | 5 | Brot | gluten | | 50
roggen: Roggenbrot | 172684 | 5 | Brot | gluten | | 50
knaecke: Knäckebrot | 172739 | 7 | Brot | gluten | | 12
gfbrot: glutenfreies Brot | 174100 | 12 | Brot | ei | m | 40
pita: Vollkorn-Pita | 174916 | 6 | Brot | gluten | | 60
wrap: Weizen-Wraps | 167535 | 6 | Brot | gluten | | 60
maiswrap: Mais-Tortillas | 175036 | 9 | Brot | | | 30
bw: Buchweizenmehl | 170687 | 5 | Trocken |
reis: Reis | 168877 | 3 | Trocken |
nudel: Nudeln (ohne Ei) | 168927 | 2.5 | Trocken | gluten
vnudel: Vollkornnudeln | 169738 | 3 | Trocken | gluten
gfnudel: glutenfreie Maisnudeln | 168899 | 5 | Trocken |
reisnudel: Reisnudeln | 169742 | 6 | Trocken |
couscous: Couscous | 169699 | 4 | Trocken | gluten
bulgur: Bulgur | 170688 | 4 | Trocken | gluten
quinoa: Quinoa | 168874 | 8 | Trocken |
hirse: Hirse | 169702 | 4 | Trocken |
erdapfel: Erdäpfel | 170026 | 1.5 | Gemüse | | | 150
suesskart: Süßkartoffeln | 168482 | 3 | Gemüse | | | 250
linsen: braune Linsen, trocken | 172420 | 4 | Trocken |
rlinsen: rote Linsen | 174284 | 4.5 | Trocken |
kicher: Kichererbsen (Dose) | 173800 | 4 | Dosen |
kidney: Kidneybohnen (Dose) | 174285 | 4 | Dosen |
wbohne: weiße Bohnen (Dose) | 175204 | 4 | Dosen |
sbohne: schwarze Bohnen (Dose) | 175188 | 5 | Dosen |
tofu: Tofu | 173788 | 9 | Kühlregal | soja
edamame: Edamame, gefroren | 168410 | 9 | Tiefkühl | soja
huhn: Hühnerbrust | 171077 | 13 | Fleisch | | fleisch
keule: Hühner-Oberkeule ohne Haut | 173627 | 10 | Fleisch | | fleisch
pute: Putenbrust | 171098 | 14 | Fleisch | | fleisch
putehack: Putenfaschiertes | 172850 | 12 | Fleisch | | fleisch
rindhack: mageres Rinderfaschiertes | 174030 | 14 | Fleisch | | rind
rind: Rindersteak | 174055 | 28 | Fleisch | | rind
schwein: Schweinsfilet | 168249 | 14 | Fleisch | | schwein
schinken: Schinken | 173863 | 15 | Kühlregal | | schwein
lachs: Lachsfilet | 175167 | 28 | Fisch | fisch | fisch
thun: Thunfisch (Dose, im eigenen Saft) | 173709 | 11 | Dosen | fisch | fisch
seelachs: Seelachsfilet | 173725 | 12 | Fisch | fisch | fisch
forelle: Forellenfilet | 173717 | 22 | Fisch | fisch | fisch
garnele: Garnelen | 175179 | 22 | Fisch | krebstiere | fisch
ei: Eier | 171287 | 6 | Kühlregal | ei | m | 55
milch: Milch | 171267 | 1.4 | Kühlregal | milch | m
joghurt: Naturjoghurt | 170886 | 2.5 | Kühlregal | milch | m
skyr: Skyr | 170894 | 5 | Kühlregal | milch | m
huetten: Hüttenkäse | 172182 | 7 | Kühlregal | milch | m
gouda: Gouda | 171241 | 10 | Kühlregal | milch | m
mozz: Mozzarella | 170847 | 8 | Kühlregal | milch | m
feta: Feta | 173420 | 11 | Kühlregal | milch | m
hart: Hartkäse, gerieben | 170848 | 18 | Kühlregal | milch | m
frisch: Frischkäse, leicht | 169079 | 7 | Kühlregal | milch | m
ricotta: Ricotta | 171248 | 7 | Kühlregal | milch | m
rahm: Sauerrahm | 173442 | 4 | Kühlregal | milch | m
butter: Butter | 173430 | 10 | Kühlregal | milch | m
sojadrink: Sojadrink | 175218 | 1.8 | Kühlregal | soja
mandeldrink: Mandeldrink | 174832 | 2.2 | Kühlregal | nuesse
kokos: Kokosmilch | 170173 | 5 | Dosen |
oel: Olivenöl | 171413 | 10 | Trocken |
roel: Rapsöl | 172336 | 4 | Trocken |
banane: Bananen | 173944 | 1.9 | Obst | | | 120
apfel: Äpfel | 171688 | 2.5 | Obst | | | 160
birne: Birnen | 169118 | 3 | Obst | | | 160
orange: Orangen | 169097 | 2.5 | Obst | | | 160
beere: Heidelbeeren, gefroren | 173950 | 8 | Tiefkühl |
himbeer: Himbeeren, gefroren | 168209 | 8 | Tiefkühl |
traube: Trauben | 174683 | 4 | Obst |
mango: Mango | 169910 | 5 | Obst | | | 200
ananas: Ananas | 169124 | 3 | Obst |
kiwi: Kiwi | 168153 | 4 | Obst | | | 75
rosinen: Rosinen | 168164 | 7 | Trocken | sulfite
dattel: Datteln | 171726 | 9 | Trocken | | | 8
marille: getrocknete Marillen | 173941 | 11 | Trocken | sulfite
zitrone: Zitronensaft | 167747 | 4 | Obst |
apfelmus: Apfelmus ohne Zucker | 167772 | 3 | Dosen |
tomate: Tomaten | 170457 | 3.5 | Gemüse | | | 100
dosentom: gehackte Tomaten (Dose) | 170501 | 2.5 | Dosen |
mark: Tomatenmark | 170459 | 6 | Dosen |
gurke: Gurke | 168409 | 2.5 | Gemüse | | | 350
paprika: Paprika | 170108 | 5 | Gemüse | | | 150
karotte: Karotten | 170393 | 1.5 | Gemüse | | | 80
zwiebel: Zwiebeln | 170000 | 1.5 | Gemüse | | | 80
knob: Knoblauch | 169230 | 10 | Gemüse | | | 4
brokkoli: Brokkoli | 170379 | 4 | Gemüse |
spinat: Blattspinat, gefroren | 169287 | 4 | Tiefkühl |
zucchini: Zucchini | 169291 | 3 | Gemüse | | | 200
karfiol: Karfiol | 169986 | 3 | Gemüse |
erbse: Erbsen, gefroren | 170016 | 4 | Tiefkühl |
mais: Mais (Dose) | 169214 | 5 | Dosen |
champ: Champignons | 169251 | 6 | Gemüse |
salat: Blattsalat | 169249 | 6 | Gemüse |
kraut: Weißkraut | 169975 | 1.5 | Gemüse |
rotkraut: Rotkraut | 169977 | 1.8 | Gemüse |
fisole: Fisolen, gefroren | 169962 | 4 | Tiefkühl |
kuerbis: Butternuss-Kürbis | 169295 | 2.5 | Gemüse |
ruebe: Rote Rüben | 169145 | 3 | Gemüse |
avocado: Avocado | 171705 | 7 | Gemüse | | | 140
lauch: Lauch | 169246 | 3 | Gemüse |
sauerkraut: Sauerkraut | 169279 | 2.5 | Dosen |
olive: schwarze Oliven | 169094 | 8 | Dosen |
mandel: Mandeln | 170567 | 13 | Trocken | nuesse
walnuss: Walnüsse | 170187 | 15 | Trocken | nuesse
hasel: Haselnüsse | 170581 | 14 | Trocken | nuesse
cashew: Cashews | 170162 | 15 | Trocken | nuesse
erdmus: Erdnussmus | 172470 | 9 | Trocken | erdnuss
sonnen: Sonnenblumenkerne | 170562 | 5 | Trocken |
kuerbisk: Kürbiskerne | 170556 | 13 | Trocken |
chia: Chiasamen | 170554 | 9 | Trocken |
lein: geschrotete Leinsamen | 169414 | 4 | Trocken |
sesam: Sesam | 170150 | 8 | Trocken | sesam
tahin: Tahin | 170189 | 13 | Trocken | sesam
hummus: Hummus | 174289 | 9 | Kühlregal | sesam
honig: Honig | 169640 | 10 | Trocken | | m
kakao: Kakaopulver | 169593 | 12 | Trocken |
schoko: dunkle Schokolade | 170273 | 15 | Trocken | milch,soja | m
sojasauce: Sojasauce | 174277 | 8 | Trocken | soja,gluten
senf: Senf | 172234 | 4 | Trocken | senf
pesto: Basilikum-Pesto | 171580 | 12 | Trocken | milch,nuesse | m
salsa: Tomatensalsa | 174524 | 6 | Trocken |
curry: Currypulver | 170924 | 30 | Trocken | senf,sellerie
bruehe: Gemüsesuppe (flüssig) | 171583 | 0.5 | Trocken | sellerie
ingwer: Ingwer | 169231 | 8 | Gemüse |
petersil: Petersilie | 170416 | 15 | Gemüse |
basil: Basilikum | 172232 | 25 | Gemüse |
`;

/* Name | Art (f Frühstück, h Hauptgericht, s Snack) | Minuten | Zutaten in Gramm für 1 Person | Zubereitung
   Kennzeichen hinter den Minuten: o = Ofen, k = kalt/ohne Kochen, m = gut zum Mitnehmen */
const GERICHTE = `
Porridge mit Banane | f | 10 | hafer 65, milch 220, banane 120, walnuss 12 | Haferflocken in der Milch 5 Minuten köcheln. Banane und Nüsse darauf.
Porridge mit Apfel und Leinsamen | f | 10 | hafer 70, sojadrink 250, apfel 120, lein 10, rosinen 15 | Haferflocken mit dem Sojadrink 5 Minuten köcheln, geriebenen Apfel und den Rest unterrühren.
Overnight Oats mit Beeren | f | 5 km | hafer 70, skyr 150, milch 120, beere 100, chia 8 | Abends alles im Glas verrühren und kalt stellen. In der Früh fertig.
Schoko-Overnight-Oats | f | 5 km | hafer 70, sojadrink 220, kakao 8, banane 100, erdmus 15 | Banane zerdrücken, alles verrühren, über Nacht kalt stellen.
Skyr-Schüssel mit Haferflocken | f | 5 k | skyr 250, hafer 50, himbeer 100, mandel 15, honig 10 | Alles in eine Schüssel schichten.
Joghurt mit Obst und Kernen | f | 5 k | joghurt 250, apfel 120, hafer 45, sonnen 15 | Apfel würfeln, mit Joghurt, Flocken und Kernen mischen.
Eierspeis mit Vollkornbrot | f | 10 | ei 165, vollbrot 100, tomate 100, butter 6 | Eier verquirlen, in Butter bei mittlerer Hitze ganz stocken lassen. Mit Brot und Tomate essen.
Spiegeleier mit Spinat | f | 12 | ei 110, spinat 120, roggen 100, oel 6 | Spinat in der Pfanne auftauen und würzen, Eier daneben durchbraten, dazu Brot.
Gemüse-Omelett | f | 15 | ei 165, paprika 80, champ 60, gouda 25, vollbrot 50, oel 5 | Gemüse anbraten, Eier darüber, Käse drauf und stocken lassen.
Hüttenkäse-Brot mit Tomate | f | 5 km | vollbrot 100, huetten 150, tomate 100, petersil 3 | Brot dick bestreichen, mit Tomate und Petersilie belegen.
Avocadobrot mit Ei | f | 12 | vollbrot 100, avocado 70, ei 110, zitrone 5 | Eier hart kochen. Avocado mit Zitrone zerdrücken, aufs Brot, Ei darauf.
Avocadobrot mit Kichererbsen | f | 8 | vollbrot 100, avocado 70, kicher 80, zitrone 8, paprika 50 | Kichererbsen und Avocado grob zerdrücken, würzen, aufs Brot, Paprika dazu.
Schinkenbrot mit Gurke | f | 5 km | roggen 100, schinken 60, frisch 30, gurke 100 | Brot bestreichen und belegen, Gurke dazu.
Lachsbrot mit Frischkäse | f | 12 | vollbrot 100, lachs 80, frisch 30, gurke 80, zitrone 5 | Lachs in der Pfanne durchbraten, zerpflücken und aufs bestrichene Brot geben.
Bananen-Pancakes | f | 15 | banane 120, ei 110, hafer 50, joghurt 80, roel 5 | Alles bis auf den Joghurt pürieren, kleine Pancakes ausbacken, mit Joghurt essen.
Buchweizen-Pancakes | f | 20 | bw 70, mandeldrink 130, apfelmus 80, himbeer 80, roel 8, lein 8 | Mehl, Drink, Leinsamen und Apfelmus verrühren, 5 Minuten quellen lassen, ausbacken. Himbeeren darauf.
Hirsebrei mit Birne | f | 20 | hirse 70, kokos 60, birne 130, sonnen 12 | Hirse in 200 ml Wasser mit Kokosmilch 15 Minuten köcheln, Birne unterheben.
Hirsebrei mit Skyr und Beeren | f | 20 | hirse 60, milch 150, skyr 120, beere 100 | Hirse mit Milch und etwas Wasser weich kochen, Skyr und Beeren dazu.
Reisbrei mit Apfelmus | f | 25 | reis 70, sojadrink 250, apfelmus 120, mandel 12 | Reis im Sojadrink bei kleiner Hitze weich köcheln, Apfelmus und Mandeln dazu.
Reisbrei mit Banane und Kokos | f | 25 | reis 70, kokos 50, banane 120, kuerbisk 12 | Reis mit 250 ml Wasser und Kokosmilch weich köcheln, Banane und Kerne darauf.
Smoothie mit Haferflocken | f | 5 km | milch 250, banane 120, beere 80, hafer 50, skyr 100 | Alles fein mixen.
Grüner Smoothie mit Erdnussmus | f | 5 km | sojadrink 300, banane 120, spinat 50, erdmus 20, hafer 40 | Alles fein mixen.
Mango-Kokos-Smoothie | f | 5 km | mango 150, banane 120, kokos 60, chia 12, orange 120 | Mit etwas Wasser fein mixen.
Müsli mit Nüssen | f | 5 k | hafer 70, milch 200, hasel 15, rosinen 15, apfel 80 | Alles in die Schüssel, kurz ziehen lassen.
Erdnussbutter-Banane-Brot | f | 5 km | vollbrot 100, erdmus 25, banane 100 | Brot bestreichen, Banane in Scheiben darauf.
Hummusbrot mit Gemüse | f | 5 km | vollbrot 100, hummus 60, gurke 80, paprika 60 | Brot bestreichen, Gemüse darauf oder dazu.
Käsebrot mit Apfel | f | 5 km | roggen 100, gouda 40, apfel 150 | Brot belegen, Apfel dazu.
Glutenfreies Brot mit Ei | f | 12 | gfbrot 80, ei 110, tomate 100, avocado 40 | Eier hart kochen, mit Avocado und Tomate aufs Brot.
Tofu-Rührei | f | 12 | tofu 180, paprika 80, zwiebel 30, vollbrot 80, oel 6 | Tofu zerbröseln, mit Zwiebel und Paprika kräftig anbraten und würzen.
Erdäpfel-Gemüse-Pfanne mit Ei | f | 20 | erdapfel 250, ei 110, paprika 80, zwiebel 40, oel 8 | Gekochte Erdäpfel in Scheiben anbraten, Gemüse dazu, Eier darüber ganz stocken lassen.
Süßkartoffel-Frühstückspfanne | f | 20 | suesskart 250, sbohne 100, avocado 50, salsa 40, oel 6 | Süßkartoffel klein würfeln, 12 Minuten braten, Bohnen dazu, mit Avocado und Salsa essen.
Ricotta-Brot mit Birne | f | 5 k | vollbrot 100, ricotta 90, birne 120, honig 8 | Brot mit Ricotta bestreichen, Birne darauf, wenig Honig darüber.
Huhn mit Reis und Brokkoli | h | 25 m | huhn 160, reis 80, brokkoli 200, oel 10, zitrone 8 | Reis kochen. Huhn in Streifen ganz durchbraten, Brokkoli 5 Minuten dämpfen, mit Zitrone und Öl mischen.
Hühner-Curry mit Kokosmilch | h | 30 m | huhn 150, reis 70, kokos 70, paprika 120, karotte 80, curry 4, zwiebel 40 | Huhn und Gemüse anbraten, Curry und Kokosmilch dazu, 12 Minuten köcheln. Mit Reis essen.
Hühner-Wrap | h | 15 m | huhn 130, wrap 120, salat 50, tomate 80, joghurt 50, mais 40, oel 5 | Huhn durchbraten, mit Gemüse und Joghurt in die Wraps rollen.
Huhn aus dem Ofen mit Erdäpfeln | h | 50 o | keule 180, erdapfel 350, karotte 120, zwiebel 60, oel 12 | Alles klein schneiden, würzen, bei 200 °C etwa 40 Minuten backen, bis das Fleisch durch ist.
Hühner-Nudelsuppe | h | 30 m | keule 150, nudel 65, karotte 100, lauch 60, erbse 60, bruehe 400, oel 5 | Huhn in der Suppe 15 Minuten köcheln, zerpflücken, Gemüse und Nudeln fertig garen.
Puten-Gemüse-Pfanne mit Reisnudeln | h | 20 | pute 150, reisnudel 80, paprika 100, karotte 80, sojasauce 15, roel 10, ingwer 5 | Pute durchbraten, Gemüse 4 Minuten mitbraten, Nudeln und Sojasauce dazu.
Putengeschnetzeltes mit Champignons | h | 25 | pute 150, nudel 80, champ 150, rahm 40, zwiebel 50, oel 8 | Pute anbraten, Champignons und Zwiebel dazu, mit Sauerrahm verrühren, zu den Nudeln.
Puten-Chili | h | 35 m | putehack 130, kidney 120, mais 60, dosentom 200, zwiebel 50, paprika 80, reis 45, oel 5 | Faschiertes krümelig durchbraten, Rest dazu, 20 Minuten köcheln, mit Reis.
Putenlaibchen mit Erdäpfelsalat | h | 40 | putehack 140, erdapfel 300, gurke 100, zwiebel 40, senf 8, oel 10, petersil 4 | Laibchen formen und durchbraten. Gekochte Erdäpfel mit Gurke, Senf und Öl marinieren.
Spaghetti Bolognese | h | 35 m | rindhack 120, vnudel 85, dosentom 200, karotte 60, zwiebel 50, hart 10, oel 5 | Faschiertes und Gemüse anbraten, Tomaten dazu, 20 Minuten köcheln.
Chili con Carne | h | 40 m | rindhack 120, kidney 130, dosentom 200, mais 60, zwiebel 50, reis 50, oel 5 | Faschiertes anbraten, alles dazu, 25 Minuten köcheln, mit Reis.
Steakstreifen mit Erdäpfeln und Fisolen | h | 30 | rind 150, erdapfel 350, fisole 200, oel 12, knob 4 | Erdäpfel kochen, Fisolen garen, Steak in Streifen scharf anbraten.
Rindfleisch-Brokkoli-Pfanne | h | 25 | rind 140, reis 80, brokkoli 200, sojasauce 15, roel 10, ingwer 5 | Fleisch kurz scharf anbraten, Brokkoli mit etwas Wasser garen, Sojasauce dazu, mit Reis.
Burger-Schüssel | h | 25 | rindhack 140, erdapfel 300, salat 60, tomate 100, gurke 80, gouda 20, senf 8, oel 6 | Erdäpfelspalten braten, Faschiertes krümelig durchbraten, mit Salat in eine Schüssel geben.
Faschierte Laibchen mit Püree | h | 40 | rindhack 130, erdapfel 320, milch 60, erbse 120, zwiebel 40, butter 8 | Laibchen durchbraten, Erdäpfel kochen und mit Milch und Butter stampfen, Erbsen dazu.
Gefüllte Paprika | h | 50 o | rindhack 120, paprika 300, reis 50, dosentom 200, zwiebel 40, oel 5 | Faschiertes mit gekochtem Reis in die Paprika füllen, in Tomatensauce 35 Minuten bei 190 °C garen.
Schweinsfilet mit Erdäpfeln und Sauerkraut | h | 35 | schwein 150, erdapfel 350, sauerkraut 200, oel 10 | Erdäpfel kochen, Filet in Scheiben durchbraten, Kraut erwärmen.
Schweinsfilet mit Gemüsereis | h | 25 | schwein 150, reis 80, erbse 80, karotte 80, lauch 60, roel 10 | Reis mit Gemüse garen, Filet in Scheiben durchbraten.
Schinken-Nudeln mit Erbsen | h | 20 | schinken 80, vnudel 90, erbse 120, rahm 40, hart 12, oel 4 | Nudeln kochen, Schinken und Erbsen anbraten, mit Rahm und Käse mischen.
Krautfleckerl mit Schinken | h | 30 | kraut 250, nudel 85, schinken 70, zwiebel 60, roel 12 | Zwiebel und Kraut goldbraun braten, Schinken und gekochte Nudeln dazu.
Lachs mit Erdäpfeln und Spinat | h | 30 | lachs 140, erdapfel 320, spinat 200, rahm 25, zitrone 8 | Erdäpfel kochen, Lachs 8 Minuten durchbraten, Spinat mit Rahm erwärmen.
Lachs-Nudeln mit Brokkoli | h | 25 | lachs 110, nudel 80, brokkoli 200, frisch 40, zitrone 10 | Nudeln kochen, Brokkoli 4 Minuten mitkochen, Lachs durchbraten, mit Frischkäse mischen.
Ofenlachs mit Süßkartoffel | h | 40 o | lachs 130, suesskart 300, fisole 150, oel 8, zitrone 8 | Süßkartoffel 20 Minuten bei 200 °C backen, Lachs und Fisolen dazu, 15 Minuten weiter.
Seelachs mit Gemüsereis | h | 25 | seelachs 180, reis 80, zucchini 150, paprika 100, oel 12, zitrone 10 | Reis kochen, Gemüse braten, Fisch darauf legen und zugedeckt 8 Minuten garen.
Fisch mit Erdäpfelpüree | h | 35 | seelachs 190, erdapfel 330, milch 60, karotte 150, butter 12 | Erdäpfel und Karotten kochen, Erdäpfel stampfen, Fisch in Butter durchbraten.
Forelle mit Petersilienerdäpfeln | h | 30 | forelle 160, erdapfel 330, petersil 6, salat 60, oel 10, zitrone 10 | Erdäpfel kochen und in Öl und Petersilie schwenken, Forelle beidseitig durchbraten.
Thunfisch-Nudeln | h | 20 m | thun 120, vnudel 90, dosentom 200, zwiebel 40, olive 20, oel 8 | Zwiebel anbraten, Tomaten, Oliven und Thunfisch dazu, mit Nudeln mischen.
Thunfisch-Bohnen-Salat | h | 10 km | thun 130, wbohne 180, zwiebel 30, tomate 150, gurke 100, oel 14, zitrone 10, vollbrot 50 | Alles klein schneiden und marinieren, Brot dazu.
Thunfisch-Reis-Salat | h | 25 m | thun 130, reis 80, mais 80, paprika 100, oel 12, zitrone 10 | Reis kochen und abkühlen lassen, mit allem mischen.
Garnelen-Reisnudeln | h | 20 | garnele 160, reisnudel 85, zucchini 120, karotte 80, kokos 50, ingwer 5, roel 6 | Garnelen und Gemüse anbraten, bis die Garnelen ganz rosa sind, Kokosmilch und Nudeln dazu.
Fisch-Tacos | h | 20 | seelachs 170, maiswrap 120, rotkraut 100, avocado 60, salsa 50, roel 8, zitrone 8 | Fisch durchbraten, mit Kraut, Avocado und Salsa in die Tortillas geben.
Linsensuppe | h | 30 m | rlinsen 90, karotte 100, zwiebel 50, erdapfel 120, oel 10, zitrone 8 | Gemüse anbraten, Linsen und 500 ml Wasser dazu, 20 Minuten köcheln, würzen.
Linsen-Bolognese | h | 30 m | rlinsen 70, vnudel 80, dosentom 220, karotte 70, zwiebel 50, oel 8 | Gemüse anbraten, Linsen, Tomaten und etwas Wasser dazu, 15 Minuten köcheln.
Linsen-Dal mit Reis | h | 30 m | rlinsen 75, reis 60, kokos 55, dosentom 120, zwiebel 50, ingwer 6, spinat 80, roel 4 | Zwiebel und Ingwer anbraten, Linsen, Tomaten, Kokosmilch und Wasser dazu, 18 Minuten köcheln.
Kichererbsen-Curry | h | 25 m | kicher 180, reis 65, kokos 70, spinat 120, dosentom 120, curry 4, zwiebel 50 | Zwiebel mit Curry anbraten, Rest dazu, 12 Minuten köcheln, mit Reis.
Kichererbsen-Bulgur-Salat | h | 20 m | kicher 150, bulgur 65, gurke 120, tomate 120, petersil 10, oel 12, zitrone 15 | Bulgur quellen lassen, mit allem mischen.
Ofengemüse mit Kichererbsen | h | 45 o | kicher 180, suesskart 220, paprika 120, zucchini 120, oel 12, tahin 15 | Gemüse und Kichererbsen würzen, 35 Minuten bei 200 °C backen, Tahin darüber.
Chili sin Carne | h | 35 m | kidney 150, sbohne 100, mais 60, dosentom 220, paprika 80, zwiebel 50, reis 55, oel 8 | Gemüse anbraten, alles dazu, 20 Minuten köcheln, mit Reis.
Bohnen-Burrito | h | 20 m | wrap 120, sbohne 150, mais 50, avocado 50, salsa 50, salat 40 | Bohnen mit Salsa erwärmen, alles in die Wraps rollen.
Bohnen-Tacos | h | 20 | maiswrap 120, sbohne 180, avocado 70, salsa 60, rotkraut 80, mais 40 | Bohnen würzen und erwärmen, Tortillas füllen.
Tofu-Gemüse-Pfanne mit Reis | h | 25 m | tofu 200, reis 75, brokkoli 150, karotte 80, sojasauce 15, roel 10, sesam 6 | Tofu knusprig braten, Gemüse dazu, mit Sojasauce ablöschen, mit Reis.
Tofu-Curry | h | 25 m | tofu 180, reis 70, kokos 60, paprika 100, fisole 100, curry 4, roel 5 | Tofu anbraten, Gemüse, Curry und Kokosmilch dazu, 10 Minuten köcheln.
Nudeln mit Tofu-Sugo | h | 30 m | tofu 170, vnudel 80, dosentom 220, zwiebel 50, karotte 60, oel 8, mark 15 | Tofu zerbröseln und kräftig anbraten, Gemüse und Tomaten dazu, 15 Minuten köcheln.
Edamame-Quinoa-Schüssel | h | 25 m | edamame 150, quinoa 70, karotte 80, gurke 100, avocado 40, sesam 6, zitrone 12 | Quinoa kochen, Edamame 5 Minuten garen, alles in eine Schüssel schichten.
Quinoa-Salat mit Feta | h | 25 m | quinoa 75, feta 60, kicher 80, gurke 120, tomate 120, oel 8, zitrone 10 | Quinoa kochen und abkühlen lassen, mit allem mischen.
Quinoa-Bohnen-Pfanne | h | 25 m | quinoa 80, sbohne 150, paprika 120, mais 60, avocado 50, oel 6, zitrone 8 | Quinoa kochen, Gemüse anbraten, Bohnen und Quinoa dazu, Avocado darauf.
Hirse-Gemüse-Pfanne | h | 30 m | hirse 85, kicher 120, zucchini 150, karotte 80, kuerbisk 15, oel 10 | Hirse 15 Minuten garen, Gemüse anbraten, alles mischen.
Hirse-Laibchen mit Joghurt | h | 35 | hirse 75, ei 55, karotte 80, gouda 35, joghurt 120, salat 60, roel 10 | Hirse weich kochen, mit Ei, Karotte und Käse zu Laibchen formen und durchbraten.
Kürbiscurry mit Linsen | h | 35 m | kuerbis 250, linsen 60, kokos 60, reis 50, zwiebel 50, ingwer 5, roel 6 | Linsen 20 Minuten vorkochen, Kürbis und Zwiebel anbraten, alles mit Kokosmilch fertig garen.
Erdäpfel-Linsen-Salat | h | 35 m | erdapfel 250, linsen 65, ruebe 100, zwiebel 30, oel 14, senf 8, petersil 5 | Linsen und Erdäpfel kochen, mit Roten Rüben marinieren.
Ofenerdäpfel mit Hüttenkäse | h | 50 o | erdapfel 400, huetten 200, gurke 100, petersil 5, oel 8, salat 50 | Erdäpfel bei 200 °C 45 Minuten backen, mit Hüttenkäse füllen, Salat dazu.
Ofenerdäpfel mit Bohnen | h | 50 o | erdapfel 400, wbohne 150, dosentom 120, zwiebel 40, oel 10 | Erdäpfel backen, Bohnen mit Zwiebel und Tomaten 10 Minuten köcheln, darüber geben.
Erdäpfelgulasch | h | 35 m | erdapfel 400, zwiebel 100, paprika 120, kidney 120, mark 20, oel 12 | Zwiebel goldbraun braten, Rest mit 300 ml Wasser dazu, 20 Minuten köcheln.
Gemüse-Frittata | h | 30 o | ei 165, erdapfel 250, zucchini 120, feta 40, paprika 80, oel 6 | Gekochte Erdäpfel und Gemüse anbraten, Eier und Feta dazu, 15 Minuten bei 180 °C stocken lassen.
Shakshuka | h | 25 | ei 165, dosentom 300, paprika 120, zwiebel 50, pita 90, oel 8 | Gemüse und Tomaten 12 Minuten köcheln, Eier hineinschlagen und zugedeckt ganz garen, Pita dazu.
Spinat mit Erdäpfeln und Ei | h | 30 | spinat 250, erdapfel 350, ei 110, milch 50, butter 10 | Erdäpfel kochen und anrösten, Spinat mit Milch cremig rühren, Eier durchbraten.
Kaspressknödel auf Salat | h | 35 | vollbrot 100, ei 55, gouda 50, milch 60, zwiebel 40, salat 80, roel 10 | Brot in Milch und Ei einweichen, mit Käse und Zwiebel zu Laibchen formen, durchbraten.
Topfen-Nudeln mit Skyr | h | 20 | nudel 90, skyr 200, lauch 80, kuerbisk 15, oel 8 | Nudeln kochen, Lauch anbraten, Skyr abseits vom Herd unterrühren, Kerne darüber.
Spinat-Ricotta-Nudeln | h | 20 | vnudel 90, ricotta 100, spinat 180, hart 12, knob 4, oel 6 | Spinat mit Knoblauch erwärmen, Ricotta unterrühren, mit Nudeln mischen.
Nudeln mit Tomatensauce und Mozzarella | h | 20 | vnudel 90, dosentom 250, mozz 60, basil 5, zwiebel 40, oel 6 | Sauce 12 Minuten köcheln, Nudeln unterheben, Mozzarella darauf.
Pesto-Nudeln mit weißen Bohnen | h | 20 m | nudel 80, pesto 25, wbohne 130, tomate 120, salat 40 | Nudeln kochen, Bohnen die letzten 2 Minuten mitkochen, mit Pesto und Tomaten mischen.
Glutenfreie Nudeln mit Gemüse-Linsen-Sugo | h | 30 m | gfnudel 80, rlinsen 50, dosentom 220, zucchini 120, zwiebel 50, oel 10 | Gemüse anbraten, Linsen, Tomaten und Wasser dazu, 15 Minuten köcheln.
Glutenfreie Nudeln mit Huhn | h | 25 m | gfnudel 80, huhn 130, tomate 150, zucchini 120, oel 12, basil 5 | Huhn durchbraten, Gemüse dazu, mit Nudeln mischen.
Couscous-Salat mit Feta | h | 15 m | couscous 80, feta 50, paprika 100, gurke 100, kicher 70, oel 8, zitrone 10 | Couscous mit heißem Wasser quellen lassen, alles mischen.
Couscous mit Ofengemüse | h | 40 om | couscous 80, zucchini 150, paprika 120, kicher 130, oel 12, zitrone 8 | Gemüse und Kichererbsen 25 Minuten bei 200 °C backen, mit Couscous mischen.
Bulgur-Pfanne mit Huhn | h | 25 m | bulgur 75, huhn 130, paprika 120, zwiebel 50, dosentom 100, joghurt 60, oel 8 | Huhn und Gemüse durchbraten, Bulgur und 200 ml Wasser dazu, 12 Minuten quellen lassen.
Gefüllte Pita mit Hummus | h | 10 km | pita 120, hummus 80, kicher 60, tomate 80, gurke 80, salat 40 | Pita aufschneiden und füllen.
Gemüsereis mit Ei | h | 20 m | reis 85, ei 110, erbse 100, karotte 80, lauch 50, roel 10 | Gekochten Reis mit Gemüse anbraten, Eier dazu und ganz stocken lassen.
Erdnuss-Nudeln mit Tofu | h | 20 m | nudel 75, tofu 130, erdmus 25, karotte 80, kraut 100, sojasauce 12, zitrone 8 | Tofu braten, Gemüse dazu, Erdnussmus mit Sojasauce und Wasser verrühren, alles mischen.
Krautsuppe mit weißen Bohnen | h | 35 m | kraut 200, wbohne 200, erdapfel 200, karotte 80, zwiebel 50, oel 14 | Gemüse anbraten, 500 ml Wasser dazu, 25 Minuten köcheln, Bohnen dazu.
Karfiol-Kichererbsen-Curry | h | 30 m | karfiol 250, kicher 150, reis 60, kokos 70, dosentom 100, zwiebel 40, ingwer 5 | Zwiebel und Ingwer anbraten, Rest dazu, 15 Minuten köcheln, mit Reis.
Gemüsesuppe mit Reis und Huhn | h | 30 m | huhn 130, reis 60, karotte 100, lauch 80, erbse 80, oel 12 | Alles in 600 ml Wasser 20 Minuten köcheln, Huhn zerpflücken, würzen.
Apfel mit Erdnussmus | s | 3 km | apfel 160, erdmus 20 | Apfel in Spalten schneiden und eintunken.
Banane mit Mandeln | s | 1 km | banane 120, mandel 20 | Einpacken und mitnehmen.
Skyr mit Beeren | s | 3 k | skyr 200, beere 100, honig 8 | Verrühren.
Joghurt mit Honig und Walnuss | s | 3 k | joghurt 200, walnuss 12, honig 8 | Verrühren.
Hüttenkäse mit Ananas | s | 3 k | huetten 180, ananas 100 | Ananas klein schneiden und untermischen.
Hüttenkäse mit Gurke | s | 3 k | huetten 180, gurke 120, kuerbisk 8 | Gurke würfeln, alles mischen und würzen.
Gemüsesticks mit Hummus | s | 5 km | karotte 100, paprika 80, gurke 80, hummus 60 | Gemüse schneiden und eintunken.
Gemüsesticks mit Bohnencreme | s | 8 m | wbohne 120, karotte 120, gurke 80, oel 5, zitrone 8 | Bohnen mit Öl und Zitrone pürieren, Gemüse eintunken.
Hart gekochte Eier mit Brot | s | 10 m | ei 110, vollbrot 50 | Eier 9 Minuten kochen.
Käsewürfel mit Trauben | s | 3 km | gouda 35, traube 130 | Käse würfeln.
Nussmischung mit Rosinen | s | 1 km | hasel 12, cashew 12, rosinen 20 | Mischen und mitnehmen.
Kernmischung mit Datteln | s | 1 km | kuerbisk 15, sonnen 12, dattel 24 | Mischen und mitnehmen.
Knäckebrot mit Frischkäse | s | 3 km | knaecke 24, frisch 40, gurke 80 | Bestreichen und belegen.
Knäckebrot mit Hüttenkäse und Tomate | s | 3 km | knaecke 24, huetten 100, tomate 80 | Bestreichen und belegen.
Knäckebrot mit Hummus | s | 3 km | knaecke 24, hummus 50, tomate 60 | Bestreichen und belegen.
Mais-Tortilla mit Avocado | s | 6 m | maiswrap 60, avocado 50, tomate 60, zitrone 4 | Tortilla kurz anrösten, mit zerdrückter Avocado und Tomate füllen.
Edamame mit Salz | s | 8 m | edamame 170, zitrone 5 | 5 Minuten kochen, leicht salzen.
Geröstete Kichererbsen | s | 35 om | kicher 130, oel 5 | Trocken tupfen, würzen, 30 Minuten bei 200 °C rösten.
Schoko-Bananen-Shake | s | 5 k | milch 300, banane 100, kakao 6 | Fein mixen.
Soja-Kakao-Shake | s | 5 k | sojadrink 350, banane 80, kakao 8 | Fein mixen.
Beeren-Kokos-Shake | s | 5 km | beere 100, banane 100, kokos 35 | Mit 150 ml Wasser fein mixen.
Chia-Pudding | s | 5 km | chia 25, sojadrink 180, himbeer 70 | Chia im Drink verrühren, nach 10 Minuten noch einmal rühren, über Nacht kalt stellen.
Apfelspalten mit Zimt und Leinsamen | s | 8 | apfel 180, lein 12, oel 3 | Apfel in der Pfanne weich braten, Leinsamen darüber.
Obstsalat | s | 8 m | orange 120, apfel 100, kiwi 75, traube 60 | Alles klein schneiden.
Mango mit Joghurt | s | 5 k | mango 120, joghurt 180 | Mango würfeln und unterrühren.
Getrocknete Marillen mit Mandeln | s | 1 km | marille 35, mandel 18 | Einpacken und mitnehmen.
Hafer-Bananen-Kekse | s | 25 om | hafer 40, banane 90, rosinen 10 | Banane zerdrücken, mischen, Kekse formen, 15 Minuten bei 180 °C backen.
Dunkle Schokolade mit Orange | s | 2 k | schoko 20, orange 160 | Zusammen genießen.
Schinkenröllchen mit Gurke | s | 4 km | schinken 60, frisch 25, gurke 100, vollbrot 30 | Schinken bestreichen, um die Gurke rollen, Brot dazu.
Thunfisch-Brötchen | s | 5 m | thun 70, vollbrot 50, joghurt 20, zwiebel 15 | Thunfisch mit Joghurt verrühren und aufs Brot geben.
Ofen-Süßkartoffel mit Salsa | s | 40 o | suesskart 200, salsa 50, oel 4 | In Spalten schneiden, 30 Minuten bei 200 °C backen.
Reis mit Zimt und Apfelmus | s | 20 m | reis 35, apfelmus 120, sonnen 8 | Reis weich kochen, mit Apfelmus, Zimt und Kernen mischen.
`;
module.exports = { ZUTATEN, GERICHTE };
