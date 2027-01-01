/* Rechnet JavaScript dasselbe wie PyTorch? Erst "node gleich.js <ordner>" (schreibt Eingaben und JS-Ausgaben), dann "python gleich.py <datenordner> <ordner>". */
const fs = require('fs'), path = require('path');
const { zufall, profil } = require('./profile.js'), KI = window.KI, _ = KI._;
const b = fs.readFileSync(path.join(__dirname, '..', 'modell.bin')); KI.setze(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
const r = zufall(909), R = window.KI_REGELN, U = window.KI_UEB, aus = { vert: [], ueb: [], text: [] };
const T = require('./testsaetze.js'); /* nur als Eingaben, Treffer werden hier nicht gezählt */
for(let i = 0; i < 200; i++){
  const p = profil(r); aus.vert.push({ x: _.profilM(p), y: _.verteile(p) });
  const pl = KI.plan(p), q = pl.p, e = U.liste[Math.floor(r() * U.liste.length)], t = pl.tage[0], wo = pl.tage.map(x => ({ typ: x.typ, tag: x.tag, m: x.ueb.map(u => u.e.m) }));
  const k = { p: q, t: wo[0], ti: 0, wo, tag: t.ueb.slice(0, 2).map(u => u.e), woche: [], pos: Math.min(2, t.ueb.length - 1), n: t.ueb.length };
  aus.ueb.push({ p: _.profilM(q), id: e.i, l: _.lageM(e, k), y: _.netzU(e, k) - R.lernen(e, q) });
}
for(const s of [...T.ENTWICKLUNG, ...T.TEST]) aus.text.push({ k: _.putz(s.text).slice(0, _.MAXW).map(_.wortKoerbe), y: _.verstehNetz(s.text) });
fs.writeFileSync(path.join(process.argv[2], 'gleich.json'), JSON.stringify(aus)); console.log('geschrieben');
