"""Vuelve a escuchar todas las grabaciones y lista las que no se entienden bien. Uso: el de render.py, sin opciones."""
import json
import os
import subprocess
import sys
from concurrent.futures import ProcessPoolExecutor

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.environ.get('VOICE_OUT', os.path.join(os.path.dirname(os.path.dirname(HERE)), 'public', 'voice'))
LIMIT = 0.15
sys.path.insert(0, HERE)


def check(x):
    import studio
    f = os.path.join(OUT, x['key'] + '.mp3')
    if not os.path.exists(f):
        return 9, x, 'FALTA'
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    said = studio.hear(np.frombuffer(raw, np.float32), 16000)
    p = studio.plain(said)
    return min(studio.distance(studio.plain(t), p) for t in (x['text'], studio.spoken(x['text']))), x, said


if __name__ == '__main__':
    lines = json.load(open(os.path.join(HERE, 'lines.json')))
    with ProcessPoolExecutor(os.cpu_count()) as pool:
        for err, x, said in sorted(pool.map(check, lines, chunksize=8), key=lambda r: -r[0]):
            if err > LIMIT:
                print(f"{err:.2f}|{x['key']}|{x['voice']}|{x.get('emotion', '')}|{x['text']}|{said}")
