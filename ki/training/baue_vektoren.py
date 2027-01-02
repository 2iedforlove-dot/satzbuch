"""Rechnet für jeden Namen in ki/welt.js die Vergleichszahlen fürs Foto aus und schreibt ki/welt_vektor.bin.
python ki/training/baue_vektoren.py <Ordner mit google/siglip2-base-patch16-224>
Läuft nur am PC, nicht in der App."""
import json, re, struct, sys
from pathlib import Path

import numpy as np
import torch
from transformers import AutoTokenizer, SiglipTextConfig, SiglipTextModel
from safetensors import safe_open

HIER = Path(__file__).resolve().parent
ordner = Path(sys.argv[1])
NICHT_ESSEN = [
    "a person", "a face", "a selfie", "a room", "a bedroom", "an office desk", "a computer screen", "a phone", "a car",
    "a street", "a building", "a landscape", "a tree", "a dog", "a cat", "a shoe", "clothing", "a book", "a sheet of paper",
    "a gym", "dumbbells", "a floor", "a wall", "the sky", "a toy", "an empty plate", "an empty glass", "a hand", "furniture", "a blurry dark photo",
]

js = (HIER.parent / "welt.js").read_text(encoding="utf-8")
liste = json.loads(js[js.index("liste: ") + 7 : js.index(".map((")])
namen = [x[6] for x in liste]

tok = AutoTokenizer.from_pretrained(ordner)
cfg = SiglipTextConfig(**json.loads((ordner / "config.json").read_text())["text_config"])
modell = SiglipTextModel(cfg)
with safe_open(ordner / "model.safetensors", framework="pt") as f:
    # Nur den Textteil laden, der Bildteil steckt schon im ONNX-Modell
    gewichte = {k[len("text_model."):] if k.startswith("text_model.") else k: f.get_tensor(k) for k in f.keys() if k.startswith("text_model.")}
try:
    modell.load_state_dict(gewichte)
except RuntimeError:
    modell.load_state_dict({"text_model." + k: v for k, v in gewichte.items()})
modell.eval()


@torch.no_grad()
def vektoren(texte):
    aus = []
    for i in range(0, len(texte), 64):
        t = tok([s.lower() for s in texte[i : i + 64]], padding="max_length", max_length=64, truncation=True, return_tensors="pt")
        v = modell(input_ids=t["input_ids"]).pooler_output
        aus.append(torch.nn.functional.normalize(v, dim=-1))
        print(f"\r{min(i + 64, len(texte))}/{len(texte)}", end="")
    print()
    return torch.cat(aus)


# Zwei Satzformen gemittelt treffen etwas besser als eine
essen = vektoren([f"a photo of {n}." for n in namen]) + vektoren([f"a photo of {n}, a type of food." for n in namen])
essen = torch.nn.functional.normalize(essen, dim=-1)
anderes = vektoren([f"a photo of {n}." for n in NICHT_ESSEN])
alle = torch.cat([essen, anderes]).numpy()

mass = np.abs(alle).max(axis=1) / 127
zeilen = np.round(alle / mass[:, None]).astype(np.int8)
ziel = HIER.parent / "welt_vektor.bin"
ziel.write_bytes(struct.pack("<III", len(alle), alle.shape[1], len(essen)) + mass.astype("<f4").tobytes() + zeilen.tobytes())
print(ziel, ziel.stat().st_size // 1024, "KB,", len(essen), "Essen,", len(anderes), "Nicht-Essen")
