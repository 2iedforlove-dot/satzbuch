/* Satzbuch: der KI-Reiter (fragen) und der Technik-Check (filmen und prüfen lassen).
   Das Gespräch und das Video bleiben im Arbeitsspeicher: Beides wird weder gespeichert noch verschickt.
   Nutzt Funktionen aus index.html und start.js erst beim Aufruf. */
const kiF = window.KI_FRAG, kiTe = window.KI_TECHNIK;
const verlauf = [];
let letzteUebung = null, letzterCheck = null, poseModul = null, laufNr = 0;

function fragKontext(){
  const p = db.ki?.profil || null, q = p ? kiProfil(p) : null;
  return {
    p, q, namen: (window.KATALOG || []).map(x => x.name), uebung: katalogFor, check: kiTe.fuer, letzte: letzteUebung,
    ohneTipps: !!p && kiT.ohneTipps(p), sensibel: !!p?.essen?.ohneZahlen,
    ergebnis: () => letzterCheck,
    tipps: () => {
      if(!hatEssen() || !logAn()) return null;
      if(db.ki.essen.montag !== dayKey(mondayOf(new Date()))) essenBauen();
      return essTipps(essenVoll(), (new Date().getDay() + 6) % 7);
    },
    wichtig: () => q ? kiT.wichtig(q) : null,
    eiweiss: () => { if(!logAn()) return ''; const s = kiEw.stand(logTag(today()), essZiel()); return s.ziel ? `Heute stehst du bei ${s.da} g von etwa ${s.ziel} g. ${kiEw.satz(s)}` : ''; },
    trainer: () => { const s = trainerStand(); return s && window.KI_TRAINER.ansage(s); },
    heute: () => { const w = workoutOn(new Date().getDay()) || extraHeute(); return w ? { titel: w.name, uebungen: w.slots.map(s => chosen(s).name) } : null; },
  };
}

