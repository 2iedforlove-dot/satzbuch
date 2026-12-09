/* Varianten: andere Trainingspläne für denselben Wochentag.
   basis: 'A' | 'B' | 'C' = ersetzt diese Einheit an ihrem Tag, wenn sie gewählt ist (db.plan.variante[basis]).
   vname: kurzer Name im Umschalter, wozu: ein Satz, wann die Variante passt.
   Übungen aus Wochenplan und Extras werden mit u('Name') übernommen (gleiche Ziele, gleiche Progression).
   wie: 'A1' = der Platz folgt der aktuellen Stufe aus dem Wochenplan. */
(() => {
  const alle = {};
  for (const w of [...window.WORKOUTS, ...(window.EXTRAS || [])]) for (const s of w.slots) for (const o of s.optionen || []) alle[o.name] ||= o;
  /* Fehlt eine Übung (z. B. weil das Handy noch eine alte extras.js im Speicher hat), wird sie übersprungen statt alles abzubrechen */
  const u = name => { if (!alle[name]) console.warn('Übung fehlt im Plan: ' + name); return alle[name] || null; };

  /* Neue Übungen, die nur in den Varianten vorkommen */
  const neu = {
    splitSpr: { name: 'Ausfallschritt-Sprünge', art: 'cali', geraet: 'Boden', stufe: 2, einheit: 'reps', bw: true, s: 3, von: 4, bis: 6, seite: true, yt: 'split squat jumps form', tipp: 'Aus dem tiefen Ausfallschritt hochspringen, in der Luft die Beine wechseln, weich landen. Wenige, dafür explosive Wiederholungen.' },
    lhBank: { name: 'Langhantel-Bankdrücken', art: 'gym', geraet: 'Langhantel + Bank', einheit: 'reps', s: 4, von: 4, bis: 6, plus: 2.5, yt: 'barbell bench press form', tipp: 'Schulterblätter zusammen und nach unten, Füße fest am Boden. Stange kontrolliert zur unteren Brust, nie ohne Sicherung schwer.' },
    explKlimm: { name: 'Explosive Klimmzüge', art: 'cali', geraet: 'Stange', stufe: 3, einheit: 'reps', bw: true, s: 4, von: 3, bis: 5, yt: 'explosive pull ups chest to bar', tipp: 'Aus dem toten Hang so schnell wie möglich hochziehen, bis die Brust die Stange berührt. Vorstufe für den Muscle-up.' },
  };

  window.VARIANTEN = [
    /* ---------- Beine (statt C) ---------- */
    {
      id: 'CM', basis: 'C', vname: 'Maschinen', name: 'Beine · Maschinen', kurz: 'Beine', dauer: '~60 min',
      wozu: 'Geführte Geräte statt Langhantel. Schont Rücken und Gelenke, gut wenn die Leichtathletik schon viel Sprungbelastung hatte.',
      hinweis: 'Alles an Maschinen, mehr Wiederholungen, kontrolliert langsam ablassen. Kein Explosivteil, deshalb auch nach einem harten LA-Training machbar.',
      aufwaermen: '5 min Rad, Beinpendel, dann 2 leichte Sätze an der Beinpresse.',
      slots: [
        { id: 'CM1', titel: 'Drücken', gruppe: 'beine', pause: '2–3 min', std: 'Beinpresse', optionen: [u('Beinpresse'), u('Hackenschmidt-Kniebeuge'), u('Goblet-Kniebeuge'), u('Ausfallschritte an der Multipresse')] },
        { id: 'CM2', titel: 'Vorderer Oberschenkel', gruppe: 'beine', pause: '90 s', std: 'Beinstrecker', optionen: [u('Beinstrecker'), u('Sissy Squat'), u('Step-ups'), u('Skater Squat')] },
        { id: 'CM3', titel: 'Beinbeuger', gruppe: 'beine', pause: '90 s', std: 'Beinbeuger liegend', auf: { 'Gleit-Beinbeuger': 'Nordic Curls' }, optionen: [u('Beinbeuger liegend'), u('Beinbeuger sitzend'), u('Gleit-Beinbeuger'), u('Nordic Curls'), u('Glute-Ham Raise')] },
        { id: 'CM4', titel: 'Gesäß', gruppe: 'beine', pause: '2 min', std: 'Hip Thrust', auf: { 'Hüftbrücke': 'Einbeinige Hüftbrücke' }, optionen: [u('Hip Thrust'), u('Rückenstrecker'), u('Hüftbrücke'), u('Einbeinige Hüftbrücke')] },
        { id: 'CM5', titel: 'Innenseite', gruppe: 'beine', pause: '60 s', std: 'Adduktoren-Maschine', optionen: [u('Adduktoren-Maschine'), u('Copenhagen Plank'), u('Cossack Squat')] },
        { id: 'CM6', titel: 'Waden', gruppe: 'beine', pause: '60 s', std: 'Wadenheben sitzend', optionen: [u('Wadenheben sitzend'), u('Wadenheben stehend'), u('Wadenheben an der Beinpresse'), u('Einbeiniges Wadenheben')] },
        { id: 'CM7', titel: 'Bauch', gruppe: 'core', pause: '60 s', std: 'Kabel-Crunch', optionen: [u('Kabel-Crunch'), u('Crunch-Maschine'), u('Pallof-Press'), u('Ab Wheel')] },
      ],
    },
    {
      id: 'CA', basis: 'C', vname: 'Athletik & Hürden', name: 'Beine · Athletik', kurz: 'Athletik', dauer: '~60 min',
      wozu: 'Für die Saison: Sprünge, schnelle Hüfte, einbeinige Kraft und Hürdentechnik statt schwerer Kniebeugen.',
      hinweis: 'Sprünge zuerst und frisch, volle Pausen, jede Wiederholung maximal schnell. Danach einbeinig und die Muskeln, die beim Hürdenlauf reißen: Beinbeuger, Leiste, Hüftbeuger. Nicht am Tag vor einem Wettkampf.',
      aufwaermen: '5 min Seilspringen, Beinpendel, 3 × 10 m Skippings, 2 lockere Hürdengehen-Durchgänge.',
      slots: [
        { id: 'CA1', titel: 'Sprünge', gruppe: 'beine', pause: '2 min', std: 'Hürdensprünge', auf: { 'Hocksprünge': 'Hürdensprünge', 'Hürdensprünge': 'Depth Jumps' }, optionen: [u('Hocksprünge'), u('Hürdensprünge'), u('Depth Jumps'), neu.splitSpr] },
        { id: 'CA2', titel: 'Hüfte schnell', gruppe: 'beine', pause: '2–3 min', std: 'Trap-Bar-Sprung', optionen: [u('Trap-Bar-Sprung'), u('Umsetzen aus dem Hang'), u('Kettlebell-Swing'), u('Kurzhantel-Sprungkniebeuge')] },
        { id: 'CA3', titel: 'Einbeinig', gruppe: 'beine', pause: '90 s', std: 'Step-up mit Knieheben', optionen: [u('Step-up mit Knieheben'), u('Bulgarische Split-Kniebeuge'), u('Einbeiniges Kreuzheben'), u('Pistol Squat')] },
        { id: 'CA4', titel: 'Beinbeuger', gruppe: 'beine', pause: '2 min', std: 'Nordic Curls', auf: { 'Gleit-Beinbeuger': 'Nordic Curls' }, optionen: [u('Gleit-Beinbeuger'), u('Nordic Curls'), u('Glute-Ham Raise'), u('Beinbeuger liegend')] },
        { id: 'CA5', titel: 'Hüftbeuger', gruppe: 'beine', pause: '60 s', std: 'Kabel-Knieheben', optionen: [u('Kabel-Knieheben'), u('Liegendes Knieheben mit Band'), u('Knieheben im Einbeinstand'), u('Wall Drill')] },
        { id: 'CA6', titel: 'Leiste & Füße', gruppe: 'beine', pause: '60 s', std: 'Copenhagen Plank', optionen: [u('Copenhagen Plank'), u('Adduktoren-Maschine'), u('Tibialis-Heben'), u('Einbeiniges Wadenheben')] },
        { id: 'CA7', titel: 'Hürden-Technik', optional: true, gruppe: 'beine', pause: '60 s', std: 'Hürdengehen', optionen: [u('Hürdengehen'), u('Nachziehbein an der Wand'), u('Couch Stretch')] },
      ],
    },
    {
      id: 'CH', basis: 'C', vname: 'Ohne Geräte', name: 'Beine · Ohne Geräte', kurz: 'Beine', dauer: '~45 min',
      wozu: 'Für zuhause, im Urlaub oder wenn das Gym zu ist. Braucht nur Boden, einen Stuhl und ein Handtuch.',
      hinweis: 'Einbeinig wird es auch ohne Hantel schwer. Langsam absenken, sauber vor tief. Sprünge auf weichem Boden, nicht auf Fliesen.',
      aufwaermen: '3 min Hampelmann, Beinpendel, 10 Kniebeugen, tiefe Hocke 30 s halten.',
      slots: [
        { id: 'CH1', titel: 'Einbeinige Kniebeuge', gruppe: 'beine', pause: '2 min', std: 'Shrimp Squat', auf: { 'Cossack Squat': 'Shrimp Squat', 'Skater Squat': 'Shrimp Squat', 'Shrimp Squat': 'Pistol Squat' }, optionen: [u('Cossack Squat'), u('Skater Squat'), u('Shrimp Squat'), u('Pistol Squat')] },
        { id: 'CH2', titel: 'Ausfallschritt', gruppe: 'beine', pause: '90 s', std: 'Ausfallschritte rückwärts', auf: { 'Ausfallschritte rückwärts': neu.splitSpr.name }, optionen: [u('Ausfallschritte rückwärts'), neu.splitSpr, u('Step-up mit Knieheben')] },
        { id: 'CH3', titel: 'Beinbeuger', gruppe: 'beine', pause: '90 s', std: 'Gleit-Beinbeuger', auf: { 'Einbeinige Hüftbrücke': 'Gleit-Beinbeuger', 'Gleit-Beinbeuger': 'Nordic Curls' }, optionen: [u('Einbeinige Hüftbrücke'), u('Gleit-Beinbeuger'), u('Nordic Curls')] },
        { id: 'CH4', titel: 'Sprünge', gruppe: 'beine', pause: '90 s', std: 'Hocksprünge', optionen: [u('Hocksprünge'), u('Pogo-Sprünge'), u('Standweitsprung'), u('Skater-Sprünge')] },
        { id: 'CH5', titel: 'Waden & Füße', gruppe: 'beine', pause: '60 s', std: 'Einbeiniges Wadenheben', optionen: [u('Einbeiniges Wadenheben'), u('Seilspringen'), u('Tibialis-Heben')] },
        { id: 'CH6', titel: 'Bauch', gruppe: 'core', pause: '60 s', std: 'Hollow Body Hold', auf: { 'Dead Bug': 'Hollow Body Hold' }, optionen: [u('Dead Bug'), u('Hollow Body Hold'), u('Seitstütz mit Hüftheben'), u('Reverse Crunch')] },
      ],
    },
    {
      id: 'CK', basis: 'C', vname: 'Kurz', name: 'Beine · Kurz', kurz: 'Beine', dauer: '~30 min',
      wozu: 'Wettkampfwochen und müde Tage: Kraft halten statt aufbauen. Nur 2 Sätze pro Übung.',
      hinweis: 'Mach von jeder Übung nur 2 Sätze, auch wenn das Ziel mehr anzeigt, und lass 2–3 Wiederholungen im Tank. So bleibt die Kraft, ohne dass die Beine am Wochenende schwer sind.',
      aufwaermen: '5 min Rad, Beinpendel, 2 Aufwärmsätze bei der ersten Übung.',
      slots: [
        { id: 'CK1', titel: 'Explosiv', gruppe: 'beine', pause: '2 min', std: 'Trap-Bar-Sprung', optionen: [u('Trap-Bar-Sprung'), u('Box Jumps'), u('Umsetzen aus dem Hang')] },
        { id: 'CK2', titel: 'Kraft', gruppe: 'beine', pause: '3 min', std: 'Trap-Bar-Kreuzheben', optionen: [u('Trap-Bar-Kreuzheben'), u('Kniebeuge'), u('Front-Kniebeuge'), u('Beinpresse')] },
        { id: 'CK3', titel: 'Beinbeuger', gruppe: 'beine', pause: '2 min', std: 'Nordic Curls', auf: { 'Gleit-Beinbeuger': 'Nordic Curls' }, optionen: [u('Nordic Curls'), u('Gleit-Beinbeuger'), u('Beinbeuger liegend')] },
        { id: 'CK4', titel: 'Leiste', gruppe: 'beine', pause: '60 s', std: 'Copenhagen Plank', optionen: [u('Copenhagen Plank'), u('Adduktoren-Maschine')] },
      ],
    },

    /* ---------- Push (statt A) ---------- */
    {
      id: 'AG', basis: 'A', vname: 'Gym-Kraft', name: 'Push · Gym-Kraft', kurz: 'Push', dauer: '~60 min',
      wozu: 'Klassisch an Langhantel und Kabel: schwer drücken, Muskeln aufbauen. Gut als Abwechslung oder wenn die Handgelenke Pause brauchen.',
      hinweis: 'Schwer zuerst, Isolation zum Schluss. Bankdrücken nur mit Sicherung oder Partner. Die Planche-Stufen bleiben, wie sie sind, und laufen beim nächsten Standard-Training weiter.',
      aufwaermen: '5 min Rudergerät, Schulterkreisen, 15 Band Pull-Aparts, 2 leichte Sätze Bankdrücken.',
      slots: [
        { id: 'AG1', titel: 'Brust schwer', gruppe: 'push', pause: '3 min', std: neu.lhBank.name, optionen: [neu.lhBank, u('Kurzhantel-Bankdrücken'), u('Brustpresse-Maschine'), u('Dips')] },
        { id: 'AG2', titel: 'Obere Brust', gruppe: 'push', pause: '2 min', std: 'Kurzhantel-Schrägbankdrücken', optionen: [u('Kurzhantel-Schrägbankdrücken'), u('Kabel-Brustpresse vorgelehnt'), u('Landmine-Press')] },
        { id: 'AG3', titel: 'Schultern', gruppe: 'push', pause: '2 min', std: 'Langhantel-Überkopfdrücken', optionen: [u('Langhantel-Überkopfdrücken'), u('Kurzhantel-Schulterdrücken'), u('Schulterpresse-Maschine'), u('Arnold-Press')] },
        { id: 'AG4', titel: 'Seitliche Schulter', gruppe: 'push', pause: '60 s', std: 'Kurzhantel-Seitheben', optionen: [u('Kurzhantel-Seitheben'), u('Kabel-Seitheben'), u('Y-Heben liegend')] },
        { id: 'AG5', titel: 'Trizeps', gruppe: 'push', pause: '90 s', std: 'Trizepsdrücken am Kabel', optionen: [u('Trizepsdrücken am Kabel'), u('Überkopf-Trizepsstrecken am Kabel'), u('Enges Bankdrücken'), u('Diamant-Liegestütze')] },
        { id: 'AG6', titel: 'Bauch', gruppe: 'core', pause: '60 s', std: 'Kabel-Crunch', optionen: [u('Kabel-Crunch'), u('Hollow Body Hold'), u('Pallof-Press')] },
      ],
    },
    {
      id: 'AH', basis: 'A', vname: 'Handstand & Planche', name: 'Push · Handstand', kurz: 'Skills', dauer: '~50 min',
      wozu: 'Nur Körpergewicht und Skills: Handstand, Planche, senkrecht drücken. Für Tage, an denen du an der Technik feilen willst.',
      hinweis: 'Skills brauchen frische Nerven: Handstand und Planche gleich nach dem Aufwärmen, lieber viele kurze, saubere Versuche als wenige lange. Die Planche-Plätze folgen deiner Stufe aus dem Wochenplan.',
      aufwaermen: 'Handgelenke 2 min vorbereiten, Schulter-Dislocates, 2 × 10 Scap-Push-ups.',
      slots: [
        { id: 'AH0', titel: 'Vorbereitung', gruppe: 'push', pause: '30 s', std: 'Handgelenk-Vorbereitung', optionen: [u('Handgelenk-Vorbereitung'), u('Schulter-Dislocates mit Band')] },
        { id: 'AH1', titel: 'Handstand', gruppe: 'push', pause: '90 s', std: 'Handstand an der Wand', auf: { 'Handstand an der Wand': 'Freier Handstand üben' }, optionen: [u('Handstand an der Wand'), u('Freier Handstand üben')] },
        { id: 'AH2', titel: 'Planche-Halte', wie: 'A1' },
        { id: 'AH3', titel: 'Senkrecht drücken', gruppe: 'push', pause: '2 min', std: 'Erhöhte Pike-Liegestütze', auf: { 'Pike-Liegestütze': 'Erhöhte Pike-Liegestütze', 'Erhöhte Pike-Liegestütze': 'Handstand-Liegestütze an der Wand' }, optionen: [u('Pike-Liegestütze'), u('Erhöhte Pike-Liegestütze'), u('Handstand-Liegestütze an der Wand')] },
        { id: 'AH4', titel: 'Planche-Drücken', wie: 'A2' },
        { id: 'AH5', titel: 'Kompression', gruppe: 'core', pause: '60 s', std: 'L-Sit', auf: { 'Pike-Kompression': 'L-Sit' }, optionen: [u('Pike-Kompression'), u('L-Sit'), u('Hollow Body Rocks')] },
      ],
    },

    /* ---------- Pull (statt B) ---------- */
    {
      id: 'BG', basis: 'B', vname: 'Gym-Kraft', name: 'Pull · Gym-Kraft', kurz: 'Pull', dauer: '~60 min',
      wozu: 'Rücken und Bizeps an Kabel und Hantel aufbauen. Gut, wenn die Ellbogen von den Front-Lever-Halten Ruhe brauchen.',
      hinweis: 'Schweres Rudern zuerst, dann Lat und hintere Schulter. Die Front-Lever-Stufen bleiben, wie sie sind, und laufen beim nächsten Standard-Training weiter.',
      aufwaermen: '5 min Rudergerät, 15 Band Pull-Aparts, 30 s passiv hängen, 2 leichte Sätze Latzug.',
      slots: [
        { id: 'BG1', titel: 'Vertikal ziehen', gruppe: 'pull', pause: '2 min', std: 'Latzug', optionen: [u('Latzug'), u('Latzug Untergriff'), u('Einarmiger Latzug'), u('Klimmzüge')] },
        { id: 'BG2', titel: 'Rudern schwer', gruppe: 'pull', pause: '2–3 min', std: 'Langhantelrudern', optionen: [u('Langhantelrudern'), u('T-Bar-Rudern'), u('Brustgestütztes Rudern'), u('Kurzhantelrudern')] },
        { id: 'BG3', titel: 'Lat gestreckt', gruppe: 'pull', pause: '90 s', std: 'Straight-Arm-Latzug', optionen: [u('Straight-Arm-Latzug'), u('Kabel-Pullover kniend'), u('Pullover-Maschine'), u('Kurzhantel-Pullover')] },
        { id: 'BG4', titel: 'Hintere Schulter', gruppe: 'pull', pause: '60 s', std: 'Face Pulls', optionen: [u('Face Pulls'), u('Reverse Flys an der Maschine'), u('Band Pull-Aparts')] },
        { id: 'BG5', titel: 'Bizeps', gruppe: 'pull', pause: '60 s', std: 'Kurzhantel-Curls', optionen: [u('Kurzhantel-Curls'), u('Hammer-Curls'), u('Kabel-Curls')] },
        { id: 'BG6', titel: 'Bauch', gruppe: 'core', pause: '60 s', std: 'Ab Wheel', optionen: [u('Ab Wheel'), u('Hängendes Beinheben'), u('Kabel-Crunch')] },
      ],
    },
    {
      id: 'BE', basis: 'B', vname: 'Explosiv & Ringe', name: 'Pull · Explosiv & Ringe', kurz: 'Ringe', dauer: '~50 min',
      wozu: 'Schnelle Klimmzüge Richtung Muscle-up, Ringe und Front Lever. Fast alles mit Körpergewicht.',
      hinweis: 'Explosive Klimmzüge frisch und mit voller Pause, jede Wiederholung so schnell wie möglich. Der Front-Lever-Platz folgt deiner Stufe aus dem Wochenplan.',
      aufwaermen: '30 s passiv hängen, 2 × 8 Scap-Pull-ups, Skin the Cat langsam 2 ×.',
      slots: [
        { id: 'BE1', titel: 'Schnell ziehen', gruppe: 'pull', pause: '2–3 min', std: neu.explKlimm.name, auf: { 'Klimmzüge': neu.explKlimm.name }, optionen: [u('Klimmzüge'), neu.explKlimm, u('Archer-Klimmzüge')] },
        { id: 'BE2', titel: 'Front-Lever-Halte', wie: 'B1' },
        { id: 'BE3', titel: 'Ringe rudern', gruppe: 'pull', pause: '2 min', std: 'Ring-Rudern', auf: { 'Australische Klimmzüge': 'Ring-Rudern', 'Ring-Rudern': 'Tuck-Front-Lever-Rudern' }, optionen: [u('Australische Klimmzüge'), u('Ring-Rudern'), u('Tuck-Front-Lever-Rudern')] },
        { id: 'BE4', titel: 'Bizeps', gruppe: 'pull', pause: '60 s', std: 'Ring-Bizepscurls', optionen: [u('Ring-Bizepscurls'), u('Kurzhantel-Curls'), u('Hammer-Curls')] },
        { id: 'BE5', titel: 'Schulter öffnen', optional: true, gruppe: 'pull', pause: '60 s', std: 'Deutsches Hängen', optionen: [u('Passives Hängen'), u('Deutsches Hängen'), u('Skin the Cat')] },
        { id: 'BE6', titel: 'Bauch', gruppe: 'core', pause: '60 s', std: 'Toes to Bar', auf: { 'Hängendes Beinheben': 'Toes to Bar' }, optionen: [u('Hängendes Beinheben'), u('Toes to Bar'), u('Dragon Flag Negativ')] },
      ],
    },
  ];

  /* Gespiegelte Plätze übernehmen Übungen und Leiter aus dem Wochenplan */
  const slots = {};
  for (const w of window.WORKOUTS) for (const s of w.slots) slots[s.id] = s;
  for (const w of window.VARIANTEN) for (const s of w.slots) {
    if (s.wie) {
      const m = slots[s.wie];
      if (!m) throw new Error('Platz fehlt: ' + s.wie);
      Object.assign(s, { gruppe: m.gruppe, pause: m.pause, std: m.std, optionen: m.optionen, auf: m.auf });
      continue;
    }
    s.optionen = s.optionen.filter(Boolean);
    if (!s.optionen.length) continue;
    if (!s.optionen.some(o => o.name === s.std)) s.std = s.optionen[0].name;
    for (const [a, b] of Object.entries(s.auf || {})) if (!s.optionen.some(o => o.name === a) || !s.optionen.some(o => o.name === b)) delete s.auf[a];
  }
  for (const w of window.VARIANTEN) w.slots = w.slots.filter(s => s.optionen.length);
})();
