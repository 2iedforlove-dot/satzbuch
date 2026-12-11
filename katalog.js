/* Übungskatalog: alle Übungen nach Muskelgruppe, mit Alternativen für dieselben Muskeln.
   Plan-Übungen (plan.js, extras.js, varianten.js) bekommen hier nur ihre Muskelgruppe – Gerät, Ziel und Tipp
   kommen aus dem Plan, Alternativen aus ihrem Platz im Plan. Neue Übungen stehen vollständig in NEU.
   Muss nach plan.js, extras.js und varianten.js geladen werden. */
(() => {
  const MUSKELN = [
    { id: 'brust', name: 'Brust', grob: 'push' },
    { id: 'schultern', name: 'Schultern', grob: 'push' },
    { id: 'trizeps', name: 'Trizeps', grob: 'push' },
    { id: 'ruecken', name: 'Rücken', grob: 'pull' },
    { id: 'nacken', name: 'Nacken & Trapez', grob: 'pull' },
    { id: 'bizeps', name: 'Bizeps', grob: 'pull' },
    { id: 'unterarme', name: 'Unterarme & Griff', grob: 'pull' },
    { id: 'bauch', name: 'Bauch & Core', grob: 'core' },
    { id: 'unterer', name: 'Unterer Rücken', grob: 'core' },
    { id: 'po', name: 'Po', grob: 'beine' },
    { id: 'quads', name: 'Oberschenkel vorn', grob: 'beine' },
    { id: 'beinbeuger', name: 'Beinbeuger', grob: 'beine' },
    { id: 'adduktoren', name: 'Innenschenkel', grob: 'beine' },
    { id: 'waden', name: 'Waden & Schienbein', grob: 'beine' },
    { id: 'hueftbeuger', name: 'Hüftbeuger', grob: 'beine' },
    { id: 'explosiv', name: 'Explosiv & Ganzkörper', grob: 'beine' },
    { id: 'beweglich', name: 'Beweglichkeit', grob: 'sonst' },
  ];

  /* Muskelgruppe der Übungen, die schon im Plan stehen */
  const ZU = {
    brust: ['Liegestütze', 'Ring-Liegestütze', 'Pseudo-Planche-Liegestütze', 'Pseudo-Planche-Liegestütze auf Parallettes', 'Brustpresse-Maschine', 'Kurzhantel-Bankdrücken', 'Langhantel-Bankdrücken', 'Kabel-Brustpresse vorgelehnt', 'Kurzhantel-Schrägbankdrücken', 'Dips', 'Ring-Dips', 'Unterstützte Dips', 'Kurzhantel-Flys', 'Kabel-Flys'],
    schultern: ['Frog Stand', 'Planche Lean', 'Tuck Planche', 'Advanced Tuck Planche', 'Straddle Planche mit Band', 'Tuck-Planche-Liegestütze', 'Kabel-Frontheben mit Halt', 'Langhantel-Frontheben', 'Frontheben an der Schrägbank', 'Kabel-Frontheben', 'Kurzhantel-Frontheben', 'Pike-Liegestütze', 'Erhöhte Pike-Liegestütze', 'Handstand an der Wand', 'Handstand-Liegestütze an der Wand', 'Freier Handstand üben', 'Kurzhantel-Schulterdrücken', 'Schulterpresse-Maschine', 'Langhantel-Überkopfdrücken', 'Arnold-Press', 'Landmine-Press', 'Serratus-Liegestütze', 'Liegestütze plus', 'Kabel-Serratus-Stoßen', 'Kurzhantel-Seitheben', 'Kabel-Seitheben', 'Y-Heben liegend', 'Face Pulls', 'Reverse Flys an der Maschine', 'Band Pull-Aparts', 'Außenrotation mit Band'],
    trizeps: ['Bank-Dips', 'Dip-Maschine', 'Enges Bankdrücken', 'Trizepsdrücken am Kabel', 'Überkopf-Trizepsstrecken am Kabel', 'Diamant-Liegestütze', 'Ring-Trizepsstrecken', 'SZ-Stirndrücken'],
    ruecken: ['Scap-Pull-ups', 'Tuck Front Lever', 'Advanced Tuck Front Lever', 'Front Lever mit Band', 'Ein-Bein Front Lever', 'Straddle Front Lever', 'Tuck Front Lever Raises', 'Front-Lever-Negativ', 'Ice Cream Makers', 'Tuck-Front-Lever-Rudern', 'Straight-Arm-Latzug mit Halt', 'Straight-Arm-Latzug', 'Pullover-Maschine', 'Kabel-Pullover kniend', 'Kabel-Pullover liegend', 'Kurzhantel-Pullover', 'Klimmzüge mit Band', 'Klimmzüge', 'Klimmzüge Untergriff', 'Explosive Klimmzüge', 'Archer-Klimmzüge', 'Latzug', 'Latzug Untergriff', 'Einarmiger Latzug', 'Unterstützte Klimmzüge', 'Ring-Rudern', 'Australische Klimmzüge', 'Kabelrudern', 'Kurzhantelrudern', 'Brustgestütztes Rudern', 'Langhantelrudern', 'T-Bar-Rudern'],
    bizeps: ['Kurzhantel-Curls', 'Hammer-Curls', 'Kabel-Curls', 'Ring-Bizepscurls', 'Schrägbank-Curls', 'SZ-Curls'],
    unterarme: ['Handgelenk-Curls', 'Passives Hängen', 'Farmer’s Walk'],
    bauch: ['Hollow Body Hold', 'Hollow Body Rocks', 'L-Sit', 'Kabel-Crunch', 'Crunch-Maschine', 'Pallof-Press', 'Hängendes Beinheben', 'Hängendes Beinheben mit Gewicht', 'Hängendes Knieheben', 'Toes to Bar', 'Beinheben am Dip-Stuhl', 'Dragon Flag Negativ', 'Ab Wheel', 'Body Saw', 'Kabel-Holzhacker', 'Landmine-Rotation', 'Medizinball-Seitwurf', 'Medizinball-Slams', 'Reverse Crunch', 'Reverse Crunch an der Schrägbank', 'Pike-Kompression', 'Seitstütz', 'Seitstütz mit Hüftheben', 'Scheibenwischer hängend', 'Einseitiges Tragen', 'Unterarmstütz', 'V-Ups', 'Sit-ups an der Schrägbank', 'Dead Bug', 'Schulterantippen im Stütz'],
    unterer: ['Rückenstrecker', 'Superman halten', 'Bird Dog'],
    po: ['Hip Thrust', 'Hüftbrücke', 'Einbeinige Hüftbrücke', 'Kettlebell-Swing', 'Seitliches Gehen mit Band', 'Abduktoren-Maschine', 'Kreuzheben', 'Trap-Bar-Kreuzheben'],
    quads: ['Kniebeuge', 'Front-Kniebeuge', 'Beinpresse', 'Hackenschmidt-Kniebeuge', 'Goblet-Kniebeuge', 'Pistol Squat', 'Shrimp Squat', 'Skater Squat', 'Bulgarische Split-Kniebeuge', 'Step-ups', 'Step-up mit Knieheben', 'Ausfallschritte gehend', 'Ausfallschritte rückwärts', 'Ausfallschritte an der Multipresse', 'Beinstrecker', 'Sissy Squat'],
    beinbeuger: ['Rumänisches Kreuzheben', 'Einbeiniges Kreuzheben', 'Gleit-Beinbeuger', 'Nordic Curls', 'Beinbeuger liegend', 'Beinbeuger sitzend', 'Glute-Ham Raise'],
    adduktoren: ['Adduktoren-Maschine', 'Copenhagen Plank', 'Cossack Squat'],
    waden: ['Einbeiniges Wadenheben', 'Wadenheben stehend', 'Wadenheben sitzend', 'Wadenheben an der Beinpresse', 'Tibialis-Heben', 'Pogo-Sprünge', 'Seilspringen'],
    hueftbeuger: ['Liegendes Knieheben mit Band', 'Kabel-Knieheben', 'Knieheben im Einbeinstand', 'Hürdengehen', 'Nachziehbein an der Wand', 'Wall Drill'],
    explosiv: ['Box Jumps', 'Standweitsprung', 'Einbeinige Sprünge auf die Box', 'Depth Jumps', 'Hocksprünge', 'Hürdensprünge', 'Ausfallschritt-Sprünge', 'Skater-Sprünge', 'Sprungläufe', 'Umsetzen aus dem Hang', 'Hochzug aus dem Hang', 'Umsetzen vom Boden', 'Trap-Bar-Sprung', 'Kurzhantel-Sprungkniebeuge', 'Kurzhantel-Reißen einarmig', 'Medizinball-Wurf über Kopf', 'Medizinball-Stoß aus der Hocke', 'Schlittenschieben'],
    beweglich: ['Couch Stretch', 'Pike-Dehnung', 'Pancake-Dehnung', 'Jefferson Curl', 'Tiefe Hocke halten', '90/90-Wechsel', 'Schulter-Dislocates mit Band', 'Handgelenk-Vorbereitung', 'Deutsches Hängen', 'Skin the Cat'],
  };

  /* Neue Übungen. n Name, m Muskel, g Gerät, a cali|gym, e 'sec' für Halten, s pro Seite,
     t Tipp, yt Suchbegriff fürs Video, x Alternativen für dieselben Muskeln */
  const NEU = [
    /* ---------- Po ---------- */
    { n: 'Hip Thrust an der Maschine', m: 'po', g: 'Maschine', a: 'gym', yt: 'hip thrust machine form', t: 'Kinn zur Brust, oben 1 s fest anspannen. Die Rippen bleiben unten, kein Hohlkreuz.', x: ['Hip Thrust', 'Kurzhantel-Hip-Thrust', 'Hüftbrücke'] },
    { n: 'Hip Thrust an der Multipresse', m: 'po', g: 'Multipresse + Bank', a: 'gym', yt: 'smith machine hip thrust', t: 'Wie der normale Hip Thrust, die Stange läuft aber geführt. Ein Polster unter die Stange legen.', x: ['Hip Thrust', 'Hip Thrust an der Maschine', 'Glute Bridge mit Langhantel'] },
    { n: 'Kurzhantel-Hip-Thrust', m: 'po', g: 'Kurzhantel + Bank', a: 'gym', yt: 'dumbbell hip thrust', t: 'Eine schwere Hantel quer auf die Hüfte, mit beiden Händen festhalten. Gut, wenn die Langhantel belegt ist.', x: ['Hip Thrust', 'Einbeiniger Hip Thrust', 'Hüftbrücke'] },
    { n: 'Einbeiniger Hip Thrust', m: 'po', g: 'Bank', a: 'cali', s: true, yt: 'single leg hip thrust', t: 'Schultern auf der Bank, ein Bein angewinkelt in der Luft. Durch die Ferse des Standbeins drücken.', x: ['Hip Thrust', 'Einbeinige Hüftbrücke', 'B-Stance Hip Thrust'] },
    { n: 'B-Stance Hip Thrust', m: 'po', g: 'Langhantel + Bank', a: 'gym', s: true, yt: 'b stance hip thrust', t: 'Ein Fuß vorn trägt fast alles, der andere steht nur auf der Ferse daneben. Schwerer als einbeinig möglich.', x: ['Einbeiniger Hip Thrust', 'Hip Thrust', 'Einbeinige Hüftbrücke'] },
    { n: 'Glute Bridge mit Langhantel', m: 'po', g: 'Langhantel', a: 'gym', yt: 'barbell glute bridge', t: 'Wie die Hüftbrücke, Rücken flach am Boden, Stange auf der Hüfte. Kürzerer Weg als beim Hip Thrust, dafür schwerer.', x: ['Hip Thrust', 'Hüftbrücke', 'Hüftbrücke mit Band'] },
    { n: 'Hüftbrücke mit Band', m: 'po', g: 'Miniband', a: 'cali', yt: 'banded glute bridge', t: 'Band über den Knien, die Knie drücken die ganze Zeit nach außen. Trifft auch den seitlichen Po.', x: ['Hüftbrücke', 'Frog Pumps', 'Clamshells mit Band'] },
    { n: 'Hüftbrücke halten', m: 'po', g: 'Boden', a: 'cali', e: 'sec', yt: 'glute bridge hold', t: 'Hüfte oben halten und den Po fest anspannen. Gut als letzter Satz, bis es brennt.', x: ['Hüftbrücke', 'Einbeinige Hüftbrücke', 'Hip Thrust'] },
    { n: 'Frog Pumps', m: 'po', g: 'Boden', a: 'cali', yt: 'frog pumps glute', t: 'Fußsohlen aneinander, Knie fallen nach außen. Schnelle, kurze Stöße nach oben, 20–30 am Stück.', x: ['Hüftbrücke mit Band', 'Hüftbrücke', 'Glute Bridge mit Langhantel'] },
    { n: 'Kabel-Kickbacks', m: 'po', g: 'Kabelzug + Fußschlaufe', a: 'gym', s: true, yt: 'cable glute kickback form', t: 'Leicht vorbeugen, Bein gerade nach hinten-oben führen. Kein Hohlkreuz, die Bewegung kommt aus dem Po.', x: ['Glute-Kickback-Maschine', 'Donkey Kicks', 'Einbeiniger Hip Thrust'] },
    { n: 'Glute-Kickback-Maschine', m: 'po', g: 'Maschine', a: 'gym', s: true, yt: 'glute kickback machine', t: 'Unterarme aufs Polster, Ferse nach hinten-oben drücken. Oben 1 s halten.', x: ['Kabel-Kickbacks', 'Donkey Kicks', 'Hip Thrust'] },
    { n: 'Donkey Kicks', m: 'po', g: 'Boden', a: 'cali', s: true, yt: 'donkey kicks glute form', t: 'Vierfüßlerstand, Knie 90° gebeugt lassen und die Fußsohle zur Decke drücken. Mit Miniband oder Fußgewicht schwerer.', x: ['Kabel-Kickbacks', 'Glute-Kickback-Maschine', 'Einbeinige Hüftbrücke'] },
    { n: 'Fire Hydrants', m: 'po', g: 'Boden', a: 'cali', s: true, yt: 'fire hydrant exercise form', t: 'Vierfüßlerstand, Knie gebeugt seitlich anheben, Hüfte bleibt gerade. Trifft den seitlichen Po.', x: ['Clamshells mit Band', 'Kabel-Abduktion stehend', 'Abduktoren-Maschine'] },
    { n: 'Clamshells mit Band', m: 'po', g: 'Miniband', a: 'cali', s: true, yt: 'banded clamshell exercise', t: 'Auf der Seite liegen, Knie gebeugt, Füße zusammen. Oberes Knie öffnen, ohne das Becken nach hinten zu drehen.', x: ['Fire Hydrants', 'Seitliches Beinheben liegend', 'Abduktoren-Maschine'] },
    { n: 'Seitliches Beinheben liegend', m: 'po', g: 'Boden', a: 'cali', s: true, yt: 'side lying leg raise glute medius', t: 'Auf der Seite, oberes Bein gestreckt und leicht nach hinten anheben. Zehen zeigen nach vorn, nicht zur Decke.', x: ['Clamshells mit Band', 'Kabel-Abduktion stehend', 'Seitliches Gehen mit Band'] },
    { n: 'Kabel-Abduktion stehend', m: 'po', g: 'Kabelzug + Fußschlaufe', a: 'gym', s: true, yt: 'cable hip abduction standing', t: 'Seitlich zum Kabel stehen, äußeres Bein gestreckt zur Seite führen. Oberkörper ruhig halten.', x: ['Abduktoren-Maschine', 'Seitliches Gehen mit Band', 'Fire Hydrants'] },
    { n: 'Abduktion mit Band sitzend', m: 'po', g: 'Miniband', a: 'cali', yt: 'seated banded hip abduction', t: 'Auf der Bankkante sitzen, Band über den Knien, Knie nach außen drücken. Mit leicht vorgebeugtem Oberkörper mehr Po.', x: ['Abduktoren-Maschine', 'Clamshells mit Band', 'Seitliches Gehen mit Band'] },
    { n: 'Monster Walk mit Band', m: 'po', g: 'Miniband', a: 'cali', yt: 'monster walk resistance band', t: 'Leicht in die Knie, Band um die Fußgelenke, breite Schritte schräg nach vorn. Spannung im Band nie loslassen.', x: ['Seitliches Gehen mit Band', 'Abduktoren-Maschine', 'Kabel-Abduktion stehend'] },
    { n: 'Kabel-Pull-Through', m: 'po', g: 'Kabelzug + Seil', a: 'gym', yt: 'cable pull through form', t: 'Rücken zum Kabel, Seil zwischen den Beinen. Hüfte nach hinten schieben, dann den Po nach vorn drücken.', x: ['Kettlebell-Swing', 'Rumänisches Kreuzheben', 'Hip Thrust'] },
    { n: 'Sumo-Kreuzheben', m: 'po', g: 'Langhantel', a: 'gym', yt: 'sumo deadlift form', t: 'Sehr breiter Stand, Zehen nach außen, Griff innen. Knie über die Zehen drücken, Brust hoch.', x: ['Kreuzheben', 'Sumo-Kniebeuge', 'Trap-Bar-Kreuzheben'] },
    { n: 'Sumo-Kniebeuge', m: 'po', g: 'Kurzhantel / Kettlebell', a: 'gym', yt: 'dumbbell sumo squat', t: 'Breiter Stand, Hantel hängt zwischen den Beinen. Tief runter, Knie folgen den Zehen nach außen.', x: ['Goblet-Kniebeuge', 'Sumo-Kreuzheben', 'Cossack Squat'] },
    { n: 'Reverse Hyperextension', m: 'po', g: 'Reverse-Hyper-Gerät / Bank', a: 'gym', yt: 'reverse hyperextension form', t: 'Bauch auf der Bank, Beine hängen. Beine gestreckt bis zur Waagrechten heben, oben den Po anspannen. Schont den Rücken.', x: ['Rückenstrecker', 'Hyperextension mit Po-Fokus', 'Donkey Kicks'] },
    { n: 'Hyperextension mit Po-Fokus', m: 'po', g: '45°-Bank', a: 'gym', yt: 'glute focused back extension', t: 'Füße nach außen drehen, oberen Rücken leicht rund lassen und nur aus der Hüfte bewegen. So arbeitet der Po statt des Rückens.', x: ['Rückenstrecker', 'Reverse Hyperextension', 'Hip Thrust'] },
    { n: 'Knicks-Ausfallschritt', m: 'po', g: 'Kurzhantel', a: 'gym', s: true, yt: 'curtsy lunge form', t: 'Hinteres Bein schräg hinter das vordere setzen, wie beim Knicks. Trifft den seitlichen Po stärker.', x: ['Bulgarische Split-Kniebeuge', 'Ausfallschritte rückwärts', 'Step-ups'] },
    { n: 'Ausfallschritt rückwärts von der Erhöhung', m: 'po', g: 'Kurzhantel + Stufe', a: 'gym', s: true, yt: 'deficit reverse lunge', t: 'Auf einer 10–15-cm-Stufe stehen und weit nach hinten absteigen. Der längere Weg dehnt und trifft den Po mehr.', x: ['Ausfallschritte rückwärts', 'Bulgarische Split-Kniebeuge', 'Knicks-Ausfallschritt'] },
    { n: 'Hohe Step-ups', m: 'po', g: 'Box / Bank', a: 'cali', s: true, yt: 'high step up glutes', t: 'Box auf Kniehöhe, Oberkörper leicht vor. Nur mit dem oberen Bein hochdrücken, das untere hilft nicht mit.', x: ['Step-ups', 'Bulgarische Split-Kniebeuge', 'Knicks-Ausfallschritt'] },

    /* ---------- Beinbeuger ---------- */
    { n: 'Rumänisches Kreuzheben mit Kurzhanteln', m: 'beinbeuger', g: 'Kurzhantel', a: 'gym', yt: 'dumbbell romanian deadlift', t: 'Hanteln vorn an den Beinen entlang, Knie leicht gebeugt. Runter, bis es hinten zieht, Rücken bleibt gerade.', x: ['Rumänisches Kreuzheben', 'Einbeiniges Kreuzheben', 'Good Mornings'] },
    { n: 'Kreuzheben mit gestreckten Beinen', m: 'beinbeuger', g: 'Langhantel', a: 'gym', yt: 'stiff legged deadlift', t: 'Knie fast gestreckt, Stange darf weiter nach unten als beim Rumänischen. Nur so tief, wie der Rücken gerade bleibt.', x: ['Rumänisches Kreuzheben', 'Good Mornings', 'Beinbeuger liegend'] },
    { n: 'Kickstand-Kreuzheben', m: 'beinbeuger', g: 'Kurzhantel', a: 'gym', s: true, yt: 'kickstand rdl', t: 'Hinterer Fuß nur auf den Zehen zur Balance, das vordere Bein arbeitet. Leichter als einbeinig, aber fast so wirksam.', x: ['Einbeiniges Kreuzheben', 'Rumänisches Kreuzheben mit Kurzhanteln', 'B-Stance Hip Thrust'] },
    { n: 'Beinbeuger stehend', m: 'beinbeuger', g: 'Maschine', a: 'gym', s: true, yt: 'standing leg curl machine', t: 'Ein Bein, Hüfte bleibt am Polster. Ganz anbeugen, langsam ablassen.', x: ['Beinbeuger liegend', 'Beinbeuger sitzend', 'Gleit-Beinbeuger'] },
    { n: 'Kurzhantel-Beinbeuger liegend', m: 'beinbeuger', g: 'Kurzhantel + Bank', a: 'gym', yt: 'dumbbell lying leg curl', t: 'Bauch auf der Bank, Hantel zwischen den Füßen. Kleine Gewichte, kontrolliert – Ersatz für die Maschine.', x: ['Beinbeuger liegend', 'Gleit-Beinbeuger', 'Beinbeuger mit Gymnastikball'] },
    { n: 'Beinbeuger mit Gymnastikball', m: 'beinbeuger', g: 'Gymnastikball', a: 'cali', yt: 'stability ball hamstring curl', t: 'Rücken am Boden, Fersen auf dem Ball. Hüfte hoch halten und den Ball zum Po rollen.', x: ['Gleit-Beinbeuger', 'Nordic Curls', 'Hüftbrücke mit Füßen auf der Bank'] },
    { n: 'Hüftbrücke mit Füßen auf der Bank', m: 'beinbeuger', g: 'Bank', a: 'cali', yt: 'elevated glute bridge hamstrings', t: 'Fersen auf der Bank, Beine fast gestreckt. Je weiter die Füße weg sind, desto mehr arbeiten die Beinbeuger.', x: ['Gleit-Beinbeuger', 'Einbeinige Hüftbrücke', 'Beinbeuger mit Gymnastikball'] },
    { n: 'Good Mornings', m: 'beinbeuger', g: 'Langhantel', a: 'gym', yt: 'good morning exercise form', t: 'Stange wie bei der Kniebeuge, Knie leicht gebeugt. Hüfte nach hinten, Oberkörper fast waagrecht, Rücken gerade. Leicht anfangen.', x: ['Rumänisches Kreuzheben', 'Rückenstrecker', 'Kreuzheben mit gestreckten Beinen'] },

    /* ---------- Oberschenkel vorn ---------- */
    { n: 'Kniebeuge ohne Gewicht', m: 'quads', g: 'Boden', a: 'cali', yt: 'air squat how to', t: 'Hüftbreit, Arme nach vorn, tief runter und Fersen am Boden. 20+ langsame Wiederholungen werden schnell hart.', x: ['Kniebeuge', 'Goblet-Kniebeuge', 'Bulgarische Split-Kniebeuge'] },
    { n: 'Kniebeuge an der Multipresse', m: 'quads', g: 'Multipresse', a: 'gym', yt: 'smith machine squat', t: 'Füße etwas vor die Stange stellen. Geführte Bahn, gut für viele Wiederholungen bis kurz vors Versagen.', x: ['Kniebeuge', 'Hackenschmidt-Kniebeuge', 'Beinpresse'] },
    { n: 'Pendelkniebeuge', m: 'quads', g: 'Maschine', a: 'gym', yt: 'pendulum squat form', t: 'Rücken am Polster, sehr tief runter. Trifft die Oberschenkel vorn sehr stark, schont den Rücken.', x: ['Hackenschmidt-Kniebeuge', 'Beinpresse', 'Kniebeuge'] },
    { n: 'Gürtel-Kniebeuge', m: 'quads', g: 'Belt-Squat-Maschine / Dip-Gürtel', a: 'gym', yt: 'belt squat form', t: 'Gewicht hängt an der Hüfte statt auf dem Rücken. Gut, wenn der Rücken müde ist.', x: ['Kniebeuge', 'Beinpresse', 'Goblet-Kniebeuge'] },
    { n: 'Box-Kniebeuge', m: 'quads', g: 'Langhantel + Box', a: 'gym', yt: 'box squat form', t: 'Kurz auf der Box absitzen, ohne zu entspannen, dann hochdrücken. Lehrt die richtige Tiefe.', x: ['Kniebeuge', 'Goblet-Kniebeuge', 'Pistol Squat auf die Box'] },
    { n: 'Zercher-Kniebeuge', m: 'quads', g: 'Langhantel', a: 'gym', yt: 'zercher squat form', t: 'Stange in der Armbeuge vor dem Bauch. Aufrecht bleiben, trifft auch Bauch und oberen Rücken.', x: ['Front-Kniebeuge', 'Goblet-Kniebeuge', 'Kniebeuge'] },
    { n: 'Goblet-Kniebeuge mit erhöhten Fersen', m: 'quads', g: 'Kurzhantel + Keil', a: 'gym', yt: 'heel elevated goblet squat', t: 'Fersen auf einer Scheibe oder Keil, Knie weit nach vorn. Trifft die Oberschenkel vorn mehr als die normale Version.', x: ['Goblet-Kniebeuge', 'Hackenschmidt-Kniebeuge', 'Sissy Squat'] },
    { n: 'Pistol Squat auf die Box', m: 'quads', g: 'Box / Bank', a: 'cali', s: true, yt: 'box pistol squat', t: 'Auf einem Bein auf die Box absitzen und wieder hoch. Box jede Woche etwas tiefer, bis zum freien Pistol.', x: ['Pistol Squat', 'Skater Squat', 'Bulgarische Split-Kniebeuge'] },
    { n: 'Split-Kniebeuge', m: 'quads', g: 'Boden / Kurzhantel', a: 'cali', s: true, yt: 'split squat form', t: 'Großer Schritt, beide Füße bleiben stehen. Hinteres Knie fast bis zum Boden senken.', x: ['Bulgarische Split-Kniebeuge', 'Ausfallschritte gehend', 'Ausfallschritte an der Multipresse'] },
    { n: 'Einbeinige Beinpresse', m: 'quads', g: 'Maschine', a: 'gym', s: true, yt: 'single leg press form', t: 'Fuß mittig auf der Platte, das Knie folgt der Fußspitze. Deckt Unterschiede zwischen den Beinen auf.', x: ['Beinpresse', 'Bulgarische Split-Kniebeuge', 'Step-ups'] },
    { n: 'Beinstrecker einbeinig', m: 'quads', g: 'Maschine', a: 'gym', s: true, yt: 'single leg extension', t: 'Oben 1 s fest halten, langsam runter. Schwächeres Bein zuerst.', x: ['Beinstrecker', 'Sissy Squat', 'Reverse Nordic'] },
    { n: 'Reverse Nordic', m: 'quads', g: 'Boden (Matte)', a: 'cali', yt: 'reverse nordic curl', t: 'Kniend, Körper gerade von den Knien bis zum Kopf. Langsam nach hinten lehnen, so weit es geht, und zurück.', x: ['Sissy Squat', 'Beinstrecker', 'Couch Stretch'] },
    { n: 'Wandsitzen', m: 'quads', g: 'Wand', a: 'cali', e: 'sec', yt: 'wall sit form', t: 'Rücken an der Wand, Oberschenkel waagrecht, Knie über den Fersen. Mit einer Hantel auf den Beinen schwerer.', x: ['Kniebeuge ohne Gewicht', 'Spanische Kniebeuge', 'Beinstrecker'] },
    { n: 'Spanische Kniebeuge', m: 'quads', g: 'Band / Gurt', a: 'cali', yt: 'spanish squat', t: 'Band hinter den Knien an einem festen Pfosten, nach hinten lehnen und tief gehen. Schienbeine bleiben senkrecht. Schont die Knie.', x: ['Wandsitzen', 'Beinstrecker', 'Goblet-Kniebeuge'] },

    /* ---------- Innenschenkel ---------- */
    { n: 'Kabel-Adduktion', m: 'adduktoren', g: 'Kabelzug + Fußschlaufe', a: 'gym', s: true, yt: 'cable hip adduction', t: 'Seitlich zum Kabel, inneres Bein zieht vor dem Standbein vorbei. Langsam zurück.', x: ['Adduktoren-Maschine', 'Copenhagen Plank', 'Adduktion liegend'] },
    { n: 'Adduktion liegend', m: 'adduktoren', g: 'Boden', a: 'cali', s: true, yt: 'side lying adduction exercise', t: 'Auf der Seite, oberes Bein vor dem Körper abgestellt. Unteres Bein gestreckt anheben.', x: ['Copenhagen Plank', 'Kabel-Adduktion', 'Adduktoren-Drücken mit Ball'] },
    { n: 'Copenhagen Plank mit Knie', m: 'adduktoren', g: 'Bank', a: 'cali', e: 'sec', s: true, yt: 'short lever copenhagen plank', t: 'Leichte Stufe: Knie statt Fuß auf der Bank. Hüfte hoch halten, Körper gerade.', x: ['Copenhagen Plank', 'Adduktion liegend', 'Adduktoren-Maschine'] },
    { n: 'Adduktoren-Drücken mit Ball', m: 'adduktoren', g: 'Ball / Kissen', a: 'cali', e: 'sec', yt: 'adductor squeeze ball', t: 'Rückenlage, Knie gebeugt, Ball zwischen den Knien. Fest zusammendrücken und halten.', x: ['Adduktoren-Maschine', 'Copenhagen Plank mit Knie', 'Adduktion liegend'] },

    /* ---------- Waden ---------- */
    { n: 'Wadenheben an der Multipresse', m: 'waden', g: 'Multipresse + Stufe', a: 'gym', yt: 'smith machine calf raise', t: 'Fußballen auf der Stufe, ganz runter in die Dehnung, ganz hoch auf die Zehen. Unten 1 s Pause.', x: ['Wadenheben stehend', 'Wadenheben an der Beinpresse', 'Einbeiniges Wadenheben'] },
    { n: 'Esel-Wadenheben', m: 'waden', g: 'Maschine', a: 'gym', yt: 'donkey calf raise', t: 'Vorgebeugt, Hüfte 90°. Dehnt die Wade stärker als im Stehen.', x: ['Wadenheben stehend', 'Wadenheben an der Beinpresse', 'Einbeiniges Wadenheben'] },
    { n: 'Wadenheben sitzend mit Kurzhantel', m: 'waden', g: 'Kurzhantel + Bank', a: 'gym', yt: 'seated dumbbell calf raise', t: 'Auf der Bank sitzen, Hanteln auf den Knien, Fußballen auf einer Scheibe. Trifft den tiefen Wadenmuskel.', x: ['Wadenheben sitzend', 'Einbeiniges Wadenheben', 'Esel-Wadenheben'] },
    { n: 'Wadenheben mit gebeugtem Knie', m: 'waden', g: 'Stufe', a: 'cali', s: true, yt: 'bent knee calf raise', t: 'Auf einer Stufe stehen, Knie leicht gebeugt lassen. Ohne Gerät der Ersatz fürs sitzende Wadenheben.', x: ['Wadenheben sitzend', 'Wadenheben sitzend mit Kurzhantel', 'Einbeiniges Wadenheben'] },

    /* ---------- Hüftbeuger ---------- */
    { n: 'Knieheben stehend mit Band', m: 'hueftbeuger', g: 'Miniband', a: 'cali', s: true, yt: 'standing banded hip flexor march', t: 'Band um die Füße, Knie über Hüfthöhe ziehen, oben kurz halten. Aufrecht bleiben.', x: ['Kabel-Knieheben', 'Liegendes Knieheben mit Band', 'Knieheben im Einbeinstand'] },

    /* ---------- Brust ---------- */
    { n: 'Langhantel-Schrägbankdrücken', m: 'brust', g: 'Langhantel + Schrägbank', a: 'gym', yt: 'incline barbell bench press', t: 'Bank auf 30°, Stange zur oberen Brust. Schulterblätter zusammen und unten lassen.', x: ['Kurzhantel-Schrägbankdrücken', 'Schräge Brustpresse-Maschine', 'Liegestütze Füße erhöht'] },
    { n: 'Negativ-Bankdrücken', m: 'brust', g: 'Langhantel + Negativbank', a: 'gym', yt: 'decline bench press form', t: 'Kopf tiefer als die Hüfte, Stange zur unteren Brust. Trifft den unteren Brustteil.', x: ['Dips', 'Langhantel-Bankdrücken', 'Kabel-Flys von oben'] },
    { n: 'Bankdrücken an der Multipresse', m: 'brust', g: 'Multipresse + Bank', a: 'gym', yt: 'smith machine bench press', t: 'Bank so stellen, dass die Stange auf Brustwarzenhöhe landet. Sicher bis kurz vors Versagen ohne Partner.', x: ['Langhantel-Bankdrücken', 'Brustpresse-Maschine', 'Kurzhantel-Bankdrücken'] },
    { n: 'Schräge Brustpresse-Maschine', m: 'brust', g: 'Maschine', a: 'gym', yt: 'incline chest press machine', t: 'Griffe auf Höhe der oberen Brust. Langsam zurück, bis die Brust gedehnt ist.', x: ['Kurzhantel-Schrägbankdrücken', 'Langhantel-Schrägbankdrücken', 'Kabel-Flys von unten'] },
    { n: 'Butterfly-Maschine', m: 'brust', g: 'Maschine', a: 'gym', yt: 'pec deck machine form', t: 'Ellbogen leicht gebeugt und auf Brusthöhe. Vorn 1 s zusammendrücken.', x: ['Kabel-Flys', 'Kurzhantel-Flys', 'Ring-Liegestütze'] },
    { n: 'Kabel-Flys von unten', m: 'brust', g: 'Kabelzug', a: 'gym', yt: 'low to high cable fly', t: 'Kabel unten, Hände schräg nach oben vor das Gesicht führen. Trifft die obere Brust.', x: ['Kurzhantel-Schrägbank-Flys', 'Schräge Brustpresse-Maschine', 'Kabel-Flys'] },
    { n: 'Kabel-Flys von oben', m: 'brust', g: 'Kabelzug', a: 'gym', yt: 'high to low cable fly', t: 'Kabel oben, Hände nach unten vor die Hüfte führen. Trifft die untere Brust.', x: ['Kabel-Flys', 'Dips', 'Negativ-Bankdrücken'] },
    { n: 'Kurzhantel-Schrägbank-Flys', m: 'brust', g: 'Kurzhantel + Schrägbank', a: 'gym', yt: 'incline dumbbell fly', t: 'Bank auf 30°, Arme leicht gebeugt weit öffnen. Nur so tief, wie die Schulter sich gut anfühlt.', x: ['Kabel-Flys von unten', 'Kurzhantel-Flys', 'Butterfly-Maschine'] },
    { n: 'Scheiben-Pressen', m: 'brust', g: 'Hantelscheibe', a: 'gym', yt: 'svend press', t: 'Scheibe zwischen den Handflächen fest zusammendrücken und vor der Brust nach vorn strecken. Leicht, aber gemein.', x: ['Kabel-Flys', 'Butterfly-Maschine', 'Diamant-Liegestütze'] },
    { n: 'Liegestütze Füße erhöht', m: 'brust', g: 'Bank / Stuhl', a: 'cali', yt: 'decline push up form', t: 'Füße auf der Bank, Hände am Boden. Trifft die obere Brust und die Schultern mehr.', x: ['Kurzhantel-Schrägbankdrücken', 'Liegestütze', 'Pike-Liegestütze'] },
    { n: 'Liegestütze an der Bank', m: 'brust', g: 'Bank / Tisch', a: 'cali', yt: 'incline push up form', t: 'Hände auf der Bank, Körper gerade. Leichtere Stufe zum Lernen oder für viele Wiederholungen am Ende.', x: ['Liegestütze', 'Brustpresse-Maschine', 'Kabel-Brustpresse vorgelehnt'] },
    { n: 'Archer-Liegestütze', m: 'brust', g: 'Boden', a: 'cali', s: true, yt: 'archer push up', t: 'Hände sehr breit, zu einer Hand runter, der andere Arm bleibt gestreckt. Weg zur einarmigen Liegestütze.', x: ['Einarmige Liegestütze', 'Ring-Liegestütze', 'Kurzhantel-Bankdrücken'] },
    { n: 'Einarmige Liegestütze', m: 'brust', g: 'Boden', a: 'cali', s: true, yt: 'one arm push up tutorial', t: 'Füße weit auseinander, freie Hand auf den Rücken. Erst erhöht an der Bank üben.', x: ['Archer-Liegestütze', 'Kurzhantel-Bankdrücken', 'Ring-Liegestütze'] },
    { n: 'Klatsch-Liegestütze', m: 'brust', g: 'Boden', a: 'cali', yt: 'clap push up form', t: 'Explosiv hochdrücken, kurz klatschen, weich landen. Wenige, saubere Wiederholungen.', x: ['Medizinball-Stoß aus der Hocke', 'Liegestütze', 'Kurzhantel-Bankdrücken'] },

    /* ---------- Schultern ---------- */
    { n: 'Seitheben-Maschine', m: 'schultern', g: 'Maschine', a: 'gym', yt: 'machine lateral raise how to', t: 'Ellbogen führen, bis Schulterhöhe. Konstante Spannung, kein Schwung.', x: ['Kurzhantel-Seitheben', 'Kabel-Seitheben', 'Seitheben mit Band'] },
    { n: 'Seitheben mit Band', m: 'schultern', g: 'Band', a: 'cali', yt: 'resistance band lateral raise', t: 'Auf das Band stehen, Arme leicht gebeugt seitlich bis Schulterhöhe. Oben wird es am schwersten.', x: ['Kurzhantel-Seitheben', 'Kabel-Seitheben', 'Y-Heben liegend'] },
    { n: 'Vorgebeugtes Seitheben', m: 'schultern', g: 'Kurzhantel', a: 'gym', yt: 'bent over reverse fly dumbbell', t: 'Oberkörper fast waagrecht, Arme leicht gebeugt zur Seite. Trifft die hintere Schulter.', x: ['Reverse Flys an der Maschine', 'Face Pulls', 'Band Pull-Aparts'] },
    { n: 'Kabel-Reverse-Flys', m: 'schultern', g: 'Kabelzug', a: 'gym', yt: 'cable rear delt fly', t: 'Kabel über Kreuz greifen, Arme auf Schulterhöhe nach hinten öffnen. Hintere Schulter.', x: ['Reverse Flys an der Maschine', 'Vorgebeugtes Seitheben', 'Band Pull-Aparts'] },
    { n: 'Aufrechtes Rudern', m: 'schultern', g: 'Kabelzug / SZ-Stange', a: 'gym', yt: 'upright row form', t: 'Griff etwas breiter als schulterbreit, Ellbogen führen nur bis Schulterhöhe. Trifft Schultern und Trapez.', x: ['Kurzhantel-Seitheben', 'Kabel-Seitheben', 'Langhantel-Shrugs'] },
    { n: 'Push Press', m: 'schultern', g: 'Langhantel', a: 'gym', yt: 'push press form', t: 'Kurz in die Knie, dann mit Beinschwung über Kopf drücken. Mehr Gewicht als beim strengen Drücken möglich.', x: ['Langhantel-Überkopfdrücken', 'Kurzhantel-Schulterdrücken', 'Thruster'] },
    { n: 'Außenrotation am Kabel', m: 'schultern', g: 'Kabelzug', a: 'gym', s: true, yt: 'cable external rotation', t: 'Ellbogen am Körper, 90° gebeugt, Unterarm nach außen drehen. Leichtes Gewicht, schützt die Schulter.', x: ['Außenrotation mit Band', 'Face Pulls', 'Band Pull-Aparts'] },

    /* ---------- Rücken ---------- */
    { n: 'Einarmiges Kabelrudern', m: 'ruecken', g: 'Kabelzug', a: 'gym', s: true, yt: 'single arm cable row', t: 'Ellbogen nah am Körper zur Hüfte ziehen. Vorn den Lat lang ziehen lassen.', x: ['Kabelrudern', 'Kurzhantelrudern', 'Ring-Rudern'] },
    { n: 'Rudern an der Maschine', m: 'ruecken', g: 'Maschine', a: 'gym', yt: 'seated row machine form', t: 'Brust am Polster, Schulterblätter zuerst zusammenziehen. Langsam zurück.', x: ['Brustgestütztes Rudern', 'Kabelrudern', 'Kurzhantelrudern'] },
    { n: 'Pendlay-Rudern', m: 'ruecken', g: 'Langhantel', a: 'gym', yt: 'pendlay row form', t: 'Oberkörper waagrecht, jede Wiederholung startet am Boden. Explosiv zur unteren Brust ziehen.', x: ['Langhantelrudern', 'T-Bar-Rudern', 'Seal-Rudern'] },
    { n: 'Seal-Rudern', m: 'ruecken', g: 'Langhantel / Kurzhantel + hohe Bank', a: 'gym', yt: 'seal row form', t: 'Auf dem Bauch auf einer hohen Bank, Hantel von unten zur Bank ziehen. Kein Schwung möglich.', x: ['Brustgestütztes Rudern', 'Pendlay-Rudern', 'Kurzhantelrudern'] },
    { n: 'Meadows-Rudern', m: 'ruecken', g: 'Landmine', a: 'gym', s: true, yt: 'meadows row', t: 'Seitlich zur Stange, Ende der Stange im Obergriff. Ellbogen hoch und nach hinten.', x: ['Kurzhantelrudern', 'T-Bar-Rudern', 'Einarmiges Kabelrudern'] },
    { n: 'Latzug mit engem Griff', m: 'ruecken', g: 'Kabelzug + V-Griff', a: 'gym', yt: 'close grip lat pulldown', t: 'V-Griff zur oberen Brust ziehen, leicht nach hinten lehnen. Längerer Weg für den Lat.', x: ['Latzug', 'Klimmzüge Untergriff', 'Latzug Untergriff'] },
    { n: 'Klimmzüge mit Zusatzgewicht', m: 'ruecken', g: 'Stange + Dip-Gürtel', a: 'gym', yt: 'weighted pull up form', t: 'Ab 10 sauberen Klimmzügen: Gewicht am Gürtel und wieder bei 5–8 anfangen.', x: ['Klimmzüge', 'Archer-Klimmzüge', 'Latzug'] },
    { n: 'Negative Klimmzüge', m: 'ruecken', g: 'Stange', a: 'cali', yt: 'negative pull ups', t: 'Mit Sprung oben ankommen, dann 4–5 s langsam ablassen. Bester Weg zum ersten Klimmzug.', x: ['Klimmzüge mit Band', 'Unterstützte Klimmzüge', 'Australische Klimmzüge'] },
    { n: 'Rudern mit Band', m: 'ruecken', g: 'Band', a: 'cali', yt: 'resistance band row', t: 'Band an einem Pfosten oder um die Füße, Ellbogen nach hinten zur Hüfte ziehen.', x: ['Kabelrudern', 'Ring-Rudern', 'Türrahmen-Rudern mit Handtuch'] },
    { n: 'Latzug mit Band', m: 'ruecken', g: 'Band', a: 'cali', yt: 'resistance band lat pulldown', t: 'Band oben befestigen, kniend zur Brust ziehen. Ersatz, wenn keine Stange da ist.', x: ['Latzug', 'Klimmzüge mit Band', 'Straight-Arm-Latzug'] },
    { n: 'Tischrudern', m: 'ruecken', g: 'stabiler Tisch', a: 'cali', yt: 'table row bodyweight', t: 'Unter einen stabilen Tisch legen, an der Kante greifen, Brust zur Tischkante ziehen. Erst testen, ob der Tisch hält.', x: ['Australische Klimmzüge', 'Ring-Rudern', 'Türrahmen-Rudern mit Handtuch'] },
    { n: 'Türrahmen-Rudern mit Handtuch', m: 'ruecken', g: 'Tür + Handtuch', a: 'cali', yt: 'door towel row', t: 'Handtuch um beide Türklinken, Tür offen, nach hinten lehnen und heranziehen. Je steiler, desto leichter.', x: ['Rudern mit Band', 'Tischrudern', 'Ring-Rudern'] },

    /* ---------- Nacken & Trapez ---------- */
    { n: 'Langhantel-Shrugs', m: 'nacken', g: 'Langhantel', a: 'gym', yt: 'barbell shrug form', t: 'Schultern gerade hoch zu den Ohren, oben 1 s halten. Nicht kreisen.', x: ['Kurzhantel-Shrugs', 'Farmer’s Walk', 'Aufrechtes Rudern'] },
    { n: 'Kurzhantel-Shrugs', m: 'nacken', g: 'Kurzhantel', a: 'gym', yt: 'dumbbell shrug form', t: 'Hanteln seitlich, Schultern gerade hoch und langsam runter. Unten ganz lang werden lassen.', x: ['Langhantel-Shrugs', 'Farmer’s Walk', 'Scap-Pull-ups'] },
    { n: 'Nackenheben mit Scheibe', m: 'nacken', g: 'Hantelscheibe + Bank', a: 'gym', yt: 'neck extension plate', t: 'Bauch auf der Bank, Kopf hängt über, Scheibe mit Handtuch am Hinterkopf. Sehr leicht und langsam anfangen.', x: ['Nacken-Isometrie mit der Hand', 'Nackenbeugen mit Scheibe', 'Langhantel-Shrugs'] },
    { n: 'Nackenbeugen mit Scheibe', m: 'nacken', g: 'Hantelscheibe + Bank', a: 'gym', yt: 'neck flexion plate', t: 'Rücken auf der Bank, Kopf hängt über, Scheibe mit Handtuch auf der Stirn. Kinn zur Brust, langsam zurück.', x: ['Nacken-Isometrie mit der Hand', 'Nackenheben mit Scheibe', 'Kurzhantel-Shrugs'] },
    { n: 'Nacken-Isometrie mit der Hand', m: 'nacken', g: 'nichts', a: 'cali', e: 'sec', yt: 'neck isometric exercise hand', t: 'Hand an Stirn, Hinterkopf oder Seite, Kopf dagegen drücken, ohne sich zu bewegen. Je Richtung 10–20 s.', x: ['Nackenheben mit Scheibe', 'Nackenbeugen mit Scheibe', 'Kurzhantel-Shrugs'] },

    /* ---------- Bizeps ---------- */
    { n: 'Langhantel-Curls', m: 'bizeps', g: 'Langhantel', a: 'gym', yt: 'barbell curl form', t: 'Ellbogen bleiben an der Seite, kein Schwung aus dem Rücken. Langsam ablassen.', x: ['SZ-Curls', 'Kurzhantel-Curls', 'Kabel-Curls'] },
    { n: 'Scott-Curls', m: 'bizeps', g: 'SZ-Stange + Scottbank', a: 'gym', yt: 'preacher curl form', t: 'Oberarme flach aufs Polster, unten fast ganz strecken. Kein Abfedern.', x: ['Spider-Curls', 'Bizepscurl-Maschine', 'Konzentrations-Curls'] },
    { n: 'Konzentrations-Curls', m: 'bizeps', g: 'Kurzhantel', a: 'gym', s: true, yt: 'concentration curl form', t: 'Sitzend, Ellbogen innen am Oberschenkel. Oben fest zusammendrücken.', x: ['Scott-Curls', 'Kurzhantel-Curls', 'Kabel-Curls'] },
    { n: 'Spider-Curls', m: 'bizeps', g: 'Kurzhantel + Schrägbank', a: 'gym', yt: 'spider curl form', t: 'Bauch auf der Schrägbank, Arme hängen senkrecht. Oben ist der Muskel am kürzesten – dort halten.', x: ['Scott-Curls', 'Konzentrations-Curls', 'Schrägbank-Curls'] },
    { n: 'Bizepscurl-Maschine', m: 'bizeps', g: 'Maschine', a: 'gym', yt: 'bicep curl machine', t: 'Ellbogen auf der Drehachse der Maschine. Gut für einen letzten Satz bis zum Versagen.', x: ['Scott-Curls', 'Kabel-Curls', 'SZ-Curls'] },
    { n: 'Kabel-Curls hinter dem Körper', m: 'bizeps', g: 'Kabelzug', a: 'gym', s: true, yt: 'bayesian cable curl', t: 'Rücken zum Kabel, Arm hinter dem Körper anfangen. Dehnt den Bizeps unten stark.', x: ['Schrägbank-Curls', 'Kabel-Curls', 'Kurzhantel-Curls'] },
    { n: 'Bizeps-Curls mit Band', m: 'bizeps', g: 'Band', a: 'cali', yt: 'resistance band bicep curl', t: 'Auf das Band stehen, Ellbogen fest an der Seite. Oben 1 s halten.', x: ['Kurzhantel-Curls', 'Ring-Bizepscurls', 'Klimmzüge Untergriff'] },

    /* ---------- Trizeps ---------- */
    { n: 'Trizeps-Kickbacks', m: 'trizeps', g: 'Kurzhantel', a: 'gym', s: true, yt: 'dumbbell tricep kickback form', t: 'Oberarm waagrecht und still, nur den Unterarm nach hinten strecken. Leicht, aber sauber.', x: ['Trizepsdrücken am Kabel', 'Einarmiges Trizepsdrücken am Kabel', 'Bank-Dips'] },
    { n: 'Kurzhantel-Trizepsstrecken über Kopf', m: 'trizeps', g: 'Kurzhantel', a: 'gym', yt: 'overhead dumbbell tricep extension', t: 'Eine Hantel mit beiden Händen hinter den Kopf senken. Ellbogen zeigen nach vorn-oben. Der lange Trizepskopf wird gedehnt.', x: ['Überkopf-Trizepsstrecken am Kabel', 'SZ-Stirndrücken', 'Trizepsstrecken mit Band'] },
    { n: 'Einarmiges Trizepsdrücken am Kabel', m: 'trizeps', g: 'Kabelzug', a: 'gym', s: true, yt: 'single arm tricep pushdown', t: 'Ellbogen an der Seite, unten ganz strecken. Jeder Arm muss allein arbeiten.', x: ['Trizepsdrücken am Kabel', 'Trizeps-Kickbacks', 'Dip-Maschine'] },
    { n: 'JM-Press', m: 'trizeps', g: 'Langhantel / Multipresse + Bank', a: 'gym', yt: 'jm press form', t: 'Mischung aus engem Bankdrücken und Stirndrücken: Stange zum Kinn, Ellbogen nach vorn. Schwer möglich.', x: ['Enges Bankdrücken', 'SZ-Stirndrücken', 'Dips'] },
    { n: 'Trizepsstrecken an der Maschine', m: 'trizeps', g: 'Maschine', a: 'gym', yt: 'tricep extension machine', t: 'Ellbogen auf dem Polster, ganz strecken, langsam zurück.', x: ['Dip-Maschine', 'Trizepsdrücken am Kabel', 'SZ-Stirndrücken'] },
    { n: 'Trizepsstrecken mit Band', m: 'trizeps', g: 'Band', a: 'cali', yt: 'resistance band tricep extension', t: 'Band oben befestigen, wie am Kabel nach unten drücken. Oder über Kopf mit dem Band unter dem Fuß.', x: ['Trizepsdrücken am Kabel', 'Bank-Dips', 'Diamant-Liegestütze'] },
    { n: 'Sphinx-Liegestütze', m: 'trizeps', g: 'Boden', a: 'cali', yt: 'sphinx push up tricep', t: 'Aus dem Unterarmstütz nur durch Strecken der Ellbogen hochdrücken. Ohne Geräte einer der härtesten Trizeps-Reize.', x: ['Ring-Trizepsstrecken', 'Diamant-Liegestütze', 'SZ-Stirndrücken'] },

    /* ---------- Unterarme & Griff ---------- */
    { n: 'Reverse Curls', m: 'unterarme', g: 'SZ-Stange / Kurzhantel', a: 'gym', yt: 'reverse curl form', t: 'Obergriff, Ellbogen an der Seite. Trifft den Oberarmspeichenmuskel und die Unterarm-Oberseite.', x: ['Hammer-Curls', 'Reverse Handgelenk-Curls', 'Handgelenk-Roller'] },
    { n: 'Reverse Handgelenk-Curls', m: 'unterarme', g: 'Kurzhantel', a: 'gym', yt: 'reverse wrist curl', t: 'Unterarme auf dem Oberschenkel, Handrücken nach oben, nur das Handgelenk bewegen.', x: ['Handgelenk-Curls', 'Reverse Curls', 'Handgelenk-Roller'] },
    { n: 'Handgelenk-Roller', m: 'unterarme', g: 'Roller mit Seil + Scheibe', a: 'gym', yt: 'wrist roller exercise', t: 'Arme gestreckt nach vorn, Seil mit kleinen Drehungen aufrollen und langsam wieder abrollen.', x: ['Handgelenk-Curls', 'Reverse Handgelenk-Curls', 'Farmer’s Walk'] },
    { n: 'Scheiben-Kneifgriff', m: 'unterarme', g: 'Hantelscheiben', a: 'gym', e: 'sec', yt: 'plate pinch grip', t: 'Zwei Scheiben mit glatter Seite nach außen zwischen Daumen und Fingern halten. Trainiert die Fingerkraft.', x: ['Farmer’s Walk', 'Hängen am Handtuch', 'Handtrainer'] },
    { n: 'Hängen am Handtuch', m: 'unterarme', g: 'Stange + Handtuch', a: 'cali', e: 'sec', yt: 'towel hang grip', t: 'Zwei Handtücher über die Stange, an ihnen hängen. Viel härter für den Griff als die Stange.', x: ['Passives Hängen', 'Scheiben-Kneifgriff', 'Farmer’s Walk'] },
    { n: 'Handtrainer', m: 'unterarme', g: 'Handtrainer / Tennisball', a: 'cali', s: true, yt: 'hand grip strengthener exercise', t: 'Ganz zudrücken, kurz halten, langsam öffnen. Geht nebenbei, auch am Schreibtisch.', x: ['Scheiben-Kneifgriff', 'Farmer’s Walk', 'Hängen am Handtuch'] },

    /* ---------- Bauch & Core ---------- */
    { n: 'Crunches', m: 'bauch', g: 'Boden', a: 'cali', yt: 'crunch proper form', t: 'Nur die Schultern abheben, Lendenwirbel bleiben am Boden. Oben ausatmen.', x: ['Kabel-Crunch', 'Crunch-Maschine', 'Reverse Crunch'] },
    { n: 'Fahrrad-Crunches', m: 'bauch', g: 'Boden', a: 'cali', yt: 'bicycle crunch form', t: 'Ellbogen zum gegenüberliegenden Knie, das andere Bein gestreckt. Langsam, nicht strampeln.', x: ['Russian Twists', 'Kabel-Holzhacker', 'Crunches'] },
    { n: 'Russian Twists', m: 'bauch', g: 'Boden / Scheibe', a: 'cali', yt: 'russian twist form', t: 'Oberkörper zurückgelehnt, aus dem Rumpf nach links und rechts drehen, nicht nur die Arme.', x: ['Kabel-Holzhacker', 'Landmine-Rotation', 'Fahrrad-Crunches'] },
    { n: 'Beinheben liegend', m: 'bauch', g: 'Boden', a: 'cali', yt: 'lying leg raise form', t: 'Lendenwirbel in den Boden drücken, Beine gestreckt heben und langsam senken, ohne abzulegen.', x: ['Hängendes Beinheben', 'Reverse Crunch', 'Beinheben am Dip-Stuhl'] },
    { n: 'Mountain Climbers', m: 'bauch', g: 'Boden', a: 'cali', e: 'sec', yt: 'mountain climbers form', t: 'Liegestützposition, Knie abwechselnd schnell zur Brust. Hüfte bleibt unten.', x: ['Unterarmstütz', 'Schulterantippen im Stütz', 'Burpees'] },
    { n: 'Seitliches Knieheben hängend', m: 'bauch', g: 'Stange', a: 'cali', yt: 'hanging oblique knee raise', t: 'Im Hang die Knie schräg zur Schulter ziehen, abwechselnd links und rechts. Trifft die seitlichen Bauchmuskeln.', x: ['Scheibenwischer hängend', 'Kabel-Holzhacker', 'Seitstütz mit Hüftheben'] },
    { n: 'Dragon Flag', m: 'bauch', g: 'Bank', a: 'cali', yt: 'dragon flag tutorial', t: 'Schultern auf der Bank, Körper gerade wie ein Brett heben und langsam senken. Erst das Negativ können.', x: ['Dragon Flag Negativ', 'Ab Wheel', 'Hollow Body Hold'] },
    { n: 'Langhantel-Rollout', m: 'bauch', g: 'Langhantel + Scheiben', a: 'gym', yt: 'barbell rollout', t: 'Wie das Ab Wheel, aber mit der Langhantel. Kniend anfangen, Rücken bleibt rund-fest.', x: ['Ab Wheel', 'Body Saw', 'Stir the Pot'] },
    { n: 'Stir the Pot', m: 'bauch', g: 'Gymnastikball', a: 'cali', yt: 'stir the pot exercise', t: 'Unterarme auf dem Ball, Körper gerade. Mit den Ellbogen kleine Kreise rühren.', x: ['Unterarmstütz', 'Body Saw', 'Ab Wheel'] },
    { n: 'Pallof-Press mit Band', m: 'bauch', g: 'Band', a: 'cali', yt: 'band pallof press', t: 'Band seitlich befestigt, Hände vor der Brust nach vorn strecken, ohne mitzudrehen. Halten, zurück.', x: ['Pallof-Press', 'Seitstütz', 'Einseitiges Tragen'] },
    { n: 'Seitbeugen mit Kurzhantel', m: 'bauch', g: 'Kurzhantel', a: 'gym', s: true, yt: 'dumbbell side bend', t: 'Hantel in einer Hand, zur Seite runter und mit den seitlichen Bauchmuskeln zurück. Andere Hand frei.', x: ['Seitstütz mit Hüftheben', 'Einseitiges Tragen', 'Kabel-Holzhacker'] },
    { n: 'Bärengang', m: 'bauch', g: 'Boden', a: 'cali', e: 'sec', yt: 'bear crawl form', t: 'Auf Händen und Füßen, Knie knapp über dem Boden, kleine Schritte vor und zurück. Rücken flach wie ein Tisch.', x: ['Schulterantippen im Stütz', 'Mountain Climbers', 'Unterarmstütz'] },

    /* ---------- Unterer Rücken ---------- */
    { n: 'Rückenstrecker-Maschine', m: 'unterer', g: 'Maschine', a: 'gym', yt: 'back extension machine', t: 'Langsam nach hinten strecken, nicht überstrecken. Leichtes Gewicht, viele Wiederholungen.', x: ['Rückenstrecker', 'Superman-Heben', 'Good Mornings'] },
    { n: 'Superman-Heben', m: 'unterer', g: 'Boden', a: 'cali', yt: 'superman exercise form', t: 'Bauchlage, Arme und Beine gleichzeitig kurz anheben, 2 s halten, ablegen. Ohne Gerät der Rückenstrecker.', x: ['Superman halten', 'Rückenstrecker', 'Bird Dog'] },

    /* ---------- Explosiv & Ganzkörper ---------- */
    { n: 'Burpees', m: 'explosiv', g: 'Boden', a: 'cali', yt: 'burpee proper form', t: 'Hocke, Füße nach hinten, Liegestütz, Füße zurück, hochspringen. Gleichmäßiges Tempo statt hektisch.', x: ['Thruster', 'Mountain Climbers', 'Hocksprünge'] },
    { n: 'Thruster', m: 'explosiv', g: 'Langhantel / Kurzhanteln', a: 'gym', yt: 'thruster exercise form', t: 'Front-Kniebeuge, aus dem Hochkommen direkt über Kopf drücken. Ein Fluss, kein Absetzen.', x: ['Push Press', 'Wall Balls', 'Burpees'] },
    { n: 'Wall Balls', m: 'explosiv', g: 'Medizinball + Wand', a: 'gym', yt: 'wall ball shot form', t: 'Kniebeuge mit Ball vor der Brust, aus dem Hochkommen gegen ein Ziel an der Wand werfen, fangen, weiter.', x: ['Thruster', 'Medizinball-Wurf über Kopf', 'Goblet-Kniebeuge'] },
    { n: 'Türkisches Aufstehen', m: 'explosiv', g: 'Kettlebell / Kurzhantel', a: 'gym', s: true, yt: 'turkish get up tutorial', t: 'Aus der Rückenlage mit gestrecktem Arm aufstehen und zurück, Blick zur Hantel. Langsam, Schritt für Schritt.', x: ['Einseitiges Tragen', 'Kurzhantel-Reißen einarmig', 'Bärengang'] },
    { n: 'Battle Ropes', m: 'explosiv', g: 'Seile', a: 'gym', e: 'sec', yt: 'battle ropes basics', t: 'Leicht in den Knien, Seile abwechselnd schnell auf und ab schlagen. 20–30 s Vollgas, Pause, wieder.', x: ['Medizinball-Slams', 'Burpees', 'Rudergerät'] },
    { n: 'Rudergerät', m: 'explosiv', g: 'Rudergerät', a: 'gym', e: 'sec', yt: 'how to use a rowing machine', t: 'Beine – Rücken – Arme, zurück Arme – Rücken – Beine. Die Kraft kommt zu 60 % aus den Beinen.', x: ['Schlittenziehen', 'Battle Ropes', 'Burpees'] },
    { n: 'Schlittenziehen', m: 'explosiv', g: 'Schlitten + Gurt / Seil', a: 'gym', e: 'sec', yt: 'sled pull drag', t: 'Rückwärts gehend ziehen trifft die Oberschenkel vorn, Hand-über-Hand am Seil den Rücken.', x: ['Schlittenschieben', 'Rudergerät', 'Bergsprints'] },
    { n: 'Bergsprints', m: 'explosiv', g: 'Hügel / Rampe', a: 'cali', yt: 'hill sprint technique', t: '10–15 s bergauf mit vollem Einsatz, gehend zurück als Pause. Schont die Beinbeuger mehr als flache Sprints.', x: ['Schlittenschieben', 'Sprungläufe', 'Box Jumps'] },
    { n: 'Kettlebell-Umsetzen', m: 'explosiv', g: 'Kettlebell', a: 'gym', s: true, yt: 'kettlebell clean form', t: 'Aus dem Swing die Kugel eng am Körper in die Ablage vor der Schulter ziehen. Weich auffangen, nicht auf den Unterarm knallen lassen.', x: ['Kettlebell-Swing', 'Umsetzen aus dem Hang', 'Kurzhantel-Reißen einarmig'] },

    /* ---------- Beweglichkeit ---------- */
    { n: 'Katze-Kuh', m: 'beweglich', g: 'Boden', a: 'cali', yt: 'cat cow stretch', t: 'Vierfüßlerstand, Rücken langsam rund machen, dann ins Hohlkreuz. Mit dem Atem.', x: ['Brustwirbel-Rotation', 'Jefferson Curl', 'Bird Dog'] },
    { n: 'Brustwirbel-Rotation', m: 'beweglich', g: 'Boden', a: 'cali', s: true, yt: 'thoracic rotation stretch', t: 'Seitlich liegen, Knie gebeugt, oberen Arm weit nach hinten aufdrehen. Blick folgt der Hand.', x: ['Katze-Kuh', 'Schulter-Dislocates mit Band', '90/90-Wechsel'] },
    { n: 'Taubenhaltung', m: 'beweglich', g: 'Boden', a: 'cali', e: 'sec', s: true, yt: 'pigeon pose stretch', t: 'Vorderes Bein quer vor dem Körper, hinteres lang nach hinten. Dehnt Po und Hüfte.', x: ['90/90-Wechsel', 'Couch Stretch', 'Tiefe Hocke halten'] },
    { n: 'Wadendehnung an der Wand', m: 'beweglich', g: 'Wand', a: 'cali', e: 'sec', s: true, yt: 'calf stretch wall', t: 'Hinteres Bein gestreckt, Ferse am Boden. Dann Knie beugen für den tiefen Wadenmuskel.', x: ['Sprunggelenk-Mobilisation', 'Tiefe Hocke halten', 'Pike-Dehnung'] },
    { n: 'Sprunggelenk-Mobilisation', m: 'beweglich', g: 'Wand', a: 'cali', s: true, yt: 'knee to wall ankle mobility', t: 'Zehen 10 cm vor der Wand, Knie zur Wand schieben, Ferse bleibt unten. Hilft bei tiefer Kniebeuge.', x: ['Wadendehnung an der Wand', 'Tiefe Hocke halten', 'Cossack Squat'] },
    { n: 'Weltbeste Dehnung', m: 'beweglich', g: 'Boden', a: 'cali', s: true, yt: 'worlds greatest stretch', t: 'Großer Ausfallschritt, Ellbogen zum Fußknöchel, dann den Arm zur Decke aufdrehen. Dehnt Hüfte, Beinbeuger und Brustwirbel.', x: ['Couch Stretch', 'Brustwirbel-Rotation', 'Taubenhaltung'] },
  ];

  /* ---------- Katalog zusammensetzen ---------- */
  const muskelVon = {};
  for(const [m, namen] of Object.entries(ZU)) for(const n of namen) muskelVon[n] = m;
  const liste = [], nachName = {};
  const plaene = [...(window.WORKOUTS || []), ...(window.VARIANTEN || []), ...(window.EXTRAS || [])];
  for(const w of plaene) for(const s of w.slots) for(const o of s.optionen){
    const alt = s.optionen.filter(x => x.name !== o.name).map(x => x.name);
    const e = nachName[o.name];
    if(e){ for(const a of alt) if(!e.ersatz.includes(a)) e.ersatz.push(a); continue; }
    const m = muskelVon[o.name] || ({ push: 'brust', pull: 'ruecken', beine: 'quads', core: 'bauch' })[s.gruppe] || 'beweglich';
    liste.push(nachName[o.name] = { name: o.name, m, geraet: o.geraet, art: o.art, einheit: o.einheit, bw: !!o.bw, seite: !!o.seite, tipp: o.tipp, plan: `${w.id} · ${s.titel}`, ersatz: alt });
  }
  for(const x of NEU){
    if(nachName[x.n]){ console.warn('Katalog: doppelt', x.n); continue; }
    const einheit = x.e || 'reps', bw = x.a === 'cali';
    const ziel = einheit === 'sec' ? { s: 3, von: 20, bis: 45 } : bw ? { s: 3, von: 10, bis: 20 } : { s: 3, von: 8, bis: 12 };
    liste.push(nachName[x.n] = { name: x.n, m: x.m, geraet: x.g, art: x.a, einheit, bw, seite: !!x.s, tipp: x.t, yt: x.yt, ersatz: x.x || [], neu: true, ...ziel });
  }
  liste.sort((a, b) => a.name.localeCompare(b.name, 'de'));
  window.MUSKELN = MUSKELN;
  window.KATALOG = liste;
  window.KATALOG_NEU = NEU;
})();
