/* Die eigene KI von Satzbuch: rechnet die selbst trainierten Netze aus ki/modell.bin direkt im Handy, ohne Server und ohne Bibliothek.
   Vier Netze: Versteher (Text → Ziele, Muskeln, Sport, Beschwerden), Verteiler (Woche auf Muskeln), Übungswähler, Gerichtewähler.
   Die Merkmale werden hier UND beim Training (ki/training/daten.js) mit denselben Funktionen gebaut. Wer sie ändert, muss neu trainieren.
   Über allem stehen regeln.js und essen.js. Fehlt das Modell, planen die Regeln allein. */
(() => {
  const R = window.KI_REGELN, U = window.KI_UEB, S = window.KI_ESSEN;
  let N = null;

  /* ---------- Merkmale ---------- */
  const eins = (l, x) => l.map(y => y === x ? 1 : 0), viele = (l, set) => l.map(y => set.includes(y) ? 1 : 0);
  const BER = [...new Set(U.liste.map(e => e.bereich))].sort();
  function profilM(p){
    if(p._pm) return p._pm;
    const z = p._z ||= R.zielGewichte(p), g = p.geraete || [], alle = [...g, ...(g.includes('studio') ? U.STUDIO : [])];
    return p._pm = [...R.ZIELE.map(k => z[k]), ...viele(R.MUSKELN, p.schwer || []), (p.alter - 35) / 20, +(p.alter < 18), +(p.alter >= 50), +(p.alter >= 60), ...eins([1, 2, 3], p.erfahrung), p.minuten / 60,
      ...viele(R.GERAETE, alle), ...viele(R.STELLEN, p.beschwerden || []), ...viele(R.SPORT, (p.sport || []).map(s => s.art)), (p.tage || []).length / 6, +(R.bmi(p) >= 30)];
  }
  const uebM = U.liste.map(e => { const b = (e.braucht || []).flat(); return [...eins(R.MUSKELN, e.m), ...eins(BER, e.bereich), +(e.art === 'cali'), +/Maschine|Kabelzug|Multipresse/.test(e.geraet), +b.includes('lh'), +b.includes('kh'), +(b.includes('band') || b.includes('mini')), +!b.length,
    ...eins([1, 2, 3], e.niveau), +e.iso, +e.kraft, +e.klassiker, +e.seite, +(e.einheit === 'sec'), +e.bw, +e.sprung, +R.gross(e), ...viele(R.STELLEN, e.belastet)]; });
  function lageM(e, k){
    const g = k.tag.filter(x => x.m === e.m), w = k.woche.filter(x => x.m === e.m), oft = k.woche.filter(x => x === e).length, rue = k.tag.filter(x => x.belastet.includes('ruecken')).length, da = new Set([...g, ...w].map(x => x.bereich));
    const heute = k.t.m.slice(k.pos + 1).filter(m => m === e.m).length, spaeter = k.wo.slice(k.ti + 1).reduce((a, t) => a + t.m.filter(m => m === e.m).length, 0);
    return [g.filter(x => x.bereich === e.bereich).length, g.length / 2, +da.has(e.bereich), da.size / 3, Math.min(oft, 3), +(oft > 0), rue / 3, +(rue >= 2 && e.belastet.includes('ruecken')), +(e.bereich === 'heben' && k.tag.some(x => x.bereich === 'heben')),
      +(e.belastet.includes('ellbogen') && k.tag.filter(x => x.belastet.includes('ellbogen')).length >= 4), k.pos / k.n, +(k.pos < 2), +(k.pos < Math.min(3, k.n / 2)), +(k.pos < 3), heute / 2, spaeter / 4, k.n / 9, k.ti / 6, w.length / 6];
  }
  const essM = p => { if(p._em) return p._em; const z = p._z ||= R.zielGewichte(p), e = p.essen || {}, d = e.diaet || 'alles'; return p._em = [...R.ZIELE.map(k => z[k]), ...eins(Object.keys(S.DIAET), d), ...viele(Object.keys(S.ALLERGENE), e.allergien || []), (e.zeit || 60) / 60, +(e.budget === 'klein'), +(e.ofen === false), +(e.vorkochen !== false), +(p.alter < 18)]; };
  const QU = [...new Set(window.GERICHTE.liste.map(g => g.quelle))].sort(), ZUT = window.GERICHTE.zutaten;
  const gerM = window.GERICHTE.liste.map(g => [...eins(['f', 'h', 's'], g.art), g.kcal / 500, g.e / g.kcal * 12, g.b / g.kcal * 40, g.k / g.kcal * 7, g.f / g.kcal * 15, g.min / 30, g.preis / 2, +g.mit, +g.ofen, +g.kalt, +g.vegan, +g.veg, +g.huelse, +g.istFisch, +g.rot, ...eins(QU, g.quelle)]);
  const frisch = g => g._fr ||= g.z.map(x => x[0]).filter(id => /Gemüse|Kühlregal|Brot|Obst/.test(ZUT[id].abt));
  function lageE(g, k){
    const b = k.bisher, l4 = b.slice(-4); let teil = 0; for(const id of frisch(g)) if(b.some(x => x !== g && x.z.some(y => y[0] === id))) teil++;
    const gl = b.filter(x => x === g).length;
    return [Math.min(gl, 3), +(gl > 0), g.quelle ? l4.filter(x => x.quelle === g.quelle && x.art === g.art).length / 2 : 0, g.quelle ? k.heute.filter(x => x.quelle === g.quelle).length : 0, b.filter(x => x.istFisch).length / 2, +(b.filter(x => x.istFisch).length >= 2 && g.istFisch), b.filter(x => x.rot).length / 2, +(b.filter(x => x.rot).length >= 2 && g.rot), Math.min(teil, 4) / 4, k.t / 6, +(k.mahl === 'abend'), b.length / 24];
  }

  /* ---------- Rechnen ---------- */
  function lesen(buf){
    const dv = new DataView(buf); if(dv.getUint32(0, true) !== 0x314b4253) throw new Error('kein Satzbuch-Modell');
    const hl = dv.getUint32(4, true), kopf = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, hl))), start = 8 + hl, W = {};
    for(const t of kopf.teile){
      const n = t.form.reduce((a, b) => a * b, 1), o = start + t.ab, a = new Float32Array(n);
      if(t.typ === 'f'){ for(let i = 0; i < n; i++) a[i] = dv.getFloat32(o + i * 4, true); }
      else { const z = t.form[0], sp = n / z, q = new Int8Array(buf, o + z * 4, n); for(let i = 0; i < z; i++){ const s = dv.getFloat32(o + i * 4, true); for(let j = 0; j < sp; j++) a[i * sp + j] = q[i * sp + j] * s; } }
      W[t.name] = { a, form: t.form };
    }
    return { W, kopf };
  }
  /* voll verbundene Schicht: W[aus][ein] * x + b, danach optional ReLU */
  function schicht(n, x, relu = true){
    const w = N.W[n + '.weight'], b = N.W[n + '.bias'].a, [aus, ein] = w.form, y = new Float32Array(aus); if(x.length !== ein) throw new Error(`${n}: ${x.length} statt ${ein} Merkmale`);
    for(let i = 0; i < aus; i++){ let s = b[i]; const o = i * ein; for(let j = 0; j < ein; j++) s += w.a[o + j] * x[j]; y[i] = relu && s < 0 ? 0 : s; }
    return y;
  }
  /* erste Schicht der Wähler ist in drei Teile zerlegt: Profil und Übung werden nur einmal gerechnet */
  function waehler(netz, pm, stat, dyn, id, cacheP, cacheE){
    const a = cacheP[netz] ||= schicht(netz + '.profil', pm, false), b = cacheE[id] ||= (() => { const s = schicht(netz + '.ding', stat, false), e = N.W[netz + '.eigen.weight'], d = e.form[1]; for(let i = 0; i < d; i++) s[i] += e.a[id * d + i]; return s; })(), c = schicht(netz + '.lage', dyn, false);
    const h = new Float32Array(a.length); for(let i = 0; i < h.length; i++){ const s = a[i] + b[i] + c[i]; h[i] = s > 0 ? s : 0; }
    return schicht(netz + '.aus', schicht(netz + '.mitte', h), false)[0];
  }
  const cU = [], cG = [];
  const netzU = (e, k) => waehler('ueb', profilM(k.p), uebM[e.i], lageM(e, k), e.i, k.p._c ||= {}, cU) + R.lernen(e, k.p);
  function netzG(g, k){
    const l = k.p.essen?.lern; let q = waehler('ger', essM(k.p), gerM[g.i], lageE(g, k), g.i, k.p._c ||= {}, cG);
    if(l){ q += Math.max(-3, Math.min(3, l['g:' + g.name] || 0)); for(const [id] of g.z) q += Math.max(-1.5, Math.min(1.5, l['z:' + id] || 0)) * .4; }
    return q;
  }
  const wahl = fn => (kand, k) => { let b = null, bq = -1e9; for(const e of kand){ const q = fn(e, k); if(q > bq){ bq = q; b = e; } } return b; };
  function verteile(p){
    const y = schicht('vert.3', schicht('vert.2', schicht('vert.1', profilM(p))), false), m = Math.max(...y); let s = 0; const a = {};
    R.MUSKELN.forEach((k, i) => { a[k] = Math.exp(y[i] - m); s += a[k]; }); for(const k in a) a[k] /= s; return a;
  }

  /* ---------- Versteher ---------- */
  const KORB = 8192, MAXW = 40;
  const putz = t => String(t || '').toLowerCase().replace(/ß/g, 'ss').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/[^a-z0-9,.;!?\s]/g, ' ').replace(/([,.;!?])/g, ' $1 ').replace(/([a-z])\1{2,}/g, '$1$1').trim().split(/\s+/).filter(Boolean);
  const streu = s => { let h = 2166136261; for(let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 13; return (h >>> 0) % (KORB - 1) + 1; };
  const wortKoerbe = w => { const r = [streu('=' + w)], x = '<' + w + '>'; for(let n = 3; n <= 5; n++) for(let i = 0; i + n <= x.length; i++) r.push(streu(x.slice(i, i + n))); return r.slice(0, 60); };
  const MARKEN = [...R.ZIELE.map(x => 'z:' + x), ...R.MUSKELN.map(x => 'm:' + x), ...R.SPORT.map(x => 's:' + x), ...R.STELLEN.map(x => 'b:' + x)];
  function verstehNetz(text){
    const w = putz(text).slice(0, MAXW); if(!w.length) return MARKEN.map(() => 0);
    const E = N.W['emb.weight'], d = E.form[1], L = w.length + 4, x = new Float32Array(L * d); /* je 2 leere Plätze am Rand */
    w.forEach((wort, i) => { const k = wortKoerbe(wort); for(const b of k) for(let j = 0; j < d; j++) x[(i + 2) * d + j] += E.a[b * d + j] / k.length; });
    const falten = (n, x, ein, L, sch) => { const W = N.W[n + '.weight'], b = N.W[n + '.bias'].a, [aus, , kb] = W.form, y = new Float32Array(L * aus), r = (kb - 1) / 2; for(let t = 0; t < L; t++) for(let o = 0; o < aus; o++){ let s = b[o]; for(let q = 0; q < kb; q++){ const u = t + (q - r) * sch; if(u < 0 || u >= L) continue; for(let i = 0; i < ein; i++) s += W.a[(o * ein + i) * kb + q] * x[u * ein + i]; } y[t * aus + o] = s > 0 ? s : 0; } return [y, aus]; };
    let [y, c] = falten('f1', x, d, L, 1); const [z, c2] = falten('f2', y, c, L, 2);
    const v = new Float32Array(c + c2); for(let t = 0; t < L; t++){ for(let i = 0; i < c; i++) v[i] = Math.max(v[i], y[t * c + i]); for(let i = 0; i < c2; i++) v[c + i] = Math.max(v[c + i], z[t * c2 + i]); }
    return [...schicht('v2', schicht('v1', v), false)].map(s => 1 / (1 + Math.exp(-s)));
  }
  /* Zahlen und Orte stehen wörtlich im Text, dafür braucht es kein Netz */
  const ZAHL = { ein: 1, eine: 1, einmal: 1, zwei: 2, zweimal: 2, drei: 3, dreimal: 3, vier: 4, viermal: 4, fuenf: 5, fuenfmal: 5, sechs: 6, sechsmal: 6 };
  function fakten(text){
    const t = ' ' + String(text || '').toLowerCase().replace(/ß/g, 'ss').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue') + ' ', r = {}; let m;
    if((m = t.match(/\b(\d|ein|zwei|drei|vier|fuenf|sechs)\s*(?:x|mal|tage?)\s*(?:die|pro|in der|\/|je)?\s*woche/)) || (m = t.match(/\b(einmal|zweimal|dreimal|viermal|fuenfmal|sechsmal)\s*(?:die|pro|in der)?\s*woche/))){ const n = +m[1] || ZAHL[m[1]]; if(n >= 1 && n <= 7) r.tage = Math.min(n, 6); }
    if((m = t.match(/\b(\d{2,3})\s*(?:min\b|minuten)/)) && +m[1] >= 15 && +m[1] <= 150) r.minuten = +m[1]; else if(/halbe stunde/.test(t)) r.minuten = 30; else if(/\b(eine|1|ner) stunde/.test(t)) r.minuten = 60;
    if((m = t.match(/\bbin (\d{2})\b/)) || (m = t.match(/\b(\d{2})\s*(?:jahre|j\b)/))) r.alter = +m[1];
    if(/ohne geraete|nur (mit )?(dem )?koerpergewicht|kein(e)? (geraete|equipment)/.test(t)) r.ort = 'ohne'; else if(/zu ?hause|daheim|homegym|wohnzimmer/.test(t)) r.ort = 'heim'; else if(/\bgym\b|fitnessstudio|fitnesscenter|mcfit|fitinn|\bstudio\b/.test(t)) r.ort = 'studio';
    if(/anfaenger|noch nie|blutig|neuling|einsteiger/.test(t)) r.erfahrung = 1; else if(/fortgeschritten|seit (\d+|vielen|mehreren) jahren/.test(t)) r.erfahrung = 3;
    return r;
  }
  function verstehe(text){
    const r = { ziele: {}, schwer: [], sport: [], beschwerden: [], fakten: fakten(text), warn: R.warnzeichen(text), netz: !!N }; if(!N || !String(text || '').trim()) return r;
    const y = verstehNetz(text); r.roh = y;
    MARKEN.forEach((k, i) => { const [a, n] = [k[0], k.slice(2)]; if(y[i] < .5) return; if(a === 'z') r.ziele[n] = Math.round(y[i] * 100) / 100; else if(a === 'm') r.schwer.push(n); else if(a === 's') r.sport.push(n); else r.beschwerden.push(n); });
    return r;
  }

  /* ---------- Planen ---------- */
  const rein = p => { const q = { ...p }; for(const k of Object.keys(q)) if(k[0] === '_') delete q[k]; return q; };
  function plan(profil, nurRegeln){
    const p = rein(profil), ki = N && !nurRegeln; let pl = null, mit = 'regeln';
    if(ki) try { pl = R.einpassen(R.fuellen(p, R.geruest(p, R.begrenze(verteile(p), p)), wahl(netzU)), p); mit = 'ki'; if(R.pruefe(pl, p).length) pl = null; } catch(e){ console.warn('KI-Plan', e); pl = null; }
    if(!pl){ pl = R.einpassen(R.fuellen(p, R.geruest(p, R.anteile(p)), R.regelWahl), p); mit = 'regeln'; }
    return { tage: pl, mit, p, fehler: R.pruefe(pl, p) };
  }
  /* Alternativen für einen Platz, beste zuerst */
  function alternativen(pl, ti, pos, n = 5){
    const p = pl.p, t = pl.tage[ti], wo = pl.tage.map(x => ({ typ: x.typ, tag: x.tag, m: x.ueb.map(u => u.e.m) })), e = t.ueb[pos].e;
    const k = { p, t: wo[ti], ti, wo, tag: t.ueb.filter((_, i) => i !== pos).map(u => u.e), woche: pl.tage.filter((_, i) => i !== ti).flatMap(x => x.ueb.map(u => u.e)), pos, n: t.ueb.length };
    const fn = N ? netzU : (x, k) => R.punkte(x, p, k.tag, k.woche, pos, k.n);
    return R.moeglich(p, e.m).filter(x => x !== e && !k.tag.includes(x)).map(x => [fn(x, k) + (x.bereich === e.bereich ? 1 : 0), x]).sort((a, b) => b[0] - a[0]).slice(0, n).map(x => x[1]);
  }
  function essen(profil, nurRegeln){
    const p = rein(profil); let w = null, mit = 'regeln';
    if(N && !nurRegeln) try { w = S.wocheEssen(p, wahl(netzG)); mit = 'ki'; if(S.pruefeEssen(w, p).length) w = null; } catch(e){ console.warn('KI-Essen', e); w = null; }
    if(!w){ w = S.wocheEssen(p); mit = 'regeln'; }
    return { ...w, mit, fehler: S.pruefeEssen(w, p) };
  }
  function tauscheGericht(woche, profil, t, mahl){
    const p = rein(profil), alt = woche.tage[t][mahl], alle = woche.tage.flatMap(x => S.MAHL.map(m => x[m])).filter(x => x && !x.rest).map(x => x.g), heute = S.MAHL.filter(m => m !== mahl).map(m => woche.tage[t][m]?.g).filter(Boolean);
    const k = { p, t, mahl, heute, bisher: alle.filter(g => g !== alt.g), vor: true }, fn = N ? netzG : (g, k) => S.punkteEssen(g, p, k.heute, k.bisher);
    return S.moeglich(p, alt.g.art).filter(g => g !== alt.g && !alle.includes(g)).map(g => [fn(g, k), g]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
  }

  async function laden(url = 'ki/modell.bin'){ if(N) return true; try { const r = await fetch(url); if(!r.ok) throw new Error(r.status); N = lesen(await r.arrayBuffer()); return true; } catch(e){ console.warn('KI-Modell fehlt, Regeln übernehmen', e); return false; } }
  window.KI = { laden, setze: buf => { N = lesen(buf); cU.length = cG.length = 0; }, aus: () => { N = null; }, bereit: () => !!N, verstehe, plan, alternativen, essen, tauscheGericht, fakten,
    _: { profilM, uebM, lageM, essM, gerM, lageE, putz, wortKoerbe, MARKEN, KORB, MAXW, verteile, netzU, netzG, verstehNetz, kopf: () => N?.kopf } };
})();
