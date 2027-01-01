/* Video → Gelenkpunkte, komplett auf dem Gerät (MediaPipe Pose, Apache-2.0). Das Video wird nirgends hochgeladen und nicht gespeichert.
   Bibliothek und Modell (zusammen etwa 19 MB) werden erst beim ersten Technik-Check geladen, danach liegen sie im Speicher der App. */
import { PoseLandmarker } from './vendor/pose/vision_bundle.mjs';

const ORT = new URL('./vendor/pose/', import.meta.url).href;
const MAX_SEKUNDEN = 40, SCHRITT = .1, KANTE = 640;

const warte = (el, ereignis, ms = 8000) => new Promise((ok, nein) => {
  const fertig = f => () => { clearTimeout(t); el.removeEventListener(ereignis, gut); el.removeEventListener('error', schlecht); f(); };
  const gut = fertig(ok), schlecht = fertig(() => nein(new Error('video')));
  const t = setTimeout(schlecht, ms);
  el.addEventListener(ereignis, gut); el.addEventListener('error', schlecht);
});

export async function oeffne(datei){
  const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto';
  v.src = URL.createObjectURL(datei);
  const schliessen = () => { URL.revokeObjectURL(v.src); v.removeAttribute('src'); v.load(); };
  try {
    await warte(v, 'loadeddata');
    /* Manche Aufnahmen nennen keine Länge, erst nach einem Sprung ans Ende */
    if(!Number.isFinite(v.duration)){ const p = warte(v, 'seeked'); v.currentTime = 1e7; await p; }
    if(!v.videoWidth || !(v.duration > 0)) throw new Error('video');
  } catch(e){ schliessen(); throw e; }
  return { v, dauer: v.duration, schliessen };
}

/* Bild bei t Sekunden auf eine Leinwand zeichnen */
export async function bild(q, t, cv){
  const { v } = q, f = Math.min(1, KANTE / Math.max(v.videoWidth, v.videoHeight));
  if(Math.abs(v.currentTime - t) > .001){ const p = warte(v, 'seeked'); v.currentTime = t; await p; }
  cv.width = Math.round(v.videoWidth * f); cv.height = Math.round(v.videoHeight * f);
  cv.getContext('2d').drawImage(v, 0, 0, cv.width, cv.height);
  return cv;
}

export async function erkenner(){
  return PoseLandmarker.createFromOptions(
    { wasmLoaderPath: ORT + 'vision_wasm_internal.js', wasmBinaryPath: ORT + 'vision_wasm_internal.wasm' },
    { baseOptions: { modelAssetPath: ORT + 'pose_landmarker_full.task', delegate: 'CPU' }, runningMode: 'VIDEO', numPoses: 1 });
}
export const punkte = (erg, cv) => erg.landmarks?.[0] ? erg.landmarks[0].map(q => [q.x * cv.width, q.y * cv.height, q.visibility ?? 1]) : null;

/* Alle Bilder eines Videos durchrechnen. fortschritt(0..1), abbruch() → true bricht ab */
export async function lese(q, fortschritt, abbruch){
  const pm = await erkenner(), cv = document.createElement('canvas'), bilder = [];
  const ende = Math.min(q.dauer, MAX_SEKUNDEN), n = Math.max(1, Math.floor(ende / SCHRITT));
  try {
    for(let i = 0; i < n; i++){
      if(abbruch?.()) return null;
      const t = i * SCHRITT;
      await bild(q, t, cv);
      bilder.push({ t, p: punkte(pm.detectForVideo(cv, Math.round(t * 1000) + 1), cv) });
      fortschritt?.((i + 1) / n);
      if(i % 4 === 0) await new Promise(r => setTimeout(r, 0)); /* Bildschirm darf zwischendurch zeichnen */
    }
  } finally { pm.close(); }
  return { bilder, gekuerzt: q.dauer > MAX_SEKUNDEN ? MAX_SEKUNDEN : 0 };
}
