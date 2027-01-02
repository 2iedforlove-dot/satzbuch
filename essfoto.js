/* Essen festhalten: Foto oder Suche, Portion wählen, das Eiweiß wird vom Tagesrichtwert abgezogen.
   Das Foto bleibt im Arbeitsspeicher und verlässt das Gerät nicht.
   Nutzt Funktionen aus index.html und start.js erst beim Aufruf. */
const kiEw = window.KI_EIWEISS, welt = () => window.KI_WELT?.liste || [];

function essIch(){
  const p = db.ki?.profil, i = db.ich || {};
  return { alter: p?.alter || i.alter, gewicht: p?.gewicht || i.gewicht, groesse: p?.groesse, geschlecht: p?.geschlecht, ohneZahlen: !!p?.essen?.ohneZahlen };
}
function essZiel(){
  const p = db.ki?.profil; if(p && window.KI_TIPPS.ohneTipps(p)) return null;
  const z = p?.ziele, muskeln = z ? !!(z.muskel || z.kraft || z.abnehmen) : (db.trainer?.art || 'normal') !== 'locker';
  return kiEw.ziel(essIch(), muskeln);
}
function eiweissKarte(){
  if(!logAn()) return '';
  const p = db.ki?.profil, ich = essIch(), s = kiEw.stand(logTag(today()), essZiel()), kcal = kiEw.kalorienZeigen(ich) && s.kcal;
  const ohneAngaben = !(p && window.KI_TIPPS.ohneTipps(p)) && (!ich.alter || !ich.gewicht);
  return `<section class="card ew"><p class="e-art">Eiweiß heute${kcal ? `<span>${fmt(s.kcal, 0)} kcal</span>` : ''}</p>
    <h3>${s.ziel ? `${s.da} <small>von etwa ${s.ziel} g</small>` : `${s.da} <small>g eingetragen</small>`}</h3>
    ${s.ziel ? `<div class="ew-balken" role="progressbar" aria-label="Eiweiß heute" aria-valuemin="0" aria-valuemax="${s.ziel}" aria-valuenow="${Math.min(s.da, s.ziel)}"><i style="width:${s.anteil * 100}%"></i></div><p>${kiEw.satz(s)}</p>` : ''}
    ${s.ohne ? `<p class="s-klein">${s.ohne === 1 ? '1 Eintrag' : s.ohne + ' Einträge'} ohne Angabe, ${s.ohne === 1 ? 'der zählt' : 'die zählen'} nicht mit.</p>` : ''}
    <div class="ew-knoepfe"><button class="xbtn voll" data-essen-neu>${KAMERA} Essen eintragen</button>${ohneAngaben ? '<button class="xbtn" data-essen-ich>Richtwert berechnen</button>' : ''}</div></section>`;
}
document.addEventListener('click', e => {
  if(e.target.closest('[data-essen-neu]')) openEss();
  else if(e.target.closest('[data-essen-ich]')) openIch();
});

function openIch(){
  const i = essIch();
  openSheet(`<div class="sheet-head"><h2>Dein Richtwert</h2><button class="iconbtn" id="closeBtn" aria-label="Schließen">${I.x}</button></div>
    <div class="s-zwei"><label class="s-feld"><span>Alter</span><input id="iAlter" type="number" inputmode="numeric" min="10" max="99" value="${i.alter || ''}"></label><label class="s-feld"><span>Gewicht in kg</span><input id="iKg" type="number" inputmode="numeric" min="30" max="250" value="${i.gewicht || ''}"></label></div>
    <button class="primary" id="iOk">Speichern</button>
    <p class="info">Bleibt auf deinem Handy. Unter 19 nehme ich den Richtwert der Deutschen Gesellschaft für Ernährung für dein Alter.</p>`);
  document.getElementById('closeBtn').onclick = () => closeSheet();
  document.getElementById('iOk').onclick = () => {
    const alter = Math.round(parseNum(document.getElementById('iAlter').value)), gewicht = parseNum(document.getElementById('iKg').value);
    if(!(alter >= 10 && alter <= 99 && gewicht >= 30 && gewicht <= 250)) return toast('Bitte Alter und Gewicht eintragen');
    db.ich = { alter, gewicht }; const p = db.ki?.profil; if(p){ p.alter ||= alter; p.gewicht ||= gewicht; } save(); nachZu(() => render());
  };
}

