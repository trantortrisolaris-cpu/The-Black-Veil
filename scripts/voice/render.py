"""Graba las frases de lines.json que falten y actualiza el manifiesto.

Uso:  VOICE_MODELS=/ruta/modelos python scripts/voice/render.py [--only papel] [--redo clave…]
"""
import argparse
import json
import os
import subprocess
import sys
from concurrent.futures import ProcessPoolExecutor, as_completed

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.environ.get('VOICE_OUT', os.path.join(ROOT, 'public', 'voice'))
MANIFEST = os.environ.get('VOICE_MANIFEST', os.path.join(ROOT, 'src', 'data', 'voice', 'manifest.json'))


def job(line):
    sys.path.insert(0, HERE)
    import studio
    f = os.path.join(OUT, line['key'] + '.mp3')
    err = studio.record(line['text'], line['voice'], line.get('emotion') or 'neutra', f)
    return line, err


def seconds(f):
    return round(float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f])), 1)


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--only')
    ap.add_argument('--redo', nargs='*', default=[])
    ap.add_argument('--workers', type=int, default=3)
    a = ap.parse_args()
    lines = json.load(open(os.path.join(HERE, 'lines.json')))
    os.makedirs(OUT, exist_ok=True)
    keys = {l['key'] for l in lines}
    old = json.load(open(MANIFEST)) if os.path.exists(MANIFEST) else {}
    todo = [l for l in lines if (not a.only or l['voice'] == a.only)
            and (l['key'] in a.redo or not os.path.exists(os.path.join(OUT, l['key'] + '.mp3')))]
    print(len(todo), 'por grabar de', len(lines), flush=True)
    bad = []
    with ProcessPoolExecutor(a.workers) as ex:
        for i, f in enumerate(as_completed([ex.submit(job, l) for l in todo]), 1):
            l, err = f.result()
            old.pop(l['key'], None)
            if err > 0.12:
                bad.append((round(err, 2), l['key'], l['voice'], l['text']))
            if i % 25 == 0:
                print(i, flush=True)
    # Grabaciones de frases que ya no existen.
    for f in os.listdir(OUT):
        if f.endswith('.mp3') and f[:-4] not in keys:
            os.remove(os.path.join(OUT, f))
    man = {k: old.get(k) or seconds(os.path.join(OUT, k + '.mp3')) for k in sorted(keys) if os.path.exists(os.path.join(OUT, k + '.mp3'))}
    json.dump(man, open(MANIFEST, 'w'), indent=0)
    print('grabadas', len(man), 'segundos', round(sum(man.values())))
    for b in sorted(bad, reverse=True):
        print('REVISAR', *b)
