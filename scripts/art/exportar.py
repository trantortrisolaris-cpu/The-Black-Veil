"""Acabado final: de out/<render>.exr a src/assets/art/<hueco>.webp."""
import os,sys
from post import finish
DST=sys.argv[1]; solo=set(sys.argv[2:]); L=(1200,900); R=(600,800); K={}
def add(r,slot,size=L,**k): K[r]=(slot,size,k)
gris=(.17,.19,.19); cal=(.20,.18,.14)
add('portada','portada/portada',(900,1200),exposure=1.35,fog=.35,fogcol=(.20,.17,.12)); add('introduccion','portada/introduccion',exposure=1.55,fog=.5,fogcol=gris,rain=.5)
add('despacho_wren','escenas/despacho_wren',exposure=1.7,fog=.2,fogcol=cal); add('despacho','momentos/despacho',exposure=1.7,fog=.2,fogcol=cal)
add('llegada','momentos/llegada',exposure=1.35,fog=.2,fogcol=cal); add('inspector','momentos/inspector',exposure=1.3); add('tras_inspector','momentos/tras_inspector',exposure=1.4,fog=.2,fogcol=gris)
add('foto_cambia','momentos/foto_cambia',exposure=1.35); add('tras_fotografia','momentos/tras_fotografia',exposure=1.35); add('telefono_suena','momentos/telefono_suena',exposure=1.4); add('fin','momentos/fin',exposure=1.35,fog=.85,fogcol=(.24,.27,.28),rain=.5)
for n in 'nota fotografia marco cajon escritorio reloj archivo chimenea ventana puerta telefono'.split(): add(n,'elementos/'+n,exposure=1.25)
add('taza','elementos/taza',exposure=1.35); add('dobbs_e','elementos/dobbs',exposure=1.35,fog=.1)
for n in 'hargreaves dobbs wren crowe bell finch lady_margaret voz_telefono'.split(): add(n,'personajes/'+n,R,exposure=1.15,vign=.4,limit=160)
for n in 'pembroke shaw holloway reed vale ashcombe'.split(): add(n,'investigadores/'+n,R,exposure=1.15,vign=.4,limit=160)
for n in 'doc_invitacion doc_nota doc_reverso doc_agenda'.split(): add(n,'documentos/'+n,exposure=1.2)
add('panorama','escenas/panorama_despacho',(3600,780),exposure=1.8,fog=.12,fogcol=cal,vign=0,limit=560,q=82)
for i,(r,(slot,size,k)) in enumerate(K.items()):
    if solo and r not in solo: continue
    if not os.path.exists(f'out/{r}.exr'): print('FALTA',r); continue
    finish(f'out/{r}.exr',f'{DST}/{slot}.webp',size,seed=i+1,**k)
