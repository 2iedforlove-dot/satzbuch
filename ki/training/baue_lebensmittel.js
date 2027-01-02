/* Baut ki/lebensmittel.js: Nährwerte je 100 g für die Zutaten aus den Gerichten und für Alltags-Essen.
   node ki/training/baue_lebensmittel.js <sr.json>   (sr.json wie bei baue_gerichte.js, Quelle USDA FoodData Central, SR Legacy, CC0) */
const fs = require('fs'), path = require('path');
const { ZUTATEN } = require('./gerichte_quelle.js');
const fdc = new Map(JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).map(x => [x[0], x])); let f = 0;

/* Andere Wörter, unter denen man nach einer Zutat fragt */
const AUCH = { hafer: 'hafer|porridge', vollbrot: 'vollkornbrot', roggen: 'roggenbrot|schwarzbrot', wrap: 'wraps?|tortilla', reis: 'reis', nudel: 'nudeln?|pasta|spaghetti', vnudel: 'vollkornnudeln?', erdapfel: 'erdaepfel|erdapfel|kartoffeln?',
  suesskart: 'suesskartoffeln?', linsen: 'linsen', kicher: 'kichererbsen', kidney: 'kidneybohnen|bohnen', tofu: 'tofu', huhn: 'huhn|huehnchen|hendl|haehnchen|chicken|huehnerbrust', pute: 'pute|truthahn', rind: 'rindfleisch|steak', rindhack: 'faschiertes|hackfleisch|rinderfaschiertes|rinderhack',
  schwein: 'schweinefleisch|schweinsfilet', lachs: 'lachs', thun: 'thunfisch', seelachs: 'seelachs|weissfisch', forelle: 'forelle', garnele: 'garnelen|shrimps?', ei: 'ei|eier', milch: 'milch|kuhmilch', joghurt: 'joghurt|jogurt', skyr: 'skyr', huetten: 'huettenkaese|cottage',
  gouda: 'gouda|kaese', mozz: 'mozzarella', hart: 'parmesan|hartkaese', butter: 'butter', sojadrink: 'sojadrink|sojamilch', mandeldrink: 'mandeldrink|mandelmilch', oel: 'olivenoel', banane: 'bananen?', apfel: 'apfel|aepfel', birne: 'birnen?', orange: 'orangen?', beere: 'heidelbeeren?|blaubeeren?',
  himbeer: 'himbeeren?', traube: 'trauben|weintrauben', marille: 'marillen|aprikosen', tomate: 'tomaten?|paradeiser', gurke: 'gurken?', paprika: 'paprika', karotte: 'karotten?|moehren?', brokkoli: 'brokkoli|broccoli', spinat: 'spinat', fisole: 'fisolen|gruene bohnen', kuerbis: 'kuerbis',
  ruebe: 'rote rueben?|rote bete', avocado: 'avocado', mandel: 'mandeln?', walnuss: 'walnuesse|walnuss', hasel: 'haselnuesse|haselnuss', cashew: 'cashews?', erdmus: 'erdnussmus|erdnussbutter', honig: 'honig', schoko: 'dunkle schokolade|zartbitter', chia: 'chia(samen)?', lein: 'leinsamen' };
const GRUPPE = { eiweiss: 'huhn keule pute putehack rindhack rind schwein schinken lachs thun seelachs forelle garnele ei skyr huetten tofu edamame linsen rlinsen kicher kidney wbohne sbohne milch joghurt gouda mozz feta hart frisch ricotta sojadrink',
  kh: 'hafer vollbrot roggen knaecke gfbrot pita wrap maiswrap bw reis nudel vnudel gfnudel reisnudel couscous bulgur quinoa hirse erdapfel suesskart', obst: 'banane apfel birne orange beere himbeer traube mango ananas kiwi rosinen dattel marille apfelmus zitrone',
  gemuese: 'tomate dosentom mark gurke paprika karotte zwiebel knob brokkoli spinat zucchini karfiol erbse mais champ salat kraut rotkraut fisole kuerbis ruebe lauch sauerkraut ingwer petersil basil olive',
  fett: 'oel roel butter rahm kokos avocado mandel walnuss hasel cashew erdmus sonnen kuerbisk chia lein sesam tahin hummus mandeldrink pesto', suess: 'honig schoko kakao', wuerze: 'sojasauce senf salsa curry bruehe' };
const gruppeVon = Object.fromEntries(Object.entries(GRUPPE).flatMap(([g, l]) => l.split(' ').map(id => [id, g])));

