"""Acabado con exposición automática: out/<toma>.exr → <carpeta>/<hueco>.webp. Uso: acabado.py <destino> [tomas…]"""
import os,sys,glob,json,numpy as np
from concurrent.futures import ProcessPoolExecutor
import post
MAPA=json.load(open('huecos.json')) if os.path.exists('huecos.json') else {}
OBJ={'tablero':.30,'personajes':None}
def uno(a):
    r,dst=a; slot=MAPA.get(r)
    if slot is None: slot='tablero/'+r[4:] if r.startswith('tab_') else 'varios/'+r
    x,_=post.load(f'out/{r}.exr'); l=x.mean(2); kind=slot.split('/')[0]; f=f'{dst}/{slot}.webp'; os.makedirs(os.path.dirname(f),exist_ok=True); seed=sum(map(ord,r))
    if kind=='personajes': return post.finish(f'out/{r}.exr',f,(600,800),seed=seed,exposure=1.15,vign=.4,limit=160)
    if kind=='tablero':
        e=np.clip(.30/max(1e-3,np.percentile(l,80)),.5,4); return post.finish(f'out/{r}.exr',f,(1600,1200),seed=seed,exposure=e,vign=.35,limit=420,glow=.2)
    m=np.exp(np.log(l+.004).mean()); e=float(np.clip(min(.105/m,1.25/max(1e-3,np.percentile(l,97))),.6,7))
    if r in FUERA: return post.finish(f'out/{r}.exr',f,(1200,900),seed=seed,exposure=e,fog=FUERA[r],fogcol=(.20,.23,.24),limit=220)
    return post.finish(f'out/{r}.exr',f,(1200,900),seed=seed,exposure=e,fog=.12,fogcol=(.20,.18,.14),limit=220)
FUERA=json.load(open('niebla.json')) if os.path.exists('niebla.json') else {}
if __name__=='__main__':
    dst=sys.argv[1]; T=sys.argv[2:]
    with ProcessPoolExecutor(3) as ex: list(ex.map(uno,[(t,dst) for t in T]))
