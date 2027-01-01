/* Prüft ki/technik.js mit berechneten Strichfiguren: saubere und absichtlich falsche Ausführungen, mit Wackeln.
   node ki/training/pruefe_technik.js [Durchläufe]
   Das prüft die Rechenregeln, nicht die Pose-Erkennung am echten Video. */
global.window = global;
require('../technik.js');
require('../../plan.js'); require('../../extras.js'); require('../../varianten.js'); require('../../katalog.js');
const T = window.KI_TECHNIK;

let saat = 1; const zufall = () => (saat = (saat * 48271) % 2147483647) / 2147483647;
const sin = g => Math.sin(g * Math.PI / 180), cos = g => Math.cos(g * Math.PI / 180);
const von = (a, l, g) => [a[0] + l * sin(g), a[1] - l * cos(g)]; /* Winkel ab „oben“ Richtung +x */
const misch = (a, b, f) => a + (b - a) * f;
const SCHIEN = 100, OBER = 100, RUMPF = 125, OA = 70, UA = 70;

/* Ein Skelett aus den Punkten einer Seite; breite = Abstand links/rechts im Bild */
function skelett(s, breite, st, rausch){
  const p = Array.from({ length: 33 }, () => [0, 0, .9]);
  const setze = (i, q, dx = 0) => p[i] = [q[0] + dx + (zufall() - .5) * rausch, q[1] + (zufall() - .5) * rausch, st];
  setze(0, von(s.sch, 45, s.kopf ?? 20));
  for(const [k, l, r] of [['sch', 11, 12], ['ell', 13, 14], ['hand', 15, 16], ['hue', 23, 24], ['knie', 25, 26], ['fuss', 27, 28], ['ferse', 29, 30], ['zeh', 31, 32]]){
    const w = k === 'knie' && s.knieBreite != null ? s.knieBreite : k === 'hue' || k === 'knie' || k === 'fuss' || k === 'ferse' || k === 'zeh' ? breite * .7 : breite;
    setze(l, s[k], -w / 2); setze(r, s[k], w / 2);
  }
  return p;
}
/* wdh Wiederholungen: Tiefe 0 → 1 → 0, runter/rauf in Sekunden */
function ablauf(bau, { wdh = 3, runter = 1.4, rauf = 1.2, pause = .5, breite = 14, rausch = 3, sicht = .9 } = {}){
  const bilder = []; let t = 0;
  const dazu = (d, auf) => { bilder.push({ t, p: skelett(bau(d, auf), breite, sicht, rausch) }); t += .1; };
  const weich = x => .5 - .5 * Math.cos(Math.PI * x);
  for(let i = 0; i < 6; i++) dazu(0, false);
  for(let k = 0; k < wdh; k++){
    for(let i = 1; i <= runter * 10; i++) dazu(weich(i / (runter * 10)), false);
    for(let i = 1; i <= rauf * 10; i++) dazu(1 - weich(i / (rauf * 10)), true);
    for(let i = 0; i < pause * 10; i++) dazu(0, true);
  }
  return bilder;
}
const fuss = a => ({ fuss: a, ferse: [a[0] - 14, a[1] + 14], zeh: [a[0] + 42, a[1] + 16] });

