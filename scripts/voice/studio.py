"""Estudio de voz: comprueba y acaba cada frase narrada (la dice motor.py).

Modelos abiertos (no se incluyen en el repositorio; ver docs/AUDIO.md):
  - Chatterbox Multilingual, español de España (Resemble AI, MIT).
  - Whisper small, solo para comprobar que cada frase se entiende.
"""
import functools
import os
import re
import subprocess
import tempfile
import unicodedata
from math import gcd

import numpy as np
import sherpa_onnx as so
import soundfile as sf
from num2words import num2words
from scipy.signal import resample_poly

MODELS = os.environ.get('VOICE_MODELS', os.path.join(os.path.dirname(__file__), 'models'))
WH = os.path.join(MODELS, 'sherpa-onnx-whisper-small')

# Expresividad de base, ritmo y espacio acústico de cada papel. La voz en sí (lector, garganta,
# tono y viveza) está en la muestra de referencia: ver referencias.py.
CAST = {
    'narrador': dict(ex=0.05, speed=0.95, fx='narrador'),
    'hargreaves': dict(ex=-0.05, speed=1.0, fx='sala'),
    'dobbs': dict(ex=0.15, speed=1.06, fx='sala'),
    'wren': dict(ex=-0.05, speed=0.96, fx='carta'),
    'voz_telefono': dict(ex=-0.1, speed=0.88, fx='telefono'),
    'crowe': dict(ex=0, speed=0.95, fx='sala'),
    'bell': dict(ex=0.1, speed=0.95, fx='sala'),
    'finch': dict(ex=0.05, speed=0.97, fx='sala'),
    'marlowe': dict(ex=0.15, speed=1.0, fx='sala'),
    'lady_margaret': dict(ex=0, speed=0.93, fx='sala'),
    'tibbs': dict(ex=0.15, speed=1.0, fx='sala'),
    'quill': dict(ex=-0.05, speed=0.95, fx='sala'),
    'oake': dict(ex=0, speed=0.95, fx='sala'),
    'pym': dict(ex=0.05, speed=0.95, fx='sala'),
    'pike': dict(ex=0.15, speed=1.06, fx='sala'),
    'noakes': dict(ex=-0.1, speed=0.96, fx='sala'),
}
# Emoción: expresividad, adherencia a la voz (menos = más pausado), ritmo y aire (0 = normal, 1 = susurro puro).
EMOTION = {
    'neutra': (0.5, 0.4, 1.0, 0), 'calma': (0.4, 0.4, 0.98, 0), 'misterio': (0.55, 0.35, 0.97, 0), 'tension': (0.7, 0.4, 1.02, 0),
    'susurro': (0.4, 0.4, 0.95, 0.5), 'miedo': (0.85, 0.35, 1.03, 0.08), 'urgente': (0.8, 0.4, 1.08, 0), 'cansado': (0.4, 0.35, 0.94, 0),
    'frio': (0.3, 0.5, 0.97, 0), 'triste': (0.6, 0.35, 0.94, 0.06), 'ironia': (0.75, 0.35, 1.0, 0),
}
FX = {
    # Grave y cercana: cuerpo en los graves, menos brillo y una sala oscura muy tenue.
    'narrador': 'highpass=f=45,bass=g=4.5:f=130:w=0.7,equalizer=f=350:t=q:w=1.1:g=-1.5,equalizer=f=3200:t=q:w=1:g=1,'
                'acompressor=threshold=-22dB:ratio=3:attack=12:release=180:makeup=2,aecho=0.9:0.95:31|67|113|181:0.10|0.075|0.05|0.035',
    'sala': 'highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=140,aecho=0.9:0.95:23|47|83:0.10|0.07|0.045',
    'carta': 'highpass=f=60,bass=g=2:f=140,treble=g=-3:f=6500,aecho=0.9:0.9:41|97|173|269:0.14|0.10|0.07|0.05',
    'telefono': 'highpass=f=330,highpass=f=330,lowpass=f=3000,lowpass=f=3400,acompressor=threshold=-24dB:ratio=6:makeup=3,'
                'aecho=0.85:0.85:70|150|260:0.16|0.09|0.05',
}


