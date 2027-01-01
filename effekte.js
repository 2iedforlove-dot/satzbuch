/* Satzbuch: Töne und Effekte (v19)
   Töne: echte Aufnahmen in ton/ (CC0, gemischt mit werkzeug/toene_bauen.py). Abschaltbar im Menü unter „Töne“.
   Effekte laufen nur mit html.bew (Menü „Bewegung“). Alles hier ist Zugabe: Fällt etwas aus, funktioniert die App weiter. */

/* ---------- Töne ---------- */
const TON = { satz:.85, start:.8, weiter:.7, pause:1, zahl:.8, rekord:.85, stufe:.75, ende:.7, tipp:.16, rad:.14, auf:.11, zu:.11, weg:.4 };
/* Trainer-Ansagen: von Adam selbst eingesprochen, gemischt mit werkzeug/ansagen_studio.py. Der Text steht auch in der Meldung. */
const ANSAGEN = {
  los1:'Es geht los, du fauler Sack! Fight wie ein Löwe!', los2:'Steh auf! Die Hantel hebt sich nicht von selber!', los3:'Genug ausgeruht! Nächster Satz, gib Gas!',
  los4:'Auf mit dir, du Fettsack! Jetzt wird gekämpft, Mann!', los5:'Aufstehen, Löwe! Zeig, was du drauf hast!', los6:'Pause ist vorbei! Keine Ausreden mehr, beweg deinen Arsch!'
};
for(const n of ['3', '2', '1', ...Object.keys(ANSAGEN), 'start', 'rekord', 'stufe', 'ende']) TON['ansage-' + n] = .93;
/* Art der Ansagen: hart (alle Sprüche), mot (nur die ohne Beleidigung), aus. Neue Nutzer starten mit mot, 'an' stammt aus älteren Fassungen. */
const MILD = ['3', '2', '1', 'los2', 'los3', 'los5', 'start', 'stufe', 'rekord'];
const ansagenArt = () => { const w = localStorage.getItem('satzbuch.ansagen'); return w === 'an' ? 'hart' : w || (db.ki && !db.ki.alt ? 'mot' : 'hart'); };
const ansagenAn = () => tonAn() && ansagenArt() !== 'aus';
const ansagenSetzen = art => { localStorage.setItem('satzbuch.ansagen', art); spruchStapel = []; };
const tonAn = () => localStorage.getItem('satzbuch.ton') !== 'aus';
const tonSetzen = an => localStorage.setItem('satzbuch.ton', an ? 'an' : 'aus');
const tonRoh = {}, tonDa = {};
let audio = null, ausgang = null, bett = null, stimme = null;
/* Musik vom Handy soll weiterlaufen, wenn die App einen Ton spielt */
try{ if(navigator.audioSession) navigator.audioSession.type = 'ambient'; }catch(e){}
addEventListener('load', () => setTimeout(() => Object.keys(TON).forEach(n =>
  fetch(`ton/${n}.mp3`).then(r => r.ok ? r.arrayBuffer() : null).then(b => { if(b){ tonRoh[n] = b; tonLesen(n); } }).catch(() => {})), 400));