/* ---------- Bewegungen ---------- */
const beuge = (o = {}) => (d, auf) => {
  const a = [300, 500], knie = von(a, SCHIEN, misch(2, 28, d)), hue = von(knie, OBER, -misch(2, o.tief ?? 98, d));
  let neig = misch(4, o.neig ?? 38, d); if(o.poZuerst && auf && d > .35) neig += 26 * Math.min(1, (1 - d) * 3) * Math.min(1, d * 2.5);
  const sch = von(hue, RUMPF, neig), f = fuss(a); if(o.fersen) f.ferse = [f.ferse[0] + 6 * d, f.ferse[1] - 26 * d];
  return { sch, ell: [sch[0] + 10, sch[1] + 55], hand: [sch[0] + 30, sch[1] + 20], hue, knie, ...f };
};
const beugeVorn = (o = {}) => d => {
  const y = 500, hy = y - misch(198, 100, d), sy = hy - misch(140, 122, d);
  return { sch: [300, sy], ell: [300, sy + 60], hand: [300, sy + 20], hue: [300, hy], knie: [300, y - misch(100, 84, d)], fuss: [300, y], ferse: [300, y + 10], zeh: [300, y + 18],
    knieBreite: misch(44, o.innen ? 20 : 78, d) };
};
const liege = (o = {}) => d => {
  const boden = 500, hand = [420, boden], ew = misch(172, o.flach ? 130 : 80, d);
  const sehne = Math.sqrt(OA * OA + UA * UA - 2 * OA * UA * cos(ew)), sch = [hand[0] + 6 * d, boden - sehne];
  const a = [sch[0] - 330, boden - 8], hue = [misch(a[0], sch[0], .6), misch(a[1], sch[1], .6) + (o.haengt ? 34 * d + 8 : 0) - (o.po ? 55 : 0)];
  const knie = [misch(a[0], hue[0], .5), misch(a[1], hue[1], .5)], ell = [sch[0] - 40 * d, (sch[1] + hand[1]) / 2];
  /* Ellbogen so setzen, dass der Winkel stimmt */
  const m = [(sch[0] + hand[0]) / 2, (sch[1] + hand[1]) / 2], h = Math.sqrt(Math.max(0, OA * OA - (sehne / 2) ** 2));
  const n = [-(hand[1] - sch[1]) / sehne, (hand[0] - sch[0]) / sehne];
  ell[0] = m[0] + n[0] * h; ell[1] = m[1] + n[1] * h;
  return { sch, ell, hand, hue, knie, fuss: a, ferse: [a[0] - 12, a[1] - 6], zeh: [a[0] + 4, boden + 2], kopf: 80 };
};
const curl = (o = {}) => d => {
  const a = [300, 500], knie = von(a, SCHIEN, 1), hue = von(knie, OBER, -1), sch = von(hue, RUMPF, o.schwung ? misch(6, -18, d) : 1);
  const ell = von(sch, OA, 180 - (o.ellbogen ? 48 * d : 3)), hand = von(ell, UA, 180 - misch(o.halb ? 40 : 3, 140, d));
  return { sch, ell, hand, hue, knie, ...fuss(a) };
};
const heben = (o = {}) => (d, auf) => { /* d: 0 = stehen, 1 = unten */
  const a = [300, 500], knie = von(a, SCHIEN, misch(2, o.rdl ? 6 : 20, d)), hue = von(knie, OBER, -misch(2, o.rdl ? 32 : 70, d));
  let neig = misch(o.zurueck ? -18 : 2, o.rdl ? 78 : 58, d); if(o.poZuerst && auf && d > .3) neig += 36 * Math.min(1, (1 - d) * 4);
  const sch = von(hue, RUMPF, neig), weg = o.weit ? 95 * Math.min(1, d * 2.5) : 0;
  /* Stange über der Fußmitte, der Arm hängt entsprechend schräg */
  const l = OA + UA, dx = Math.max(-l * .8, Math.min(l * .8, 316 + weg - sch[0])), hand = [sch[0] + dx, sch[1] + Math.sqrt(l * l - dx * dx)], ell = [(sch[0] + hand[0]) / 2, (sch[1] + hand[1]) / 2];
  return { sch, ell, hand, hue, knie, ...fuss(a) };
};
const bruecke = (o = {}) => d => { /* d: 0 = unten, 1 = oben */
  const sch = [150, 480], knie = [390, 390], a = [420, 492], oben = [(sch[0] + knie[0]) / 2, (sch[1] + knie[1]) / 2];
  const hue = [oben[0], misch(490, oben[1] + (o.kurz ? 30 : 0) - (o.hohl ? 44 : 0), d)];
  return { sch, ell: [200, 495], hand: [260, 498], hue, knie, fuss: a, ferse: [a[0] - 10, a[1] + 8], zeh: [a[0] + 40, a[1] + 8], kopf: -90 };
};
const klimm = (o = {}) => d => { /* d: 0 = hängen, 1 = oben */
  const hand = [300, 100], ew = misch(o.nichtUnten ? 118 : 172, o.halb ? 100 : 35, d), sehne = Math.sqrt(OA * OA + UA * UA - 2 * OA * UA * cos(ew));
  const sch = [300, hand[1] + sehne], h = Math.sqrt(Math.max(0, UA * UA - (sehne / 2) ** 2)), ell = [300 + h, (hand[1] + sch[1]) / 2];
  const hue = [300, sch[1] + RUMPF], knie = [305, hue[1] + OBER], a = [295, knie[1] + SCHIEN];
  return { sch, ell, hand, hue, knie, ...fuss(a), kopf: 5 };
};
const drueck = (o = {}) => d => { /* d: 0 = unten (Schulterhöhe), 1 = oben */
  const a = [300, 500], knie = von(a, SCHIEN, 1), hue = von(knie, OBER, -1), sch = von(hue, RUMPF, o.lehnt ? -24 : -2);
  const oa = misch(150, o.kurz ? 60 : 6, d), ell = von(sch, OA, oa), hand = von(ell, UA, misch(2, o.kurz ? -20 : 2, d));
  return { sch, ell, hand, hue, knie, ...fuss(a) };
};

