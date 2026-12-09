/* Zusatz-Einheiten für Tage, an denen mehr Zeit und Lust da ist.
   modus 'low' = Low-Key (locker, kurz, stört Leichtathletik und Gym-Tage nicht)
   modus 'high' = High-Key (hart, lang, braucht danach einen leichten Tag).
   Übungen, die es im Wochenplan schon gibt, werden mit u('Name') übernommen (gleiche Ziele, gleiche Progression).
   wie: 'A1' = der Platz folgt der aktuellen Stufe aus dem Wochenplan (gleiche Wahl, gleiche Leiter). */
(() => {
  const alle = {};
  for (const w of window.WORKOUTS) for (const s of w.slots) for (const o of s.optionen) alle[o.name] ||= o;
  const u = name => { if (!alle[name]) throw new Error('Übung fehlt im Plan: ' + name); return alle[name]; };

  /* Neue Übungen, die nur in den Zusatz-Einheiten vorkommen */
  const neu = {
    handgelenk: { name: 'Handgelenk-Vorbereitung', art: 'cali', geraet: 'Boden', stufe: 1, einheit: 'sec', bw: true, s: 2, von: 30, bis: 60, yt: 'wrist warm up calisthenics', tipp: 'Im Vierfüßlerstand Finger nach vorn, zur Seite, nach hinten, dann Handrücken. Langsam Gewicht nach vorn verlagern. Pflicht vor jeder Planche-Einheit.' },
    hgCurls: { name: 'Handgelenk-Curls', art: 'gym', geraet: 'Kurzhantel', einheit: 'reps', s: 2, von: 15, bis: 20, plus: 1, yt: 'dumbbell wrist curls form', tipp: 'Unterarm auf dem Oberschenkel, nur das Handgelenk bewegt sich. Leicht anfangen, die Sehnen brauchen Zeit.' },
    dislocates: { name: 'Schulter-Dislocates mit Band', art: 'cali', geraet: 'Band / Stab', stufe: 1, einheit: 'reps', bw: true, s: 2, von: 10, bis: 15, yt: 'shoulder dislocates band', tipp: 'Arme gestreckt, Band weit greifen und langsam über den Kopf nach hinten führen. Jede Woche etwas enger greifen.' },
    deutschHang: { name: 'Deutsches Hängen', art: 'cali', geraet: 'Ringe / Stange', stufe: 2, einheit: 'sec', bw: true, s: 3, von: 10, bis: 30, yt: 'german hang tutorial', tipp: 'Über Skin the Cat nach hinten durchdrehen und unten hängen bleiben. Dehnt Brust und Schulter für die Planche. Füße anfangs am Boden lassen.' },
    passivHang: { name: 'Passives Hängen', art: 'cali', geraet: 'Stange', stufe: 1, einheit: 'sec', bw: true, s: 3, von: 20, bis: 45, yt: 'dead hang benefits form', tipp: 'Locker an der Stange hängen, Schultern bis zu den Ohren lassen. Öffnet die Schultern, stärkt den Griff.' },
    pike: { name: 'Pike-Dehnung', art: 'cali', geraet: 'Boden', stufe: 1, einheit: 'sec', bw: true, s: 3, von: 30, bis: 60, yt: 'pike stretch routine', tipp: 'Beine gestreckt, Brust Richtung Knie, Rücken lang. Hilft bei L-Sit und Kompression.' },
    pancake: { name: 'Pancake-Dehnung', art: 'cali', geraet: 'Boden', stufe: 2, einheit: 'sec', bw: true, s: 3, von: 30, bis: 60, yt: 'pancake stretch routine', tipp: 'Beine weit gegrätscht, aus der Hüfte nach vorn kippen. Für die Straddle Planche und den Straddle Front Lever.' },
    jefferson: { name: 'Jefferson Curl', art: 'gym', geraet: 'Kurzhantel', einheit: 'reps', s: 2, von: 6, bis: 10, plus: 2, yt: 'jefferson curl form', tipp: 'Sehr leicht. Wirbel für Wirbel nach unten einrollen und langsam wieder aufrollen.' },
    couch: { name: 'Couch Stretch', art: 'cali', geraet: 'Wand / Bank', stufe: 1, einheit: 'sec', bw: true, s: 2, von: 30, bis: 60, seite: true, yt: 'couch stretch hip flexor', tipp: 'Hinteres Knie an der Wand, Gesäß anspannen, Oberkörper aufrichten. Dehnt den Hüftbeuger, wichtig fürs Sprinten.' },
    hocke: { name: 'Tiefe Hocke halten', art: 'cali', geraet: 'Boden', stufe: 1, einheit: 'sec', bw: true, s: 3, von: 30, bis: 60, yt: 'deep squat hold mobility', tipp: 'Fersen am Boden, Knie über den Zehen, Ellbogen schieben die Knie leicht nach außen.' },
    neunzig: { name: '90/90-Wechsel', art: 'cali', geraet: 'Boden', stufe: 1, einheit: 'reps', bw: true, s: 2, von: 6, bis: 10, seite: true, yt: '90 90 hip switch', tipp: 'Sitzend, beide Knie 90° gebeugt, langsam von einer Seite zur anderen kippen. Hüfte rotiert besser.' },

    khCurls: { name: 'Kurzhantel-Curls', art: 'gym', geraet: 'Kurzhantel', einheit: 'reps', s: 3, von: 8, bis: 12, plus: 2, yt: 'dumbbell bicep curl form', tipp: 'Ellbogen bleiben am Körper, langsam runter. Starker Bizeps schützt die Ellbogen in Planche und Front Lever.' },
    hammer: { name: 'Hammer-Curls', art: 'gym', geraet: 'Kurzhantel', einheit: 'reps', s: 3, von: 8, bis: 12, plus: 2, yt: 'hammer curl form', tipp: 'Daumen zeigen nach oben. Trainiert auch den Unterarm.' },
    kabelCurls: { name: 'Kabel-Curls', art: 'gym', geraet: 'Kabelzug', einheit: 'reps', s: 3, von: 10, bis: 12, plus: 2.5, yt: 'cable bicep curl form', tipp: 'Gleichmäßige Spannung über die ganze Bewegung, oben kurz anspannen.' },
    ringCurls: { name: 'Ring-Bizepscurls', art: 'cali', geraet: 'Ringe', stufe: 2, einheit: 'reps', bw: true, s: 3, von: 8, bis: 12, yt: 'ring bicep curls', tipp: 'Körper gerade und schräg, nur die Ellbogen beugen. Je flacher, desto schwerer.' },
    diamant: { name: 'Diamant-Liegestütze', art: 'cali', geraet: 'Boden', stufe: 1, einheit: 'reps', bw: true, s: 3, von: 8, bis: 15, yt: 'diamond push up form', tipp: 'Daumen und Zeigefinger bilden eine Raute unter der Brust, Ellbogen nah am Körper.' },
    ueberkopf: { name: 'Überkopf-Trizepsstrecken am Kabel', art: 'gym', geraet: 'Kabelzug', einheit: 'reps', s: 3, von: 10, bis: 12, plus: 2.5, yt: 'overhead cable tricep extension', tipp: 'Rücken zum Kabelzug, Ellbogen zeigen nach vorn, nur der Unterarm bewegt sich. Dehnt den langen Trizepskopf.' },
    seitheben: { name: 'Kurzhantel-Seitheben', art: 'gym', geraet: 'Kurzhantel', einheit: 'reps', s: 3, von: 12, bis: 15, plus: 2, yt: 'dumbbell lateral raise form', tipp: 'Leicht vorgebeugt, Ellbogen führen, nur bis Schulterhöhe. Lieber leichter und sauber.' },
    kabelSeit: { name: 'Kabel-Seitheben', art: 'gym', geraet: 'Kabelzug', einheit: 'reps', s: 3, von: 12, bis: 15, plus: 2.5, seite: true, yt: 'cable lateral raise form', tipp: 'Kabel von unten, Arm seitlich bis Schulterhöhe. Spannung auch unten.' },
    yRaise: { name: 'Y-Heben liegend', art: 'cali', geraet: 'Boden / Schrägbank', stufe: 1, einheit: 'reps', bw: true, s: 3, von: 10, bis: 15, yt: 'prone y raise', tipp: 'Bäuchlings, Arme in Y-Form gestreckt heben, Daumen nach oben. Stärkt den unteren Trapez für saubere Schultern.' },
    facePull: { name: 'Face Pulls', art: 'gym', geraet: 'Kabelzug', einheit: 'reps', s: 3, von: 12, bis: 15, plus: 2.5, yt: 'face pull form', tipp: 'Seil auf Augenhöhe zum Gesicht ziehen, Hände am Ende neben die Ohren. Gesunde Schultern.' },
    pullApart: { name: 'Band Pull-Aparts', art: 'cali', geraet: 'Band', stufe: 1, einheit: 'reps', bw: true, s: 3, von: 15, bis: 25, yt: 'band pull apart form', tipp: 'Arme gestreckt vor der Brust, Band bis an die Brust auseinanderziehen.' },
    reverseFly: { name: 'Reverse Flys an der Maschine', art: 'gym', geraet: 'Maschine', einheit: 'reps', s: 3, von: 12, bis: 15, plus: 2.5, yt: 'reverse pec deck form', tipp: 'Brust an das Polster, Arme leicht gebeugt nach hinten führen.' },
    farmer: { name: 'Farmer’s Walk', art: 'gym', geraet: 'Kurzhantel', einheit: 'sec', s: 3, von: 30, bis: 45, plus: 2, yt: 'farmers walk form', tipp: 'Zwei schwere Hanteln, aufrecht und zügig gehen. Griff, Rumpf und Schultern auf einmal.' },

    cossack: { name: 'Cossack Squat', art: 'cali', geraet: 'Boden', stufe: 2, einheit: 'reps', bw: true, s: 2, von: 6, bis: 10, seite: true, yt: 'cossack squat tutorial', tipp: 'Weiter Stand, zu einer Seite tief absitzen, das andere Bein bleibt gestreckt. Kraft und Beweglichkeit.' },
    bruecke: { name: 'Hüftbrücke', art: 'cali', geraet: 'Boden', stufe: 1, einheit: 'reps', bw: true, s: 3, von: 12, bis: 20, yt: 'glute bridge form', tipp: 'Fersen nah am Gesäß, Hüfte hoch, oben 2 s anspannen.' },
    rueckwaerts: { name: 'Ausfallschritte rückwärts', art: 'cali', geraet: 'Boden', stufe: 1, einheit: 'reps', bw: true, s: 3, von: 8, bis: 12, seite: true, yt: 'reverse lunge form', tipp: 'Großer Schritt nach hinten, hinteres Knie knapp über den Boden. Schont die Knie mehr als nach vorn.' },
    tibialis: { name: 'Tibialis-Heben', art: 'cali', geraet: 'Wand', stufe: 1, einheit: 'reps', bw: true, s: 2, von: 15, bis: 25, yt: 'tibialis raise wall', tipp: 'Rücken an der Wand, Füße vorn, Zehen hochziehen. Beugt Schienbeinkantensyndrom beim Sprinten vor.' },
    deadBug: { name: 'Dead Bug', art: 'cali', geraet: 'Boden', stufe: 1, einheit: 'reps', bw: true, s: 3, von: 6, bis: 10, seite: true, yt: 'dead bug exercise form', tipp: 'Rücken flach am Boden, gegenüberliegenden Arm und Bein langsam strecken.' },
    birdDog: { name: 'Bird Dog', art: 'cali', geraet: 'Boden', stufe: 1, einheit: 'reps', bw: true, s: 2, von: 8, bis: 12, seite: true, yt: 'bird dog exercise form', tipp: 'Vierfüßlerstand, gegenüberliegenden Arm und Bein strecken, Becken bleibt ruhig.' },
    kreuzheben: { name: 'Kreuzheben', art: 'gym', geraet: 'Langhantel', einheit: 'reps', s: 3, von: 3, bis: 5, plus: 5, yt: 'conventional deadlift form', tipp: 'Stange über der Fußmitte, Rücken gerade, Stange am Bein entlang hochschieben.' },
    /* Explosivkraft (Leichtathletik) */
    reissen: { name: 'Kurzhantel-Reißen einarmig', art: 'gym', geraet: 'Kurzhantel', einheit: 'reps', s: 4, von: 3, bis: 5, plus: 2, seite: true, yt: 'dumbbell snatch technique', tipp: 'Hantel zwischen den Füßen, Hüfte explosiv strecken und die Hantel in einem Zug nah am Körper über den Kopf reißen. Oben mit gestrecktem Arm fangen. Leichter Einstieg ins Reißen.' },
    swing: { name: 'Kettlebell-Swing', art: 'gym', geraet: 'Kettlebell', einheit: 'reps', s: 4, von: 8, bis: 12, plus: 4, yt: 'russian kettlebell swing tutorial', tipp: 'Hüfte nach hinten schieben, Kugel zwischen den Beinen, dann die Hüfte explosiv nach vorn schnappen. Die Arme ziehen nicht, die Hüfte wirft die Kugel.' },
    hock: { name: 'Hocksprünge', art: 'cali', geraet: 'Boden', stufe: 1, einheit: 'reps', bw: true, s: 3, von: 5, bis: 8, yt: 'tuck jump technique', tipp: 'Kurz ausholen, explosiv hoch und die Knie zur Brust ziehen. Leise landen und gleich wieder abspringen.' },
    huerdenSpr: { name: 'Hürdensprünge', art: 'cali', geraet: 'Minihürden', stufe: 2, einheit: 'reps', bw: true, s: 4, von: 4, bis: 6, yt: 'hurdle hops plyometrics', tipp: '4–6 Minihürden hintereinander, beidbeinig darüber, Bodenkontakt so kurz wie möglich. Knie hoch, Arme schwingen mit. Wiederholungen = Hürden pro Durchgang.' },
    bounds: { name: 'Sprungläufe', art: 'cali', geraet: 'Bahn / Rasen', stufe: 2, einheit: 'reps', bw: true, s: 4, von: 6, bis: 10, yt: 'bounding drill sprinters', tipp: 'Weite Sprünge von einem Bein aufs andere, Knie kräftig nach vorn, Gegenarm schwingt mit. Auf weichem Boden. Wiederholungen = Bodenkontakte.' },
    skater: { name: 'Skater-Sprünge', art: 'cali', geraet: 'Boden', stufe: 1, einheit: 'reps', bw: true, s: 3, von: 6, bis: 10, seite: true, yt: 'skater jumps lateral bounds', tipp: 'Seitlich von einem Bein aufs andere springen, auf einem Bein landen und 1 s stabil halten. Kraft zur Seite und ruhige Knie.' },
    mbStoss: { name: 'Medizinball-Stoß aus der Hocke', art: 'gym', geraet: 'Medizinball', einheit: 'reps', s: 3, von: 4, bis: 6, plus: 1, yt: 'medicine ball squat chest throw', tipp: 'Ball an der Brust, kurz in die halbe Hocke und mit dem ganzen Körper nach vorn-oben stoßen, hinterherfallen wie beim Start.' },
    pogo: { name: 'Pogo-Sprünge', art: 'cali', geraet: 'Boden', stufe: 1, einheit: 'reps', bw: true, s: 3, von: 15, bis: 25, yt: 'pogo jumps plyometrics', tipp: 'Knie fast gestreckt, nur aus den Fußgelenken federn wie ein Flummi. Sehr kurzer Bodenkontakt, macht Waden und Achillessehne reaktiv.' },

    /* Rumpf und Hürde */
    tippen: { name: 'Schulterantippen im Stütz', art: 'cali', geraet: 'Boden', stufe: 1, einheit: 'reps', bw: true, s: 3, von: 10, bis: 20, yt: 'plank shoulder taps', tipp: 'Liegestützposition, Füße etwas breiter. Abwechselnd die Gegenschulter antippen, ohne dass die Hüfte wackelt. Wiederholungen = beide Seiten zusammen.' },
    knieHalten: { name: 'Knieheben im Einbeinstand', art: 'cali', geraet: 'Boden', stufe: 1, einheit: 'sec', bw: true, s: 3, von: 20, bis: 40, seite: true, yt: 'single leg balance knee drive hold', tipp: 'Auf einem Bein, Knie über Hüfthöhe, Fuß angezogen, Gegenarm vorn wie beim Sprint. Becken bleibt waagrecht. Schwerer: auf die Zehen gehen.' },
    stepKnie: { name: 'Step-up mit Knieheben', art: 'cali', geraet: 'Box / Bank', stufe: 2, einheit: 'reps', bw: true, s: 3, von: 6, bis: 10, plus: 2, seite: true, yt: 'step up knee drive', tipp: 'Ein Fuß auf der Box, kräftig hochdrücken und das andere Knie über Hüfthöhe ziehen. Oben kurz stabil halten. Mit Kurzhanteln schwerer.' },
    huerdeGehen: { name: 'Hürdengehen', art: 'cali', geraet: 'Hürden', stufe: 1, einheit: 'reps', bw: true, s: 3, von: 5, bis: 8, yt: 'hurdle walkover drill', tipp: 'Hürden in Gehabstand. Aufrecht auf den Fußballen darübergehen: Schwungbein gerade drüber, Nachziehbein seitlich hoch und vorn wieder runter. Wiederholungen = Hürden.' },
    nachzieh: { name: 'Nachziehbein an der Wand', art: 'cali', geraet: 'Wand', stufe: 1, einheit: 'reps', bw: true, s: 3, von: 8, bis: 12, seite: true, yt: 'hurdle trail leg drill wall', tipp: 'Hände an der Wand, schräg lehnen. Nachziehbein seitlich hochklappen, Knie hoch, Fuß angezogen, und vorn durchziehen. Der Rumpf bleibt ruhig.' },

    freierHs: { name: 'Freier Handstand üben', art: 'cali', geraet: 'Boden', stufe: 3, einheit: 'sec', bw: true, s: 5, von: 5, bis: 20, yt: 'freestanding handstand balance tutorial', tipp: 'Gegen die Wand hochschwingen, eine Ferse nach der anderen lösen. Über die Finger balancieren.' },

    /* Bonus-Einheiten: Muskel + Gegenspieler */
    khFly: { name: 'Kurzhantel-Flys', art: 'gym', geraet: 'Kurzhantel', einheit: 'reps', s: 3, von: 10, bis: 15, plus: 2, yt: 'dumbbell chest fly form', tipp: 'Ellbogen leicht gebeugt und fest, weit nach außen absenken, bis die Brust gedehnt ist. Dann in einem großen Bogen zusammenführen.' },
    kabelFly: { name: 'Kabel-Flys', art: 'gym', geraet: 'Kabelzug', einheit: 'reps', s: 3, von: 12, bis: 15, plus: 2.5, yt: 'cable chest fly form', tipp: 'Kabel auf Schulterhöhe, kleiner Schritt nach vorn. Arme im Bogen vor der Brust zusammenführen und kurz anspannen.' },
    ringTri: { name: 'Ring-Trizepsstrecken', art: 'cali', geraet: 'Ringe', stufe: 2, einheit: 'reps', bw: true, s: 3, von: 8, bis: 12, yt: 'ring tricep extension', tipp: 'Schräg in den Ringen, Körper gerade. Nur die Ellbogen beugen, bis die Hände neben der Stirn sind. Je flacher, desto schwerer.' },
    stirn: { name: 'SZ-Stirndrücken', art: 'gym', geraet: 'SZ-Stange', einheit: 'reps', s: 3, von: 8, bis: 12, plus: 2.5, yt: 'ez bar skull crusher form', tipp: 'Ellbogen zeigen zur Decke und bleiben ruhig, Stange langsam hinter die Stirn absenken. Lieber leichter, die Ellbogen danken es.' },
    szCurls: { name: 'SZ-Curls', art: 'gym', geraet: 'SZ-Stange', einheit: 'reps', s: 3, von: 6, bis: 10, plus: 2.5, yt: 'ez bar curl form', tipp: 'Aufrecht stehen, kein Schwung aus dem Rücken. Oben kurz halten, langsam ablassen.' },
    chinUp: { name: 'Klimmzüge Untergriff', art: 'cali', geraet: 'Stange', stufe: 2, einheit: 'reps', bw: true, s: 3, von: 5, bis: 10, yt: 'chin up form', tipp: 'Handflächen zeigen zu dir, schulterbreit greifen. Kinn über die Stange, unten ganz strecken. Trifft den Bizeps stärker als normale Klimmzüge.' },
    schraegCurls: { name: 'Schrägbank-Curls', art: 'gym', geraet: 'Kurzhantel', einheit: 'reps', s: 3, von: 8, bis: 12, plus: 2, yt: 'incline dumbbell curl form', tipp: 'Bank auf etwa 60°, die Arme hängen hinter dem Körper. Dehnt den Bizeps stark, deshalb leichter als normale Curls.' },
    aussenrot: { name: 'Außenrotation mit Band', art: 'cali', geraet: 'Band', stufe: 1, einheit: 'reps', bw: true, s: 2, von: 12, bis: 20, seite: true, yt: 'band external rotation shoulder', tipp: 'Ellbogen am Körper, 90° gebeugt, Unterarm langsam nach außen drehen. Schützt die Rotatorenmanschette bei Planche und Handstand.' },
    superman: { name: 'Superman halten', art: 'cali', geraet: 'Boden', stufe: 1, einheit: 'sec', bw: true, s: 3, von: 20, bis: 40, yt: 'superman hold exercise', tipp: 'Bauchlage, Arme und Beine gestreckt leicht anheben, Blick zum Boden. Das Gegenstück zum Hollow Body.' },
    beinstrecker: { name: 'Beinstrecker', art: 'gym', geraet: 'Maschine', einheit: 'reps', s: 3, von: 10, bis: 15, plus: 5, yt: 'leg extension machine form', tipp: 'Oben eine Sekunde halten, langsam ablassen. Stärkt die Sehne unter der Kniescheibe, gut gegen Springerknie.' },
    liegestuetz: { name: 'Liegestütze', art: 'cali', geraet: 'Boden', stufe: 1, einheit: 'reps', bw: true, s: 3, von: 15, bis: 30, yt: 'perfect push up form', tipp: 'Hände knapp schulterbreit, Körper ein Brett, Brust bis knapp über den Boden. Als Finisher: so viele saubere wie möglich.' },
    sissy: { name: 'Sissy Squat', art: 'cali', geraet: 'Boden / Halt', stufe: 2, einheit: 'reps', bw: true, s: 3, von: 6, bis: 12, yt: 'sissy squat progression', tipp: 'An etwas festhalten, auf die Zehen, Knie nach vorn schieben und den Körper als gerade Linie nach hinten lehnen. Langsam, Knie gut aufwärmen.' },
    bandGehen: { name: 'Seitliches Gehen mit Band', art: 'cali', geraet: 'Miniband', stufe: 1, einheit: 'reps', bw: true, s: 2, von: 10, bis: 15, seite: true, yt: 'lateral band walk form', tipp: 'Band über den Knien oder Knöcheln, leicht in die Hocke, kleine Schritte zur Seite. Stabilisiert Knie und Hüfte beim Laufen.' },
    abduktor: { name: 'Abduktoren-Maschine', art: 'gym', geraet: 'Maschine', einheit: 'reps', s: 3, von: 12, bis: 15, plus: 5, yt: 'hip abduction machine form', tipp: 'Aufrecht sitzen, Knie kontrolliert nach außen drücken, langsam zurück. Gegenspieler der Adduktoren.' },
  };

  window.EXTRAS = [
    {
      id: 'L1', modus: 'low', name: 'Beweglichkeit & Handgelenke', kurz: 'Mobility', dauer: '~20 min',
      hinweis: 'Geht an jedem Tag, auch vor Leichtathletik. Macht Planche und Front Lever auf Dauer schmerzfrei.',
      aufwaermen: '2 min locker hampeln oder Seilspringen.',
      slots: [
        { id: 'L1a', titel: 'Handgelenke', gruppe: 'push', pause: '30 s', std: neu.handgelenk.name, optionen: [neu.handgelenk, neu.hgCurls] },
        { id: 'L1b', titel: 'Schultern öffnen', gruppe: 'pull', pause: '45 s', std: neu.dislocates.name, auf: { [neu.passivHang.name]: neu.deutschHang.name }, optionen: [neu.dislocates, neu.passivHang, neu.deutschHang] },
        { id: 'L1c', titel: 'Beinrückseite', gruppe: 'beine', pause: '30 s', std: neu.pike.name, auf: { [neu.pike.name]: neu.pancake.name }, optionen: [neu.pike, neu.pancake, neu.jefferson] },
        { id: 'L1d', titel: 'Hüfte', gruppe: 'beine', pause: '30 s', std: neu.couch.name, optionen: [neu.couch, neu.hocke, neu.neunzig] },
      ],
    },
    {
      id: 'L2', modus: 'low', name: 'Arme & Schultern', kurz: 'Arme', dauer: '~30 min',
      hinweis: 'Leichter Pump, kein Muskelversagen. Bizeps und hintere Schulter schützen Ellbogen und Schultern bei den Halteübungen.',
      aufwaermen: '2 × 15 Band Pull-Aparts, Arme kreisen.',
      slots: [
        { id: 'L2a', titel: 'Bizeps', gruppe: 'pull', pause: '60 s', std: neu.khCurls.name, optionen: [neu.ringCurls, neu.khCurls, neu.hammer, neu.kabelCurls] },
        { id: 'L2b', titel: 'Trizeps', gruppe: 'push', pause: '60 s', std: 'Trizepsdrücken am Kabel', auf: { [neu.diamant.name]: 'Bank-Dips' }, optionen: [neu.diamant, u('Bank-Dips'), u('Trizepsdrücken am Kabel'), neu.ueberkopf] },
        { id: 'L2c', titel: 'Seitliche Schulter', gruppe: 'push', pause: '60 s', std: neu.seitheben.name, optionen: [neu.yRaise, neu.seitheben, neu.kabelSeit] },
        { id: 'L2d', titel: 'Hintere Schulter', gruppe: 'pull', pause: '60 s', std: neu.facePull.name, optionen: [neu.pullApart, neu.facePull, neu.reverseFly] },
        { id: 'L2e', titel: 'Griff & Unterarme', gruppe: 'pull', pause: '60 s', std: neu.passivHang.name, optional: true, optionen: [neu.passivHang, neu.farmer, neu.hgCurls] },
      ],
    },
    {
      id: 'L3', modus: 'low', name: 'Beine locker', kurz: 'Beine', dauer: '~25 min',
      hinweis: 'Leicht genug für den Tag vor dem Training: in jedem Satz 2–3 Wiederholungen vor dem Versagen aufhören. Schienbein und Adduktoren beugen Sprintverletzungen vor.',
      aufwaermen: '3 min Seilspringen, 10 Kniebeugen ohne Gewicht.',
      slots: [
        { id: 'L3a', titel: 'Kniebeuge leicht', gruppe: 'beine', pause: '60 s', std: 'Goblet-Kniebeuge', optionen: [neu.cossack, u('Goblet-Kniebeuge'), u('Beinpresse')] },
        { id: 'L3b', titel: 'Gesäß', gruppe: 'beine', pause: '60 s', std: neu.bruecke.name, auf: { [neu.bruecke.name]: 'Einbeinige Hüftbrücke' }, optionen: [neu.bruecke, u('Einbeinige Hüftbrücke'), u('Hip Thrust')] },
        { id: 'L3c', titel: 'Einbeinig', gruppe: 'beine', pause: '60 s', std: neu.rueckwaerts.name, optionen: [neu.rueckwaerts, u('Step-ups'), u('Ausfallschritte gehend')] },
        { id: 'L3d', titel: 'Schienbein & Waden', gruppe: 'beine', pause: '45 s', std: neu.tibialis.name, optionen: [neu.tibialis, u('Einbeiniges Wadenheben'), u('Wadenheben sitzend')] },
        { id: 'L3e', titel: 'Adduktoren', gruppe: 'beine', pause: '45 s', std: 'Adduktoren-Maschine', optional: true, optionen: [u('Copenhagen Plank'), u('Adduktoren-Maschine')] },
      ],
    },
    {
      id: 'L4', modus: 'low', name: 'Core kurz', kurz: 'Core', dauer: '~15 min',
      hinweis: 'Schnell nach Tennis oder Leichtathletik dranhängen. Jeder Bauchbereich einmal, dazu der untere Rücken.',
      aufwaermen: 'Nicht nötig, wenn du vom Training kommst. Sonst 1 min Unterarmstütz.',
      slots: [
        { id: 'L4a', titel: 'Vorderer Bauch', gruppe: 'core', pause: '45 s', std: neu.deadBug.name, optionen: [neu.deadBug, u('Hollow Body Hold'), u('Kabel-Crunch')] },
        { id: 'L4b', titel: 'Seitlicher Bauch', gruppe: 'core', pause: '45 s', std: 'Seitstütz', optionen: [u('Seitstütz'), u('Pallof-Press'), u('Einseitiges Tragen')] },
        { id: 'L4c', titel: 'Unterer Bauch', gruppe: 'core', pause: '45 s', std: 'Reverse Crunch', optionen: [u('Reverse Crunch'), u('Hängendes Knieheben'), u('Beinheben am Dip-Stuhl')] },
        { id: 'L4d', titel: 'Unterer Rücken', gruppe: 'core', pause: '45 s', std: neu.birdDog.name, optionen: [neu.birdDog, u('Rückenstrecker')] },
      ],
    },
    {
      id: 'L5', modus: 'low', name: 'Core & Hürden', kurz: 'Hürden', dauer: '~25 min',
      hinweis: 'Rumpfstabilität für den Hürdenlauf: Das Becken bleibt ruhig, während ein Bein arbeitet. Langsam und sauber, kein Muskelversagen. Passt auch nach dem LA-Training.',
      aufwaermen: '2 min locker traben oder Seilspringen, Beinpendel vor-zurück und seitlich.',
      slots: [
        { id: 'L5a', titel: 'Gegen Verdrehen', gruppe: 'core', pause: '45 s', std: 'Pallof-Press', auf: { [neu.birdDog.name]: neu.tippen.name }, optionen: [neu.birdDog, neu.tippen, u('Pallof-Press')] },
        { id: 'L5b', titel: 'Hüftbeuger & Becken', gruppe: 'core', pause: '45 s', std: neu.knieHalten.name, optionen: [neu.knieHalten, u('Liegendes Knieheben mit Band'), neu.deadBug, u('Kabel-Knieheben')] },
        { id: 'L5c', titel: 'Einbeinig stabil', gruppe: 'beine', pause: '60 s', std: neu.stepKnie.name, optionen: [neu.stepKnie, u('Einbeiniges Kreuzheben'), u('Einbeinige Hüftbrücke')] },
        { id: 'L5d', titel: 'Seitlicher Rumpf', gruppe: 'core', pause: '45 s', std: 'Copenhagen Plank', auf: { 'Seitstütz': 'Copenhagen Plank' }, optionen: [u('Seitstütz'), u('Copenhagen Plank'), u('Einseitiges Tragen')] },
        { id: 'L5e', titel: 'Hürden-Technik', gruppe: 'beine', pause: '45 s', std: neu.huerdeGehen.name, optionen: [neu.huerdeGehen, neu.nachzieh, neu.couch] },
      ],
    },
    {
      id: 'L6', modus: 'low', name: 'Sprungkraft kurz', kurz: 'Sprünge', dauer: '~20 min',
      hinweis: 'Wenig, aber schnell: höchstens 40–50 Sprünge insgesamt, volle Pausen, aufhören, sobald es langsamer wird. Mit nur 2 Sätzen pro Übung auch als Aktivierung vor dem LA-Training.',
      aufwaermen: '3 min Seilspringen, 10 Kniebeugen ohne Gewicht, 3 lockere Sprünge.',
      slots: [
        { id: 'L6a', titel: 'Reaktiv', gruppe: 'beine', pause: '60 s', std: neu.pogo.name, optionen: [neu.pogo, u('Seilspringen')] },
        { id: 'L6b', titel: 'Springen', gruppe: 'beine', pause: '90 s', std: neu.hock.name, optionen: [neu.hock, u('Standweitsprung'), neu.skater] },
        { id: 'L6c', titel: 'Werfen', gruppe: 'beine', pause: '90 s', std: neu.mbStoss.name, optionen: [neu.mbStoss, u('Medizinball-Wurf über Kopf')] },
      ],
    },
    {
      id: 'H1', modus: 'high', name: 'Beine Power', kurz: 'Beine+', dauer: '~70 min',
      hinweis: 'Schwer und explosiv. Danach mindestens ein Tag ohne Sprint und ohne Tag C, also z. B. Sonntag, wenn Tag C am Samstag war, oder in einer Woche ohne Wettkampf.',
      aufwaermen: '5 min Rad oder Seilspringen, Beinpendel, 2 Aufwärmsätze bei der Kniebeuge (leer, dann halbes Gewicht).',
      slots: [
        { id: 'H1a', titel: 'Sprünge', gruppe: 'beine', pause: '2 min', std: 'Box Jumps', optionen: [u('Box Jumps'), u('Standweitsprung'), u('Trap-Bar-Sprung'), u('Kurzhantel-Sprungkniebeuge')] },
        { id: 'H1b', titel: 'Kniebeuge schwer', gruppe: 'beine', pause: '3 min', std: 'Kniebeuge', optionen: [u('Pistol Squat'), u('Kniebeuge'), u('Front-Kniebeuge'), u('Hackenschmidt-Kniebeuge')] },
        { id: 'H1c', titel: 'Kreuzheben', gruppe: 'beine', pause: '3 min', std: neu.kreuzheben.name, optionen: [u('Einbeiniges Kreuzheben'), neu.kreuzheben, u('Trap-Bar-Kreuzheben'), u('Rumänisches Kreuzheben')] },
        { id: 'H1d', titel: 'Einbeinig', gruppe: 'beine', pause: '2 min', std: 'Bulgarische Split-Kniebeuge', auf: { 'Skater Squat': 'Shrimp Squat' }, optionen: [u('Skater Squat'), u('Shrimp Squat'), u('Bulgarische Split-Kniebeuge')] },
        { id: 'H1e', titel: 'Beinbeuger', gruppe: 'beine', pause: '2 min', std: 'Nordic Curls', auf: { 'Gleit-Beinbeuger': 'Nordic Curls' }, optionen: [u('Gleit-Beinbeuger'), u('Nordic Curls'), u('Glute-Ham Raise'), u('Beinbeuger liegend')] },
        { id: 'H1f', titel: 'Waden', gruppe: 'beine', pause: '90 s', std: 'Wadenheben stehend', optional: true, optionen: [u('Einbeiniges Wadenheben'), u('Seilspringen'), u('Wadenheben stehend')] },
      ],
    },
    {
      id: 'H2', modus: 'high', name: 'Ganzkörper Kraft', kurz: 'Ganzkörper', dauer: '~75 min',
      hinweis: 'Die großen Übungen aus deinem Wochenplan noch einmal, mit derselben Stufe. Sätze hier zählen auch für die Progression im Wochenplan.',
      aufwaermen: '5 min locker, Arme kreisen, je 1 leichter Satz Klimmzüge und Dips.',
      slots: [
        { id: 'H2a', titel: 'Vertikal ziehen', wie: 'B3' },
        { id: 'H2b', titel: 'Dips', wie: 'A3' },
        { id: 'H2c', titel: 'Rudern', wie: 'B4' },
        { id: 'H2d', titel: 'Schulterdrücken', wie: 'A4' },
        { id: 'H2e', titel: 'Hüfte & hintere Kette', wie: 'C2' },
        { id: 'H2f', titel: 'Tragen', gruppe: 'core', pause: '90 s', std: neu.farmer.name, optionen: [neu.farmer, u('Einseitiges Tragen'), u('Schlittenschieben')] },
      ],
    },
    {
      id: 'H3', modus: 'high', name: 'Skill-Tag', kurz: 'Skills', dauer: '~60 min',
      hinweis: 'Mehr Übungszeit für Planche und Front Lever, ausgeruht und am Anfang der Einheit. Höchstens einmal pro Woche und mit einem Tag Abstand zu A und B.',
      aufwaermen: 'Handgelenke 3 min, 2 × 10 Scap-Push-ups und Scap-Pull-ups, Handstand gegen die Wand 2 × 20 s.',
      slots: [
        { id: 'H3a', titel: 'Handstand', gruppe: 'push', pause: '90 s', std: 'Handstand an der Wand', auf: { 'Handstand an der Wand': neu.freierHs.name }, optionen: [u('Handstand an der Wand'), neu.freierHs] },
        { id: 'H3b', titel: 'Planche-Halte', wie: 'A1' },
        { id: 'H3c', titel: 'Front-Lever-Halte', wie: 'B1' },
        { id: 'H3d', titel: 'Planche-Drücken', wie: 'A2' },
        { id: 'H3e', titel: 'Front-Lever-Kraft', wie: 'B2' },
        { id: 'H3f', titel: 'Kompression', wie: 'A6' },
      ],
    },
    {
      id: 'H4', modus: 'high', name: 'Explosiv & Umsetzen', kurz: 'Explosiv', dauer: '~60 min',
      hinweis: 'Für schnelle Beine: alles frisch, wenige Wiederholungen, volle Pausen, jede Wiederholung maximal schnell. Nicht am Tag vor dem Sprinttraining und nicht direkt nach Tag C. Umsetzen anfangs mit leerer Stange und am besten vom Trainer zeigen lassen.',
      aufwaermen: '5 min Seilspringen, Beinpendel, 3 × 10 m Skippings, dann 2 Sätze Umsetzen mit leerer Stange.',
      slots: [
        { id: 'H4a', titel: 'Umsetzen', gruppe: 'beine', pause: '2–3 min', std: 'Umsetzen aus dem Hang', auf: { 'Hochzug aus dem Hang': 'Umsetzen aus dem Hang' }, optionen: [u('Hochzug aus dem Hang'), u('Umsetzen aus dem Hang'), u('Umsetzen vom Boden'), neu.reissen] },
        { id: 'H4b', titel: 'Nach oben springen', gruppe: 'beine', pause: '2 min', std: neu.huerdenSpr.name, auf: { [neu.hock.name]: neu.huerdenSpr.name, 'Box Jumps': 'Depth Jumps' }, optionen: [neu.hock, neu.huerdenSpr, u('Box Jumps'), u('Depth Jumps'), u('Trap-Bar-Sprung')] },
        { id: 'H4c', titel: 'Nach vorn & einbeinig', gruppe: 'beine', pause: '2 min', std: neu.bounds.name, auf: { 'Standweitsprung': neu.bounds.name }, optionen: [u('Standweitsprung'), neu.bounds, neu.skater, u('Einbeinige Sprünge auf die Box')] },
        { id: 'H4d', titel: 'Hüfte schnell', gruppe: 'beine', pause: '2 min', std: neu.swing.name, optionen: [neu.swing, u('Kurzhantel-Sprungkniebeuge'), u('Schlittenschieben')] },
        { id: 'H4e', titel: 'Würfe', gruppe: 'beine', pause: '90 s', std: 'Medizinball-Wurf über Kopf', optional: true, optionen: [u('Medizinball-Wurf über Kopf'), neu.mbStoss, u('Medizinball-Slams')] },
      ],
    },

    /* ---------- Bonus: je ein Muskel mit seinem Gegenspieler ----------
       Am besten im Wechsel (Supersatz): Satz Übung 1, kurze Pause, Satz Übung 2. Der eine Muskel erholt sich, während der andere arbeitet. */
    {
      id: 'L7', modus: 'low', name: 'Bonus Brust & Rücken', kurz: 'Brust/Rücken', dauer: '~25 min',
      hinweis: 'Drücken und Ziehen im Wechsel: ein Satz Brust, ein Satz Rücken, dann Pause. 2–3 Wiederholungen vor dem Versagen aufhören. Hält die Schultern im Gleichgewicht.',
      aufwaermen: '2 × 15 Band Pull-Aparts, 10 lockere Liegestütze.',
      slots: [
        { id: 'L7a', titel: 'Brust drücken', gruppe: 'push', pause: '60 s', std: 'Kurzhantel-Bankdrücken', optionen: [u('Ring-Liegestütze'), u('Kurzhantel-Bankdrücken'), u('Brustpresse-Maschine')] },
        { id: 'L7b', titel: 'Rücken rudern', gruppe: 'pull', pause: '60 s', std: 'Kabelrudern', optionen: [u('Australische Klimmzüge'), u('Ring-Rudern'), u('Kabelrudern'), u('Brustgestütztes Rudern')] },
        { id: 'L7c', titel: 'Brust weit', gruppe: 'push', pause: '45 s', std: neu.kabelFly.name, optional: true, optionen: [neu.khFly, neu.kabelFly] },
        { id: 'L7d', titel: 'Rücken breit', gruppe: 'pull', pause: '45 s', std: 'Straight-Arm-Latzug', optional: true, optionen: [u('Klimmzüge mit Band'), u('Latzug'), u('Straight-Arm-Latzug')] },
      ],
    },
    {
      id: 'L8', modus: 'low', name: 'Bonus Bizeps & Trizeps', kurz: 'Bi/Tri', dauer: '~20 min',
      hinweis: 'Ein Satz Bizeps, ein Satz Trizeps, dann Pause. Leichter Pump, kein Muskelversagen. Starke Arme schützen die Ellbogen bei Planche und Front Lever.',
      aufwaermen: '1 leichter Satz Curls und Trizepsdrücken mit halbem Gewicht.',
      slots: [
        { id: 'L8a', titel: 'Bizeps', gruppe: 'pull', pause: '45 s', std: neu.khCurls.name, optionen: [neu.ringCurls, neu.khCurls, neu.kabelCurls] },
        { id: 'L8b', titel: 'Trizeps', gruppe: 'push', pause: '45 s', std: 'Trizepsdrücken am Kabel', auf: { [neu.diamant.name]: 'Bank-Dips' }, optionen: [neu.diamant, u('Bank-Dips'), u('Trizepsdrücken am Kabel')] },
        { id: 'L8c', titel: 'Bizeps & Unterarm', gruppe: 'pull', pause: '45 s', std: neu.hammer.name, optional: true, optionen: [neu.hammer, neu.schraegCurls] },
        { id: 'L8d', titel: 'Trizeps lang', gruppe: 'push', pause: '45 s', std: neu.ueberkopf.name, optional: true, optionen: [neu.ringTri, neu.ueberkopf] },
      ],
    },
    {
      id: 'L9', modus: 'low', name: 'Bonus Schultern vorn & hinten', kurz: 'Schultern', dauer: '~25 min',
      hinweis: 'Vordere und seitliche Schulter im Wechsel mit der hinteren Schulter. Viel Drücken (Planche, Dips) macht die Schultern vorn rund, die hintere Seite hält dagegen.',
      aufwaermen: 'Arme kreisen, 2 × 10 Schulter-Dislocates mit Band.',
      slots: [
        { id: 'L9a', titel: 'Schulter drücken', gruppe: 'push', pause: '60 s', std: 'Kurzhantel-Schulterdrücken', optionen: [u('Pike-Liegestütze'), u('Kurzhantel-Schulterdrücken'), u('Landmine-Press')] },
        { id: 'L9b', titel: 'Hintere Schulter', gruppe: 'pull', pause: '45 s', std: neu.facePull.name, optionen: [neu.pullApart, neu.facePull, neu.reverseFly] },
        { id: 'L9c', titel: 'Seitliche Schulter', gruppe: 'push', pause: '45 s', std: neu.seitheben.name, optionen: [neu.yRaise, neu.seitheben, neu.kabelSeit] },
        { id: 'L9d', titel: 'Rotatoren', gruppe: 'pull', pause: '30 s', std: neu.aussenrot.name, optional: true, optionen: [neu.aussenrot] },
      ],
    },
    {
      id: 'L10', modus: 'low', name: 'Bonus Bauch & Rücken', kurz: 'Bauch/Rücken', dauer: '~20 min',
      hinweis: 'Bauch und Rückenstrecker im Wechsel, dazu die Seite. Langsam und sauber, passt auch nach Tennis oder Leichtathletik.',
      aufwaermen: 'Nicht nötig, wenn du vom Training kommst. Sonst 1 min Unterarmstütz und 10 Katze-Kuh.',
      slots: [
        { id: 'L10a', titel: 'Bauch', gruppe: 'core', pause: '45 s', std: 'Kabel-Crunch', optionen: [u('Hollow Body Rocks'), u('Kabel-Crunch'), u('Crunch-Maschine')] },
        { id: 'L10b', titel: 'Rücken', gruppe: 'core', pause: '45 s', std: neu.superman.name, auf: { [neu.superman.name]: 'Rückenstrecker' }, optionen: [neu.superman, u('Rückenstrecker')] },
        { id: 'L10c', titel: 'Seite', gruppe: 'core', pause: '45 s', std: 'Seitstütz mit Hüftheben', optionen: [u('Seitstütz mit Hüftheben'), u('Kabel-Holzhacker')] },
      ],
    },
    {
      id: 'L11', modus: 'low', name: 'Bonus Beine innen & außen', kurz: 'Beine 2', dauer: '~25 min',
      hinweis: 'Zwei Gegenspieler-Paare: Oberschenkel vorn und hinten, Adduktoren und Abduktoren. Leicht halten, das Paar beugt Zerrungen beim Sprint und Hürdenlauf vor.',
      aufwaermen: '3 min Seilspringen, Beinpendel vor-zurück und seitlich.',
      slots: [
        { id: 'L11a', titel: 'Oberschenkel vorn', gruppe: 'beine', pause: '60 s', std: neu.beinstrecker.name, optionen: [u('Goblet-Kniebeuge'), neu.beinstrecker] },
        { id: 'L11b', titel: 'Oberschenkel hinten', gruppe: 'beine', pause: '60 s', std: 'Beinbeuger liegend', optionen: [u('Gleit-Beinbeuger'), u('Beinbeuger liegend'), u('Beinbeuger sitzend')] },
        { id: 'L11c', titel: 'Adduktoren', gruppe: 'beine', pause: '45 s', std: 'Adduktoren-Maschine', optionen: [u('Copenhagen Plank'), u('Adduktoren-Maschine')] },
        { id: 'L11d', titel: 'Abduktoren', gruppe: 'beine', pause: '45 s', std: neu.abduktor.name, optionen: [neu.bandGehen, neu.abduktor] },
      ],
    },
    {
      id: 'H5', modus: 'high', name: 'Bonus Brust & Rücken schwer', kurz: 'Brust/Rücken+', dauer: '~60 min',
      hinweis: 'Schwer, aber sauber. Die ersten beiden Übungen als Paar mit voller Pause, danach im Wechsel. Nicht am Tag vor Tag A oder B.',
      aufwaermen: '5 min locker, je 2 Aufwärmsätze beim Bankdrücken und Rudern (leer, dann halbes Gewicht).',
      slots: [
        { id: 'H5a', titel: 'Brust schwer', gruppe: 'push', pause: '2 min', std: 'Kurzhantel-Bankdrücken', optionen: [u('Ring-Dips'), u('Kurzhantel-Bankdrücken'), u('Brustpresse-Maschine')] },
        { id: 'H5b', titel: 'Rücken schwer', gruppe: 'pull', pause: '2 min', std: 'Langhantelrudern', optionen: [u('Tuck-Front-Lever-Rudern'), u('Langhantelrudern'), u('T-Bar-Rudern')] },
        { id: 'H5c', titel: 'Obere Brust', gruppe: 'push', pause: '90 s', std: 'Kurzhantel-Schrägbankdrücken', optionen: [u('Ring-Liegestütze'), u('Kurzhantel-Schrägbankdrücken'), u('Kabel-Brustpresse vorgelehnt')] },
        { id: 'H5d', titel: 'Rücken vertikal', gruppe: 'pull', pause: '90 s', std: 'Latzug', optionen: [u('Klimmzüge'), u('Latzug'), u('Einarmiger Latzug')] },
        { id: 'H5e', titel: 'Brust weit', gruppe: 'push', pause: '60 s', std: neu.kabelFly.name, optional: true, optionen: [neu.khFly, neu.kabelFly] },
        { id: 'H5f', titel: 'Lat gestreckt', gruppe: 'pull', pause: '60 s', std: 'Straight-Arm-Latzug', optional: true, optionen: [u('Straight-Arm-Latzug'), u('Kurzhantel-Pullover')] },
      ],
    },
    {
      id: 'H6', modus: 'high', name: 'Bonus Bizeps & Trizeps schwer', kurz: 'Arme+', dauer: '~50 min',
      hinweis: 'Erst die schweren Grundübungen, dann gedehnte Varianten im Wechsel. Letzter Satz darf bis kurz vors Versagen gehen. Danach einen Tag Pause für die Ellbogen.',
      aufwaermen: '5 min locker, 1 leichter Satz Curls und Trizepsdrücken, Handgelenke kreisen.',
      slots: [
        { id: 'H6a', titel: 'Trizeps schwer', gruppe: 'push', pause: '2 min', std: 'Enges Bankdrücken', optionen: [u('Dips'), u('Enges Bankdrücken'), u('Dip-Maschine')] },
        { id: 'H6b', titel: 'Bizeps schwer', gruppe: 'pull', pause: '2 min', std: neu.szCurls.name, optionen: [neu.chinUp, neu.szCurls, u('Latzug Untergriff')] },
        { id: 'H6c', titel: 'Trizeps lang', gruppe: 'push', pause: '90 s', std: neu.ueberkopf.name, optionen: [neu.ringTri, neu.stirn, neu.ueberkopf] },
        { id: 'H6d', titel: 'Bizeps gedehnt', gruppe: 'pull', pause: '90 s', std: neu.schraegCurls.name, optionen: [neu.ringCurls, neu.schraegCurls, neu.kabelCurls] },
        { id: 'H6e', titel: 'Unterarme', gruppe: 'pull', pause: '60 s', std: neu.hammer.name, optional: true, optionen: [neu.farmer, neu.hammer, neu.hgCurls] },
      ],
    },
    {
      id: 'H7', modus: 'high', name: 'Bonus Schultern komplett', kurz: 'Schultern+', dauer: '~55 min',
      hinweis: 'Schweres Drücken über Kopf, dann alle drei Schulterköpfe und die Rotatoren. Vordere und hintere Seite im Wechsel. Nicht am Tag vor Tag A (Planche).',
      aufwaermen: 'Arme kreisen, 2 × 10 Dislocates mit Band, 2 × 15 Außenrotation mit Band.',
      slots: [
        { id: 'H7a', titel: 'Über Kopf drücken', gruppe: 'push', pause: '2 min', std: 'Langhantel-Überkopfdrücken', optionen: [u('Handstand-Liegestütze an der Wand'), u('Langhantel-Überkopfdrücken'), u('Kurzhantel-Schulterdrücken')] },
        { id: 'H7b', titel: 'Hintere Schulter', gruppe: 'pull', pause: '90 s', std: neu.reverseFly.name, optionen: [neu.pullApart, neu.facePull, neu.reverseFly] },
        { id: 'H7c', titel: 'Seitliche Schulter', gruppe: 'push', pause: '60 s', std: neu.kabelSeit.name, optionen: [neu.yRaise, neu.seitheben, neu.kabelSeit] },
        { id: 'H7d', titel: 'Rotatoren & Schulterblatt', gruppe: 'pull', pause: '60 s', std: neu.aussenrot.name, optionen: [neu.aussenrot, u('Scap-Pull-ups')] },
        { id: 'H7e', titel: 'Vordere Schulter', gruppe: 'push', pause: '60 s', std: 'Kabel-Frontheben', optional: true, optionen: [u('Kurzhantel-Frontheben'), u('Kabel-Frontheben')] },
      ],
    },
    {
      id: 'H8', modus: 'high', name: 'Bonus Bauch & Rücken hart', kurz: 'Core+', dauer: '~45 min',
      hinweis: 'Harte Bauchübungen im Wechsel mit dem unteren Rücken, dazu Anti-Streckung und Rotation. Ein starker Rumpf hilft bei Front Lever, Sprint und Hürden.',
      aufwaermen: '2 min Unterarmstütz, 10 Bird Dogs, 10 Dead Bugs.',
      slots: [
        { id: 'H8a', titel: 'Bauch hängend', gruppe: 'core', pause: '90 s', std: 'Hängendes Beinheben', optionen: [u('Hängendes Knieheben'), u('Hängendes Beinheben'), u('Toes to Bar')] },
        { id: 'H8b', titel: 'Unterer Rücken', gruppe: 'core', pause: '90 s', std: 'Rückenstrecker', optionen: [neu.superman, u('Rückenstrecker'), neu.jefferson] },
        { id: 'H8c', titel: 'Anti-Streckung', gruppe: 'core', pause: '90 s', std: 'Ab Wheel', optionen: [u('Ab Wheel'), u('Body Saw'), u('Unterarmstütz')] },
        { id: 'H8d', titel: 'Seite & Rotation', gruppe: 'core', pause: '60 s', std: 'Kabel-Holzhacker', optionen: [u('Copenhagen Plank'), u('Kabel-Holzhacker'), u('Landmine-Rotation')] },
      ],
    },
    {
      id: 'H9', modus: 'high', name: 'Bonus Oberschenkel vorn & hinten', kurz: 'Oberschenkel+', dauer: '~60 min',
      hinweis: 'Quadrizeps und Beinbeuger schwer, dann isoliert im Wechsel. Nicht am Tag vor dem Sprinttraining oder einem Wettkampf und nicht direkt nach Tag C.',
      aufwaermen: '5 min Rad oder Seilspringen, Beinpendel, 2 Aufwärmsätze bei der Kniebeuge.',
      slots: [
        { id: 'H9a', titel: 'Oberschenkel vorn schwer', gruppe: 'beine', pause: '3 min', std: 'Front-Kniebeuge', optionen: [u('Pistol Squat'), u('Front-Kniebeuge'), u('Hackenschmidt-Kniebeuge')] },
        { id: 'H9b', titel: 'Oberschenkel hinten schwer', gruppe: 'beine', pause: '2 min', std: 'Rumänisches Kreuzheben', optionen: [u('Nordic Curls'), u('Rumänisches Kreuzheben'), u('Glute-Ham Raise')] },
        { id: 'H9c', titel: 'Vorn isoliert', gruppe: 'beine', pause: '90 s', std: neu.beinstrecker.name, optionen: [neu.sissy, neu.beinstrecker] },
        { id: 'H9d', titel: 'Hinten isoliert', gruppe: 'beine', pause: '90 s', std: 'Beinbeuger sitzend', optionen: [u('Gleit-Beinbeuger'), u('Beinbeuger sitzend'), u('Beinbeuger liegend')] },
      ],
    },

    /* ---------- Kurz & hart: eine Muskelgruppe, 15–20 min ----------
       Wenige Übungen, kurze Pausen, der letzte Satz jeder Übung geht bis zum Versagen.
       Passt an einen freien Tag oder nach dem Laufen, ersetzt aber keinen Wochenplan-Tag. */
    {
      id: 'K1', modus: 'kurz', name: 'Brust kurz & hart', kurz: 'Brust', dauer: '~15 min',
      hinweis: 'Erst schwer drücken, dann gedehnt, zum Schluss Liegestütze bis nichts mehr geht. Pausen kurz halten. Letzter Satz Bankdrücken als Drop-Satz: Gewicht um ein Viertel runter und sofort weiter bis zum Versagen. Nicht am Tag vor Tag A.',
      aufwaermen: '10 lockere Liegestütze, 2 Aufwärmsätze bei der ersten Übung (leicht, dann halbes Gewicht).',
      slots: [
        { id: 'K1a', titel: 'Schwer drücken', gruppe: 'push', pause: '90 s', std: 'Kurzhantel-Bankdrücken', optionen: [u('Ring-Dips'), u('Kurzhantel-Bankdrücken'), u('Brustpresse-Maschine')] },
        { id: 'K1b', titel: 'Gedehnt', gruppe: 'push', pause: '60 s', std: neu.kabelFly.name, optionen: [neu.khFly, neu.kabelFly, u('Ring-Liegestütze')] },
        { id: 'K1c', titel: 'Finisher bis zum Versagen', gruppe: 'push', pause: '60 s', std: neu.liegestuetz.name, optionen: [neu.liegestuetz, neu.diamant, u('Dips')] },
      ],
    },
    {
      id: 'K2', modus: 'kurz', name: 'Rücken kurz & hart', kurz: 'Rücken', dauer: '~15 min',
      hinweis: 'Ein schwerer Zug von oben, ein Rudern, zum Schluss der Lat gestreckt. Bei Klimmzügen im letzten Satz bis zum Versagen, danach noch 3 langsame Negative (oben anfangen, 4 s runter). Nicht am Tag vor Tag B.',
      aufwaermen: '2 × 15 Band Pull-Aparts, 30 s Hängen, 5 Scap-Pull-ups.',
      slots: [
        { id: 'K2a', titel: 'Von oben ziehen', gruppe: 'pull', pause: '90 s', std: 'Klimmzüge', auf: { 'Klimmzüge mit Band': 'Klimmzüge' }, optionen: [u('Klimmzüge mit Band'), u('Klimmzüge'), u('Latzug'), u('Archer-Klimmzüge')] },
        { id: 'K2b', titel: 'Rudern', gruppe: 'pull', pause: '60 s', std: 'Brustgestütztes Rudern', optionen: [u('Ring-Rudern'), u('Brustgestütztes Rudern'), u('Kurzhantelrudern')] },
        { id: 'K2c', titel: 'Lat-Finisher', gruppe: 'pull', pause: '60 s', std: 'Straight-Arm-Latzug', optionen: [u('Straight-Arm-Latzug'), u('Kurzhantel-Pullover')] },
      ],
    },
    {
      id: 'K3', modus: 'kurz', name: 'Schultern kurz & hart', kurz: 'Schultern', dauer: '~15 min',
      hinweis: 'Drücken, dann Seitheben und hintere Schulter im Wechsel ohne Pause dazwischen. Beim letzten Satz Seitheben: wenn nichts mehr geht, noch 10 Teilwiederholungen unten. Nicht am Tag vor Tag A.',
      aufwaermen: 'Arme kreisen, 2 × 10 Dislocates mit Band, 1 leichter Satz Drücken.',
      slots: [
        { id: 'K3a', titel: 'Über Kopf drücken', gruppe: 'push', pause: '90 s', std: 'Kurzhantel-Schulterdrücken', auf: { 'Pike-Liegestütze': 'Erhöhte Pike-Liegestütze' }, optionen: [u('Pike-Liegestütze'), u('Erhöhte Pike-Liegestütze'), u('Kurzhantel-Schulterdrücken'), u('Arnold-Press')] },
        { id: 'K3b', titel: 'Seitliche Schulter', gruppe: 'push', pause: '30 s', std: neu.seitheben.name, optionen: [neu.yRaise, neu.seitheben, neu.kabelSeit] },
        { id: 'K3c', titel: 'Hintere Schulter', gruppe: 'pull', pause: '60 s', std: neu.facePull.name, optionen: [neu.pullApart, neu.facePull, neu.reverseFly] },
      ],
    },
    {
      id: 'K4', modus: 'kurz', name: 'Arme kurz & hart', kurz: 'Arme', dauer: '~20 min',
      hinweis: 'Bizeps und Trizeps im Wechsel: Satz Bizeps, Satz Trizeps, 60 s Pause. Die letzten beiden Übungen bis zum Pump, im letzten Satz bis zum Versagen. Danach einen Tag Pause für die Ellbogen.',
      aufwaermen: '1 leichter Satz Curls und Trizepsdrücken, Handgelenke kreisen.',
      slots: [
        { id: 'K4a', titel: 'Bizeps schwer', gruppe: 'pull', pause: '30 s', std: neu.szCurls.name, optionen: [neu.chinUp, neu.szCurls, neu.khCurls] },
        { id: 'K4b', titel: 'Trizeps schwer', gruppe: 'push', pause: '60 s', std: 'Dips', optionen: [u('Dips'), u('Enges Bankdrücken'), neu.diamant] },
        { id: 'K4c', titel: 'Bizeps Finisher', gruppe: 'pull', pause: '30 s', std: neu.hammer.name, optionen: [neu.hammer, neu.kabelCurls, neu.ringCurls] },
        { id: 'K4d', titel: 'Trizeps Finisher', gruppe: 'push', pause: '60 s', std: 'Trizepsdrücken am Kabel', optionen: [u('Trizepsdrücken am Kabel'), neu.ueberkopf, u('Bank-Dips')] },
      ],
    },
    {
      id: 'K5', modus: 'kurz', name: 'Bauch kurz & hart', kurz: 'Bauch', dauer: '~12 min',
      hinweis: 'Drei Übungen als Runde, zwischen den Übungen kaum Pause, nach der Runde 90 s. Jede Wiederholung langsam und kontrolliert, Rücken bleibt rund statt ins Hohlkreuz zu fallen.',
      aufwaermen: '1 min Unterarmstütz, 10 Dead Bugs.',
      slots: [
        { id: 'K5a', titel: 'Hängend', gruppe: 'core', pause: '15 s', std: 'Hängendes Beinheben', auf: { 'Hängendes Knieheben': 'Hängendes Beinheben', 'Hängendes Beinheben': 'Toes to Bar' }, optionen: [u('Hängendes Knieheben'), u('Hängendes Beinheben'), u('Toes to Bar')] },
        { id: 'K5b', titel: 'Anti-Streckung', gruppe: 'core', pause: '15 s', std: 'Ab Wheel', auf: { 'Body Saw': 'Ab Wheel', 'Ab Wheel': 'Dragon Flag Negativ' }, optionen: [u('Body Saw'), u('Ab Wheel'), u('Dragon Flag Negativ')] },
        { id: 'K5c', titel: 'Finisher', gruppe: 'core', pause: '90 s', std: 'Hollow Body Hold', optionen: [u('Hollow Body Hold'), u('V-Ups'), u('Kabel-Crunch')] },
      ],
    },
    {
      id: 'K6', modus: 'kurz', name: 'Oberschenkel kurz & hart', kurz: 'Beine', dauer: '~20 min',
      hinweis: 'Einbeinig schwer, dann Beinbeuger, zum Schluss vorn bis es brennt. Letzter Satz Beinstrecker als Drop-Satz. Nicht am Tag vor dem Sprinttraining, einem Wettkampf oder Tag C.',
      aufwaermen: '3 min Seilspringen, Beinpendel, 1 leichter Satz der ersten Übung pro Seite.',
      slots: [
        { id: 'K6a', titel: 'Einbeinig schwer', gruppe: 'beine', pause: '90 s', std: 'Bulgarische Split-Kniebeuge', auf: { 'Skater Squat': 'Pistol Squat' }, optionen: [u('Skater Squat'), u('Pistol Squat'), u('Bulgarische Split-Kniebeuge'), u('Hackenschmidt-Kniebeuge')] },
        { id: 'K6b', titel: 'Beinbeuger', gruppe: 'beine', pause: '90 s', std: 'Nordic Curls', auf: { 'Gleit-Beinbeuger': 'Nordic Curls' }, optionen: [u('Gleit-Beinbeuger'), u('Nordic Curls'), u('Beinbeuger liegend')] },
        { id: 'K6c', titel: 'Vorn bis es brennt', gruppe: 'beine', pause: '60 s', std: neu.beinstrecker.name, optionen: [neu.sissy, neu.beinstrecker, u('Goblet-Kniebeuge')] },
      ],
    },
  ];

  /* Gespiegelte Plätze übernehmen Übungen und Leiter aus dem Wochenplan */
  const slots = {};
  for (const w of window.WORKOUTS) for (const s of w.slots) slots[s.id] = s;
  for (const w of window.EXTRAS) for (const s of w.slots) if (s.wie) {
    const m = slots[s.wie];
    if (!m) throw new Error('Platz fehlt: ' + s.wie);
    Object.assign(s, { gruppe: m.gruppe, pause: m.pause, std: m.std, optionen: m.optionen, auf: m.auf });
  }
})();
