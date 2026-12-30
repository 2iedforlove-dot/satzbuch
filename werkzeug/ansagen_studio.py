"""Macht aus Adams eigenen Aufnahmen die Trainer-Ansagen der App (ton/ansage-*.mp3).
Aufruf: python werkzeug/ansagen_studio.py <Ordner mit den Aufnahmen> [name ...]   (braucht numpy, scipy, ffmpeg mit rubberband)
Aufnahmen: KI/satzbuch-aufnahmen (nicht im Repo, das ist öffentlich). Datei → (Ansage, Schnitt in Sekunden) steht in PLAN.
Kette: Übersteuerung reparieren, schneiden, Pausen kürzen, Klang, Verdichten, tiefe und breite Zweitstimme, Sättigung, kurzer Raum, Begrenzer."""
import os
import subprocess
import sys
import numpy as np
from scipy.ndimage import minimum_filter1d, uniform_filter1d
from scipy.signal import butter, fftconvolve, lfilter, sosfiltfilt

ZIEL = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'ton')
R = 48000
SPITZE, PAUSE, VOR = -1.2, .30, .08        # dBFS, längste Pause zwischen zwei Sätzen, Vorlauf für leise Anlaute
MIX = dict(laut=-7.0, tief=-13, chor=-18, druck=.3, raum=-20, biss=5, luft=7, komp=.65, weich=1)   # von fünf Mischungen die lauteste, die so verständlich blieb wie die Rohaufnahme
PLAN = {                                   # Ansage: (Datei, [(von, bis) der Sprachstücke])
    '3': ('3_2_1.m4a', [(.96, 1.64)]), '2': ('3_2_1.m4a', [(2.12, 2.90)]), '1': ('3_2_1.m4a', [(3.48, 4.28)]),
    'los1': ('steh_auf_du_fauler_sack.m4a', [(.86, 2.54), (2.96, 5.28)]),
    'los2': ('hantel_hebt_sich_nicht_von_selber.m4a', [(.76, 1.58), (2.14, 3.90)]),
    'los3': ('naechster_satz.m4a', [(.68, 4.12)]),
    'los4': ('fettsack.m4a', [(.82, 2.50), (2.88, 4.50)]),
    'los5': ('loewe.m4a', [(.88, 3.44)]),
    'los6': ('pause_vorbei.m4a', [(.80, 1.94), (2.46, 5.12)]),
    'start': ('trainingsstart.m4a', [(.98, 1.68), (2.04, 4.70)]),
    'rekord': ('neuer_rekord.m4a', [(.88, 2.90), (3.26, 5.60)]),
    'stufe': ('stufe_geschafft.m4a', [(1.00, 2.40), (2.76, 4.88)]),
    'ende': ('ende.m4a', [(1.10, 2.00), (2.58, 5.40), (6.80, 7.82)]),
}
lin = lambda d: 10 ** (d / 20)


def ff(x, af):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', '-', '-af', af, '-ar', str(R), '-ac', '1', '-f', 'f32le', '-'],
                                        input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout, np.float32).astype(float)


def lade(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(R), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).astype(float)


def entzerren(x, grenze=.93):
    """Übersteuerte Kuppen (das Handy hat bei 1.0 abgeschnitten) rund ergänzen: kubisch aus den Flanken links und rechts."""
    y, i, m = x.copy(), 0, abs(x) > grenze
    kanten = np.flatnonzero(np.diff(np.concatenate([[0], m.astype(int), [0]])))
    for a, b in zip(kanten[::2], kanten[1::2]):
        n = b - a
        if n < 3 or n > 200 or a < 3 or b > len(x) - 4: continue
        s0, s1 = (x[a - 1] - x[a - 3]) / 2, (x[b + 2] - x[b]) / 2
        t = np.arange(1, n + 1) / (n + 1); L = n + 1; v = np.sign(x[a:b].mean())
        h = (2*t**3 - 3*t**2 + 1) * x[a-1] + (t**3 - 2*t**2 + t) * L * s0 + (-2*t**3 + 3*t**2) * x[b] + (t**3 - t**2) * L * s1
        y[a:b] = v * np.clip(np.maximum(v * h, v * x[a:b]), 0, 2.2)
        i += n
    return y, i


def eq(x, art, f, g, q=.9):
    A = lin(g / 2); w = 2 * np.pi * f / R; c, s = np.cos(w), np.sin(w); a = s / 2 / q
    if art == 'glocke': b, d = [1 + a*A, -2*c, 1 - a*A], [1 + a/A, -2*c, 1 - a/A]
    else:
        t = 1 if art == 'tief' else -1; r = 2 * np.sqrt(A) * a
        b = [A*((A+1) - t*(A-1)*c + r), t*2*A*((A-1) - t*(A+1)*c), A*((A+1) - t*(A-1)*c - r)]
        d = [(A+1) + t*(A-1)*c + r, -t*2*((A-1) + t*(A+1)*c), (A+1) + t*(A-1)*c - r]
    return lfilter(np.array(b) / d[0], np.array(d) / d[0], x)


filt = lambda x, art, f, o=2: sosfiltfilt(butter(o, f, art, fs=R, output='sos'), x)


