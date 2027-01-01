/* Wie gut halten die Pläne veröffentlichte Empfehlungen ein? Unabhängig von punkte() in regeln.js.
   node leitlinien.js [Anzahl] [Startwert] [regeln]
   Quellen: ACSM Position Stand 2026 (jede große Muskelgruppe ≥ 2×/Woche, rund 10 Sätze je Woche für Muskelaufbau,
   schwere Lasten für Kraft), WHO 2020 (150–300 min Ausdauer, ab 65 Gleichgewicht ≥ 3×/Woche). */
const fs = require('fs'), path = require('path'); const { zufall, profil } = require('./profile.js'), KI = window.KI, R = window.KI_REGELN;
const b = fs.readFileSync(path.join(__dirname, '..', 'modell.bin')); KI.setze(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
const GRUPPEN = { Brust:['brust'], Rücken:['ruecken'], Oberschenkel:['quads'], 'Po und Beinrückseite':['po', 'beinbeuger'] };
const n = +process.argv[2] || 2000, r = zufall(+process.argv[3] || 31), nur = process.argv[4] === 'regeln';
const Z = {}; const zaehl = (k, ok) => { const z = Z[k] ||= [0, 0]; z[1]++; if(ok) z[0]++; };
for(let i = 0; i < n; i++){
  const p = profil(r), pl = KI.plan(p, nur), q = pl.p, sum = Object.values(p.ziele).reduce((a, x) => a + x, 0), g = k => (p.ziele[k] || 0) / sum;
  const ueb = pl.tage.flatMap((t, ti) => t.ueb.map(u => ({ ...u, ti }))), tage = pl.tage.length, woche = tage * p.minuten;
  const kann = l => l.some(m => R.moeglich(q, m).length);
  const gruppen = Object.entries(GRUPPEN).filter(([, l]) => kann(l));
  if(tage >= 2 && p.minuten >= 30) zaehl('Große Muskeln 2× pro Woche', gruppen.every(([, l]) => new Set(ueb.filter(u => l.includes(u.e.m)).map(u => u.ti)).size >= 2));
  if(g('muskel') >= .5 && woche >= 135) zaehl('Muskelaufbau: rund 10 Sätze je Gruppe', gruppen.every(([, l]) => ueb.filter(u => l.includes(u.e.m)).reduce((a, u) => a + u.z.s, 0) >= 9));
  const schwer = window.KI_UEB.liste.filter(e => R.erlaubt(e, q) && e.braucht.includes('lh'));
  if(g('kraft') >= .5 && p.erfahrung > 1 && p.alter >= 18 && p.alter < 60 && schwer.length >= 4) zaehl('Kraft: schwere Hauptübungen (≤ 6 Wdh.)', ueb.filter(u => u.z.bis <= 6 && u.e.einheit === 'reps').length >= Math.min(2 * tage, 4));
  if(g('tempo') >= .5 && (R.moeglich(q, 'tempo').length || R.moeglich(q, 'explosiv').length)) zaehl('Schnelligkeit: Sprint oder Sprung im Plan', ueb.some(u => u.e.m === 'tempo' || u.e.m === 'explosiv'));
  const extra = R.nebenbei ? R.nebenbei(p, pl.tage) : [];
  if(g('ausdauer') + g('abnehmen') + g('gesund') >= .5) zaehl('Ausdauer eingeplant oder empfohlen (WHO)', extra.some(x => x.art === 'ausdauer'));
  if(p.alter >= 65) zaehl('Ab 65: Gleichgewicht empfohlen', extra.some(x => x.art === 'gleichgewicht'));
}
console.log(`${n} Profile, ${nur ? 'nur Regeln' : 'KI'}:`);
for(const [k, [ok, alle]] of Object.entries(Z)) console.log(`  ${(ok / alle * 100).toFixed(1).padStart(5)} %  ${k}  (${alle} Fälle)`);
