"""Graba las frases de lines.json que falten y actualiza el manifiesto. Se puede cortar y seguir.

Uso:  VOICE_MODELS=/ruta/modelos python scripts/voice/render.py [--only papel…] [--redo clave…] [--limit n] [--batch 24]
"""
import argparse
import ctypes
import gc
import hashlib
import json
import os
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.environ.get('VOICE_OUT', os.path.join(ROOT, 'public', 'voice'))
MANIFEST = os.environ.get('VOICE_MANIFEST', os.path.join(ROOT, 'src', 'data', 'voice', 'manifest.json'))
# Si se indica, guarda cada toma sin tratar: así se puede cambiar el acabado sin volver a grabar.
RAW = os.environ.get('VOICE_RAW')
TRIES, GOOD = 4, 0.06
CHARS = 1900  # letras por lote, con relleno: cabe en 15 GB


def seconds(f):
    return round(float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f])), 1)


def entry(f):
    """Lo que guarda el manifiesto: duración y huella, para que la app vuelva a descargar lo que cambie."""
    return [seconds(f), hashlib.sha256(open(f, 'rb').read()).hexdigest()[:6]]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--only', nargs='*')
    ap.add_argument('--redo', nargs='*', default=[])
    ap.add_argument('--keys', nargs='*', help='solo estas claves')
    ap.add_argument('--limit', type=int)
    ap.add_argument('--batch', type=int, default=24)
    a = ap.parse_args()
    lines = json.load(open(os.path.join(HERE, 'lines.json')))
    os.makedirs(OUT, exist_ok=True)
    keys = {line['key'] for line in lines}
    old = json.load(open(MANIFEST)) if os.path.exists(MANIFEST) else {}
    path = lambda k: os.path.join(OUT, k + '.mp3')  # noqa: E731
    todo = [x for x in lines if (not a.keys or x['key'] in a.keys) and (not a.only or x['voice'] in a.only) and (x['key'] in a.redo or not os.path.exists(path(x['key'])))][:a.limit]
    print(len(todo), 'por grabar de', len(lines), flush=True)
    bad = []
    if todo:
        sys.path.insert(0, HERE)
        import torch

        import motor
        import studio
        torch.set_num_threads(os.cpu_count())
        m = motor.Motor(studio.MODELS)
        for role in {x['voice'] for x in todo}:
            m.add_voice(role, os.path.join(studio.MODELS, 'referencias', role + '.wav'))
        # Frases de largo parecido juntas: el lote no espera a la más larga.
        queue = [(x, 0) for x in sorted(todo, key=lambda x: len(x['text']))]
        best, finished, start = {}, 0, time.time()

        def finish(x):
            err, w = best.pop(x['key'])
            if RAW:
                studio.sf.write(os.path.join(RAW, x['key'] + '.flac'), w, motor.RATE)
            studio.master(w, motor.RATE, x['voice'], x.get('emotion') or 'neutra', path(x['key']))
            old.pop(x['key'], None)
            if err > 0.12:
                bad.append((round(err, 2), x['key'], x['voice'], x['text']))
                print('DUDOSA', *bad[-1], flush=True)

        with ThreadPoolExecutor(os.cpu_count()) as pool:
            while queue:
                # Lo que ocupa un lote crece con lo largo de sus frases: menos frases cuanto más largas.
                n = 1
                while n < min(a.batch, len(queue)) and (n + 1) * max(len(x['text']) for x, _ in queue[:n + 1]) <= CHARS:
                    n += 1
                group, queue = queue[:n], queue[n:]
                items = []
                for x, t in group:
                    ex, cfg = studio.EMOTION[x.get('emotion') or 'neutra']
                    items.append((studio.spoken(x['text']), x['voice'], max(0.25, ex + studio.CAST[x['voice']]['ex'] - 0.1 * (t > 1)), cfg + 0.1 * (t > 1)))
                waves = [studio.trim(m.wave(k, x['voice']), motor.RATE) if k and len(k) > 5 else None for (x, _), k in zip(group, m.tokens(items))]
                errors = list(pool.map(lambda p: studio.judge(p[0], motor.RATE, p[1][0]['text']) if p[0] is not None else 9, zip(waves, group)))
                ready, again = [], []
                for (x, t), w, err in zip(group, waves, errors):
                    prev = best.get(x['key'])
                    # Dos tomas igual de mal oídas: es un nombre propio que Whisper no conoce, no la voz.
                    same = prev is not None and abs(err - prev[0]) < 0.005 and err < 0.15
                    if w is not None and (prev is None or err < prev[0]):
                        best[x['key']] = (err, w)
                    if x['key'] in best and (err <= max(GOOD, 1.1 / len(x['text'])) or same or t + 1 >= TRIES):
                        ready.append(x)
                    elif t < 9:
                        again.append((x, t + 1))
                    else:
                        print('SIN VOZ', x['key'], x['text'], flush=True)
                list(pool.map(finish, ready))
                finished += len(ready)
                queue = again + queue if len(again) >= n // 2 + 1 or not queue else queue[:a.batch] + again + queue[a.batch:]
                print(f'{finished}/{len(todo)} · repiten {len(again)} · {(time.time() - start) / 60:.0f} min', flush=True)
                gc.collect()
                ctypes.CDLL('libc.so.6').malloc_trim(0)
    if not (a.limit or a.keys or a.only):
        # Grabaciones de frases que ya no existen.
        for f in os.listdir(OUT):
            if f.endswith('.mp3') and f[:-4] not in keys:
                os.remove(os.path.join(OUT, f))
    have = [k for k in sorted(keys) if os.path.exists(path(k))]
    with ThreadPoolExecutor(os.cpu_count()) as pool:
        man = dict(zip(have, pool.map(lambda k: old.get(k) or entry(path(k)), have)))
    json.dump(man, open(MANIFEST, 'w'), indent=0)
    print('grabadas', len(man), 'segundos', round(sum(man.values())))
    for b in sorted(bad, reverse=True):
        print('REVISAR', *b)


if __name__ == '__main__':
    main()