function frage(text){
  text = String(text).trim().slice(0, 200); if(!text) return;
  const ctx = fragKontext(), name = kiF.uebung(text, ctx.namen); if(name) letzteUebung = name;
  verlauf.push({ ich: true, text }, { ich: false, ...kiF.antworte(text, { ...ctx, letzte: letzteUebung }) });
  if(verlauf.length > 40) verlauf.splice(0, verlauf.length - 40);
  renderKi(); zumEnde();
}
function zumEnde(){
  const l = app.querySelectorAll('.k-ich'); if(l.length) l[l.length - 1].scrollIntoView({ block:'start', behavior: bewegt() ? 'smooth' : 'auto' });
}
function blase(m, i){
  if(m.ich) return `<div class="k-ich"><p>${esc(m.text)}</p></div>`;
  return `<div class="k-ki card">${m.absaetze.map(t => `<p>${esc(t)}</p>`).join('')}${m.quelle ? `<small class="k-quelle">Quelle: ${esc(m.quelle)}</small>` : ''}${(m.knoepfe || []).map((k, j) => `<button class="xbtn" data-knopf="${i}.${j}">${esc(k.text)}</button>`).join('')}</div>`;
}
function renderKi(){
  const letzte = verlauf.at(-1), chips = letzte ? letzte.chips : kiF.CHIPS, tippt = document.getElementById('kText')?.value || '';
  app.innerHTML = `${header('Frag mich', 'KI')}
    <button class="card k-check" id="kCheck"><span><b>Technik prüfen</b><small>Film dich, ich zähle mit und schaue auf die Ausführung</small></span>${I.next}</button>
    ${eiweissKarte()}
    <div class="k-chat" role="log" aria-live="polite">
      ${verlauf.length ? verlauf.map(blase).join('') : '<div class="k-ki card"><p>Frag mich zu Training, Essen, Erholung oder wie eine Übung geht.</p></div>'}
    </div>
    ${chips?.length ? `<div class="k-chips">${chips.map(c => `<button class="pchip" data-chip="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : ''}
    <form class="k-eingabe" id="kForm"><input class="field" id="kText" maxlength="200" placeholder="Deine Frage" aria-label="Deine Frage an die KI" autocomplete="off" enterkeyhint="send" value="${esc(tippt)}"><button class="iconbtn" aria-label="Senden">${I.next}</button></form>
    <p class="info">Läuft auf deinem Handy und versteht nur Fragen rund um Training und Essen. Nichts davon wird gespeichert. Keine medizinische Beratung.</p>`;
  document.getElementById('kCheck').onclick = () => openTechnik(letzteUebung);
  document.getElementById('kForm').onsubmit = e => { e.preventDefault(); const f = document.getElementById('kText'), t = f.value; f.value = ''; frage(t); };
  app.querySelectorAll('[data-chip]').forEach(b => b.onclick = () => frage(b.dataset.chip));
  app.querySelectorAll('[data-knopf]').forEach(b => b.onclick = () => {
    const [i, j] = b.dataset.knopf.split('.').map(Number), k = verlauf[i]?.knoepfe?.[j]; if(!k) return;
    if(k.art === 'video') openTechnik(k.name);
    else if(k.art === 'uebung') openKatalog(k.name);
    else if(k.art === 'profil') openProfil();
    else if(k.art === 'essfoto') openEss();
    else go({ name: k.art === 'essen' && hatEssen() ? 'essen' : 'plan' });
  });
}

/* ---------- Technik-Check ---------- */
const TECHNIK_WAHL = ['Kniebeuge', 'Kreuzheben', 'Rumänisches Kreuzheben', 'Liegestütze', 'Klimmzüge', 'Dips', 'Ausfallschritte rückwärts', 'Kurzhantel-Curls', 'Kurzhantel-Schulterdrücken', 'Hüftbrücke', 'Unterarmstütz'];
const KAMERA = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h11v10H4zM15 10.5l5-3v9l-5-3"/></svg>';
const technikRow = name => kiTe.fuer(name) ? `<button class="f3d-start" data-technik="${esc(name)}" aria-label="Technik prüfen: ${esc(name)}"><span class="f3d-ico">${KAMERA}</span><span class="vid-t"><b>Technik prüfen</b><small>Film dich, die KI schaut drauf</small></span><span class="vid-pl">${PLAY}</span></button>` : '';
document.addEventListener('click', e => {
  const b = e.target.closest('[data-technik]'); if(!b) return;
  e.stopPropagation(); openTechnik(b.dataset.technik);
}, true);

const technikKopf = (titel, unter) => `<div class="sheet-head"><div style="min-width:0"><h2>${esc(titel)}</h2>${unter ? `<p>${esc(unter)}</p>` : ''}</div><button class="iconbtn" id="closeBtn" aria-label="Schließen">${I.x}</button></div>`;
const zuKnopf = () => document.getElementById('closeBtn').onclick = () => { laufNr++; closeSheet(); };

function openTechnik(name){
  laufNr++;
  const typ = name && kiTe.fuer(name);
  if(!typ){
    openSheet(`${technikKopf('Technik prüfen', 'Welche Übung?')}<div class="menu">${TECHNIK_WAHL.map(n => `<button data-wahl="${esc(n)}">${esc(n)}</button>`).join('')}</div>`);
    sheet.querySelectorAll('[data-wahl]').forEach(b => b.onclick = () => openTechnik(b.dataset.wahl));
    return zuKnopf();
  }
  letzteUebung = name;
  openSheet(`${technikKopf(name, 'Technik prüfen')}
    <p class="info k-gross">${esc(kiTe.film(typ))}</p>
    <ul class="k-liste"><li>Handy anlehnen, etwa 2 bis 3 Meter weg</li><li>Ganz im Bild, gutes Licht, nur du</li><li>3 bis 8 Wiederholungen, höchstens 40 Sekunden</li></ul>
    <label class="primary k-datei">Jetzt filmen<input type="file" accept="video/*" capture="environment" id="kFilm" hidden></label>
    <label class="glasbtn breit k-datei">Video auswählen<input type="file" accept="video/*" id="kWahl" hidden></label>
    <p class="info">Das Video bleibt auf deinem Handy. Es wird nicht hochgeladen und nicht gespeichert. Beim ersten Mal lädt die App einmalig etwa 19 MB für die Erkennung.</p>`);
  zuKnopf();
  for(const id of ['kFilm', 'kWahl']) document.getElementById(id).onchange = e => { const f = e.target.files[0]; if(f) pruefeVideo(name, typ, f); };
}

async function pruefeVideo(name, typ, datei){
  const nr = ++laufNr, weg = () => nr !== laufNr || !sheetOpen;
  openSheet(`${technikKopf(name, 'Ich schaue mir dein Video an')}<div class="k-balken" role="progressbar" aria-label="Fortschritt" aria-valuemin="0" aria-valuemax="100"><i id="kBalken"></i></div><p class="info" id="kStand">Lade die Erkennung …</p>`);
  zuKnopf();
  let quelle = null;
  try {
    const m = await (poseModul ||= import('./pose.js'));
    quelle = await m.oeffne(datei);
    const lauf = await m.lese(quelle, f => {
      const b = document.getElementById('kBalken'), s = document.getElementById('kStand'); if(weg() || !b) return;
      b.style.width = f * 100 + '%'; b.parentNode.setAttribute('aria-valuenow', Math.round(f * 100)); s.textContent = `Bild für Bild: ${Math.round(f * 100)} %. Lass die App offen.`;
    }, weg);
    if(!lauf || weg()) return;
    const r = kiTe.analysiere(typ, lauf.bilder);
    /* Standbilder zu den Mängeln, solange das Video noch offen ist */
    const standbilder = {};
    for(const p of (r.punkte || []).filter(x => !x.gut)) standbilder[p.id] = await standbild(m, quelle, lauf.bilder, p.t);
    if(weg()) return;
    zeigeErgebnis(name, typ, r, standbilder, lauf.gekuerzt);
  } catch(e){
    console.warn('Technik-Check', e);
    if(weg()) return;
    if(e.message !== 'video') poseModul = null;
    zeigeErgebnis(name, typ, e.message === 'video' ? { ok:false, grund:'Dieses Video kann ich nicht öffnen.', tipp:'Nimm es direkt mit der Handykamera auf oder wähle eine MP4-Datei.' } : { ok:false, grund:'Die Erkennung lässt sich gerade nicht laden.', tipp:'Beim ersten Mal braucht sie Internet.' }, {}, 0);
  } finally { quelle?.schliessen(); }
}

const LINIEN = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28], [27, 29], [29, 31], [28, 30], [30, 32]];
async function standbild(m, quelle, bilder, t){
  const cv = document.createElement('canvas'), f = bilder.reduce((a, b) => b.p && Math.abs(b.t - t) < Math.abs(a.t - t) ? b : a, { t: 1e9 });
  await m.bild(quelle, t, cv);
  if(f.p){
    const x = cv.getContext('2d'); x.lineCap = 'round'; x.lineWidth = Math.max(3, cv.width / 140); x.strokeStyle = '#ff6a2b'; x.fillStyle = '#fff';
    for(const [a, b] of LINIEN) if(f.p[a][2] > .5 && f.p[b][2] > .5){ x.beginPath(); x.moveTo(f.p[a][0], f.p[a][1]); x.lineTo(f.p[b][0], f.p[b][1]); x.stroke(); }
    for(const i of new Set(LINIEN.flat())) if(f.p[i][2] > .5){ x.beginPath(); x.arc(f.p[i][0], f.p[i][1], x.lineWidth * .9, 0, 7); x.fill(); }
  }
  return cv.toDataURL('image/jpeg', .8);
}

