"""Figuras de cuerpo entero (de espaldas, a contraluz o a media distancia)."""
from people import *
def cl(n,a,b): return mat(n,a,.95,tex='noise',scale=300,col2=b,sheen=.2)
def skirt(V,H,m,z0,z1,r0,r1,ry=.75,folds=0,open_=0,seed=0,dy=.0):
    c=H.neck; 
    def f(u,v):
        a=-math.pi/2+open_+u*(2*math.pi-2*open_); z=z0+(z1-z0)*v; R=(r0+(r1-r0)*v**.85)*(1+(.05*v)*math.sin(a*folds+seed)); return (c[0]+R*math.cos(a),c[1]+dy+R*ry*math.sin(a),z)
    return grid(f,120,24,m,thick=.008,cu=(open_==0),sub=1)
def figura(loc=(0,0,0),rz=0,male=True,age=.4,weight=0,coat=('#23211d','#161512'),hatk='bombin',hatc='#141311',long_=True,umb=False,bag=None,seed=1,turn=0,nod=0,arms=.92,elbow=0,fore=0,both=False,face=True,dress=None,hairc='#2a1c12',fine=False,tone='#c49372',step=0,extra=None):
    np.random.seed(seed); random.seed(seed)
    with rec() as g:
        V=pose(shape(male,age,weight,0,{}),arms,fore,turn,nod,elbow,both); H=Head(V); P=tob(V); zf=P[np.unique(BODY)][:,2].min(); nz=H.neck[2]
        hd=[f for f in BF['body'] if P[f].mean(0)[2]>nz-.05 and (abs(P[f].mean(0)[0]-H.neck[0])<.085 or P[f].mean(0)[2]>nz+.06)]; hw=weights([b for b in W if any(b.startswith(k) for k in('wrist','finger','metacarpal'))]); hands=[f for f in BF['body'] if hw[f].mean()>.2]
        mesh(V,hd,skinmat('sk'+tone,tone,age),'cara',1); eyes(V,H); mesh(V,hands,skinmat('sk'+tone,tone,age) if fine else mat('guante','#191512',.7),'manos',1,offset=.002)
        hm_=mat('pelo'+hairc,hairc,.5); PP=P
        def hk(p):
            x,y,z=H.loc(p); return z>.066 or (y>.055 and z>.03) or (y>.09 and z>-.055)
        mesh(V,[f for f in BF['body'] if hk(PP[f].mean(0))],hm_,'pelo',1,offset=.010)
        m=cl('c'+coat[0]+coat[1],*coat); hip=nz-.62*(nz-zf)/1.45*1.0
        if male:
            leg=weights([b for b in W if b.startswith(('upperleg','lowerleg'))]); tr=cl('pant','#1b1916','#121110'); mesh(V,[f for f in BF['body'] if P[f].mean(0)[2]<hip+.18 and P[f].mean(0)[2]>zf+.09 and hw[f].mean()<.1],tr,'pantalon',1,offset=.022); mesh(V,[f for f in BF['body'] if P[f].mean(0)[2]<zf+.17],mat('bota','#0c0b0a',.3,coat=.4),'bota',1,offset=.014)
            sh=mat('camisa','#cfc6b1',.8); shirt(V,H,sh); collar(H,sh,.050,.066,.28,.004,-.012); garment(V,H,m,.036,-.012,'abrigo',openv=.085,vdepth=.24,length=hip+.02); lapels(V,H,m,0,.075,.24,.085); collar(H,m,.05,.086,.95,.008,-.02,.006,fold=.05)
            if long_: skirt(V,H,m,hip+.16,zf+.42,.205+.03*weight,.30,.74,5,.06,seed)
            else: skirt(V,H,m,hip+.12,hip-.10,.20,.215,.74,4,.08,seed)
        else:
            d=cl('d'+(dress or coat)[0],*(dress or coat)); garment(V,H,d,.018,.03,'vestido',smooth=25,length=hip+.05); collar(H,d,.05,.058,.02,.003,-.01); skirt(V,H,d,hip+.30,zf+.02,.135,.40,.95,11,0,seed,.04)
            if long_: garment(V,H,m,.036,-.012,'capa',smooth=25,length=hip+.05); skirt(V,H,m,hip+.28,hip-.32,.165,.36,.95,7,.10,seed,.03)
            ball(.045,tuple(H.wld((0,.15,.085))),hm_,scale=(1,.8,1))
        if hatk: hat(H,hatk,cl('f'+hatc,hatc,hatc),mat('cinta','#0a0a0a',.35),(-.05,0,0))
        if umb:
            h=tob(joint(V,'r-hand')); top=(h[0]+.02,h[1]-.02,nz+.62); tube([tuple(h-np.array((0,0,.05))),top],.006,mat('black','#0b0a09',.5),smooth=False)
            def f(u,v): a=2*math.pi*u; sc=1-.09*abs(math.sin(a*4)); r=.56*v*sc; return (top[0]+r*math.cos(a),top[1]+r*math.sin(a),top[2]-.26*v**1.9)
            grid(f,96,14,mat('paraguas','#0d0d0e',.35,coat=.4),cu=True,thick=.002); cyl(.005,.07,(top[0],top[1],top[2]+.03),mat('black','#0b0a09',.5))
        if bag:
            h=tob(joint(V,'l-hand')); box((.17,.36,.24),(h[0],h[1],h[2]-.21),mat('bolsa'+bag,bag,.6,tex='noise',scale=60,col2=bag,bump=.2),bevel=.03); tube([(h[0],h[1]-.08,h[2]-.09),(h[0],h[1],h[2]-.02),(h[0],h[1]+.08,h[2]-.09)],.007,mat('black','#0b0a09',.5))
        if extra: extra(V,H,P)
    for o in g.objs: o.location.z-=zf if o.parent is None else 0
    e=group(g.objs,loc,(0,0,rz)); e['h']=nz-zf; return e
def quinque(loc,power=20,s=1):
    """Quinqué de mano."""
    with rec() as g:
        b=mat('brass','#b98a3c',.28,1); lathe([(0,0),(.055,0),(.06,.01),(.05,.045),(.03,.06),(.03,.07),(0,.07)],(0,0,0),b); lathe([(.026,.07),(.045,.10),(.042,.14),(.028,.18),(.026,.215)],(0,0,0),mat('glass','#ffffff',.02,trans=1),thick=.0015); ball(.011,(0,0,.105),mat('flame','#ffcf80',emit=60,ecol='#ffae4a'),scale=(.8,.6,2)); lathe([(.034,.215),(.03,.235),(.012,.25),(0,.25)],(0,0,0),b)
        for q in(-1,1): tube([(q*.052,0,.03),(q*.062,0,.14),(q*.04,0,.24)],.0025,b)
        tube([(-.04,0,.24),(-.035,0,.31),(0,0,.335),(.035,0,.31),(.04,0,.24)],.0025,b)
    e=group(g.objs,loc,scale=s); light('POINT',(loc[0],loc[1],loc[2]+.12*s),'#ff9d45',power,.03); return e
