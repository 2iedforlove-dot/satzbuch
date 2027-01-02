/* Prüft ki/trainer.js. node ki/training/pruefe_trainer.js */
global.window = global; require('../trainer.js');
const T = window.KI_TRAINER;
let falsch = 0; const soll = (was, ist, w) => { if(ist !== w){ falsch++; console.log(`   ${was}: ${ist} statt ${w}`); } };
const key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const montag = new Date(2027, 0, 4), plus = n => new Date(2027, 0, 4 + n, 18);
const wochen = (n, je) => Array.from({ length: n }, (_, w) => je.map(d => +plus(w * 7 + d))).flat();
const cfg = art => ({ art, seit: key(montag) });

let s = T.stand(cfg('hart'), [], 3, plus(0)); soll('Start Stufe', s.stufe, 1); soll('Start erste Woche', s.erste, true); soll('Start ohne Rückblick', s.letzte, null); soll('Start kein Extrasatz', T.extraSaetze(s), 0);
s = T.stand(cfg('hart'), wochen(4, [0, 2, 4]), 3, plus(28)); soll('4 Wochen Stufe', s.stufe, 3); soll('4 Wochen Extrasatz', T.extraSaetze(s), 1);
s = T.stand(cfg('hart'), wochen(8, [0, 2, 4]), 3, plus(56)); soll('8 Wochen Stufe', s.stufe, 5); soll('8 Wochen Extrasätze', T.extraSaetze(s), 2);
s = T.stand(cfg('hart'), wochen(30, [0, 2, 4]), 3, plus(210 - 7 + 7)); soll('Höchststufe', s.stufe, 6);
s = T.stand(cfg('hart'), wochen(4, [0, 2]), 3, plus(28)); soll('2 von 3 zählt bei hart nicht', s.stufe, 1); soll('Rückblick', s.letzte.ist, 2); soll('ehrliche Ansage', /So kommst du nicht/.test(T.ansage(s)), true);
s = T.stand(cfg('normal'), wochen(3, [0, 2]), 3, plus(21)); soll('2 von 3 zählt bei normal', s.stufe, 2);
s = T.stand(cfg('locker'), wochen(20, [0, 2, 4]), 3, plus(140)); soll('locker bleibt Stufe 1', s.stufe, 1); soll('locker ohne Extrasatz', T.extraSaetze(s), 0);
s = T.stand(cfg('hart'), wochen(6, [0, 2, 4]), 3, plus(42)); soll('siebte Woche leicht', s.leicht, true); soll('leicht ohne Extrasatz', T.extraSaetze(s), 0);
s = T.stand(cfg('hart'), wochen(8, [0, 2, 4]), 3, plus(80)); soll('Pause erkannt', s.pause, true); soll('nach Pause eine Stufe tiefer', s.stufe, 4); soll('nach Pause ohne Extrasatz', T.extraSaetze(s), 0);
soll('unter 18 höchstens 4 Sätze', T.mehrSatz(4, 16), 4); soll('ohne Alter höchstens 4', T.mehrSatz(4, 0), 4); soll('Erwachsene bis 5', T.mehrSatz(4, 30), 5); soll('nie weniger als der Plan', T.mehrSatz(6, 16), 6);
const e = (...r) => ({ sets: r.map(x => ({ w: 40, r: x })) }), wert = x => x.w * 100 + x.r;
s = T.stand(cfg('hart'), wochen(2, [0, 2, 4]), 3, plus(14));
soll('Vorgabe normal', /mindestens eine Wiederholung mehr/.test(T.vorgabe(s, [e(8, 8)], wert)), true);
soll('Stillstand erkannt', /kein Plus/.test(T.vorgabe(s, [e(8), e(8), e(8), e(7)], wert)), true);
soll('Fortschritt ist kein Stillstand', /kein Plus/.test(T.vorgabe(s, [e(6), e(7), e(8), e(9)], wert)), false);
soll('ohne Verlauf keine Vorgabe', T.vorgabe(s, [], wert), '');
/* Keine Ansage redet über Essen, Gewicht oder Körper */
for(const art of ['locker', 'normal', 'hart']) for(const je of [[], [0], [0, 2], [0, 2, 4]]) for(let n = 0; n < 14; n++) for(const spaeter of [0, 30]){
  const st = T.stand(cfg(art), wochen(n, je), 3, plus(n * 7 + spaeter)), t = T.ansage(st) + T.anstrengung(st);
  if(/essen|kalorien|gewicht verlier|abnehm|fett|dick|dünn|schwach|faul|versager/i.test(t) || /undefined|NaN/.test(t)){ falsch++; console.log('   unpassende Ansage:', t); }
}
console.log(falsch ? `${falsch} Fehler` : 'Trainer: alles richtig');
process.exit(falsch ? 1 : 0);
