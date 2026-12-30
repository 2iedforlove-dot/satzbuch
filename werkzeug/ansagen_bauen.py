"""Spricht die Trainer-Ansagen der App und legt sie als kleine MP3 in ton/ ab (ansage-*.mp3).
Stimme: Thorsten-Voice, Stil „angry“ (Piper-Modell de_DE-thorsten_emotional-medium, Aufnahmen CC0 1.0).
Aufruf: python werkzeug/ansagen_bauen.py <Pfad zu emo.onnx> <Ordner für Whisper> [name ...]   (braucht piper-tts, faster-whisper, numpy, ffmpeg)
Modell: https://huggingface.co/rhasspy/piper-voices/tree/main/de/de_DE/thorsten_emotional/medium
Neue Ansage: hier eintragen, bauen, dann in effekte.js bei ANSAGEN und in sw.js bei FILES ergänzen.
Schreibweise nach Gehör: „feit“ statt „fight“, sonst liest die Stimme es deutsch."""
import difflib
import os
import re
import subprocess
import sys
import numpy as np
from piper import PiperVoice, SynthesisConfig

ZIEL = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'ton')
TEXTE = {
    '3': 'Noch drei!', '2': 'Zwei!', '1': 'Eins!',
    'los1': 'Und es geht los, du fauler Sack! Steh auf, und feit wie ein Löwe!',
    'los2': 'Steh auf! Die Hantel hebt sich nicht von alleine!',
    'los3': 'Genug ausgeruht! Nächster Satz, gib Gas!',
    'los4': 'Auf mit dir, du Faulpelz! Jetzt wird gekämpft!',
    'los5': 'Aufstehen, Löwe! Zeig, was du drauf hast!',
    'los6': 'Pause vorbei! Keine Ausreden, beweg dich!',
    'start': 'Auf geht es, du Löwe! Heute wird gekämpft!',
    'rekord': 'Neuer Rekord! Du bist ein Tier!',
    'stufe': 'Stufe geschafft! Weiter so, du Löwe!',
    'ende': 'Geschafft! Jetzt darfst du wieder faul sein!',
}
# Etwas tiefer, leicht verdichtet und heller. Mehr Verzerrung oder Tempo macht die Wörter unverständlich (am 30.12.2026 gemessen).
KETTE = ('asetrate={sr}*0.96,aresample=44100,silenceremove=start_periods=1:start_threshold=-60dB,highpass=f=80,equalizer=f=180:t=q:w=1:g=2,'
         'equalizer=f=3200:t=q:w=1.2:g=3,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=3,loudnorm=I=-14:TP=-1.5')
SR = 44100
norm = lambda t: ' '.join(re.sub(r'[^a-zäöüß0-9 ]', '', t.lower().replace('feit', 'fight')).split())


def aufnehmen(stimme, name):
    sr, zahl, teile = stimme.config.sample_rate, name in '321', []
    k = SynthesisConfig(speaker_id=1, length_scale=1.15 if zahl else 1.0, noise_scale=.6, noise_w_scale=.55)
    for satz in re.findall(r'[^!]+!', TEXTE[name]):
        teile += [c.audio_float_array for c in stimme.synthesize(satz.strip(), k)] + [np.zeros(int(sr * (.02 if zahl else .14)), np.float32)]
    roh = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-af', KETTE.format(sr=sr), '-ar', str(SR), '-f', 'f32le', '-'],
                         input=np.concatenate(teile).astype(np.float32).tobytes(), capture_output=True, check=True).stdout
    return np.frombuffer(roh, np.float32)


def verstanden(ohr, a, soll):
    b = np.concatenate([np.zeros(SR // 3, np.float32), a, np.zeros(SR // 2, np.float32)])
    r = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ar', '16000', '-f', 'f32le', '-'], input=b.tobytes(), capture_output=True).stdout
    t = ' '.join(x.text.strip() for x in ohr.transcribe(np.frombuffer(r, np.float32), language='de', beam_size=2)[0])
    return difflib.SequenceMatcher(None, norm(soll), norm(t)).ratio(), t


if __name__ == '__main__':
    stimme = PiperVoice.load(sys.argv[1])
    from faster_whisper import WhisperModel   # hört die Takes ab und wählt den deutlichsten
    ohr = WhisperModel('base', device='cpu', compute_type='int8', download_root=sys.argv[2])
    for name in sys.argv[3:] or TEXTE:
        best = max(((*verstanden(ohr, a, TEXTE[name]), a) for a in (aufnehmen(stimme, name) for _ in range(8))), key=lambda x: x[0])
        datei = os.path.join(ZIEL, f'ansage-{name}.mp3')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '64k', datei], input=best[2].tobytes(), check=True)
        print(f'{name:7} {len(best[2]) / SR:4.2f}s {best[0] * 100:3.0f} %  {best[1]}', flush=True)
