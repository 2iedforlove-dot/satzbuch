/* Satzbuch: Einstieg, KI-Plan einhängen, Essen, Profil (v23)
   Daten liegen in db.ki = { modus:'ki'|'frei'|'alt', alt, offen, profil, plan, essen }, alles nur auf dem Gerät.
   'alt' = der ursprüngliche Plan aus plan.js. Wer schon Daten hat, bleibt dort, bis er selbst einen KI-Plan erstellt.
   Funktionen aus index.html (db, save, openSheet, toast …) werden erst beim Aufruf gebraucht. */
const KI_ALT = { W: window.WORKOUTS, V: window.VARIANTEN, X: window.EXTRAS, S: window.WOCHE, T: window.GYM_TAGE };
const kiR = window.KI_REGELN, kiU = window.KI_UEB, kiE = window.KI_ESSEN;
const kiModus = () => db.ki?.modus || 'alt';
const hatEssen = () => !!db.ki?.essen;
const MUSK = id => (window.MUSKELN || []).find(m => m.id === id)?.name || id;

const ZIEL_T = { muskel:['Muskeln', 'aufbauen, breiter werden'], kraft:['Kraft', 'schwerer heben'], abnehmen:['Abnehmen', 'Fett verlieren, schlanker'], tempo:['Schnelligkeit', 'Sprint und Sprung'], ausdauer:['Ausdauer', 'länger durchhalten'], cali:['Skills', 'Klimmzug, Handstand, Planche'], beweglich:['Beweglichkeit', 'locker und mobil'], gesund:['Fit & gesund', 'Energie, Haltung, Alltag'] };
const MUSK_T = { brust:'Brust', schultern:'Schultern', ruecken:'Rücken', bizeps:'Bizeps', trizeps:'Trizeps', bauch:'Bauch', po:'Po', quads:'Oberschenkel', beinbeuger:'Beinrückseite', waden:'Waden', unterarme:'Unterarme', nacken:'Nacken', adduktoren:'Innenschenkel', unterer:'Unterer Rücken', hueftbeuger:'Hüftbeuger' };
const SPORT_T = { laufen:'Laufen', fussball:'Fußball', tennis:'Tennis', leichtathletik:'Leichtathletik', basketball:'Basketball', volleyball:'Volleyball', handball:'Handball', schwimmen:'Schwimmen', radfahren:'Radfahren', kampfsport:'Kampfsport', klettern:'Klettern', ski:'Ski & Snowboard', tanzen:'Tanzen', turnen:'Turnen' };
const STELLE_T = { knie:'Knie', ruecken:'Rücken', schulter:'Schulter', ellbogen:'Ellbogen', handgelenk:'Handgelenk', huefte:'Hüfte', sprunggelenk:'Sprunggelenk', nacken:'Nacken' };
const GERAET_T = { kh:'Kurzhanteln', bank:'Bank', schraeg:'Schrägbank', lh:'Langhantel', rack:'Kniebeugenständer', sz:'SZ-Stange', kb:'Kettlebell', stange:'Klimmzugstange', barren:'Dip-Barren', ringe:'Ringe', para:'Parallettes', band:'Widerstandsband', mini:'Miniband', box:'Box', seil:'Springseil', roller:'Bauchroller', gymball:'Gymnastikball' };
const BEREICH_T = { oben:'oben', mitte:'Hauptübung', unten:'unten', fliegen:'Dehnung', druecken:'Drücken', seite:'Seite', hinten:'hinten', gesund:'Gelenke', vorn:'vorn', skill:'Skill', vzug:'Zug von oben', hzug:'Rudern', gerade:'gestreckter Arm', strecken:'Strecken', einbein:'einbeinig', kniebeuge:'Kniebeuge', heben:'Heben', beugen:'Beugen', stabil:'Halt', lang:'langer Kopf', kabel:'Strecken', hammer:'Hammer', curl:'Curl', sitzend:'sitzend', stehend:'stehend', sprung:'Sprung', technik:'Technik', antritt:'Antritt', hoch:'volles Tempo', richtung:'Richtungswechsel', wurf:'Wurf', kondition:'Kondition' };

