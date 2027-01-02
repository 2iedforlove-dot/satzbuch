/* Foto → Essen. Das Modell (SigLIP 2, Google, Apache 2.0) läuft in einem eigenen Arbeitsfaden auf dem Gerät. */
(() => {
  const DATEI = 'vendor/bild/siglip2_bild_8bit.onnx', KANTE = 224;
  let faden = null, nr = 0; const offen = new Map();

  const geladen = async () => !!faden || !!(window.caches && await caches.match(new URL(DATEI, location.href).href));
  /* In Schritten halbieren, sonst flimmern große Handyfotos beim Verkleinern */
  async function pixel(datei){
    let q = await createImageBitmap(datei, { imageOrientation:'from-image' }), b = q.width, h = q.height;
    const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently:true });
    while(b > KANTE * 2 && h > KANTE * 2){
      const z = document.createElement('canvas'); z.width = b >>= 1; z.height = h >>= 1; z.getContext('2d').drawImage(q, 0, 0, b, h); q = z;
    }
    c.width = c.height = KANTE; x.imageSmoothingQuality = 'high'; x.drawImage(q, 0, 0, KANTE, KANTE);
    const d = x.getImageData(0, 0, KANTE, KANTE).data, n = KANTE * KANTE, aus = new Float32Array(3 * n);
    for(let i = 0; i < n; i++) for(let k = 0; k < 3; k++) aus[k * n + i] = d[i * 4 + k] / 127.5 - 1;
    return aus;
  }
  function starte(){
    if(faden) return faden;
    faden = new Worker('ki/bild_faden.js');
    faden.onmessage = ({ data }) => {
      const a = offen.get(data.nr); if(!a) return;
      if(data.anteil !== undefined) return a.fortschritt?.(data.anteil);
      offen.delete(data.nr); data.fehler ? a.nein(new Error(data.fehler)) : a.ja(data);
    };
    faden.onerror = e => { for(const a of offen.values()) a.nein(new Error(e.message || 'Arbeitsfaden')); offen.clear(); faden.terminate(); faden = null; };
    return faden;
  }
  /* → { treffer: [Nummern in KI_WELT.liste], sicher: bool } */
  async function erkenne(datei, fortschritt){
    const p = await pixel(datei), w = starte(), meins = ++nr;
    return new Promise((ja, nein) => { offen.set(meins, { ja, nein, fortschritt }); w.postMessage({ nr: meins, pixel: p }, [p.buffer]); });
  }
  window.KI_BILD = { geladen, erkenne, MB: 110 };
})();
