/* Trainiert den Frage-Versteher und schreibt ki/versteher.js.
   node ki/training/trainiere_versteher.js [messen]      „messen“ lässt jede 6. Beispielfrage weg und prüft daran, schreibt nichts.
   Die Merkmale kommen aus ki/frag.js, damit Training und Handy dasselbe rechnen. Reines JavaScript, dauert keine Minute. */
require('./lade.js');
const fs = require('fs'), path = require('path');
const { FRAGEN } = require('./fragen.js');
/* Weitere Beispiele (von Helfern geschrieben, ohne die Testfragen zu kennen) */
for(const [k, v] of Object.entries(require('./fragen_mehr.json'))) FRAGEN[k] = [...new Set([...(FRAGEN[k] || '').split('|'), ...v.split('|')])].filter(Boolean).join('|');
const MESSEN = process.argv[2] === 'messen';
const KORB = +process.env.KORB || 8192, D = +process.env.D || 32, RUNDEN = +process.env.R || 30, LR = +process.env.LR || .2, AUS = +(process.env.AUS ?? .6);

let s = 11; const z = () => (s = (s * 16807) % 2147483647) / 2147483647, eins = l => l[Math.floor(z() * l.length)];
const KLASSEN = Object.keys(FRAGEN);

/* ---------- Beispiele ---------- */
const VOR = ['', '', '', '', 'hey ', 'du ', 'sag mal ', 'frage: ', 'kurze frage ', 'ich wollte fragen ', 'und ', 'also ', 'hi, ', 'eine frage noch: ', 'mich interessiert: ', 'ganz ehrlich, '];
const NACH = ['', '', '', '', '?', ' bitte', ' eigentlich', ' denn', ' jetzt', ' so', ' danke', ' 😅', ' mal', ' überhaupt'];
const tippfehler = t => { const i = 1 + Math.floor(z() * (t.length - 2)); const art = Math.floor(z() * 4); return art === 0 ? t.slice(0, i) + t.slice(i + 1) : art === 1 ? t.slice(0, i) + t[i + 1] + t[i] + t.slice(i + 2) : art === 2 ? t.slice(0, i) + t[i] + t.slice(i) : t.replace(/ie/, 'i').replace(/ck/, 'k').replace(/ll/, 'l'); };
const LM = window.LEBENSMITTEL.map(x => x.n.replace(/\s*[(,].*$/, '')), UEB = ['Kniebeuge', 'Bankdrücken', 'Kreuzheben', 'Liegestütze', 'Klimmzüge', 'Dips', 'Latzug', 'Rudern', 'Curls', 'Ausfallschritte', 'Plank', 'Beinpresse', 'Schulterdrücken', 'Hip Thrust'];
const VORLAGEN = {
  lebensmittel: [x => `ist ${x} gesund`, x => `wie viel eiweiß hat ${x}`, x => `was ist in ${x} drin`, (x, y) => `${x} oder ${y}`, x => `sind ${x} gut`, x => `wie ist ${x} so`, x => `taugt ${x} was`, (x, y) => `was ist besser ${x} oder ${y}`, x => `${x} gut für muskeln`],
  rezept: [(x, y) => `ich habe ${x} und ${y} daheim`, (x, y) => `was koche ich aus ${x} und ${y}`, x => `rezept mit ${x}`, x => `was kann ich mit ${x} machen`],
  technik: [x => `wie geht ${x}`, x => `technik ${x}`, x => `worauf achten bei ${x}`, x => `wie mache ich ${x} richtig`],
  video: [x => `schau dir meine ${x} an`, x => `prüf meine ${x} per video`], ersatz: [x => `alternative für ${x}`, x => `was statt ${x}`],
};
const zerlegt = KLASSEN.map(k => FRAGEN[k].split('|'));
const pruefSatz = [];
const beispiele = [];
zerlegt.forEach((l, c) => {
  const lern = l.filter((t, i) => { const weg = MESSEN && i % 6 === 5; if(weg) pruefSatz.push([t, KLASSEN[c]]); return !weg; });
  const v = VORLAGEN[KLASSEN[c]];
  if(v) for(let i = 0; i < 40; i++){ const f = eins(v); lern.push(f(eins(v === VORLAGEN.technik || v === VORLAGEN.video || v === VORLAGEN.ersatz ? UEB : LM), eins(LM))); }
  const ziel = KLASSEN[c] === 'nichts' ? 700 : 150;
  for(let i = 0; i < ziel; i++){
    let t = i < lern.length ? lern[i] : eins(lern);
    if(i >= lern.length){ if(z() < .5) t = eins(VOR) + t; if(z() < .4) t += eins(NACH); if(z() < .35) t = tippfehler(t); }
    beispiele.push([window.KI_FRAG.merkmale_(t, KORB), c]);
  }
});

/* ---------- Netz: Mittel der Merkmalsvektoren, dann eine Schicht je Klasse ---------- */
const C = KLASSEN.length, E = new Float32Array(KORB * D), W = new Float32Array(C * D), b = new Float32Array(C);
for(let i = 0; i < E.length; i++) E[i] = (z() - .5) * .2;
const h = new Float32Array(D), p = new Float32Array(C), gh = new Float32Array(D);
function vor(ids){
  h.fill(0); for(const i of ids) for(let j = 0; j < D; j++) h[j] += E[i * D + j];
  for(let j = 0; j < D; j++) h[j] /= ids.length || 1;
  let m = -1e9; for(let c = 0; c < C; c++){ let q = b[c]; for(let j = 0; j < D; j++) q += W[c * D + j] * h[j]; p[c] = q; if(q > m) m = q; }
  let sum = 0; for(let c = 0; c < C; c++){ p[c] = Math.exp(p[c] - m); sum += p[c]; } for(let c = 0; c < C; c++) p[c] /= sum;
}
for(let r = 0; r < RUNDEN; r++){
  for(let i = beispiele.length - 1; i > 0; i--){ const j = Math.floor(z() * (i + 1)); [beispiele[i], beispiele[j]] = [beispiele[j], beispiele[i]]; }
  const lr = LR * (1 - r / RUNDEN) + LR / 30; let verlust = 0;
  for(const [voll, y] of beispiele){
    const ids = AUS ? voll.filter(() => z() >= AUS) : voll;
    vor(ids); verlust -= Math.log(p[y] + 1e-9); gh.fill(0);
    for(let c = 0; c < C; c++){ const g = p[c] - (c === y ? 1 : 0); if(Math.abs(g) < 1e-4) continue; for(let j = 0; j < D; j++){ gh[j] += g * W[c * D + j]; W[c * D + j] -= lr * g * h[j] * .5; } b[c] -= lr * g * .05; }
    /* Merkmale, die geteilt werden, lernen entsprechend schneller */
    const schritt = lr * Math.min(ids.length, 40) / (ids.length || 1) * .5;
    for(const i of ids) for(let j = 0; j < D; j++) E[i * D + j] -= schritt * gh[j];
  }
  if(r % 10 === 9) console.log(`  Runde ${r + 1}: Fehler ${(verlust / beispiele.length).toFixed(3)}`);
}

/* ---------- 8 Bit, je Zeile eigener Maßstab ---------- */
function packen(a, zeilen, breite){
  const q = new Int8Array(zeilen * breite), s = new Float32Array(zeilen);
  for(let i = 0; i < zeilen; i++){ let m = 0; for(let j = 0; j < breite; j++) m = Math.max(m, Math.abs(a[i * breite + j])); s[i] = m / 127 || 1; for(let j = 0; j < breite; j++) q[i * breite + j] = Math.round(a[i * breite + j] / s[i]); }
  for(let i = 0; i < zeilen; i++) for(let j = 0; j < breite; j++) a[i * breite + j] = q[i * breite + j] * s[i];
  return { q: Buffer.from(q.buffer).toString('base64'), s: [...s].map(v => +v.toPrecision(5)) };
}
const pe = packen(E, KORB, D), pw = packen(W, C, D);

if(MESSEN){
  let ok = 0, sicher = 0, sicherOk = 0; const falsch = [];
  for(const [t, k] of pruefSatz){ vor(window.KI_FRAG.merkmale_(t, KORB)); let c = 0; for(let i = 1; i < C; i++) if(p[i] > p[c]) c = i; if(KLASSEN[c] === k) ok++; else falsch.push(`${t} → ${KLASSEN[c]} (${p[c].toFixed(2)}), richtig ${k}`); if(p[c] >= .6){ sicher++; if(KLASSEN[c] === k) sicherOk++; } }
  console.log(`${pruefSatz.length} zurückgehaltene Beispiele: ${(100 * ok / pruefSatz.length).toFixed(1)} % richtig. Ab 0,6 sicher: ${sicher} Stück, davon ${(100 * sicherOk / sicher).toFixed(1)} % richtig.`);
  console.log(falsch.slice(0, 25).join('\n'));
} else {
  const aus = `/* Automatisch trainiert von ki/training/trainiere_versteher.js, nicht von Hand ändern. Eigenes kleines Netz, das erkennt, worum es in einer Frage geht. */
window.KI_VERSTEHER = ${JSON.stringify({ korb: KORB, d: D, klassen: KLASSEN, b: [...b].map(v => +v.toFixed(4)), e: pe, w: pw })};
`;
  fs.writeFileSync(path.join(__dirname, '..', 'versteher.js'), aus);
  console.log(`${beispiele.length} Beispiele, ${C} Themen, ki/versteher.js ${Math.round(aus.length / 1024)} KB`);
}
