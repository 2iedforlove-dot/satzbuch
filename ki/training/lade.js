/* Lädt die App-Dateien in Node, in der Reihenfolge wie index.html */
const fs = require('fs'), path = require('path');
global.window = global;
const w = console.warn; console.warn = () => {};
const wurzel = path.join(__dirname, '..', '..');
for(const f of ['plan', 'extras', 'varianten', 'katalog', 'wochenplan', 'ki/merkmale', 'ki/gerichte', 'ki/regeln', 'ki/essen', 'ki/tipps', 'ki/ki', 'ki/technik', 'ki/lebensmittel', 'ki/wissen', 'ki/versteher', 'ki/trainer', 'ki/eiweiss', 'ki/welt', 'ki/frag']){
  const p = path.join(wurzel, f + '.js'); if(fs.existsSync(p)) require(p);
}
console.warn = w;
