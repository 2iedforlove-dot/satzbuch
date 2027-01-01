/* Prüft ki/merkmale.js: jede Übung hat Gerät, kein Name in den Listen ist vertippt, Überblick je Gruppe. node ki/training/pruefe_merkmale.js */
require('./lade.js');
const U = window.KI_UEB; let f = 0;
const da = n => U.nach[n] || (f++, console.log('FEHLT im Katalog:', n));
for(const [k, s] of Object.entries(U._listen)) for(const n of s) if(!U.nach[n]){ f++; console.log(k, 'kennt nicht:', n); }
for(const [a, b] of Object.entries(U.LEITER)){ da(a); da(b); }
for(const e of U.liste) if(!e.braucht){ f++; console.log('Gerät ohne Zuordnung:', e.geraet, '·', e.name); }
const beide = [...U._listen.N2].filter(n => U._listen.N3.has(n)); if(beide.length){ f++; console.log('doppelt in N2/N3:', beide); }
const hat = (e, set) => (e.braucht || []).every(t => Array.isArray(t) ? t.some(x => set.has(x)) : set.has(t));
const studio = new Set([...U.STUDIO, 'moebel']), heim = new Set(['moebel']), kh = new Set(['moebel', 'kh', 'bank', 'band']);
for(const m of [...new Set(U.liste.map(e => e.m))]){
  const l = U.liste.filter(e => e.m === m);
  const z = s => [1, 2, 3].map(n => l.filter(e => hat(e, s) && e.niveau <= n).length).join('/');
  const frei = s => ['knie', 'ruecken', 'schulter', 'ellbogen', 'handgelenk', 'huefte', 'sprunggelenk', 'nacken'].map(b => b.slice(0, 2) + l.filter(e => hat(e, s) && e.niveau < 3 && !e.belastet.includes(b)).length).join(' ');
  console.log(m.padEnd(11), 'Studio', z(studio).padEnd(9), 'nur Körper', z(heim).padEnd(8), 'KH', z(kh).padEnd(9), '| bei Beschwerden im Studio:', frei(studio));
}
if(process.argv[2]) for(const e of U.liste.filter(e => e.m === process.argv[2])) console.log(e.name, '|', e.niveau, e.bereich, e.iso ? 'iso' : '', e.belastet.join(','));
console.log(U.liste.length, 'Übungen,', f, 'Fehler'); process.exit(f ? 1 : 0);
