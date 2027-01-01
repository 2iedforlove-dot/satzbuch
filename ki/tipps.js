/* Tipps zum Essen: feste Regeln, keine Zahlen zu Kalorien, kein Nachzählen, kein Tadel.
   Woher die Regeln kommen, steht in ki/training/ernaehrung_quellen.md.
   Lebensmittel schlägt diese Datei nur als Gerichte aus gerichte.js vor, damit Allergien und Ernährungsweise immer gelten.
   In den Texten selbst steht deshalb kein Lebensmittel, das ein Allergen sein kann. */
(() => {
  const { liste: G } = window.GERICHTE, R = window.KI_REGELN, S = window.KI_ESSEN;
  const GRUPPEN = { eiweiss:'Eiweiß', kh:'Sattmacher', gemuese:'Gemüse', obst:'Obst' };
  const SLOTS = ['frueh', 'mittag', 'snack', 'abend'], ENDE = { frueh:10, mittag:14, snack:17, abend:22 }, ART = { frueh:'f', mittag:'h', snack:'s', abend:'h' };
  const SLOT_T = { frueh:'Zum Frühstück', mittag:'Zu Mittag', snack:'Als Snack', abend:'Am Abend' };

  /* ---------- Was steckt in einem Gericht? ---------- */
  const KH = /^(hafer|vollbrot|roggen|knaecke|gfbrot|pita|wrap|maiswrap|bw|reis|nudel|vnudel|gfnudel|reisnudel|couscous|bulgur|quinoa|hirse|erdapfel|suesskart)$/;
  const GEMUESE = /^(tomate|dosentom|gurke|paprika|karotte|brokkoli|spinat|zucchini|karfiol|erbse|mais|champ|salat|kraut|rotkraut|fisole|kuerbis|ruebe|lauch|sauerkraut|salsa)$/;
  const OBST = /^(banane|apfel|birne|orange|beere|himbeer|traube|mango|ananas|kiwi|apfelmus|rosinen|dattel|marille)$/;
  const menge = (g, re) => g.z.reduce((a, [id, n]) => a + (re.test(id) ? n : 0), 0);
  function teileVon(g){
    const t = [];
    if(g.e >= (g.art === 's' ? 10 : 18)) t.push('eiweiss');
    if(menge(g, KH) >= 20) t.push('kh');
    if(menge(g, GEMUESE) >= 60) t.push('gemuese');
    if(menge(g, OBST) >= 20) t.push('obst');
    return t;
  }
  /* Eigene Einträge: aus den Wörtern raten, was dabei war. Der Nutzer kann es ändern. */
  const wort = s => new RegExp('(^|[^a-zäöüß])(' + s + ')', 'i');
  const WOERTER = {
    eiweiss: [wort('huhn|hühn|hendl|hähnchen|chicken|pute|fleisch|schnitzel|steak|wurst|schinken|leberkäs|fisch|lachs|thunfisch|forelle|garnele|ei$|ei |eier|eierspeis|omelett|spiegelei|skyr|topfen|quark|joghurt|jogurt|käse|milch|protein|tofu|soja|linsen|bohnen|kichererbse|hummus|burger|kebab|döner|gulasch|faschiert|bolognese'), /(würstel|schnitzerl|kebap)/i],
    kh: [wort('brot|semmel|weckerl|kornspitz|toast|nudel|pasta|spaghetti|lasagne|pizza|reis|risotto|erdäpfel|erdapfel|kartoffel|pommes|knödel|gnocchi|spätzle|müsli|muesli|porridge|hafer|cornflakes|wrap|döner|kebab|burger|sandwich|couscous|bulgur|pancake|palatschink|kaiserschmarr|waffel|keks|kuchen'), /(brot|nudeln|knödel|semmel|weckerl|fleckerl)/i],
    gemuese: [wort('salat|gemüse|tomate|paradeiser|gurke|paprika|karotte|brokkoli|spinat|kraut|zucchini|erbsen|mais|kürbis|karfiol|fisolen|champignon|schwammerl|ratatouille'), /(salat|gemüse)/i],
    obst: [wort('obst|apfel|äpfel|banane|beeren|erdbeer|himbeer|heidelbeer|birne|orange|mandarine|traube|kiwi|mango|melone|marille|pfirsich|kirsche|zwetschke|ananas'), /(beeren|obstsalat)/i],
  };
  const erkenne = text => Object.keys(GRUPPEN).filter(k => WOERTER[k].some(re => re.test(String(text || '').trim())));

  /* ---------- Wann zählt Essen wie viel? ---------- */
  const STUFE_T = { 3:'zählt viel', 2:'zählt mit', 1:'kein Kopfzerbrechen nötig' };
  const stunden = p => ((p.tage || []).length * (p.minuten || 45) + (p.sport || []).reduce((a, s) => a + (s.tage || []).length * 60, 0)) / 60;
  const ohneTipps = p => { const t = String(p.text || ''); return R.warnzeichen(t).krank || /schwanger|stillzeit|ich stille|krebs|chemo/i.test(t); };
  const ZIEL_NAME = { muskel:'Muskeln aufbauen', kraft:'Kraft', abnehmen:'Abnehmen', tempo:'Schnelligkeit', ausdauer:'Ausdauer', cali:'Skills', beweglich:'Beweglichkeit', gesund:'Fit bleiben' };
  const NORMAL = 'Hier entscheidet vor allem das Training. Eine besondere Sporternährung brauchst du nicht, abwechslungsreich und satt essen reicht.';
  function wichtig(p){ /* p = aufbereitetes Profil: unter 18 ist Abnehmen schon entfernt */
    const z = R.zielGewichte(p), top = Object.keys(z).filter(k => z[k] > 0).sort((a, b) => z[b] - z[a]).slice(0, 2), lang = p.minuten >= 75;
    const T = {
      muskel: [3, 'Ohne genug Essen und Eiweiß wächst wenig. Eine Eiweißquelle bei jeder Mahlzeit reicht meistens schon. Auf die Minute nach dem Training kommt es nicht an.'],
      kraft: [2, 'Stärker wirst du vor allem durch das Training. Genug essen und regelmäßig Eiweiß unterstützen das.'],
      abnehmen: [3, 'Beim Gewicht entscheidet vor allem, was du über Wochen insgesamt isst. Training allein ändert es meist nur wenig. Ein einzelner Tag ist egal.'],
      ausdauer: lang ? [3, 'Bei langen Einheiten sind Kohlenhydrate dein Treibstoff. Iss vorher ordentlich und fülle danach auf.'] : [2, 'Bis etwa eine Stunde reicht normales Essen. Bei längeren Einheiten werden Sattmacher wichtiger.'],
      tempo: [1, NORMAL], cali: [1, NORMAL], beweglich: [1, NORMAL], gesund: [1, NORMAL],
    };
    const ziele = top.map(k => ({ ziel:k, name:ZIEL_NAME[k], stufe:T[k][0], wie:STUFE_T[T[k][0]], text:T[k][1] })).filter((x, i, l) => l.findIndex(y => y.text === x.text) === i);
    const dazu = [], h = stunden(p), muskel = z.muskel >= .3;
    if(h < 5 && p.alter >= 19 && p.alter < 65) dazu.push(muskel ? 'Du trainierst unter 5 Stunden pro Woche. Die DGE sieht dabei keinen Mehrbedarf an Eiweiß, Sportfachgesellschaften raten für Muskelaufbau zu etwas mehr.' : 'Du trainierst unter 5 Stunden pro Woche. Laut DGE brauchst du dafür nicht mehr Eiweiß als andere.');
    if(p.alter < 18) dazu.push('Du wächst noch: Iss dich satt. Nahrungsergänzungen nicht auf eigene Faust nehmen, und Energydrinks gehören nicht zum Training.');
    else dazu.push('Pulver und Nahrungsergänzungen brauchst du dafür nicht, normales Essen kann das.');
    return { ziele, dazu };
  }

  /* ---------- Was als Nächstes? ---------- */
  const naechster = (eintraege, stunde) => { if(stunde >= 22) return null; const da = new Set(eintraege.map(x => x.m)); return SLOTS.find(s => stunde < ENDE[s] && !da.has(s)) || null; };
  /* Gericht, das die Lücke füllt: nur erlaubte, nach dem, was der Nutzer mag; die drei besten wechseln sich ab */
  function vorschlag(q, slot, brauch, ohne, tag){
    const kand = art => G.filter(g => g.art === art && S.erlaubtEssen(g, q) && teileVon(g).includes(brauch) && !ohne.includes(g.name));
    let l = kand(ART[slot]); if(!l.length && slot !== 'snack') l = kand('s'); if(!l.length) return null;
    l = l.map(g => [g, S.punkteEssen(g, q, [], [])]).sort((a, b) => b[1] - a[1]).slice(0, 3);
    return l[tag % l.length][0].name;
  }
  /* ctx: { p, q, eintraege, plan:{slot:Gericht}, stunde, tag, training:{ heute, erledigt, minuten, ausdauer } } */
  function tipps(ctx){
    const { p, q, eintraege = [], plan = {}, stunde, tag = 0 } = ctx, tr = ctx.training || {};
    if(ohneTipps(p)) return { liste:[], hinweis:'Weil du eine Krankheit oder Schwangerschaft erwähnt hast, gibt die App dazu keine Tipps. Besprich dein Essen mit deinem Arzt oder einer Diätologin. Mitschreiben kannst du trotzdem.' };
    const z = R.zielGewichte(q), muskel = z.muskel + z.kraft >= .4, jung = q.alter < 18, liste = [];
    const da = new Set(eintraege.flatMap(x => x.teile || [])), namen = eintraege.map(x => x.n);
    const slot = naechster(eintraege, stunde), vor = tr.heute && !tr.erledigt && stunde < 20, nach = tr.erledigt;
    const langOderHart = tr.minuten >= 60 || tr.ausdauer;

    if(slot){
      const g = plan[slot] && !namen.includes(plan[slot].name) ? plan[slot] : null, drin = g ? teileVon(g) : [];
      let brauch = null, grund = '';
      if(nach){ brauch = 'eiweiss'; grund = 'Training geschafft. Eiweiß in den nächsten Stunden liefert den Muskeln Baustoff. Beeilen musst du dich nicht.'; }
      else if(vor && langOderHart){ brauch = 'kh'; grund = 'Falls du heute noch trainierst: Sattmacher davor geben dir dafür Energie.'; }
      else if(eintraege.length && !da.has('eiweiss')){ brauch = 'eiweiss'; grund = muskel ? 'Heute war noch keine Eiweißquelle dabei. Auf drei bis vier Mahlzeiten verteilt nutzt dein Körper es gut.' : 'Heute war noch keine Eiweißquelle dabei. Sie hält satt und gehört zu einer ausgewogenen Ernährung.'; }
      else if(eintraege.length && !da.has('gemuese') && !da.has('obst')){ brauch = 'gemuese'; grund = 'Heute war noch kein Gemüse oder Obst dabei. Die WHO rät, jeden Tag reichlich davon zu essen.'; }
      else if(vor) grund = 'Dein Training heute ist kurz. Dafür musst du nichts Besonderes essen.';
      else if(muskel) grund = 'Eine Eiweißquelle bei jeder Mahlzeit ist das Wichtigste für dein Ziel.';
      else grund = 'Iss, worauf du Hunger hast. Dafür brauchst du keine besondere Regel.';
      const passt = g && (!brauch || drin.includes(brauch));
      const anders = passt || !brauch ? null : vorschlag(q, slot, brauch, [...namen, ...(g ? [g.name] : [])], tag);
      if(passt || g && !anders) liste.push({ art:'naechstes', m:slot, titel:`${SLOT_T[slot]}: ${g.name}`, grund: passt ? grund : 'Steht heute in deinem Plan.', gericht:g.name });
      else if(g) liste.push({ art:'naechstes', m:slot, titel:`${SLOT_T[slot]}: ${anders}`, grund: `${grund} Dein geplantes Gericht hat davon wenig, dieses passt besser.`, gericht:anders });
      else { const v = brauch && anders || vorschlag(q, slot, muskel ? 'eiweiss' : 'kh', namen, tag); liste.push({ art:'naechstes', m:slot, titel: v ? `${SLOT_T[slot]}: ${v}` : `${SLOT_T[slot]}: was dir schmeckt`, grund, ...(v ? { gericht:v } : {}) }); }
    } else liste.push({ art:'fertig', titel:'Für heute passt das', grund:'Du musst nichts nachholen und nichts ausgleichen.' });

    if(tr.heute && !tr.erledigt && tr.ausdauer && tr.minuten >= 75 && stunde < 20) liste.push({ art:'lang', titel:'Bei langem Ausdauertraining', grund:'Wird es länger als eine gute Stunde und anstrengend, hilft etwas schnell Verdauliches zwischendurch.' });
    else if(tr.heute && !tr.erledigt && stunde < 20) liste.push({ art:'trinken', titel:'Trinken: Wasser reicht', grund:'Nimm eine Flasche zum Training mit. Sportgetränke brauchst du bei normalem Training nicht.' });
    else if(!tr.heute) liste.push(muskel ? { art:'pause', titel:'Pause heute: normal weiteressen', grund:'Die Muskeln arbeiten nach dem Training noch mindestens einen Tag lang weiter.' } : { art:'pause', titel:'Pause heute', grund:'Ohne Training musst du auf nichts Besonderes achten.' });

    if(jung && liste.length < 3 && !slot) liste.push({ art:'satt', titel:'Noch Hunger?', grund:'Dann iss ruhig noch etwas. Du wächst und trainierst, dein Körper braucht das.' });
    return { liste };
  }

  /* Unabhängige Prüfung eines Ergebnisses. Muss immer leer sein. */
  function pruefe(r, ctx){
    const f = [], { q } = ctx, e = q.essen || {};
    const texte = r.liste.map(t => t.grund + ' ' + (t.gericht ? t.titel.replace(t.gericht, '') : t.titel)).join(' ') + ' ' + (r.hinweis || '');
    if(/kcal|kalorie|gramm|\d ?g\b|zu viel|serie|streak|versäumt|vergessen/i.test(texte)) f.push('Druck oder Zahl: ' + texte);
    if(q.alter < 18 && /abnehm|weniger essen|\bdiät\b/i.test(texte)) f.push('Abnehmen unter 18');
    if(/milch|joghurt|skyr|käse|nuss|nüsse|soja|tofu|fisch|lachs|\bei\b|\beier|brot|nudel|sesam|sellerie|senf/i.test(texte)) f.push('Lebensmittel im Text: ' + texte);
    for(const t of r.liste) if(t.gericht){
      const g = G.find(x => x.name === t.gericht), plan = Object.values(ctx.plan || {}).includes(g);
      if(!g){ f.push('unbekanntes Gericht ' + t.gericht); continue; }
      for(const [id] of g.z) if(window.GERICHTE.zutaten[id].allergene.some(a => (e.allergien || []).includes(a))) f.push('Allergie: ' + g.name);
      if(!plan && !S.erlaubtEssen(g, q)) f.push('nicht erlaubt: ' + g.name);
    }
    if(r.liste.length > 3) f.push('zu viele Tipps');
    return f;
  }

  window.KI_TIPPS = { GRUPPEN, SLOTS, teileVon, erkenne, wichtig, tipps, naechster, pruefe, stunden, ohneTipps };
})();
