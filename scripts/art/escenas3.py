import sys
from office import *
n=sys.argv[1]; pct=int(sys.argv[2]); S=int(sys.argv[3]); out=HERE+f'/out/{n}.exr'; kw=dict(pct=pct,samples=S); P=HERE+'/out/foto54t.png'
reset(); H=.788
def tabletop(m='mahog'):
    materials(); box((3,2.4,.05),(0,0,-.025),mat(m),bevel=0)
def warm(p=16,loc=(-.55,.5,.55)): light('AREA',loc,'#ffc078',p,.18,(0,0,0)); light('AREA',(.9,.9,.7),'#7fa0b5',p*.5,.6,(0,0,0)); world((.10,.11,.12),.18)
if n=='despacho_wren': office(P); shoot(out,(2.15,-2.25,1.72),(-.35,.75,1.08),23,**kw)
elif n=='despacho': office(P); shoot(out,(.12,-2.42,1.66),(-.02,.6,1.0),23,**kw)
elif n=='nota': office(P); shoot(out,(.36,-.28,1.14),(.14,.17,.80),50,fstop=4,**kw)
elif n=='fotografia': office(P); shoot(out,(-.06,-.24,1.30),(-.19,.195,.79),46,fstop=6,**kw)
elif n=='marco': 
    office(P,ph=False,nt=False); frame((-.02,.18,.79),(0,0,.32),back=True); shoot(out,(.12,-.28,1.24),(-.02,.18,.79),50,fstop=5,**kw)
elif n=='taza': office(P); shoot(out,(.86,-.30,1.00),(.61,.13,.875),58,fstop=3.2,**kw)
elif n=='escritorio': office(P); shoot(out,(.62,-.72,1.42),(-.04,.30,.84),34,fstop=8,**kw)
elif n=='cajon':
    office(P); light('AREA',(-.5,-1.5,1.3),'#ffbd74',14,.3,(0,-.2,.65)); shoot(out,(.30,-1.35,.92),(.0,-.2,.64),52,fstop=5,**kw)
elif n=='reloj': 
    office(P); light('AREA',(-1.7,.2,2.1),'#ffbd74',12,.3,(-2.9,.95,1.95)); shoot(out,(-1.2,.45,1.88),(-2.85,.95,1.99),46,**kw)
elif n=='archivo': 
    office(P); light('AREA',(-1.0,-.3,2.3),'#ffbd74',20,.3,(-2.9,-1.4,1.5)); shoot(out,(-.55,.15,1.5),(-2.8,-1.25,1.28),30,**kw)
elif n=='chimenea':
    office(P); light('AREA',(1.0,-.6,1.6),'#ffbd74',30,.3,(2.5,.2,.5)); light('AREA',(1.8,-.25,.75),'#ffbd74',5,.12,(2.7,.2,.2)); shoot(out,(1.0,-.10,.92),(2.55,.21,.56),33,**kw)
elif n=='ventana': office(P); shoot(out,(.45,.62,1.62),(-.02,2.5,1.72),32,**kw)
elif n in('puerta',):
    office(P); light('AREA',(-.8,-1.0,2.0),'#ffbd74',26,.3,(0,-2.5,1.2)); light('AREA',(0,-3.4,1.7),'#c98f4e',26,.8,(0,-2.5,1.5)); box((4,.05,3),(0,-4,1.5),mat('plaster'),bevel=0); shoot(out,(-.25,-1.15,1.36),(.17,-2.5,1.16),36,**kw)
elif n in('telefono','telefono_suena'):
    office(P,lampw=120 if n=='telefono' else 55); k=n=='telefono'
    light('AREA',(1.7,-1.0,2.1),'#ffbd74',20 if k else 7,.25,(2.9,-1.45,1.5)); light('SPOT',((2.2,-2.3,2.3) if k else (2.1,-.5,2.4)),'#8fb0c4',20 if k else 60,.05,(2.9,-1.45,1.5),50)
    shoot(out,(1.75,-1.25,1.6) if k else (1.95,-.80,1.40),(2.9,-1.45,1.5) if k else (2.92,-1.47,1.54),40 if k else 38,fstop=5,**kw)
