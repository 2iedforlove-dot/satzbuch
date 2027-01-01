/* Zufallsprofile für Training und Prüfung. rng = Zufallsgenerator mit festem Startwert, damit alles wiederholbar ist. */
require('./lade.js');
const R = window.KI_REGELN;
function zufall(seed){ let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const eins = (r, l) => l[Math.floor(r() * l.length)];
const einige = (r, l, n) => { const k = [...l], a = []; while(a.length < n && k.length) a.push(k.splice(Math.floor(r() * k.length), 1)[0]); return a; };
const HEIM = ['kh', 'bank', 'stange', 'band', 'mini', 'kb', 'seil', 'lh', 'ringe', 'para', 'roller', 'gymball', 'box', 'schraeg', 'rack', 'sz', 'barren'];
function profil(r){
  const ziele = {}; einige(r, R.ZIELE, 1 + (r() < .55) + (r() < .2)).forEach((z, i) => ziele[z] = i ? .5 : 1);
  const ort = r(), alter = r() < .25 ? 16 + Math.floor(r() * 3) : r() < .8 ? 19 + Math.floor(r() * 31) : 50 + Math.floor(r() * 30);
  const geraete = ort < .5 ? ['studio'] : ort < .85 ? einige(r, HEIM, Math.floor(r() * 7)) : [];
  if(r() < .35) geraete.push('platz'); if(ort < .5 && r() < .2) geraete.push(eins(r, ['ringe', 'para']));
  const nT = Math.min(6, 1 + Math.floor(r() * r() * 3 + r() * 4)), groesse = Math.round(155 + r() * 40);
  return { ziele, schwer: r() < .4 ? einige(r, R.MUSKELN.filter(m => !['tempo', 'explosiv', 'beweglich', 'hueftbeuger', 'unterer'].includes(m)), 1 + (r() < .4)) : [],
    alter, geschlecht: eins(r, ['m', 'w', '']), groesse, gewicht: r() < .8 ? Math.round((18 + r() * r() * 20) * (groesse / 100) ** 2) : 0, erfahrung: eins(r, [1, 1, 2, 2, 3]), tage: einige(r, [0, 1, 2, 3, 4, 5, 6], nT), minuten: eins(r, [20, 30, 45, 45, 60, 60, 75, 90]), geraete,
    sport: r() < .4 ? einige(r, R.SPORT, 1 + (r() < .2)).map(art => ({ art, tage: einige(r, [0, 1, 2, 3, 4, 5, 6], 1 + Math.floor(r() * 3)) })) : [],
    beschwerden: r() < .3 ? einige(r, R.STELLEN, 1 + (r() < .2)) : [] };
}
module.exports = { zufall, eins, einige, profil };
if(require.main === module){
  const r = zufall(7), t = Date.now(); let n = 0; const f = {}; let q = 0; const N = +process.argv[2] || 3000, dauer = [], U = {};
  for(let i = 0; i < N; i++){
    const p = profil(r), plan = R.einpassen(R.fuellen(p, R.geruest(p, R.anteile(p)), R.regelWahl), p), v = R.pruefe(plan, p);
    q += R.guete(plan, p); plan.forEach(t => dauer.push(t.minuten / p.minuten));
    if(v.length){ n++; v.forEach(x => { const k = x.replace(/[:\d].*/, ''); f[k] = (f[k] || 0) + 1; U[k] ||= JSON.stringify(p) + ' ' + x; }); }
  }
  dauer.sort((a, b) => a - b);
  console.log(N, 'Profile,', n, 'mit Verstoß', f, 'Güte', (q / N).toFixed(3), 'Zeit genutzt (10/50/90 %)', [.1, .5, .9].map(x => dauer[Math.floor(x * dauer.length)].toFixed(2)).join(' '), Date.now() - t, 'ms'); if(n) console.log(U);
  const zeig = (titel, p) => { const pl = R.einpassen(R.fuellen(p, R.geruest(p, R.anteile(p)), R.regelWahl), p); console.log('\n# ' + titel); for(const t of pl) console.log(['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][t.tag], R.TYP[t.typ].name, t.minuten + ' min:', t.ueb.map(x => `${x.e.name} ${x.z.s}×${x.z.von}–${x.z.bis}`).join(', ')); };
  zeig('Anfängerin zuhause, fit werden', { ziele: { gesund: 1, abnehmen: .5 }, alter: 27, erfahrung: 1, tage: [1, 3, 5], minuten: 30, geraete: ['band', 'mini'] });
  zeig('Gym, Muskelaufbau, 4 Tage', { ziele: { muskel: 1 }, schwer: ['schultern'], alter: 24, erfahrung: 2, tage: [1, 2, 4, 5], minuten: 75, geraete: ['studio'] });
  zeig('Sprinter 17', { ziele: { tempo: 1, kraft: .5 }, alter: 17, erfahrung: 2, tage: [1, 3, 5], minuten: 60, geraete: ['studio', 'platz'], sport: [{ art: 'leichtathletik', tage: [2, 4, 6] }] });
  zeig('45 mit Knie, Gym', { ziele: { gesund: 1 }, alter: 45, erfahrung: 1, tage: [2, 5], minuten: 45, geraete: ['studio'], beschwerden: ['knie'] });
  zeig('Calisthenics', { ziele: { cali: 1 }, alter: 20, erfahrung: 3, tage: [1, 2, 4, 6], minuten: 60, geraete: ['stange', 'barren', 'para', 'ringe'] });
}
