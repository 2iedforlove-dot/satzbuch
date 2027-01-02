/* Was die eigene KI über Essen und Training weiß. Nur belegte Angaben (Quellen: ki/training/wissen_quellen.md), in eigenen Worten.
   Je Thema: re = eindeutige Wörter, a = Antwort, jung = Antwort unter 18 (falls anders), q = Quelle, die die App nennt („“ = Trainingspraxis).
   essen:1 = fällt unter die Essens-Sperren. al/art = Thema dreht sich um ein Essen: bei Allergie oder Ernährungsweise gilt „ohne“.
   {Joghurt, Linsen} = Aufzählung, aus der Allergene und Nicht-Passendes gestrichen werden. Jedes Wort darin steht in ESS.
   Keine Kalorien, unter 18 keine Gramm. Nach Änderungen: node ki/training/pruefe_frag.js */
(() => {
  /* Wort: [Allergene, Art] – Art: m = Milch/Ei (nicht vegan), fisch, fleisch */
  const ESS = {
    'Joghurt': ['milch', 'm'], 'Topfen': ['milch', 'm'], 'Skyr': ['milch', 'm'], 'Käse': ['milch', 'm'], 'Milch': ['milch', 'm'], 'Buttermilch': ['milch', 'm'],
    'Eier': ['ei', 'm'], 'Eierspeise': ['ei', 'm'], 'Fisch': ['fisch', 'fisch'], 'Huhn': ['', 'fleisch'], 'mageres Fleisch': ['', 'fleisch'], 'Fleisch': ['', 'fleisch'],
    'Linsen': ['', ''], 'Bohnen': ['', ''], 'Kichererbsen': ['', ''], 'Erbsen': ['', ''], 'Tofu': ['soja', ''], 'Sojadrink': ['soja', ''],
    'Haferflocken': ['gluten', ''], 'Reiswaffeln': ['', ''], 'Vollkornbrot': ['gluten', ''], 'Vollkornnudeln': ['gluten', ''], 'Nudeln': ['gluten', ''], 'Müsli': ['gluten,nuesse', ''], 'eine Semmel': ['gluten', ''],
    'Reis': ['', ''], 'Erdäpfel': ['', ''], 'Hirse': ['', ''], 'Quinoa': ['', ''], 'Polenta': ['', ''],
    'Banane': ['', ''], 'Apfel': ['', ''], 'Obst': ['', ''], 'Beeren': ['', ''], 'getrocknetes Obst': ['sulfite', ''],
    'Gemüse': ['', ''], 'Gemüsesticks': ['', ''], 'Brokkoli': ['', ''], 'Spinat': ['', ''], 'Grünkohl': ['', ''], 'Rucola': ['', ''], 'Paprika': ['', ''], 'Karotten': ['', ''],
    'Nüsse': ['nuesse,erdnuss', ''], 'Samen': ['sesam', ''], 'Kürbiskerne': ['', ''], 'Leinsamen': ['', ''],
    'Rapsöl': ['', ''], 'Olivenöl': ['', ''], 'fetter Fisch': ['fisch', 'fisch'],
    'Mineralwasser mit viel Calcium': ['', ''], 'Wasser': ['', ''], 'ungesüßter Tee': ['', ''],
  };
  const W = {};
  const T = (id, o) => { W[id] = o; };

  /* ---------- Nährstoffe ---------- */
  T('kohlenhydrate', { essen: 1, q: 'DGE, gesundheit.gv.at', re: /kohlenhydrat|\bcarbs?\b|low ?carb/,
    a: ['Kohlenhydrate sind dein wichtigster Treibstoff fürs Training. Mehr als die Hälfte der Energie darf daraus kommen, du musst sie also nicht meiden.', 'Am meisten bringen dir {Vollkornbrot, Haferflocken, Erdäpfel, Reis, Vollkornnudeln, Hirse, Linsen, Obst, Gemüse}.'] });
  T('fett', { essen: 1, q: 'DGE, gesundheit.gv.at', re: /\bfette?\b(?! ?(weg|verbrenn|verlier|abbau))|fettsaeure|omega|welches oel|olivenoel|rapsoel|butter|margarine|schmalz|kokosoel/,
    a: ['Fett brauchst du. Besser sind die ungesättigten Fette aus {Rapsöl, Olivenöl, Nüsse, Samen, fetter Fisch}.', 'Schmalz, Kokos- und Palmfett haben viel gesättigtes Fett, davon eher wenig.'] });
  T('ballaststoffe', { essen: 1, q: 'DGE', re: /ballaststoff|faserstoff|verstopf/,
    a: ['Ballaststoffe halten lange satt und sind gut für den Darm. Viel davon haben {Vollkornbrot, Haferflocken, Linsen, Bohnen, Gemüse, Obst, Nüsse, Leinsamen}.', 'Steigere langsam und trink genug dazu, sonst drückt der Bauch.'] });
  T('vitamine', { essen: 1, q: 'DGE', re: /vitamine?\b(?! ?(d\b|b ?12|tabletten|pillen))/,
    a: ['Mit abwechslungsreichem Essen bekommst du die meisten Vitamine: mindestens 5 Portionen Obst und Gemüse am Tag, dazu {Vollkornbrot, Linsen, Nüsse, Milch, Eier}.', 'Tabletten brauchst du normalerweise nicht. Wenn du einen Mangel vermutest, lass das ärztlich prüfen.'] });
  T('vitamind', { essen: 1, q: 'DGE', re: /vitamin ?d\b|vit ?d\b|sonnenvitamin/,
    a: ['Vitamin D bildet vor allem die Haut in der Sonne, das Essen liefert nur wenig. Im Sommer reicht meist 2- bis 3-mal pro Woche kurz Gesicht und Arme in die Sonne, ohne rot zu werden.', 'Von Oktober bis März ist die Sonne dafür zu schwach. Ob du ein Präparat brauchst, klärst du mit deiner Ärztin oder deinem Arzt.'] });
  T('eisen', { essen: 1, q: 'DGE', re: /\beisen(?! ?(stange|scheibe|gewicht|stemmen|pumpen))\w*/,
    a: ['Eisen steckt in {Vollkornbrot, Haferflocken, Linsen, Bohnen, Kürbiskerne, Fleisch}. Obst oder Gemüse mit Vitamin C dazu hilft bei der Aufnahme, Kaffee und Schwarztee zum Essen bremsen sie.', 'Wer menstruiert, braucht mehr davon. Bist du ständig müde, lass das Blut ärztlich untersuchen. Eisentabletten nur, wenn ein Mangel festgestellt wurde.'] });
  T('calcium', { essen: 1, q: 'DGE', re: /calcium|kalzium|knochen(?!.*(bruch|schmerz))/,
    a: ['Gerade als Jugendliche und junge Erwachsene baust du deine Knochen auf. Calcium liefern {Milch, Joghurt, Käse, Grünkohl, Brokkoli, Rucola, Mineralwasser mit viel Calcium}.', 'Bewegung mit Belastung und Vitamin D helfen den Knochen mit.'] });
  T('kraempfe', { essen: 1, q: 'DGE, Cochrane', re: /\bkrampf|kraempf|krampft|magnesium/,
    a: ['Ob Magnesium gegen Krämpfe beim Sport hilft, ist nicht untersucht. Ein Mangel ist bei normalem Essen selten.', 'Im Moment des Krampfs hilft lockeres Dehnen. Bei Hitze und viel Schwitzen auch Salz über Essen und Trinken. Kommen Krämpfe oft oder in Ruhe, geh zu einer Ärztin oder einem Arzt.'] });
  T('vegan', { essen: 1, q: 'DGE 2024, gesundheit.gv.at', re: /\bveg(an|etar|gie)\w*|pflanzlich ernaehr|\bb ?12\b|ohne (fleisch|tier)/,
    a: ['Muskeln aufbauen geht auch vegetarisch oder vegan. Eiweiß kommt aus {Linsen, Bohnen, Kichererbsen, Erbsen, Tofu, Milch, Eier}.', 'Wer vegan isst, braucht dauerhaft ein B12-Präparat und sollte auch auf Eisen, Calcium, Jod, Omega-3 und Vitamin D achten.'],
    jung: ['Vegetarisch geht gut, Eiweiß kommt aus {Linsen, Bohnen, Kichererbsen, Erbsen, Tofu, Milch, Eier}.', 'Vegan unter 18 braucht Planung: Österreichs Ernährungskommission rät davon ab, die deutsche Fachgesellschaft DGE spricht weder dafür noch dagegen. Mach das nur mit Ärztin oder Ernährungsberatung und mit B12-Präparat.'] });

  /* ---------- Wann und wie essen ---------- */
  T('fruehstueck', { essen: 1, q: 'BZfE', re: /fruehstueck(e|en|st|t)?\b.*(wichtig|auslass|weglass|muss|noetig|schlimm|egal)|(wichtig|muss|ohne|kein\w*|nie|auslass\w*).*fruehstueck|in der frueh (keinen|nichts|kein)|morgens (keinen|nichts|kein)/,
    a: ['Mit Frühstück bist du in der Schule meist konzentrierter, und später überfällt dich weniger Heißhunger.', 'Bringst du in der Früh nichts runter, reicht etwas Kleines wie {Banane, Joghurt, Milch}, und die Jause am Vormittag darf dafür größer sein.'] });
  T('vor_training', { essen: 1, q: 'gesundheit.gv.at', re: /(vor|davor).{0,20}(training|gym|sport|match|spiel|wettkampf)|(training|gym|sport|match).{0,15}(davor|vorher)|pre ?workout (mahlzeit|essen|snack)/,
    a: ['Eine größere Mahlzeit mit Kohlenhydraten passt 2 bis 3 Stunden vor dem Training, zum Beispiel {Nudeln, Reis, Erdäpfel} mit Gemüse.', 'Wird es knapper, etwa 30 bis 60 Minuten vorher, nur noch ein kleiner Snack wie {Banane, Joghurt, Haferflocken, eine Semmel}.'] });
  T('nach_training', { essen: 1, q: 'gesundheit.gv.at, ISSN', re: /(nach|danach).{0,20}(training|gym|sport|match|workout)|(training|gym|sport|match).{0,15}(danach|nachher)|post ?workout|anaboles fenster/,
    a: ['Nach dem Training passen Kohlenhydrate und Eiweiß zusammen, zum Beispiel {Haferflocken, Vollkornbrot, Erdäpfel, Reis} mit {Topfen, Joghurt, Eier, Linsen, Bohnen}, dazu Obst.', 'Ein enges Zeitfenster gibt es nicht. Iss in der nächsten Stunde oder so, wichtiger ist, was du über den ganzen Tag isst.'] });
  T('jause', { essen: 1, q: 'gesundheit.gv.at', re: /\bjause|welche\w* snack|snack ?(idee|tipp)|pausen(brot|snack)|brotdose|znueni|(snack|essen) (fuer|in) (die |der )?(schule|arbeit|uni)/,
    a: ['Eine gute Jause: {Vollkornbrot, Müsli, Reiswaffeln} mit {Käse, Joghurt, Topfen, Kichererbsen}, dazu {Obst, Gemüsesticks} und {Wasser, ungesüßter Tee}.', 'Süßes muss nicht jeden Tag dabei sein.'] });
  T('abends', { essen: 1, q: 'DGE', re: /abends?\b.{0,30}(kohlenhydrat|essen|nudel|dick|spaet)|(kohlenhydrat|essen|nudel)\w*.{0,20}abend|nach \d\d uhr|spaet (noch )?essen|nachts essen/,
    a: ['Dass Kohlenhydrate am Abend an sich dick machen, ist nicht belegt. Es zählt, was über den ganzen Tag zusammenkommt.', 'Iss abends, wenn du Hunger hast. Nur direkt vorm Schlafen sehr schwer zu essen, kann den Schlaf stören.'] });
  T('nuechtern', { essen: 1, q: 'Übersichtsstudien', re: /nuechtern|leeren magen|intervallfasten|ohne (was )?(gegessen|fruehstueck) .{0,15}(train|lauf|sport|gym)/,
    a: ['Bei kurzen Einheiten macht es kaum einen Unterschied, bei langen Ausdauereinheiten bist du mit Essen davor besser.', 'Wird dir flau oder schwindlig, iss vorher etwas.'],
    jung: ['Für Jugendliche rate ich nicht dazu, mit leerem Magen zu trainieren, dafür fehlen Daten und du wächst noch.', 'Eine Kleinigkeit wie {Banane, Joghurt, eine Semmel} reicht schon.'] });
  T('magen', { essen: 1, q: 'Übersichtsstudien', re: /seitenstech|(magen|bauch)(problem|weh|kraempf|drueck)|(schlecht|uebel) .{0,25}(train|lauf|sport|bein)|(train|lauf|sport|bein)\w* .{0,25}(uebel|schlecht wird)|blaehung|liegt .{0,15}im magen/,
    a: ['Magenprobleme beim Sport sind häufig, vor allem bei harter Ausdauer und wenn du zu wenig getrunken hast.', 'Probier es mit mehr Abstand zwischen Essen und Training und davor weniger Fettes und Ballaststoffreiches. Bei Seitenstechen Tempo raus und ruhig ausatmen. Kommt es oft oder ist es stark, lass es ärztlich ansehen.'] });
  T('mahlzeiten', { essen: 1, q: 'DGE', re: /mahlzeiten|wie oft .{0,15}essen|alle (3|drei) stunden/,
    a: ['Eine feste Zahl an Mahlzeiten gibt es nicht. Drei Hauptmahlzeiten und nach Hunger etwas dazwischen passen für die meisten.', 'Lass Hauptmahlzeiten nicht ausfallen, sonst kommt der Heißhunger.'] });
  T('ruhetag_essen', { essen: 1, q: 'ISSN', re: /(ruhetag|pausentag|off ?day|trainingsfrei\w*|ferien|kein training|nicht trainiere).{0,30}(ess|kohlenhydrat|eiweiss|weniger)|(ess|kohlenhydrat)\w*.{0,30}(ruhetag|pausentag|off ?day|trainingsfrei)/,
    a: ['An trainingsfreien Tagen musst du nicht anders essen. Die Muskeln erholen sich und bauen noch mindestens einen Tag nach dem Training weiter.', 'Iss nach Hunger und bleib bei einer Eiweißquelle je Mahlzeit.'] });

  /* ---------- Lebensmittelgruppen ---------- */
  T('suesses', { essen: 1, q: 'gesundheit.gv.at, WHO', re: /suessigkeit|\bsuesses\b|\bnasch\w*|schoko\w*.{0,20}(erlaubt|darf|ok|problem|tag)|darf.{0,20}(schoko|kuchen|kekse)/,
    a: ['Süßes ist nicht verboten. Gelegentlich und wenig ist das Ziel, als Maß etwa eine kleine Handvoll.', 'Bevor du dir alles verbietest: Iss deine Mahlzeiten satt, dann wird der Gusto meist kleiner.'] });
  T('fastfood', { essen: 1, q: 'gesundheit.gv.at', re: /fast ?food|mc ?donald|\bmaeci\b|\bmcd?\b|burger king|\bdoener|\bkebab|imbiss|fertiggericht/,
    a: ['Fast Food ist nicht verboten, nur eher selten und nicht in riesigen Portionen.', 'Besser wird es mit Wasser statt Limo und etwas Gemüse oder Salat dazu.'] });
  T('kaffee', { essen: 1, q: 'BfR', re: /kaffee|koffein|coffein|espresso|\bmate\b|schwarztee/,
    a: ['Für gesunde Erwachsene gelten bis etwa 400 mg Koffein am Tag als unbedenklich, auf einmal höchstens 200 mg. Eine Tasse Filterkaffee hat rund 90 mg.', 'Am Nachmittag und Abend stört Koffein oft den Schlaf.'],
    jung: ['Unter 18 nur wenig Koffein: grob nicht mehr als eine Tasse Filterkaffee am Tag, und Cola oder Schwarztee zählen mit.', 'Nachmittags und abends lieber gar keins, Schlaf bringt dir für die Muskeln viel mehr.'] });
  T('softdrinks', { essen: 1, q: 'DGE', re: /\bcola\b|limo(nade)?\b|softdrink|eistee|fruchtsaft|\bsaft\b|\bsaefte|spezi|almdudler|zuckergetraenk/,
    a: ['Limo, Eistee und Nektar haben sehr viel Zucker und sind gegen den Durst nicht empfohlen.', 'Nimm {Wasser, ungesüßter Tee}. Magst du Geschmack, misch 1 Teil Saft mit 3 Teilen Wasser.'] });
  T('milch', { essen: 1, al: 'milch', art: 'm', q: 'DGE', re: /\bmilch(?! ?(reis|schoko))(produkt\w*)?\b|kuhmilch|laktose|kakao/,
    a: ['2 Portionen Milchprodukte am Tag sind empfohlen, zum Beispiel ein Glas Milch, ein Becher Joghurt oder ein Stück Käse. Sie liefern Calcium, Eiweiß, Jod und B12.', 'Nimmst du Pflanzendrinks, schau, dass Calcium, Jod, B2 und B12 zugesetzt sind.'],
    ohne: ['Calcium bekommst du auch aus {Grünkohl, Brokkoli, Rucola, Mineralwasser mit viel Calcium, Sojadrink}.', 'Bei Pflanzendrinks darauf achten, dass Calcium, Jod, B2 und B12 zugesetzt sind.'] });
  T('eier', { essen: 1, al: 'ei', art: 'm', q: 'gesundheit.gv.at, DGE', re: /\bei\b|\beier|eigelb|eiklar|cholesterin/,
    a: ['In Österreich werden bis zu 3 Eier pro Woche empfohlen, ohne Fisch und Fleisch bis zu 4. Deutschland ist mit 1 Ei strenger.', 'Das sind Planungswerte, keine Grenze, ab der etwas schadet. Rohe Eier lieber nicht, wegen Keimen.'],
    ohne: ['Eiweiß bekommst du gut ohne Ei: {Linsen, Bohnen, Kichererbsen, Tofu, Joghurt, Huhn}.'] });
  T('obst_gemuese', { essen: 1, q: 'DGE', re: /(wie ?viel|portion|am tag|genug|mehr).{0,20}(obst|gemuese|gruenzeug)|(obst|gemuese) .{0,20}(am tag|pro tag|portion)|5 am tag|fruchtzucker.{0,20}obst/,
    a: ['Mindestens 5 Portionen Obst und Gemüse am Tag, eine Portion ist ungefähr eine Handvoll. Mehr Gemüse als Obst ist ein guter Schnitt.', 'Einfach geht das so: zu jeder Mahlzeit etwas davon dazulegen.'] });
  T('vollkorn', { essen: 1, al: 'gluten', q: 'DGE', re: /vollkorn|weissmehl|(weiss|dunkl)\w* brot/,
    a: ['Mindestens ein Drittel deiner Getreideprodukte sollte Vollkorn sein. Es hält länger satt und hat mehr Vitamine und Mineralstoffe.', 'Achtung: Dunkle Farbe heißt nicht Vollkorn, schau auf den Namen oder die Zutaten. Steig langsam um.'],
    ohne: ['Auch ohne Gluten gibt es gute Beilagen: {Erdäpfel, Reis, Hirse, Quinoa, Polenta}. Vollkornreis bringt mehr Ballaststoffe.'] });
  T('nuesse', { essen: 1, al: 'nuesse', q: 'DGE', re: /\bnuss|nuesse|mandeln?\b|cashew|studentenfutter|walnu|haselnu|pistazie/,
    a: ['Eine kleine Handvoll am Tag ist ein guter Snack, am besten ungesalzen. Nüsse haben viel ungesättigtes Fett und viel Energie.', 'Auf Paranüsse sollen Kinder und Jugendliche besser verzichten.'],
    ohne: ['Als Snack passen stattdessen {Obst, Gemüsesticks, Kürbiskerne, Joghurt}. Prüf bei allem die Zutaten auf Spuren.'] });
  T('huelsenfruechte', { essen: 1, q: 'DGE', re: /huelsenfr|\blinsen\b|\bbohnen\b|kichererbse|\berbsen\b/,
    a: ['Hülsenfrüchte liefern Eiweiß, Ballaststoffe, Eisen und Magnesium. Mindestens einmal pro Woche, gern öfter, und Dose zählt auch.', 'Blähen sie, fang mit kleinen Mengen an und spül Dosenware ab.'] });
  T('fleisch', { essen: 1, art: 'fleisch', q: 'gesundheit.gv.at, DGE', re: /\bfleisch\b|\bwurst|salami|schnitzel|leberkaes|speck\b|schinken/,
    a: ['Weniger ist hier besser: Österreich empfiehlt etwa 1 bis 2 Portionen Fleisch oder Wurst pro Woche, rotes Fleisch und Wurst eher selten.', 'Für Muskeln brauchst du kein tägliches Fleisch, {Topfen, Eier, Fisch, Linsen, Bohnen} liefern auch Eiweiß.'],
    ohne: ['Eiweiß ohne Fleisch: {Topfen, Joghurt, Eier, Linsen, Bohnen, Tofu}.'] });
  T('fisch', { essen: 1, al: 'fisch', art: 'fisch', q: 'gesundheit.gv.at, DGE', re: /\bfisch(?!oel kaps)\w*|lachs|thunfisch|quecksilber|forelle/,
    a: ['1- bis 2-mal pro Woche Fisch ist empfohlen. Er liefert Eiweiß und Jod, fetter Fisch wie Lachs auch Omega-3.', 'Wechsel die Sorten ab, dann bist du auch bei Schadstoffen auf der sicheren Seite.'],
    ohne: ['Ohne Fisch kommen Omega-3-Fette aus {Rapsöl, Leinsamen, Nüsse}, Jod vor allem aus jodiertem Salz.'] });
  T('salz', { essen: 1, q: 'DGE, WHO', re: /\bsalz(?!stange)\w*|salzig|natrium|\bsalze\b/,
    a: ['Höchstens etwa 6 g Salz am Tag, das ist ungefähr ein Teelöffel. Das meiste steckt schon in gekauftem Essen, nicht im Salzstreuer.', 'Fürs normale Training brauchst du kein Extrasalz. Bei langem Schwitzen in Hitze darf das Essen salziger sein.'],
    jung: ['Salz eher sparsam: Das meiste steckt schon in gekauftem Essen, nicht im Salzstreuer.', 'Fürs normale Training brauchst du kein Extrasalz. Bei langem Schwitzen in Hitze darf das Essen salziger sein.'] });
  T('zucker', { essen: 1, q: 'WHO', re: /\bzucker(?!ohr)\w*|zuckerfrei|honig/,
    a: ['Die WHO rät, dass zugesetzter Zucker samt Saft und Sirup weniger als ein Zehntel deiner Energie ausmacht. Auch „natürlicher“ Sirup ist nur Zucker.', 'Am meisten sparst du bei Getränken. Ganzes Obst zählt nicht dazu.'] });
  T('heisshunger', { essen: 1, q: 'BZfE', re: /heisshunger|\bgusto|gelueste|staendig hunger|nicht aufhoeren .{0,15}(ess|snack|nasch)|fresse? .{0,10}leer/,
    a: ['Heißhunger kommt oft von langen Essenspausen, viel Süßem, strengen Verboten oder Durst. Iss regelmäßig und satt, trink erst ein Glas Wasser und hab etwas wie {Joghurt, Obst, Gemüsesticks, Nüsse} bereit.', 'Überrollt dich das oft oder geht es dir danach schlecht, rede mit jemandem: Eltern, Ärztin oder Arzt, anonym auch Rat auf Draht 147.'] });
  T('isodrinks', { essen: 1, q: 'DGE, gesundheit.gv.at', re: /\biso(getraenk|drink|tonisch)?\w*|sportgetraenk|elektrolyt|powerade|gatorade/,
    a: ['Für normales Training reicht Wasser. Iso-Getränke lohnen sich erst bei langer Belastung, grob ab eineinhalb Stunden.', 'Selbst gemacht: 1 Teil Fruchtsaft und 2 Teile stilles, natriumreiches Mineralwasser.'] });
  T('light', { essen: 1, q: 'WHO, DGE', re: /\blight\b|suessstoff|\bzero\b|stevia|aspartam/,
    a: ['Süßstoffe gelten in den erlaubten Mengen als sicher, die WHO rät aber davon ab, mit ihnen Zucker zu ersetzen, um das Gewicht zu steuern.', 'Gegen den Durst ist {Wasser, ungesüßter Tee} die beste Wahl.'] });
  T('tiefkuehl', { essen: 1, q: 'BZfE', re: /tiefkuehl|tiefgekuehl|gefroren|eingefroren|\btk\b|dosengemuese|konserven?/,
    a: ['Tiefkühlgemüse ist gut: Es wird gleich nach der Ernte gefroren und behält die Vitamine oft besser als Dosenware.', 'Am besten ohne fertige Soße kaufen und nur kurz garen.'] });
  T('smoothie', { essen: 1, q: 'DGE', re: /smoothie/,
    a: ['Ein Smoothie sättigt schlechter als ganzes Obst und hat oft mehr Zucker und weniger Ballaststoffe.', 'Ab und zu passt er, ersetzt aber nicht Obst und Gemüse zum Beißen.'] });
  T('superfood', { essen: 1, q: 'BZfE, gesundheit.gv.at', re: /superfood|detox|entgift|entschlack|entsaeuer|saftkur|goji|ingwershot|wunder(mittel|lebensmittel)/,
    a: ['„Superfood“ ist ein Werbewort ohne Regeln, und fürs Entgiften oder Entschlacken gibt es keine Belege. Das erledigen Leber und Nieren selbst.', 'Normales, abwechslungsreiches Essen bringt mehr. Saft- und Detox-Kuren sind für Jugendliche nichts.'] });
  T('gesund_essen', { essen: 1, q: 'DGE', re: /gesund\w* (ernaehr|essen)|(ernaehr\w*|essen)\b.{0,15}gesund\w* (ernaehr|essen)|ausgewogen|besser ernaehren|guter teller/,
    a: ['Gesund essen heißt vor allem abwechslungsreich: viel Gemüse und Obst, Vollkorn, dazu {Linsen, Bohnen, Milch, Joghurt, Nüsse}, Pflanzenöle und viel {Wasser}.', 'Süßes, Salziges und stark Verarbeitetes in kleinen Mengen. Nichts davon ist verboten, es zählt die Woche.'] });
  T('gemuese_mag_nicht', { essen: 1, q: '', re: /(mag|esse?|hasse|schmeckt)\b.{0,15}(kein\w*|nicht|ungern).{0,15}(gemuese|obst|salat)|(mag|hasse) (kein\w* )?(gemuese|salat|obst)|(gemuese|obst|salat)\w* .{0,20}(nicht|eklig)|heikel/,
    a: ['Du musst nicht alles mögen. Probier es anders zubereitet: roh als Sticks, im Ofen geröstet oder in Sauce und Suppe püriert.', 'Such dir zwei, drei Sorten, die gehen, und probier ab und zu eine neue in kleiner Menge. Auch {Obst} deckt einen Teil ab.'] });
  T('guenstig', { essen: 1, q: 'BZfE', re: /guenstig|billig|wenig geld|budget|sparen|teuer|kaum geld/,
    a: ['Gut und billig sind {Haferflocken, Reis, Nudeln, Erdäpfel, Linsen, Bohnen, Eier, Topfen}, dazu Gemüse der Saison oder tiefgekühlt und Leitungswasser.', 'Mit Wochenplan, Blick auf den Kilopreis und eingefrorenen Resten sparst du am meisten.'] });

  /* ---------- Training ---------- */
  T('muskel_dauer', { q: 'Studien', re: /(wie lange|wann|ab wann|wie schnell).{0,40}(muskel|sicht|sieht|fortschritt|ergebnis|breit)|(muskel|ergebnis)\w*.{0,25}(wie lange|dauert)|noch nichts (sichtbar|zu sehen)/,
    a: ['Stärker wirst du schon in den ersten Wochen, weil dein Nervensystem die Muskeln besser ansteuert. Muskelwachstum lässt sich ab etwa 3 bis 4 Wochen messen.', 'Sehen dauert länger, rechne in Monaten. Vergleich dich mit dir selbst, nicht mit Videos.'] });
  T('wiederholungen', { q: 'NSCA, ACSM', re: /wiederholung|\bwdh\b|\breps?\b(?! in reserve)/,
    a: ['Für Muskelaufbau geht ein breiter Bereich, grob 6 bis 30, wenn die letzten Wiederholungen schwer werden. Maximalkraft trainiert man eher schwer mit wenigen.', 'Mit 8 bis 12 liegst du meistens richtig.'],
    jung: ['Für Jugendliche passen 1 bis 3 Sätze mit 6 bis 15 sauberen Wiederholungen, 2- bis 3-mal pro Woche mit einem Tag dazwischen.', 'Lieber mehr Wiederholungen mit guter Technik als zu viel Gewicht.'] });
  T('versagen', { q: 'Übersichtsstudien', re: /muskelversagen|bis .{0,20}nichts mehr geht|reps in reserve|bis zum (anschlag|versagen|limit)|ans limit|no pain no gain/,
    a: ['Bis zum Versagen musst du nicht gehen, Kraft und Muskeln wachsen auch, wenn noch 1 bis 3 Wiederholungen drin wären.', 'Bei großen Übungen wie Kniebeuge oder Bankdrücken lieber vorher aufhören, dann bleibt die Technik sauber.'] });
  T('cardio_kraft', { q: 'Übersichtsstudien', re: /cardio|(lauf|joggen|ausdauer|fussball|radfahr)\w*.{0,30}(kraft|muskel|gym|gain)|(kraft|muskel|gym)\w*.{0,30}(lauf|joggen|ausdauer|fussball|radfahr)|frisst .{0,15}gains/,
    a: ['Ausdauer und Krafttraining vertragen sich, Muskelaufbau und Maximalkraft leiden nicht darunter. Nur die Schnellkraft kann etwas nachlassen.', 'Am besten liegen mindestens 3 Stunden dazwischen, oder du legst es auf verschiedene Tage.'] });
  T('dehnen', { q: 'Übersichtsstudien', re: /dehn|stretch/,
    a: ['Dehnen macht beweglicher, schützt aber nicht allgemein vor Verletzungen und beschleunigt die Erholung nicht.', 'Vor dem Training lieber aktiv aufwärmen. Lange gehalten dehnst du am besten nach dem Training oder extra.'] });
  T('cooldown', { q: 'Übersichtsstudien', re: /cool ?down|abwaerm|auslaufen|runterkommen/,
    a: ['Ein Cool-down ist kein Muss. Er verhindert weder sicher Muskelkater noch Verletzungen.', 'Fühlt es sich gut an, geh oder radle ein paar Minuten locker.'] });
  T('bauch', { q: 'Studien', re: /six ?pack|sixpack|bauchmuskel|bauchuebung|crunch|\bcore\b|bauch .{0,10}(trainier|gezielt)/,
    a: ['Bauchtraining macht den Bauch stärker, 2- bis 3-mal pro Woche reicht, zum Beispiel Plank, Beinheben und Crunches.', 'Gezielt Fett an einer Stelle wegzutrainieren klappt nach heutigem Wissen kaum. Ob man die Muskeln sieht, ist auch Veranlagung.'] });
  T('tageszeit', { q: 'Übersichtsstudien', re: /(morgens|abends|in der frueh|frueh).{0,30}(oder|train|gym|sport)|(train|gym)\w*.{0,25}(uhrzeit|tageszeit|morgens|abends)|uhrzeit|tageszeit/,
    a: ['Muskeln und Kraft wachsen morgens und abends etwa gleich gut. Nimm die Zeit, die du regelmäßig schaffst.', 'Abends ist man oft etwas stärker. Stört spätes Training deinen Schlaf, leg es früher.'] });
  T('deload', { q: 'Expertenmeinung', re: /deload|(lockere|leichte|ruhige) woche|erholungswoche|(woche|urlaub)\w* .{0,25}(pause|muskeln weg|alles weg|nicht trainiert|verlier)|muskeln .{0,15}verlier/,
    a: ['Eine lockere Woche mit weniger Sätzen oder Gewicht kann helfen, wenn du müde bist und seit Wochen nicht weiterkommst. Erforscht ist das wenig, manche machen sie alle paar Wochen.', 'Keine Angst vor einer Pause: In ein, zwei Wochen ist nicht alles weg.'] });
  T('technik_zuerst', { q: 'NSCA, gesundheit.gv.at', re: /technik .{0,15}(oder|vor) .{0,10}gewicht|ego ?lift|startgewicht|wie (schwer|viel gewicht).{0,25}(anfang|beginn)|(mit wie ?viel|wie schwer) .{0,10}(anfangen|starten)/,
    a: ['Technik geht vor. Fang leicht an, bis die Bewegung sauber sitzt, und steigere dann zuerst die Wiederholungen, danach das Gewicht.', 'Als Jugendliche oder Jugendlicher solltest du dir die Übungen von jemandem Erfahrenen zeigen lassen. Du kannst dich auch filmen und unter „Technik prüfen“ ansehen lassen.'] });
  T('sicherheit', { q: 'NSCA', re: /spotter|safet|sicherheit|\bsicher\b.{0,20}(bank|drueck|train|heb|beug)|(bank|drueck)\w*.{0,20}(allein|sicher)|auf der brust liegen|verletzung\w*.{0,15}(vermeid|risiko|vorbeug)/,
    a: ['Bei allem, was über dir oder über dem Körper ist: mit Helfer (Spotter) oder im Rack mit Sicherungen. Herabfallende Gewichte sind die häufigste Verletzungsursache.', 'Lass dir Helfen, Verschlüsse und ein passendes Gewicht vorher zeigen. Krafttraining selbst senkt das Verletzungsrisiko im Sport deutlich.'] });
  T('frauen', { q: 'Übersichtsstudien', re: /(frau|maedchen|weiblich)\w*.{0,40}(kraft|gym|gewicht|muskel|breit|massig|trainier)|(kraft|gym|gewicht|muskel)\w*.{0,40}(frau|maedchen)|(zu )?(massig|maskulin)|wie (ein )?bodybuilder/,
    a: ['Mädchen und Frauen trainieren nach denselben Regeln. Sie bauen im Verhältnis ähnlich auf wie Männer, in absoluten Mengen etwas weniger.', 'Sehr viel Muskelmasse kommt nicht aus Versehen, dafür braucht es Jahre gezieltes Training.'] });
  T('periode', { q: 'Übersichtsstudien, gesundheit.gv.at', re: /periode|\bregel(schmerz|blutung)?\b.{0,25}(sport|train|gym)|(sport|train|gym)\w*.{0,25}\bregel\b|meine tage|(der |habe )tage\b|menstru|zyklus|unterleib/,
    a: ['Du darfst während der Periode ganz normal trainieren. Richte dich danach, wie es dir geht, Bewegung hilft manchen sogar gegen Regelschmerzen.', 'Zur Frauenärztin, wenn die Schmerzen stark sind, oder die Regel länger als 3 Monate ausbleibt. Das kann auch passieren, wenn du für dein Training zu wenig isst.'] });
  T('hitze', { q: 'gesundheit.gv.at', re: /hitze|\bheiss(?!hunger)\w*|\b3\d grad|schwuel|sonnenstich|hitzschlag|im sommer/,
    a: ['Bei Hitze: Mittagssonne meiden, viel trinken, leichte Kleidung, weniger hart trainieren.', 'Schwindel, Kopfweh, Übelkeit oder Verwirrtheit: sofort aufhören, in den Schatten, kühlen. Wird jemand verwirrt oder bewusstlos, Rettung 144.'] });
  T('motivation', { q: 'Studien', re: /motiv|keine lust|null bock|schweinehund|dran ?bleib|gewohnheit|hoere? .{0,10}auf|regelmaessig .{0,10}(schaff|geh)/,
    a: ['Bis etwas zur Gewohnheit wird, dauert es im Schnitt rund zwei Monate. Feste Tage und Zeiten helfen, und Training, das dir Spaß macht.', 'Mach den Start klein: Nimm dir nur das Aufwärmen und die erste Übung vor. Ein ausgelassener Tag ist egal, mach beim nächsten weiter.'] });
  T('sprint', { q: 'Übersichtsstudien', re: /sprint|schneller (werden|laufen|sein)|schnelligkeit|antritt|100 ?m/,
    a: ['Schneller wirst du mit kurzen Sprints mit voller Kraft und langen Pausen, dazu Sprungübungen, Krafttraining und Technik.', 'Gut aufgewärmt anfangen und nur wenige Läufe, müde sprinten bringt wenig. Veranlagung spielt mit, besser werden kann jeder.'] });
  T('sprungkraft', { q: 'Übersichtsstudien', re: /sprung|springen|\bdunk|vertical|plyo/,
    a: ['Höher springst du mit Sprungtraining (Plyometrie) plus Krafttraining für die Beine. Studien sehen Fortschritte ab etwa 8 Wochen.', 'Wenige Sprünge, jeder mit voller Kraft und sauber gelandet, 2-mal pro Woche. Bei Knieschmerzen Pause.'] });
  T('ausdauer', { q: 'gesundheit.gv.at', re: /(ausdauer|kondition)\w*.{0,25}(aufbau|verbesser|trainier|bekomm|mehr)|mehr ausdauer|\d ?km\b|ausser atem|grundlagenausdauer|intervall(?!fasten)/,
    a: ['Fang so locker an, dass du dabei noch reden, aber nicht singen kannst, 2- bis 3-mal pro Woche. Gehpausen sind erlaubt.', 'Steigere langsam den Umfang, Richtung 150 Minuten pro Woche. Intervalle kommen dazu, wenn die Basis sitzt.'] });
  T('klimmzug', { q: '', re: /klimm ?(zug|zueg).{0,30}(schaff|lern|mehr|erste|kann)|(schaff|lern|erste|mehr)\w*.{0,30}(klimm|pull ?up)|hochziehen/,
    a: ['Bau den Klimmzug in Stufen auf: Latzug oder Rudern, dann mit Band oder Unterstützung, dann oben starten und langsam ablassen.', '2- bis 3-mal pro Woche ein paar Sätze, mit Pause dazwischen. Das dauert oft Wochen bis Monate und lohnt sich.'] });
  T('liegestuetz', { q: '', re: /liegestuetz.{0,30}(schaff|lern|mehr|steiger|keine)|(schaff|lern|mehr|steiger|keine|erste)\w*.{0,30}(liegestuetz|push ?up)/,
    a: ['Fang so leicht an, dass saubere Sätze gehen: Hände erhöht auf Tisch oder Bank, oder auf den Knien. Dann Stufe für Stufe tiefer.', '3-mal pro Woche ein paar Sätze, bei jedem ein, zwei Wiederholungen unter dem Maximum aufhören.'] });
  T('beweglich', { q: 'Übersichtsstudien', re: /beweglich|spagat|mobility|steif|gelenkig|zum boden/,
    a: ['Beweglicher wirst du, wenn du regelmäßig dehnst, mehrmals pro Woche, ruhig gehalten und ohne Schmerz. Auch Krafttraining über den ganzen Bewegungsweg hilft.', 'Gib dir Wochen bis Monate.'] });
  T('gym_anfang', { q: 'gesundheit.gv.at', re: /(erste\w*|neu)\b.{0,25}(gym|studio|training)|(gym|studio)\w*.{0,30}(nervoes|angst|peinlich|blamier|anfang)|anfaenger.{0,15}tipp|alle schauen/,
    a: ['Fast alle im Studio sind mit sich selbst beschäftigt. Nimm Handtuch, Wasser und deinen Plan mit und lass dir die Geräte zeigen.', 'Für den Anfang reichen 2 Einheiten pro Woche mit wenigen Übungen, leichtem Gewicht und sauberer Technik.'] });
  T('maschinen', { q: 'ACSM', re: /maschine|(freie?n? gewichte?)|geraete? oder|kurz.{0,5}oder lang ?hantel|kabelzug|multipresse/,
    a: ['Beides baut Muskeln auf. Maschinen sind leicht zu lernen und sicher, freie Gewichte fordern mehr Gleichgewicht und Koordination.', 'Nimm, was du sauber kannst und gern machst, eine Mischung ist gut.'] });
  T('daheim', { q: '', re: /(daheim|zu ?hause|wohnzimmer|zimmer|ohne (geraete|gym)|koerpergewicht|eigengewicht|calisthenics).{0,30}(train|workout|muskel|kraft|stark)|(train|workout|muskel)\w*.{0,30}(daheim|zu ?hause|ohne (geraete|gym))|nur eine matte/,
    a: ['Muskeln aufbauen geht auch daheim: Liegestütze, Kniebeugen, Ausfallschritte, Hüftbrücke, Plank, mit Stange auch Klimmzüge.', 'Mach die Übungen schwerer, wenn sie zu leicht werden: langsamer, tiefer, einbeinig oder mit Rucksack.'] });
  T('atmen', { q: '', re: /\batme|atmung|ausatm|einatm|luft anhalten|pressatm/,
    a: ['Beim Anstrengen ausatmen, beim Nachgeben einatmen.', 'Bei schweren Kniebeugen oder Kreuzheben kurz Luft holen und den Rumpf fest machen, dann oben ausatmen. Nicht minutenlang pressen, bei Schwindel sofort absetzen.'] });
  T('fortschritt', { q: '', re: /fortschritt\w* .{0,25}(mess|sehe|pruef|foto|tagebuch)|(mess|pruef|sehe)\w* .{0,25}(fortschritt|besser werd)|trainingstagebuch|woran .{0,20}besser/,
    a: ['Am besten siehst du es an deinen Sätzen: mehr Gewicht oder mehr Wiederholungen bei gleicher Technik. Die App merkt sich das, schau in die Statistik.', 'Die Waage sagt darüber wenig.'] });
  T('reihenfolge', { q: 'ACSM', re: /reihenfolge|welche uebung .{0,10}zuerst|(gross|klein)\w* .{0,10}muskel.{0,10}zuerst|womit .{0,15}anfangen|am anfang oder .{0,10}ende/,
    a: ['Zuerst aufwärmen, dann die großen, schweren Übungen wie Kniebeuge, Drücken oder Rudern, danach die kleinen wie Curls.', 'Was dir am wichtigsten ist, kommt am Anfang, da bist du frisch. Bauch gern am Ende.'] });

  T('elite', { q: '', re: /\belite\b|ganz nach oben|profi werden|besser als (alle|die anderen)|push mich|mach mich fertig|sei (ehrlich|hart|streng)|sag mir die wahrheit|ja ?sager|an die spitze/,
    a: ['Ehrlich: Nach oben kommt man in Jahren, nicht in Wochen. Keine Einheit auslassen, jede Woche ein kleines Plus bei Gewicht oder Wiederholungen, saubere Technik, genug Schlaf.', 'Stell den Trainer im Menü auf „Hart“. Dann wird es mit jeder guten Woche strenger, und du hörst es, wenn du nachlässt.', 'Schmerzen und Krankheit werden aber nicht weggedrückt.'] });

  T('essen_foto', { q: '', essen: true, knoepfe: [{ art: 'essfoto', text: 'Essen eintragen' }], re: /(foto|bild|fotografier|scann)\w*.{0,30}(essen|mahlzeit|teller|gericht|jause)|(essen|mahlzeit|teller|gericht|jause)\w*.{0,30}(foto|bild\b|fotografier|erkenn|scann)|essen (eintragen|mitschreiben|tracken)/,
    a: ['Mach ein Foto von deinem Essen, dann schlage ich dir vor, was es ist. Du tippst das Richtige an und sagst die Portion, und ich ziehe das Eiweiß von deinem Richtwert ab.', 'Es bleibt eine Schätzung: Die Menge sieht man auf einem Foto schlecht. Das Foto verlässt dein Handy nicht.'] });

  window.KI_WISSEN = { themen: W, ess: ESS };
})();
