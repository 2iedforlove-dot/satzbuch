/* Regeln für den Essensplan: was erlaubt ist, wie viel man braucht, Wochenplan, Einkaufsliste, Prüfung.
   Allergien sind harte Sperren. Unter 18 gibt es kein Abnehmziel und keine Kalorienzahlen. Keine medizinische Beratung. */
(() => {
  const { liste: G, zutaten: Z } = window.GERICHTE, R = window.KI_REGELN;
  const ALLERGENE = { gluten:'Gluten', milch:'Milch & Laktose', ei:'Ei', nuesse:'Nüsse', erdnuss:'Erdnuss', soja:'Soja', fisch:'Fisch', krebstiere:'Krebstiere', sesam:'Sesam', sellerie:'Sellerie', senf:'Senf', sulfite:'Sulfite' };
  const DIAET = { alles:'Alles', ohneschwein:'Kein Schwein', pesce:'Fisch, kein Fleisch', veg:'Vegetarisch', vegan:'Vegan' };
  const ROT = /^(rindhack|rind|schwein|schinken)$/, HUELSE = /^(linsen|rlinsen|kicher|kidney|wbohne|sbohne|tofu|edamame)$/, FISCH = /^(lachs|thun|seelachs|forelle|garnele)$/;
  const QUELLE = /^(huhn|keule|pute|putehack|rindhack|rind|schwein|schinken|lachs|thun|seelachs|forelle|garnele|linsen|rlinsen|kicher|kidney|wbohne|sbohne|tofu|edamame|ei|skyr|huetten|feta|ricotta|mozz)$/;
  G.forEach((g, i) => { g.i = i; g.quelle = g.z.filter(x => QUELLE.test(x[0])).sort((a, b) => b[1] - a[1])[0]?.[0] || ''; g.rot = g.z.some(x => ROT.test(x[0])); g.huelse = g.z.some(x => HUELSE.test(x[0])); g.istFisch = g.z.some(x => FISCH.test(x[0])); });
  const E = p => p.essen ||= {};

  /* Wie viel? Erwachsene: Grundumsatz nach Mifflin-St Jeor mal Aktivität. Unter 18 oder ohne Angaben: nur Portionsgröße. */
  function bedarf(p){
    const einheiten = (p.tage || []).length + (p.sport || []).reduce((a, s) => a + (s.tage || []).length, 0), m = p.geschlecht === 'm', w = p.geschlecht === 'w', b = R.bmi(p), z = R.zielGewichte(p);
    if(p.alter < 18) return { zahlen: false, faktor: (m ? 1.35 : 1.15) + (einheiten >= 4 ? .1 : 0), art: 'jung' };
    if(!p.gewicht || !p.groesse || E(p).ohneZahlen) return { zahlen: false, faktor: (m ? 1.25 : w ? 1 : 1.1) + (einheiten >= 4 ? .1 : 0), art: 'ohne' };
    const grund = 10 * p.gewicht + 6.25 * p.groesse - 5 * p.alter + (m ? 5 : w ? -161 : -78), umsatz = grund * (1.35 + Math.min(einheiten, 8) * .045);
    let kcal = umsatz, art = 'halten';
    if(b < 18.5){ kcal = umsatz * 1.1; art = 'untergewicht'; }
    else if(z.abnehmen >= .3 && b >= 21){ kcal = Math.min(umsatz, Math.max(umsatz * (p.alter >= 65 || b < 24 ? .92 : .85), grund, m ? 1700 : w ? 1500 : 1600)); art = kcal < umsatz * .99 ? 'abnehmen' : 'halten'; }
    else if(z.muskel + z.kraft >= .5 && b < 27){ kcal = umsatz * 1.08; art = 'aufbau'; }
    kcal = Math.round(Math.min(kcal, 4200) / 50) * 50;
    const eiweiss = Math.round(Math.min(p.gewicht, 27 * (p.groesse / 100) ** 2) * (z.muskel + z.kraft + z.abnehmen >= .5 ? 1.7 : 1.3) / 5) * 5;
    return { zahlen: true, kcal, eiweiss, grund: Math.round(grund), umsatz: Math.round(umsatz), art, faktor: 1 };
  }

  const DIAETOK = { alles: () => true, ohneschwein: a => a !== 'schwein', pesce: a => a === 'fisch', veg: () => false, vegan: () => false };
  function erlaubtEssen(g, p, zeitEgal){
    const e = E(p), d = e.diaet || 'alles';
    if(g.allergene.some(a => (e.allergien || []).includes(a))) return false;
    if(!g.fleisch.every(DIAETOK[d]) || d === 'vegan' && !g.vegan) return false;
    if(g.z.some(x => (e.nichtMag || []).includes(x[0])) || (e.nichtGericht || []).includes(g.name)) return false;
    if(e.ofen === false && g.ofen) return false;
    return zeitEgal || g.art !== 'h' || g.min <= (e.zeit || 60);
  }
  /* Zeit wird notfalls gelockert, Allergien und Ernährungsweise nie */
  const moeglich = (p, art) => { const l = G.filter(g => g.art === art && erlaubtEssen(g, p)); return l.length >= 3 ? l : G.filter(g => g.art === art && erlaubtEssen(g, p, true)); };

  /* Wie gut passt Gericht g? bisher = schon geplante Gerichte der Woche, heute = davon am selben Tag */
  function punkteEssen(g, p, heute, bisher){
    const z = p._z ||= R.zielGewichte(p), e = E(p), d = e.diaet || 'alles'; let q = 0;
    const jeKcal = g.e / g.kcal * 100, ballast = g.b / g.kcal * 100;
    q += Math.min(jeKcal, 9) * (.12 + .28 * (z.muskel + z.kraft) + .25 * z.abnehmen) + Math.min(ballast, 2.5) * (.3 + .4 * (z.abnehmen + z.gesund));
    q += g.k / g.kcal * 100 * .06 * (z.ausdauer + z.tempo);
    q -= Math.max(0, g.min - 15) * (e.zeit && e.zeit <= 20 ? .05 : .012);
    q -= g.preis * (e.budget === 'klein' ? .7 : .12);
    if(z.abnehmen >= .3 && p.alter >= 18) q -= Math.max(0, g.kcal - (g.art === 'h' ? 620 : g.art === 'f' ? 470 : 200)) * .003;
    if(z.muskel >= .4 && g.art === 's') q += g.e * .03;
    if(g.huelse) q += .35; if(g.istFisch && d !== 'veg') q += bisher.filter(x => x.istFisch).length < 2 ? .5 : -.5;
    if(g.rot) q -= bisher.filter(x => x.rot).length >= 2 ? 1.5 : .1;
    if(g.mit && g.art === 'h') q += .2;
    const gleich = bisher.filter(x => x === g).length; q -= gleich * (g.art === 'h' ? 3.2 : g.art === 'f' ? 1 : 1.2);
    if(g.quelle) q -= bisher.slice(-4).filter(x => x.quelle === g.quelle && x.art === g.art).length * .8 + heute.filter(x => x.quelle === g.quelle).length * .9;
    /* gekaufte Zutaten aufbrauchen */
    let teil = 0; for(const [id] of g.z) if(/Gemüse|Kühlregal|Brot|Obst/.test(Z[id].abt) && bisher.some(x => x !== g && x.z.some(y => y[0] === id))) teil++;
    q += Math.min(teil, 4) * .12;
    for(const [id] of g.z) q += Math.max(-1.5, Math.min(1.5, e.lern?.['z:' + id] || 0)) * .4;
    return q + Math.max(-3, Math.min(3, e.lern?.['g:' + g.name] || 0));
  }
  const regelWahl = (kand, k) => { let b = null, bq = -1e9; for(const g of kand){ const q = punkteEssen(g, k.p, k.heute, k.bisher); if(q > bq){ bq = q; b = g; } } return b; };
  function merkenEssen(p, g, wert){ const l = E(p).lern ||= {}; l['g:' + g.name] = Math.max(-3, Math.min(3, (l['g:' + g.name] || 0) + wert)); for(const [id] of g.z) l['z:' + id] = Math.max(-2, Math.min(2, (l['z:' + id] || 0) * .97 + wert * .12)); }

  /* Woche ab Montag. Abends wird gekocht; passt ein Gericht zum Mitnehmen, gibt es den Rest am nächsten Mittag. */
  function plaetzeWoche(p){ const l = []; for(let t = 0; t < 7; t++) for(const [art, mahl] of [['f', 'frueh'], ['h', 'mittag'], ['s', 'snack'], ['h', 'abend']]) l.push({ t, art, mahl }); return l; }
  function wocheEssen(p, waehle = regelWahl){
    const tage = Array.from({ length: 7 }, () => ({})), bisher = [], kand = { f: moeglich(p, 'f'), h: moeglich(p, 'h'), s: moeglich(p, 's') }, vor = E(p).vorkochen !== false;
    for(const { t, art, mahl } of plaetzeWoche(p)){
      const gestern = t ? tage[t - 1].abend : null, heute = Object.values(tage[t]).filter(Boolean).map(x => x.g);
      if(vor && mahl === 'mittag' && gestern && gestern.g.mit && !gestern.rest && t % 7 !== 6){ tage[t].mittag = { g: gestern.g, rest: true }; continue; }
      if(!kand[art].length) continue;
      const g = waehle(kand[art], { p, t, mahl, heute, bisher, vor }); tage[t][mahl] = { g }; bisher.push(g);
    }
    return portionen(tage, p);
  }
  const MAHL = ['frueh', 'mittag', 'snack', 'abend'];
  const halb = x => Math.round(x * 20) / 20;
  function portionen(tage, p){
    const b = bedarf(p);
    for(const t of tage){
      const da = MAHL.filter(m => t[m]), su = da.reduce((a, m) => a + t[m].g.kcal, 0); if(!su) continue;
      const f = halb(Math.max(.75, Math.min(1.8, b.zahlen ? b.kcal / su : b.faktor)));
      for(const m of da) t[m].f = f;
      if(b.zahlen){ t.kcal = Math.round(su * f / 10) * 10; t.e = Math.round(da.reduce((a, m) => a + t[m].g.e, 0) * f); }
    }
    return { tage, bedarf: b };
  }
  /* Einkaufsliste: Mengen aller Mahlzeiten, nach Abteilung. Stück nur, wo man Stück kauft. */
  function einkauf(woche, personen = 1){
    const s = {}; for(const t of woche.tage) for(const m of MAHL) if(t[m]) for(const [id, g] of t[m].g.z) s[id] = (s[id] || 0) + g * t[m].f * personen;
    const abt = {}; for(const id in s) (abt[Z[id].abt] ||= []).push({ id, name: Z[id].name, g: Math.round(s[id]), stueck: Z[id].stueck && Z[id].abt !== 'Brot' ? Math.ceil(s[id] / Z[id].stueck - .15) || 1 : 0 });
    for(const a in abt) abt[a].sort((x, y) => x.name.localeCompare(y.name, 'de')); return abt;
  }
  const kosten = woche => woche.tage.reduce((a, t) => a + MAHL.reduce((b, m) => b + (t[m] ? t[m].g.preis * t[m].f : 0), 0), 0);

  /* Unabhängige Prüfung über die Zutaten selbst */
  function pruefeEssen(woche, p){
    const f = [], e = E(p), b = woche.bedarf, d = e.diaet || 'alles';
    const TIER = { huhn:1, keule:1, pute:1, putehack:1, rindhack:1, rind:1, schwein:1, schinken:1 }, WEITER = { ei:1, milch:1, joghurt:1, skyr:1, huetten:1, gouda:1, mozz:1, feta:1, hart:1, frisch:1, ricotta:1, rahm:1, butter:1, honig:1, schoko:1, pesto:1, gfbrot:1 };
    for(const t of woche.tage) for(const m of MAHL){ const x = t[m]; if(!x) continue;
      for(const [id] of x.g.z){
        for(const a of Z[id].allergene) if((e.allergien || []).includes(a)) f.push('Allergie ' + a + ': ' + x.g.name);
        if((d === 'veg' || d === 'vegan' || d === 'pesce') && TIER[id] || (d === 'veg' || d === 'vegan') && FISCH.test(id) || d === 'vegan' && WEITER[id] || d === 'ohneschwein' && /^(schwein|schinken)$/.test(id)) f.push('Ernährung ' + d + ': ' + x.g.name);
        if((e.nichtMag || []).includes(id)) f.push('mag ich nicht: ' + x.g.name);
      }
      if(!(x.f >= .75 && x.f <= 1.8)) f.push('Portion ' + x.f);
    }
    if(p.alter < 18 && (b.zahlen || woche.tage.some(t => t.kcal) || b.faktor < 1)) f.push('Kalorien unter 18');
    if(b.zahlen){
      const u = R.bmi(p); if(b.kcal < b.grund - 50) f.push('unter Grundumsatz');
      if(b.kcal < b.umsatz * .8) f.push('Defizit zu groß'); if(u < 18.5 && b.kcal < b.umsatz - 25) f.push('Defizit bei Untergewicht');
      if(b.kcal < (p.geschlecht === 'm' ? 1700 : 1500) && b.kcal < b.umsatz - 50) f.push('unter Untergrenze');
    }
    return f;
  }
  window.KI_ESSEN = { ALLERGENE, DIAET, MAHL, bedarf, erlaubtEssen, moeglich, punkteEssen, regelWahl, merkenEssen, wocheEssen, portionen, einkauf, kosten, pruefeEssen };
})();
