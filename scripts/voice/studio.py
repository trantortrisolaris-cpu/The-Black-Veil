"""Estudio de voz: genera, comprueba y procesa cada frase narrada.

Modelos abiertos (no se incluyen en el repositorio; ver docs/AUDIO.md):
  - Piper con voces entrenadas con hablantes de España: davefx (CC0) y sharvard (CC BY 3.0).
  - Whisper small, solo para comprobar que cada frase se entiende.
"""
import functools
import json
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

# Voz española de partida, tamaño de la garganta (formantes: <1 más grande), tono medio en Hz,
# viveza de la entonación, ritmo y espacio acústico de cada papel.
# (La voz «carlfm», también de España, no distingue bien «casa» de «caza»: no se usa.)
D, H, M = ('davefx-medium', None), ('sharvard-medium', 0), ('sharvard-medium', 1)
CAST = {
    'narrador': dict(v=H, formant=0.93, f0=92, range=1.15, speed=0.9, fx='narrador'),
    'hargreaves': dict(v=D, formant=0.97, f0=108, range=1.1, speed=1.0, fx='sala'),
    'dobbs': dict(v=H, formant=1.06, f0=136, range=1.35, speed=1.1, fx='sala'),
    'wren': dict(v=D, formant=1.03, f0=112, range=0.9, speed=0.9, fx='carta'),
    'voz_telefono': dict(v=H, formant=0.9, f0=98, range=0.7, speed=0.8, fx='telefono'),
    'crowe': dict(v=H, formant=1.02, f0=114, range=0.95, speed=0.9, fx='sala'),
    'bell': dict(v=D, formant=0.87, f0=90, range=1.2, speed=0.84, fx='sala'),
    'finch': dict(v=M, formant=1.02, f0=205, range=1.15, speed=0.96, fx='sala'),
    'marlowe': dict(v=D, formant=1.07, f0=130, range=1.4, speed=1.0, fx='sala'),
    'lady_margaret': dict(v=M, formant=0.94, f0=172, range=1.0, speed=0.88, fx='sala'),
    'tibbs': dict(v=D, formant=0.9, f0=96, range=1.3, speed=0.95, fx='sala'),
    'quill': dict(v=M, formant=0.97, f0=186, range=0.9, speed=1.04, fx='sala'),
    'oake': dict(v=H, formant=1.1, f0=142, range=1.0, speed=0.98, fx='sala'),
    'pym': dict(v=D, formant=1.15, f0=152, range=1.25, speed=0.86, fx='sala'),
    'pike': dict(v=H, formant=0.98, f0=124, range=1.35, speed=1.12, fx='sala'),
    'noakes': dict(v=H, formant=1.03, f0=112, range=0.75, speed=0.96, fx='sala'),
}
# Emoción: ritmo, tono, viveza, aire en la voz (0 = normal, 1 = susurro puro).
EMOTION = {
    'neutra': (1.0, 1.0, 1.0, 0), 'calma': (0.97, 0.99, 0.95, 0), 'misterio': (0.93, 0.97, 1.05, 0), 'tension': (1.03, 1.03, 1.15, 0),
    'susurro': (0.92, 0.96, 0.8, 0.55), 'miedo': (1.08, 1.1, 1.25, 0.15), 'urgente': (1.12, 1.08, 1.3, 0), 'cansado': (0.88, 0.95, 0.8, 0),
    'frio': (0.94, 0.96, 0.75, 0), 'triste': (0.87, 0.95, 0.85, 0.12), 'ironia': (0.95, 1.03, 1.3, 0),
}
FX = {
    # Grave y cercana: cuerpo en los graves, menos brillo y una sala oscura muy tenue.
    'narrador': 'highpass=f=45,bass=g=4.5:f=130:w=0.7,equalizer=f=350:t=q:w=1.1:g=-1.5,equalizer=f=3200:t=q:w=1:g=1,treble=g=-2:f=8000,'
                'acompressor=threshold=-22dB:ratio=3:attack=12:release=180:makeup=2,aecho=0.9:0.95:31|67|113|181:0.10|0.075|0.05|0.035',
    'sala': 'highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=140,aecho=0.9:0.95:23|47|83:0.10|0.07|0.045',
    'carta': 'highpass=f=60,bass=g=2:f=140,treble=g=-3:f=6500,aecho=0.9:0.9:41|97|173|269:0.14|0.10|0.07|0.05',
    'telefono': 'highpass=f=330,highpass=f=330,lowpass=f=3000,lowpass=f=3400,acompressor=threshold=-24dB:ratio=6:makeup=3,'
                'aecho=0.85:0.85:70|150|260:0.16|0.09|0.05',
}


