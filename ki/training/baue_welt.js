/* Baut ki/welt.js: Essensliste mit deutschen Namen, Eiweiß und Kalorien je 100 g.
   node ki/training/baue_welt.js <surveyDownload.json> <liste.json …>
   Nährwerte: USDA FoodData Central, FNDDS 2021–2023 (gemeinfrei). Gerichte ohne eigenen Eintrag sind aus Zutaten gerechnet.
   Die Namenslisten liegen in ki/training/welt_quelle.json. */
const fs = require('fs'), path = require('path');
const [usda, ...listen] = process.argv.slice(2);
const F = new Map(JSON.parse(fs.readFileSync(usda)).SurveyFoods.map(f => [f.fdcId, f]));
const nutr = (f, nr) => f.foodNutrients.find(n => n.nutrient.number === nr)?.amount ?? 0;
const norm = s => s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, ' ').trim();

/* Fehlt ein Lebensmittel bei FNDDS, gelten die geprüften Werte aus ki/lebensmittel.js. Nur was man so isst, wie es dort steht:
   Reis, Nudeln oder Fleisch stehen dort roh und passen nicht auf einen Teller. */
const AUS_LM = ['Haferflocken', 'Skyr', 'Magertopfen', 'Topfen', 'Leberkäse', 'Halloumi', 'Tempeh', 'Seitan', 'Harzer Käse'];
global.window = global; require('../lebensmittel.js');
const LM = new Map(window.LEBENSMITTEL.filter(x => AUS_LM.includes(x.n)).map(x => [norm(x.n), x]));
const quelle = listen.flatMap(f => JSON.parse(fs.readFileSync(f))), namen = new Set(), aus = [], behalten = [], weg = [];
for(const x of quelle){
  const teile = x.z || [[x.id, 100]], name = String(x.n || '').trim(), schluessel = norm(name);
  if(!name || !x.en || namen.has(schluessel)){ weg.push([name, 'doppelt oder unvollständig']); continue; }
  if(!teile.every(([id, g]) => F.has(id) && g > 0 && g < 2000)){ weg.push([name, 'Zutat fehlt']); continue; }
  const g = teile.reduce((a, t) => a + t[1], 0), je100 = nr => teile.reduce((a, [id, m]) => a + nutr(F.get(id), nr) * m, 0) / g;
  const lm = LM.get(schluessel), e = lm ? lm.e : Math.round(je100('203') * 10) / 10, kcal = lm ? lm.kcal : Math.round(je100('208')), p = Math.round(Math.max(5, Math.min(900, x.p || g)) / 5) * 5;
  if(e * 4 > kcal * 1.25 + 8 || kcal > 905){ weg.push([name, `unplausibel ${e} g, ${kcal} kcal`]); continue; }
  namen.add(schluessel); behalten.push(x);
  aus.push([name, e, kcal, p, e >= 3 ? (/topfen/i.test(name) && x.q === 'Käse' ? 'Topfen' : x.q || '') : '', x.auch || '', x.en]);
}
const ziel = path.join(__dirname, '..', 'welt.js');
fs.writeFileSync(ziel, `/* Erzeugt von ki/training/baue_welt.js. ${aus.length} Lebensmittel und Gerichte. Werte je 100 g nach USDA FoodData Central (FNDDS), Portion in Gramm.
   Felder: Name, Eiweiß, kcal, Portion, Eiweißquelle, weitere Suchwörter, Beschreibung fürs Foto. */
window.KI_WELT = { liste: ${JSON.stringify(aus)}.map(([n, e, kcal, p, q, auch, en]) => ({ n, e, kcal, p, q, auch, en })) };
`);
fs.writeFileSync(path.join(__dirname, 'welt_quelle.json'), '[\n' + behalten.map(x => JSON.stringify(x)).join(',\n') + '\n]\n');
console.log(`${aus.length} Einträge, ${weg.length} verworfen, ${(fs.statSync(ziel).size / 1024 | 0)} KB`);
for(const [n, warum] of weg.slice(0, 40)) console.log('   ', n, '–', warum);