/* Schon beim Laden entpacken, damit gleich der erste Tipp klingt. Der Offline-Kontext braucht dafür keine Berührung. */
let leser = null;
async function tonLesen(n){
  if(!tonRoh[n]) return;
  const b = tonRoh[n]; delete tonRoh[n];
  try{
    leser ||= new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 44100);
    tonDa[n] = await new Promise((ok, no) => leser.decodeAudioData(b, ok, no));
  }catch(e){}
}
function unlockAudio(){
  try{
    if(!audio){ audio = new (window.AudioContext || window.webkitAudioContext)();
      /* Begrenzer: Glocke, Jubel und Stimme zusammen sollen nicht übersteuern */
      ausgang = audio.createDynamicsCompressor(); ausgang.threshold.value = -8; ausgang.ratio.value = 12; ausgang.attack.value = .002; ausgang.release.value = .12;
      /* Die Stimme läuft daran vorbei, sonst drückt der Begrenzer sie leise. Solange sie spricht, geht alles andere (bett) zurück. */
      bett = audio.createGain(); stimme = audio.createDynamicsCompressor();
      stimme.threshold.value = -1; stimme.knee.value = 0; stimme.ratio.value = 20; stimme.attack.value = .001; stimme.release.value = .06;
      ausgang.connect(bett).connect(stimme).connect(audio.destination);
    }
    if(audio.state !== 'running') audio.resume();
  }catch(e){}
}
addEventListener('pointerdown', unlockAudio, { capture:true, passive:true });
/* in = Sekunden Vorlauf, hoehe = Abspieltempo. Gibt die Quelle zurück, damit man sie stoppen kann. */
function ton(n, { vorlauf = 0, hoehe = 1, laut = 1 } = {}){
  if(!audio || !tonDa[n] || !tonAn()) return null;
  try{
    const q = audio.createBufferSource(), g = audio.createGain();
    q.buffer = tonDa[n]; q.playbackRate.value = hoehe; g.gain.value = TON[n] * laut;
    const redet = n.startsWith('ansage-'), t = audio.currentTime + vorlauf;
    q.connect(g).connect(redet ? stimme : ausgang); q.start(t);
    if(redet){ bett.gain.setTargetAtTime(.4, t, .03); bett.gain.setTargetAtTime(1, t + Math.max(.2, q.buffer.duration - .35), .06); }
    return q;
  }catch(e){ return null; }
}
/* Töne abbrechen und das Bett wieder auf volle Lautstärke */
function still(...qs){
  qs.forEach(q => { try{ q?.stop(); }catch(e){} });
  if(bett){ bett.gain.cancelScheduledValues(0); bett.gain.setTargetAtTime(1, audio.currentTime, .04); }
}
/* Trainer spricht: immer nur ein Satz zur Zeit */
let ansageLaeuft = null;
function sag(n, vorlauf = 0){
  if(!ansagenAn() || (ansagenArt() === 'mot' && !MILD.includes(n))) return null;
  if(ansageLaeuft) still(ansageLaeuft);
  return ansageLaeuft = ton('ansage-' + n, { vorlauf });
}
/* Sprüche nach der Pause: jeder kommt einmal dran, der erste ist Adams Spruch */
let spruchStapel = [];
function naechsterSpruch(){
  if(ansagenArt() === 'mot'){ if(!spruchStapel.length) spruchStapel = ['los5', 'los3', 'los2']; return spruchStapel.shift(); }
  if(!spruchStapel.length){ const r = Object.keys(ANSAGEN).slice(1); for(let i = r.length - 1; i > 0; i--){ const j = Math.random() * (i + 1) | 0; [r[i], r[j]] = [r[j], r[i]]; } spruchStapel = ['los1', ...r]; }
  return spruchStapel.shift();
}
/* Leiser Klick auf jedem Knopf, der keinen eigenen Ton hat */
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if(!b || b.disabled) return;
  if(b.matches('#saveBtn,[data-s],[data-shift],[data-wstart],#wEnde,[data-del]')) return;
  ton('tipp', { hoehe:b.matches('.tab,.seg button,.chip') ? 1.12 : 1 });
}, true);

/* ---------- Werkzeug ---------- */
const FEDER = window.CSS?.supports?.('transition-timing-function', 'linear(0, 1)')
  ? 'linear(0,.009,.035 2.1%,.141,.281 6.7%,.723 12.9%,.938 16.7%,1.017,1.077,1.121,1.149 24.3%,1.159,1.163,1.161,1.154 29.9%,1.129 32.8%,1.051 39.6%,1.017 43.1%,.991,.977 51%,.974 53.8%,.975 57.1%,.997 69.8%,1.003 76.9%,1.004 83.8%,1)'
  : 'cubic-bezier(.34,1.56,.64,1)';
const mitte = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
function schicht(cls, html = ''){
  const d = document.createElement('div'); d.className = cls; d.innerHTML = html; d.setAttribute('aria-hidden', 'true');
  document.body.append(d); return d;
}