function zeigeErgebnis(name, typ, r, standbilder, gekuerzt){
  if(r.ok) letzterCheck = { name, r };
  const maengel = (r.punkte || []).filter(p => !p.gut), gut = (r.punkte || []).filter(p => p.gut);
  const zahl = r.sekunden != null ? `${r.sekunden} Sekunden gehalten` : `${r.wdh} ${r.wdh === 1 ? 'Wiederholung' : 'Wiederholungen'} erkannt`;
  openSheet(`${technikKopf(name, r.ok ? zahl : 'Technik prüfen')}
    ${!r.ok ? `<section class="card k-punkt schlecht"><h3>${esc(r.grund)}</h3><p>${esc(r.tipp || '')}</p></section>` : `
      ${maengel.length ? '' : '<p class="info k-gross">An den geprüften Punkten ist mir nichts aufgefallen.</p>'}
      ${maengel.map(p => `<section class="card k-punkt schlecht"><h3>${esc(p.titel)}</h3>${p.wdh ? `<p class="k-wo">Wiederholung ${p.wdh.join(', ')}</p>` : ''}<p>${esc(p.text)}</p>${standbilder[p.id] ? `<img src="${standbilder[p.id]}" alt="Standbild aus deinem Video mit eingezeichneten Gelenken">` : ''}</section>`).join('')}
      ${gut.length ? `<div class="card k-gut">${gut.map(p => `<p>${I.check}<span>${esc(p.titel)}</span></p>`).join('')}</div>` : ''}
      ${r.nicht.length ? `<h2 class="section"><span>Nicht geprüft</span></h2>${r.nicht.map(t => `<p class="info">${esc(t)}</p>`).join('')}` : ''}`}
    ${gekuerzt ? `<p class="info">Ich habe nur die ersten ${gekuerzt} Sekunden angeschaut.</p>` : ''}
    <button class="primary" id="kNochmal">Noch ein Video</button>
    <p class="info">Eine Schätzung aus dem Video, kein Ersatz für jemanden, der dir zusieht. Tut etwas weh, hör auf.</p>`);
  zuKnopf();
  document.getElementById('kNochmal').onclick = () => openTechnik(name);
}