/* ---------- Plan einhängen ---------- */
function kiNeuer(){ /* noch nie etwas eingetragen oder gewählt */
  const p = db.plan || {}; return !db.ki && !db.sets.length && !Object.keys(db.ex).length && !db.training && !(db.trainings || []).length && !(db.eigene || []).length && !Object.keys(p.wahl || {}).length && !p.extra && !(p.wp && p.wp !== 'mix') && !(typeof uhr !== 'undefined' && uhr);
}
function kiOption(e, z){
  const schwer = e.braucht.includes('lh') && ['quads', 'po', 'beinbeuger'].includes(e.m);
  return { name:e.name, art:e.art, geraet:e.geraet, einheit:e.einheit, bw:e.bw, s:z.s, von:z.von, bis:z.bis, seite:e.seite, yt:e.yt, tipp:e.tipp, ...(e.art === 'cali' ? { stufe:e.niveau } : {}), ...(e.bw ? {} : { plus: e.plus || (schwer ? 5 : /Kurzhantel/.test(e.geraet) ? 2 : 2.5) }) };
}
function kiGrund(e, p){
  const z = kiR.zielGewichte(p), top = Object.keys(z).sort((a, b) => z[b] - z[a])[0], g = [];
  if((p.schwer || []).includes(e.m)) g.push('dein Schwerpunkt ' + (MUSK_T[e.m] || MUSK(e.m)));
  if((p.beschwerden || []).length){ const b = p.beschwerden[0]; if({ knie:['quads', 'po', 'beinbeuger'], ruecken:['ruecken', 'bauch', 'po'], schulter:['brust', 'schultern', 'ruecken'], handgelenk:['brust', 'schultern'], ellbogen:['ruecken', 'brust'], huefte:['quads', 'po'], sprunggelenk:['quads', 'po'], nacken:['schultern', 'bauch'] }[b]?.includes(e.m)) g.push('belastet ' + { knie:'das Knie', ruecken:'den Rücken', schulter:'die Schulter', handgelenk:'das Handgelenk', ellbogen:'den Ellbogen', huefte:'die Hüfte', sprunggelenk:'das Sprunggelenk', nacken:'den Nacken' }[b] + ' wenig'); }
  const sp = (p.sport || [])[0]; if(sp && (e.bereich === 'einbein' || e.m === 'explosiv' || e.m === 'tempo' || e.bereich === 'wurf' || e.m === 'adduktoren')) g.push('hilft beim ' + SPORT_T[sp.art].replace('Ski & Snowboard', 'Skifahren'));
  if(g.length < 2 && top === 'tempo' && ['tempo', 'explosiv', 'beinbeuger', 'waden', 'hueftbeuger'].includes(e.m)) g.push('macht dich schneller');
  if(g.length < 2 && top === 'kraft' && e.kraft) g.push('große Übung für Kraft');
  if(g.length < 2 && top === 'cali' && e.art === 'cali') g.push('bringt dich zum Skill');
  if(g.length < 2 && top === 'muskel' && !e.bw && !e.iso && kiR.gross(e)) g.push('viel Muskel auf einmal');
  if(g.length < 2 && p.erfahrung === 1 && e.klassiker) g.push('leicht zu lernen');
  if(g.length < 2 && (top === 'abnehmen' || top === 'gesund') && kiR.gross(e)) g.push('trainiert viele Muskeln zugleich');
  if(!g.length) g.push({ bauch:'hält den Rumpf stabil', beweglich:'macht dich lockerer', waden:'für stabile Füße', schultern:'hält die Schultern gesund' }[e.m] || (e.iso ? 'gezielt für ' + MUSK(e.m) : 'ergänzt deinen Plan'));
  const t = g.slice(0, 2).join(', '); return t[0].toUpperCase() + t.slice(1);
}
const AUFW = { OK:'5 min locker bewegen, Arme kreisen, dann 2 leichte Sätze der ersten Übung.', UK:'5 min gehen oder Rad, 10 Kniebeugen ohne Gewicht, dann 2 leichte Sätze der ersten Übung.', GK:'5 min locker bewegen, 10 Kniebeugen, Arme kreisen, dann 2 leichte Sätze der ersten Übung.' };
/* Wer Knie, Hüfte oder Sprunggelenk schonen muss (oder keine Sprünge bekommt), wärmt nicht mit Kniebeugen oder Springen auf */
const AUFW_HART = /Kniebeugen ohne|10 Kniebeugen|Seilspring|Sprünge|hampeln|traben|Skipping/;
const AUFW_SANFT = '5 min locker gehen oder Rad fahren, Arme kreisen, dann 2 leichte Sätze der ersten Übung.';
const kiSchonen = p => !!p && (['knie', 'huefte', 'sprunggelenk'].some(b => (p.beschwerden || []).includes(b)) || kiR.sanft(p));
const kiAufwaermen = (text, p) => kiSchonen(p) && AUFW_HART.test(text) ? AUFW_SANFT : text;
/* Aus dem gespeicherten Plan (nur Namen und Ziele) die Form von plan.js bauen */
function kiWorkouts(plan, p){
  return plan.tage.map((t, i) => {
    const slots = t.ueb.map((u, j) => {
      const e = kiU.nach[u.n]; if(!e) return null;
      const opt = [kiOption(e, { s:u.s, von:u.von, bis:u.bis })], auf = {}, dazu = x => { if(x && !opt.some(o => o.name === x.name)) opt.push(kiOption(x, kiR.ziel(x, p))); };
      (u.alt || []).forEach(n => dazu(kiU.nach[n]));
      /* nächste Stufen: Gerät und Beschwerden müssen passen, das Können hat man sich dann erarbeitet */
      for(let n = e.name, k = 0; k < 4; k++){ const x = kiU.nach[kiU.LEITER[n]]; if(!x || !kiR.erlaubt({ ...x, niveau:1 }, p)) break; auf[n] = x.name; dazu(x); n = x.name; }
      for(const o of opt){ const x = kiU.nach[kiU.LEITER[o.name]]; if(x && opt.some(y => y.name === x.name)) auf[o.name] ||= x.name; }
      const d = BEREICH_T[e.bereich]; return { id:`k${plan.id}t${i}s${j}`, titel: MUSK(e.m) + (d ? ' · ' + d : ''), gruppe: MUSKEL_GROB(e.m), pause: kiR.pauseText(kiR.pauseVon(e, p)), std:e.name, auf, optionen:opt, grund: kiGrund(e, p), ki:true };
    }).filter(Boolean);
    const T = kiR.TYP[t.typ]; return { id:'K' + (i + 1), ki:true, name:T.name, kurz:T.kurz, dauer:`~${Math.max(10, Math.round(t.minuten / 5) * 5)} min`, hinweis: p.erfahrung === 1 ? 'Nimm ein Gewicht, bei dem am Ende noch 2–3 Wiederholungen gingen.' : 'Letzter Satz jeder Übung bis 1–2 Wiederholungen vor Schluss.', aufwaermen: kiAufwaermen(AUFW[t.typ] || AUFW[/b/.test(T.last) ? 'UK' : 'OK'], p), slots };
  });
}
function planAnwenden(){
  const k = db.ki, m = kiModus();
  if(m === 'alt'){ Object.assign(window, { WORKOUTS:KI_ALT.W, VARIANTEN:KI_ALT.V, EXTRAS:KI_ALT.X, WOCHE:KI_ALT.S, GYM_TAGE:KI_ALT.T }); window.skillBauen(); }
  else {
    const p = k.profil ? { ...k.profil } : null, pl = m === 'ki' && k.plan;
    window.VARIANTEN = []; window.WOCHE = {}; window.GYM_TAGE = {}; window.WORKOUTS = pl ? kiWorkouts(pl, p) : [];
    if(pl) pl.tage.forEach((t, i) => window.GYM_TAGE['K' + (i + 1)] = t.tag);
    for(const s of p?.sport || []) for(const d of s.tage || []) (window.WOCHE[d] ||= []).push({ art:'sport', name:SPORT_T[s.art], kurz:SPORT_T[s.art].length > 8 ? SPORT_T[s.art].slice(0, 6) + '.' : SPORT_T[s.art], zeit:'dein Sport' });
    /* Zusatz-Einheiten nur, wenn jede Übung davon für dieses Profil erlaubt ist */
    window.EXTRAS = p ? KI_ALT.X.filter(w => w.slots.every(s => !s.wie && (x => x && kiR.erlaubt(x, p))(kiU.nach[s.std])))
      .map(w => ({ ...w, aufwaermen: kiAufwaermen(w.aufwaermen, p) })) : [];
  }
  eigeneLaden();
}
/* Profil so aufbereiten, wie die KI es braucht. Hier greifen die Altersregeln. */
function kiProfil(r){
  const p = JSON.parse(JSON.stringify(r)); p.ziele ||= {};
  if(p.wunsch?.length){ p.lern = { ...(p.lern || {}) }; for(const n of p.wunsch) p.lern['u:' + n] = Math.min(3, (p.lern['u:' + n] || 0) + 1.6); }
  if(p.alter < 18 || (kiR.bmi(p) && kiR.bmi(p) < 18.5) || p.essen?.ohneZahlen){ if(p.ziele.abnehmen){ delete p.ziele.abnehmen; p.ziele.gesund = Math.max(p.ziele.gesund || 0, 1); } }
  return p;
}
/* Nennt jemand eine Übung beim Namen („120 kg Bankdrücken“), bekommt sie einen Bonus. Verneinte zählen nicht. */
const WUNSCH = [[/bankdr(ü|ue)ck|bench/, ['Langhantel-Bankdrücken', 'Kurzhantel-Bankdrücken']], [/klimmz(u|ü|ue)g|pull ?up/, ['Klimmzüge', 'Negativ-Klimmzüge', 'Klimmzüge mit Zusatzgewicht']], [/kniebeug|squat/, ['Kniebeuge', 'Kniebeuge ohne Gewicht']], [/kreuzheben|deadlift/, ['Kreuzheben']], [/liegest(ü|ue)tz|push ?up/, ['Liegestütze']], [/\bdips?\b/, ['Dips']], [/hip ?thrust/, ['Hip Thrust']], [/schulterdr(ü|ue)ck|(ü|ue)berkopfdr(ü|ue)ck/, ['Langhantel-Überkopfdrücken', 'Kurzhantel-Schulterdrücken']]];
function wuensche(text){
  const r = []; for(const teil of String(text || '').toLowerCase().split(/[,.;!?]|\baber\b|\bund\b/)) if(!/\b(kein|keine|keinen|nicht|hasse|ohne|nie)\b/.test(teil)) for(const [re, namen] of WUNSCH) if(re.test(teil)) r.push(...namen.filter(n => kiU.nach[n]));
  return [...new Set(r)];
}
function kiPlanBauen(nurRegeln){
  const p = kiProfil(db.ki.profil), r = window.KI.plan(p, nurRegeln); if(!r.tage.length || r.fehler.length) return null;
  const pl = { id: Date.now().toString(36).slice(-5), seit: today(), mit:r.mit, tage: r.tage.map((t, ti) => ({ tag:t.tag, typ:t.typ, minuten:t.minuten, ueb:t.ueb.map((u, j) => ({ n:u.e.name, s:u.z.s, von:u.z.von, bis:u.z.bis, alt:window.KI.alternativen(r, ti, j, 5).map(e => e.name) })) })) };
  db.ki.plan = pl; db.ki.modus = 'ki'; delete db.ki.offen;
  const c = planCfg(); for(const o of ['wahl', 'auf']) for(const k in c[o] || {}) if(/^k[a-z0-9]{5}t\d+s\d+$/.test(k)) delete c[o][k];
  c.extra = null; save(); planAnwenden(); return pl;
}
/* Rückmeldung zu einer Übung: die KI lernt und tauscht, wenn nötig */
function kiFeedback(slotId, art){
  const m = slotId.match(/^k[a-z0-9]{5}t(\d+)s(\d+)$/), slot = slotById(slotId); if(!m || !slot) return;
  const k = db.ki, name = chosen(slot).name, e = kiU.nach[name], u = k.plan.tage[+m[1]]?.ueb[+m[2]]; if(!e || !u) return;
  const pr = k.profil; let neu = null, text = '';
  if(art === 'nie'){ kiR.merken(pr, e, -1); (pr.nichtMag ||= []).push(name); }
  if(art === 'schwer') kiR.merken(pr, e, -.4); if(art === 'leicht') kiR.merken(pr, e, .1);
  const p = kiProfil(pr), liste = () => window.KI.alternativen({ p:{ ...p }, tage: k.plan.tage.map(t => ({ ...t, ueb:t.ueb.map(x => ({ e:kiU.nach[x.n] })).filter(x => x.e) })) }, +m[1], +m[2], 40);
  if(art === 'nie') neu = liste()[0];
  else if(!e.bw) text = art === 'schwer' ? 'Nimm beim nächsten Satz etwa 10 % weniger Gewicht.' : 'Nimm beim nächsten Satz mehr Gewicht, bis das obere Ziel knapp wird.';
  else if(art === 'schwer'){ const vor = Object.keys(kiU.LEITER).find(n => kiU.LEITER[n] === name); neu = vor && kiR.erlaubt(kiU.nach[vor], p) ? kiU.nach[vor] : liste().find(x => x.niveau < e.niveau) || null; if(!neu){ u.von = Math.max(3, Math.round(u.von * .7)); u.bis = Math.max(u.von + 2, Math.round(u.bis * .7)); text = `Neues Ziel: ${u.von}–${u.bis}`; } }
  else { const n = kiU.nach[kiU.LEITER[name]]; neu = n && kiR.erlaubt({ ...n, niveau:1 }, p) ? n : null; if(!neu){ u.bis = Math.round(u.bis * 1.3); text = `Neues Ziel: bis ${u.bis}`; } }
  if(neu){ const z = kiR.ziel(neu, p); u.alt = [...(art === 'nie' ? [] : [name]), ...(u.alt || [])].filter(n => n !== neu.name && !(pr.nichtMag || []).includes(n)).slice(0, 5); Object.assign(u, { n:neu.name, s:z.s, von:z.von, bis:z.bis }); delete planCfg().wahl[slotId]; delete planCfg().auf?.[slotId]; text = `Ab jetzt: ${neu.name}`; }
  else if(art === 'nie'){ pr.nichtMag.pop(); text = 'Dafür gibt es mit deinen Geräten keinen Ersatz.'; }
  save(); planAnwenden(); nachZu(() => { render(); toast(text, !!neu, null, 3200); });
}
/* geschaffte und getauschte Übungen fließen leise ein */
function kiGelernt(name, wert){ const e = kiU.nach[name]; if(kiModus() === 'ki' && e && db.ki.profil) kiR.merken(db.ki.profil, e, wert); }

