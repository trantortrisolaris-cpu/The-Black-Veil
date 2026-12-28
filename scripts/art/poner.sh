# acaba las tomas ya renderizadas que aún no están (o son más viejas) en $1
. venv/bin/activate; T=$(python - "$1" <<'P'
import json,os,sys
m=json.load(open('huecos.json')); mt=lambda f: os.path.getmtime(f) if os.path.exists(f) else 0
print(' '.join(r for r,s in m.items() if 5<mt(f'out/{r}.exr') and mt(f'out/{r}.exr')>mt(f'{sys.argv[1]}/{s}.webp')))
P
); [ -n "$T" ] && nice python acabado.py "$1" $T | wc -l