/* ---------- Funken: vorne für Einschläge, hinten als ständige Glut ---------- */
const glutBild = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 32;
  const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, 'rgba(255,244,220,1)'); g.addColorStop(.22, 'rgba(255,176,96,.95)'); g.addColorStop(.55, 'rgba(255,96,28,.32)'); g.addColorStop(1, 'rgba(255,70,10,0)');
  x.fillStyle = g; x.fillRect(0, 0, 32, 32); return c;
})();
let funkenVorn = [], funkenLaeuft = false;
function funkenStoss(px, py, n = 40, { kraft = 9, winkel = -Math.PI / 2, streu = Math.PI * 2, zug = .16 } = {}){
  if(!bewegt()) return;
  for(let i = 0; i < n; i++){
    const w = winkel + (Math.random() - .5) * streu, v = kraft * (.25 + Math.random() * .95);
    funkenVorn.push({ x:px, y:py, vx:Math.cos(w) * v, vy:Math.sin(w) * v, zug, l:1, ab:.012 + Math.random() * .022, s:2 + Math.random() * 4 });
  }
  if(funkenVorn.length > 420) funkenVorn.splice(0, funkenVorn.length - 420);
  if(!funkenLaeuft) funkenZeichnen();
}
function funkenZeichnen(){
  funkenLaeuft = true;
  const c = document.getElementById('confetti'), x = c.getContext('2d'), d = Math.min(2, devicePixelRatio || 1);
  c.width = innerWidth * d; c.height = innerHeight * d; x.setTransform(d, 0, 0, d, 0, 0); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
  let alt = performance.now();
  requestAnimationFrame(function bild(t){
    const f = Math.min(3, Math.max(.2, (t - alt) / 16.7)); alt = t;
    x.clearRect(0, 0, innerWidth, innerHeight);
    funkenVorn = funkenVorn.filter(p => (p.l -= p.ab * f) > 0 && p.y < innerHeight + 30);
    for(const p of funkenVorn){
      p.vy += p.zug * f; p.vx *= .975 ** f; p.vy *= .985 ** f; p.x += p.vx * f; p.y += p.vy * f;
      x.globalAlpha = Math.min(1, p.l * 1.6);
      x.strokeStyle = p.l > .6 ? '#ffe2b8' : '#ff8a3d'; x.lineWidth = p.s * .42 * p.l + .4;
      x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - p.vx * 2.4, p.y - p.vy * 2.4); x.stroke();
      const g = p.s * 3.4 * p.l; x.drawImage(glutBild, p.x - g, p.y - g, g * 2, g * 2);
    }
    if(funkenVorn.length) requestAnimationFrame(bild); else { x.clearRect(0, 0, innerWidth, innerHeight); funkenLaeuft = false; }
  });
}
/* Glut hinter dem Glas: steigt langsam, wird vom Scrollen mitgerissen. 30 Bilder pro Sekunde reichen. */
{
  let c, x, ps = [], alt = 0, sAlt = 0, wind = 0, an = false;
  const neu = unten => ({ x:Math.random() * innerWidth, y:unten ? innerHeight + 20 : Math.random() * innerHeight, v:.35 + Math.random() * 1.15, s:1.2 + Math.random() * 3.4, p:Math.random() * 6.3, h:.35 + Math.random() * .65 });
  const darf = () => bewegt() && !document.hidden && !sheetOpen && !rauchLahm;
  window.glutLaufen = () => {
    if(!c){ c = document.createElement('canvas'); c.className = 'glut'; document.getElementById('hinter').append(c); x = c.getContext('2d'); }
    c.style.opacity = bewegt() && !rauchLahm ? 1 : 0;
    if(an || !darf()) return;
    an = true; c.width = innerWidth; c.height = innerHeight; x.globalCompositeOperation = 'lighter';
    if(!ps.length) ps = Array.from({ length:34 }, () => neu());
    alt = 0; sAlt = scrollY; requestAnimationFrame(bild);
  };
  function bild(t){
    if(!darf()){ an = false; return; }
    requestAnimationFrame(bild);
    if(t - alt < 31) return;
    const f = alt ? Math.min(3, (t - alt) / 33) : 1; alt = t;
    wind = wind * .9 + (scrollY - sAlt) * .055; sAlt = scrollY; wind = Math.max(-26, Math.min(26, wind));
    x.clearRect(0, 0, c.width, c.height);
    const los = Math.abs(wind);
    for(const p of ps){
      const vy = -p.v - wind * (.35 + p.s * .16);
      p.p += .045 * f; p.y += vy * f; p.x += Math.sin(p.p) * .5 * f;
      if(p.y < -24) Object.assign(p, neu(true)); else if(p.y > innerHeight + 24){ p.y = -20; p.x = Math.random() * innerWidth; }
      const g = p.s * 2.6;
      x.globalAlpha = p.h * (.65 + .35 * Math.sin(p.p * 2.3));
      if(los > 1.5){ x.strokeStyle = '#ffab66'; x.lineWidth = p.s * .5; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x, p.y - vy * 2.6); x.stroke(); }
      x.drawImage(glutBild, p.x - g, p.y - g, g * 2, g * 2);
    }
  }
  document.addEventListener('visibilitychange', () => window.glutLaufen());
}