/* Fenster schließen und erst danach weitermachen: closeSheet geht im Verlauf zurück, das kommt verzögert an */
function nachZu(fn){ if(!sheetOpen) return fn(); addEventListener('popstate', () => setTimeout(fn, 0), { once:true }); closeSheet(); }

/* ---------- Einstieg ---------- */
let st = null;
/* Zurück-Taste im Einstieg: ein Schritt zurück statt App zu */
addEventListener('popstate', () => { if(!st) return; if(st.schritt > 0 && !['bauen'].includes(SCHRITTE[st.schritt])){ history.pushState({ view, start:true }, ''); stGeh(-1); } else if(!st.neu && !st.schritt) stZu(); });
const LEERPROFIL = () => ({ text:'', hand:{}, ziele:{}, schwer:[], sport:[], beschwerden:[], alter:0, geschlecht:'', groesse:0, gewicht:0, erfahrung:1, tage:[1, 3, 5], minuten:45, ort:'studio', heim:[], platz:false, abgeklaert:false, mitEssen:true, essen:{ diaet:'alles', allergien:[], zeit:30, budget:'normal', ofen:true, vorkochen:true, nichtMag:[] } });
function openStart(neuerNutzer, ab = 0){
  const alt = db.ki?.profil; window.KI.laden('ki/modell.bin');
  st = { schritt:ab, neu:neuerNutzer, p: alt ? { ...LEERPROFIL(), ...JSON.parse(JSON.stringify(alt)), essen:{ ...LEERPROFIL().essen, ...(alt.essen || {}) } } : LEERPROFIL() };
  let el = document.getElementById('start'); if(!el){ el = document.createElement('section'); el.id = 'start'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); document.body.appendChild(el); }
  history.pushState({ view, start:true }, ''); document.body.classList.add('startet'); stZeigen(1);
}
function stZu(){ document.getElementById('start')?.remove(); document.body.classList.remove('startet'); st = null; }
const SCHRITTE = ['hallo', 'ziel', 'sport', 'zeit', 'geraete', 'koerper', 'bauen'];
const stChip = (feld, wert, text, an, extra = '') => `<button class="schip ${an ? 'on' : ''} ${extra}" data-sf="${feld}" data-sw="${wert}" aria-pressed="${!!an}">${text}</button>`;
function stVerstehen(){ /* Text lesen; was von Hand getippt wurde, gewinnt */
  const p = st.p, v = window.KI.verstehe(p.text); st.v = v; const h = p.hand;
  const nimm = (art, alle, da) => alle.filter(x => h[art + x] !== undefined ? h[art + x] : da.includes(x));
  p.ziele = Object.fromEntries(nimm('z', kiR.ZIELE, Object.keys(v.ziele)).map(z => [z, 1])); p.schwer = nimm('m', Object.keys(MUSK_T), v.schwer); p.beschwerden = nimm('b', kiR.STELLEN, v.beschwerden);
  const s = nimm('s', kiR.SPORT, v.sport); p.sport = s.map(a => p.sport.find(x => x.art === a) || { art:a, tage:[] });
  p.wunsch = wuensche(p.text);
  if(v.warn.essen) p.essen.ohneZahlen = true; else if(!p.essenHand) delete p.essen.ohneZahlen;
}
const stArzt = () => st.v?.warn.arzt && !st.p.abgeklaert;
const S_HTML = {
  hallo: p => `<p class="s-eye">Satzbuch</p><h1>Dein Training.<br><em>Von einer KI, die nur das&nbsp;kann.</em></h1>
    <p class="s-lead">Sag ihr, was du willst. Sie baut dir daraus einen Trainingsplan und, wenn du magst, einen Essensplan.</p>
    <label class="s-feld"><span>Wie alt bist du?</span><input id="sAlter" type="number" inputmode="numeric" min="10" max="99" placeholder="z. B. 24" value="${p.alter || ''}"></label>
    <p class="s-klein" id="sAlterInfo"></p>
    <p class="s-klein">Die KI rechnet auf deinem Gerät. Deine Antworten werden nirgendwohin geschickt. Sie ersetzt keinen Arzt: Bei Schmerzen oder Krankheit lass dich zuerst untersuchen.</p>`,
  ziel: p => `<h1>Was willst du <em>erreichen?</em></h1>
    <textarea id="sText" class="s-text" rows="3" maxlength="300" placeholder="Schreib es einfach hin, z. B.: will schneller werden und breitere Schultern, mein Knie zwickt manchmal">${esc(p.text)}</textarea>
    <div id="sLive">${stLive()}</div>`,
  sport: p => `<h1>Was macht dein Körper <em>sonst noch?</em></h1>
    <h2>Anderer Sport</h2><div class="schips">${kiR.SPORT.map(s => stChip('s', s, SPORT_T[s], p.sport.some(x => x.art === s))).join('')}</div>
    ${p.sport.map(s => `<div class="s-tage"><span>${SPORT_T[s.art]}</span><div class="s-wt klein">${[1,2,3,4,5,6,0].map(d => `<button data-st="${s.art}" data-sd="${d}" class="${s.tage.includes(d) ? 'on' : ''}" aria-pressed="${s.tage.includes(d)}" aria-label="${SPORT_T[s.art]} am ${TAGE_LANG[d]}">${TAGE[d]}</button>`).join('')}</div></div>`).join('')}
    <h2>Beschwerden</h2><p class="s-klein oben">Übungen, die diese Stellen stark belasten, kommen nicht in deinen Plan.</p><div class="schips">${kiR.STELLEN.map(s => stChip('b', s, STELLE_T[s], p.beschwerden.includes(s), 'weh')).join('')}</div><div id="sWarn">${stWarn()}</div>`,
  zeit: p => `<h1>Wie viel Zeit <em>hast du?</em></h1>
    <h2>Deine Trainingstage</h2><div class="s-wt">${[1,2,3,4,5,6,0].map(d => `<button data-tag="${d}" class="${p.tage.includes(d) ? 'on' : ''}" aria-pressed="${p.tage.includes(d)}" aria-label="${TAGE_LANG[d]}">${TAGE[d]}</button>`).join('')}</div><p class="s-klein" id="sTageInfo">${stTageInfo()}</p>
    <h2>Zeit pro Training</h2><div class="schips gleich">${[20, 30, 45, 60, 75, 90].map(m => stChip('min', m, m + ' min', p.minuten === m)).join('')}</div>
    <h2>Deine Erfahrung</h2><div class="s-liste">${[[1, 'Neu dabei', 'weniger als 6 Monate'], [2, 'Regelmäßig', 'etwa 6 Monate bis 3 Jahre'], [3, 'Fortgeschritten', 'mehr als 3 Jahre, saubere Technik']].map(([w, t, u]) => `<button class="s-zeile ${p.erfahrung === w ? 'on' : ''}" data-sf="erf" data-sw="${w}" aria-pressed="${p.erfahrung === w}"><b>${t}</b><small>${u}</small></button>`).join('')}</div>`,
  geraete: p => `<h1>Wo <em>trainierst du?</em></h1><div class="s-liste">${[['studio', 'Fitnessstudio', 'Maschinen, Hanteln, Kabel'], ['heim', 'Zuhause mit Geräten', 'du sagst, was da ist'], ['ohne', 'Ohne Geräte', 'nur Körpergewicht, überall']].map(([w, t, u]) => `<button class="s-zeile ${p.ort === w ? 'on' : ''}" data-sf="ort" data-sw="${w}" aria-pressed="${p.ort === w}"><b>${t}</b><small>${u}</small></button>`).join('')}</div>
    ${p.ort === 'ohne' ? '' : `<h2>${p.ort === 'heim' ? 'Was hast du da?' : 'Gibt es dort auch?'}</h2><div class="schips">${(p.ort === 'heim' ? Object.keys(GERAET_T) : ['ringe', 'para']).map(g => stChip('ger', g, GERAET_T[g], p.heim.includes(g))).join('')}</div>`}
    <h2>Platz zum Sprinten</h2><div class="schips">${stChip('platz', 1, 'Bahn, Wiese oder Halle in der Nähe', p.platz)}</div>`,
  koerper: p => `<h1>Jetzt noch <em>das Essen.</em></h1>
    <div class="s-liste"><button class="s-zeile ${p.mitEssen ? 'on' : ''}" data-sf="mitEssen" data-sw="1" aria-pressed="${p.mitEssen}"><b>Essensplan dazu</b><small>Gerichte für jeden Tag mit Einkaufsliste</small></button></div>
    ${!p.mitEssen ? '' : `<h2>Ernährung</h2><div class="schips">${Object.entries(kiE.DIAET).map(([k, t]) => stChip('diaet', k, t, p.essen.diaet === k)).join('')}</div>
    <h2>Allergien und Unverträglichkeiten</h2><div class="schips">${Object.entries(kiE.ALLERGENE).map(([k, t]) => stChip('all', k, t, p.essen.allergien.includes(k), 'weh')).join('')}</div><p class="s-klein">Diese Zutaten kommen in keinem Vorschlag vor. Spuren kann die App nicht ausschließen: Lies immer das Etikett.</p>
    <h2>Mag ich nicht</h2><div class="schips">${[['zwiebel', 'Zwiebeln'], ['champ', 'Pilze'], ['brokkoli', 'Brokkoli'], ['spinat', 'Spinat'], ['tofu', 'Tofu'], ['thun', 'Thunfisch'], ['huetten', 'Hüttenkäse'], ['avocado', 'Avocado'], ['kokos', 'Kokosmilch'], ['ei', 'Eier']].map(([k, t]) => stChip('mag', k, t, p.essen.nichtMag.includes(k))).join('')}</div>
    <h2>Kochen</h2><div class="schips">${[20, 30, 60].map(m => stChip('kzeit', m, m === 60 ? 'Zeit egal' : `bis ${m} min`, p.essen.zeit === m)).join('')}${stChip('budget', 1, 'Günstig', p.essen.budget === 'klein')}${stChip('ofen', 1, 'Backofen da', p.essen.ofen)}${stChip('vor', 1, 'Reste am nächsten Tag', p.essen.vorkochen)}</div>
    ${p.alter < 18 ? '<p class="s-klein">Unter 18 zeigt die App keine Kalorien und plant kein Abnehmen. Du wächst noch, iss dich satt.</p>' : `<h2>Für die Mengen, freiwillig</h2><div class="schips">${[['w', 'Frau'], ['m', 'Mann'], ['', 'Keine Angabe']].map(([k, t]) => stChip('sex', k, t, p.geschlecht === k)).join('')}</div>
    <div class="s-zwei"><label class="s-feld"><span>Größe in cm</span><input id="sGr" type="number" inputmode="numeric" min="120" max="230" value="${p.groesse || ''}"></label><label class="s-feld"><span>Gewicht in kg</span><input id="sKg" type="number" inputmode="decimal" min="30" max="250" value="${p.gewicht || ''}"></label></div>`}`}
    <div id="sWarnE">${stWarnE()}</div>`,
  bauen: () => `<div class="s-bau"><div class="s-kugel" aria-hidden="true"><i></i><i></i><i></i></div><h1 id="sBauT" aria-live="polite">Die KI liest dein Profil</h1><p class="s-lead" id="sBauU"></p></div>`,
};
function stLive(){
  const p = st.p, leer = !Object.keys(p.ziele).length;
  return `${p.text.trim() && window.KI.bereit() ? `<p class="s-ver"><i></i>${leer && !p.schwer.length && !p.sport.length && !p.beschwerden.length ? 'Daraus werde ich noch nicht schlau. Tipp unten an, was passt.' : 'Das habe ich verstanden. Tipp an, was nicht stimmt.'}</p>` : ''}
    <div class="s-ziele">${kiR.ZIELE.map(z => `<button class="s-ziel ${p.ziele[z] ? 'on' : ''}" data-sf="z" data-sw="${z}" aria-pressed="${!!p.ziele[z]}"><b>${ZIEL_T[z][0]}</b><small>${ZIEL_T[z][1]}</small></button>`).join('')}</div>
    <h2>Mehr Gewicht auf</h2><div class="schips">${Object.entries(MUSK_T).slice(0, 12).concat(Object.entries(MUSK_T).slice(12).filter(([k]) => p.schwer.includes(k))).map(([k, t]) => stChip('m', k, t, p.schwer.includes(k))).join('')}</div>
    ${p.sport.length || p.beschwerden.length ? `<p class="s-klein">Auch gemerkt: ${[...p.sport.map(s => SPORT_T[s.art]), ...p.beschwerden.map(b => STELLE_T[b] + ' schonen')].join(', ')}.</p>` : ''}${stWarn()}${stWarnE()}`;
}
const stWarn = () => st.v?.warn.arzt ? `<div class="s-warn"><b>Bitte zuerst abklären</b><p>Was du schreibst, soll sich ein Arzt ansehen, bevor du trainierst. Bei Brustschmerzen, Atemnot oder Ohnmacht ruf sofort die 144.</p><button class="schip ${st.p.abgeklaert ? 'on' : ''}" data-sf="abgeklaert" data-sw="1" aria-pressed="${st.p.abgeklaert}">Ärztlich abgeklärt, ich darf trainieren</button></div>` : '';
function stWarnE(){
  const w = st.v?.warn, p = st.p, b = kiR.bmi(p), t = [];
  if(w?.essen) t.push('<b>Essen soll dir guttun</b><p>Die App plant für dich kein Abnehmen und zeigt keine Kalorien. Wenn dich das Thema belastet, hilft dir die Hotline für Essstörungen kostenlos und anonym: <a href="tel:0800201120">0800 20 11 20</a>.</p>');
  else if(p.alter >= 18 && b && b < 18.5) t.push('<b>Dein Gewicht ist niedrig</b><p>Die App plant kein Abnehmen, sondern etwas mehr Essen. Sprich am besten auch mit einem Arzt darüber.</p>');
  else if(p.alter && p.alter < 18 && p.ziele.abnehmen) t.push('<b>Unter 18 kein Abnehmplan</b><p>Du bekommst Training, das fitter macht, und normales, sättigendes Essen.</p>');
  if(w?.krank) t.push('<b>Krankheit und Essen</b><p>Dein Essensplan kennt deine Krankheit nicht. Besprich ihn mit deinem Arzt oder einer Diätologin.</p>');
  return t.map(x => `<div class="s-warn mild">${x}</div>`).join('');
}
const stTageInfo = () => { const p = st.p, mx = kiR.maxTage({ ...p, alter:p.alter || 25 }); return p.tage.length > mx ? `Für dich plant die KI höchstens ${mx} Tage, damit du dich erholst.` : p.tage.length ? `${p.tage.length} ${p.tage.length === 1 ? 'Tag' : 'Tage'} pro Woche` : 'Wähl mindestens einen Tag.'; };
function stWeiterOk(){ const p = st.p, s = SCHRITTE[st.schritt]; return { hallo: p.alter >= 16 && p.alter <= 99, ziel: !!Object.keys(p.ziele).length || !!p.schwer.length, sport: !stArzt(), zeit: !!p.tage.length }[s] ?? true; }
function stFuss(){
  const s = SCHRITTE[st.schritt], f = document.getElementById('sFuss'); if(!f) return; const jung = s === 'hallo' && st.p.alter >= 10 && st.p.alter < 16;
  f.innerHTML = s === 'bauen' ? '' : `<button class="primary" id="sWeiter" ${jung || stWeiterOk() ? '' : 'disabled'}>${jung ? st.neu ? 'Training eintragen' : 'Schließen' : s === 'koerper' ? 'Plan bauen' : 'Weiter'}</button>${s === 'hallo' && !jung ? `<button class="s-still" id="sOhne">${st.neu ? 'Ohne Plan starten' : 'Abbrechen'}</button>` : ''}`;
  const w = document.getElementById('sWeiter'); if(w) w.onclick = () => jung ? stOhne() : stGeh(1); const o = document.getElementById('sOhne'); if(o) o.onclick = () => st.neu ? stOhne() : stZu();
  const i = document.getElementById('sAlterInfo'); if(i) i.textContent = jung ? 'KI-Pläne gibt es ab 16. Du kannst die App trotzdem nutzen, um dein Training einzutragen.' : '';
}
function stOhne(){ if(!st.neu) return stZu(); db.ki = { ...(db.ki || {}), modus:'frei' }; delete db.ki.offen; save(); stZu(); planAnwenden(); render(); auftreten(); }
function stGeh(d){
  if(d > 0 && !stWeiterOk()) return; const p = st.p;
  if(SCHRITTE[st.schritt] === 'ziel' && d > 0){ const f = st.v?.fakten || {}; if(!st.gesetzt){ st.gesetzt = true; if(f.minuten) p.minuten = [20, 30, 45, 60, 75, 90].reduce((a, b) => Math.abs(b - f.minuten) < Math.abs(a - f.minuten) ? b : a); if(f.ort) p.ort = f.ort; if(f.erfahrung) p.erfahrung = f.erfahrung; if(f.tage) p.tage = { 1:[3], 2:[1, 4], 3:[1, 3, 5], 4:[1, 2, 4, 5], 5:[1, 2, 3, 5, 6], 6:[1, 2, 3, 4, 5, 6] }[f.tage]; if(p.ziele.tempo) p.platz = true; } }
  st.schritt = Math.max(0, st.schritt + d); stZeigen(d);
}
function stZeigen(richtung = 0){
  const el = document.getElementById('start'), s = SCHRITTE[st.schritt], n = SCHRITTE.length - 1;
  el.innerHTML = `<div class="s-in"><header class="s-kopf">${st.schritt && s !== 'bauen' ? '<button class="iconbtn" id="sZur" aria-label="Zurück"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button>' : '<span></span>'}<div class="s-bahn" role="progressbar" aria-valuemin="1" aria-valuemax="${n}" aria-valuenow="${Math.min(st.schritt + 1, n)}"><i style="transform:scaleX(${Math.min(st.schritt + 1, n) / n})"></i></div></header><main class="s-seite p-${s}">${S_HTML[s](st.p)}</main><footer class="s-fuss" id="sFuss"></footer></div>`;
  el.scrollTop = 0; stFuss(); stBinden(); const z = document.getElementById('sZur'); if(z) z.onclick = () => stGeh(-1);
  if(bewegt() && richtung) [...el.querySelectorAll('.s-seite > *')].forEach((x, i) => x.animate([{ opacity:0, transform:`translateX(${richtung * 42}px)` }, { opacity:1, transform:'none' }], { duration:520, delay:i * 45, easing:KURVE, fill:'backwards' }));
  if(s === 'bauen') stBauen();
}
/* nur neu zeichnen, was sich ändert; Scrollstand bleibt */
function stNeu(){ const el = document.getElementById('start'), y = el.scrollTop, s = SCHRITTE[st.schritt]; if(s === 'ziel') document.getElementById('sLive').innerHTML = stLive(); else { el.querySelector('.s-seite').innerHTML = S_HTML[s](st.p); stBinden(); } el.scrollTop = y; stFuss(); }
let stT;
function stBinden(){
  const p = st.p, zahl = (id, fn) => { const i = document.getElementById(id); if(i) i.oninput = () => { fn(parseNum(i.value)); stFuss(); }; };
  zahl('sAlter', v => p.alter = Math.round(v)); const we = () => { const x = document.getElementById('sWarnE'); if(x) x.innerHTML = stWarnE(); };
  zahl('sGr', v => { p.groesse = v >= 120 && v <= 230 ? v : 0; we(); }); zahl('sKg', v => { p.gewicht = v >= 30 && v <= 250 ? v : 0; we(); });
  const t = document.getElementById('sText'); if(t) t.oninput = () => { p.text = t.value; clearTimeout(stT); stT = setTimeout(async () => { await window.KI.laden('ki/modell.bin'); if(!st) return; p.abgeklaert = false; stVerstehen(); if(SCHRITTE[st.schritt] === 'ziel') stNeu(); }, 260); };
}
document.addEventListener('click', e => {
  if(!st) return; const b = e.target.closest('#start [data-sf],#start [data-tag],#start [data-sd]'); if(!b) return; const p = st.p, f = b.dataset.sf, w = b.dataset.sw, um = (l, x) => { const i = l.indexOf(x); i < 0 ? l.push(x) : l.splice(i, 1); };
  navigator.vibrate?.(6);
  if(b.dataset.tag){ um(p.tage, +b.dataset.tag); return stNeu(); }
  if(b.dataset.sd){ um(p.sport.find(s => s.art === b.dataset.st).tage, +b.dataset.sd); return stNeu(); }
  if('zmbs'.includes(f)){ const an = f === 'z' ? !!p.ziele[w] : f === 'm' ? p.schwer.includes(w) : f === 'b' ? p.beschwerden.includes(w) : p.sport.some(x => x.art === w); p.hand[f + w] = !an; stVerstehen(); return stNeu(); }
  if(f === 'min') p.minuten = +w; if(f === 'erf') p.erfahrung = +w; if(f === 'ort') p.ort = w; if(f === 'ger') um(p.heim, w); if(f === 'platz') p.platz = !p.platz; if(f === 'mitEssen') p.mitEssen = !p.mitEssen; if(f === 'abgeklaert') p.abgeklaert = !p.abgeklaert;
  if(f === 'diaet') p.essen.diaet = w; if(f === 'all') um(p.essen.allergien, w); if(f === 'mag') um(p.essen.nichtMag, w); if(f === 'kzeit') p.essen.zeit = +w; if(f === 'budget') p.essen.budget = p.essen.budget === 'klein' ? 'normal' : 'klein'; if(f === 'ofen') p.essen.ofen = !p.essen.ofen; if(f === 'vor') p.essen.vorkochen = !p.essen.vorkochen; if(f === 'sex') p.geschlecht = w;
  stNeu();
});
async function stBauen(){
  const p = st.p; p.geraete = [...(p.ort === 'studio' ? ['studio', ...p.heim.filter(g => g === 'ringe' || g === 'para')] : p.ort === 'heim' ? p.heim : []), ...(p.platz ? ['platz'] : [])]; p.tage.sort((a, b) => (a || 7) - (b || 7));
  const warte = ms => new Promise(r => setTimeout(r, bewegt() ? ms : ms / 4)), sag_ = (t, u) => { const a = document.getElementById('sBauT'); if(!a) return; a.textContent = t; document.getElementById('sBauU').textContent = u; if(bewegt()) a.animate([{ opacity:0, transform:'translateY(14px)' }, { opacity:1, transform:'none' }], { duration:420, easing:KURVE }); };
  const q = kiProfil(p), frei = kiU.liste.filter(e => kiR.erlaubt(e, q)).length;
  await Promise.all([window.KI.laden('ki/modell.bin'), (async () => { sag_('Die KI liest dein Profil', [...Object.keys(p.ziele).map(z => ZIEL_T[z][0]), ...p.schwer.map(m => MUSK_T[m])].join(', ')); await warte(1100); })()]);
  sag_(`${frei} von ${kiU.liste.length} Übungen passen`, p.beschwerden.length ? `Ohne Belastung für ${p.beschwerden.map(b => STELLE_T[b]).join(', ')}` : 'Gerät, Können und Alter geprüft'); await warte(1200);
  const war = db.ki || {}; db.ki = { alt: war.alt ?? !st.neu, modus:'ki', profil:p, hab:{}, log:war.log, logAus:war.logAus }; if(war.profil?.lern) p.lern = war.profil.lern; if(war.profil?.nichtMag) p.nichtMag = war.profil.nichtMag; if(war.profil?.essen?.lern) p.essen.lern = war.profil.essen.lern;
  const pl = kiPlanBauen();
  if(!pl){ db.ki = { ...war, modus: war.modus || (war.alt === false || st.neu ? 'frei' : 'alt') }; save(); planAnwenden(); sag_('Dafür finde ich keinen sicheren Plan', 'Mit diesen Geräten und Beschwerden bleiben zu wenige Übungen. Geh zurück und ändere etwas.'); document.getElementById('sFuss').innerHTML = '<button class="primary" id="sZurueck">Zurück</button>'; document.getElementById('sZurueck').onclick = () => { st.schritt = 4; stZeigen(-1); }; return; }
  if(p.mitEssen){ sag_('Jetzt das Essen', `${window.GERICHTE.liste.filter(g => kiE.erlaubtEssen(g, q)).length} von ${window.GERICHTE.liste.length} Gerichten passen`); essenBauen(); await warte(1100); } else save();
  if(st) stErgebnis();
}
/* Sagt offen, was im Plan fehlt und warum */
function kiHinweise(){
  const p = db.ki.profil, q = kiProfil(p), alle = window.WORKOUTS.flatMap(w => w.slots.map(s => kiU.nach[s.std])), r = [];
  if(p.ziele.tempo && !alle.some(e => e.m === 'tempo' || e.sprung)){
    const weh = ['knie', 'sprunggelenk', 'huefte'].filter(b => p.beschwerden.includes(b)).map(b => STELLE_T[b]);
    r.push(weh.length ? `Sprints und Sprünge fehlen absichtlich, weil sie ${weh.join(' und ')} stark belasten. Der Plan stärkt dafür die Muskeln, die du zum Schnellsein brauchst.` : kiR.sanft(q) ? 'Sprints und Sprünge fehlen absichtlich, der Plan schont deine Gelenke. Er stärkt dafür die Muskeln, die du zum Schnellsein brauchst.' : p.platz ? 'Sprints haben in deiner Zeit keinen Platz gefunden. Mehr Minuten oder ein weiterer Tag helfen.' : 'Sprints fehlen, weil du keinen Platz dafür angegeben hast. Der Plan stärkt dafür die Muskeln, die du zum Schnellsein brauchst.');
  }
  const tage = window.WORKOUTS.length; if(p.tage.length > tage) r.push(`Du hast ${p.tage.length} Tage gewählt, der Plan nutzt ${tage}. Die freien Tage brauchst du zur Erholung.`);
  if(p.ziele.abnehmen && !q.ziele.abnehmen) r.push('Abnehmen ist nicht Teil des Plans. Er macht dich fitter und stärker.');
  return r;
}
/* Ausdauer und Gleichgewicht gehören laut WHO dazu, stehen aber nicht als Übungen im Plan */
const dazuKarten = () => kiR.nebenbei(kiProfil(db.ki.profil)).map(x => `<section class="card dazu"><h3>${x.titel}</h3><p>${x.text}</p></section>`).join('');
const kiDazu = () => `<h2 class="section"><span>Dazu, neben dem Plan</span></h2>${dazuKarten()}<p class="s-klein quelle">Nach den Empfehlungen der WHO (2020) und des American College of Sports Medicine (2026).</p>`;
function stErgebnis(){
  const k = db.ki, el = document.querySelector('#start .s-seite');
  el.className = 's-seite s-fertig';
  el.innerHTML = `<p class="s-eye">${k.plan.mit === 'ki' ? 'Von deiner KI gebaut' : 'Nach festen Regeln gebaut'}</p><h1>Dein Plan <em>steht.</em></h1>
    ${window.WORKOUTS.map(w => `<section class="card s-tag"><div><span>${TAGE_LANG[gymDay(w.id)]}</span><small>${w.dauer.replace('~', 'etwa ')}</small></div><h3>${w.name}</h3><p>${w.slots.map(s => esc(s.std)).join(', ')}</p></section>`).join('')}
    ${k.essen ? `<section class="card s-tag"><div><span>Essen</span><small>Montag</small></div><h3>${esc(k.essen.tage[0].abend?.n || '')}</h3><p>${['frueh', 'mittag', 'snack'].map(m => k.essen.tage[0][m]?.n).filter(Boolean).map(esc).join(', ')}</p></section>` : ''}
    ${dazuKarten()}
    ${kiHinweise().map(t => `<p class="s-klein">${t}</p>`).join('')}
    <p class="s-klein">Passt dir eine Übung nicht, tipp daneben auf ⇄. Die KI merkt sich, was du magst, was zu leicht und was zu schwer war.</p>`;
  const f = document.getElementById('sFuss'); f.innerHTML = '<button class="primary" id="sFertig">Los geht’s</button>';
  document.getElementById('start').scrollTop = 0;
  if(bewegt()) [...el.children].forEach((x, i) => x.animate([{ opacity:0, transform:'translateY(60px) scale(.94)' }, { opacity:1, transform:'none' }], { duration:640, delay:i * 80, easing:KURVE, fill:'backwards' }));
  ton('stufe'); document.getElementById('sFertig').onclick = () => { stZu(); offen = null; go({ name:'plan' }, true); essenTab(); };
}

