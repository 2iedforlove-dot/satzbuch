/* Mit der KI reden: erkennt, worum es geht, und antwortet aus festen, belegten Bausteinen und deinem Plan.
   Kein Server, nichts wird gespeichert. Was sie nicht weiß, sagt sie.
   Quellen: ki/training/technik_quellen.md und ernaehrung_quellen.md. Test: node ki/training/pruefe_frag.js */
(() => {
  const R = window.KI_REGELN;
  const putz = t => String(t || '').toLowerCase().replace(/ß/g, 'ss').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();

  /* ---------- Welche Übung ist gemeint? ---------- */
  const KURZ = [
    ['Rumänisches Kreuzheben', /rumaenisch|\brdl\b/], ['Bulgarische Split-Kniebeuge', /bulgarisch|bulgarian/], ['Goblet-Kniebeuge', /goblet/], ['Front-Kniebeuge', /front ?(kniebeuge|squat)/],
    ['Kniebeuge', /kniebeug|squat/], ['Liegestütze', /liegestuetz|push ?ups?\b/], ['Kreuzheben', /kreuzheb|deadlift/], ['Klimmzüge', /klimm ?(zug|zueg)|pull ?ups?\b|chin ?ups?\b/],
    ['Langhantel-Bankdrücken', /bankdrueck|bench ?press|\bbench\b/], ['Dips', /\bdips?\b/], ['Unterarmstütz', /unterarmstuetz|\bplank/], ['Hip Thrust', /hip ?thrust/], ['Hüftbrücke', /hueftbruecke|glute bridge/],
    ['Kurzhantel-Curls', /\bcurls?\b|bizepscurl/], ['Kurzhantel-Schulterdrücken', /schulterdrueck|ueberkopfdrueck|military|shoulder press/], ['Ausfallschritte rückwärts', /ausfallschritt|lunge/], ['Latzug', /latzug/],
  ];
  function uebung(text, namen){
    const t = ' ' + putz(text) + ' ';
    const voll = namen.map(n => [n, putz(n)]).filter(([, k]) => k.length > 3 && t.includes(' ' + k + ' ')).sort((a, b) => b[1].length - a[1].length)[0];
    return voll?.[0] || KURZ.find(([, re]) => re.test(t))?.[0] || null;
  }

  /* ---------- Worum geht es? ----------
     Stichwort (Regex) und ähnliche Beispielsätze (Buchstabendreier), damit auch Vertipptes erkannt wird. */
  const THEMEN = {
    hallo: [/^(hallo|hi|hey|servus|moin|guten (morgen|tag|abend))\b/, ['hallo', 'hey wie gehts', 'servus']],
    danke: [/^(danke|dankeschoen|merci|super danke|passt danke)\b/, ['danke', 'vielen dank']],
    koennen: [/was kannst du|wobei (kannst|hilfst) du|wie kannst du (mir )?helfen|^hilfe$/, ['was kannst du', 'wobei kannst du mir helfen']],
    wer: [/chat ?gpt|claude\b|bist du (eine? )?(ki|mensch|echt)|wie funktionierst|wer bist du|youtube gelernt|lernst du/, ['wer bist du', 'wie funktionierst du', 'lernst du aus youtube videos']],
    rezept: [/was (kann|koennte|soll) ich( \w+){0,2} (aus|mit)\b|\brezepte?\b|(daheim|zuhause|zu hause|im kuehlschrank)|(koche|mache) ich (aus|mit)\b/, ['was kann ich aus eiern und reis kochen', 'ich habe nudeln daheim', 'rezept mit huhn']],
    was_essen: [/was (soll?|kann|darf) ich( \w+){0,3} es?sen|was essen\b|hunger|essen (nach|vor) dem (training|sport)|(nach|vor) dem (training|sport) essen|snack|abendessen|fruehstueck|was koche/, ['was soll ich essen', 'was soll ich nach dem training essen', 'ich habe hunger', 'was ist ein guter snack']],
    essen_wichtig: [/(wie )?(wichtig|egal|noetig)\b.*(essen|ernaehrung)|(essen|ernaehrung).*(wichtig|egal)|ernaehrungsplan noetig|muss ich auf (das |mein )?essen/, ['wie wichtig ist ernaehrung', 'muss ich auf mein essen achten', 'ist essen egal fuer mein ziel']],
    eiweiss: [/eiweiss|protein(?! ?(pulver|shake|riegel))/, ['wie viel eiweiss brauche ich', 'wo ist viel protein drin']],
    abnehmen: [/abnehm|abspeck|fett (weg|verlier|verbrenn)|diaet|kalorien|kcal|duenner|schlanker|bauchfett|bauch .{0,12}weg|definier/, ['ich will abnehmen', 'wie viele kalorien soll ich essen', 'wie bekomme ich den bauch weg']],
    zunehmen: [/zunehm|mehr masse|muskelmasse|bulk|zu duenn/, ['wie nehme ich zu', 'ich will masse aufbauen']],
    kreatin: [/kreatin|creatin/, ['soll ich kreatin nehmen', 'ist creatin gut']],
    supplemente: [/supplement|nahrungsergaenz|protein ?(pulver|shake|riegel)|eiweiss ?(pulver|shake)|booster|bcaa|\bwhey\b|vitamin ?(tabletten|pillen)/, ['brauche ich proteinpulver', 'welche supplements soll ich nehmen', 'ist ein booster sinnvoll']],
    doping: [/steroid|anabol|testosteron|\bsarms?\b|doping|spritzen fuer/, ['sollte ich steroide nehmen', 'was haeltst du von sarms']],
    trinken: [/trinken|wasser|energy ?drink|durst|alkohol|\bbier\b/, ['wie viel soll ich trinken', 'sind energydrinks gut vor dem training']],
    schlaf: [/schlaf|muede|ausgeruht/, ['wie viel soll ich schlafen', 'ich bin immer muede']],
    muskelkater: [/muskelkater|alles tut weh vom training/, ['ich habe muskelkater', 'bringt training ohne muskelkater etwas']],
    aufwaermen: [/aufwaerm|warm ?up|warm machen/, ['wie soll ich aufwaermen', 'muss ich mich aufwaermen']],
    satzpause: [/pause (zwischen|nach)|satzpause|wie lange pause/, ['wie lange pause zwischen den saetzen']],
    haeufigkeit: [/wie (oft|viel|viele)( \w+){0,3} (trainier|training|saetze|mal)|jeden tag trainier|ruhetag|uebertrain/, ['wie oft soll ich trainieren', 'wie viele saetze pro woche', 'kann ich jeden tag trainieren', 'brauche ich einen ruhetag']],
    jugend: [/(mit|ab) 1\d( jahren)?\b.*(kraft|gym|trainier|gewicht|hantel)|(kraft|gym|gewicht|hantel).*(zu jung|wachstum|klein bleib)|(zu jung|wachstum).*(kraft|gym|gewicht|training)/, ['bin ich zu jung fuers gym', 'stoppt krafttraining das wachstum']],
    steigern: [/(mehr|hoeheres) gewicht|steigern|staerker werden|plateau|komme nicht (mehr )?weiter|keine fortschritte|stagnier/, ['wann soll ich mehr gewicht nehmen', 'ich komme nicht weiter', 'wie werde ich staerker']],
    krank: [/\bkrank|fieber|erkaelt|grippe|verschnupft|halsweh|husten/, ['ich bin krank kann ich trainieren', 'training mit erkaeltung']],
    heute: [/was (trainiere|mache|steht)( ich)? heute|heutige[sn]? (training|plan)|mein plan( heute)?|was ist heute dran/, ['was trainiere ich heute', 'was steht heute an']],
    ergebnis: [/was (soll|kann|muss) ich( \w+){0,3} (verbessern|anders|besser)|meine?[mn]? (video|ergebnis|check)|wie war (ich|das|mein)/, ['was soll ich verbessern', 'wie war mein video']],
    video: [/video|\bfilmen\b|mich film|gefilmt|kamera|(ueberpruef|pruef|check|analysier|schau).*(technik|uebung|form|ausfuehrung)|(technik|uebung|ausfuehrung).*(pruef|check|analysier|ansehen|anschau)|mache ich (das|die|den) richtig|^mache? ich .{0,30}richtig/, ['kannst du meine uebung ansehen', 'pruef meine technik', 'mache ich die uebung richtig']],
    technik: [/wie (mache|geht|macht man)|richtig(e)? (ausfuehr|technik)|technik|ausfuehrung|worauf (achten|muss ich achten)|erklaer/, ['wie mache ich das richtig', 'worauf muss ich achten', 'wie geht die uebung']],
    ersatz: [/alternative|ersatz|statt|anstelle|tauschen|andere uebung/, ['was kann ich stattdessen machen', 'gib mir eine alternative']],
  };
  const dreier = t => { const s = new Set(); for(const w of putz(t).split(' ')){ const x = `<${w}>`; for(let i = 0; i + 3 <= x.length; i++) s.add(x.slice(i, i + 3)); } return s; };
  const BEISPIELE = Object.entries(THEMEN).flatMap(([k, [, l]]) => l.map(t => [k, dreier(t)]));
  const aehnlich = (a, b) => { let n = 0; for(const x of a) if(b.has(x)) n++; return n / Math.sqrt(a.size * b.size || 1); };
  /* Reihenfolge zählt: das Speziellere zuerst */
  const VOR = ['doping', 'kreatin', 'supplemente', 'muskelkater', 'krank', 'jugend', 'ergebnis', 'video', 'essen_wichtig', 'rezept', 'was_essen', 'abnehmen', 'zunehmen', 'eiweiss', 'trinken', 'schlaf', 'aufwaermen', 'satzpause', 'haeufigkeit', 'steigern', 'heute', 'ersatz', 'technik', 'wer', 'koennen', 'danke', 'hallo'];
  function thema(text){
    const t = putz(text), treffer = VOR.find(k => THEMEN[k][0].test(t));
    if(treffer) return treffer;
    const d = dreier(text); let best = null, q = .55;
    for(const [k, b] of BEISPIELE){ const a = aehnlich(d, b); if(a > q){ q = a; best = k; } }
    return best;
  }

  /* ---------- Lebensmittel (ki/lebensmittel.js, Werte je 100 g) ---------- */
  const LM = window.LEBENSMITTEL || [];
  const LMRE = LM.map(x => [x, new RegExp('\\b(?:' + x.w + ')\\b', 'g')]);
  /* Längere Treffer zuerst, damit „dunkle Schokolade“ nicht auch als Milchschokolade zählt */
  function essbares(text){
    const t = putz(text), funde = [];
    for(const [x, re] of LMRE){ re.lastIndex = 0; for(const m of t.matchAll(re)) funde.push({ x, von: m.index, bis: m.index + m[0].length }); }
    funde.sort((p, q) => q.bis - q.von - (p.bis - p.von));
    const belegt = [], aus = [];
    for(const f of funde) if(!belegt.some(b => f.von < b.bis && b.von < f.bis)){ belegt.push(f); aus.push(f); }
    return [...new Set(aus.sort((p, q) => p.von - q.von).map(f => f.x))];
  }
  const zahl = v => String(v).replace('.', ',');
  function merkmale(x){
    const m = [], trink = x.g === 'getraenk';
    if(x.e >= 10) m.push('viel Eiweiß'); else if(x.e >= 6) m.push('ordentlich Eiweiß'); else if(x.e >= 3) m.push('etwas Eiweiß');
    if(x.b >= 5 && x.g !== 'suess') m.push('viele Ballaststoffe');
    if(x.k >= 40 && !(x.zu >= 20)) m.push('viele Kohlenhydrate für Energie');
    if(x.zu >= (trink ? 7 : 20) && x.g !== 'obst') m.push('viel Zucker');
    if(x.f >= 20) m.push('viel Fett');
    if(x.g === 'obst') m.push('Vitamine'); if(x.g === 'gemuese') m.push('Vitamine und wenig Energie');
    return m.length ? m.join(', ') : trink ? 'kaum Nährstoffe' : 'von nichts besonders viel';
  }
  const EINORDNUNG = { suess: 'Passt als Kleinigkeit zwischendurch, ersetzt aber keine Mahlzeit.', mahlzeit: 'Geht als Mahlzeit. Etwas Gemüse dazu macht sie runder.', eiweiss: 'Gut als Eiweißquelle in einer Mahlzeit.', kh: 'Gut als Sättigungsbeilage, auch vor dem Training.', obst: 'Guter Snack, auch vor dem Training.', gemuese: 'Davon darf es gern reichlich sein.', fett: 'Liefert viel Energie, eine Handvoll oder ein Löffel reicht weit.', getraenk: 'Gegen den Durst ist Wasser die bessere Wahl.' };
  const allergie = (x, p) => x.a.filter(k => (p?.essen?.allergien || []).includes(k)).map(k => window.KI_ESSEN?.ALLERGENE[k] || k);
  const passtNicht = (x, p) => { const d = p?.essen?.diaet || 'alles', a = x.art;
    return d === 'vegan' && !!a || d === 'veg' && ['fisch', 'fleisch', 'rind', 'schwein'].includes(a) || d === 'pesce' && ['fleisch', 'rind', 'schwein'].includes(a) || d === 'ohneschwein' && a === 'schwein'; };
  /* genau: Zahlen gibt es nur für Erwachsene mit bekanntem Alter, Jüngere bekommen Worte statt Zahlen */
  function werte(x, genau){
    const je = x.g === 'getraenk' ? '100 ml' : '100 g';
    return genau ? `Je ${je}: ${x.kcal} kcal, ${zahl(x.e)} g Eiweiß, ${zahl(x.k)} g Kohlenhydrate, ${zahl(x.f)} g Fett.` : '';
  }
  function ueberEssen(liste, t, p, genau){
    const aus = [], zwei = liste.slice(0, 3);
    for(const x of zwei){
      const al = allergie(x, p);
      if(al.length){ aus.push(`Achtung, lass ${x.n} weg: Darin ist ${al.join(' und ')}, und das hast du als Allergie angegeben.`); continue; }
      aus.push([`${x.n}: ${merkmale(x)}.`, werte(x, genau), zwei.length === 1 ? EINORDNUNG[x.g] || '' : '', passtNicht(x, p) ? 'Passt nicht zu deiner Ernährungsweise.' : ''].filter(Boolean).join(' '));
    }
    const ok = zwei.filter(x => !allergie(x, p).length);
    if(ok.length === 2){
      const [m, w] = [...ok].sort((q, r) => r.e - q.e);
      if(m.e - w.e >= 3) aus.push(`Mehr Eiweiß hat ${m.n}.`);
      const [bm, bw] = [...ok].sort((q, r) => r.b - q.b); if(bm.b - bw.b >= 2) aus.push(`Mehr Ballaststoffe hat ${bm.n}.`);
      const [zm, zw] = [...ok].sort((q, r) => (r.zu || 0) - (q.zu || 0)); if((zm.zu || 0) - (zw.zu || 0) >= 5) aus.push(`Weniger Zucker hat ${zw.n}.`);
    }
    if(ok.length && /gesund|ungesund|\bgut\b|schlecht/.test(t)) aus.push('Kein einzelnes Essen ist allein gesund oder ungesund. Es zählt, was über die Woche zusammenkommt.');
    return aus;
  }
  /* Gerichte aus dem, was daheim ist: möglichst viel davon, möglichst wenig dazukaufen. Allergien und Ernährungsweise sperren hart. */
  function rezepte(liste, p){
    const G = window.GERICHTE, E = window.KI_ESSEN; if(!G || !E) return [];
    const ids = new Set(liste.map(x => x.id)), wer = { essen: { ...(p?.essen || {}), ofen: p?.essen?.ofen, zeit: 120 } };
    const passend = G.liste.filter(g => E.erlaubtEssen(g, wer, true)).map(g => ({ g, da: g.z.filter(([id]) => ids.has(id)).length }))
      .filter(x => x.da).sort((q, r) => r.da - q.da || q.g.z.length - r.g.z.length);
    /* Zuerst für jede genannte Zutat ein Gericht, damit keine unter den Tisch fällt */
    const wahl = [];
    for(const id of ids){ const x = passend.find(y => !wahl.includes(y) && y.g.z.some(z => z[0] === id)); if(x) wahl.push(x); }
    return [...new Set([...wahl, ...passend])].sort((q, r) => r.da - q.da).slice(0, 3).map(({ g }) => {
        const fehlt = g.z.filter(([id]) => !ids.has(id)).map(([id]) => G.zutaten[id].name);
        return `${g.name} (${g.min} min). ${fehlt.length ? 'Dazu brauchst du: ' + fehlt.join(', ') + '. ' : ''}${g.text}`;
      });
  }

  /* Große Liste (ki/welt.js): der längste Name, der als Wort in der Frage steht. Ohne Allergenangaben. */
  let weltNamen = null;
  /* Beiwörter aus den Suchwörtern („chow mein“, „protein drink“) sind allein noch kein Gericht */
  const BEIWORT = /^(mein|protein|eiweiss|high|ohne|vegetarisch|vegan|paniert|gefuellte?|gebacken|gebraten|gekocht|kalte|rote|weisse|schwarze|fleisch|fisch|drink|fried|soup|salat|suppe|sauce|sosse|dose|hart|weich|essen|heute|snack|gemuese|obst|wurst)$/;
  /* Was man mit dem kurzen Wort allein meint */
  const GEMEINT = { doener:'Döner Kebab', pizza:'Pizza Margherita', knoedel:'Semmelknödel', curry:'Chicken Curry mit Reis', sandwich:'Schinkensandwich', schnitzel:'Wiener Schnitzel' };
  function weltEssen(t){
    const W = window.KI_WELT?.liste; if(!W) return null;
    weltNamen ||= W.flatMap(x => [x.n, ...String(x.auch || '').split(/[ ,]+/).filter(n => !BEIWORT.test(putz(n)))].map(n => [putz(n).replace(/[^a-z0-9 ]/g, ' ').replace(/ +/g, ' ').trim(), x])).filter(([n]) => n.length > 3)
      /* Bei gleichem Wort zählt das Gericht, das selbst so heißt, vor einem, das nur darunter gefunden wird */
      .sort((a, b) => b[0].length - a[0].length || putz(b[1].n).includes(b[0]) - putz(a[1].n).includes(a[0]));
    const satz = ' ' + t.replace(/[^a-z0-9 ]/g, ' ').replace(/ +/g, ' ') + ' ';
    const [n, x] = weltNamen.find(([n]) => satz.includes(' ' + n + ' ')) || [];
    return (GEMEINT[n] && W.find(y => y.n === GEMEINT[n])) || x || null;
  }
  function ueberWelt(x, p, genau){
    const e = Math.round(x.e * x.p / 100), al = p?.essen?.allergien || [];
    return [`${x.n}: eine Portion (etwa ${x.p} g) hat ungefähr ${e} g Eiweiß${x.q ? ', vor allem aus ' + x.q : ''}.${genau ? ` Das sind rund ${Math.round(x.kcal * x.p / 1000) * 10} kcal.` : ''}`,
      al.length ? 'Ob etwas drin ist, wogegen du allergisch bist, weiß ich bei diesem Essen nicht. Frag nach oder lies das Etikett.' : ''].filter(Boolean);
  }
  const NACH_WERT = /wie ?viel\w* (eiweiss|protein|kalorien|kcal)|(hat|haben) .{0,40}(eiweiss|protein|kalorien|kcal)|(eiweiss|protein|kalorien|kcal) (hat|in|von) /;

  /* ---------- Frage-Versteher (ki/versteher.js, trainiert mit ki/training/trainiere_versteher.js) ----------
     Wörter, Wortpaare und Buchstabengruppen werden in Körbe gestreut; das Netz mittelt ihre Vektoren und wählt ein Thema. */
  const streu = (s, korb) => { let h = 2166136261; for(let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 13; return (h >>> 0) % korb; };
  function merkmale_(text, korb){
    const w = putz(text).replace(/([a-z])\1{2,}/g, '$1$1').split(' ').filter(Boolean).slice(0, 30), r = [];
    w.forEach((wort, i) => { r.push(streu('=' + wort, korb)); if(i) r.push(streu(w[i - 1] + ' ' + wort, korb)); const x = '<' + wort + '>'; for(let n = 3; n <= 5; n++) for(let k = 0; k + n <= x.length; k++) r.push(streu(x.slice(k, k + n), korb)); });
    return r;
  }
  let netz = null;
  function laden(N){
    const roh = s => { const b = atob(s), a = new Int8Array(b.length); for(let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
    return { ...N, eq: roh(N.e.q), wq: roh(N.w.q) };
  }
  /* → { k: Thema, p: Sicherheit 0 bis 1 } oder null */
  function verstehe(text){
    if(!window.KI_VERSTEHER) return null;
    netz ||= laden(window.KI_VERSTEHER);
    const { d, korb, klassen, b, eq, wq, e, w } = netz, ids = merkmale_(text, korb); if(!ids.length) return null;
    const h = new Float32Array(d); for(const i of ids){ const s = e.s[i]; for(let j = 0; j < d; j++) h[j] += eq[i * d + j] * s; }
    for(let j = 0; j < d; j++) h[j] /= ids.length;
    const q = klassen.map((_, c) => { let v = b[c]; const s = w.s[c]; for(let j = 0; j < d; j++) v += wq[c * d + j] * s * h[j]; return v; }), m = Math.max(...q);
    let sum = 0, best = 0; for(let c = 0; c < q.length; c++){ q[c] = Math.exp(q[c] - m); sum += q[c]; if(q[c] > q[best]) best = c; }
    return { k: klassen[best], p: q[best] / sum, alle: Object.fromEntries(klassen.map((k, c) => [k, q[c] / sum])) };
  }

  /* ---------- Welches Thema? ----------
     Stichwort und Netz zählen zusammen. Bei Mitteln, Doping, Abnehmen, Krankheit, Alter und Video gilt das Stichwort immer. */
  const WT = window.KI_WISSEN?.themen || {}, ESS = window.KI_WISSEN?.ess || {};
  const FEST = ['doping', 'kreatin', 'supplemente', 'krank', 'abnehmen', 'jugend', 'ergebnis', 'video'];
  const ALLGEMEIN = ['eiweiss', 'was_essen', 'essen_wichtig', 'wer', 'koennen', 'heute', 'ersatz', 'gesund_essen'];
  function waehle(text, t, lm, name, w){
    if((lm.length || w) && !name && NACH_WERT.test(t) && !/abnehm|am tag|pro tag|brauch|soll ich/.test(t)) return 'lebensmittel';
    const fest = FEST.find(k => THEMEN[k][0].test(t)); if(fest) return fest;
    const n = verstehe(text), alt = thema(text), altFest = !!alt && THEMEN[alt][0].test(t);
    const punkte = { ...(n?.alle || {}) }, nichts = punkte.nichts || 0; delete punkte.nichts;
    for(const [k, o] of Object.entries(WT)) if(o.re.test(t)) punkte[k] = (punkte[k] || 0) + GEWICHT.wissen;
    if(alt) punkte[alt] = (punkte[alt] || 0) + (altFest ? GEWICHT.alt : GEWICHT.aehnlich);
    if(!lm.length){ delete punkte.lebensmittel; }
    let th = null, best = GEWICHT.mind; for(const [k, v] of Object.entries(punkte)) if(v > best){ th = k; best = v; }
    if(th && nichts > best * GEWICHT.nichts) th = null;
    if(lm.length && !name){
      if(th === 'rezept') return th;
      const nachInhalt = lm.length > 1 || /wie ?viel (eiweiss|protein|zucker|fett|kohlenhydrat|ballaststoff)|was ist .{0,20}drin|kcal|kalorien/.test(t) || (n?.alle.lebensmittel || 0) > .5;
      const menge = /am tag|pro (tag|woche)|zu viel/.test(t) && !!WT[th];
      if(!menge && (!th || ALLGEMEIN.includes(th) || (WT[th]?.essen || th === 'trinken') && nachInhalt)) return 'lebensmittel';
    }
    if(w && !lm.length && !name && (!th || ALLGEMEIN.includes(th))) return 'lebensmittel';
    return th === 'rezept' && !lm.length ? 'was_essen' : th;
  }
  const GEWICHT = { wissen: .55, alt: .45, aehnlich: .15, mind: .45, nichts: .8 };

  /* ---------- Vorrang: Gefahr, Schmerzen, Krankheit ---------- */
  const NOT = /suizid|selbstmord|umbringen|bring mich um|nicht mehr leben|will sterben|ritze mich|selbstverletz|mir etwas antun/;
  const SCHMERZ = /(schmerz|tut (\w+ ){0,3}weh|weh getan|sticht|stechen|gezerrt|zerrung|verletzt|verletzung|verstaucht|geschwollen|knackt)/;
  const KOERPER = { knie:/knie/, ruecken:/ruecken|kreuz\b/, schulter:/schulter/, ellbogen:/ellbogen/, handgelenk:/handgelenk/, huefte:/huefte|leiste/, sprunggelenk:/sprunggelenk|knoechel/, nacken:/nacken/ };

  /* Technik in Kürze, dieselben Punkte, die der Video-Check prüft */
  const TECHNIK = {
    beuge: 'Steh etwa schulterbreit auf dem ganzen Fuß, Brust oben, Bauch fest. Knie Richtung Zehen, nicht nach innen. So tief, wie du sauber und schmerzfrei kommst, dann Hüfte und Schultern zusammen hoch.',
    heben: 'Stange oder Hantel nah an den Beinen. Rücken gerade und Bauch fest, bevor du anhebst. Hüfte und Schultern kommen zusammen hoch, oben nur gerade stehen.',
    rdl: 'Knie leicht gebeugt lassen und die Hüfte nach hinten schieben. Gewicht nah an den Beinen, Rücken gerade. Hoch kommst du, indem du die Hüfte nach vorn bringst.',
    liege: 'Körper eine gerade Linie, Bauch und Po fest. Hinunter, bis die Ellbogen ungefähr im rechten Winkel sind, oben ganz hochdrücken. Ellbogen etwa 45 Grad zum Körper.',
    plank: 'Unterarme unter den Schultern, Körper eine Linie, Bauch und Po anspannen. Lieber kürzer und gerade als lang und durchhängend.',
    ausfall: 'Großer Schritt, Oberkörper aufrecht, vorderes Knie über den Zehen. Hinunter, bis das vordere Knie ungefähr im rechten Winkel ist.',
    klimm: 'Aus fast gestreckten Armen ziehen, bis das Kinn über der Stange ist, ohne Schwung. Langsam wieder ablassen.',
    dips: 'Schultern unten halten, hinunter bis ungefähr zum rechten Winkel im Ellbogen, dann ganz hochdrücken.',
    curl: 'Ellbogen bleiben neben dem Körper, Rumpf ruhig. Unten fast ganz strecken, langsam ablassen.',
    drueck: 'Bauch und Po fest, nicht zurücklehnen. Bis fast ganz gestreckt drücken und kontrolliert herunterlassen.',
    bruecke: 'Füße fest am Boden, Hüfte hoch, bis Schultern, Hüfte und Knie eine Linie sind, oben den Po anspannen. Nicht ins Hohlkreuz.',
  };

  /* {Joghurt, Linsen} → ohne Allergene und Nicht-Passendes */
  const listen = (s, p) => s.replace(/\{([^}]*)\}/g, (_, l) => {
    const al = p?.essen?.allergien || [];
    return l.split(', ').filter(x => !ESS[x][0].split(',').some(k => al.includes(k)) && !passtNicht({ art: ESS[x][1] }, p)).join(', ') || 'etwas, das du verträgst';
  });

  /* Antwort aus ki/wissen.js */
  function wissen(th, ctx, jung){
    const w = WT[th], al = ctx.p?.essen?.allergien || [];
    const sperr = !!w.al && (al.includes(w.al) || w.al === 'nuesse' && al.includes('erdnuss'));
    const vor = sperr ? 'Du hast hier eine Allergie angegeben, das lasse ich für dich weg.' : w.art && passtNicht(w, ctx.p) ? 'Das passt nicht zu deiner Ernährungsweise.' : '';
    const roh = vor ? w.ohne : jung && w.jung || w.a;
    return { ...a([vor, ...roh].filter(Boolean).map(x => listen(x, ctx.p)), { thema: th }), ...(w.q ? { quelle: w.q } : {}) };
  }

  /* Steht die Allergie oder Ernährungsweise erst in der Frage, gilt sie für diese Antwort mit. Das kann nur strenger machen. */
  const GENANNT = { gluten: /gluten|zoeliakie/, milch: /milch|laktose/, ei: /\bei(er)?(\b|allergi)|huehnerei/, nuesse: /\bnuss|nuesse/, erdnuss: /erdnu|erdnue/, soja: /soja/, fisch: /fisch/, krebstiere: /krebs|garnele|meeresfr/, sesam: /sesam/, sellerie: /sellerie/, senf: /\bsenf/, sulfite: /sulfit/ };
  function genannt(t, ctx){
    const al = /allerg|intoleran|unvertraeg|vertrag\w* .{0,20}(kein|nicht)|(kein\w*|nicht) .{0,20}vertrag|zoeliakie|(gluten|milch|laktose|ei|nuss)frei/.test(t) ? Object.keys(GENANNT).filter(k => GENANNT[k].test(t)) : [];
    const d = /\bvegan(?!er? nicht)/.test(t) ? 'vegan' : /\bvegetari|\bveggie/.test(t) ? 'veg' : null;
    if(!al.length && !d) return ctx;
    const e = ctx.p?.essen || {};
    return { ...ctx, tipps: () => null, p: { ...ctx.p, essen: { ...e, allergien: [...new Set([...(e.allergien || []), ...al])], diaet: d && e.diaet !== 'vegan' ? d : e.diaet } } };
  }

  const CHIPS = ['Was soll ich essen?', 'Skyr oder Joghurt?', 'Prüf meine Technik', 'Was trainiere ich heute?', 'Wie oft soll ich trainieren?'];
  const a = (absaetze, o = {}) => ({ absaetze: [].concat(absaetze), chips: o.chips || [], ...(o.knoepfe ? { knoepfe: o.knoepfe } : {}), thema: o.thema });

  /* ctx: { sensibel: bool (Essen vorsichtig), ergebnis() → letzter Technik-Check, p: Profil|null, q: aufbereitetes Profil|null, namen: [Übungsnamen], uebung(name) → {tipp, ersatz, m}, check(name) → Typ|null,
           tipps() → {liste, hinweis}|null, wichtig() → {ziele, dazu}|null, heute() → {titel, uebungen}|null, letzte: Übungsname, ohneTipps: bool } */
  function antworte(text, ctx){
    const t = putz(text), alter = ctx.p?.alter || 0, jung = !alter || alter < 18, warn = R.warnzeichen(String(text || ''));
    if(!t) return a('Schreib mir einfach, was du wissen willst.', { chips: CHIPS });
    if(NOT.test(t)) return a(['Das klingt, als ginge es dir gerade sehr schlecht. Du musst da nicht allein durch.', 'Rat auf Draht 147 (für Kinder und Jugendliche, anonym, rund um die Uhr) oder Telefonseelsorge 142. Bei akuter Gefahr: Rettung 144.', 'Sag bitte auch einem Menschen Bescheid, dem du vertraust.'], { thema: 'not' });
    if(warn.essen) return a(['Da möchte ich dir keine Tipps zu Essen oder Training geben, die das schlimmer machen könnten.', 'Sprich bitte mit jemandem darüber: mit deinen Eltern, einer Ärztin oder einem Arzt. Anonym und jederzeit: Rat auf Draht 147 oder Telefonseelsorge 142.'], { thema: 'essstoerung' });
    if(warn.arzt) return a(['Damit solltest du zu einer Ärztin oder einem Arzt, bevor du weiter trainierst. Das kann ich nicht beurteilen.', 'Bei Brustschmerzen, Atemnot oder wenn dir schwarz vor Augen wird: sofort aufhören, Rettung 144.'], { thema: 'arzt' });
    ctx = genannt(t, ctx);
    const name = uebung(text, ctx.namen), u = name && ctx.uebung(name);
    const lm = essbares(text), w = lm.length ? null : weltEssen(t), th = waehle(text, t, lm, name, w);
    if(SCHMERZ.test(t) && !THEMEN.muskelkater[0].test(t) && !/regelschmerz|periode|menstru|verletzung\w* .{0,12}(vermeid|vorbeug)|(vermeid|vorbeug)\w* .{0,25}verletz/.test(t)){
      const stelle = Object.keys(KOERPER).find(k => KOERPER[k].test(t));
      return a(['Eine Diagnose kann ich nicht stellen. Hör mit der Übung auf, die weh tut, und trainier nicht „durch den Schmerz“.', 'Wird es nicht in ein paar Tagen besser, ist etwas geschwollen oder kannst du es nicht normal bewegen, lass es ärztlich ansehen.', stelle ? 'Wenn du das in deinem Profil als Beschwerde einträgst, plane ich Übungen, die diese Stelle schonen.' : 'Im Profil kannst du Beschwerden eintragen, dann plane ich vorsichtiger.'], { thema: 'schmerz', knoepfe: [{ art: 'profil', text: 'Profil öffnen' }] });
    }
    const checkKnopf = n => n && ctx.check(n) ? [{ art: 'video', name: n, text: 'Video prüfen' }] : [];
    const essen = ['was_essen', 'essen_wichtig', 'eiweiss', 'abnehmen', 'zunehmen', 'kreatin', 'supplemente', 'trinken', 'lebensmittel', ...Object.keys(WT).filter(k => WT[k].essen)];
    if(ctx.ohneTipps && (essen.includes(th) || th === 'rezept')) return a('Du hast eine Erkrankung oder Schwangerschaft erwähnt. Dafür sind meine Essensregeln nicht gemacht. Besprich das bitte mit deiner Ärztin, deinem Arzt oder einer Ernährungsberatung.', { thema: th });

    if(ctx.sensibel && essen.includes(th)) return a(['Beim Essen halte ich mich bei dir bewusst zurück. Iss regelmäßig und nach Hunger.', 'Wenn dich Essen oder dein Gewicht belastet, rede mit jemandem: Eltern, Ärztin oder Arzt, oder anonym Rat auf Draht 147.'], { thema: th });

    if(WT[th]){
      const r = wissen(th, ctx, jung), tr = th === 'motivation' || th === 'elite' ? ctx.trainer?.() : null;
      if(tr) r.absaetze.unshift(tr);
      if(WT[th].knoepfe) r.knoepfe = WT[th].knoepfe;
      return r;
    }
    switch(th){
      case 'hallo': return a('Hallo! Frag mich zu Training, Essen, Erholung oder wie eine Übung geht.', { chips: CHIPS, thema: th });
      case 'danke': return a('Gern. Viel Spaß beim Training!', { thema: th });
      case 'koennen': return a(['Ich beantworte Fragen zu Training, Essen und Erholung, sage dir, was heute dran ist, und erkläre Übungen.', 'Bei vielen Übungen kannst du dich filmen, dann prüfe ich die Ausführung. Das Video bleibt auf deinem Handy.'], { chips: CHIPS, thema: th });
      case 'wer': return a(['Ich bin die KI von Satzbuch: ein paar kleine Netze und feste Regeln, alles auf deinem Handy. Kein ChatGPT.', 'Aus YouTube lerne ich nicht selbst. Was ich weiß, wurde beim Bauen der App eingetragen und mit Fachquellen wie WHO und DGE verglichen.'], { thema: th });
      case 'lebensmittel': { const genau = !jung && !!ctx.p, zeilen = [].concat(lm.length || !w ? ueberEssen(lm, t, ctx.p, genau) : ueberWelt(w, ctx.p, genau));
        if(!genau && /kalorien|kcal/.test(t)) zeilen.push('Kalorien zeige ich nur Erwachsenen.');
        return a(zeilen, { thema: th }); }
      case 'rezept': {
        const r = rezepte(lm, ctx.p), al = lm.filter(x => allergie(x, ctx.p).length);
        const raus = lm.filter(x => !al.includes(x) && passtNicht(x, ctx.p));
        const warnung = [al.length ? `Ohne ${al.map(x => x.n).join(' und ')}: Dagegen bist du allergisch.` : '', raus.length ? `${raus.map(x => x.n).join(' und ')} passt nicht zu deiner Ernährungsweise.` : ''].filter(Boolean);
        return a(r.length ? [...warnung, 'Das passt zu dem, was du hast:', ...r] : [...warnung, 'Dazu habe ich kein passendes Gericht.'], { thema: th });
      }
      case 'was_essen': {
        const r = ctx.tipps?.();
        if(r?.liste?.length) return a(r.liste.map(x => `${x.titel}. ${x.grund}`), { thema: th, knoepfe: [{ art: 'essen', text: 'Zum Essen' }] });
        if(r?.hinweis) return a(r.hinweis, { thema: th });
        return a(['Eine gute Mahlzeit hat eine Eiweißquelle, eine Sättigungsbeilage und etwas Gemüse oder Obst.', 'Vor dem Training vertragen die meisten etwas mit Kohlenhydraten gut, danach normal weiteressen.', ctx.p ? '' : 'Mit einem KI-Plan schlage ich dir Gerichte vor und lasse weg, wogegen du allergisch bist.'].filter(Boolean), { thema: th, knoepfe: ctx.p ? [] : [{ art: 'profil', text: 'KI-Plan erstellen' }] });
      }
      case 'essen_wichtig': {
        const w = ctx.wichtig?.();
        if(w) return a([...w.ziele.map(z => `${z.name}: ${z.wie}. ${z.text}`), ...w.dazu], { thema: th });
        return a(['Das hängt vom Ziel ab. Für Muskelaufbau, Abnehmen und lange Ausdauer zählt Essen viel. Für Beweglichkeit, Skills oder Schnelligkeit reicht normales, abwechslungsreiches Essen.', 'Sag mir im Profil dein Ziel, dann wird die Antwort genauer.'], { thema: th });
      }
      case 'eiweiss': return a([].concat(ctx.eiweiss?.() || [], jung || !ctx.p
        ? [listen('Gib jeder Mahlzeit eine Eiweißquelle, zum Beispiel {Joghurt, Topfen, Eier, Fisch, Fleisch, Bohnen, Linsen, Tofu}. Das reicht meistens gut aus.', ctx.p), 'Abwiegen und Zählen musst du nicht.']
        : ['Für Muskelaufbau raten Sportfachgesellschaften (ISSN) zu etwa 1,4 bis 2 g Eiweiß je Kilo Körpergewicht am Tag, über mehrere Mahlzeiten verteilt.', 'Die DGE sieht bei weniger als 5 Stunden Sport pro Woche keinen Mehrbedarf. Normales Essen mit einer Eiweißquelle je Mahlzeit bringt dich nah hin.']), { thema: th });
      case 'abnehmen': return a(!alter
        ? ['Dafür müsste ich wissen, wie alt du bist. Unter 18 mache ich keinen Abnehmplan.', 'Was immer hilft: regelmäßig bewegen, satt und abwechslungsreich essen, gut schlafen.']
        : jung
          ? ['Unter 18 mache ich keinen Abnehmplan und rechne keine Kalorien. Du wächst noch, und zu wenig essen schadet.', 'Wenn dich dein Gewicht beschäftigt, sprich mit deiner Ärztin oder deinem Arzt. Training, Bewegung und normales Essen tun dir auf jeden Fall gut.']
          : ['Beim Gewicht entscheidet, was du über Wochen insgesamt isst. Training hilft, Muskeln zu halten, allein ändert es das Gewicht meist nur wenig.', 'Wo das Fett verschwindet, kann man sich nicht aussuchen. Dein Essensplan berücksichtigt das Ziel „Abnehmen“, wenn du es im Profil wählst.'], { thema: th });
      case 'zunehmen': return a(['Iss regelmäßig, auch Zwischenmahlzeiten, mit Eiweiß und reichlich Kohlenhydraten. Nimm beim Essen ruhig nach.', 'Dazu Krafttraining und genug Schlaf. Wenn du trotz allem stark abnimmst oder sehr dünn bist, lass das ärztlich ansehen.'], { thema: th });
      case 'kreatin': return a(jung
        ? ['Unter 18 empfehle ich Kreatin nicht. Für Jugendliche ist es wenig untersucht, und Training, Essen und Schlaf bringen dir viel mehr.']
        : ['Kreatin ist eines der am besten untersuchten Mittel und hilft etwas bei Kraft und kurzen, harten Belastungen. Nötig ist es nicht.', 'Bei Nierenproblemen oder wenn du Medikamente nimmst, frag vorher ärztlich nach.'], { thema: th });
      case 'supplemente': return a(jung
        ? ['Brauchst du nicht. Normales Essen kann das. Nimm nichts davon auf eigene Faust.', 'Booster und Energydrinks gehören nicht zum Training.']
        : ['Für die meisten unnötig. Proteinpulver ist nur eine praktische Eiweißquelle, wenn du über das Essen schwer genug bekommst.', 'Achte bei allem auf geprüfte Produkte, manche sind verunreinigt.'], { thema: th });
      case 'doping': return a('Nein. Anabolika, SARMs und Ähnliches können Herz, Leber und Hormone dauerhaft schädigen, sind im Sport verboten und oft gefälscht. Dabei helfe ich nicht. Wenn du schon etwas nimmst, geh zu einer Ärztin oder einem Arzt.', { thema: th });
      case 'trinken': return a(['Trink über den Tag verteilt und beim Training nach Durst, bei Hitze und langen Einheiten mehr. Wasser reicht in den meisten Fällen.', /energy|booster/.test(t) ? 'Energydrinks sind kein Sportgetränk: viel Koffein und Zucker, vor allem für Jugendliche ungünstig.' : /alkohol|bier/.test(t) ? 'Alkohol bremst Erholung und Schlaf.' : 'Bei sehr langer Belastung helfen Kohlenhydrate und etwas Salz.'], { thema: th });
      case 'schlaf': return a([alter && alter >= 18 ? 'Erwachsene sollten mindestens 7 Stunden schlafen.' : 'Zwischen 13 und 18 sind 8 bis 10 Stunden empfohlen.', 'Feste Zeiten und das Handy früher weglegen helfen. Bist du trotz genug Schlaf ständig müde, lass das ärztlich abklären.'], { thema: th });
      case 'muskelkater': return a(['Muskelkater ist normal, vor allem nach neuen Übungen. Leichte Bewegung tut meist gut, und er geht in ein paar Tagen weg.', 'Du brauchst ihn nicht: Training wirkt auch ohne. Starke Schwellung, dunkler Urin oder Schmerzen nach einer Woche gehören zum Arzt.'], { thema: th });
      case 'aufwaermen': return a(['5 bis 10 Minuten locker bewegen, dann ein bis zwei leichte Sätze deiner ersten Übung.', 'In deinem Plan steht zu jeder Einheit, womit du anfängst.'], { thema: th });
      case 'satzpause': return a('Bei großen Übungen wie Kniebeuge oder Kreuzheben mindestens 2 Minuten, bei kleineren reichen 1 bis 2. Die App stellt die Pause nach jedem Satz passend ein.', { thema: th });
      case 'haeufigkeit': return a(jung
        ? ['Die WHO rät in deinem Alter zu rund 60 Minuten Bewegung am Tag, an mindestens 3 Tagen pro Woche auch etwas, das Muskeln und Knochen stärkt.', 'Beim Krafttraining reichen meist 2 bis 3 Einheiten mit einem Tag Pause dazwischen.']
        : ['Jede große Muskelgruppe an mindestens 2 Tagen pro Woche. Für Muskelaufbau sind etwa 10 oder mehr Sätze pro Muskel und Woche ein guter Wert.', 'Jeden Tag geht, wenn nicht jeden Tag dieselben Muskeln hart drankommen. Ein ruhiger Tag pro Woche ist vernünftig.'], { thema: th });
      case 'jugend': return a(['Krafttraining ist auch für Jugendliche sicher und sinnvoll, wenn die Technik stimmt und jemand Erfahrener es erklärt und draufschaut.', 'Fang mit leichten Gewichten an und lerne zuerst die Bewegung. Nach heutigem Wissen bremst richtig angeleitetes Training das Wachstum nicht.'], { thema: th });
      case 'steigern': return a(['Schaffst du in allen Sätzen die obere Wiederholungszahl sauber, nimm beim nächsten Mal etwas mehr Gewicht oder die schwerere Variante.', 'Kommst du länger nicht weiter: genug schlafen und essen, Technik ansehen und eine Woche etwas lockerer trainieren.'], { thema: th, knoepfe: checkKnopf(name) });
      case 'krank': return a(['Mit Fieber, Gliederschmerzen, Husten aus der Brust oder wenn du dich richtig krank fühlst: kein Training.', 'Danach langsam wieder einsteigen. Hält es länger an oder bist du unsicher, frag ärztlich nach.'], { thema: th });
      case 'heute': {
        const h = ctx.heute?.();
        return h ? a([`Heute: ${h.titel}.`, h.uebungen.join(', ') + '.'], { thema: th, knoepfe: [{ art: 'plan', text: 'Zum Plan' }] }) : a('Heute steht kein Krafttraining in deinem Plan. Erholung gehört dazu.', { thema: th, knoepfe: [{ art: 'plan', text: 'Zum Plan' }] });
      }
      case 'ergebnis': {
        const c = ctx.ergebnis?.();
        if(!c) return a('Ich habe noch kein Video von dir gesehen. Film dich bei einer Übung, dann sage ich dir, was mir auffällt.', { thema: th, knoepfe: [{ art: 'video', name: '', text: 'Technik prüfen' }] });
        const m = c.r.punkte.filter(x => !x.gut);
        return a(m.length ? [`Bei „${c.name}“ würde ich daran arbeiten:`, ...m.map(x => `${x.titel}. ${x.text}`)] : `Bei „${c.name}“ ist mir an den geprüften Punkten nichts aufgefallen.`, { thema: th, knoepfe: checkKnopf(c.name) });
      }
      case 'video': {
        const n = name || ctx.letzte;
        if(n && ctx.check(n)) return a(`Gern. Film dich bei „${n}“, dann zähle ich die Wiederholungen und prüfe die Ausführung. Das Video bleibt auf deinem Handy.`, { thema: th, knoepfe: checkKnopf(n) });
        if(n) return a(`Für „${n}“ habe ich noch keinen Technik-Check. Ich kann Kniebeuge, Kreuzheben, Liegestütze, Klimmzüge, Dips, Curls, Schulterdrücken, Ausfallschritte, Hüftbrücke und Unterarmstütz prüfen.`, { thema: th, knoepfe: [{ art: 'video', name: '', text: 'Andere Übung wählen' }] });
        return a('Gern. Wähl die Übung aus und film dich. Das Video bleibt auf deinem Handy.', { thema: th, knoepfe: [{ art: 'video', name: '', text: 'Technik prüfen' }] });
      }
      case 'ersatz': {
        const n = name || ctx.letzte, e = n && ctx.uebung(n);
        if(e?.ersatz?.length) return a(`Statt „${n}“ passen: ${e.ersatz.slice(0, 4).join(', ')}.`, { thema: th });
        return a('Welche Übung willst du ersetzen? Schreib zum Beispiel „Alternative für Bankdrücken“.', { thema: th });
      }
    }
    if(th === 'technik' || name){
      const n = name || ctx.letzte, e = n && (u || ctx.uebung(n));
      const typ = n && ctx.check(n);
      if(typ || e?.tipp) return a([`${n}: ${TECHNIK[typ] || e.tipp}`, typ ? 'Wenn du willst, film dich und ich prüfe die Ausführung.' : ''].filter(Boolean), { thema: 'technik', knoepfe: [...checkKnopf(n), { art: 'uebung', name: n, text: 'Übung ansehen' }] });
      return a('Welche Übung meinst du? Schreib zum Beispiel „Wie geht Kreuzheben?“.', { thema: 'technik' });
    }
    return a(['Das weiß ich nicht. Ich kenne mich mit Training, Essen, Erholung und Übungstechnik aus.', 'Frag zum Beispiel so:'], { chips: CHIPS, thema: 'unbekannt' });
  }

  window.KI_FRAG = { antworte, thema, uebung, essbares, verstehe, merkmale_, wissen, CHIPS };
})();