/* ---------- Licht im Glas: folgt dem Finger ---------- */
document.addEventListener('pointerdown', e => {
  if(!bewegt()) return;
  const el = e.target.closest('.slot,.wrow,.row,.tile,.wk-head,.krow,.primary,.glasbtn,.xbtn,.wstrip,.stepper,.menu button,.opt,.vid-row,.wbar button,.fab,.wadd,.streak');
  if(!el) return;
  const r = el.getBoundingClientRect(), s = document.createElement('span'), g = Math.max(r.width, 160) * 1.5;
  s.className = 'licht'; s.innerHTML = `<i style="left:${e.clientX - r.left}px;top:${e.clientY - r.top}px;width:${g}px;height:${g}px"></i>`;
  if(getComputedStyle(el).position === 'static') el.style.position = 'relative';
  el.append(s);
  s.firstChild.animate([{ transform:'translate(-50%,-50%) scale(.12)', opacity:1 }, { transform:'translate(-50%,-50%) scale(1)', opacity:0 }], { duration:720, easing:'cubic-bezier(.2,.7,.3,1)', fill:'forwards' });
  setTimeout(() => s.remove(), 740);
}, { passive:true });

/* ---------- Einschlag: Satz gespeichert ---------- */
function ringe(x, y, n = 2){
  for(let i = 0; i < n; i++){
    const r = schicht('druckring'); r.style.left = x + 'px'; r.style.top = y + 'px';
    r.animate([{ transform:'translate(-50%,-50%) scale(.1)', opacity:.95 }, { transform:`translate(-50%,-50%) scale(${1.9 + i * .8})`, opacity:0 }], { duration:620 + i * 160, delay:i * 70, easing:'cubic-bezier(.1,.7,.3,1)', fill:'both' }).onfinish = () => r.remove();
  }
}
function beben(st = 1){
  const o = { duration:360, easing:'linear' }, k = [0, -7, 6, -4, 3, -1.5, 0].map((v, i) => ({ translate:`${i % 2 ? v * .4 * st : 0}px ${v * st}px` }));
  for(const id of ['sheet', 'app']) document.getElementById(id).animate(k, o);
  document.getElementById('hinter').animate([{ scale:'1' }, { scale:String(1 + .05 * st), offset:.18 }, { scale:'1' }], { duration:900, easing:KURVE });
}
function einschlag(gross, klein){
  const b = document.getElementById('saveBtn');
  if(!bewegt() || !b || document.hidden) return;
  const r = b.getBoundingClientRect(), y = Math.min(Math.max(r.top + r.height / 2, 80), innerHeight - 60), x = r.left + r.width / 2;
  b.animate([{ transform:'scale(1)' }, { transform:'scale(.9,.82)', offset:.14 }, { transform:'scale(1.05,1.08)', offset:.42 }, { transform:'none' }], { duration:460, easing:'ease-out' });
  ringe(x, y); funkenStoss(x, y, 46, { kraft:11, streu:Math.PI * 1.25 }); beben();
  document.querySelector('.stempel')?.remove();
  const s = schicht('stempel', `<b>${esc(gross)}</b><p>${esc(klein)}</p>`), H = innerHeight;
  s.animate([
    { transform:'scale(2.7)', opacity:0, filter:'blur(14px)', easing:'cubic-bezier(.5,0,.9,.4)' },
    { transform:'scale(.94)', opacity:1, filter:'blur(0)', offset:.15, easing:'ease-out' },
    { transform:'scale(1)', opacity:1, filter:'blur(0)', offset:.24 },
    { transform:'scale(1.02)', opacity:1, filter:'blur(0)', offset:.7, easing:'cubic-bezier(.6,0,.9,.4)' },
    { transform:`translateY(${-H * .36}px) scale(.3)`, opacity:0, filter:'blur(3px)' }], { duration:1150, fill:'both' }).onfinish = () => s.remove();
}