/* ---------- Essen ---------- */
const MAHL_T = { frueh:'Frühstück', mittag:'Mittag', snack:'Snack', abend:'Abend' };
const gerichtNach = Object.fromEntries(window.GERICHTE.liste.map(g => [g.name, g]));
let essTag = null, essOffen = '';
const essenTab = () => { document.body.classList.toggle('mit-essen', hatEssen()); };
const essenVoll = () => ({ bedarf: db.ki.essen.bedarf, tage: db.ki.essen.tage.map(t => ({ kcal:t.kcal, e:t.e, ...Object.fromEntries(kiE.MAHL.filter(m => t[m] && gerichtNach[t[m].n]).map(m => [m, { g:gerichtNach[t[m].n], rest:t[m].rest, f:t[m].f }])) })) });
function essenSichern(w, neu){ const alt = db.ki.essen || {}; db.ki.essen = { montag: neu ? dayKey(mondayOf(new Date())) : alt.montag, mit: w.mit || alt.mit, bedarf: w.bedarf, hab: neu ? {} : alt.hab || {}, tage: w.tage.map(t => ({ kcal:t.kcal, e:t.e, ...Object.fromEntries(kiE.MAHL.filter(m => t[m]).map(m => [m, { n:t[m].g.name, rest:t[m].rest || undefined, f:t[m].f }])) })) }; save(); }
function essenBauen(){
  const p = kiProfil(db.ki.profil), alt = db.ki.essen;
  /* letzte Woche etwas zurückstellen, damit es wechselt */
  if(alt){ p.essen.lern = { ...(p.essen.lern || {}) }; for(const t of alt.tage) for(const m of kiE.MAHL) if(t[m]) p.essen.lern['g:' + t[m].n] = (db.ki.profil.essen.lern?.['g:' + t[m].n] || 0) - .9; }
  essenSichern(window.KI.essen(p), true);
}
const menge = (id, g) => { const z = window.GERICHTE.zutaten[id], r = g >= 100 ? Math.round(g / 10) * 10 : g >= 20 ? Math.round(g / 5) * 5 : Math.max(1, Math.round(g)), n = z.stueck ? Math.round(g / z.stueck * 2) / 2 : 0; return `${r} g${n >= .5 && z.stueck >= 50 ? ` <i>(${String(n).replace('.5', '½').replace(/^0½/, '½')} Stk.)</i>` : ''}`; };
/* Zutaten und Zubereitung, auf der Karte und im Fenster gleich */
const essRezept = (g, f) => `<ul>${g.z.map(([id, n]) => `<li><span>${esc(window.GERICHTE.zutaten[id].name)}</span><b>${menge(id, n * f)}</b></li>`).join('')}</ul><p>${esc(g.text)}</p>${g.allergene.length ? `<p class="s-klein">Enthält: ${g.allergene.map(a => kiE.ALLERGENE[a] || a).join(', ')}</p>` : ''}`;

