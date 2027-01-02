"""Wie oft erkennt die App ein Essen? Gleicher Weg wie im Browser, mit onnxruntime am PC.
python ki/training/pruefe_bild.py <Fotoordner mit liste.json> [fehler]
liste.json: [{"datei": "001.jpg", "suche": "wiener schnitzel", "woerter": ["schnitzel"]}] – richtig ist ein Treffer,
dessen englische Beschreibung eines der Wörter enthält."""
import json, struct, sys
sys.stdout.reconfigure(encoding="utf-8")
from pathlib import Path

import numpy as np
import onnxruntime as ort
from PIL import Image, ImageOps

HIER = Path(__file__).resolve().parent
ordner = Path(sys.argv[1])
js = (HIER.parent / "welt.js").read_text(encoding="utf-8")
liste = json.loads(js[js.index("liste: ") + 7 : js.index(".map((")])

roh = (HIER.parent / "welt_vektor.bin").read_bytes()
n, d, essen = struct.unpack_from("<III", roh)
mass = np.frombuffer(roh, "<f4", n, 12)
zeilen = np.frombuffer(roh, np.int8, n * d, 12 + 4 * n).reshape(n, d).astype(np.float32) * mass[:, None]
sitzung = ort.InferenceSession(str(HIER.parent.parent / "vendor" / "bild" / "siglip2_bild_8bit.onnx"), providers=["CPUExecutionProvider"])

proben = json.loads((ordner / "liste.json").read_text(encoding="utf-8"))
eins = fuenf = nichts = 0
fehler = []
for p in proben:
    bild = ImageOps.exif_transpose(Image.open(ordner / p["datei"])).convert("RGB").resize((224, 224), Image.BILINEAR)
    x = (np.asarray(bild, np.float32) / 127.5 - 1).transpose(2, 0, 1)[None]
    v = sitzung.run(["pooler_output"], {"pixel_values": x})[0][0]
    reihe = np.argsort(-(zeilen @ (v / np.linalg.norm(v))))
    treffer = [i for i in reihe if i < essen][:5] if reihe[0] < essen else []
    passt = [any(w in liste[i][6].lower() or w in liste[i][0].lower() for w in p["woerter"]) for i in treffer]
    eins += bool(passt[:1] and passt[0])
    fuenf += any(passt)
    nichts += not treffer
    if not any(passt):
        fehler.append(f"{p['datei']} {p['suche']:<22} → {', '.join(liste[i][0] for i in treffer) or 'kein Essen'}")

N = len(proben)
print(f"{N} Fotos, {essen} Essen in der Liste: erster Vorschlag richtig {100 * eins / N:.1f} %, richtiges unter den fünf {100 * fuenf / N:.1f} %, „kein Essen“ {100 * nichts / N:.1f} %")
if len(sys.argv) > 2:
    print("\n".join(fehler))
