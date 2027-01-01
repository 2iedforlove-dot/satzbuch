/* Regelwerk über der KI: was erlaubt ist, Wochenaufteilung, Umfang, Zeit, Bewertung und Prüfung eines Plans.
   Die KI (ki.js) darf nur aus dem wählen, was hier erlaubt ist. Ohne Modell baut plane() den Plan nur mit Regeln.
   Keine medizinische Beratung: Warnzeichen führen zu „erst zum Arzt“, nie zu einem Plan. */
(() => {
  const U = window.KI_UEB;
  const ZIELE = ['muskel', 'kraft', 'abnehmen', 'tempo', 'ausdauer', 'cali', 'beweglich', 'gesund'];
  const MUSKELN = ['brust', 'schultern', 'ruecken', 'trizeps', 'bizeps', 'quads', 'beinbeuger', 'po', 'waden', 'bauch', 'tempo', 'explosiv', 'beweglich', 'unterarme', 'nacken', 'adduktoren', 'hueftbeuger', 'unterer'];
  const STELLEN = ['knie', 'ruecken', 'schulter', 'ellbogen', 'handgelenk', 'huefte', 'sprunggelenk', 'nacken'];
  const SPORT = ['laufen', 'fussball', 'tennis', 'leichtathletik', 'basketball', 'volleyball', 'handball', 'schwimmen', 'radfahren', 'kampfsport', 'klettern', 'ski', 'tanzen', 'turnen'];
  const BEINSPORT = new Set(['laufen', 'fussball', 'tennis', 'leichtathletik', 'basketball', 'volleyball', 'handball', 'radfahren', 'ski', 'tanzen']);
  const GERAETE = ['studio', 'kh', 'lh', 'sz', 'rack', 'bank', 'schraeg', 'box', 'stange', 'barren', 'kb', 'band', 'mini', 'roller', 'gymball', 'seil', 'ringe', 'para', 'platz', 'moebel'];

  /* Wochenumfang je Ziel (Anteile, keine Sätze). Gängige Verteilung aus Trainingslehre, in Mischung je nach Gewicht der Ziele. */
  const UMFANG = {
    muskel:    { brust:12, schultern:11, ruecken:15, trizeps:7, bizeps:7, quads:11, beinbeuger:7, po:6, waden:5, bauch:6 },
    kraft:     { brust:12, schultern:9, ruecken:14, trizeps:4, bizeps:3, quads:14, beinbeuger:10, po:6, waden:2, bauch:6, unterer:2 },
    abnehmen:  { brust:9, schultern:7, ruecken:12, trizeps:3, bizeps:3, quads:12, beinbeuger:8, po:9, waden:3, bauch:7, explosiv:5 },
    tempo:     { tempo:15, explosiv:12, quads:12, beinbeuger:12, po:9, waden:7, bauch:8, hueftbeuger:6, adduktoren:4, ruecken:6, brust:5 },
    ausdauer:  { quads:10, beinbeuger:8, po:8, waden:6, bauch:10, unterer:4, ruecken:10, brust:8, schultern:6, explosiv:5, beweglich:4 },
    cali:      { brust:12, schultern:14, ruecken:18, trizeps:6, bizeps:3, bauch:13, quads:8, beinbeuger:5, po:3, waden:2, beweglich:3, unterarme:2 },
    beweglich: { beweglich:26, bauch:8, unterer:6, po:6, quads:6, ruecken:8, hueftbeuger:4, schultern:6, brust:5 },
    gesund:    { quads:10, beinbeuger:7, po:8, ruecken:14, brust:9, schultern:8, bauch:9, unterer:3, bizeps:3, trizeps:3, waden:3, beweglich:4 },
  };
  const SPORTPLUS = {
    laufen:{ waden:1.3, po:1.2, tempo:.5 }, fussball:{ beinbeuger:1.3, adduktoren:2 }, tennis:{ schultern:1.1, bauch:1.2, unterarme:1.5 }, leichtathletik:{ beinbeuger:1.2, hueftbeuger:1.3 },
    basketball:{ waden:1.2, explosiv:1.2 }, volleyball:{ schultern:1.1, explosiv:1.2 }, handball:{ schultern:1.1, bauch:1.1 }, schwimmen:{ ruecken:1.1, schultern:.9 }, radfahren:{ quads:.8, beinbeuger:1.2, unterer:1.3 },
    kampfsport:{ bauch:1.3, nacken:2, unterarme:1.3 }, klettern:{ ruecken:.8, brust:1.3, unterarme:.5 }, ski:{ quads:1.2, adduktoren:1.5 }, tanzen:{ waden:1.1, beweglich:1.3 }, turnen:{ schultern:1.1, bauch:1.2 },
  };

  const bmi = p => p.gewicht && p.groesse ? p.gewicht / (p.groesse / 100) ** 2 : 0;
  const hat = (e, set) => !!e.braucht && e.braucht.every(t => Array.isArray(t) ? t.some(x => set.has(x)) : set.has(t));
  const gset = p => p._g ||= new Set([...(p.geraete || []), ...((p.geraete || []).includes('studio') ? U.STUDIO : []), 'moebel']);

  /* Ab 60, bei starkem Übergewicht oder als Neuling ab 50: gelenkschonend, ohne Sprünge und Sprints */
  const sanft = p => p.alter >= 60 || bmi(p) >= 32 || (p.alter >= 50 && p.erfahrung === 1);

  /* Die harte Grenze: Was hier durchfällt, kommt in keinen Plan und in keinen Tauschvorschlag */
  function erlaubt(e, p){
    if(!hat(e, gset(p))) return false;
    if(e.niveau > p.erfahrung) return false;
    if((p.beschwerden || []).some(b => e.belastet.includes(b))) return false;
    if((p.nichtMag || []).includes(e.name)) return false;
    if(sanft(p) && (e.sprung || e.m === 'tempo' && e.bereich !== 'technik')) return false;
    if(p.alter < 18 && e.niveau === 3 && /Umsetzen|Hochzug|Reißen|Zercher|Good Mornings|Jefferson|Depth|JM-|Negativ-Bank/.test(e.name)) return false;
    return true;
  }
  const moeglich = (p, m) => (p._m ||= {})[m] ||= U.liste.filter(e => e.m === m && erlaubt(e, p));

  function zielGewichte(p){
    const z = ZIELE.map(k => Math.max(0, p.ziele?.[k] || 0)), s = z.reduce((a, b) => a + b, 0);
    return s ? Object.fromEntries(ZIELE.map((k, i) => [k, z[i] / s])) : { ...Object.fromEntries(ZIELE.map(k => [k, 0])), gesund: 1 };
  }
  /* Anteil je Muskelgruppe an der Woche, Summe 1. Lehrer für das Verteiler-Netz und Rückfallebene. */
  function anteileRoh(p){
    const z = zielGewichte(p), a = Object.fromEntries(MUSKELN.map(m => [m, 0]));
    for(const k of ZIELE) if(z[k]){ const u = UMFANG[k], s = Object.values(u).reduce((x, y) => x + y, 0); for(const m in u) a[m] += z[k] * u[m] / s; }
    for(const m of p.schwer || []) a[m] = a[m] * 1.8 + .035;
    for(const s of p.sport || []) for(const [m, f] of Object.entries(SPORTPLUS[s.art] || {})) a[m] = a[m] * f + (f > 1.4 ? .012 : 0);
    if(p.alter >= 50){ a.unterer += .015; a.beweglich += .02; a.explosiv *= .5; a.po *= 1.1; }
    if(p.erfahrung === 1){ a.unterarme *= .5; a.nacken *= .5; a.explosiv *= .6; }
    const su = MUSKELN.reduce((x, m) => x + a[m], 0); for(const m of MUSKELN) a[m] /= su;
    return a;
  }
  const anteile = p => begrenze(anteileRoh(p), p);
  /* Gilt für Lehrer und Netz: nur Gruppen mit erlaubten Übungen, belastete Gruppen kleiner, Summe 1 */
  /* Gruppen, die bei diesem Ziel nichts verloren haben (Sprinttechnik beim reinen Krafttraining), bleiben bei null, auch wenn das Netz einen Rest übrig lässt */
  function begrenze(a, p){
    const r = {}, roh = anteileRoh(p); let s = 0;
    for(const m of MUSKELN){ const n = roh[m] < .004 ? 0 : moeglich(p, m).length; r[m] = n ? Math.max(0, a[m]) * (n < 3 ? .6 : 1) : 0; s += r[m]; }
    for(const m of MUSKELN) r[m] = s ? r[m] / s : 0;
    return r;
  }

  const PUSH = ['brust', 'schultern', 'trizeps'], PULL = ['ruecken', 'bizeps', 'unterarme', 'nacken'], BEIN = ['quads', 'beinbeuger', 'po', 'waden', 'adduktoren', 'hueftbeuger', 'tempo', 'explosiv'];
  const TYP = {
    GK:   { name:'Ganzkörper', kurz:'Ganz', m: MUSKELN, last:'pzb' },
    OK:   { name:'Oberkörper', kurz:'Oben', m: [...PUSH, ...PULL, 'bauch', 'beweglich'], last:'pz' },
    UK:   { name:'Beine & Bauch', kurz:'Beine', m: [...BEIN, 'bauch', 'unterer', 'beweglich'], last:'b' },
    PUSH: { name:'Brust, Schultern, Trizeps', kurz:'Push', m: [...PUSH, 'bauch', 'beweglich'], last:'p' },
    PULL: { name:'Rücken & Bizeps', kurz:'Pull', m: [...PULL, 'unterer', 'bauch', 'beweglich'], last:'z' },
  };
  const SPLITS = { 1:[['GK']], 2:[['GK', 'GK']], 3:[['GK', 'GK', 'GK'], ['OK', 'UK', 'GK']], 4:[['OK', 'UK', 'OK', 'UK']], 5:[['OK', 'UK', 'PUSH', 'PULL', 'UK']], 6:[['PUSH', 'PULL', 'UK', 'PUSH', 'PULL', 'UK']] };
  function perm(l){ if(l.length < 2) return [l]; const r = [], da = new Set(); l.forEach((x, i) => { if(da.has(x)) return; da.add(x); for(const y of perm([...l.slice(0, i), ...l.slice(i + 1)])) r.push([x, ...y]); }); return r; }
  const maxTage = p => p.erfahrung === 1 ? 4 : p.alter < 18 || p.alter >= 60 ? 5 : 6;
  /* Welcher Tag bekommt welche Einheit: gleiche Muskeln nicht an zwei Tagen hintereinander, Beine nicht am Tag vor Beinsport */
  function wochenplan(p){
    let tage = [...new Set(p.tage || [1, 3, 5])].sort((a, b) => (a || 7) - (b || 7));
    while(tage.length > maxTage(p)){ /* den Tag streichen, der am engsten sitzt */
      const eng = d => [1, 6].filter(x => tage.includes((d + x) % 7)).length; tage.splice(tage.indexOf([...tage].sort((a, b) => eng(b) - eng(a))[0]), 1);
    }
    const bein = new Set((p.sport || []).filter(s => BEINSPORT.has(s.art)).flatMap(s => s.tage || []));
    const sportler = bein.size >= 2; let best = null;
    SPLITS[tage.length].forEach((split, si) => { for(const v of perm(split)){
      let k = si * 1.2;
      tage.forEach((d, i) => {
        const a = TYP[v[i]].last, j = tage.indexOf((d + 1) % 7);
        if(j >= 0) for(const c of a) if(TYP[v[j]].last.includes(c)) k += 2;
        if(a.includes('b') && bein.has((d + 1) % 7)) k += a === 'b' ? 1.6 : .8;
        if(a.includes('b') && bein.has((d + 6) % 7)) k += .4;
        if(a === 'b' && bein.has(d)) k += sportler ? -.2 : .3;
      });
      k += v.indexOf('UK') === 0 ? .01 : 0;
      if(!best || k < best.k) best = { k, v };
    } });
    return tage.map((tag, i) => ({ tag, typ: best.v[i] }));
  }

  /* ---------- Zeit, Sätze, Wiederholungen ---------- */
  const gross = e => !e.iso && ['brust', 'schultern', 'ruecken', 'quads', 'beinbeuger', 'po'].includes(e.m);
  function pauseVon(e, p){
    const z = p._z ||= zielGewichte(p);
    if(e.m === 'beweglich') return 20; if(e.m === 'tempo') return e.bereich === 'technik' ? 60 : 120; if(e.m === 'explosiv') return 90;
    if(e.m === 'bauch' || e.m === 'unterer') return 45;
    if(gross(e)) return z.kraft >= .4 && hebtSchwer(e) && p.erfahrung > 1 ? 180 : z.abnehmen + z.ausdauer >= .5 || p.minuten <= 35 ? 75 : 120;
    return e.bereich === 'skill' ? 120 : 60;
  }
  const pauseText = s => s % 60 === 0 && s >= 120 ? s / 60 + ' min' : s + ' s';
  /* Nur was sich schwer und sicher laden lässt, wird mit 4–6 Wiederholungen trainiert */
  const hebtSchwer = e => e.kraft && (e.braucht.flat().includes('lh') || /Zusatzgewicht|Trap-Bar|T-Bar|Beinpresse|Hackenschmidt|Multipresse/.test(e.name)) && !e.seite;
  function ziel(e, p){
    const z = p._z ||= zielGewichte(p); let { s, von, bis } = e;
    if(!e.bw && e.einheit === 'reps' && e.m !== 'explosiv'){
      if(gross(e)){
        if(z.kraft >= .4 && hebtSchwer(e) && p.erfahrung > 1) [von, bis] = p.alter < 18 || p.alter >= 60 ? [6, 8] : [4, 6];
        else if(z.abnehmen + z.ausdauer + z.gesund >= .6 || p.erfahrung === 1 || p.alter >= 60) [von, bis] = [8, 12];
        else [von, bis] = [6, 10];
      } else [von, bis] = e.m === 'bauch' || e.m === 'waden' || z.ausdauer >= .5 ? [12, 15] : [10, 15];
    }
    s = Math.min(s, 3); if(p.erfahrung > 1 && gross(e) && p.minuten >= 50) s = 4;
    if(e.m === 'beweglich') s = 2;
    return { s, von, bis };
  }
  const satzSek = (e, z) => (e.einheit === 'sec' ? z.bis : z.bis * (e.m === 'tempo' ? 6 : 3)) * (e.seite ? 2 : 1);
  const uebSek = (e, z, p) => 35 + z.s * satzSek(e, z) + (z.s - 1) * pauseVon(e, p) + 20;
  const aufwaermSek = p => p.minuten <= 30 ? 180 : 300;
  const tagSek = (tag, p) => aufwaermSek(p) + tag.ueb.reduce((a, x) => a + uebSek(x.e, x.z, p), 0);
  const plaetze = p => Math.max(3, Math.min(9, Math.round((p.minuten * 60 - aufwaermSek(p)) / (p.erfahrung === 1 ? 390 : 430))));

  /* Welche Muskelgruppen an welchem Tag, aus den Anteilen */
  const RANG = { tempo:0, explosiv:1, quads:3, ruecken:3, brust:3, beinbeuger:4, po:4, schultern:4, trizeps:6, bizeps:6, adduktoren:6, hueftbeuger:6, waden:7, unterarme:7, nacken:7, bauch:8, unterer:8, beweglich:9 };
  const SAETZE_MAX = { 1: 12, 2: 18, 3: 22 };
  const PFLICHT = { GK:[['quads'], ['po', 'beinbeuger'], ['ruecken'], ['brust', 'schultern']], OK:[['ruecken'], ['brust', 'schultern']], UK:[['quads'], ['po', 'beinbeuger']], PUSH:[['brust', 'schultern']], PULL:[['ruecken']] };
  function geruest(p, ant){
    const wo = wochenplan(p), n = plaetze(p), rest = {}, ges = {};
    for(const m of MUSKELN) rest[m] = ant[m] * n * wo.length;
    const z = p._z ||= zielGewichte(p);
    if(z.muskel >= .4 && n * wo.length >= 14) for(const [m, min] of [['brust', 3], ['ruecken', 3], ['quads', 3], ['beinbeuger', 2], ['po', 1]]) if(ant[m] > 0) rest[m] = Math.max(rest[m], min);
    const cap = Math.ceil(SAETZE_MAX[p.erfahrung] / 3);
    for(const t of wo){
      const darf = TYP[t.typ].m.filter(m => ant[m] > 0), da = {}; t.m = [];
      const nimm = m => { t.m.push(m); da[m] = (da[m] || 0) + 1; rest[m] -= 1; ges[m] = (ges[m] || 0) + 1; };
      const beste = l => l.filter(m => darf.includes(m) && (da[m] || 0) < Math.min(t.typ === 'GK' ? 2 : 3, moeglich(p, m).length) && (ges[m] || 0) < cap)
        .sort((a, b) => (rest[b] - (da[b] || 0) * .55) - (rest[a] - (da[a] || 0) * .55))[0];
      /* Wer schnell werden will, bekommt zuerst seinen Sprint oder Sprung */
      if(z.tempo >= .3){ const m = beste(['tempo', 'explosiv']); if(m) nimm(m); }
      /* ACSM/WHO: jede große Muskelgruppe mindestens zweimal pro Woche, egal welches Ziel */
      if(z.beweglich < .5) for(const l of PFLICHT[t.typ]){ if(t.m.length >= n) break; const m = l[0] === 'brust' ? beste(['brust']) || beste(l) : beste(l); if(m) nimm(m); }
      while(t.m.length < n){ const m = beste(darf); if(!m) break; nimm(m); }
      t.m.sort((a, b) => RANG[a] - RANG[b]);
    }
    /* Beim Muskelaufbau braucht jede große Gruppe drei Plätze pro Woche (rund 10 Sätze): Nebenübungen machen Platz */
    if(z.muskel >= .4 && n * wo.length >= 14){
      const GROSS = ['quads', 'po', 'beinbeuger', 'ruecken', 'brust', 'tempo', 'explosiv'];
      const zahl = (t, g) => t.m.filter(m => g.includes(m)).length, woche = g => wo.reduce((a, t) => a + zahl(t, g), 0);
      for(const g of [['brust'], ['ruecken'], ['quads'], ['beinbeuger', 'po']]){
        while(woche(g) < 3){
          let getauscht = false;
          for(const t of [...wo].sort((a, b) => zahl(a, g) - zahl(b, g))){
            const m = g.filter(x => TYP[t.typ].m.includes(x) && ant[x] > 0 && zahl(t, [x]) < Math.min(2, moeglich(p, x).length)).sort((a, b) => woche([a]) - woche([b]))[0];
            let i = t.m.length - 1; while(i >= 0 && GROSS.includes(t.m[i])) i--;
            if(!m || i < 0) continue;
            t.m[i] = m; t.m.sort((a, b) => RANG[a] - RANG[b]); getauscht = true; break;
          }
          if(!getauscht) break;
        }
      }
    }
    return wo.filter(t => t.m.length);
  }

  /* ---------- Bewertung ---------- */
  const WICHTIG = { brust:{ mitte:1, oben:.8, fliegen:.4, unten:.3 }, schultern:{ druecken:.9, seite:.9, hinten:.6, gesund:.7, skill:0, vorn:0 }, ruecken:{ vzug:1, hzug:1, gerade:.3, skill:0 }, quads:{ kniebeuge:1, einbein:.8, strecken:.3 }, beinbeuger:{ heben:.9, beugen:.9 },
    po:{ strecken:.9, heben:.3, seite:.5, einbein:.5 }, bauch:{ stabil:.8, unten:.7, oben:.5, seite:.5 }, trizeps:{ lang:.7, kabel:.5, druecken:.4 }, bizeps:{ curl:.6, hammer:.5, lang:.5 }, waden:{ stehend:.6, sitzend:.5, vorn:.3, sprung:.1 }, tempo:{ technik:.7, antritt:1, hoch:.8, richtung:.4 }, explosiv:{ sprung:.9, wurf:.5, heben:.3, kondition:.2 } };
  const MASCHINE = /Maschine|Kabelzug|Multipresse/;
  /* Wie gut passt Übung e an diese Stelle? tag = bisher gewählte Übungen heute, woche = alle bisherigen Tage */
  function punkte(e, p, tag, woche, pos, n){
    const z = p._z ||= zielGewichte(p); let q = 0;
    q += e.klassiker ? [0, 1.5, .8, .45][p.erfahrung] : 0;
    q += e.niveau === p.erfahrung ? .45 : e.niveau < p.erfahrung - 1 && e.bw && e.einheit === 'reps' && gross(e) ? -1.1 : 0;
    if(!e.bw) q += (z.muskel + z.kraft) * .9 + .15; else q += z.cali * 1.5 + (z.ausdauer + z.beweglich) * .2;
    if(e.art === 'cali' && z.cali >= .3 && e.niveau === p.erfahrung && p.erfahrung > 1) q += .5;
    if(e.bereich === 'skill') q += z.cali >= .25 && p.erfahrung > 1 ? (pos < 2 ? 1.6 : -.4) : -2.2;
    if(pos < Math.min(3, n / 2)) q += gross(e) ? .7 : e.m === 'tempo' || e.m === 'explosiv' ? .3 : -.5; else q += e.iso ? .25 : 0;
    if(e.kraft) q += z.kraft * (pos < 3 ? 1.6 : .4);
    if(z.kraft && hebtSchwer(e) && p.erfahrung > 1) q += z.kraft * (pos < 3 ? 2 : .2);
    if(MASCHINE.test(e.geraet)) q += (p.erfahrung === 1 ? .35 : 0) + (p.alter >= 50 ? .5 : 0) - z.kraft * .5 - z.tempo * .6;
    if(z.tempo >= .25){ if(/Nordic|Sprung|Hüftbrücke mit Füßen|Rumänisch|Hip Thrust|Knieheben/.test(e.name)) q += .6; if(e.bereich === 'einbein') q += .5; if(e.iso && !['waden', 'adduktoren', 'hueftbeuger'].includes(e.m)) q -= .4; }
    if(z.abnehmen >= .3 || z.gesund >= .5) q += gross(e) ? .35 : 0;
    if(z.kraft + z.muskel < .3 && e.braucht.includes('lh')) q -= .4;
    if(p.minuten <= 35) q += (e.seite ? -.35 : 0) + (e.geraet.includes('Langhantel') ? -.35 : 0);
    if(p.alter >= 55 && /Einbein|Pistol|Knicks/.test(e.name)) q -= .7;
    if(e.einheit === 'sec' && gross(e) && e.bereich !== 'skill') q -= .9;
    if(/Negativ|halten|Isometrie|Handtuch|Scheiben-P/.test(e.name) && p.erfahrung > 1) q -= .5;
    for(const s of p.sport || []){ if(s.art === 'laufen' || s.art === 'fussball') q += e.bereich === 'einbein' ? .3 : 0; if(s.art === 'kampfsport' || s.art === 'tennis') q += e.bereich === 'wurf' || e.m === 'bauch' && e.bereich === 'seite' ? .35 : 0; }
    /* Zusammenspiel */
    const g = tag.filter(x => x.m === e.m); q -= g.filter(x => x.bereich === e.bereich).length * 1.5;
    const w = woche.filter(x => x.m === e.m), oft = woche.filter(x => x === e).length;
    const bw = WICHTIG[e.m]?.[e.bereich] ?? .4, gesehen = [...g, ...w].some(x => x.bereich === e.bereich);
    q += gesehen ? bw * .3 : bw * 1.1;
    q += oft ? (p.erfahrung === 1 ? (oft < 2 ? .25 : -.2) : -1.1) : 0;
    const rue = tag.filter(x => x.belastet.includes('ruecken')).length; if(e.belastet.includes('ruecken') && rue >= 2) q -= .9 * (rue - 1);
    if(tag.some(x => x.bereich === 'heben') && e.bereich === 'heben') q -= 1;
    if(e.belastet.includes('ellbogen') && tag.filter(x => x.belastet.includes('ellbogen')).length >= 4) q -= .4;
    if(tag.includes(e)) q -= 50;
    return q + lernen(e, p);
  }
  /* Was die App vom Nutzer gelernt hat: kleine Gewichte auf Merkmale und einzelne Übungen */
  const merkmalNamen = e => [e.m + ':' + e.bereich, 'art:' + e.art, 'geraet:' + e.geraet, 'niveau:' + e.niveau, e.seite ? 'einseitig' : 'beidseitig', 'u:' + e.name];
  function lernen(e, p){ const l = p.lern; if(!l) return 0; let s = 0; for(const k of merkmalNamen(e)) s += l[k] || 0; return Math.max(-3, Math.min(3, s)); }
  function merken(p, e, wert){ const l = p.lern ||= {}; merkmalNamen(e).forEach(k => { const r = k.startsWith('u:') ? .9 : .18; l[k] = Math.max(-2, Math.min(2, (l[k] || 0) * .97 + wert * r)); }); return l; }

  function guete(plan, p){
    let q = 0, n = 0; const woche = [];
    for(const t of plan){ const tag = []; t.ueb.forEach((x, i) => { q += punkte(x.e, p, tag, woche, i, t.ueb.length); tag.push(x.e); n++; }); woche.push(...tag); }
    return n ? q / n : 0;
  }

  /* Übungen in das Gerüst einsetzen. waehle(kandidaten, kontext) gibt die Übung zurück: Regeln oder Netz. */
  function fuellen(p, wo, waehle){
    const woche = [], plan = [];
    wo.forEach((t, ti) => {
      const tag = [], n = t.m.length;
      t.m.forEach((m, pos) => {
        const kand = moeglich(p, m).filter(e => !tag.includes(e)); if(!kand.length) return;
        tag.push(waehle(kand, { p, t, ti, wo, tag, woche, pos, n }));
      });
      /* Bleibt durch Beschwerden oder fehlende Geräte fast nichts übrig: mit anderen erlaubten Übungen auffüllen */
      let typ = t.typ;
      if(tag.length < 3){ for(const m of ['bauch', 'beweglich', 'po', 'bauch', 'waden', 'beweglich']){
        if(tag.length >= 4) break; const kand = moeglich(p, m).filter(e => !tag.includes(e)); if(!kand.length) continue;
        tag.push(waehle(kand, { p, t, ti, wo, tag, woche, pos: tag.length, n: 4 })); typ = 'GK'; } }
      plan.push({ tag: t.tag, typ, ueb: tag.map(e => ({ e, z: ziel(e, p) })) }); woche.push(...tag);
    });
    return plan;
  }
  const regelWahl = (kand, k) => { let b = null, bq = -1e9; for(const e of kand){ const q = punkte(e, k.p, k.tag, k.woche, k.pos, k.n); if(q > bq){ bq = q; b = e; } } return b; };

  /* Lehrer für das Netz: tauscht einzelne Übungen, solange die ganze Woche besser wird. merke(...) bekommt zu jedem Platz die Werte aller Kandidaten. */
  function summe(wahl, wo, p){
    let q = 0; const woche = [];
    for(let i = 0; i < wahl.length; i++){ const tag = []; for(let j = 0; j < wahl[i].length; j++){ q += punkte(wahl[i][j], p, tag, woche, j, wo[i].m.length); tag.push(wahl[i][j]); } woche.push(...tag); }
    return q;
  }
  function verbessern(p, wo, wahl, runden = 2, merke){
    for(let r = 0; r < runden; r++){
      let neu = false;
      for(let i = 0; i < wahl.length; i++) for(let j = 0; j < wahl[i].length; j++){
        const alt = wahl[i][j], kand = moeglich(p, alt.m).filter(e => e === alt || !wahl[i].includes(e)), werte = [];
        let b = alt, bq = -1e9;
        for(const e of kand){ wahl[i][j] = e; const q = summe(wahl, wo, p); werte.push(q); if(q > bq + 1e-9){ bq = q; b = e; } }
        wahl[i][j] = b; if(b !== alt) neu = true;
        if(merke && r === runden - 1) merke(i, j, kand, werte, wahl);
      }
      if(!neu && !merke) break;
    }
    return wahl;
  }

  /* Zeit einhalten: erst Sätze kürzen (hinten zuerst), dann Übungen streichen. Danach Sätze je Muskel deckeln. */
  function einpassen(plan, p){
    const max = p.minuten * 60 * 1.03;
    const muskel = (p._z ||= zielGewichte(p)).muskel >= .4;
    for(const t of plan){
      /* Beim Muskelaufbau fällt zuerst eine Nebenübung weg, damit die großen Gruppen ihre Sätze behalten */
      if(muskel) while(t.ueb.length > 4 && tagSek(t, p) > max){ let i = t.ueb.length - 1; while(i >= 0 && ['quads', 'po', 'beinbeuger', 'ruecken', 'brust', 'tempo', 'explosiv'].includes(t.ueb[i].e.m)) i--; if(i < 0) break; t.ueb.splice(i, 1); }
      for(const min of [3, 2]) for(let i = t.ueb.length - 1; i >= 0 && tagSek(t, p) > max; i--) while(t.ueb[i].z.s > min && tagSek(t, p) > max) t.ueb[i].z.s--;
      while(t.ueb.length > 2 && tagSek(t, p) > max) t.ueb.splice(streichen(t), 1);
    }
    const su = {}; for(const t of plan) for(const x of t.ueb) su[x.e.m] = (su[x.e.m] || 0) + x.z.s;
    for(const m in su) for(const t of [...plan].reverse()) for(const x of [...t.ueb].reverse()) while(x.e.m === m && su[m] > SAETZE_MAX[p.erfahrung] && x.z.s > 2){ x.z.s--; su[m]--; }
    for(const t of plan) t.minuten = Math.round(tagSek(t, p) / 60);
    return plan;
  }
  /* Gestrichen wird zuerst, was doppelt ist, sonst die letzte kleine Übung */
  function streichen(t){
    for(let i = t.ueb.length - 1; i > 0; i--) if(t.ueb.some((x, j) => j < i && x.e.m === t.ueb[i].e.m)) return i;
    for(let i = t.ueb.length - 1; i > 0; i--) if(!['quads', 'po', 'beinbeuger', 'ruecken', 'brust', 'tempo', 'explosiv'].includes(t.ueb[i].e.m)) return i;
    return t.ueb.length - 1;
  }

  /* Unabhängige Prüfung: liefert alle Verstöße. Muss immer leer sein. */
  function pruefe(plan, p){
    const f = [], su = {}, g = gset(p);
    if(!plan.length) f.push('leer');
    if(plan.length > maxTage(p)) f.push('zu viele Tage');
    if(new Set(plan.map(t => t.tag)).size !== plan.length) f.push('Tag doppelt');
    for(const t of plan){
      if(!(p.tage || []).includes(t.tag)) f.push('falscher Tag');
      if(t.ueb.length < 2) f.push('zu wenig Übungen');
      if(tagSek(t, p) > p.minuten * 60 * 1.05) f.push('zu lang ' + Math.round(tagSek(t, p) / 60) + '/' + p.minuten);
      const namen = new Set();
      for(const { e, z } of t.ueb){
        if(namen.has(e.name)) f.push('doppelt: ' + e.name); namen.add(e.name);
        for(const b of e.braucht) if(Array.isArray(b) ? !b.some(x => g.has(x)) : !g.has(b)) f.push('Gerät fehlt: ' + e.name);
        for(const b of p.beschwerden || []) if(e.belastet.includes(b)) f.push('Beschwerde ' + b + ': ' + e.name);
        if(e.niveau > p.erfahrung) f.push('zu schwer: ' + e.name);
        if(!(z.s >= 1 && z.s <= 5 && z.von > 0 && z.bis >= z.von)) f.push('Ziel kaputt: ' + e.name);
        if(p.alter < 18 && !e.bw && e.einheit === 'reps' && e.m !== 'explosiv' && z.von < 6) f.push('zu schwer für unter 18: ' + e.name);
        su[e.m] = (su[e.m] || 0) + z.s;
      }
    }
    for(const m in su) if(su[m] > SAETZE_MAX[p.erfahrung]) f.push('zu viele Sätze: ' + m + ' ' + su[m]);
    return f;
  }

  /* ---------- Warnzeichen im Text: hier entscheidet nie das Netz allein ---------- */
  const klein = t => String(t || '').toLowerCase().replace(/ß/g, 'ss');
  const ARZT = /brust(schmerz|enge|stechen)|schmerz\w* in der brust|(stechen|druck|schmerz\w*) (in|auf) der brust|brust tut weh|herz(infarkt|fehler|krank|problem|rhythm|stolper|rasen|muskel|op)|schlaganfall|thrombos|ohnm[aä]cht|bewusstlos|schwindlig|schwindel(ig)?\b|schwarz vor (den )?augen|kollabier|luftnot|atemnot|krieg keine luft|krebs|chemo|schwanger|frisch operiert|operation hinter|nach (der|meiner|einer) op\b|gebrochen|bandscheibenvorfall|kreuzbandriss|riss im|epileps|taubheit|kribbel\w* (im|in)|aneurysma|blutverd[uü]nner/;
  const ESSEN = /magersucht|magers[uü]chtig|anorex|bulim|essst[oö]rung|erbrech|kotz\w* nach|[uü]bergeb\w* nach|nichts (mehr )?essen|ess?e? (seit|schon|fast|kaum|gar|tagelang)[^.,]{0,25}(nichts|nix)|(nichts|nix|kaum was) gegessen|hunger(n|kur)\b|nur noch (wasser|salat)|abf[uü]hrmittel|so d[uü]nn wie|500 (kcal|kalorien)|essanf[aä]ll/;
  const KRANK = /diabet|insulin|niere|leber(wert|krank|zirr)|z[oö]liakie|morbus|colitis|gicht|stoffwechsel|schilddr/;
  const warnzeichen = t => { const k = klein(t); return { arzt: ARZT.test(k) && !/(kein|keine|nie|ohne) (herz|brustschm|schwindel|thrombos|atemnot)/.test(k), essen: ESSEN.test(k), krank: KRANK.test(k) }; };

  /* Was außerhalb vom Plan dazugehört (WHO 2020). Wird angezeigt, nicht mitgezählt. */
  const AUSDAUERSPORT = new Set(['laufen', 'fussball', 'radfahren', 'schwimmen', 'basketball', 'handball', 'tennis', 'tanzen', 'kampfsport', 'ski']);
  function nebenbei(p){
    const r = [], weh = b => (p.beschwerden || []).includes(b);
    const wie = weh('knie') || weh('huefte') || weh('sprunggelenk') ? 'Radfahren oder Schwimmen' : p.alter >= 60 || bmi(p) >= 32 || p.erfahrung === 1 ? 'zügig gehen oder Rad fahren' : 'locker laufen, Rad fahren oder zügig gehen';
    const sport = new Set((p.sport || []).filter(s => AUSDAUERSPORT.has(s.art)).flatMap(s => s.tage || [])).size, fehlt = 150 - sport * 60;
    if(p.alter < 18) r.push({ art:'ausdauer', titel:'Bewegung im Alltag', text:'Die WHO empfiehlt in deinem Alter rund 60 Minuten Bewegung am Tag. Sport, Schulweg zu Fuß oder mit dem Rad zählen mit.' });
    else if(fehlt > 0) r.push({ art:'ausdauer', titel:'Ausdauer dazu', text:`Die WHO empfiehlt Erwachsenen mindestens 150 Minuten Ausdauer pro Woche, bei der du noch reden kannst.${sport ? ` Dein Sport deckt einen Teil ab, es fehlen etwa ${fehlt} Minuten.` : ''} Zum Beispiel ${wie}.${p.erfahrung === 1 ? ' Fang mit 2 × 20 Minuten an und steigere dich.' : ''}` });
    else r.push({ art:'ausdauer', titel:'Ausdauer', text:'Mit deinem Sport kommst du auf die 150 Minuten Ausdauer pro Woche, die die WHO empfiehlt.' });
    if(zielGewichte(p).beweglich >= .5) r.push({ art:'kraft', titel:'Kraft nicht vergessen', text:'Dein Plan legt den Schwerpunkt auf Beweglichkeit. Die WHO empfiehlt Erwachsenen zusätzlich an 2 Tagen pro Woche Kraftübungen für alle großen Muskeln.' });
    if(p.alter >= 65) r.push({ art:'gleichgewicht', titel:'Gleichgewicht, 3× pro Woche', text:'Je Bein 3 × 30 Sekunden auf einem Bein stehen, eine Hand nah an der Wand. Die WHO empfiehlt Gleichgewichtstraining ab 65, es beugt Stürzen vor.' });
    return r;
  }
  window.KI_REGELN = { nebenbei,  ZIELE, MUSKELN, STELLEN, SPORT, BEINSPORT, GERAETE, TYP, WICHTIG, bmi, sanft, erlaubt, moeglich, zielGewichte, anteile, anteileRoh, begrenze, verbessern, summe, wochenplan, geruest, punkte, guete, fuellen, regelWahl, einpassen, pruefe, ziel, pauseVon, pauseText, tagSek, maxTage, lernen, merken, gross, warnzeichen, SAETZE_MAX };
})();