/* ---------- Großer Moment: Rekord oder nächste Stufe. Tippen überspringt. ---------- */
function grosserMoment({ klein, gross, zahl, einheit = '', von = 0, unten = '' }){
  if(!bewegt() || document.hidden) return Promise.resolve();
  return new Promise(fertig => {
    const m = schicht('moment', `<div class="strahlen"></div><p class="m-klein">${esc(klein)}</p>
      <h2>${[...gross].map(z => z === ' ' ? '<br>' : `<i>${esc(z)}</i>`).join('')}</h2>
      ${zahl ? `<div class="m-zahl num"><b>${fmt(von, 1)}</b><small>${esc(einheit)}</small></div>` : ''}<p class="m-unten">${esc(unten)}</p>`);
    let zu = false; const uhren = [], spaeter = (f, t) => uhren.push(setTimeout(f, t));
    const ende = () => {
      if(zu) return; zu = true; uhren.forEach(clearTimeout); fertig();
      m.animate([{ opacity:1 }, { opacity:0, transform:'scale(1.08)' }], { duration:260, easing:'ease-in', fill:'forwards' }).onfinish = () => m.remove();
    };
    m.onpointerdown = e => { e.preventDefault(); ende(); };
    m.animate([{ opacity:0 }, { opacity:1 }], { duration:160 });
    m.querySelector('.strahlen').animate([{ transform:'translate(-50%,-50%) rotate(0) scale(.4)', opacity:0 }, { opacity:1, offset:.2 }, { transform:'translate(-50%,-50%) rotate(50deg) scale(1.25)', opacity:.75 }], { duration:3000, easing:'ease-out', fill:'both' });
    m.querySelectorAll('h2 i').forEach((el, i) => el.animate([
      { transform:'translateY(-60px) scale(2.6) rotate(-9deg)', opacity:0, filter:'blur(10px)' }, { opacity:1, filter:'blur(0)', offset:.35 }, { transform:'none', opacity:1, filter:'blur(0)' }], { duration:560, delay:90 + i * 42, easing:FEDER, fill:'both' }));
    m.querySelectorAll('.m-klein,.m-zahl,.m-unten').forEach((el, i) => el.animate([{ opacity:0, transform:'translateY(26px)' }, { opacity:1, transform:'none' }], { duration:520, delay:i ? 520 + i * 90 : 60, easing:KURVE, fill:'both' }));
    if(zahl){ const el = m.querySelector('.m-zahl b'); el.textContent = fmt(von, 1); spaeter(() => hochzaehlen(el, von, zahl, 1000, v => fmt(v, 1)), 620); }
    beben(1.7);
    const W = innerWidth, H = innerHeight;
    funkenStoss(W / 2, H * .42, 90, { kraft:15 });
    spaeter(() => { funkenStoss(0, H, 60, { kraft:21, winkel:-Math.PI * .36, streu:.55 }); funkenStoss(W, H, 60, { kraft:21, winkel:-Math.PI * .64, streu:.55 }); }, 420);
    spaeter(() => { funkenStoss(W / 2, H * .55, 70, { kraft:13 }); ringe(W / 2, H * .55, 3); navigator.vibrate?.(40); }, zahl ? 1640 : 1100);
    spaeter(ende, 2900);
  });
}
function hochzaehlen(el, a, b, ms, text){
  const t0 = performance.now();
  (function f(t){
    const p = Math.min(1, Math.max(0, (t - t0) / ms)), q = 1 - (1 - p) ** 4;
    el.textContent = text(p < 1 ? a + (b - a) * q : b);
    if(p < 1 && el.isConnected) requestAnimationFrame(f);
  })(t0);
}