/* ---------- Fälle: [Typ, Name, Bilder, erwartete Mängel, Optionen] ---------- */
const F = [
  ['beuge', 'sauber', () => ablauf(beuge()), []],
  ['beuge', 'zu hoch', () => ablauf(beuge({ tief: 60 })), ['tiefe']],
  ['beuge', 'Fersen heben', () => ablauf(beuge({ fersen: true })), ['fersen']],
  ['beuge', 'kippt vor', () => ablauf(beuge({ neig: 70 })), ['kippen']],
  ['beuge', 'Po zuerst', () => ablauf(beuge({ poZuerst: true })), ['po_zuerst']],
  ['beuge', 'gehetzt', () => ablauf(beuge(), { runter: .4, rauf: .8 }), ['tempo']],
  ['beuge', 'von vorn sauber', () => ablauf(beugeVorn(), { breite: 110 }), []],
  ['beuge', 'von vorn Knie innen', () => ablauf(beugeVorn({ innen: true }), { breite: 110 }), ['knie_innen']],
  ['liege', 'sauber', () => ablauf(liege()), []],
  ['liege', 'nicht tief', () => ablauf(liege({ flach: true })), ['tiefe']],
  ['liege', 'hängt durch', () => ablauf(liege({ haengt: true })), ['durchhaengen']],
  ['liege', 'Po hoch', () => ablauf(liege({ po: true })), ['po_hoch']],
  ['curl', 'sauber', () => ablauf(curl()), []],
  ['curl', 'Schwung', () => ablauf(curl({ schwung: true })), ['schwung']],
  ['curl', 'Ellbogen wandern', () => ablauf(curl({ ellbogen: true })), ['ellbogen']],
  ['curl', 'halbe Streckung', () => ablauf(curl({ halb: true })), []], /* 40° gebeugt = 140° Ellbogen: Grenzfall, unten gesondert */
  ['heben', 'sauber', () => ablauf(heben()), []],
  ['heben', 'Stange weit vorn', () => ablauf(heben({ weit: true })), ['nah']],
  ['heben', 'zurückgelehnt', () => ablauf(heben({ zurueck: true })), ['lehnen']],
  ['heben', 'Po zuerst', () => ablauf(heben({ poZuerst: true })), ['po_zuerst']],
  ['rdl', 'sauber', () => ablauf(heben({ rdl: true })), []],
  ['bruecke', 'sauber', () => ablauf(bruecke()), []],
  ['bruecke', 'nicht ganz oben', () => ablauf(bruecke({ kurz: true })), ['strecken']],
  ['bruecke', 'Hohlkreuz', () => ablauf(bruecke({ hohl: true })), ['hohlkreuz']],
  ['klimm', 'sauber', () => ablauf(klimm()), []],
  ['klimm', 'nur halb hoch', () => ablauf(klimm({ halb: true })), ['oben']],
  ['klimm', 'nicht ausgehängt', () => ablauf(klimm({ nichtUnten: true })), ['unten']],
  ['drueck', 'sauber', () => ablauf(drueck()), []],
  ['drueck', 'lehnt zurück', () => ablauf(drueck({ lehnt: true })), ['lehnen']],
  ['drueck', 'oben nicht gestreckt', () => ablauf(drueck({ kurz: true })), ['oben']],
];
const N = +process.argv[2] || 20;
let fehler = 0, faelle = 0; const wo = {};
for(let lauf = 0; lauf < N; lauf++){
  saat = 1000 + lauf * 7919;
  for(const [typ, name, mach, soll] of F){
    if(name === 'halbe Streckung') continue;
    const bilder = mach(), r = T.analysiere(typ, bilder); faelle++;
    /* spiegeln: dieselbe Ausführung, andere Blickrichtung */
    const r2 = T.analysiere(typ, bilder.map(f => ({ t: f.t, p: f.p.map(([x, y, v]) => [600 - x, y, v]) })));
    for(const [e, art] of [[r, ''], [r2, ' gespiegelt']]){
      const ist = e.ok ? e.punkte.filter(p => !p.gut).map(p => p.id).sort() : ['nicht geprüft: ' + e.grund];
      const gut = e.ok && e.wdh === 3 && soll.every(s => ist.includes(s)) && ist.every(s => soll.includes(s));
      if(!gut){ fehler++; wo[`${typ} ${name}${art}`] = `soll [${soll}] ist [${ist}]${e.ok ? ' wdh ' + e.wdh : ''}`; }
    }
  }
}
console.log(`${faelle * 2} Auswertungen, ${fehler} falsch`); for(const [k, v] of Object.entries(wo)) console.log('  ', k, '→', v);

