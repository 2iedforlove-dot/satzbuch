/* Technik-Check: aus den Gelenkpunkten eines Videos (pose.js) Wiederholungen zählen und die Ausführung prüfen.
   Reine Rechnung ohne Bildschirm, damit sie sich in Node testen lässt (ki/training/pruefe_technik.js).
   Ein Bild: { t: Sekunden, p: [[x, y, sichtbar] × 33] in Bildpunkten (y nach unten) } oder { t, p: null }, wenn niemand erkannt wurde.
   Alle Schwellen sind Faustregeln für ein Handyvideo. Begründung und Quellen: ki/training/technik_quellen.md.
   Was man aus Gelenkpunkten nicht sehen kann (z. B. ein runder Rücken), wird offen gesagt und nie bewertet. */
(() => {
  const SCH = [11, 12], ELL = [13, 14], HAND = [15, 16], HUE = [23, 24], KNIE = [25, 26], FUSS = [27, 28], FERSE = [29, 30], ZEH = [31, 32], NASE = 0;
  const GRAD = 180 / Math.PI;
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const mitte = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.min(a[2], b[2])];
  /* Winkel im Gelenk b, 180° = gestreckt */
  const winkel = (a, b, c) => { const x = [a[0] - b[0], a[1] - b[1]], y = [c[0] - b[0], c[1] - b[1]], l = Math.hypot(...x) * Math.hypot(...y); return l ? Math.acos(Math.max(-1, Math.min(1, (x[0] * y[0] + x[1] * y[1]) / l))) * GRAD : 180; };
  /* Neigung der Strecke unten → oben gegen die Senkrechte, 0° = aufrecht */
  const neigung = (unten, oben) => Math.atan2(Math.abs(oben[0] - unten[0]), unten[1] - oben[1]) * GRAD;
  const median = l => { const s = [...l].sort((a, b) => a - b); return s.length ? s[s.length >> 1] : 0; };
  const quantil = (l, q) => { const s = [...l].sort((a, b) => a - b); return s[Math.max(0, Math.min(s.length - 1, Math.round(q * (s.length - 1))))]; };

  /* Wackeln der Punkte glätten: Median über drei Bilder */
  function glatt(bilder){
    return bilder.map((f, i) => {
      if(!f.p) return f;
      const n = [bilder[i - 1]?.p, f.p, bilder[i + 1]?.p].filter(Boolean);
      return { t: f.t, p: f.p.map((q, j) => [median(n.map(p => p[j][0])), median(n.map(p => p[j][1])), q[2]]) };
    });
  }

  /* Welche Körperseite sieht man besser, und von wo wurde gefilmt? */
  function lage(bilder){
    const sicht = s => [SCH, ELL, HUE, KNIE, FUSS].reduce((a, paar) => a + bilder.reduce((x, f) => x + f.p[paar[s]][2], 0), 0);
    const s = sicht(0) >= sicht(1) ? 0 : 1;
    /* Schulterbreite gegen Rumpflänge: von der Seite liegen die Schultern fast übereinander */
    const r = median(bilder.map(f => dist(f.p[11], f.p[12]) / (dist(mitte(f.p[11], f.p[12]), mitte(f.p[23], f.p[24])) || 1)));
    const blick = median(bilder.map(f => Math.sign(f.p[ZEH[s]][0] - f.p[FERSE[s]][0]))) || 1;
    return { s, ansicht: r < .42 ? 'seite' : r > .55 ? 'vorn' : 'schraeg', blick };
  }

  /* Werte eines Bilds, immer für die besser sichtbare Seite */
  function mass(f, L){
    const p = f.p, s = L.s, sch = p[SCH[s]], ell = p[ELL[s]], hand = p[HAND[s]], hue = p[HUE[s]], knie = p[KNIE[s]], fuss = p[FUSS[s]];
    const beide = L.ansicht !== 'seite', mw = fn => beide ? (fn(0) + fn(1)) / 2 : fn(s);
    return {
      p, sch, ell, hand, hue, knie, fuss, ferse: p[FERSE[s]], zeh: p[ZEH[s]],
      knieW: mw(i => winkel(p[HUE[i]], p[KNIE[i]], p[FUSS[i]])),
      ellW: mw(i => winkel(p[SCH[i]], p[ELL[i]], p[HAND[i]])),
      hueW: winkel(sch, hue, knie),
      rumpf: neigung(hue, sch),
      vor: Math.atan2((sch[0] - hue[0]) * L.blick, hue[1] - sch[1]) * GRAD, /* + = nach vorn gelehnt */
      oberarm: neigung(ell, sch),
      /* Höhe der Hüfte über dem tieferen Fuß */
      hoch: Math.max(p[27][1], p[28][1]) - mitte(p[23], p[24])[1],
    };
  }
  /* Abweichung der Hüfte von der Linie Schulter–Fuß, als Anteil der Länge. + = unter der Linie */
  function linie(m, ende = 'fuss'){
    const a = m.sch, b = m[ende], h = m.hue, dx = b[0] - a[0];
    const y = Math.abs(dx) > 1 ? a[1] + (h[0] - a[0]) / dx * (b[1] - a[1]) : h[1];
    return (h[1] - y) / (dist(a, b) || 1);
  }

  /* ---------- Wiederholungen ----------
     signal: groß = Ausgangslage. Eine Wiederholung ist einmal deutlich nach unten und wieder hinauf. */
  function wiederholungen(signal, minHub){
    const sig = signal.map((x, i) => median(signal.slice(Math.max(0, i - 2), i + 3)));
    const lo = quantil(sig, .04), hi = quantil(sig, .96), hub = hi - lo;
    if(hub < minHub) return [];
    const unten = lo + hub * .35, oben = lo + hub * .65, r = [];
    let min = -1, start = 0;
    sig.forEach((x, i) => {
      if(min < 0){ if(x < unten) min = i; else if(x > oben) start = i; }
      else { if(x < sig[min]) min = i; if(x > oben){ r.push({ start, tief: min, ende: i }); min = -1; start = i; } }
    });
    /* höchste Stellen davor und danach: dort wird die Streckung geprüft */
    const spitze = (a, b) => { let m = a; for(let i = a; i <= b; i++) if(sig[i] > sig[m]) m = i; return m; };
    return r.map((w, k) => {
      const vor = spitze(k ? r[k - 1].tief : 0, w.tief), nach = spitze(w.tief, k < r.length - 1 ? r[k + 1].tief : sig.length - 1);
      /* Beginn und Ende der Bewegung: dort, wo das Signal die Spitze fast verlässt bzw. erreicht */
      let a = w.tief; while(a > vor && sig[a] < sig[vor] - hub * .1) a--;
      let b = w.tief; while(b < nach && sig[b] < sig[nach] - hub * .1) b++;
      return { vor, nach, tief: w.tief, a, b };
    });
  }

  /* ---------- Prüfpunkte ----------
     sicht: aus welcher Ansicht prüfbar. test(w, x) → true, wenn etwas nicht passt. w = { oben, tief, nach, alle, runter, rauf } */
  const punkt = (id, sicht, teile, titelGut, titel, text, test) => ({ id, sicht, teile, titelGut, titel, text, test });
  const tempo = (seite) => punkt('tempo', ['seite', 'vorn', 'schraeg'], [], 'Kontrolliertes Tempo', seite === 'zurueck' ? 'Zurück zu schnell' : 'Zu schnell nach unten',
    seite === 'zurueck' ? 'Lass das Gewicht langsam zurück, etwa zwei Sekunden. Der Muskel arbeitet auch beim Nachgeben, mit Schwung geht das verloren.' : 'Lass dich etwa zwei Sekunden lang ab. So behältst du die Kontrolle über Knie, Hüfte und Rumpf.',
    (w) => (seite === 'zurueck' ? w.rauf : w.runter) < .6);

  const beugeTiefe = punkt('tiefe', ['seite'], [HUE, KNIE], 'Tief genug', 'Noch nicht ganz tief',
    'Deine Hüfte bleibt deutlich über dem Knie. Wenn du ohne Schmerzen und mit festem Rücken tiefer kommst, lohnt es sich: Oberschenkel mindestens waagrecht. Sonst lieber weniger Gewicht.',
    (w, x) => w.tief.hue[1] < w.tief.knie[1] - x.schenkel * .22);
  const KNIEBEUGE = {
    id: 'beuge', film: 'Von der Seite siehst du Tiefe, Oberkörper und Fersen, von vorn die Knie. Am besten filmst du beides, je ein Video. Mit Langhantel so, dass die Scheibe dich nicht verdeckt.', minHub: { seite: 35, vorn: 22, schraeg: 30 },
    signal: (m, x) => x.ansicht === 'vorn' ? m.hoch / x.bein * 100 : m.knieW,
    punkte: [
      beugeTiefe,
      punkt('knie_innen', ['vorn'], [KNIE, FUSS], 'Knie bleiben über den Füßen', 'Knie fallen nach innen',
        'Drück die Knie nach außen, in Richtung der Zehen. Hilfreich: leichteres Gewicht und langsam ablassen.',
        (w) => { const r = m => Math.abs(m.p[25][0] - m.p[26][0]) / (Math.abs(m.p[27][0] - m.p[28][0]) || 1); return r(w.tief) < .8 && r(w.tief) < r(w.oben) * .85; }),
      punkt('fersen', ['seite'], [FERSE, ZEH], 'Fersen bleiben unten', 'Fersen heben ab',
        'Bleib auf dem ganzen Fuß. Oft hilft ein etwas breiterer Stand, die Zehen leicht nach außen oder eine flache Erhöhung unter den Fersen.',
        (w, x) => (w.tief.zeh[1] - w.tief.ferse[1]) - (w.oben.zeh[1] - w.oben.ferse[1]) > x.fusslang * .3),
      punkt('kippen', ['seite'], [SCH, HUE], 'Oberkörper stabil', 'Oberkörper kippt weit nach vorn',
        'Brust oben halten, Blick nach vorn und Bauch anspannen. Wenn es nur mit Vorkippen geht, ist das Gewicht zu schwer.',
        (w) => w.tief.rumpf > 60),
      punkt('po_zuerst', ['seite'], [SCH, HUE], 'Hüfte und Schultern kommen zusammen hoch', 'Po schießt zuerst hoch',
        'Drück beim Aufstehen Schultern und Hüfte gleichzeitig nach oben. Mit weniger Gewicht lässt sich das am besten üben.',
        (w) => w.alle.slice(w.tiefI, w.nachI + 1).filter(m => m.knieW < w.tief.knieW + (w.nach.knieW - w.tief.knieW) * .5).some(m => m.rumpf > w.tief.rumpf + 13)),
      punkt('strecken', ['seite'], [HUE, KNIE, FUSS], 'Oben ganz aufgerichtet', 'Oben nicht ganz aufgerichtet',
        'Streck Knie und Hüfte oben ganz, bevor die nächste Wiederholung beginnt.', (w) => w.nach.knieW < 158),
      tempo(),
    ],
    fehlt: ['Ob dein Rücken rund wird, kann ich nicht sehen. Dafür fehlen mir Punkte an der Wirbelsäule.'],
  };

  const nah = punkt('nah', ['seite'], [HAND, KNIE, FUSS], 'Gewicht bleibt nah am Körper', 'Gewicht wandert weit nach vorn',
    'Führ die Stange oder Hantel eng an den Beinen entlang. Je weiter weg sie ist, desto mehr muss dein unterer Rücken halten.',
    (w, x) => w.alle.slice(w.tiefI, w.nachI + 1).some(m => m.hand[1] > m.hue[1] && (m.hand[0] - m.knie[0]) * x.blick > x.schien * .45));
  const hebenPunkte = [
    punkt('strecken', ['seite'], [SCH, HUE, KNIE], 'Hüfte oben gestreckt', 'Oben nicht ganz gestreckt', 'Schieb am Ende die Hüfte nach vorn, bis du gerade stehst.', (w) => w.nach.hueW < 162),
    punkt('lehnen', ['seite'], [SCH, HUE], 'Kein Zurücklehnen', 'Oben zu weit zurückgelehnt', 'Bleib oben einfach gerade stehen. Zurücklehnen bringt nichts und belastet den unteren Rücken.', (w) => w.nach.vor < -12),
    nah,
  ];
  const HEBEN = { id: 'heben', film: 'Stell das Handy seitlich hin, sodass du ganz im Bild bist, samt Füßen und Gewicht.', minHub: { seite: 35, vorn: 999, schraeg: 35 }, signal: m => m.hueW,
    punkte: [...hebenPunkte,
      punkt('po_zuerst', ['seite'], [SCH, HUE], 'Hüfte und Schultern kommen zusammen hoch', 'Po schießt zuerst hoch', 'Zieh Brust und Hüfte gemeinsam hoch. Spann vor dem Anheben Rücken und Bauch an.',
        (w) => w.alle.slice(w.tiefI, w.nachI + 1).filter(m => m.hueW < w.tief.hueW + (w.nach.hueW - w.tief.hueW) * .4).some(m => m.rumpf > w.tief.rumpf + 11))],
    fehlt: ['Ob dein Rücken rund wird, kann ich nicht sehen, und gerade beim Kreuzheben ist das wichtig. Lass das jemanden mit Erfahrung ansehen.'] };
  const RDL = { ...HEBEN, id: 'rdl', punkte: [...hebenPunkte,
      punkt('knie_gebeugt', ['seite'], [HUE, KNIE, FUSS], 'Knie nur leicht gebeugt', 'Zu tief in die Knie', 'Beim rumänischen Kreuzheben wandert die Hüfte nach hinten, die Knie bleiben nur leicht gebeugt. Sonst wird daraus eine Kniebeuge.', (w) => w.tief.knieW < 125),
      tempo('zurueck')] };

  const LIEGE = {
    id: 'liege', film: 'Stell das Handy flach seitlich hin, sodass du von Kopf bis Fuß im Bild bist.', minHub: { seite: 22, vorn: 999, schraeg: 22 }, signal: m => m.ellW, liegend: true,
    punkte: [
      punkt('durchhaengen', ['seite'], [SCH, HUE, FUSS], 'Hüfte hängt nicht durch', 'Hüfte hängt durch', 'Spann Bauch und Po an, der Körper bleibt eine gerade Linie. Wird das schwer, mach die Liegestütze mit den Händen erhöht.',
        (w) => quantil(w.alle.slice(w.aI, w.bI + 1).map(m => linie(m)), .7) > .07),
      punkt('po_hoch', ['seite'], [SCH, HUE, FUSS], 'Po bleibt in der Linie', 'Po ragt nach oben', 'Bring die Hüfte herunter, bis Schultern, Hüfte und Füße eine Linie bilden.',
        (w) => quantil(w.alle.slice(w.aI, w.bI + 1).map(m => linie(m)), .3) < -.09),
      punkt('tiefe', ['seite'], [SCH, ELL, HAND], 'Tief genug', 'Noch nicht tief genug', 'Geh hinunter, bis die Ellbogen ungefähr im rechten Winkel sind oder tiefer. Lieber weniger Wiederholungen mit vollem Weg.', (w) => w.tief.ellW > 105),
      punkt('strecken', ['seite'], [SCH, ELL, HAND], 'Oben ganz gestreckt', 'Oben nicht ganz gestreckt', 'Drück dich oben ganz hoch, ohne die Ellbogen hart durchzuschlagen.', (w) => w.nach.ellW < 150),
      tempo(),
    ],
    fehlt: ['Ob die Ellbogen weit nach außen gehen, sehe ich von der Seite nicht. Faustregel: ungefähr 45 Grad zum Körper.'],
  };

  const PLANK = { id: 'plank', halten: true, film: 'Stell das Handy flach seitlich hin, sodass du von Kopf bis Fuß im Bild bist.', fehlt: ['Ob du die Spannung im Bauch wirklich hältst, sieht man von außen nur an der Linie.'] };

  const AUSFALL = {
    id: 'ausfall', film: 'Stell das Handy seitlich hin, sodass beide Füße im Bild sind.', minHub: { seite: 14, vorn: 14, schraeg: 14 }, signal: (m, x) => m.hoch / x.bein * 100,
    punkte: [
      punkt('tiefe', ['seite'], [HUE, KNIE, FUSS], 'Tief genug', 'Noch nicht tief genug', 'Geh so weit hinunter, bis das vordere Knie ungefähr im rechten Winkel ist, wenn das schmerzfrei geht.',
        (w) => [0, 1].every(i => winkel(w.tief.p[HUE[i]], w.tief.p[KNIE[i]], w.tief.p[FUSS[i]]) > 115)),
      punkt('aufrecht', ['seite'], [SCH, HUE], 'Oberkörper ruhig', 'Oberkörper kippt weit nach vorn', 'Halt die Brust oben. Ein leichtes Vorlehnen ist in Ordnung, ein Abknicken nicht.', (w) => w.tief.rumpf > 45),
      tempo(),
    ],
    fehlt: ['Ob das vordere Knie nach innen knickt, prüfe ich hier nicht. Achte selbst darauf, dass es über den Zehen bleibt.'],
  };

  const KLIMM = {
    id: 'klimm', film: 'Handy von vorn oder von der Seite, mit der ganzen Stange und deinem Körper im Bild.', minHub: { seite: 45, vorn: 45, schraeg: 45 }, signal: m => m.ellW,
    punkte: [
      punkt('oben', ['seite', 'vorn', 'schraeg'], [HAND], 'Kinn kommt bis zur Stange', 'Oben nicht hoch genug', 'Zieh, bis das Kinn über der Stange ist. Geht das noch nicht, hilft ein Band oder das langsame Ablassen.',
        (w, x) => w.tief.p[NASE][1] > Math.min(w.tief.p[15][1], w.tief.p[16][1]) + x.rumpf * .08),
      punkt('unten', ['seite', 'vorn', 'schraeg'], [ELL, HAND], 'Unten fast ganz ausgestreckt', 'Unten nicht ausgestreckt', 'Lass dich bis zu fast gestreckten Armen ab. Der untere Teil des Wegs zählt mit.', (w) => w.nach.ellW < 145),
      punkt('schwung', ['seite'], [SCH, HUE], 'Ohne Schwung', 'Viel Schwung', 'Häng ruhig, spann Bauch und Po an und zieh ohne Anschwingen.', (w) => { const l = w.alle.slice(w.vonI, w.nachI + 1).map(m => m.vor); return Math.max(...l) - Math.min(...l) > 30; }),
      tempo('zurueck'),
    ],
    fehlt: [],
  };

  const DIPS = {
    id: 'dips', film: 'Handy von der Seite, Oberkörper und Arme ganz im Bild.', minHub: { seite: 40, vorn: 999, schraeg: 40 }, signal: m => m.ellW,
    punkte: [
      punkt('flach', ['seite'], [ELL, HAND], 'Tief genug', 'Noch nicht tief genug', 'Geh hinunter, bis die Ellbogen ungefähr im rechten Winkel sind.', (w) => w.tief.ellW > 110),
      punkt('zu_tief', ['seite'], [ELL, HAND], 'Nicht übertrieben tief', 'Sehr tief', 'So tief ziehst du stark an der Vorderseite der Schulter. Stopp ungefähr beim rechten Winkel, vor allem mit Zusatzgewicht.', (w) => w.tief.ellW < 55),
      punkt('strecken', ['seite'], [ELL, HAND], 'Oben ganz gestreckt', 'Oben nicht ganz gestreckt', 'Drück dich oben ganz hoch.', (w) => w.nach.ellW < 150),
      tempo(),
    ],
    fehlt: [],
  };

  const CURL = {
    id: 'curl', film: 'Am meisten sehe ich, wenn du dich von der Seite filmst.', minHub: { seite: 50, vorn: 50, schraeg: 50 }, signal: m => m.ellW,
    punkte: [
      punkt('ellbogen', ['seite'], [SCH, ELL], 'Ellbogen bleiben am Körper', 'Ellbogen wandern mit', 'Lass die Ellbogen neben dem Körper stehen, nur der Unterarm bewegt sich. Meistens ist dann etwas weniger Gewicht richtig.',
        (w) => { const l = w.alle.slice(w.vonI, w.nachI + 1).map(m => m.oberarm); return Math.max(...l) - Math.min(...l) > 30; }),
      punkt('schwung', ['seite'], [SCH, HUE], 'Rumpf bleibt ruhig', 'Schwung aus dem Rücken', 'Steh fest, Bauch angespannt. Wenn du Schwung brauchst, ist das Gewicht zu schwer.',
        (w) => { const l = w.alle.slice(w.vonI, w.nachI + 1).map(m => m.vor); return Math.max(...l) - Math.min(...l) > 13; }),
      punkt('strecken', ['seite', 'vorn'], [ELL, HAND], 'Arme kommen ganz herunter', 'Arme nicht ganz gestreckt', 'Lass die Arme unten fast ganz lang werden, bevor du wieder hochziehst.', (w) => w.nach.ellW < 143),
      tempo('zurueck'),
    ],
    fehlt: [],
  };

  const DRUECK = {
    id: 'drueck', film: 'Von der Seite sehe ich, ob du dich zurücklehnst. Arme bitte ganz im Bild, auch oben.', minHub: { seite: 45, vorn: 45, schraeg: 45 }, signal: m => m.ellW,
    punkte: [
      punkt('oben', ['seite', 'vorn'], [ELL, HAND], 'Arme oben gestreckt', 'Oben nicht ganz gestreckt', 'Drück, bis die Arme fast ganz gestreckt sind.', (w) => w.nach.ellW < 152),
      punkt('unten', ['seite', 'vorn'], [ELL, HAND], 'Voller Weg nach unten', 'Nur halber Weg', 'Lass das Gewicht etwa bis auf Kinnhöhe oder tiefer herunter, solange die Schulter nichts dagegen hat.', (w) => w.tief.ellW > 110),
      punkt('lehnen', ['seite'], [SCH, HUE], 'Kein Hohlkreuz', 'Du lehnst dich zurück', 'Po und Bauch anspannen, Rippen unten halten. Wird es nur mit Zurücklehnen was, nimm weniger Gewicht.', (w) => w.tief.vor < -15 || w.nach.vor < -15),
      tempo('zurueck'),
    ],
    fehlt: [],
  };

  const BRUECKE = {
    id: 'bruecke', film: 'Handy flach seitlich, Schultern, Hüfte und Knie im Bild.', minHub: { seite: 14, vorn: 999, schraeg: 14 }, signal: (m, x) => (m.hue[1] - m.sch[1]) / x.rumpf * 100, /* Ausgangslage unten, die Hüfte steigt */
    punkte: [
      punkt('strecken', ['seite'], [SCH, HUE, KNIE], 'Hüfte kommt ganz hoch', 'Hüfte nicht ganz oben', 'Drück die Hüfte hoch, bis Schultern, Hüfte und Knie eine Linie bilden, und spann oben den Po an.', (w) => Math.max(...w.alle.slice(w.aI, w.bI + 1).map(m => m.hueW)) < 160),
      punkt('hohlkreuz', ['seite'], [SCH, HUE, KNIE], 'Oben kein Hohlkreuz', 'Oben ins Hohlkreuz gedrückt', 'Nur bis zur geraden Linie. Höher kommt die Bewegung aus dem unteren Rücken.', (w) => Math.min(...w.alle.slice(w.aI, w.bI + 1).map(m => linie(m, 'knie'))) < -.11),
    ],
    fehlt: [],
  };

  const TYPEN = { beuge: KNIEBEUGE, heben: HEBEN, rdl: RDL, liege: LIEGE, plank: PLANK, ausfall: AUSFALL, klimm: KLIMM, dips: DIPS, curl: CURL, drueck: DRUECK, bruecke: BRUECKE };

  /* Welcher Check passt zu einer Übung aus dem Katalog? Lieber keiner als ein falscher. */
  const REGELN = [
    ['plank', /^Unterarmstütz$/], ['rdl', /rumänisch|gestreckten Beinen/i], ['heben', /^(Kreuzheben|Trap-Bar-Kreuzheben|Sumo-Kreuzheben|Kettlebell-Kreuzheben)$/],
    ['beuge', /^(?!.*(bulgar|split|einbein|spr[uü]ng|pistol|sissy|shrimp|skater|spanisch|cossack|ausfall|pendel|gürtel|hackenschmidt|multipresse|radfahrer)).*(kniebeuge|squat)/i],
    ['ausfall', /^(?!.*(spr[uü]ng|knicks|seitlich)).*(ausfallschritt|bulgarische split)/i],
    ['liege', /^(?!.*(pike|handstand|planche|klatsch|archer|einarm|start|plus|ring|serratus|sphinx)).*liegestütze/i],
    ['klimm', /^(?!.*(australisch|negativ|explosiv|schreibmaschinen|l-sit|archer)).*klimmzüge/i], ['dips', /^(Dips|Ring-Dips)$/],
    ['curl', /^(Kurzhantel-Curls|Langhantel-Curls|Hammer-Curls|Kabel-Curls|Bizeps-Curls mit Band|SZ-Curls|Reverse Curls|Ring-Bizepscurls)$/],
    ['drueck', /^(?!.*(liege|pike|handstand)).*(schulterdrücken|überkopfdrücken|arnold-press|push press)/i],
    ['bruecke', /^(?!.*(einbein|halten|b-stance)).*(hüftbrücke|hip thrust|glute bridge)/i],
  ];
  const fuer = name => REGELN.find(([, re]) => re.test(String(name)))?.[0] || null;

  /* ---------- Auswertung ---------- */
  const nein = (grund, tipp) => ({ ok: false, grund, tipp: tipp || 'Stell das Handy ruhig hin, etwa 2 bis 3 Meter entfernt, bei gutem Licht, und film dich ganz, von Kopf bis Fuß.' });
  const sichtbar = (f, paar, s) => paar === NASE ? f.p[0][2] : Math.max(f.p[paar[s]][2], f.p[paar[1 - s]][2]);

  function analysiere(typ, roh){
    const T = TYPEN[typ]; if(!T) return nein('Für diese Übung habe ich noch keinen Technik-Check.', '');
    const mitPerson = roh.filter(f => f.p);
    if(mitPerson.length < 8 || mitPerson.length < roh.length * .6) return nein('Ich finde dich im Video nicht gut genug.');
    const bilder = glatt(mitPerson), L = lage(bilder);
    const noetig = T.halten || T.liegend ? [SCH, HUE, FUSS] : typ === 'curl' || typ === 'drueck' || typ === 'klimm' || typ === 'dips' ? [SCH, ELL, HAND] : typ === 'bruecke' ? [SCH, HUE, KNIE] : [HUE, KNIE, FUSS];
    const schwach = noetig.find(paar => median(bilder.map(f => f.p[paar[L.s]][2])) < .5);
    if(schwach) return nein(`${schwach === FUSS ? 'Deine Füße sind' : schwach === HAND ? 'Deine Hände sind' : 'Ein Teil von dir ist'} nicht gut zu sehen.`);
    const m = bilder.map(f => mass(f, L));
    const rumpfQuer = median(m.map(x => x.rumpf));
    if((T.liegend || T.halten) && rumpfQuer < 40) return nein('Das sieht nicht nach Liegestützposition aus.', 'Prüf, ob du die richtige Übung gewählt hast.');
    if(T.halten) return halten(bilder, m, L);
    const x = { ...L,
      bein: quantil(m.map(q => dist(q.hue, q.knie) + dist(q.knie, q.fuss)), .8) || 1, schenkel: quantil(m.map(q => dist(q.hue, q.knie)), .8),
      schien: quantil(m.map(q => dist(q.knie, q.fuss)), .8), fusslang: quantil(m.map(q => dist(q.ferse, q.zeh)), .8), rumpf: quantil(m.map(q => dist(q.sch, q.hue)), .8) };
    const wdh = wiederholungen(m.map(q => T.signal(q, x)), T.minHub[L.ansicht]);
    if(!wdh.length) return nein(T.minHub[L.ansicht] > 900 ? 'Diese Übung kann ich nur von der Seite prüfen.' : 'Ich erkenne keine ganze Wiederholung.', T.film);
    const punkte = [], nicht = [...T.fehlt], andere = new Set();
    for(const P of T.punkte){
      if(!P.sicht.includes(L.ansicht)){ andere.add(P.sicht[0]); continue; }
      if(P.teile.some(paar => median(bilder.map(f => sichtbar(f, paar, L.s))) < .5)){ nicht.push(`„${P.titelGut}“ konnte ich nicht prüfen, weil nicht alles gut sichtbar war.`); continue; }
      const schlecht = [];
      wdh.forEach((w, k) => {
        const daten = { oben: m[w.vor], tief: m[w.tief], nach: m[w.nach], alle: m, vonI: w.vor, tiefI: w.tief, nachI: w.nach, aI: w.a, bI: w.b, runter: bilder[w.tief].t - bilder[w.a].t, rauf: bilder[w.b].t - bilder[w.tief].t };
        if(P.test(daten, x)) schlecht.push({ nr: k + 1, t: bilder[P.id === 'strecken' || P.id === 'unten' ? w.nach : w.tief].t });
      });
      /* Ein einzelner Ausreißer in einem langen Satz zählt als Hinweis, nicht als Fehler */
      punkte.push(schlecht.length ? { id: P.id, gut: false, titel: P.titel, text: P.text, wdh: schlecht.map(s => s.nr), t: schlecht[0].t } : { id: P.id, gut: true, titel: P.titelGut });
    }
    if(andere.has('vorn') && L.ansicht !== 'vorn') nicht.push('Ob die Knie nach innen fallen, sehe ich nur von vorn. Film dafür ein zweites Video.');
    if(andere.has('seite') && L.ansicht !== 'seite') nicht.unshift('Für die meisten Punkte brauche ich dich genau von der Seite.');
    if(!punkte.length) return nein('Aus diesem Blickwinkel kann ich nichts sicher prüfen.', T.film);
    return { ok: true, typ, ansicht: L.ansicht, wdh: wdh.length, punkte: punkte.sort((a, b) => a.gut - b.gut), nicht };
  }

  function halten(bilder, m, L){
    if(L.ansicht !== 'seite') return nein('Den Unterarmstütz kann ich nur von der Seite prüfen.', PLANK.film);
    const liegt = m.map((q, i) => ({ q, t: bilder[i].t })).filter(a => a.q.rumpf > 55);
    if(liegt.length < 8) return nein('Ich erkenne keinen gehaltenen Unterarmstütz.', PLANK.film);
    const schritt = (liegt.at(-1).t - liegt[0].t) / (liegt.length - 1) || .1, sek = n => Math.round(n * schritt);
    const tief = liegt.filter(a => linie(a.q) > .07), hoch = liegt.filter(a => linie(a.q) < -.09), gesamt = sek(liegt.length), punkte = [];
    const p = (id, l, gut, titel, text) => punkte.push(l.length > liegt.length * .2 ? { id, gut: false, titel, text: `${text} Betroffen: etwa ${sek(l.length)} von ${gesamt} Sekunden.`, t: l[0].t } : { id, gut: true, titel: gut });
    p('durchhaengen', tief, 'Hüfte hängt nicht durch', 'Hüfte hängt durch', 'Po und Bauch anspannen. Halte lieber kürzer und dafür gerade.');
    p('po_hoch', hoch, 'Po bleibt in der Linie', 'Po ragt nach oben', 'Schultern, Hüfte und Füße sollen eine Linie bilden.');
    return { ok: true, typ: 'plank', ansicht: L.ansicht, sekunden: gesamt, punkte: punkte.sort((a, b) => a.gut - b.gut), nicht: [...PLANK.fehlt] };
  }

  window.KI_TECHNIK = { analysiere, fuer, typen: TYPEN, film: typ => TYPEN[typ]?.film || '', _: { wiederholungen, winkel, lage } };
})();