/* ---------- Mitschreiben und Tipps ----------
   db.ki.log = { 'JJJJ-MM-TT': [{ id, m, n, teile, plan }] }, 28 Tage. Keine Zahlen, keine Serien, nichts zum Nachholen.
   Wer beim Essen gefährdet ist (ohneZahlen), bekommt beides nicht. */
const kiT = window.KI_TIPPS;
const logGeht = () => !db.ki.profil.essen?.ohneZahlen;
const logAn = () => logGeht() && !db.ki.logAus;
const logTag = k => db.ki.log?.[k] || [];
const slotJetzt = () => kiT.naechster([], new Date().getHours()) || 'abend';
function logDazu(x){
  const log = db.ki.log ||= {}, grenze = dayKey(addDays(new Date(), -28));
  (log[today()] ||= []).push({ id:uid(), ...x }); for(const k in log) if(k < grenze) delete log[k]; save();
}
function logWeg(k, id){ const l = logTag(k).filter(x => x.id !== id); if(l.length) db.ki.log[k] = l; else if(db.ki.log) delete db.ki.log[k]; save(); }
const schonDa = (m, name) => logTag(today()).find(x => x.plan && x.m === m && x.n === name);
function gegessen(g, m){
  const x = schonDa(m, g.name);
  if(x) logWeg(today(), x.id); else logDazu({ m, n:g.name, teile:kiT.teileVon(g), plan:true });
  navigator.vibrate?.(8); return !x;
}
/* Was heute an Training ansteht oder schon erledigt ist */
function essTraining(q){
  const p = db.ki.profil, dow = new Date().getDay(), sport = (p.sport || []).filter(s => (s.tage || []).includes(dow)), geplant = workoutOn(dow) || extraHeute() || db.training;
  const gemacht = !db.training && db.sets.some(s => dayKey(s.t) === today());
  return { heute: !!(geplant || sport.length || gemacht), erledigt: gemacht, minuten: Math.max(geplant ? p.minuten || 45 : 0, sport.length ? 60 : 0),
    ausdauer: sport.some(s => ['laufen', 'radfahren', 'schwimmen', 'fussball'].includes(s.art)) || kiR.zielGewichte(q).ausdauer >= .3 };
}
function essTipps(woche, heute){
  const p = db.ki.profil, q = kiProfil(p), t = woche.tage[heute];
  return kiT.tipps({ p, q, eintraege:logTag(today()), plan:Object.fromEntries(kiE.MAHL.filter(m => t[m]).map(m => [m, t[m].g])), stunde:new Date().getHours(), tag:new Date().getDate(), training:essTraining(q) });
}
const tippKarte = r => `<section class="card e-tipp"><p class="e-art">Als Nächstes</p>
  ${r.hinweis ? `<p>${r.hinweis}</p>` : r.liste.map(t => `<div class="e-rat ${t.art}"><h3>${esc(t.titel)}</h3><p>${t.grund}</p>${t.gericht ? `<button class="xbtn" data-erez="${esc(t.gericht)}" data-em="${t.m}">Rezept ansehen</button>` : ''}</div>`).join('')}</section>`;
