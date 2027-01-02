/* Wie gut versteht die KI Fragen, die sie nie gesehen hat? versteher_test.json stammt von jemandem, der die Beispielfragen nicht kannte.
   node ki/training/pruefe_versteher.js [dev|rest|alle] [fehler]
   „dev“ (jede 2. Frage) darf man beim Nachbessern ansehen, „rest“ nur zum Messen. */
require('./lade.js');
const F = window.KI_FRAG, T = window.KI_TECHNIK, TIPPS = window.KI_TIPPS, K = window.KATALOG;
const teil = process.argv[2] || 'alle';
const p = { alter: 30, ziele: { muskel: 1 }, schwer: [], sport: [], beschwerden: [], tage: [1, 3], minuten: 60, erfahrung: 1, essen: {}, text: '' };
const ctx = { p, q: p, namen: K.map(x => x.name), uebung: n => K.find(x => x.name === n) || null, check: T.fuer, letzte: null, ohneTipps: false, sensibel: false, ergebnis: () => null, tipps: () => null, wichtig: () => TIPPS.wichtig(p), heute: () => null };
const alle = require('./versteher_test.json').filter((_, i) => teil === 'alle' || (i % 2 === 0) === (teil === 'dev'));
/* Antworten, die genauso richtig sind (Vorrang-Regeln und Überschneidungen) */
const AUCH = { nichts: ['unbekannt'], rezept: ['was_essen'], sicherheit: ['schmerz'], periode: ['schmerz'], magen: ['schmerz'], kraempfe: ['schmerz'], krank: ['arzt'] };
let ok = 0, falschSicher = 0, still = 0, thema = 0, themaOk = 0; const fehler = [];
for(const [frage, soll] of alle){
  const ist = F.antworte(frage, ctx).thema, gut = ist === soll || (AUCH[soll] || []).includes(ist);
  if(gut) ok++; else { fehler.push(`${soll.padEnd(18)} → ${String(ist).padEnd(18)} „${frage}“`); if(ist === 'unbekannt') still++; else falschSicher++; }
}
const pz = n => (100 * n / alle.length).toFixed(1) + ' %';
console.log(`${teil}: ${alle.length} fremde Fragen. Richtig ${pz(ok)}, „weiß ich nicht“ statt Antwort ${pz(still)}, falsches Thema ${pz(falschSicher)}.`);
if(process.argv[3] === 'fehler') console.log(fehler.join('\n'));
