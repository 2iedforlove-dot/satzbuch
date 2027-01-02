"""Baut vendor/bild/siglip2_bild_8bit.onnx aus dem Original google/siglip2-base-patch16-224.
python ki/training/baue_bildmodell.py <Ordner mit model.safetensors>

Nur die großen Gewichte werden auf 8 Bit gerundet (je Zeile ein eigener Maßstab), gerechnet wird weiter in Kommazahlen.
Die fertige int8-Fassung aus dem Netz rechnete auch innen ganzzahlig und lag bei Fotos weit neben dem Original."""
import sys
from pathlib import Path

import torch
from safetensors import safe_open
from torch.nn.utils import parametrize
from transformers import SiglipVisionConfig, SiglipVisionModel

ZIEL = Path(__file__).resolve().parents[2] / "vendor" / "bild" / "siglip2_bild_8bit.onnx"
modell = SiglipVisionModel(SiglipVisionConfig()).eval()
with safe_open(Path(sys.argv[1]) / "model.safetensors", framework="pt") as f:
    gewichte = {k[len("vision_model."):]: f.get_tensor(k) for k in f.keys() if k.startswith("vision_model.")}
try:
    modell.load_state_dict(gewichte)
except RuntimeError:
    modell.load_state_dict({"vision_model." + k: v for k, v in gewichte.items()})


class Acht(torch.nn.Module):
    def __init__(self, w):
        super().__init__()
        mass = w.abs().amax(dim=tuple(range(1, w.dim())), keepdim=True).clamp_min(1e-12) / 127
        self.register_buffer("q", torch.round(w / mass).to(torch.int8))
        self.register_buffer("mass", mass)

    def forward(self, _):
        return self.q.float() * self.mass


class Bild(torch.nn.Module):
    def __init__(self, m):
        super().__init__()
        self.m = m

    def forward(self, pixel_values):
        return self.m(pixel_values=pixel_values).pooler_output


probe = torch.rand(1, 3, 224, 224) * 2 - 1
with torch.no_grad():
    vorher = Bild(modell)(probe)[0]
    gross = [(m, n) for m in modell.modules() for n, p in m.named_parameters(recurse=False) if p.numel() > 200_000 and p.dim() > 1]
    for m, n in gross:
        parametrize.register_parametrization(m, n, Acht(getattr(m, n).detach()), unsafe=True)
    nachher = Bild(modell)(probe)[0]
print(len(gross), "Gewichte gerundet, Ähnlichkeit zum Original:", round(float(torch.nn.functional.cosine_similarity(vorher, nachher, 0)), 5))
# Der Export will am Ende das Paket onnx, nur für Zusatzfunktionen, die es hier nicht gibt
from torch.onnx._internal.torchscript_exporter import onnx_proto_utils
onnx_proto_utils._add_onnxscript_fn = lambda proto, _: proto
# ohne constant folding, sonst stünden die Gewichte wieder als Kommazahlen in der Datei
torch.onnx.export(Bild(modell).eval(), (probe,), str(ZIEL), input_names=["pixel_values"], output_names=["pooler_output"],
                  opset_version=17, do_constant_folding=False, dynamo=False)
print(ZIEL.name, round(ZIEL.stat().st_size / 1e6, 1), "MB")
