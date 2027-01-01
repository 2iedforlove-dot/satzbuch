/* Erzeugt Trainingsdaten für die drei Plan-Netze. node daten.js <Ordner> <Startwert> <Profile fürs Wählen> <Profile fürs Verteilen>
   Lehrer: Regeln plus Suche über die ganze Woche (verbessern). Der Wert einer Übung ist, wie gut die WOCHE mit ihr wird, nicht nur der nächste Schritt. */
const fs = require('fs'), path = require('path');
const { zufall, eins, einige, profil } = require('./profile.js');
const R = window.KI_REGELN, S = window.KI_ESSEN, K = window.KI._, [ordner, seed, nW, nV] = [process.argv[2], +process.argv[3], +process.argv[4], +process.argv[5]];
const r = zufall(seed), KAND = 14, aus = n => { const f = fs.openSync(path.join(ordner, `${n}_${seed}.bin`), 'w'); let b = [], z = 0; return { w(a){ b.push(Buffer.from(Float32Array.from(a).buffer)); z += a.length; if(b.length > 2000){ fs.writeSync(f, Buffer.concat(b)); b = []; } }, zu(){ if(b.length) fs.writeSync(f, Buffer.concat(b)); fs.closeSync(f); return z; } }; };

const v = aus('vert'); for(let i = 0; i < nV; i++){ const p = profil(r), a = R.anteileRoh(p); v.w([...K.profilM(p), ...R.MUSKELN.map(m => a[m])]); } v.zu();

/* je Zeile: Profil, dann KAND × (Nummer, Wert, Lage) ; fehlende Kandidaten Nummer -1 */
function zeile(datei, pm, kand, werte, lage, dimL){
  const best = Math.max(...werte), idx = werte.map((q, i) => i).sort((a, b) => werte[b] - werte[a]);
  const nimm = idx.length <= KAND ? idx : [...idx.slice(0, 6), ...einige(r, idx.slice(6), KAND - 6)];
  const a = [...pm]; for(let i = 0; i < KAND; i++){ if(i < nimm.length){ const e = kand[nimm[i]]; a.push(e.i, werte[nimm[i]] - best, ...lage(e)); } else a.push(-1, 0, ...Array(dimL).fill(0)); }
  datei.w(a);
}
const u = aus('ueb'), g = aus('ger'); let t0 = Date.now(), nu = 0, ng = 0, dU = K.lageM(window.KI_UEB.liste[0], { tag: [], woche: [], t: { m: [] }, wo: [], ti: 0, pos: 0, n: 1 }).length;
for(let i = 0; i < nW; i++){
  const p = profil(r), wo = R.geruest(p, R.anteile(p)); if(!wo.length) continue;
  const pl = R.fuellen(p, wo, (kand, k) => r() < .15 ? eins(r, kand) : R.regelWahl(kand, k)), wahl = pl.map(t => t.ueb.map(x => x.e));
  if(wahl.some((t, i) => t.length !== wo[i].m.length)) continue;
  const quote = Math.min(1, 10 / wahl.flat().length);
  R.verbessern(p, wo, wahl, 2, (ti, pos, kand, werte, w) => {
    if(kand.length < 2 || r() > quote) return; const k = { p, t: wo[ti], ti, wo, tag: w[ti].slice(0, pos), woche: w.slice(0, ti).flat(), pos, n: wo[ti].m.length };
    zeile(u, K.profilM(p), kand, werte, e => K.lageM(e, k), dU); nu++;
  });
}
const t1 = Date.now();
/* Essen: Profil mit Ernährungsangaben, gleiche Idee über eine Woche */
const essProfil = p => { p.essen = { diaet: eins(r, ['alles', 'alles', 'alles', 'ohneschwein', 'pesce', 'veg', 'veg', 'vegan']), allergien: r() < .35 ? einige(r, Object.keys(S.ALLERGENE), 1 + (r() < .3)) : [], zeit: eins(r, [20, 30, 45, 60]), budget: r() < .4 ? 'klein' : 'normal', ofen: r() > .2, vorkochen: r() > .3, lern: undefined }; return p; };
const dE = K.lageE(window.GERICHTE.liste[0], { heute: [], bisher: [], t: 0, mahl: 'frueh' }).length;
for(let i = 0; i < nW; i++){
  const p = essProfil(profil(r)), folge = [];
  S.wocheEssen(p, (kand, k) => { const x = r() < .15 ? eins(r, kand) : S.regelWahl(kand, k); folge.push({ kand, x, heuteAb: k.bisher.length - k.heute.filter(y => k.bisher.includes(y)).length, t: k.t, mahl: k.mahl, rest: k.heute.filter(y => !k.bisher.slice(-3).includes(y)) }); return x; });
  /* Wert der Woche: Summe der Punkte in fester Reihenfolge (Resttage bleiben, wie sie sind) */
  const heute = (l, j) => { const h = []; for(let a = j - 1; a >= 0 && folge[a].t === folge[j].t; a--) h.push(l[a]); return h; };
  const summe = (l, ab) => { let q = 0; for(let j = ab; j < l.length; j++) q += S.punkteEssen(l[j], p, heute(l, j), l.slice(0, j)); return q; };
  const l = folge.map(f => f.x);
  for(let j = 0; j < l.length; j++){
    const nimmt = r() < .25, kand = folge[j].kand; if(kand.length < 2 || !nimmt && r() < .4) continue;
    const alt = l[j], w = kand.map(x => { l[j] = x; return summe(l, j); }); l[j] = kand[w.indexOf(Math.max(...w))];
    if(nimmt){ const k = { p, t: folge[j].t, mahl: folge[j].mahl, heute: heute(l, j), bisher: l.slice(0, j) }; zeile(g, K.essM(p), kand, w, e => K.lageE(e, k), dE); ng++; }
  }
}
u.zu(); g.zu();
fs.writeFileSync(path.join(ordner, 'masse.json'), JSON.stringify({ KAND, P: K.profilM(profil(r)).length, M: R.MUSKELN.length, dU, nU: window.KI_UEB.liste.length, sU: K.uebM[0].length, dE, nG: window.GERICHTE.liste.length, sG: K.gerM[0].length, E: K.essM(essProfil(profil(r))).length, MARKEN: K.MARKEN, KORB: K.KORB, MAXW: K.MAXW }));
fs.writeFileSync(path.join(ordner, 'statisch.json'), JSON.stringify({ ueb: K.uebM, ger: K.gerM }));
console.log(`Startwert ${seed}: ${nu} Übungs-, ${ng} Gerichte-Entscheidungen, ${t1 - t0} + ${Date.now() - t1} ms`);