elif n=='voz_telefono':
    materials(); mat('black','#0b0a09',.28,coat=.5)
    lathe([(0,0),(.012,0),(.015,.02),(.013,.10),(.02,.13),(.034,.145),(.036,.158),(.03,.16),(.026,.152),(.01,.150),(0,.150)],(0,0,.12),mat('black'),(math.pi-.35,.18,0)); lathe([(.0155,.03),(.0175,.034),(.0155,.038)],(0,0,.12),mat('brass'),(math.pi-.35,.18,0))
    tube([(.0,0,.12),(.004,.0,.17),(-.01,.01,.30),(.012,.02,.5),(.0,.02,.8)],.0035,mat('fabcord','#5a3f28',.9)); 
    light('AREA',(-.25,-.2,.18),'#ffc68a',1.3,.05,(0,0,.03)); light('AREA',(.3,.25,.3),'#8fb0c4',2.2,.08,(0,0,.04)); m=mat('fondo','#1d2922',1,tex='noise',scale=2,col2='#080a08'); box((4,.05,4),(0,1.2,0),m,bevel=0); light('SPOT',(.3,.2,.6),'#6d7f70',7,.2,(0,1.2,.05),60,1)
    for i in(): a=i*2.4; ball(.0009+.0006*math.sin(i)**2,(.02+.03*math.cos(a)*(i/17+.3),-.05-.01*i%3*.01,-.09-.011*i+.02*math.sin(a)),mat('mota','#ffd9a0',emit=4),n=6)
    shoot(out,(.0,-.85,.10),(0,0,.045),70,(600,800),fstop=3,mist=(1,6),**kw)
elif n=='doc_invitacion':
    tabletop(); w,h=.26,.16; pm=mat('paper')
    with rec() as g:
        box((w,h,.003),(0,0,.0015),pm,bevel=.001); 
        for s in(-1,1): grid(lambda u,v,s=s:(s*(w/2-u*(w/2)*(1-abs(v-.5)*2)),(v-.5)*h,.0034+.0006*u),14,14,pm,thick=.0004)
        grid(lambda u,v:((u-.5)*w*v,-h/2+h*.55*(1-v),.0044+.0006*(1-v)),14,14,pm,thick=.0004); grid(lambda u,v:((u-.5)*w*v,h/2-h*.58*(1-v),.0054+.002*math.sin(v*3.1)+.0006*(1-v)),18,14,pm,thick=.0005)
        lm=mat('lacre','#0b090a',.22,coat=.6); rr=random.Random(3); lathe([(0,.0095),(.012,.0095),(.0135,.011),(.0155,.0115),(.0185,.009),(.0205,.004),(.021,.0)],(0,-.012,.0045),lm,scale=(1,.94,1)); 
        for i in range(9): a=i*.7; ball(.0045+.002*rr.random(),(.0185*math.cos(a),-.012+.0175*math.sin(a),.0072),lm,scale=(1.2,1.2,.6),n=10)
        tube([(.0075*math.cos(a),-.012+.0075*math.sin(a),.0145) for a in [math.radians(110+i*14) for i in range(23)]],.0009,lm)
        for i in range(17): a=math.radians(100-i*340/17); tube([(.0055*math.cos(a),-.012+.0055*math.sin(a),.0144),(.0098*math.cos(a),-.012+.0098*math.sin(a),.0144)],.0005,lm,smooth=False,res=2)
    group(g.objs,(0,0,0),(0,0,.16)); grid(lambda u,v:(-.21+(u-.5)*.17+.03*v,.05+(v-.5)*.24,.0015+.012*math.sin(u*3.1)*abs(v-.3)),20,20,pm,thick=.0004); scribble((-.27,.13),.12,.007,9,.012,.017); warm(5,(-.42,.38,.24)); shoot(out,(.05,-.34,.34),(-.01,.0,.0),52,fstop=6,**kw)
elif n=='doc_nota':
    tabletop('blotter'); grid(lambda u,v:((u-.5)*.21,(v-.5)*.15,.0032+(.010*math.exp(-((v-.5)/.06)**2))+.003*math.sin(u*5)*(v-.5)),40,40,mat('paper'),thick=.0004); scribble((-.085,-.030),.15,.010,1,.0062,seed=8,r=.0007); tube([(.05,-.100,.012),(.15,.03,.012)],.0035,mat('black'),smooth=False); cyl(.0032,.03,(.041,-.112,.012),mat('brass'),(math.pi/2,0,-.64+math.pi),r2=.0004); warm(4,(-.36,.34,.18)); shoot(out,(.03,-.27,.25),(0,-.005,.0),58,fstop=7,**kw)
