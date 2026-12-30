"""Mischt die Töne der App aus echten Aufnahmen (alle CC0) und legt sie als kleine MP3 in ton/ ab.
Quellen: BigSoundBank (Joseph Sardin) und Kenney Impact Sounds, beide CC0 1.0. Nichts davon ist künstlich erzeugt.
Aufruf im Ordner gym-tracker: python werkzeug/toene_bauen.py"""
import os
import subprocess
import numpy as np

HIER = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KI = os.path.dirname(HIER)
B = os.path.join(KI, 'werkzeuge', 'sounds', 'cc0')
K = os.path.join(KI, 'kanal', 'bibliothek', 'sounds', 'kenney-treffer')
SR = 44100


def lade(pfad, ab=0.0, laenge=None, filt=None):
    cmd = ['ffmpeg', '-v', 'error', '-ss', str(ab)] + (['-t', str(laenge)] if laenge else []) + ['-i', pfad]
    if filt:
        cmd += ['-af', filt]
    roh = subprocess.run(cmd + ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(roh, dtype=np.float32).copy()
    assert len(a), pfad
    return a / max(abs(a).max(), 1e-6)


b = lambda n, **k: lade(os.path.join(B, n + '.wav'), **k)
k = lambda n, **o: lade(os.path.join(K, n + '.wav'), **o)


def mische(name, spuren, dauer, aus=0.08, spitze=0.84):
    """spuren: (Aufnahme, Zeit in s, Lautstärke)"""
    m = np.zeros(int(dauer * SR), dtype=np.float32)
    for a, t, g in spuren:
        i = int(t * SR)
        n = min(len(a), len(m) - i)
        m[i:i + n] += a[:n] * g
    f = int(aus * SR)
    m[-f:] *= np.linspace(1, 0, f) ** 2
    m[:64] *= np.linspace(0, 1, 64)
    m = np.tanh(m * 1.15)
    m *= spitze / abs(m).max()
    ziel = os.path.join(HIER, 'ton', name + '.mp3')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '80k', ziel],
                   input=m.astype(np.float32).tobytes(), check=True)
    rms = 20 * np.log10(np.sqrt((m ** 2).mean()))
    print(f'{name:9} {dauer:4.2f}s  {os.path.getsize(ziel) / 1024:5.1f} KB  RMS {rms:5.1f} dB')


os.makedirs(os.path.join(HIER, 'ton'), exist_ok=True)
hantel = b('sport/hantel-abstellen', ab=0.08)
glocke = b('reaktion/boxglocke')
dreifach = b('reaktion/boxglocke-dreifach')
wumms = k('impactPunch_heavy_002')
tief = k('impactSoft_heavy_001')

# Satz gespeichert: Hantel wird abgelegt, dazu ein tiefer Schlag
mische('satz', [(hantel, 0, 1), (tief, 0, .55), (k('impactPlate_heavy_000'), .012, .3)], .64)
# Training startet: Luftzug, Schlag, Ringglocke (die Glut deckt das Bild nach rund 1,1 s)
mische('start', [(b('uebergang/whoosh-metallrohr'), .28, .7), (wumms, .92, 1), (tief, .92, .8), (glocke, .95, .8)], 2.0, aus=.5)
# Übung fertig: Luftzug und Scheiben, die auf die Stange klacken
mische('weiter', [(b('uebergang/whoosh-seil-lang'), .1, .75), (k('impactPlate_heavy_002'), .74, .9), (tief, .74, .7), (hantel, .9, .5)], 1.55, aus=.25)
# Pause vorbei: dreimal Ringglocke
mische('pause', [(dreifach, 0, 1)], 2.3, aus=1.1)
# 3-2-1: ein Schlag der Trommelstöcke
mische('zahl', [(b('akzente/trommelstoecke-einzaehlen', ab=.5, laenge=.4), 0, 1)], .3)
# Rekord: Einschlag, Metall, Jubel
mische('rekord', [(wumms, 0, 1), (tief, 0, .9), (k('impactMetal_heavy_001'), .02, .5), (b('reaktion/jubel-yeah'), .12, .72)], 3.3, aus=1.3)
# Nächste Stufe: Glockenspiel über dem Einschlag, dazu Applaus
mische('stufe', [(wumms, 0, .9), (tief, 0, .8), (b('akzente/idee-glockenspiel'), .1, .6), (b('reaktion/applaus-klein'), .3, .4)], 3.0, aus=1.2)
# Training beendet: Gong und Applaus
mische('ende', [(b('uebergang/whoosh-metallrohr'), .28, .55), (b('akzente/gong'), .8, 1), (b('reaktion/applaus-gross'), 1.3, .38)], 4.8, aus=2.2)
# Bedienung: leise, kurze Handgriffe
mische('tipp', [(b('shorts/schalter-klicks', ab=.28, laenge=.12), 0, 1)], .11, aus=.05)
mische('rad', [(k('impactPlate_light_001', filt='highpass=f=500'), 0, 1)], .13, aus=.09)
mische('auf', [(b('uebergang/whoosh-seil-weich', ab=.12, filt='highpass=f=300'), 0, 1)], .5, aus=.2)
mische('zu', [(b('uebergang/whoosh-bambus', ab=.08, filt='highpass=f=300'), 0, 1)], .34, aus=.12)
mische('weg', [(k('impactWood_light_001'), 0, 1)], .24)
