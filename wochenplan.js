/* Wochenplan „Abwechslung“ und die Schnelligkeits-Einheiten.
   Mittwoch: ein Skill-Tag, der jede Woche zwischen Planche und Front Lever wechselt.
   Freitag: Oberkörper im Gym nach Muskelgruppen. Samstag/Sonntag: Beine und Tempo.
   Plätze mit rot: true nehmen jede Woche die nächste Übung aus ihrer Liste.
   Muss nach katalog.js geladen werden. */
(() => {
  /* Woche 0 beginnt am Montag, 28.12.2026 (Planche). Danach immer abwechselnd. */
  const START = new Date(2026, 11, 28);
  window.wocheNr = (d = new Date()) => {
    const mo = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));
    return Math.round((mo - START) / (7 * 864e5));
  };

  /* Übung mit ihrem Ziel: zuerst aus dem Plan, sonst aus dem Katalog */
  const plan = {};
  for(const w of [...window.WORKOUTS, ...window.EXTRAS, ...window.VARIANTEN]) for(const s of w.slots) for(const o of s.optionen) plan[o.name] ||= o;
  const u = name => {
    if(plan[name]) return plan[name];
    const k = window.KATALOG.find(x => x.name === name);
    if(!k){ console.warn('Übung fehlt: ' + name); return null; }
    return plan[name] = { name, art: k.art, geraet: k.geraet, einheit: k.einheit, bw: k.bw, seite: k.seite,
      s: k.s, von: k.von, bis: k.bis, yt: k.yt || name, tipp: k.tipp || '', ...(k.bw ? {} : { plus: 2.5 }) };
  };
  const slots = (liste) => liste.map(([id, titel, gruppe, pause, namen, extra]) => {
    const optionen = namen.map(u).filter(Boolean);
    return { id, titel, gruppe, pause, std: optionen[0].name, optionen, rot: true, ...(extra || {}) };
  });
  /* Halte- und Drückplätze folgen deiner Stufe aus dem Hauptplan */
  const wie = (id, ziel, titel, gruppe) => {
    const z = window.WORKOUTS.flatMap(w => w.slots).find(s => s.id === ziel);
    return { id, titel: titel || z.titel, gruppe: gruppe || z.gruppe, pause: z.pause, wie: ziel, std: z.std, optionen: z.optionen.slice() };
  };

  const skill = { id: 'XS', basis: 'A', vname: 'Abwechslung', dauer: '~65 min' };
  const planche = () => ({
    name: 'Skill-Tag · Planche', kurz: 'Planche',
    wozu: 'Diese Woche Planche, nächste Woche Front Lever. Die Stufe beim Halten und Drücken kommt aus deinem Planche-Plan, der Rest wechselt.',
    hinweis: 'Zwischen zwei Leichtathletik-Tagen: nur Oberkörper, Beine bleiben frisch.',
    aufwaermen: '5 min Handgelenke, 2 × 10 Scap-Push-ups, 2 lockere Planche Leans.',
    slots: [
      wie('XP1', 'A1'),
      wie('XP2', 'A2'),
      ...slots([
        ['XP3', 'Planche-Hilfe', 'push', '2 min', ['Pike-Liegestütze', 'Liegestütze plus', 'Ring-Liegestütze', 'Handstand an der Wand', 'Wall Walk']],
        ['XP4', 'Vordere Schulter', 'push', '90 s', ['Kabel-Frontheben', 'Landmine-Press', 'Kurzhantel-Frontheben', 'Kabel-Serratus-Stoßen', 'Z-Press']],
        ['XP5', 'Drücken mit Gewicht', 'push', '2 min', ['Dips', 'Kurzhantel-Schrägbankdrücken', 'Ring-Dips', 'Enges Bankdrücken']],
        ['XP6', 'Ausgleich Rücken', 'pull', '90 s', ['Face Pulls', 'Ring-Rudern', 'Reverse Flys an der Maschine', 'Brustgestütztes Rudern']],
        ['XP7', 'Kompression', 'core', '60 s', ['Hollow Body Hold', 'L-Sit', 'Pike-Kompression', 'Hollow Body Rocks']],
      ]),
    ],
  });
  const lever = () => ({
    name: 'Skill-Tag · Front Lever', kurz: 'Lever',
    wozu: 'Diese Woche Front Lever, nächste Woche Planche. Die Stufe beim Halten und bei der Kraft kommt aus deinem Front-Lever-Plan, der Rest wechselt.',
    hinweis: 'Zwischen zwei Leichtathletik-Tagen: nur Oberkörper, Beine bleiben frisch.',
    aufwaermen: '2 × 10 Scap-Pull-ups, 30 s passives Hängen, Schultern kreisen.',
    slots: [
      wie('XF1', 'B1'),
      wie('XF2', 'B2'),
      ...slots([
        ['XF3', 'Klimmzug-Art', 'pull', '2–3 min', ['Klimmzüge', 'L-Sit-Klimmzüge', 'Explosive Klimmzüge', 'Schreibmaschinen-Klimmzüge', 'Klimmzüge Untergriff']],
        ['XF4', 'Lat mit gestrecktem Arm', 'pull', '90 s', ['Straight-Arm-Latzug', 'Skin the Cat', 'Kurzhantel-Pullover', 'Kabel-Pullover kniend']],
        ['XF5', 'Ausgleich Drücken', 'push', '2 min', ['Dips', 'Kurzhantel-Schulterdrücken', 'Ring-Liegestütze', 'Pike-Liegestütze']],
        ['XF6', 'Bizeps', 'pull', '60 s', ['Ring-Bizepscurls', 'Hammer-Curls', 'Zottman-Curls', 'SZ-Curls']],
        ['XF7', 'Bauch', 'core', '60 s', ['Dragon Flag Negativ', 'Toes to Bar', 'Ab Wheel', 'Hängendes Beinheben']],
      ]),
    ],
  });
  window.skillBauen = () => {
    const nr = window.wocheNr();
    Object.assign(skill, nr % 2 ? lever() : planche());
    window.SKILL_WOCHE = nr;
  };
  window.skillBauen();

  const ober = {
    id: 'XO', basis: 'B', vname: 'Abwechslung', name: 'Oberkörper · Gym', kurz: 'Ober', dauer: '~65 min',
    wozu: 'Normales Gym nach Muskelgruppen. Jede Woche andere Übungen, die gleichen Muskeln.',
    hinweis: 'Letzter Satz jeder Übung bis kurz vor das Versagen.',
    aufwaermen: '5 min Rudergerät, 2 leichte Sätze Bankdrücken und Latzug.',
    slots: slots([
      ['XO1', 'Brust', 'push', '2–3 min', ['Kurzhantel-Bankdrücken', 'Langhantel-Bankdrücken', 'Brustpresse-Maschine', 'Bankdrücken an der Multipresse', 'Floor Press']],
      ['XO2', 'Rücken von oben', 'pull', '2 min', ['Latzug', 'Klimmzüge', 'Latzug mit engem Griff', 'Einarmiger Latzug']],
      ['XO3', 'Schulter drücken', 'push', '2 min', ['Langhantel-Überkopfdrücken', 'Arnold-Press', 'Schulterpresse-Maschine', 'Z-Press']],
      ['XO4', 'Rudern', 'pull', '2 min', ['Langhantelrudern', 'T-Bar-Rudern', 'Einarmiges Kabelrudern', 'Seal-Rudern', 'Meadows-Rudern']],
      ['XO5', 'Obere Brust und Flys', 'push', '90 s', ['Kurzhantel-Schrägbankdrücken', 'Butterfly-Maschine', 'Kabel-Flys von unten', 'Langhantel-Schrägbankdrücken', 'Ring-Flys']],
      ['XO6', 'Seitliche und hintere Schulter', 'push', '60 s', ['Kurzhantel-Seitheben', 'Face Pulls', 'Kabel-Seitheben', 'Kabel-Reverse-Flys', 'Lu-Heben']],
      ['XO7', 'Bizeps', 'pull', '60 s', ['SZ-Curls', 'Schrägbank-Curls', 'Scott-Curls', 'Kabel-Curls hinter dem Körper', 'Drag-Curls']],
      ['XO8', 'Trizeps', 'push', '60 s', ['Trizepsdrücken am Kabel', 'SZ-Stirndrücken', 'Überkopf-Trizepsstrecken am Kabel', 'Tate-Press', 'JM-Press']],
      ['XO9', 'Bauch', 'core', '60 s', ['Kabel-Crunch', 'Klappmesser', 'Pallof-Press', 'Russian Twists'], { optional: true }],
    ]),
  };

  const beine = {
    id: 'XB', basis: 'C', vname: 'Abwechslung', name: 'Beine · Tempo', kurz: 'Beine', dauer: '~70 min',
    wozu: 'Erst schnell, dann schwer. Jede Woche andere Drills, Sprünge und Kraftübungen.',
    hinweis: 'Sprints und Sprünge nur frisch: Warst du am selben Tag schon in der Leichtathletik sprinten, lass Platz 1 und 2 aus.',
    aufwaermen: '8 min locker laufen, Beinpendel, 2 × 20 m Kniehebelauf und Anfersen, 2 Steigerungsläufe.',
    slots: slots([
      ['XB1', 'Lauftechnik', 'beine', '60 s', ['A-Skip', 'Fußgelenksarbeit', 'B-Skip', 'Scherenläufe', 'Wicket-Läufe']],
      ['XB2', 'Antritt und Tempo', 'beine', '3 min', ['Antritte 30 m', 'Fallende Starts', 'Fliegende 20er', 'Bergsprints', 'Liegestützstart', 'Schlittensprint']],
      ['XB3', 'Sprungkraft', 'beine', '2 min', ['Box Jumps', 'Dreiersprung aus dem Stand', 'Hürdensprünge', 'Sitzsprünge auf die Box', 'Trap-Bar-Sprung']],
      ['XB4', 'Schwer beugen', 'beine', '3 min', ['Kniebeuge', 'Front-Kniebeuge', 'Trap-Bar-Kreuzheben', 'Pause-Kniebeuge', 'Hackenschmidt-Kniebeuge']],
      ['XB5', 'Po und Hüfte', 'beine', '2 min', ['Hip Thrust', 'Rumänisches Kreuzheben', 'Kettlebell-Swing', 'Sumo-Kreuzheben', 'Good Mornings']],
      ['XB6', 'Einbeinig', 'beine', '90 s', ['Bulgarische Split-Kniebeuge', 'Step-up mit Knieheben', 'Seitlicher Ausfallschritt', 'Langhantel-Ausfallschritte', 'Skater Squat']],
      ['XB7', 'Beinbeuger', 'beine', '2 min', ['Nordic Curls', 'Glute-Ham Raise', 'Razor Curls', 'Beinbeuger sitzend']],
      ['XB8', 'Waden und Füße', 'beine', '60 s', ['Wadenheben stehend', 'Einbeinige Hops', 'Tibialis-Heben', 'Wadenheben halten', 'Pogo-Sprünge']],
      ['XB9', 'Bauch', 'core', '60 s', ['Copenhagen Plank', 'Hängendes Knieheben', 'Seitstütz mit Hüftheben', 'Dead Bug'], { optional: true }],
    ]),
  };
  window.VARIANTEN.push(skill, ober, beine);

  /* ---------- Extra-Einheiten „Schnell“ ---------- */
  const tempo = (id, name, dauer, hinweis, liste) => ({ id, modus: 'tempo', name, dauer, hinweis,
    aufwaermen: '8 min locker laufen, Beinpendel, A-Skip, 2 Steigerungsläufe.', slots: slots(liste) });
  window.EXTRAS.push(
    tempo('S1', 'Antritt & Beschleunigung', '~35 min', 'Lange Pausen sind Absicht. Jeder Lauf mit vollem Einsatz. Nicht am Tag nach schweren Beinen.', [
      ['S1a', 'Erster Schritt', 'beine', '2 min', ['Fallende Starts', 'Liegestützstart', 'Dreipunktstart', 'Reaktionsstarts']],
      ['S1b', 'Antritt', 'beine', '3 min', ['Antritte 30 m', 'Bergsprints', 'Treppensprints']],
      ['S1c', 'Gegen Widerstand', 'beine', '3 min', ['Schlittensprint', 'Widerstandssprint mit Band', 'Bergsprints']],
      ['S1d', 'Weit springen', 'beine', '2 min', ['Standweitsprung', 'Dreiersprung aus dem Stand', 'Kniende Sprünge']],
    ]),
    tempo('S2', 'Höchstgeschwindigkeit', '~35 min', 'Nur auf der Bahn oder auf ebenem Rasen und nur ausgeruht. Bei Ziehen im Beinbeuger sofort aufhören.', [
      ['S2a', 'Technik', 'beine', '60 s', ['A-Skip', 'Kniehebelauf', 'B-Skip', 'Anfersen']],
      ['S2b', 'Schrittlänge', 'beine', '90 s', ['Wicket-Läufe', 'Scherenläufe', 'Steigerungsläufe']],
      ['S2c', 'Voll Tempo', 'beine', '4 min', ['Fliegende 20er', 'Antritte 30 m']],
      ['S2d', 'Weite Schritte', 'beine', '2 min', ['Sprungläufe', 'Einbeinige Hops', 'Dreiersprung aus dem Stand']],
      ['S2e', 'Beinbeuger schützen', 'beine', '2 min', ['Nordic Curls mit Band', 'Lange Hamstring-Brücke halten', 'Razor Curls']],
    ]),
    tempo('S3', 'Federn in den Füßen', '~20 min', 'Kurze Bodenkontakte, leise landen. Passt gut vor dem Beintag.', [
      ['S3a', 'Federn', 'beine', '60 s', ['Pogo-Sprünge', 'Seilspringen', 'Doppeldurchschläge']],
      ['S3b', 'Einbeinig', 'beine', '90 s', ['Einbeinige Hops', 'Seitliche Sprünge über die Linie', 'Skater-Sprünge']],
      ['S3c', 'Reaktiv', 'beine', '2 min', ['Hürdensprünge', 'Depth Jumps', 'Anhocksprünge']],
      ['S3d', 'Sehnen', 'beine', '60 s', ['Wadenheben halten', 'Split-Kniebeuge halten', 'Kurzfuß-Übung']],
      ['S3e', 'Schienbein', 'beine', '45 s', ['Tibialis-Heben', 'Tibialis-Heben mit Gewicht']],
    ]),
    tempo('S4', 'Richtungswechsel', '~25 min', 'Gut für Tennis: bremsen, drehen, neu antreten.', [
      ['S4a', 'Flinke Füße', 'beine', '60 s', ['Koordinationsleiter', 'Ickey Shuffle', 'Fußgelenksarbeit']],
      ['S4b', 'Wenden', 'beine', '2 min', ['Pendellauf 5-10-5', 'T-Lauf', 'Seitsprung mit Antritt']],
      ['S4c', 'Seitlich abdrücken', 'beine', '90 s', ['Skater-Sprünge', 'Seitsprung mit Antritt', 'Seitlicher Ausfallschritt']],
      ['S4d', 'Bremsen', 'beine', '90 s', ['Step-down', 'Seitlicher Ausfallschritt', 'Peterson-Step-up']],
      ['S4e', 'Leiste', 'beine', '60 s', ['Copenhagen Plank', 'Slider-Adduktion', 'Adduktoren-Maschine']],
    ]),
  );
})();
