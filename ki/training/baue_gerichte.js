/* Baut ki/gerichte.js aus gerichte_quelle.js und den USDA-Nährwerten.
   node ki/training/baue_gerichte.js <sr.json>   (sr.json = [[fdcId, Name, {kcal,e,f,k,b,na}], …] aus dem SR-Legacy-Download) */
const fs = require('fs'), path = require('path');
const { ZUTATEN, GERICHTE } = require('./gerichte_quelle.js');
const fdc = new Map(JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).map(x => [x[0], x])); let f = 0; const fehler = t => { f++; console.log('FEHLER', t); };
const Z = {};
for(const l of ZUTATEN.trim().split('\n')){
  const [, id, rest] = l.match(/^(\w+):\s*(.*)$/), t = rest.split('|').map(s => s.trim()), q = fdc.get(+t[1]);
  if(!q){ fehler('USDA ' + id + ' ' + t[1]); continue; }
  const n = q[2]; for(const k of ['kcal', 'e', 'f', 'k']) if(n[k] == null) fehler('Nährwert fehlt ' + id + ' ' + k);
  const atw = 4 * n.e + 9 * n.f + 4 * n.k; if(n.kcal > 60 && Math.abs(atw - n.kcal) / n.kcal > .25) console.log('prüfen:', id, q[1], n.kcal, Math.round(atw));
  Z[id] = { name: t[0], fdc: +t[1], usda: q[1], preis: +t[2], abt: t[3], allergene: (t[4] || '').split(',').filter(Boolean), art: t[5] || '', stueck: +t[6] || 0, n };
}
const STUFE = { '': 0, m: 1, fisch: 2, fleisch: 3, rind: 3, schwein: 3 }, liste = [], namen = new Set();
const BEREICH = { f: [300, 560], h: [430, 760], s: [110, 300] };
for(const l of GERICHTE.trim().split('\n')){
  const t = l.split('|').map(s => s.trim()); if(t.length !== 5){ fehler('Spalten: ' + l); continue; }
  const [name, art, zeit, zu, text] = t, [, min, kz] = zeit.match(/^(\d+)\s*(\w*)$/);
  if(namen.has(name)) fehler('doppelt ' + name); namen.add(name);
  const z = zu.split(',').map(s => { const [, id, g] = s.trim().match(/^(\w+) (\d+)$/) || []; if(+g && !Z[id]) fehler('Zutat ' + s + ' in ' + name); return [id, +g]; }).filter(x => x[1]);
  const sum = k => z.reduce((a, [id, g]) => a + (Z[id].n[k] || 0) * g / 100, 0);
  const g = { name, art, min: +min, ofen: kz.includes('o'), kalt: kz.includes('k'), mit: kz.includes('m'), z, text, kcal: Math.round(sum('kcal')), e: Math.round(sum('e')), f: Math.round(sum('f')), k: Math.round(sum('k')), b: Math.round(sum('b')),
    preis: +z.reduce((a, [id, g]) => a + Z[id].preis * g / 1000, 0).toFixed(2), allergene: [...new Set(z.flatMap(([id]) => Z[id].allergene))].sort(), fleisch: [...new Set(z.map(([id]) => Z[id].art).filter(a => STUFE[a] > 1))], vegan: z.every(([id]) => !Z[id].art), veg: z.every(([id]) => STUFE[Z[id].art] < 2) };
  const [a, b] = BEREICH[art]; if(g.kcal < a || g.kcal > b) fehler(`${name}: ${g.kcal} kcal außerhalb ${a}–${b}`);
  liste.push(g);
}
for(const id in Z) if(!liste.some(g => g.z.some(x => x[0] === id))) console.log('unbenutzt:', id);
const zaehl = (t, fn) => console.log(t.padEnd(34), ['f', 'h', 's'].map(a => a + ':' + liste.filter(g => g.art === a && fn(g)).length).join(' '));
const ohne = (...a) => g => !g.allergene.some(x => a.includes(x));
zaehl('alle', () => 1); zaehl('vegetarisch', g => g.veg); zaehl('vegan', g => g.vegan); zaehl('ohne Gluten', ohne('gluten')); zaehl('ohne Milch', ohne('milch')); zaehl('ohne Nüsse, Erdnuss', ohne('nuesse', 'erdnuss'));
zaehl('vegan, ohne Gluten', g => g.vegan && ohne('gluten')(g)); zaehl('vegan, ohne Gluten/Soja/Nuss', g => g.vegan && ohne('gluten', 'soja', 'nuesse', 'erdnuss')(g)); zaehl('vegan, ohne alle 14', g => g.vegan && !g.allergene.length);
zaehl('bis 20 min', g => g.min <= 20); zaehl('unter 2 €', g => g.preis < 2); zaehl('ohne Ofen', g => !g.ofen);
console.log('kcal Mittel', ['f', 'h', 's'].map(a => { const l = liste.filter(g => g.art === a); return a + ' ' + Math.round(l.reduce((s, g) => s + g.kcal, 0) / l.length) + ' kcal ' + Math.round(l.reduce((s, g) => s + g.e, 0) / l.length) + ' g E'; }).join(', '));
if(f){ console.log(f, 'Fehler, nichts geschrieben'); process.exit(1); }
const zutaten = Object.fromEntries(Object.entries(Z).map(([id, z]) => [id, { name: z.name, abt: z.abt, allergene: z.allergene, stueck: z.stueck || undefined, fdc: z.fdc }]));
const aus = `/* Automatisch gebaut aus ki/training/gerichte_quelle.js, nicht von Hand ändern.\n   Nährwerte: U.S. Department of Agriculture, FoodData Central, SR Legacy (gemeinfrei, CC0). Werte für 1 Portion, roh gewogen. Preise geschätzt. */\nwindow.GERICHTE = {\nzutaten: ${JSON.stringify(zutaten)},\nliste: [\n${liste.map(g => JSON.stringify(g)).join(',\n')}\n]};\n`;
fs.writeFileSync(path.join(__dirname, '..', 'gerichte.js'), aus); console.log(liste.length, 'Gerichte,', Object.keys(Z).length, 'Zutaten,', Math.round(aus.length / 1024), 'KB');
