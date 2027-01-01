/* Prüft die fertige KI in JavaScript, so wie sie am Handy läuft.
   node pruefe_ki.js saetze [dev|test] · plaene <Anzahl> <Startwert> · essen <Anzahl> <Startwert> */
const fs = require('fs'), path = require('path');
const { zufall, eins, einige, profil } = require('./profile.js');
const R = window.KI_REGELN, S = window.KI_ESSEN, KI = window.KI, [was, a1, a2] = process.argv.slice(2);
const b = fs.readFileSync(path.join(__dirname, '..', 'modell.bin')); KI.setze(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
if(was === 'saetze'){
  const T = require('./testsaetze.js')[a1 === 'test' ? 'TEST' : 'ENTWICKLUNG']; let tp = 0, fp = 0, fn = 0, ganz = 0; const art = {};
  for(const { text, marken } of T){
    const v = KI.verstehe(text), y = KI._.MARKEN.filter((_, i) => v.roh[i] >= .5), fehlt = marken.filter(m => !y.includes(m)), zuviel = y.filter(m => !marken.includes(m));
    tp += marken.length - fehlt.length; fn += fehlt.length; fp += zuviel.length; for(const m of marken){ const k = art[m[0]] ||= [0, 0]; k[1]++; if(!fehlt.includes(m)) k[0]++; }
    if(!fehlt.length && !zuviel.length) ganz++; else console.log(`${text}  | fehlt: ${fehlt.join(' ') || '-'} | zu viel: ${zuviel.join(' ') || '-'}`);
  }
  console.log(`\n${T.length} Sätze: erkannt ${(100 * tp / (tp + fn)).toFixed(1)} %, davon richtig ${(100 * tp / (tp + fp)).toFixed(1)} %, F1 ${(200 * tp / (2 * tp + fp + fn)).toFixed(1)} %, Satz ganz richtig ${(100 * ganz / T.length).toFixed(1)} %`, Object.entries(art).map(([k, [x, n]]) => `${k}:${x}/${n}`).join(' '));
}
if(was === 'plaene'){
  const r = zufall(+a2), N = +a1; let qk = 0, qr = 0, besser = 0, gleich = 0, v = 0, rueck = 0, tK = 0; const zeit = [];
  for(let i = 0; i < N; i++){
    const p = profil(r), t = performance.now(), k = KI.plan(p); zeit.push(performance.now() - t); const g = KI.plan(p, true);
    if(k.mit !== 'ki') rueck++; if(k.fehler.length || g.fehler.length){ v++; if(v < 4) console.log(k.fehler, g.fehler, JSON.stringify(p)); }
    const a = R.guete(k.tage, k.p), c = R.guete(g.tage, g.p); qk += a; qr += c; if(Math.abs(a - c) < .005) gleich++; else if(a > c) besser++;
  }
  zeit.sort((a, b) => a - b); console.log(`${N} Profile (Startwert ${a2}): ${v} mit Verstoß, ${rueck} Rückfälle auf Regeln, Güte KI ${(qk / N).toFixed(3)} gegen Regeln ${(qr / N).toFixed(3)}, KI besser ${(100 * besser / N).toFixed(0)} %, gleich ${(100 * gleich / N).toFixed(0)} %, schlechter ${(100 * (N - besser - gleich) / N).toFixed(0)} %, Zeit Mitte ${zeit[N >> 1].toFixed(1)} ms, längste ${zeit[N - 1].toFixed(0)} ms`);
}
if(was === 'essen'){
  const r = zufall(+a2), N = +a1; let qk = 0, qr = 0, v = 0, besser = 0, leer = 0; const abw = [], hk = [], F = {};
  const wert = w => { const bis = []; let q = 0, n = 0; w.tage.forEach((t, i) => { const h = []; for(const m of S.MAHL) if(t[m] && !t[m].rest){ q += S.punkteEssen(t[m].g, w._p, h, bis); h.push(t[m].g); bis.push(t[m].g); n++; } }); return n ? q / n : 0; };
  for(let i = 0; i < N; i++){
    const p = profil(r); p.essen = { diaet: eins(r, Object.keys(S.DIAET)), allergien: r() < .5 ? einige(r, Object.keys(S.ALLERGENE), 1 + Math.floor(r() * 3)) : [], zeit: eins(r, [20, 30, 45, 60]), budget: eins(r, ['klein', 'normal']), ofen: r() > .2, vorkochen: r() > .3, nichtMag: r() < .3 ? einige(r, ['zwiebel', 'champ', 'brokkoli', 'ei', 'thun', 'tofu'], 1) : [] };
    const k = KI.essen(p), g = KI.essen(p, true); if(k.fehler.length || g.fehler.length){ v++; for(const x of [...k.fehler, ...g.fehler]) F[x.split(':')[0]] = (F[x.split(':')[0]] || 0) + 1; }
    if(k.tage.some(t => S.MAHL.some(m => !t[m]))) leer++; if(k.bedarf.zahlen) for(const t of k.tage) if(t.kcal) abw.push(Math.abs(t.kcal / k.bedarf.kcal - 1));
    k._p = p; g._p = { ...p }; const a = wert(k), c = wert(g); qk += a; qr += c; if(a > c + .005) besser++;
    hk.push(new Set(k.tage.flatMap(t => ['mittag', 'abend'].map(m => t[m]?.g.name))).size);
  }
  abw.sort((a, b) => a - b); hk.sort((a, b) => a - b); console.log(`${N} Wochen (Startwert ${a2}): ${v} mit Verstoß ${JSON.stringify(F)}, ${leer} mit Lücke, Güte KI ${(qk / N).toFixed(3)} gegen Regeln ${(qr / N).toFixed(3)}, besser ${(100 * besser / N).toFixed(0)} %, Abweichung vom Bedarf Mitte ${(100 * abw[abw.length >> 1]).toFixed(1)} %, 95 % unter ${(100 * abw[Math.floor(abw.length * .95)]).toFixed(1)} %, Hauptgerichte pro Woche Mitte ${hk[N >> 1]}`);
}