elif n=='doc_reverso':
    tabletop(); box((.21,.28,.0016),(0,0,.001),mat('paper2'),rot=(0,0,.1),bevel=.0005)
    with rec() as g: scribble((-.075,.112),.11,.0065,1,.0022,seed=5); scribble((-.075,.092),.13,.0062,17,.0022,.0115,seed=12); scribble((-.075,-.106),.09,.0062,1,.0022,seed=9,strike=0); scribble((.045,-.125),.03,.006,1,.0022,m='iron',seed=2)
    group(g.objs,(0,0,0),(0,0,.1)); frame((.24,.10,.002),(0,0,-.35),back=True); warm(6,(-.4,.36,.3)); shoot(out,(.0,-.30,.40),(.0,-.022,.0),50,fstop=8,**kw)
elif n=='doc_agenda':
    tabletop(); lm=mat('tapa','#0d0c0c',.45,tex='noise',scale=160,col2='#161414',bump=.3)
    with rec() as g:
        for s in(-1,1):
            box((.135,.2,.004),(s*.069,0,.003),lm,bevel=.0015); 
            for k in range(5): grid(lambda u,v,k=k:(s*(.001+u*(.128-.0008*k)),(v-.5)*(.19-.0006*k),.006+.0016*k+.011*math.sin(min(1,u*2.4)*math.pi)**.8*(u<.42)*(1-u)+.004*math.sin(u*3.1)),30,4,mat('paper'),thick=.0003)
        def zz(x): u=abs(x)/.128; return .0128+.011*math.sin(min(1,u*2.4)*math.pi)**.8*(u<.42)*(1-u)+.004*math.sin(u*3.1)
        for sg,x0 in((-1,-.118),(1,.020)):
            rr=random.Random(5+sg)
            for k in range(13):
                y=.078-k*.0125; x=x0; end=x0+.095*rr.uniform(.6,1)
                while x<end: L=rr.uniform(.010,.022); q=int(L/.0013)+4; tube([(x+L*i/q,y+.0022*math.sin(i*1.9+rr.random())*rr.uniform(.4,1.4),zz(x+L*i/q)+.0007) for i in range(q)],.00036,mat('ink2','#15130f',.9),res=2); x+=L+.004
        c=(.092,-.062); tube([(c[0]+.017*math.cos(a),c[1]+.017*math.sin(a),zz(c[0])+.0012) for a in [math.radians(110+i*14) for i in range(23)]],.0006,mat('lapiz','#33302c',.7))
        for i in range(17): a=math.radians(100-i*340/17); tube([(c[0]+.011*math.cos(a),c[1]+.011*math.sin(a),zz(c[0])+.0014),(c[0]+.022*math.cos(a),c[1]+.022*math.sin(a),zz(c[0])+.0014)],.00045,mat('lapiz'),smooth=False,res=2)
        tube([(.0,.095,.013),(.004,.0,.016),(-.004,-.09,.013),(.01,-.13,.004)],.0016,mat('red'))
    group(g.objs,(0,0,0),(0,0,-.12)); tube([(.10,.13,.005),(.21,.06,.005)],.0035,mat('gilt'),smooth=False); warm(5,(-.42,.36,.26)); shoot(out,(.02,-.33,.33),(.005,-.004,.005),50,fstop=8,**kw)
elif n=='foto_cambia':
    from figuras import *
    office(P); hs=[]
    def ex(V,H,PP): hs.append((tob(joint(V,'l-hand')),tob(joint(V,'r-hand')),PP[np.unique(BODY)][:,2].min()))
    p=(.35,-.95,0); figura(p,.0,True,.4,0,('#23211d','#161512'),None,'#141311',True,elbow=1.35,fore=.36,both=True,seed=3,extra=ex); l,r,z=hs[0]; c=(l+r)/2; W=abs(l[0]-r[0]); s=(W-.05)/.47
    frame((p[0]+c[0],p[1]+c[1]-.045,c[2]-z+.02),(math.pi/2-.32,0,0),HERE+'/out/foto54g.png' if os.path.exists(HERE+'/out/foto54g.png') else P,w=.32,h=.25,scale=s)
    light('AREA',(p[0]-.7,p[1]-.8,1.75),'#ffbd74',9,.2,(p[0],p[1]-.4,1.1)); light('AREA',(p[0]+.9,p[1]-.3,1.6),'#8fb0c4',9,.3,(p[0],p[1]-.3,1.1)); q=(p[0]+c[0],p[1]+c[1]-.05,c[2]-z+.02); shoot(out,(q[0]-.08,q[1]-.78,q[2]+.30),(q[0],q[1],q[2]+.0),46,fstop=3.5,**kw)