/* ---------- Dinge, die nicht bewertet werden dürfen ---------- */
let schlecht = 0;
const muss = (was, ok) => { if(!ok){ schlecht++; console.log('   FEHLT:', was); } };
saat = 5;
muss('leeres Video', !T.analysiere('beuge', []).ok);
muss('niemand im Bild', !T.analysiere('beuge', Array.from({ length: 60 }, (_, i) => ({ t: i / 10, p: null }))).ok);
muss('Person meist weg', !T.analysiere('beuge', ablauf(beuge()).map((f, i) => i % 2 ? f : { t: f.t, p: null })).ok);
muss('Füße unsichtbar', !T.analysiere('beuge', ablauf(beuge()).map(f => ({ t: f.t, p: f.p.map((q, j) => [q[0], q[1], j >= 27 ? .1 : q[2]]) }))).ok);
muss('nur stehen', !T.analysiere('beuge', ablauf(beuge(), { wdh: 0 }).concat(ablauf(() => beuge()(0), { wdh: 2 }))).ok);
muss('Stehen ist kein Liegestütz', !T.analysiere('liege', ablauf(curl())).ok);
muss('unbekannter Typ', !T.analysiere('xyz', ablauf(curl())).ok);
const pl = T.analysiere('plank', ablauf(liege(), { wdh: 0 }).concat(ablauf(() => liege()(0), { wdh: 5 })));
muss('Unterarmstütz gerade', pl.ok && pl.punkte.every(p => p.gut) && pl.sekunden >= 10);
const pd = T.analysiere('plank', ablauf(() => liege({ haengt: true })(1), { wdh: 5 }));
muss('Unterarmstütz hängt', pd.ok && pd.punkte.some(p => p.id === 'durchhaengen' && !p.gut));
muss('Liegestütz von vorn wird abgelehnt', !T.analysiere('liege', ablauf(liege(), { breite: 400 })).ok);
console.log(`Sperren: ${schlecht} Fehler`);

/* ---------- Welche Katalog-Übungen haben einen Check? ---------- */
const alle = (Array.isArray(window.KATALOG) ? window.KATALOG : Object.values(window.KATALOG)).map(e => e.name), nach = {};
for(const n of alle){ const t = T.fuer(n); if(t) (nach[t] ||= []).push(n); }
console.log(`Check für ${Object.values(nach).flat().length} von ${alle.length} Übungen`);
if(process.argv.includes('liste')) for(const [t, l] of Object.entries(nach)) console.log(' ', t, '→', l.join('; '));
process.exit(fehler || schlecht ? 1 : 0);