@functools.lru_cache(None)
def tts(name):
    import onnxruntime as ort
    from piper import PiperVoice
    from piper.config import PiperConfig
    f = os.path.join(MODELS, f'vits-piper-es_ES-{name}', f'es_ES-{name}.onnx')
    o = ort.SessionOptions()
    o.intra_op_num_threads = 1
    with open(f + '.json') as c:
        return PiperVoice(session=ort.InferenceSession(f, o, providers=['CPUExecutionProvider']), config=PiperConfig.from_dict(json.load(c)))


@functools.lru_cache(None)
def asr():
    return so.OfflineRecognizer.from_whisper(encoder=WH + '/small-encoder.int8.onnx', decoder=WH + '/small-decoder.int8.onnx',
                                             tokens=WH + '/small-tokens.txt', language='es', num_threads=1)


def speak(text, voice, speed, life=1.0):
    """Lee el texto con una voz española; entre frases, la pausa que pide su puntuación."""
    from piper import SynthesisConfig
    name, spk = voice
    text = re.sub(r'\d+', lambda m: num2words(int(m[0]), lang='es'), text)
    cfg = SynthesisConfig(speaker_id=spk, length_scale=1 / speed, noise_scale=0.667 * life, noise_w_scale=0.8)
    out, sr = [], 22050
    for part in re.split(r'(?<=[.!?…])\s+', text):
        chunks = list(tts(name).synthesize(part, cfg))
        if not chunks:
            continue
        sr = chunks[0].sample_rate
        if out:
            out.append(np.zeros(int(sr * pause / speed), dtype=np.float32))
        out.append(trim(np.concatenate([c.audio_float_array for c in chunks]).astype(np.float32), sr))
        pause = 0.5 if part.endswith('…') else 0.3
    return np.concatenate(out), sr


def shape(x, sr, role, emotion):
    """Convierte la voz de partida en la del personaje: garganta, tono y viveza, sin tocar el acento."""
    import parselmouth
    from parselmouth.praat import call
    c, (_, tone, life, _) = CAST[role], EMOTION[emotion]
    lo, hi = (110, 420) if c['v'][1] == 1 else (60, 300)
    s = parselmouth.Sound(x.astype(np.float64), sr)
    y = call(s, 'Change gender', lo, hi, c['formant'], c['f0'] * tone, c['range'] * life, 1.0)
    return y.values[0].astype(np.float32), int(y.sampling_frequency)


def trim(x, sr):
    n = int(0.01 * sr)
    if len(x) < n * 4:
        return x
    e = np.sqrt(np.convolve(x**2, np.ones(n) / n, 'same'))
    on = np.where(e > max(0.004, e.max() * 0.012))[0]
    return x[max(0, on[0] - int(0.03 * sr)):on[-1] + int(0.09 * sr)] if len(on) else x


def hear(x, sr):
    g = gcd(sr, 16000)
    s = asr().create_stream()
    s.accept_waveform(16000, resample_poly(x, 16000 // g, sr // g).astype(np.float32))
    asr().decode_stream(s)
    return s.result.text


def plain(t):
    # Whisper escribe los números en cifras: se comparan siempre en palabras.
    t = re.sub(r'(\d{1,2}):(\d{2})', lambda m: f'{int(m[1])} y {int(m[2])}', t)
    t = re.sub(r'\d+', lambda m: num2words(int(m[0]), lang='es'), t)
    t = unicodedata.normalize('NFD', t.lower())
    return re.sub(r'[^a-z0-9ñ]', '', ''.join(c for c in t if unicodedata.category(c) != 'Mn'))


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
    if role == 'voz_telefono':
        air = 0.5
    if air:
        x = whisper(x, sr, air)
    with tempfile.TemporaryDirectory() as d:
        a, b = d + '/a.wav', d + '/b.wav'
        sf.write(a, np.pad(x, (0, int(0.2 * sr))), sr)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', a, '-af', FX[c['fx']], b], check=True)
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


def record(text, role, emotion, out, tries=4, good=0.06):
    """Varias tomas; se queda la que mejor se entiende (y, a igualdad, la más viva)."""
    c = CAST[role]
    speed = c['speed'] * EMOTION[emotion][0]
    best = None
    for i in range(tries):
        x, sr = shape(*speak(text, c['v'], speed * (1 + 0.015 * (i % 3 - 1)), 1.0 if i < 2 else 0.8), role, emotion)
        err = distance(plain(text), plain(hear(x, sr)))
        # Dos tomas igual de mal oídas: es un nombre propio que Whisper no conoce, no la voz.
        same = best is not None and abs(err - best[0]) < 0.005 and err < 0.15
        if best is None or err < best[0]:
            best = (err, x, sr)
        if err <= good or same:
            break
    master(best[1], best[2], role, emotion, out)
    return best[0]