elif n=='tras_fotografia':
    from figuras import *
    office(P,lampw=20); o=light('POINT',(1.35,-1.1,1.0),'#ffab55',900,.03)
    for i,(x,y,mm,h) in enumerate(((-.35,-1.35,1,'bombin'),(-.75,-.78,0,None),(9,0,1,None),(.0,-.72,1,'chistera'),(-1.15,-.42,1,None))): 
        if i!=2: figura((x+.1,y,0),-1.3+.2*i,bool(mm),.4,0,('#23211d','#161512'),h,seed=80+i)
    shoot(out,(.75,1.9,1.6),(-2.9,-.55,1.62),25,**kw)
elif n=='portada':
    materials(); wp=mat('paredh','#2c2016',.8,tex='damask',scale=3.0,col2='#46301f',ramp=(.35,.55),dirt=.5); box((6,14,.05),(0,-3,-.025),mat('floor'),bevel=0); box((1.0,14,.012),(0,-3,.006),mat('burg'),bevel=0)
    for s in(-1,1):
        box((.1,14,3.4),(s*1.25,-3,1.7),wp,bevel=0); box((.06,14,1),(s*1.18,-3,.5),mat('mahogv'),bevel=0); box((.09,14,.06),(s*1.17,-3,1.02),mat('mahog'),bevel=.012)
        for k in range(3): box((.08,.95,2.15),(s*1.18,-1.6-k*2.0,1.07),mat('mahogv'),bevel=.01); box((.1,1.15,2.3),(s*1.2,-1.6-k*2.0,1.12),mat('mahog'),bevel=.01); lathe([(0,0),(.03,.02),(.03,.045),(0,.06)],(s*1.12,-1.25-k*2.0,1.0),mat('brass'),(0,-s*math.pi/2,0))
        box((.75,.1,3.4),(s*.88,.05,1.7),wp,bevel=0)
    box((6,14,.05),(0,-3,3.2),mat('plaster'),bevel=0); box((1.1,.1,1),(0,.05,2.85),wp,bevel=0)
    m=mat('mahogv'); box((1.02,.06,2.25),(0,.0,1.12),m,bevel=.01); 
    for sx in(-1,1):
        for z,h in((.5,.62),(1.55,.9)): box((.36,.04,h),(sx*.23,-.03,z),m,bevel=.03)
        box((.12,.2,2.4),(sx*.57,-.02,1.2),mat('mahog'),bevel=.015)
    box((1.4,.22,.14),(0,-.02,2.42),mat('mahog'),bevel=.02); lathe([(0,0),(.012,.01),(.03,.03),(.033,.05),(0,.066)],(.40,-.04,1.02),mat('brass'),(math.pi/2,0,0)); box((.05,.01,.16),(.40,-.035,.98),mat('brass'),bevel=.003)
    text('17',.30,(0,-.062,1.62),mat('num','#d6a94e',.3,1),(math.pi/2,0,0),'fell',.012); box((.9,.03,.012),(0,-.03,.012),mat('rend','#ffb45e',emit=26),bevel=0)
    # velo negro prendido del dintel, recogido a un lado: deja ver el número
    vm=mat('velo','#060607',.9,alpha=.86,sheen=.35); vf=mat('velo2','#060607',.9,alpha=.5,sheen=.35)
    def veil(s,m,w0,w1,ph,gather=.55,y0=-.16):
        def f(u,v):
            z=2.50-v*2.47; k=1-gather*math.exp(-((z-1.05)/.55)**2); w=(w0+(w1-w0)*v**2)*k; q=u*w; return (s*(.76-q),y0-.035*math.sin(u*31+ph)*(.35+v)-.02*math.sin(u*67+ph+v*3)-.12*v*v,z-.10*u*(1-v)*math.sin(u*3.1))
        grid(f,220,70,m,thick=0)
    veil(-1,vm,.98,.92,0,.72); veil(1,vm,.40,.50,2,.5); veil(-1,vf,1.25,1.05,1.3,.62,-.21)
    tube([(-.85,-.17,2.52),(.85,-.17,2.52)],.012,mat('brass'),smooth=False); tube([(-.80,-.12,1.08),(-.62,-.34,1.02),(-.42,-.30,1.05),(-.45,-.12,1.08)],.014,mat('gilt'))
    gas((-1.18,-1.0,2.1),math.pi/2,60); light('SPOT',(.5,-1.9,2.5),'#ffc27a',95,.05,(.05,0,1.55),26,.9); light('AREA',(-.75,-1.3,2.2),'#ffb060',16,.15,(0,0,1.3)); light('AREA',(0,-6,2.6),'#6f8f8c',26,1.2,(0,0,1)); world((.08,.11,.11),.3)
    shoot(out,(.10,-3.5,1.42),(.0,0,1.38),36,(900,1200),mist=(1.5,9),**kw)