def huelle(x, an, ab):
    e = np.sqrt(uniform_filter1d(x * x, 96) + 1e-12)[::48]; a1, a2 = np.exp(-1 / an), np.exp(-1 / ab); y = np.empty_like(e); z = 1e-6
    for i, q in enumerate(e):
        c = a1 if q > z else a2; z = c * z + (1 - c) * q; y[i] = z
    return np.interp(np.arange(len(x)), np.arange(len(y)) * 48, 20 * np.log10(y + 1e-9))


def lufs(y):
    y = np.concatenate([y, y, y]) if len(y) < R else y
    q = subprocess.run(['ffmpeg', '-hide_banner', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', '-', '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                       input=y.astype(np.float32).tobytes(), capture_output=True).stderr.decode(errors='ignore').split('Summary')[-1]
    return float(q.split('I:')[1].split()[0])


def begrenzen(y, c=lin(SPITZE)):
    n = 96; g = minimum_filter1d(np.minimum(1, c / (abs(y) + 1e-9)), 2 * n + 1)
    return y * uniform_filter1d(g, n)


def fertig(y):
    """Erst weich anschneiden (macht laut, ohne zu pumpen), dann begrenzen."""
    return begrenzen(lin(SPITZE) * np.tanh(y / lin(SPITZE)) if MIX['weich'] else y)


def raum(n=int(.32 * R)):
    """Kurze, dichte Halle: macht groß, ohne die Wörter zu verwischen."""
    z = np.random.default_rng(3).normal(size=n) * np.exp(-np.arange(n) / R / .055)
    z[:int(.012 * R)] = 0
    z = filt(z, 'bandpass', [250, 5500]); return z / np.sqrt((z ** 2).sum())


def bauen(x, stuecke, vor=VOR):
    teile = []
    for k, (a, b) in enumerate(stuecke):
        t = x[int((a - vor) * R):int((b + .10) * R)].copy()
        t[:480] *= np.linspace(0, 1, 480); t[-3840:] *= np.linspace(1, 0, 3840) ** 2
        teile += ([np.zeros(int((PAUSE - .10 - vor) * R))] if k else []) + [t]
    x = np.concatenate(teile + [np.zeros(int(.22 * R))])
    # Klang: Rumpeln weg, Brust rein, Mulm raus, Biss und Luft drauf
    x = filt(x, 'highpass', 80); x /= np.sqrt(np.mean(x[abs(x) > .02] ** 2)) / lin(-18)
    x = eq(x, 'tief', 170, 3.5, .7); x = eq(x, 'glocke', 420, -3, .9); x = eq(x, 'glocke', 3000, MIX['biss'], .8); x = eq(x, 'hoch', 6500, MIX['luft'], .7)
    h = filt(x, 'highpass', 5200); x = x + h * (lin(-np.clip((huelle(h, 1, 45) + 30) * .6, 0, 8)) - 1)   # Zischlaute zähmen
    h = huelle(x, 3, 90); x = x * lin(-np.clip((-56 - h) * .8, 0, 18))                                      # Stille wirklich still
    x = x * lin(-np.clip((huelle(x, 3, 110) + 26) * MIX['komp'], 0, 14)); x /= np.sqrt(np.mean(x[abs(x) > .02] ** 2)) / lin(-14)
    n = len(x); pad = lambda y: np.pad(y, (0, max(0, n - len(y))))[:n]
    tief = filt(pad(ff(x, 'rubberband=pitch=0.72:formant=shifted:transients=crisp')), 'lowpass', 900)      # tiefere Zweitstimme
    chor = pad(np.concatenate([np.zeros(int(.013 * R)), ff(x, 'rubberband=pitch=0.985:formant=preserved')]))   # Dopplung
    voll = x + lin(MIX['tief']) * tief + lin(MIX['chor']) * chor
    druck = np.tanh(voll * 4.5) / 2.2                                                                      # Sättigung parallel
    voll = (1 - MIX['druck'] * .67) * voll + MIX['druck'] * filt(druck, 'bandpass', [120, 7500])
    voll = voll + lin(MIX['raum']) * fftconvolve(voll, raum())[:n]
    voll = filt(voll, 'highpass', 75)
    for _ in range(5): voll = voll * lin(np.clip(MIX['laut'] - lufs(fertig(voll)), -12, 12))
    y = fertig(voll); y[-2400:] *= np.linspace(1, 0, 2400)
    return y


if __name__ == '__main__':
    for name in sys.argv[2:] or PLAN:
        datei, stuecke = PLAN[name]
        x, n = entzerren(lade(os.path.join(sys.argv[1], datei)))
        y = bauen(x, stuecke, .035 if name in '321' else VOR)   # Zahlen müssen im Takt sitzen
        aus = os.path.join(ZIEL, f'ansage-{name}.mp3')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', '-', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '112k', aus], input=y.astype(np.float32).tobytes(), check=True)
        z = lade(aus)
        print(f'{name:7} {len(y) / R:4.2f}s  {lufs(z):5.1f} LUFS  Spitze {20 * np.log10(abs(z).max()):4.1f} dB  repariert {n} Proben', flush=True)