@functools.lru_cache(None)
def asr():
    return so.OfflineRecognizer.from_whisper(encoder=WH + '/small-encoder.int8.onnx', decoder=WH + '/small-decoder.int8.onnx',
                                             tokens=WH + '/small-tokens.txt', language='es', num_threads=1)


# Nombres ingleses escritos como los diría un narrador español que sabe inglés. Solo para la voz.
SAY = {
    'Wren': 'Ren', 'Josiah': 'Yosaia', 'Marlowe': 'Márlou', 'Hargreaves': 'Járgrivs', 'Ashcombe': 'Áshcom', 'Holloway': 'Jólouei', 'Hollow': 'Jólou',
    'Pembroke': 'Pémbruk', 'Shaw': 'Shoo', 'Reed': 'Rid', 'Crowe': 'Crou', 'Quill': 'Cuil', 'Oake': 'Ouk', 'Noakes': 'Nouks', 'Pike': 'Paik',
    'Tibbs': 'Tibs', 'Hatton Row': 'Játon Rou', 'Larkfield': 'Lárkfild', 'Hampstead': 'Jámpsted', 'Hollis & Sons': 'Jolis and Sons', 'Gale': 'Gueil',
    'Eleanor': 'Élenor', 'Beatrice': 'Bíatris', 'Edmund Vale': 'Édmund Veil', 'Edmund': 'Édmund', 'Arthur': 'Árzur', 'Professor': 'Profésor', 'Gideon': 'Guídeon', 'Jonah': 'Yona',
    'Charing Cross': 'Chárin Cros', 'Bloomsbury': 'Blúmsberi', 'Holborn': 'Jólborn', 'St James’s': 'Saint Yéims', 'Mr.': 'Míster', 'Mrs.': 'Míses',
    'Lady': 'Leidi', 'Lily': 'Lili', 'Henrietta': 'Jenrieta', 'Thorne': 'Zorn', 'Lantern': 'Lántern',
}
SAY_RE = re.compile(r'(?<!\w)(' + '|'.join(sorted(map(re.escape, SAY), key=len, reverse=True)) + r')(?!\w)')


def spoken(text):
    """Lo que se le da a leer al motor: números en palabras y nombres como suenan."""
    text = re.sub(r'(\d{1,2}):(\d{2})', lambda m: f'{int(m[1])} y {int(m[2])}' if int(m[2]) else m[1], text)
    text = re.sub(r'\d+', lambda m: num2words(int(m[0]), lang='es'), text)
    text = SAY_RE.sub(lambda m: SAY[m[0]], text).replace('…', '...').strip()
    text = text[0].upper() + text[1:]
    return text if text[-1] in '.!?' else text.rstrip(',;:') + '.'


def trim(x, sr):
    n = int(0.01 * sr)
    if len(x) < n * 4:
        return x
    e = np.sqrt(np.convolve(x**2, np.ones(n) / n, 'same'))
    on = np.where(e > max(0.004, e.max() * 0.012))[0]
    return x[max(0, on[0] - int(0.03 * sr)):on[-1] + int(0.09 * sr)] if len(on) else x


