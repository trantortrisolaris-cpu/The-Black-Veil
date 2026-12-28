"""Decorados por coordenadas del plano (%): el mismo montaje da el tablero cenital, los momentos y los objetos.

Uso: python <acto>.py <escena> <pct> <muestras> [toma…]   (sin tomas: todas las que falten)
"""
import time
from props import *
CARA=set('sargento_tibbs mr_pym jonah_bell bell_recuerda crowe_recibe margaret_recibe enfermera_quill senor_fenn samuel_oake campana_dosis decision_larkfield brindis_ausentes josiah_marlowe revisor hombre_bombin trato_pike mrs_finch wren_se_vuelve tras_wren silas_crowe relevo wren_cesped finch_cesped bell_joven pasar_lista final_notario fila_huespedes'.split())
ARG=dict(esc=None,pct=72,s=24,solo=[])
class Deco:
    def __init__(s,name,W,amb=(.10,.11,.12),st=.35):
        reset(); M(); mat('steam','#ffffff',1,alpha=.022); s.tablero=True; s.n=name; s.W=W; s.D=W*.75; s.shots=[]; s.techo=[]; world(amb,st); s.amb=(amb,st); s.tierra=0; s.bcol='#d2b184'
    def p(s,x,y,z=0): return ((x-50)/100*s.W,(50-y)/100*s.D,z)
    def m(s,x0,y0,x1,y1,gaps=(),**k):
        a,b=s.p(x0,y0),s.p(x1,y1); L=math.hypot(b[0]-a[0],b[1]-a[1]); wall(a[0],a[1],b[0],b[1],gaps=[(g[0]*L,g[1]*L,g[2] if len(g)>2 else 2.15) for g in gaps],**k)
    def ceil(s,x0,y0,x1,y1,z=3.0,m='plaster'):
        a,b=s.p(x0,y0),s.p(x1,y1); s.techo.append(box((abs(b[0]-a[0]),abs(b[1]-a[1]),.05),((a[0]+b[0])/2,(a[1]+b[1])/2,z+.03),mat(m),bevel=0))
    def floor(s,x0,y0,x1,y1,m='floor',z=0):
        a,b=s.p(x0,y0),s.p(x1,y1); return box((abs(b[0]-a[0]),abs(b[1]-a[1]),.05),((a[0]+b[0])/2,(a[1]+b[1])/2,z-.025),mat(m),bevel=0)
    def S(s,name,cam,tgt,lens=32,fstop=None,pre=None,key=1.,keycol='#ffc890',mist=None,noceil=False,hide=None): s.shots.append((name,cam,tgt,lens,fstop,pre,key,keycol,mist,noceil,hide))
    def board(s,pre=None,p=9): s.bpre=pre; s.bp=p
    def go(s):
        pct,smp,solo=ARG['pct'],ARG['s'],ARG['solo']; out=lambda n:HERE+f'/out/{n}.exr'
        def want(n): return (n in solo) if solo else not os.path.exists(out(n))
        b='tab_'+s.n
        if s.tablero and want(b):
            t=time.time()
            for o in s.techo: o.hide_render=True
            with rec() as g:
                light('AREA',(0,0,16),s.bcol,s.W*s.D*s.bp,s.W*.7,(0,0,0)); 
                if s.bpre: s.bpre()
            overhead(out(b),0,0,s.W,min(100,pct+10),smp); s.rm(g.objs); print(b,round(time.time()-t),'s',flush=True)
        for (n,cam,tgt,lens,fs,pre,key,kc,mist,nc,hide) in s.shots:
            if not want(n): continue
            t=time.time()
            for o in s.techo: o.hide_render=nc
            hid=[o for o in (hide or [])]; [setattr(o,'hide_render',True) for o in hid]
            c,g_=s.p(*cam),s.p(*tgt); d=(Vector(g_)-Vector(c)).length
            with rec() as g:
                if pre: pre()
                if n in CARA: key*=.38; kc='#ffe4c8' if kc=='#ffc890' else kc
                if key: v=(Vector(c)-Vector(g_)); q=Vector((-v.y,v.x,0)).normalized(); light('AREA',tuple(Vector(g_)+v*.55+q*d*.35+Vector((0,0,.35*d))),kc,key*5*d*d**.6,.16*d,g_)
            view(out(n),c,g_,lens,pct=pct,samples=smp,fstop=fs,mist=mist or (d*.8,d*.8+14)); s.rm(g.objs); [setattr(o,'hide_render',False) for o in hid]; world(*s.amb); print(n,round(time.time()-t),'s',flush=True)
    def rm(s,objs):
        for o in objs:
            try: bpy.data.objects.remove(o,do_unlink=True)
            except ReferenceError: pass
