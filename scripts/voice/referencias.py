"""Muestra de referencia de cada papel, a partir de lecturas de LibriVox (dominio público).

Junta dos fragmentos del mismo lector y les cambia la garganta, el tono y la viveza con Praat: el
personaje no es la voz de nadie en particular. Solo se usan lectores que distinguen «casa» de «caza»
con el motor (se midió con pares como casa/caza; varios del corpus no lo hacen).

Uso:  VOICE_MODELS=/ruta/modelos python scripts/voice/referencias.py
"""
import io
import json
import os
import struct
import urllib.request
import zlib

import zipfile

import librosa
import numpy as np
import parselmouth
import pyloudnorm
import soundfile as sf
from parselmouth.praat import call

HERE = os.path.dirname(os.path.abspath(__file__))
MODELS = os.environ.get('VOICE_MODELS', os.path.join(HERE, 'models'))
ZIP = 'https://huggingface.co/datasets/Blakus/Spanish_spain_dataset_100h/resolve/main/spanish_spain_voice_dataset_100h.zip'


class Remote(io.RawIOBase):
    """Lee el zip por partes: son 11 GB y hacen falta unos pocos fragmentos."""

    def __init__(self, url):
        r = urllib.request.urlopen(urllib.request.Request(url, headers={'Range': 'bytes=0-0'}))
        self.url, self.pos, self.size = r.geturl(), 0, int(r.headers['Content-Range'].split('/')[1])

    def seekable(self):
        return True

    def readable(self):
        return True

    def tell(self):
        return self.pos

    def seek(self, o, w=0):
        self.pos = o if w == 0 else self.pos + o if w == 1 else self.size + o
        return self.pos

    def bytes(self, a, b):
        return urllib.request.urlopen(urllib.request.Request(self.url, headers={'Range': f'bytes={a}-{b}'})).read()

    def readinto(self, buf):
        end = min(self.size, self.pos + len(buf))
        if end <= self.pos:
            return 0
        d = self.bytes(self.pos, end - 1)
        buf[:len(d)] = d
        self.pos += len(d)
        return len(d)


def clean(x):
    i = librosa.effects.split(x, top_db=32)
    return x[max(0, i[0][0] - 400):i[-1][1] + 800]


def main():
    roles = json.load(open(os.path.join(HERE, 'referencias.json')))
    remote = Remote(ZIP)
    index = {i.filename: i for i in zipfile.ZipFile(io.BufferedReader(remote, 1 << 18)).infolist()}
    out = os.path.join(MODELS, 'referencias')
    os.makedirs(out, exist_ok=True)
    for role, r in roles.items():
        parts = []
        for name in r['clips']:
            i = index['wavs/' + name]
            d = remote.bytes(i.header_offset, i.header_offset + i.compress_size + 400)
            a, b = struct.unpack('<HH', d[26:30])
            d = d[30 + a + b:][:i.compress_size]
            x, _ = librosa.load(io.BytesIO(zlib.decompress(d, -15) if i.compress_type == 8 else d), sr=16000)
            x = clean(x)
            parts += [x / np.abs(x).max() * 0.7, np.zeros(4000)]
        s = parselmouth.Sound(np.concatenate(parts).astype(float), 16000)
        s = call(s, 'Change gender', *((110, 400) if r['f0'] > 165 else (60, 280)), r['formant'], r['f0'], r['range'], 1.0)
        y = librosa.resample(s.values[0], orig_sr=s.sampling_frequency, target_sr=24000)
        y = y * 10 ** ((-20 - pyloudnorm.Meter(24000).integrated_loudness(y)) / 20)
        sf.write(os.path.join(out, role + '.wav'), y / max(1, np.abs(y).max() / 0.95), 24000)
        print(role, round(len(y) / 24000, 1), 's')


if __name__ == '__main__':
    main()