/* ---------- Pause: 3-2-1 mit Trommelstöcken, dann die Ringglocke ---------- */
let zaehlt = null;
function einzaehlenStopp(){
  if(!zaehlt) return;
  zaehlt.uhren.forEach(clearTimeout); still(...zaehlt.quellen); zaehlt = null;
  document.querySelector('.zaehler')?.remove();
}
/* Wird bei jedem Timer-Schritt gerufen. Plant die drei Schläge auf der Audio-Uhr, damit sie gleichmäßig kommen. */
function einzaehlen(ende){
  if(zaehlt && zaehlt.ende !== ende) einzaehlenStopp();
  const rest = ende - Date.now();
  if(!ende || zaehlt || rest > 3350 || rest < 400) return;
  zaehlt = { ende, uhren:[], quellen:[] };
  for(let n = 3; n > 0; n--){
    const in_ = rest - n * 1000; if(in_ < -120) continue;
    const vorlauf = Math.max(0, in_) / 1000;
    zaehlt.quellen.push(ton('zahl', { vorlauf, hoehe:n === 1 ? 1.14 : 1, laut:ansagenAn() ? .8 : 1 }), ansagenAn() ? ton('ansage-' + n, { vorlauf }) : null);
    zaehlt.uhren.push(setTimeout(() => { grosseZahl(n); navigator.vibrate?.(30); }, Math.max(0, in_)));
  }
  zaehlt.uhren.push(setTimeout(updateTimerUI, rest + 8));
}
/* 3-2-1 vor dem Training. Tippen überspringt. */
function startZaehlen(fertig){
  if(document.querySelector('.startzaehler')) return;
  if(document.hidden){ fertig(); return; }
  const s = schicht('startzaehler', '<p>Tippen zum Überspringen</p>'), uhren = [], quellen = [];
  let los = false;
  const start = () => {
    if(los) return; los = true;
    uhren.forEach(clearTimeout); still(...quellen);
    s.remove(); document.querySelector('.zaehler')?.remove(); fertig();
  };
  for(let n = 3; n > 0; n--){
    const t = 250 + (3 - n) * 1000;
    quellen.push(ton('zahl', { vorlauf:t / 1000, hoehe:n === 1 ? 1.14 : 1, laut:ansagenAn() ? .8 : 1 }), ansagenAn() ? ton('ansage-' + n, { vorlauf:t / 1000 }) : null);
    uhren.push(setTimeout(() => { grosseZahl(n); navigator.vibrate?.(30); }, t));
  }
  uhren.push(setTimeout(start, 3250));
  setTimeout(() => { s.onclick = start; }, 350);   /* der Tipp auf „Training starten“ selbst zählt nicht */
}
/* Bildschirm bleibt an, solange die Pause läuft. Sonst sperrt sich das Handy und der Countdown fällt aus. */
let wach = null, wachWill = false;
async function wachHalten(an){
  wachWill = an;
  if(!an){ const w = wach; wach = null; w?.release().catch(() => {}); return; }
  if(wach || document.hidden || !navigator.wakeLock) return;
  try{
    const w = await navigator.wakeLock.request('screen');
    if(!wachWill || wach){ w.release().catch(() => {}); return; }
    wach = w; w.addEventListener('release', () => { if(wach === w) wach = null; });
  }catch(x){}
}
document.addEventListener('visibilitychange', () => { if(!document.hidden && wachWill) wachHalten(true); });