def main(esc):
    a=sys.argv; ARG.update(esc=a[1],pct=int(a[2]),s=int(a[3]),solo=a[4:]); esc[a[1]]()
# ------------------------------------------------------------------ personajes
def _pelo(c,estilo='corto',barba=(),cejas=1.2,rec_=0,L=.03,n=2500,gafas=None,mas=None):
    def ex(V,H,P):
        h=mat('peloz'+c,c,.5); hair(V,H,h,estilo,n,recede=rec_,L=L) if estilo!='mono' else hair(V,H,h,'mono',5000); brows(V,H,h,cejas,.1)
        for b in barba: beard(V,H,h,b,1800,.02 if b!='bigote' else .013)
        if gafas: specs(H,gafas)
        if mas: mas(V,H,P)
    return ex
def _vestir(ch,co,k='corbata'):
    def f(V,H,P): cravat(V,H,mat('crz'+co,co,.6),k)
    return f
PJ=dict(
 hargreaves=dict(male=True,age=.55,weight=.12,coat=('#2b2a26','#171613'),hatk='bombin',hatc='#1c1a18',tone='#c49372',seed=3,extra=_pelo('#3a2a1e',barba=('bigote',),mas=_vestir('#3b2f22','#4a141c'))),
 crowe=dict(male=True,age=.6,weight=-.1,coat=('#1b1a1a','#101010'),hatk=None,long_=False,tone='#cda48a',hairc='#8a8178',seed=9,extra=_pelo('#8a8178','peinado',('corta',),rec_=1.0,L=.045,gafas='gafas',mas=_vestir('#2e2b28','#1f3b2d','lazo'))),
 wren=dict(male=True,age=.38,weight=-.45,coat=('#17171a','#0e0e10'),hatk=None,long_=True,tone='#d3b7a0',hairc='#17120f',seed=7,extra=_pelo('#17120f','peinado',rec_=.35,L=.055,mas=_vestir('#26302a','#0e0e10','panuelo'))),
 wren_viejo=dict(male=True,age=1.0,weight=-.7,coat=('#17171a','#0e0e10'),hatk=None,long_=True,tone='#cdb49f',hairc='#d8d3c8',seed=7,extra=_pelo('#d8d3c8','peinado',rec_=1.2,L=.05,mas=_vestir('#26302a','#0e0e10','panuelo'))),
 tibbs=dict(male=True,age=.78,weight=.95,coat=('#1a2230','#10151f'),hatk=None,long_=False,tone='#cf9478',hairc='#d2ccc0',seed=33,extra=_pelo('#d2ccc0',barba=('patillas','bigote'),rec_=1.1)),
 bell=dict(male=True,age=1.0,weight=-.3,coat=('#1d232c','#12161c'),hatk='gorra',hatc='#161b23',long_=False,tone='#b57f5f',hairc='#c9c2b6',seed=11,extra=_pelo('#c9c2b6',barba=('corta',),mas=_vestir('#2e3138','#5a1a22','panuelo'))),
 bell_joven=dict(male=True,age=.36,weight=-.1,coat=('#1d232c','#12161c'),hatk='gorra',hatc='#161b23',long_=False,tone='#c08d70',hairc='#4a3422',seed=11,extra=_pelo('#4a3422',barba=('corta',),mas=_vestir('#2e3138','#5a1a22','panuelo'))),
 pike=dict(male=True,age=.55,weight=.6,coat=('#2a241d','#191511'),hatk='bombin',hatc='#1d1813',tone='#c98f72',hairc='#4a3524',seed=41,extra=_pelo('#4a3524',barba=('bigote',),mas=_vestir('#6a5420','#6a1f1a'))),
 marlowe=dict(male=True,age=.62,weight=.2,coat=('#3b3a2c','#26251b'),hatk=None,long_=False,tone='#d8a58c',hairc='#a79c8c',seed=31,extra=_pelo('#a79c8c','peinado',('patillas','bigote'),rec_=.8,L=.05,mas=_vestir('#7a5b34','#2b3a4a','lazo'))),
 noakes=dict(male=True,age=.48,weight=-.7,coat=('#1c2a22','#111a15'),hatk='gorra',hatc='#16221b',long_=False,tone='#cb9c80',hairc='#3b2d20',seed=43,extra=_pelo('#3b2d20',barba=('bigote',))),
 pym=dict(male=True,age=.95,weight=-.5,coat=('#121317','#0b0c0f'),hatk=None,long_=False,tone='#d2a78f',hairc='#d8d3c8',seed=39,extra=_pelo('#d8d3c8','peinado',rec_=1.5,L=.04,gafas='gafas',mas=_vestir('#3f3320','#e2ddd0','lazo'))),
 oake=dict(male=True,age=.08,weight=-.75,coat=('#8f8a7c','#77725f'),hatk=None,long_=False,tone='#d6b39c',hairc='#2a1f16',seed=37,extra=_pelo('#2a1f16',L=.022)),
 fenn=dict(male=True,age=.9,weight=-.3,coat=('#4b4a44','#34332e'),hatk='hongo_blando',hatc='#6a6048',long_=False,tone='#cfa287',hairc='#ddd8cc',seed=45,extra=_pelo('#ddd8cc',barba=('bigote',),mas=_vestir('#5a5540','#33405a','lazo'))),
 socio=dict(male=True,age=.95,weight=.1,coat=('#15161b','#0d0d10'),hatk=None,long_=False,tone='#cfa287',hairc='#d5cfc2',seed=47,extra=_pelo('#d5cfc2','peinado',('patillas',),rec_=1.1,L=.04,mas=_vestir('#cfc6b1','#0f0f12','lazo'))),
 agente=dict(male=True,age=.35,weight=.2,coat=('#161d2b','#0d121b'),hatk='bombin',hatc='#10151f',long_=False,tone='#c49372',hairc='#3a2a1e',seed=49,extra=_pelo('#3a2a1e',barba=('bigote',))),
 quill=dict(male=False,age=.58,weight=-.1,coat=('#4a5a6a','#36434f'),hatk=None,long_=False,tone='#cfa086',hairc='#e9e4d8',seed=35,extra=_pelo('#5d5148','mono')),
 finch=dict(male=False,age=.5,weight=.2,coat=('#3a3b3f','#2a2b2e'),hatk=None,long_=False,tone='#d3a58d',hairc='#a79f94',seed=25,extra=_pelo('#a79f94','mono')),
 lady=dict(male=False,age=.72,weight=-.35,coat=('#0f0f12','#17171c'),hatk=None,long_=False,tone='#d8b9a5',hairc='#cfcac0',seed=27,extra=_pelo('#cfcac0','mono')),
 agnes=dict(male=False,age=.3,weight=-.4,coat=('#4a4338','#352f26'),hatk=None,long_=True,dress=('#cfc8b6','#aaa28c'),tone='#d2a78f',hairc='#5a3a20',seed=53,extra=_pelo('#5a3a20','mono')),
 henrietta=dict(male=False,age=.5,weight=-.2,coat=('#2c3440','#1d232c'),hatk=None,long_=True,dress=('#cfc8b6','#aaa28c'),tone='#cfa287',hairc='#8b8478',seed=55,extra=_pelo('#8b8478','mono')),
)
GRUPO=[(dict(male=True,coat=('#23211d','#161512'),hatk='bombin',seed=51)),dict(male=False,coat=('#1f2a26','#141b18'),hatk=None,seed=52,hairc='#3b2115'),dict(male=True,coat=('#33241c','#221812'),hatk='chistera',seed=54),dict(male=False,coat=('#3a1218','#260b10'),hatk=None,seed=56,hairc='#5a2412'),dict(male=True,coat=('#4a4a4c','#323234'),hatk='hongo_blando',seed=58)]
def pj(n,loc,rz=0,sit=False,regazo=None,**k):
    a=dict(PJ[n] if isinstance(n,str) else n); a.update(fine=True); a.update(k); lz=loc[2] if len(loc)>2 else 0
    if not sit: return figura((loc[0],loc[1],lz),rz,**a)
    a['long_']=False; e=figura((loc[0],loc[1],lz-.42),rz,**a)
    with rec() as g:
        c=regazo or a['coat'] if a.get('male',True) or regazo else (a.get('dress') or a['coat'])
        grid(lambda u,v:((u-.5)*(.46+.1*v),-.0-.5*min(1,v*1.7),.56+.04*math.sin(u*math.pi)-(.5*max(0,v*1.7-1)/.7)),30,24,cl('reg'+c[0],*c),thick=.03)
    P(g.objs,(loc[0],loc[1],lz),rz); return e
def grupo(D,pts,rz=math.pi,hats=True):
    for i,(x,y,*r) in enumerate(pts): figura(D.p(x,y),r[0] if r else rz,**GRUPO[i%5])