/* ---------- Suche in der Essensliste ---------- */
const essNorm = s => String(s).toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, ' ').trim();
function essSuche(text){
  const w = essNorm(text).split(' ').filter(x => x.length > 1); if(!w.length) return [];
  const aus = [];
  welt().forEach((x, i) => {
    const n = essNorm(x.n + ' ' + (x.auch || '')), teile = n.split(' ');
    if(!w.every(a => n.includes(a))) return;
    aus.push({ i, r: (essNorm(x.n) === w.join(' ') ? 0 : w.every(a => teile.some(t => t.startsWith(a))) ? 1 : 2) * 1000 + n.length });
  });
  return aus.sort((a, b) => a.r - b.r).slice(0, 8).map(x => x.i);
}

/* ---------- Eintragen ---------- */
const PORTION = [['Klein', .6], ['Normal', 1], ['Groß', 1.5]];
function openEss(){
  if(!logGeht()) return;
  let treffer = [], wahl = null, gramm = 0, bild = '', status = '', nr = 0, dazu = [];
  const ich = essIch(), zahlen = () => kiEw.kalorienZeigen(ich);
  let m = slotJetzt(), laeuft = 0;
  const werte = x => ({ e: Math.round(x.e * gramm / 100), kcal: Math.round(x.kcal * gramm / 100) });
  let offen = false;
  const zeichne = () => {
    const text = document.getElementById('essText')?.value || '', x = wahl === null ? null : welt()[wahl], hoehe = offen ? sheet.scrollTop : 0;
    const suche = `<input class="field" id="essText" maxlength="60" placeholder="oder suchen, z. B. Schnitzel" autocomplete="off" enterkeyhint="done" aria-label="Essen suchen" value="${esc(text)}">`;
    openSheet(`<div class="sheet-head"><h2>Essen eintragen</h2><button class="iconbtn" id="closeBtn" aria-label="Schließen">${I.x}</button></div>
      ${dazu.length ? `<p class="info">Eingetragen: ${dazu.map(esc).join(', ')}</p>` : ''}
      <div class="ew-knoepfe"><label class="xbtn voll k-datei">${KAMERA} Foto<input type="file" accept="image/*" capture="environment" id="essFoto" hidden></label><label class="xbtn k-datei">Bild wählen<input type="file" accept="image/*" id="essWahl" hidden></label></div>
      ${bild ? `<img class="ew-bild" src="${bild}" alt="Dein Foto">` : ''}
      ${status ? `<p class="info" role="status" id="essStatus">${status}</p>` : ''}
      ${treffer.length ? '' : suche}
      <div class="ew-treffer" id="essListe">${liste(text)}</div>
      ${treffer.length ? suche : ''}
      ${x ? `<section class="card ew-wahl"><h3>${esc(x.n)}</h3>
        <div class="seg">${PORTION.map(([t, f]) => `<button data-port="${Math.round(x.p * f / 5) * 5}" class="${gramm === Math.round(x.p * f / 5) * 5 ? 'on' : ''}">${t}</button>`).join('')}</div>
        <label class="s-feld"><span>Menge in Gramm, wenn du sie weißt</span><input id="essGr" type="number" inputmode="numeric" min="1" max="2000" value="${gramm}"></label>
        <p class="ew-zahl" id="essZahl">${zahl(x)}</p>
        <div class="seg">${window.KI_TIPPS.SLOTS.map(s => `<button data-es="${s}" class="${s === m ? 'on' : ''}">${MAHL_T[s]}</button>`).join('')}</div>
        <button class="primary" id="essRein">Eintragen</button></section>` : ''}
      <p class="info">Eine Schätzung: Die Menge sieht man auf einem Foto schlecht, Öl und Soßen oft gar nicht. Werte nach USDA FoodData Central.</p>`);
    binde();
    sheet.scrollTop = hoehe; offen = true;
  };
  const zahl = x => { const w = werte(x); return `etwa ${w.e} g Eiweiß${x.q ? `, vor allem aus ${esc(x.q)}` : ''}${zahlen() ? ` · ${fmt(w.kcal, 0)} kcal` : ''}`; };
  const liste = t => {
    const l = t.trim() ? essSuche(t) : treffer;
    return l.map(i => `<button class="pchip ${i === wahl ? 'on' : ''}" data-food="${i}">${esc(welt()[i].n)}</button>`).join('')
      + (t.trim() && !l.length ? `<button class="pchip" id="essFrei">„${esc(t.trim())}“ ohne Werte eintragen</button>` : '');
  };
  const nimm = i => { wahl = i; gramm = welt()[i].p; zeichne(); document.querySelector('.ew-wahl')?.scrollIntoView({ block:'nearest' }); };
  const bindeListe = () => {
    sheet.querySelectorAll('[data-food]').forEach(b => b.onclick = () => nimm(+b.dataset.food));
    const frei = document.getElementById('essFrei'); if(frei) frei.onclick = () => { const n = document.getElementById('essText').value.trim(); logDazu({ m, n, teile: window.KI_TIPPS.erkenne(n) }); fertig(n); };
  };
  const fertig = n => { dazu.push(n); wahl = null; const f = document.getElementById('essText'); if(f) f.value = ''; zeichne(); render(); toast('Eingetragen'); };
  const binde = () => {
    document.getElementById('closeBtn').onclick = () => { nr++; closeSheet(); };
    const such = document.getElementById('essText');
    such.oninput = () => { document.getElementById('essListe').innerHTML = liste(such.value); bindeListe(); };
    for(const id of ['essFoto', 'essWahl']) document.getElementById(id).onchange = e => { const f = e.target.files[0]; if(f) foto(f); };
    bindeListe();
    sheet.querySelectorAll('[data-port]').forEach(b => b.onclick = () => { gramm = +b.dataset.port; zeichne(); });
    sheet.querySelectorAll('[data-es]').forEach(b => b.onclick = () => { m = b.dataset.es; zeichne(); });
    const g = document.getElementById('essGr'); if(g) g.oninput = () => { const v = Math.round(parseNum(g.value)); if(v >= 1 && v <= 2000){ gramm = v; document.getElementById('essZahl').innerHTML = zahl(welt()[wahl]); } };
    const rein = document.getElementById('essRein'); if(rein) rein.onclick = () => { const x = welt()[wahl]; logDazu({ m, n: x.n, g: gramm, ...werte(x), teile: window.KI_TIPPS.erkenne(x.n) }); fertig(x.n); };
  };
  /* Erst beim ersten Foto und nach einem Tipp auf „Laden“ kommt das Modell aufs Handy */
  async function foto(datei){
    const meins = ++laeuft, weg = () => meins !== laeuft || !sheetOpen;
    const bildKi = window.KI_BILD;
    treffer = []; wahl = null; bild = URL.createObjectURL(datei);
    if(!await bildKi.geladen()){
      status = `Für die Foto-Erkennung lädt die App einmalig etwa ${bildKi.MB} MB. Am besten im WLAN. <button class="xbtn voll" id="essLaden">Laden und erkennen</button>`;
      zeichne(); document.getElementById('essLaden').onclick = () => erkenne(datei, weg); return;
    }
    erkenne(datei, weg);
  }
  async function erkenne(datei, weg){
    status = 'Ich schaue mir dein Foto an …'; zeichne();
    try {
      const r = await window.KI_BILD.erkenne(datei, anteil => { if(!weg()){ status = `Lade die Erkennung: ${Math.round(anteil * 100)} %`; document.getElementById('essStatus').textContent = status; } });
      if(weg()) return;
      treffer = r.treffer;
      status = !r.treffer.length ? 'Ich erkenne darauf kein Essen. Such es unten.' : r.sicher ? 'Ich glaube, das ist eines davon. Tipp das Richtige an:' : 'Ich bin mir nicht sicher. Ist eines davon richtig?';
    } catch(e){
      console.warn('Foto-Erkennung', e);
      if(weg()) return;
      status = navigator.onLine ? 'Die Erkennung geht auf diesem Gerät gerade nicht. Such das Essen unten.' : 'Fürs erste Laden brauchst du Internet. Such das Essen unten.';
    }
    zeichne();
  }
  zeichne();
}