function gegessenListe(k, titel){
  const l = logTag(k); if(!l.length) return '';
  return `<h2 class="section"><span>${titel}</span></h2><div class="card e-log">${[...l].sort((a, b) => kiT.SLOTS.indexOf(a.m) - kiT.SLOTS.indexOf(b.m)).map(x => `<div><p><small>${MAHL_T[x.m]}</small>${esc(x.n)}${!x.plan && x.teile?.length ? `<i>${x.teile.map(a => kiT.GRUPPEN[a]).join(', ')}</i>` : ''}</p><button class="iconbtn" data-eweg="${x.id}" data-ek="${k}" aria-label="${esc(x.n)} entfernen">${I.x}</button></div>`).join('')}</div>`;
}
function wieWichtig(){
  if(kiT.ohneTipps(db.ki.profil)) return '';
  const w = kiT.wichtig(kiProfil(db.ki.profil)), auf = essOffen === 'wichtig';
  return `<section class="card e-karte e-wichtig ${auf ? 'auf' : ''}"><button class="e-kopf" data-eo="wichtig" aria-expanded="${auf}"><div><p class="e-art">Ehrlich gesagt</p><h3>Wie viel zählt Essen für dich?</h3><p class="meta">${w.ziele.map(z => `${z.name}: ${z.wie}`).join(' · ')}</p></div><span class="chev">${I.chev}</span></button>
    ${auf ? `<div class="e-body">${w.ziele.map(z => `<h4>${z.name}: ${z.wie}</h4><p>${z.text}</p>`).join('')}${w.dazu.map(t => `<p class="s-klein">${t}</p>`).join('')}<p class="s-klein">Nach DGE, WHO und den Sportfachgesellschaften ISSN und ACSM. Keine medizinische Beratung.</p></div>` : ''}</section>`;
}
function openRezept(name, m){
  const g = gerichtNach[name]; if(!g) return;
  const t = db.ki.essen.tage[(new Date().getDay() + 6) % 7], f = t[m]?.f || t.abend?.f || 1;
  openSheet(`<div class="sheet-head"><div><h2>${esc(g.name)}</h2><p>${MAHL_T[m]} · ${g.min} min</p></div><button class="iconbtn" id="closeBtn" aria-label="Schließen">${I.x}</button></div>
    <div class="e-body rez">${essRezept(g, f)}</div>${logAn() ? '<button class="primary" id="eAss">Habe ich gegessen</button>' : ''}`);
  document.getElementById('closeBtn').onclick = () => closeSheet();
  const b = document.getElementById('eAss'); if(b) b.onclick = () => { if(!schonDa(m, g.name)) gegessen(g, m); nachZu(() => toast('Eingetragen')); };
}
function openEintrag(){
  let m = slotJetzt(), text = '', teile = [], vonHand = false;
  const ex = { eiweiss:'Fleisch, Fisch, Ei, Milch, Bohnen, Tofu', kh:'Brot, Nudeln, Reis, Erdäpfel, Müsli', gemuese:'auch Salat', obst:'auch Beeren' };
  openSheet(`<div class="sheet-head"><h2>Was hast du gegessen?</h2><button class="iconbtn" id="closeBtn" aria-label="Schließen">${I.x}</button></div>
    <input class="field" id="eText" maxlength="60" placeholder="z. B. Schnitzel mit Erdäpfeln" autocomplete="off" enterkeyhint="done" aria-label="Was hast du gegessen?">
    <div class="seg" id="eSlot">${kiT.SLOTS.map(s => `<button data-es="${s}">${MAHL_T[s]}</button>`).join('')}</div>
    <p class="chips-t">Was war dabei?</p>
    <div class="e-teile">${Object.entries(kiT.GRUPPEN).map(([k, t]) => `<button class="s-zeile" data-eg="${k}"><b>${t}</b><small>${ex[k]}</small></button>`).join('')}</div>
    <button class="primary" id="eRein">Eintragen</button>`);
  const feld = document.getElementById('eText'), rein = document.getElementById('eRein');
  const zeigen = () => {
    sheet.querySelectorAll('[data-es]').forEach(b => { b.classList.toggle('on', b.dataset.es === m); b.setAttribute('aria-pressed', b.dataset.es === m); });
    sheet.querySelectorAll('[data-eg]').forEach(b => { b.classList.toggle('on', teile.includes(b.dataset.eg)); b.setAttribute('aria-pressed', teile.includes(b.dataset.eg)); });
    rein.disabled = !text.trim() && !teile.length;
  };
  const fertig = () => { if(rein.disabled) return; logDazu({ m, n: text.trim() || teile.map(a => kiT.GRUPPEN[a]).join(', '), teile }); nachZu(() => toast('Eingetragen')); };
  feld.oninput = () => { text = feld.value; if(!vonHand) teile = kiT.erkenne(text); zeigen(); };
  feld.onkeydown = e => { if(e.key === 'Enter') fertig(); };
  sheet.querySelectorAll('[data-es]').forEach(b => b.onclick = () => { m = b.dataset.es; zeigen(); });
  sheet.querySelectorAll('[data-eg]').forEach(b => b.onclick = () => { const k = b.dataset.eg; vonHand = true; teile = teile.includes(k) ? teile.filter(a => a !== k) : [...teile, k]; zeigen(); });
  rein.onclick = fertig; document.getElementById('closeBtn').onclick = () => closeSheet(); zeigen();
}
function renderEssen(){
  if(!hatEssen()) return go({ name:'plan' }, true);
  if(db.ki.essen.montag !== dayKey(mondayOf(new Date()))) essenBauen();
  const w = essenVoll(), heute = (new Date().getDay() + 6) % 7; if(essTag === null) essTag = heute;
  const t = w.tage[essTag], b = w.bedarf, p = db.ki.profil, istHeute = essTag === heute, schreibt = istHeute && logAn();
  const datum = dayKey(addDays(keyToDate(db.ki.essen.montag), essTag));
  app.innerHTML = `${header('Diese Woche', 'Essen')}
    <div class="s-wt e-tage">${[1,2,3,4,5,6,0].map((d, i) => `<button data-et="${i}" class="${i === essTag ? 'on' : ''} ${i === heute ? 'heut' : ''}" aria-pressed="${i === essTag}" aria-label="${TAGE_LANG[d]}">${TAGE[d]}</button>`).join('')}</div>
    ${schreibt ? tippKarte(essTipps(w, heute)) : ''}
    ${b.zahlen && t.kcal ? `<section class="card e-sum"><div><b>${fmt(t.kcal, 0)}</b><span>kcal</span></div><div><b>${t.e}</b><span>g Eiweiß</span></div><p>${{ abnehmen:'Etwas weniger, als du verbrauchst. So nimmst du langsam ab.', aufbau:'Etwas mehr, als du verbrauchst, damit Muskeln wachsen.', halten:'Etwa so viel, wie du verbrauchst.', untergewicht:'Etwas mehr, als du verbrauchst.' }[b.art]} Werte sind Schätzungen.</p></section>` : ''}
    ${kiE.MAHL.map(m => { const x = t[m]; if(!x) return ''; const auf = essOffen === m; const ass = schreibt && !!schonDa(m, x.g.name); return `<section class="card e-karte ${auf ? 'auf' : ''}"><button class="e-kopf" data-eo="${m}" aria-expanded="${auf}"><div><p class="e-art">${MAHL_T[m]}${x.rest ? ' · Rest von gestern' : ''}</p><h3>${esc(x.g.name)}</h3><p class="meta">${x.rest ? 'nur aufwärmen' : x.g.min + ' min'}${x.g.ofen && !x.rest ? ' · Backofen' : ''}${b.zahlen ? ` · ${Math.round(x.g.kcal * x.f / 10) * 10} kcal` : ''}</p></div><span class="chev">${I.chev}</span></button>
      ${schreibt ? `<button class="e-ass ${ass ? 'on' : ''}" data-eass="${m}" aria-pressed="${ass}">${I.check}<span>${ass ? 'Gegessen' : 'Habe ich gegessen'}</span></button>` : ''}
      ${auf ? `<div class="e-body">${essRezept(x.g, x.f)}
        <div class="e-knoepfe"><button class="xbtn" data-etausch="${m}">${I.swap} Tauschen</button><button class="xbtn" data-emag="${m}">${(p.essen.lern?.['g:' + x.g.name] || 0) > .5 ? I.check + ' Gemerkt' : 'Mag ich'}</button><button class="xbtn" data-enie="${m}">Nie wieder</button></div></div>` : ''}</section>`; }).join('')}
    ${schreibt ? '<button class="glasbtn breit" id="eAnderes">Etwas anderes gegessen</button>' : ''}
    ${logAn() && essTag <= heute ? gegessenListe(datum, istHeute ? 'Heute gegessen' : 'Gegessen') : ''}
    ${logAn() ? wieWichtig() : ''}
    <button class="primary e-einkauf" id="eKauf">Einkaufsliste</button><button class="glasbtn breit" id="eNeu">Andere Woche vorschlagen</button>
    <p class="info">Mengen für eine Person, Fleisch und Getreide roh gewogen. ${p.alter < 18 ? 'Iss nach Hunger und nimm ruhig nach. ' : ''}Nährwerte: USDA FoodData Central. Keine medizinische Beratung.${p.essen.allergien.length ? ' Bei Allergien immer das Etikett lesen.' : ''}</p>
    ${logGeht() ? `<button class="s-still e-aus" id="eAus">${db.ki.logAus ? 'Mitschreiben und Tipps einschalten' : 'Mitschreiben und Tipps ausschalten'}</button>` : ''}`;
  app.querySelectorAll('[data-eass]').forEach(x => x.onclick = () => { const m = x.dataset.eass; if(gegessen(t[m].g, m)) toast('Eingetragen'); renderEssen(); });
  app.querySelectorAll('[data-eweg]').forEach(x => x.onclick = () => { logWeg(x.dataset.ek, x.dataset.eweg); renderEssen(); });
  app.querySelectorAll('[data-erez]').forEach(x => x.onclick = () => openRezept(x.dataset.erez, x.dataset.em));
  const an = document.getElementById('eAnderes'); if(an) an.onclick = openEintrag;
  const aus = document.getElementById('eAus'); if(aus) aus.onclick = () => { db.ki.logAus = !db.ki.logAus; save(); renderEssen(); };
  app.querySelectorAll('[data-et]').forEach(x => x.onclick = () => { essTag = +x.dataset.et; essOffen = ''; renderEssen(); });
  app.querySelectorAll('[data-eo]').forEach(x => x.onclick = () => { essOffen = essOffen === x.dataset.eo ? '' : x.dataset.eo; renderEssen(); const k = app.querySelector('.e-karte.auf .e-body'); if(k && bewegt()) k.animate([{ opacity:0, transform:'translateY(-12px)' }, { opacity:1, transform:'none' }], { duration:320, easing:KURVE }); });
  const tausch = (m, nie) => {
    const alt = w.tage[essTag][m].g; if(nie) ((p.essen.nichtGericht ||= []).push(alt.name)); kiE.merkenEssen(p, alt, nie ? -1 : -.25);
    const q = kiProfil(p), neu = window.KI.tauscheGericht(w, q, essTag, m)[0]; if(!neu){ if(nie) p.essen.nichtGericht.pop(); save(); return toast('Kein anderes Gericht passt zu deinen Angaben'); }
    for(let i = 0; i < 7; i++) for(const y of kiE.MAHL){ const z = w.tage[i][y]; if(z && z.g === alt && (nie || i === essTag && y === m || i === essTag + 1 && z.rest && m === 'abend')) w.tage[i][y] = { g:neu, rest:z.rest }; }
    if(w.tage[essTag][m].rest && !nie) delete w.tage[essTag][m].rest;
    essenSichern(kiE.portionen(w.tage, q)); renderEssen(); toast(`Neu: ${neu.name}`);
  };
  app.querySelectorAll('[data-etausch]').forEach(x => x.onclick = () => tausch(x.dataset.etausch)); app.querySelectorAll('[data-enie]').forEach(x => x.onclick = () => tausch(x.dataset.enie, true));
  app.querySelectorAll('[data-emag]').forEach(x => x.onclick = () => { kiE.merkenEssen(p, w.tage[essTag][x.dataset.emag].g, .8); save(); renderEssen(); toast('Gemerkt, kommt öfter'); });
  document.getElementById('eKauf').onclick = openEinkauf; document.getElementById('eNeu').onclick = () => { essenBauen(); essOffen = ''; renderEssen(); auftreten(); toast('Neue Woche geplant'); };
}
function openEinkauf(){
  const abt = kiE.einkauf(essenVoll()), hab = db.ki.essen.hab ||= {}, R_ = ['Gemüse', 'Obst', 'Brot', 'Kühlregal', 'Fleisch', 'Fisch', 'Tiefkühl', 'Dosen', 'Trocken'];
  openSheet(`<div class="sheet-head"><div><h2>Einkaufsliste</h2><p>Ganze Woche, 1 Person · etwa ${Math.round(kiE.kosten(essenVoll()) / 5) * 5} € geschätzt</p></div><button class="iconbtn" id="closeBtn" aria-label="Schließen">${I.x}</button></div>
    ${R_.filter(a => abt[a]).map(a => `<h2 class="section"><span>${a}</span></h2><div class="card e-liste">${abt[a].map(z => `<button data-hab="${z.id}" class="${hab[z.id] ? 'on' : ''}" aria-pressed="${!!hab[z.id]}"><i>${I.check}</i><span>${esc(z.name)}</span><b>${z.g >= 1000 ? fmt(z.g / 1000, 1) + ' kg' : (z.g >= 50 ? Math.ceil(z.g / 10) * 10 : z.g) + ' g'}${z.stueck && z.g >= 40 ? ` · ${z.stueck} Stk.` : ''}</b></button>`).join('')}</div>`).join('')}`);
  document.getElementById('closeBtn').onclick = () => closeSheet();
  sheet.querySelectorAll('[data-hab]').forEach(b => b.onclick = () => { const id = b.dataset.hab; hab[id] = !hab[id]; b.classList.toggle('on', hab[id]); b.setAttribute('aria-pressed', hab[id]); save(); });
}