def hear(x, sr):
    x = np.pad(x, (int(0.2 * sr), max(int(0.3 * sr), int(3 * sr) - len(x))))  # con clips muy cortos, Whisper corta la frase
    g = gcd(sr, 16000)
    s = asr().create_stream()
    s.accept_waveform(16000, resample_poly(x, 16000 // g, sr // g).astype(np.float32))
    asr().decode_stream(s)
    return s.result.text


def plain(t):
    # Whisper escribe los números en cifras: se comparan siempre en palabras.
    t = re.sub(r'(\d{1,2}):(\d{2})', lambda m: f'{int(m[1])} y {int(m[2])}', t)
    t = re.sub(r'\d+', lambda m: num2words(int(m[0]), lang='es'), t)
    t = unicodedata.normalize('NFD', t.lower().replace('ñ', '1'))
    t = re.sub(r'[^a-z01]', '', ''.join(c for c in t if unicodedata.category(c) != 'Mn'))
    # Por cómo suena, no por la ortografía: «avisa» y «abisa» son lo mismo; «casa» y «caza», no.
    for a, b in ((r'ch', '2'), (r'h', ''), (r'v', 'b'), (r'll', 'y'), (r'c(?=[ei])', 'z'), (r'qu(?=[ei])|c', 'k'), (r'g(?=[ei])', 'j'), (r'gu(?=[ei])', 'g'), (r'x', 'ks'), (r'w', 'u')):
        t = re.sub(a, b, t)
    return t


def distance(a, b):
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[-1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1] / max(1, len(a))


def whisper(x, sr, amount):
    """Convierte la voz en susurro: sustituye la vibración de las cuerdas por aire."""
    import pyworld as pw
    d = x.astype(np.float64)
    f0, t = pw.harvest(d, sr, f0_floor=55, f0_ceil=400)
    env = pw.cheaptrick(d, f0, t, sr)
    ap = pw.d4c(d, f0, t, sr)
    air = pw.synthesize(np.zeros_like(f0), env, np.ones_like(ap), sr).astype(np.float32)[:len(x)]
    air = np.pad(air, (0, len(x) - len(air)))
    air *= np.sqrt(np.mean(x**2) / (np.mean(air**2) + 1e-9))
    return x * np.sqrt(1 - amount) * 0.6 + air * np.sqrt(amount)


def master(x, sr, role, emotion, out):
    c = CAST[role]
    air = EMOTION[emotion][3]
    speed = c['speed'] * EMOTION[emotion][2]
    if role == 'voz_telefono':
        air = 0.5
    if air:
        x = whisper(x, sr, air)
    with tempfile.TemporaryDirectory() as d:
        a, b = d + '/a.wav', d + '/b.wav'
        sf.write(a, np.pad(x, (0, int(0.2 * sr))), sr)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', a, '-af', f"rubberband=tempo={speed:.3f}:formant=preserved,{FX[c['fx']]}", b], check=True)
        y, sr2 = sf.read(b, dtype='float32')
        if y.ndim > 1:
            y = y.mean(axis=1)
        # Nivel uniforme sobre la parte hablada, sin saturar.
        e = np.abs(y) > 0.05 * np.abs(y).max()
        y = y * ((0.11 if air else 0.125) / (np.sqrt(np.mean(y[e]**2)) + 1e-9))
        y = np.tanh(y * 1.05) if np.abs(y).max() > 0.95 else y
        n = int(0.06 * sr2)
        y[-n:] *= np.linspace(1, 0, n)
        sf.write(b, y, sr2)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', b, '-ac', '1', '-ar', '32000', '-codec:a', 'libmp3lame', '-b:a', '40k', '-compression_level', '0', out], check=True)


def judge(x, sr, text):
    """Cuánto se aparta lo que se entiende de lo escrito, más un castigo por silencios y ritmos imposibles."""
    said = plain(hear(x, sr))
    err = min(distance(plain(text), said), distance(plain(spoken(text)), said))
    n, letters = int(0.02 * sr), len(plain(text))
    e = np.sqrt(np.mean(x[:len(x) // n * n].reshape(-1, n) ** 2, axis=1))
    quiet = e < max(0.003, e.max() * 0.02)
    gap = run = 0
    for q in quiet:
        run = run + 1 if q else 0
        gap = max(gap, run)
    rate = letters / (len(x) / sr)
    return err + (0.1 if gap * 0.02 > 1.3 else 0) + (0.1 if letters > 25 and not 6 < rate < 21 else 0)