function grosseZahl(n){
  if(document.hidden) return;
  document.querySelector('.zaehler')?.remove();
  const los = !n, z = schicht('zaehler' + (los ? ' los' : ''), `<b>${los ? 'Los' : n}</b>`);
  if(!bewegt()){ setTimeout(() => z.remove(), 850); return; }
  ringe(innerWidth / 2, innerHeight / 2, los ? 3 : 1);
  if(los){ funkenStoss(innerWidth / 2, innerHeight / 2, 80, { kraft:15 }); beben(1.2); }
  z.firstChild.animate([{ transform:'scale(2.2)', opacity:0, filter:'blur(12px)' }, { transform:'scale(1)', opacity:1, filter:'blur(0)', offset:.2, easing:'ease-out' }, { transform:'scale(.94)', opacity:1, filter:'blur(0)', offset:.7 }, { transform:`scale(${los ? 1.7 : .55})`, opacity:0, filter:'blur(6px)' }],
    { duration:los ? 900 : 960, fill:'both' }).onfinish = () => z.remove();
}

/* ---------- Seitenwechsel: Titel fällt in Buchstaben ein, Zahlen zählen hoch ---------- */
function titelFallen(h){
  if(!h || h.dataset.fiel) return; h.dataset.fiel = 1;
  const text = h.innerText.replace(/\s+/g, ' ').trim(); let i = 0;
  h.setAttribute('aria-label', text);
  (function gehe(k){
    for(const n of [...k.childNodes]){
      if(n.nodeType === 1){ gehe(n); continue; }
      if(n.nodeType !== 3) continue;
      const f = document.createDocumentFragment();
      n.data.split(/(\s+)/).forEach(w => {
        if(!w.trim()){ f.append(w); return; }
        const s = document.createElement('span'); s.className = 'wort';
        for(const z of w){ const b = document.createElement('span'); b.className = 'bst'; b.textContent = z; s.append(b);
          b.animate([{ transform:'translateY(.7em) rotate(14deg) scale(.7)', opacity:0, filter:'blur(8px)' }, { opacity:1, filter:'blur(0)', offset:.4 }, { transform:'none', opacity:1, filter:'blur(0)' }], { duration:760, delay:60 + i++ * 32, easing:FEDER, fill:'backwards' }); }
        f.append(s);
      });
      n.replaceWith(f);
    }
  })(h);
}
function zahlenHoch(wo){
  if(!bewegt()) return;
  wo.querySelectorAll('.tile b.num,.streak .big,.hero .big').forEach(el => {
    const n = [...el.childNodes].find(k => k.nodeType === 3 && k.data.trim()); if(!n || !/^\s*[\d.]+(,\d+)?\s*$/.test(n.data)) return;
    const alt = n.data, ziel = parseFloat(alt.trim().replace(/\./g, '').replace(',', '.')), st = (alt.split(',')[1] || '').trim().length;
    if(!ziel) return;
    const t0 = performance.now(), ms = 1100;
    (function f(t){
      const p = Math.min(1, Math.max(0, (t - t0) / ms));
      n.data = p < 1 ? (ziel * (1 - (1 - p) ** 4)).toLocaleString('de-DE', { minimumFractionDigits:st, maximumFractionDigits:st }) : alt;
      if(p < 1 && el.isConnected) requestAnimationFrame(f);
    })(t0);
  });
}
function seiteHerein(richtung){
  if(!bewegt()) return;
  const a = document.getElementById('app');
  a.style.setProperty('--dx', `${richtung * 90}px`); a.style.setProperty('--dr', `${richtung * -14}deg`);
  document.querySelector('.hinter > .an')?.animate([{ translate:`${richtung * 18}% 0`, scale:'1.25' }, { translate:'0 0', scale:'1' }], { duration:1100, easing:KURVE });
  document.querySelector('.tab.on svg')?.animate([{ transform:'scale(.55) rotate(-14deg)' }, { transform:'none' }], { duration:700, easing:FEDER });
  titelFallen(a.querySelector('.held h1,.top h1')); zahlenHoch(a);
}
/* Wert im Eintragen-Fenster rollt nach oben oder unten weg */
function rollen(el, d){
  ton('rad', { hoehe:d > 0 ? 1.12 : .92 });
  if(bewegt()) el.animate([{ transform:`translateY(${d > 0 ? 34 : -34}px) scale(.8)`, opacity:0, filter:'blur(5px)' }, { transform:'none', opacity:1, filter:'blur(0)' }], { duration:420, easing:FEDER });
}