/* Alltags-Essen, das in keinem Gericht vorkommt: id: Name | USDA | Gruppe | Allergene | Art | Suchwörter */
const ALLTAG = `
pizza: Pizza Margherita (Tiefkühl) | 170317 | mahlzeit | gluten,milch | m | pizza
burger: Hamburger | 170693 | mahlzeit | gluten | rind | hamburger|burger
pommes: Pommes (aus dem Ofen) | 170452 | kh | | | pommes|pommfrites|fritten
semmel: Semmel | 175031 | kh | gluten | | semmel|broetchen|weckerl
toast: Weißbrot | 172818 | kh | gluten | | weissbrot|toast
cornflakes: Cornflakes | 174648 | kh | gluten | | cornflakes
muesli: Knuspermüsli | 171646 | kh | gluten,nuesse | | muesli|granola|knuspermuesli
riegel: Müsliriegel | 167542 | suess | gluten,nuesse | | muesliriegel
milchschoko: Milchschokolade | 167587 | suess | milch,soja | m | schokolade|schoko|milchschokolade
nussaufstrich: Nuss-Nougat-Creme | 168000 | suess | nuesse,milch,soja | m | nutella|nougatcreme|nussaufstrich
gummi: Fruchtgummi | 167989 | suess | | schwein | gummibaerchen|fruchtgummi|gummibaeren|weingummi
kekse: Butterkekse | 174950 | suess | gluten,milch,ei | m | kekse?|butterkekse
kuchen: Schokokuchen | 174934 | suess | gluten,milch,ei | m | kuchen|torte
krapfen: Krapfen | 172759 | suess | gluten,milch,ei | m | krapfen|donut
croissant: Croissant | 174987 | kh | gluten,milch,ei | m | croissant|kipferl
eis: Vanilleeis | 167575 | suess | milch | m | eis|eiscreme
chips: Chips | 169677 | suess | | | chips|kartoffelchips
popcorn: Popcorn (ohne Fett) | 167959 | kh | | | popcorn
brezel: Brezel | 169064 | kh | gluten | | brezel|laugenbrezel
zucker: Zucker | 169655 | suess | | | zucker
marmelade: Marmelade | 169641 | suess | | | marmelade|konfituere
ketchup: Ketchup | 168556 | wuerze | | | ketchup
mayo: Mayonnaise | 171009 | fett | ei | m | mayo|mayonnaise
cola: Cola | 174852 | getraenk | | | cola|coca cola|pepsi
eistee: Eistee | 174847 | getraenk | | | eistee
osaft: Orangensaft | 169098 | getraenk | | | orangensaft|o saft
asaft: Apfelsaft | 173933 | getraenk | | | apfelsaft
energy: Energydrink | 173210 | getraenk | | | energydrink|energy drink|red ?bull|monster
kaffee: Kaffee (schwarz) | 171890 | getraenk | | | kaffee
wuerstel: Frankfurter Würstel | 172964 | eiweiss | | schwein | wuerstel|frankfurter|wuerstchen
salami: Salami | 174603 | eiweiss | | schwein | salami
fleischwurst: Fleischwurst | 173856 | eiweiss | | schwein | fleischwurst|extrawurst|wurst
nuggets: Chicken Nuggets | 173297 | eiweiss | gluten | fleisch | nuggets
fischstaeb: Fischstäbchen | 174195 | eiweiss | fisch,gluten | fisch | fischstaebchen
nussmix: Nussmischung | 170585 | fett | nuesse,erdnuss | | nuesse|nussmix
erdnuss: Erdnüsse | 173806 | fett | erdnuss | | erdnuesse|erdnuss
wmelone: Wassermelone | 167765 | obst | | | wassermelone|melone
erdbeere: Erdbeeren | 167762 | obst | | | erdbeeren?
marillefrisch: Pfirsich | 169928 | obst | | | pfirsich
zwetschke: Zwetschken | 169949 | obst | | | zwetschken?|pflaumen?
kirsche: Kirschen | 171719 | obst | | | kirschen?
kohlrabi: Kohlrabi | 168424 | gemuese | | | kohlrabi
radieschen: Radieschen | 169276 | gemuese | | | radieschen
spargel: Spargel | 168389 | gemuese | | | spargel
whey: Proteinpulver (Molke) | 173180 | eiweiss | milch | m | proteinpulver|whey|eiweisspulver
`;
const rund = (n, k) => +(n || 0).toFixed(k ?? 1);
const liste = [];
function dazu(id, name, nr, gruppe, allergene, art, worte){
  const q = fdc.get(+nr); if(!q){ f++; console.log('FEHLER', id, nr); return; }
  /* Der eigene Name zählt immer als Suchwort („Haferflocken“, „Lachsfilet“), geschrieben wie putz() in frag.js den Text liefert */
  const putz = t => t.toLowerCase().replace(/ß/g, 'ss').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/\s*[(,].*$/, '').replace(/[^a-z0-9|?() ]/g, ' ').trim();
  const alle = [...new Set([...worte.split('|').map(w => w.replace(/-/g, ' ')), putz(name)])].join('|');
  const n = q[2]; liste.push({ id, n: name, g: gruppe, a: allergene, art, w: alle,kcal: Math.round(n.kcal), e: rund(n.e), f: rund(n.f), k: rund(n.k), b: rund(n.b), zu: n.zu == null ? null : rund(n.zu) });
}
for(const l of ALLTAG.trim().split('\n')){
  const [, id, rest] = l.match(/^(\w+):\s*(.*)$/), t = rest.split(' | '), teile = rest.split('|').map(s => s.trim());
  dazu(id, teile[0], teile[1], teile[2], teile[3] ? teile[3].split(',') : [], teile[4] || '', teile.slice(5).join('|'));
}
for(const l of ZUTATEN.trim().split('\n')){
  const [, id, rest] = l.match(/^(\w+):\s*(.*)$/), t = rest.split('|').map(s => s.trim());
  const worte = AUCH[id] || t[0].toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/\s*[(,].*$/, '');
  dazu(id, t[0], t[1], gruppeVon[id] || 'sonst', (t[4] || '').split(',').filter(Boolean), t[5] || '', worte);
}
if(f){ console.log(f, 'Fehler, nichts geschrieben'); process.exit(1); }
const aus = `/* Automatisch gebaut aus ki/training/baue_lebensmittel.js, nicht von Hand ändern.
   Werte je 100 g (roh bzw. wie gekauft): U.S. Department of Agriculture, FoodData Central, SR Legacy (gemeinfrei, CC0). Markenprodukte weichen ab. */
window.LEBENSMITTEL = [
${liste.map(x => JSON.stringify(x)).join(',\n')}
];
`;
fs.writeFileSync(path.join(__dirname, '..', 'lebensmittel.js'), aus);
console.log(liste.length, 'Lebensmittel,', Math.round(aus.length / 1024), 'KB');
