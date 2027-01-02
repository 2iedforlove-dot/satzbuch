/* Arbeitsfaden für ki/bild.js: Modell laden, Foto in Zahlen wandeln, mit den Essensnamen vergleichen.
   ki/welt_vektor.bin kommt aus ki/training/baue_vektoren.py: [Anzahl, Breite, davon Essen] als Uint32, dann je Zeile ein Float32-Maßstab, dann int8. */
importScripts('../vendor/bild/ort.wasm.min.js');
ort.env.wasm.wasmPaths = new URL('../vendor/bild/', self.location.href).href;
ort.env.wasm.numThreads = 1;
const MODELL = '../vendor/bild/siglip2_bild_8bit.onnx', STRENGE = 112, SICHER = .45;
let bereit = null;

async function holen(url, anteil){
  const r = await fetch(url); if(!r.ok) throw new Error(url + ' ' + r.status);
  const gesamt = +r.headers.get('content-length') || 0;
  if(!anteil || !gesamt || !r.body) return new Uint8Array(await r.arrayBuffer());
  const teile = [], leser = r.body.getReader(); let n = 0, zuletzt = 0;
  for(;;){
    const { done, value } = await leser.read(); if(done) break;
    teile.push(value); n += value.length;
    if(n / gesamt > zuletzt + .02){ zuletzt = n / gesamt; anteil(Math.min(1, zuletzt)); }
  }
  const alles = new Uint8Array(n); let an = 0; for(const t of teile){ alles.set(t, an); an += t.length; }
  return alles;
}
async function laden(anteil){
  const [modell, roh] = await Promise.all([holen(MODELL, anteil), holen('welt_vektor.bin')]);
  const [n, d, essen] = new Uint32Array(roh.buffer, 0, 3), mass = new Float32Array(roh.buffer, 12, n), zeilen = new Int8Array(roh.buffer, 12 + 4 * n, n * d);
  const sitzung = await ort.InferenceSession.create(modell, { executionProviders:['wasm'], graphOptimizationLevel:'disabled' });
  return { sitzung, n, d, essen, mass, zeilen };
}
onmessage = async ({ data:{ nr, pixel } }) => {
  try {
    const k = await (bereit ||= laden(anteil => postMessage({ nr, anteil })));
    const aus = await k.sitzung.run({ pixel_values: new ort.Tensor('float32', pixel, [1, 3, 224, 224]) }), v = aus.pooler_output.data;
    let laenge = 0; for(let j = 0; j < k.d; j++) laenge += v[j] * v[j]; laenge = Math.sqrt(laenge) || 1;
    const q = new Float32Array(k.n); let best = -1e9;
    for(let i = 0; i < k.n; i++){ let s = 0; for(let j = 0; j < k.d; j++) s += v[j] * k.zeilen[i * k.d + j]; q[i] = STRENGE * s * k.mass[i] / laenge; if(q[i] > best) best = q[i]; }
    let summe = 0; for(let i = 0; i < k.n; i++){ q[i] = Math.exp(q[i] - best); summe += q[i]; }
    const reihe = Array.from(q.keys()).sort((a, b) => q[b] - q[a]);
    /* Vorne ein Nicht-Essen (Zimmer, Mensch, Auto …) → lieber nichts vorschlagen */
    const treffer = reihe[0] < k.essen ? reihe.filter(i => i < k.essen).slice(0, 5) : [];
    postMessage({ nr, treffer, sicher: treffer.length > 0 && q[treffer[0]] / summe >= SICHER });
  } catch(e){ bereit = null; postMessage({ nr, fehler: String(e.message || e) }); }
};
