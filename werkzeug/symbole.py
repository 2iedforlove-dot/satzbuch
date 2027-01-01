"""Baut das Android-Symbol (ohne runde Ecken, Balken in der sicheren Mitte) und das Store-Symbol.
python werkzeug/symbole.py <store-ordner>"""
import sys, pathlib
from PIL import Image, ImageDraw

APP = pathlib.Path(__file__).resolve().parent.parent
STORE = pathlib.Path(sys.argv[1]); STORE.mkdir(parents=True, exist_ok=True)
M = 2048  # vierfach gezeichnet, dann verkleinert: glatte Kanten

def bild(groesse_der_balken):
    # Verlauf wie in icon.svg: warm oben, fast schwarz unten
    oben, unten = (58, 32, 20), (10, 9, 8)
    spalte = Image.new('RGB', (1, M))
    for y in range(M):
        t = min(1, y / (M * .9))
        spalte.putpixel((0, y), tuple(round(a + (b - a) * t) for a, b in zip(oben, unten)))
    img = spalte.resize((M, M)).convert('RGBA')
    for x, y, h, deck in ((112, 276, 128, 102), (216, 200, 204, 179), (320, 108, 296, 255)):
        schicht = Image.new('RGBA', (M, M), (0, 0, 0, 0))
        f = lambda v: (256 + (v - 256) * groesse_der_balken) * M / 512
        ImageDraw.Draw(schicht).rounded_rectangle([f(x), f(y), f(x + 80), f(y + h)], radius=24 * groesse_der_balken * M / 512, fill=(255, 106, 43, deck))
        img = Image.alpha_composite(img, schicht)
    return img.convert('RGB').resize((512, 512), Image.LANCZOS)

bild(.88).save(APP / 'icon-maskable-512.png')
bild(1.0).save(STORE / 'icon-512.png')
print('gut')