/* ---------- Menü: Profil und KI ---------- */
function openProfil(){
  const k = db.ki || {}, p = k.profil, m = kiModus(), gelernt = Object.keys(p?.lern || {}).filter(x => x.startsWith('u:')).length + Object.keys(p?.essen?.lern || {}).filter(x => x.startsWith('g:')).length, kopf = window.KI._.kopf();
  openSheet(`<div class="sheet-head"><h2>Profil und KI</h2><button class="iconbtn" id="closeBtn" aria-label="Schließen">${I.x}</button></div>
    ${p ? `<section class="card s-prof"><p><b>Ziel</b>${esc([...Object.keys(p.ziele).map(z => ZIEL_T[z][0]), ...p.schwer.map(x => MUSK_T[x])].join(', '))}</p><p><b>Training</b>${p.tage.map(d => TAGE[d]).join(', ')} · ${p.minuten} min</p>${p.beschwerden.length ? `<p><b>Schont</b>${p.beschwerden.map(x => STELLE_T[x]).join(', ')}</p>` : ''}${p.nichtMag?.length ? `<p><b>Ohne</b>${esc(p.nichtMag.join(', '))}</p>` : ''}<p><b>Gelernt</b>${gelernt ? `aus ${gelernt} Übungen und Gerichten` : 'noch nichts, sie fängt gerade an'}</p></section>` : ''}
    <div class="menu">
      <button id="pNeu">${p ? 'Ziele und Angaben ändern' : 'KI-Plan erstellen'}<small>${p ? 'Danach baut die KI einen neuen Plan' : 'Ziele sagen, Plan für Training und Essen bekommen'}${k.alt || !db.ki ? '. Dein jetziger Plan und deine Sätze bleiben erhalten' : ''}</small></button>
      ${p && k.plan ? '<button id="pWieder">Neue Übungen vorschlagen<small>Gleiche Ziele, mit allem, was die KI seither gelernt hat</small></button>' : ''}
      ${p && k.plan && (k.alt || m === 'alt') ? `<button id="pWechsel">${m === 'ki' ? 'Zurück zum alten Plan' : 'Zum KI-Plan wechseln'}<small>Beide bleiben gespeichert</small></button>` : ''}
      ${p ? '<button id="pWeg" class="danger">Profil löschen<small>Entfernt Angaben, KI-Plan, Essensplan und was du gegessen hast. Deine Sätze bleiben.</small></button>' : ''}
    </div>
    <p class="info">Die KI besteht aus vier kleinen neuronalen Netzen${kopf ? ` mit ${fmt(kopf.gewichte, 0)} Gewichten` : ''}, eigens für Satzbuch trainiert. Sie läuft auf deinem Gerät, feste Sicherheitsregeln prüfen jeden Plan. Sie ersetzt keinen Arzt und keinen Trainer vor Ort.</p>`);
  const el = id => document.getElementById(id); el('closeBtn').onclick = () => closeSheet();
  el('pNeu').onclick = () => nachZu(() => openStart(false));
  if(el('pWieder')) el('pWieder').onclick = async () => { await window.KI.laden('ki/modell.bin'); const war = new Set(k.plan.tage.flatMap(t => t.ueb.map(u => u.n))), l = p.lern, s = JSON.stringify(l || {}); for(const n of war) kiR.merken(p, kiU.nach[n], -.35); const ok = kiPlanBauen(); p.lern = JSON.parse(s); save(); offen = null; nachZu(() => { go({ name:'plan' }, true); toast(ok ? 'Neuer Plan steht' : 'Kein anderer Plan möglich'); }); };
  if(el('pWechsel')) el('pWechsel').onclick = () => { k.modus = m === 'ki' ? 'alt' : 'ki'; planCfg().extra = null; save(); planAnwenden(); offen = null; nachZu(() => { go({ name:'plan' }, true); toast(k.modus === 'ki' ? 'KI-Plan ist aktiv' : 'Dein alter Plan ist aktiv'); }); };
  if(el('pWeg')) el('pWeg').onclick = () => { if(!confirm('Profil, KI-Plan, Essensplan und Essenseinträge löschen? Deine eingetragenen Sätze bleiben.')) return; db.ki = k.alt ? undefined : { modus:'frei' }; if(!db.ki) delete db.ki; save(); planAnwenden(); essenTab(); offen = null; nachZu(() => { go({ name:'plan' }, true); toast('Profil gelöscht'); }); };
}

/* ---------- YouTube erst nach Zustimmung ---------- */
const ytOk = () => localStorage.getItem('satzbuch.youtube') === 'ja';
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ytfrage]'); if(!b) return; e.stopPropagation(); e.preventDefault();
  const d = document.createElement('div'); d.className = 'yt-frage'; d.innerHTML = '<p>Videos kommen von YouTube. Dabei erfährt Google deine IP-Adresse und was du ansiehst.</p><button class="xbtn voll" data-ytja>Videos erlauben</button>'; d._name = b.dataset.ytfrage; b.replaceWith(d);
}, true);
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ytja]'); if(!b) return; e.stopPropagation(); localStorage.setItem('satzbuch.youtube', 'ja');
  const bau = n => { const t = document.createElement('div'); t.innerHTML = videoRow(n); return t.firstElementChild; };
  document.querySelectorAll('[data-ytfrage]').forEach(x => x.replaceWith(bau(x.dataset.ytfrage)));
  const d = b.closest('.yt-frage'), r = bau(d._name); d.replaceWith(r); r?.click();
}, true);
