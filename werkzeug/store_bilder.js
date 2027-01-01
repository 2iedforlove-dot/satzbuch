/* Bilder vom ersten Start der App, in einem leeren, unsichtbaren Edge (eigenes Profil, keine echten Daten).
   node werkzeug/store_bilder.js <zielordner> [breite hoehe faktor] [url]
   Standard 360x640 mal 3 = 1080x1920, passend für den Play Store. */
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const [ZIEL, B = 360, H = 640, F = 3, URL_ = 'https://2iedforlove-dot.github.io/satzbuch/'] = process.argv.slice(2);
const EXE = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(f => fs.existsSync(f));
const W = ms => new Promise(r => setTimeout(r, ms)), PORT = 9420 + (process.pid % 60);
(async () => {
  fs.mkdirSync(ZIEL, { recursive:true });
  const profil = fs.mkdtempSync(path.join(os.tmpdir(), 'satzbuch-bilder-'));
  const k = spawn(EXE, ['--headless=new', '--disable-gpu', '--no-first-run', '--hide-scrollbars', '--remote-debugging-port=' + PORT, '--user-data-dir=' + profil, 'about:blank'], { stdio:'ignore' });
  let t; for(let i = 0; i < 40 && !t; i++){ await W(250); try { t = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find(x => x.type === 'page'); } catch(e){} }
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let n = 0; const offen = {};
  ws.onmessage = m => { const d = JSON.parse(m.data); if(offen[d.id]){ offen[d.id](d.result || d.error); delete offen[d.id]; } };
  const ruf = (method, params = {}) => new Promise(r => { offen[++n] = r; ws.send(JSON.stringify({ id:n, method, params })); });
  const js = async e => { const r = await ruf('Runtime.evaluate', { expression:`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms)),q=s=>document.querySelector(s),setz=(s,v)=>{const x=q(s);x.value=v;x.dispatchEvent(new Event('input'))};${e}})()`, awaitPromise:true, returnByValue:true }); if(r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result.value; };
  const bild = async name => { const r = await ruf('Page.captureScreenshot', { format:'png' }); fs.writeFileSync(path.join(ZIEL, name + '.png'), Buffer.from(r.data, 'base64')); console.log(name); };
  try {
    await ruf('Emulation.setDeviceMetricsOverride', { width:+B, height:+H, deviceScaleFactor:+F, mobile:true });
    await ruf('Page.navigate', { url:URL_ + '?bewegung=an' }); await W(7000);
    await bild('1-start');
    await js(`setz('#sAlter',24); q('#sWeiter').click(); await W(1200); await KI.laden(); setz('#sText','Will schneller werden und breitere Schultern, mein Knie zwickt manchmal'); await W(1800);`);
    await bild('2-ziele');
    await js(`for(let i=0;i<3;i++){ q('#sWeiter').click(); await W(900); } q('#sWeiter').click(); await W(900); q('[data-sf=sex][data-sw=m]').click(); await W(200); setz('#sGr',180); setz('#sKg',75); q('#sWeiter').click(); for(let i=0;i<80&&!q('#sFertig');i++) await W(200); await W(2000);`);
    await bild('3-plan-fertig');
    await js(`q('#sFertig').click(); await W(3500);`);
    await bild('4-plan');
    await js(`q('[data-tab=essen]').click(); await W(3000);`);
    await bild('5-essen');
    await js(`q('[data-tab=plan]').click(); await W(1500); [...document.querySelectorAll('button')].find(b=>/Training starten/.test(b.textContent)).click(); await W(7000);`);
    await bild('6-training');
  } catch(e){ console.log('Abbruch:', e.message.split('\n')[0]); process.exitCode = 1; }
  await Promise.race([ruf('Browser.close'), W(2000)]); await W(1000); if(k.exitCode === null) k.kill();
  try { fs.rmSync(profil, { recursive:true, force:true }); } catch(e){}
  process.exit();
})();
