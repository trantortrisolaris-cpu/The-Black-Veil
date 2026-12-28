from decorado import *
from acto2 import ext,farola,_street
from decorado import _pelo
def tren():
    D=Deco('tren_nocturno',12,(.07,.08,.10),.3); p=D.p; k=dict(m='panel',wains=False,h=2.5); mat('panel','#5a3018',.3,tex='wood',scale=2.2,stretch=(9,9,1),col2='#2d160a',coat=.5,bump=.1); mat('verdet','#12241c',.3,coat=.6)
    D.floor(-60,-60,160,160,'black',-.6); D.floor(5,5,83,72,'floor'); D.floor(3,74,38,98,'pine'); D.floor(83,22,97,70,'iron')
    for x0,y0,x1,y1,g in((5,6,83,6,()),(5,6,5,72,()),(83,6,83,72,((.52,.66),)),(5,72,83,72,()),(5,53,83,53,((.42,.51),(.68,.77))),(47,6,47,53,()),(3,75,38,75,((.62,.8),)),(3,98,38,98,()),(3,75,3,98,()),(38,75,38,98,())): D.m(x0,y0,x1,y1,[(a,b,2.05) for a,b in g],**k)
    D.ceil(5,6,83,72,2.5,'panel'); D.ceil(3,75,38,98,2.5,'pine')
    vn=lambda x,y,r,w=1.0,h=.85,zb=1.0: ventana(p(x,y),r,w,h,zb)
    def ventana(l,r,w,h,zb):
        with rec() as g: box((w,.02,h),(0,-.09,zb+h/2),mat('noche','#0a1016',.05,coat=1),bevel=0); [box((.05,.05,h+.06),(s*w/2,-.1,zb+h/2),mat('brass'),bevel=.008) for s in(-1,1)]; [box((w+.05,.05,.05),(0,-.1,zb+h/2+s*h/2),mat('brass'),bevel=.008) for s in(-1,1)]; [grid(lambda u,v,s=s:(s*(w/2+.1-u*.2),-.14-.025*math.sin(u*24),zb-.05+(h+.2)*v),40,6,mat('velvet'),thick=.004) for s in(-1,1)]
        P(g.objs,l,r)
    [vn(x,6,0,1.1) for x in(38,56,74)]; [vn(x,72,math.pi,1.1) for x in(16,30,46,60,74)]
    # salón
    a=p(26,30); rug((a[0],a[1],0),4.2,3.6,'velvetb'); [(chair((p(x,y)[0],p(x,y)[1],0),r)) for x,y,r in((12,22,.9),(20,44,2.4),(41,18,-.8),(42,44,-2.5),(26,17,.0))]; b=p(33,36); rtable(b,.42,.62); lamp((p(13,40)[0],p(13,40)[1],.62),24,.8); rtable(p(13,40),.32,.6); sofa((p(8.5,31)[0]+.1,p(8.5,31)[1],0),math.pi/2,1.5,'velvet') if 0 else None
    box((.42,.3,.012),(b[0],b[1],.655),mat('prensa','#c4b590',.95),(0,0,.4),bevel=.002); group([*(lambda r:(scribble((-.18,.11),.15,.007,11,.0,.019,seed=2),scribble((.02,.11),.15,.007,11,.0,.019,seed=3),r.objs)[-1])(r)],(b[0],b[1],.664),(0,0,.4)) if 0 else None
    with rec() as g: scribble((-.18,.11),.15,.007,11,.001,.019,seed=2); scribble((.02,.09),.15,.007,9,.001,.019,seed=3); box((.34,.02,.001),(0,.135,0),mat('black'),bevel=0)
    P(g.objs,(b[0],b[1],.662),.4)
    c=p(20,7); box((1.3,.02,.8),(c[0],c[1]-.03,1.55),mat('paper2'),bevel=.002); [box((1.36,.04,.05),(c[0],c[1]-.05,1.55+s*.41),mat('gilt'),bevel=.01) for s in(-1,1)]; [box((.05,.04,.86),(c[0]+s*.66,c[1]-.05,1.55),mat('gilt'),bevel=.01) for s in(-1,1)]
    rr=random.Random(3); [tube([(c[0]-.55+.0*i,c[1]-.05,1.3+.13*i),(c[0]-.1,c[1]-.05,1.45+.06*i),(c[0]+.2,c[1]-.05,1.5+.05*i),(c[0]+.58,c[1]-.05,1.25+.17*i)],.005,mat('black')) for i in range(4)]; [ball(.012,(c[0]-.5+.1*i,c[1]-.052,1.42+.012*i),mat('red'),scale=(1,.3,1),n=8) for i in range(11)]; box((.15,.008,.07),(c[0]+.28,c[1]-.056,1.5),mat('pintura','#3d5a44',.4,coat=.4),(0,.1,0),bevel=.003)
    # compartimento
    a=p(64,30)
    for s in(-1,1):
        x=p(64+s*13.6,30)[0]
        with rec() as g: box((3.4,.62,.18),(0,0,.38),mat('velvetg'),bevel=.05,seg=4); box((3.4,.16,.85),(0,.3,.85),mat('velvetg'),bevel=.05,seg=4); box((3.4,.5,.3),(0,.02,.15),mat('panel'),bevel=.01); [ball(.014,(-1.5+.33*i,.21,.7+.25*j),mat('brass'),n=8) for i in range(10) for j in range(2)]; box((3.4,.4,.03),(0,.16,2.0),mat('brass'),bevel=.005); [box((.6,.3,.26),(-1.1+i*.95,.16,2.15),mat(('leather','burg','pine')[i%3]),bevel=.03) for i in range(3)]
        P(g.objs,(x,a[1]+.0,0),-s*math.pi/2)
    m=p(70,37); box((.62,.42,.2),(m[0],m[1],.62),mat('leather'),(0,0,.25),bevel=.03); [box((.5,.35,.0+.45),(m[0],m[1],.29),mat('pine'),bevel=.01)]; EC=['#b9402f','#2f5a7a','#c9a24a','#3f6a48','#d8cfb4']; [box((.13,.09,.002),(m[0]-.18+.12*(i%4),m[1]-.1+.13*(i//4),.722),mat('et%d'%i,EC[i%5],.8),(0,0,.25+.3*math.sin(i*2)),bevel=0) for i in range(7)]; tube([(m[0]-.02,m[1]-.23,.62),(m[0]+.04,m[1]-.28,.62),(m[0]+.12,m[1]-.2,.62)],.012,mat('brass'))
    # pasillo: pasamanos; furgón
    q0,q1=p(6,70.6),p(82,70.6); tube([(q0[0],q0[1],.92),(q1[0],q1[1],.92)],.016,mat('brass'),smooth=False)
    a=p(15,85); trunk((a[0],a[1],0),.2,.95); trunk((a[0]-.9,a[1]+.3,0),-.2,.8,m='burg'); trunk((a[0]-.1,a[1]+.05,.52),.1,.7,m='velvetb'); [box((.12,.004,.08),(a[0]-.25+.35*i,a[1]-.262-.01*i,.28+.5*(i==2)),mat('paper'),(0,0,.2 if i<2 else .1),bevel=0) for i in range(3)]
    b=p(26,88); paj=mat('paja','#b9974f',.95,tex='noise',scale=70,col2='#7d6330',bump=.8)
    for i,(dx,dy) in enumerate(((0,0),(.75,.15))):
        x,y=b[0]+dx,b[1]+dy; [box((.62,.03,.32),(x,y+s*.22,.16),mat('pine'),bevel=.004) for s in(-1,1)]; [box((.03,.44,.32),(x+s*.3,y,.16),mat('pine'),bevel=.004) for s in(-1,1)]; box((.58,.42,.2),(x,y,.11),paj,bevel=.02); [tube([(x+rr.uniform(-.28,.28),y+rr.uniform(-.2,.2),.2),(x+rr.uniform(-.3,.3),y+rr.uniform(-.22,.22),.26+rr.random()*.08)],.003,paj,res=1) for _ in range(60)]; bottles((x,y+.05,.17),.5,6,i+2,1.3); bottles((x,y-.12,.15),.5,6,i+5,1.3)
    # plataforma y vía
    for y in(23,69): q=p(84,y); tube([(q[0],q[1],1.0),(p(96.5,y)[0],q[1],1.0)],.02,mat('iron'),smooth=False); [cyl(.012,1.0,(q[0]+.2*i,q[1],.5),mat('iron'),n=8) for i in range(8)]
    q=p(96.5,46); [cyl(.012,1.0,(q[0],q[1]-2+.33*i,.5),mat('iron'),n=8) for i in range(13)]; tube([(q[0],p(0,23)[1],1.0),(q[0],p(0,69)[1],1.0)],.02,mat('iron'),smooth=False)
    f=p(93,40); rj=mat('rojo','#ff2a1a',.2,emit=16,ecol='#ff1a0c'); cyl(.13,.3,(q[0]-.1,f[1],1.2),mat('iron')); ball(.1,(q[0]-.2,f[1],1.2),rj,scale=(.5,1,1)); ball(.1,(q[0]+.03,f[1],1.2),rj,scale=(.5,1,1)); lathe([(.14,0),(.05,.1),(0,.12)],(q[0]-.1,f[1],1.35),mat('iron')); light('POINT',(q[0]-.4,f[1],1.2),'#ff3a20',12,.08); light('POINT',(q[0]+.4,f[1],1.2),'#ff3a20',30,.08)
    ri=mat('rail','#8a8f94',.25,1); [box((70,.07,.12),(q[0]+36,q[1]+s*.72,-.35),ri,bevel=0) for s in(-1,1)]; [box((.24,2.3,.1),(q[0]+.8+.65*i,q[1],-.44),mat('trav','#2b2118',.95),bevel=0) for i in range(60)]; box((80,60,.1),(q[0]+42,q[1],-.52),mat('nieve','#5f6a70',1,tex='noise',scale=.5,col2='#3c464b'),bevel=0)
    lz=[light('POINT',(*p(x,y)[:2],2.15),'#ffbf70',w,.1) for x,y,w in((18,24,30),(38,36,30),(64,26,34),(18,62,14),(44,62,14),(70,62,14),(20,86,26))]
    for x,y in((18,24),(38,36),(64,26),(18,62),(44,62),(70,62),(20,86)): q=p(x,y); lathe([(.02,.0),(.09,-.05),(.11,-.16),(.06,-.22),(0,-.23)],(q[0],q[1],2.48),mat('gshade'))
    ma=lambda: pj('marlowe',(p(52.3,27)[0],p(52.3,27)[1],0),math.pi/2-.35,sit=True,elbow=.9); pk=lambda r=math.pi,x=62,y=62,**k_: pj('pike',p(x,y),r,**k_); no=lambda: pj('noakes',p(30,62),1.2,elbow=1.0)
    exterior=lambda: light('AREA',(q[0]+25,q[1],14),'#8fa9b8',2500,14,(q[0]+10,q[1],0))
    D.board(lambda:(ma(),pk(),no()),9); S=D.S
    S('tren_nocturno',(45,50,1.65),(12,22,1.0),21,key=.1); S('en_marcha',(7,50,1.55),(42,20,1.1),21,key=.08,pre=lambda:[figura(p(x,y),r,**{**GRUPO[i],'hatk':None}) for i,(x,y,r) in enumerate(((30,24,.4),(37,30,-.6)))])
    S('mapa_ferroviario',(21,20,1.55),(20.2,7,1.53),34); S('periodico_salon',(34,45,1.35),(33,36,.65),40); S('josiah_marlowe',(66,33,1.25),(53,27,1.0),34,3.5,pre=ma); S('maleta_marlowe',(70.5,46,1.35),(70,37,.65),40)
    S('revisor',(41,60,1.55),(30.5,62,1.38),42,3.5,pre=lambda:(pj('noakes',p(30,62),math.pi/2+.15,elbow=1.0))); S('hombre_bombin',(49,64,1.55),(62,62,1.3),36,pre=lambda:pk(math.pi/2+.35)); S('ventanilla',(44,59,1.5),(46.2,71.5,1.4),34,pre=lambda:[ball(.11,(p(44+4*i,0)[0],p(0,71.2)[1]+.02,1.5),mat('reflejo','#6b5a4a',.6,alpha=.35),scale=(.8,.1,1.15)) for i in range(2)])
    S('equipaje_furgon',(17,94,1.4),(12.5,84.5,.45),28); S('cajas_larkfield',(28,96,1.35),(28.5,87.7,.18),36); S('farol_cola',(85.5,52,1.55),(98,41,1.1),26,key=.12,noceil=True,pre=exterior,mist=(4,40))
    osc=[*lz]
    S('tunel',(43,50,1.5),(16,25,1.0),21,key=0,hide=osc,pre=lambda:([pj(PJ[n] if 0 else dict(GRUPO[i%5],hatk=None,face=False,tone='#0a0a0a',coat=('#0b0b0c','#080808'),hairc='#050505'),(p(x,y)[0],p(x,y)[1],0),r,sit=True) for i,(n,x,y,r) in enumerate((('a',12,22,.9),('a',20,44,2.4),('a',26,17,0),('a',33,22,-.3),('a',10,34,1.3)))],light('AREA',p(24,8,1.5),'#7fa0b5',26,1.6,p(24,40,.8)),light('AREA',p(7,40,1.6),'#5f7f95',14,1.0,p(40,30,.8))))
    S('tras_tunel',(42,49,1.3),(17,25,.6),25,key=.12)
    S('trato_pike',(75,59.5,1.5),(62,62.5,1.25),36,3.5,pre=lambda:(pj(dict(PJ['pike'],hatk=None),p(62,62),math.pi/2-.2,elbow=1.2),box((.26,.18,.012),(p(65.3,60.8)[0],p(65.3,60.8)[1],1.07),mat('paper'),(.3,0,.5),bevel=.002)))
    S('tras_pike',(8,60,1.55),(82,64,1.1),24,key=0,hide=osc,pre=lambda:([light('AREA',p(x,71,1.4),'#b9ccd6',9,1.0,p(x,55,.6),sy=.8) for x in(16,30,46,60,74)],[box((1.0,.01,.8),(p(x,0)[0],p(0,71)[1]+.0,1.42),mat('campo','#aebcc4',1,emit=.7,ecol='#9fb2bd'),bevel=0) for x in(16,30,46,60,74)]))
    def alba():
        [box((1.0,.01,.8),(p(x,0)[0],p(0,6)[1]-.0,1.42),mat('albav','#ffd9a0',1,emit=2.2,ecol='#ffc27a'),bevel=0) for x in(38,56,74)]; light('AREA',p(38,8,1.5),'#ffc98a',90,1.0,p(34,44,.6)); light('AREA',p(16,8,1.8),'#ffc98a',40,1.0,p(24,44,.6))
        [pj(dict(GRUPO[i],hatk=None,extra=_pelo(('#3a2a1e','#3b2115','#6a5a48','#5a2412')[i],'corto' if GRUPO[i]['male'] else 'mono')),(p(x,y)[0],p(x,y)[1],0),r,sit=True,nod=n) for i,(x,y,r,n) in enumerate(((20,40,2.4,.1),(41,18,-.8,-.05),(12,22,.9,.2),(26,17,0,0)))]
    S('final_trueque',(38,49,1.5),(20,24,.95),23,key=.15,pre=alba,hide=lz)
    D.go()
def coche(x0,y=2.6,n=3,luz=True,humo=True):
    for i in range(n):
        x=x0+i*8.6; v=mat('verdet','#12241c',.3,coat=.6); box((8.2,2.6,1.3),(x,y+1.3,.55),v,bevel=.05); box((8.2,2.6,1.0),(x,y+1.3,2.5),v,bevel=.05); box((8.3,2.7,.12),(x,y+1.3,3.05),mat('black'),bevel=.05); [box((8.2,.02,.04),(x,y-.01,z),mat('gilt'),bevel=0) for z in(1.2,1.95)]
        for j in range(9): box((.62,.05,.75),(x-3.6+.9*j,y+.02,1.58),mat('vtren','#ffc06a',.4,emit=2.0,ecol='#ffab4d') if luz else mat('vosc','#0a0d10',.05,coat=1),bevel=0); box((.1,.1,.8),(x-3.15+.9*j,y+.02,1.58),v,bevel=0)
        [light('AREA',(x+s*2,y-.25,1.6),'#ffab4d',60,.8,(x+s*2,y-4,0)) for s in(-1,1)]
    x=x0-6.2; i=mat('locom','#0f1512',.25,coat=.8); cyl(.85,4.6,(x,y+1.3,1.25),i,(0,math.pi/2,0)); cyl(.2,1.0,(x-1.6,y+1.3,2.5),i,r2=.28); lathe([(.35,0),(.3,.3),(0,.45)],(x,y+1.3,2.0),mat('brass')); box((1.5,2.5,2.2),(x+2.6,y+1.3,1.9),i,bevel=.05); [tube([(x-1.4+1.5*k+.72*math.cos(t),y-.02,-.2+.72*math.sin(t)) for t in [q*.35 for q in range(19)]],.06,i) for k in range(3)]; ball(.16,(x-2.45,y+1.3,1.7),mat('flame')); light('SPOT',(x-2.6,y+1.3,1.7),'#ffe0a0',900,.2,(x-12,y+1,0),40)
    va=mat('vapor','#c9d2d6',1,alpha=.10); rr=random.Random(4); [ball(rr.uniform(.4,1.3),(x-1.6+rr.uniform(-1.5,5),y+rr.uniform(-1.0,1.6),rr.uniform(-.6,.8) if q%2 else rr.uniform(3,6)),va,n=10) for q in range(26 if humo else 0)]
def trenext():
    D=ext('ext_tren',30,(.10,.14,.17),.5); st=mat('anden','#5c574c',.7,tex='noise',scale=4,col2='#3e3a33',dirt=.4); box((200,60,.1),(0,0,-1.1),mat('soil'),bevel=0)
    def anden():
        box((60,6,1.0),(0,-.6,-.52),st,bevel=.03); coche(-3)
        for x in(-9,-3,3,9): lathe([(.14,0),(.14,.3),(.07,.4),(.06,3.6),(.2,3.9)],(x,-2.8,0),mat('iron')); tube([(x,-2.8,3.4),(x,-1.6,4.0),(x,.6,4.1)],.05,mat('iron')); lathe([(.0,.0),(.12,-.06),(.14,-.2),(.07,-.28),(0,-.29)],(x,-1.2,3.7),mat('gshade')); light('POINT',(x,-1.2,3.3),'#ffcf8a',60,.12)
        box((60,4.6,.08),(0,-1.2,4.3),mat('iron'),bevel=0); light('AREA',(0,-14,6),'#7f9db0',160,8,(0,0,0))
    D.S('acto3',(9.5,-3.6,1.7),(-7,2.6,1.7),26,key=0,pre=lambda:(anden(),[box((1.9,.5,.06),(-1+5*i,-3.2,.46),mat('mahog'),bevel=.01) for i in range(2)]),mist=(8,36))
    D.S('anden_noche',(-7.5,-4.6,1.6),(3,1.8,1.45),30,key=0,pre=lambda:(anden(),[figura((x,y,0),r,**{**GRUPO[i],'bag':'#2b1a10' if i in(0,2) else None}) for i,(x,y,r) in enumerate(((-3.6,-1.4,2.9),(-2.6,-1.0,3.2),(-1.5,-1.5,3.4),(-.6,-.8,3.0)))]),mist=(6,30))
    def todos():
        anden(); E=[('#6b5a38','#4b3f28',1,'chistera'),('#7c7360','#5f5745',0,None),('#1d232c','#12161c',1,'gorra'),('#b5ab95','#958b74',0,None),('#3a1218','#260b10',0,None),('#4a4a4c','#323234',1,'bombin'),('#2f4a3a','#1f3226',0,None),('#5a4026','#3a2816',1,'hongo_blando')]; rr=random.Random(8)
        [figura((-6.5+k*.95+rr.uniform(-.2,.2),-1.0-1.1*(k%3)+rr.uniform(-.2,.2),0),rr.uniform(-.9,.9),bool(E[k%8][2]),rr.random(),rr.uniform(-.3,.5),E[k%8][:2],E[k%8][3],seed=90+k,elbow=rr.choice((0,.3,1.0)),hairc=rr.choice(('#2a1c12','#8b8478','#4a3220')),bag='#2b1a10' if k%4==0 else None) for k in range(13)]
        light('AREA',(12,-26,9),'#ffc98a',5200,9,(0,0,1)); world((.62,.50,.42),.7)
    D.S('final_lista',(-5.5,-6.8,1.7),(1.5,-.2,1.3),28,key=0,pre=todos,mist=(8,40))
    def halt():
        box((9,2.6,.9),(0,-1,-.5),mat('pine'),bevel=.02); [box((.12,2.6,.02),(-4.4+.3*i,-1,-.04),mat('black'),bevel=0) for i in range(0)]; [cyl(.05,2.6,(x,.1,1.2),mat('pine')) for x in(-1.6,1.6)]; box((3.6,.06,.62),(0,.05,2.2),mat('letrero','#b9b09a',.8,tex='noise',scale=6,col2='#6e6756',dirt=.6),bevel=.01); [box((.05+.05*(i%3),.01,.05+.16*((i*7)%3)/2),(-1.3+.22*i,.01,2.2),mat('letra','#4b463a',.9),bevel=0) for i in range(12)]; farola(2.9,-.4,150,2.6); [tree((x,y,-1),h,i) for i,(x,y,h) in enumerate(((-7,7,8),(-3,10,9),(5,9,8),(9,6,9),(1,13,10)))]; box((160,80,.1),(0,30,-1.0),mat('grass'),bevel=0); light('AREA',(-10,25,14),'#8fa9b8',2600,12,(0,0,0)); [figura((x,y,-.05),r,**GRUPO[i]) for i,(x,y,r) in enumerate(((-2.4,-1.3,2.8),(-1.5,-.9,3.1),(-.6,-1.4,3.3)))]
    D.S('hollow_halt',(1.6,-9,1.5),(-.2,0,1.35),34,key=0,pre=halt,mist=(5,24)); D.go()
def mansion(y=3.6,luces=0,z=0,ex=True):
    """La casa de la fotografía, fachada en y."""
    st=mat('casa','#a89f8a',.9,tex='noise',scale=3,col2='#857c68',dirt=.4); tj=mat('tejado','#3b3833',.9); on=mat('vcasa','#ffc06a',.4,emit=1.6,ecol='#ffab4d'); off=mat('vid','#0c0d0e',.08,coat=1); dy=y-3.6
    with rec() as g:
        box((15,5,6.4),(0,6.5,3.2),st,bevel=.03); grid(lambda u,v:((u-.5)*(16-5*v),3.9+2.6*v,6.4+2.4*v),2,2,tj,smooth=False); box((4,5.4,7),(0,6.4,3.5),st,bevel=.03); grid(lambda u,v:((u-.5)*4.4*(1-v),3.6,7+1.3*v),2,2,st,smooth=False); box((15.4,5.4,.2),(0,6.5,6.4),st,bevel=.04)
        for i in range(9):
            x=-6.4+i*1.6; yy=3.98 if abs(x)>2 else 3.68
            for zz in(1.9,4.8):
                if i==4 and zz<3: continue
                box((.85,.1,1.7),(x,yy,zz),on if (i*3+int(zz))%10<luces else off,bevel=0); [box((1.05,.2,.12),(x,yy-.05,zz+s*.92),mat('white'),bevel=.01) for s in(-1,1)]; box((.05,.14,1.7),(x,yy-.03,zz),mat('white'),bevel=0); box((.85,.14,.05),(x,yy-.03,zz),mat('white'),bevel=0)
        box((1.2,.1,2.6),(0,3.68,1.3),on if luces>3 else off,bevel=0); [cyl(.18,2.9,(s*1.0,3.0,1.45),st) for s in(-1,1)]; box((2.7,1.2,.3),(0,3.1,3.0),st,bevel=.03); [box((.9,.9,1.9),(x,7,8.6),st,bevel=.03) for x in(-5,-2.6,2.6,5)]
        rr=random.Random(5); hj=mat('hiedra','#2f3626',.9,tex='noise',scale=20,col2='#1b2016'); [ball(rr.uniform(.08,.2),(-7.4+3.4*rr.random()**1.6,3.95,rr.uniform(0,6.2)*rr.random()**.4),hj,scale=(1,.4,1),n=5) for i in range(260)]
        if ex: [box((7.5-.0*i,.8,.25*(3-i)),(0,2.9-.8*i-.4,.125*(3-i)),st,bevel=.01) for i in range(3)]
    return group(g.objs,(0,dy,z))
def ashcombe():
    D=Deco('ashcombe_hollow',26,(.08,.09,.10),.3); p=D.p; mat('papelb','#4a1520',.7,tex='damask',scale=2.6,col2='#6a2430',ramp=(.35,.55),dirt=.35); mat('papelo','#4a4126',.75,tex='damask',scale=2.8,col2='#64592f',ramp=(.35,.55),dirt=.5); mat('papelv','#1c3327',.75,tex='damask',scale=3.2,col2='#2d4c39',ramp=(.35,.55),dirt=.5); mat('sueloo','#2a1c20',.5,tex='wood',scale=1.5,stretch=(14,1,1),col2='#170f12',bump=.3,coat=.2)
    D.floor(-15,-15,115,115,'grass',-.05); D.floor(2,24.5,97,86,'floor'); D.floor(14,4,86,23,'sueloo'); D.floor(70,25,97,53,'stoned',.004); D.floor(38,56,62,86,'marmol' if 0 else 'losab',.004) if 0 else None
    mat('ajed','#b5ae9e',.2,tex='brick',scale=1.6,col2='#1d1c1c',ramp=(0,1),mortar=0,coat=.6); a=p(50,71); [box((.66,.66,.01),(a[0]-3+.66*i+.33,a[1]-2.6+.66*j,.006),mat('lb','#b5ae9e',.2,coat=.6) if (i+j)%2 else mat('ln','#1d1c1c',.2,coat=.6),bevel=0) for i in range(9) for j in range(9)]
    for x0,y0,x1,y1,g,m in((3,86,97,86,((.47,.53),),'papelo'),(3,24,3,86,(),'papelo'),(97,24,97,86,(),'papelv'),(3,24,97,24,(),'papelb'),(3,55,97,55,((.13,.19),(.47,.53),(.83,.89)),'papelo'),(37.5,55,37.5,86,((.4,.6),),'papelo'),(63,55,63,86,((.4,.6),),'papelv'),(34,24,34,55,((.45,.65),),'papelb'),(67,24,67,55,((.45,.65),),'papelb'),(14,3,86,3,(),'papelb'),(14,3,14,24,(),'papelb'),(86,3,86,24,(),'papelb')): D.m(x0,y0,x1,y1,g,m=m,h=3.2)
    D.ceil(3,24,97,86,3.2); D.ceil(14,3,86,24,3.2)
    # verja y camino
    box((3.0,8,.02),(0,p(50,96)[1],.0),mat('gravac','#6d685a',1,tex='noise',scale=30,col2='#4d493e',bump=.5),bevel=0); gate((p(50,94)[0],p(50,94)[1],0),0,3.0,2.6,.9); b=p(59,92); box((.36,.3,.5),(b[0],b[1],1.0),mat('iron'),bevel=.03); cyl(.04,1.0,(b[0],b[1],.4),mat('iron')); [box((.18,.008,.11),(b[0]-.05+.03*i,b[1]-.16-.008*i,1.16+.03*i),mat('paper'),(.4,.2*i-.3,0),bevel=0) for i in range(5)]; [box((.18,.11,.004),(b[0]-.3+.17*i,b[1]-.35+.06*(i%2),.01),mat('paper'),(0,0,i),bevel=0) for i in range(4)]
    [tree((p(x,y)[0],p(x,y)[1],0),6,i) for i,(x,y) in enumerate(((4,95),(20,97),(82,96),(96,93)))]
    # vestíbulo
    c=p(45,66); lectern((c[0],c[1],0),-.3); tube([(c[0]+.32,c[1]-.1,1.18),(c[0]+.42,c[1]+.12,1.36)],.006,mat('pluma','#7a5a38',.8),smooth=False); stairs((p(57.5,64.5)[0],p(57.5,64.5)[1],0),0,9,1.7); fp=fireplace(p(38.6,75)[0],p(38.6,75)[1]); fp.rotation_euler=(0,0,math.pi/2)
    def fuego(x,y,p_=60,r=0): 
        rr=random.Random(3); [ball(rr.uniform(.03,.07),(x+rr.uniform(-.1,.1),y+rr.uniform(-.2,.2),.18+rr.random()*.2),mat('llama%d'%(i%2),'#ffb347',emit=30 if i%2 else 14,ecol='#ff8a2a'),scale=(.6,.6,2),n=8) for i in range(16)]; light('POINT',(x+r*.45,y,.6),'#ff8a3a',p_,.2)
    fuego(p(38.6,75)[0]+.05,p(38.6,75)[1],70,1)
    [portrait((p(x,85.2)[0],p(x,85.2)[1],1.75),math.pi,.9,1.2,cover=True,half=(i==1)) for i,x in enumerate((57,60.5,42))] ; portrait((p(62.4,75)[0],p(62.4,75)[1],1.75),-math.pi/2,1.0,1.35,'personajes/finch',cover=True,half=True); portrait((p(62.4,80.5)[0],p(62.4,80.5)[1],1.75),-math.pi/2,.8,1.1,cover=True); chandelier((*p(49,71)[:2],3.2),70)
    # música
    a=p(20,72); rug((a[0],a[1],0),4.6,3.4,'burg'); g_=p(14,66); rtable(g_,.42,.7); gramophone((g_[0],g_[1],.72),.6,1.15); q=p(25,81)
    with rec() as g: box((1.5,.6,.95),(0,.15,.48),mat('mahogv'),bevel=.02); box((1.5,.32,.5),(0,.28,1.2),mat('mahogv'),bevel=.02); box((1.56,.4,.05),(0,.27,1.47),mat('mahog'),bevel=.012); box((1.36,.2,.05),(0,-.22,.72),mat('mahog'),bevel=.01); box((1.24,.14,.02),(0,-.23,.755),mat('ivory'),bevel=0); [box((.002,.14,.004),(-.62+i*1.24/36,-.23,.767),mat('black'),bevel=0) for i in range(37)]; [box((.016,.085,.018),(-.62+(i+1)*1.24/36,-.205,.772),mat('black'),bevel=.002) for i in range(36) if i%7 not in(2,6)]; [box((.22,.004,.29),(-.12+.24*i,.09,1.16),mat('paper'),(-.12,0,0),bevel=0) for i in range(2)]; [scribble((-.21+.24*i,0),.17,.006,1,0,seed=i) for i in range(0)]; [tube([(s*.6,-.02,1.25),(s*.6,-.12,1.25)],.01,mat('brass'),smooth=False) for s in(-1,1)]; [cyl(.011,.13,(s*.6,-.12,1.32),mat('wax')) for s in(-1,1)]; [ball(.007,(s*.6,-.12,1.4),mat('flame'),scale=(.7,.7,2)) for s in(-1,1)]; [[tube([(-.21+.24*i,.083-.001*k*0,1.05+.05*k),(-.03+.24*i,.083,1.05+.05*k)],.0012,mat('black'),smooth=False,res=1) for k in range(5)] for i in range(2)]
    P(g.objs,(q[0],q[1]-.2,0),math.pi); light('POINT',(q[0],q[1]+.35,1.55),'#ffa84a',10,.05); box((.8,.34,.07),(q[0],q[1]+.6,.47),mat('leather'),bevel=.03); [seat((p(x,y)[0],p(x,y)[1],0),r) for x,y,r in((9,78,1.6),(30,64,-.6),(33,72,-1.5))]; [gwindow(p(3.4,y),math.pi/2,moon=20,curt='velvetb') for y in(63,77)]
    # biblioteca
    [bookcase((p(96.2,y)[0],p(96.2,y)[1],0),-math.pi/2,1.9,2.7,i) for i,y in enumerate((60,69.5,81))]; [bookcase((p(x,56.4)[0],p(x,56.4)[1],0),0,1.9,2.7,i+7) for i,x in enumerate((70,78,93))]; a=p(77,66); lectern((a[0],a[1],0),0,False)
    with rec() as g:
        box((.5,.36,.02),(0,0,.0),mat('paper2'),bevel=.004); [tube([(.12*math.cos(1.9+i*.31),.12*math.sin(1.9+i*.31),.012),(.15*math.cos(1.9+i*.31),.15*math.sin(1.9+i*.31),.012)],.0022,mat('inkline'),smooth=False) for i in range(17)]; tube([(.135*math.cos(2+t*.255),.135*math.sin(2+t*.255),.0125) for t in range(20)],.0016,mat('inkline')); scribble((-.22,-.02),.08,.006,5,.012,.02,seed=5)
    e=group(g.objs,(a[0],a[1]-.01,1.115),(.35,0,0)); b=p(87,79); table((b[0],b[1],0),0,1.7,.9,.77); lamp((b[0]+.6,b[1]+.2,.775),60)
    with rec() as g: [grid(lambda u,v,s=s:(s*(.002+u*.22),(v-.5)*.34,.012+.03*math.sin(min(1,u*2)*math.pi/2)*(1-u*.7)),20,4,mat('paper'),thick=.002) for s in(-1,1)]; [scribble((-.2+.055*q+(.03 if q>3 else 0),.13),.035,.006,13,.046,.018,seed=q+3) for q in(0,1,2,4,5,6)]
    P(g.objs,(b[0]-.1,b[1],.78),.1); chair((p(72,80)[0],p(72,80)[1],0),1.8); seat((b[0]-.1,b[1]-.8,0),math.pi)
    # galería
    IM=['investigadores/reed','personajes/lady_margaret','investigadores/holloway','personajes/hargreaves','investigadores/shaw','personajes/bell','investigadores/ashcombe','personajes/wren']; a=p(66,38) if 0 else None
    w=p(56,24.8); photowall((w[0],w[1],1.7),0,3.6,1.6,8,4,['/home/user/the-black-veil/src/assets/art/privadas/foto_otros.webp']+IM,4,empty=(9,18)); w=p(41,24.8); photowall((w[0],w[1],1.7),0,2.6,1.5,6,4,IM,6,empty=(7,))
    a=p(46,39); table((a[0],a[1],0),0,1.0,.6,.8); box((.42,.34,.1),(a[0],a[1],.85),mat('laca','#0b0908',.12,coat=1),bevel=.01); box((.42,.02,.36),(a[0],a[1]+.17,1.06),mat('laca'),(-.2,0,0),bevel=.006); box((.34,.26,.006),(a[0],a[1],.905),mat('placac','#1b2226',.03,coat=1,tex='noise',scale=9,col2='#39444a'),bevel=0); rug((p(50,44)[0],p(50,44)[1],0),5.4,2.2,'burg'); sofa((p(56,51)[0],p(56,51)[1],0),math.pi,1.6)
    # dormitorios
    for i in range(6): a=p(6.8+i*4.6,34); bed((a[0],a[1],0),0,True,0); box((.16,.003,.1),(a[0],a[1]-1.0,.95),mat('paper'),(-.1,0,0),bevel=0); scribble((a[0]-.06,0),.1,.02,1,0,seed=i) if 0 else None; ball(.03,(a[0]+.1,a[1]+.6,.7),mat('lavanda','#7d6fa0',.9),scale=(2,.6,.5),n=8)
    [gwindow(p(x,25.3),0,moon=14,w=.8,curt=None) for x in(9.1,18.3,27.5)]; [candle((p(x,28)[0],p(x,28)[1],.0),.2,5) for x in(4.6,32)]
    # sótano
    for i in range(3): [ball(.32,(p(72+3*i,28)[0],p(72+3*i,28)[1],.36),mat('pine'),scale=(1,1,1.25),n=16)]
    x,y,_=p(83,33); box((3.0,.35,2.7),(x,y,1.35),mat('ladn','#8a4a34',.9,tex='brick',scale=4.2,col2='#b9ab92',ramp=(0,1),mortar=.03,rot=(math.pi/2,0,0),bump=.5,dirt=.15),bevel=.01); [box((.9,.5,3.1),(x+s*1.95,y,1.55),mat('stoned'),bevel=.02) for s in(-1,1)]; box((4.8,.5,.5),(x,y,2.95),mat('stoned'),bevel=.02); [box((.22,.1,.075),(x+1.4+rr_.uniform(-.4,.6),y-.6+rr_.uniform(-.3,.2),.04+.08*(i%3)),mat('ladn'),(0,0,rr_.uniform(-1,1)),bevel=.004) for rr_ in [random.Random(5)] for i in range(12)]; box((.36,.02,.2),(x-.9,y-.7,.02),mat('iron'),bevel=.004); quinque((x-1.3,y-.9,.0),30,1.2); crates((p(92,46)[0],p(92,46)[1],0),4,4)
    # pasillo oculto
    rug((0,p(50,14)[1],0),17,1.5,'burg'); [gas((p(x,4)[0],p(x,4)[1],2.0),0,14) for x in(22,38,52,80)]; [gdoor((p(x,4.0)[0],p(x,4.0)[1],0),0,num=str(n)) for x,n in((30,13),(45,14),(59,15),(74,16))]
    pv=p(66,4)
    def silueta(): 
        c_=mat('trazo','#c9b06a',.6,emit=.5,ecol='#c9a050'); [tube([(pv[0]+s*.48,pv[1]-.1,0),(pv[0]+s*.48,pv[1]-.1,2.15)],.006,c_,smooth=False) for s in(-1,1)]; tube([(pv[0]-.48,pv[1]-.1,2.15),(pv[0]+.48,pv[1]-.1,2.15)],.006,c_,smooth=False)
    lz=[light('POINT',(*p(x,y)[:2],2.6),'#ffb765',w,.15) for x,y,w in((18,68,60),(80,70,60),(50,40,60),(18,44,40),(83,46,30))]
    fi=lambda x=50,y=60,r=0,**k_: (pj('finch',p(x,y),r,elbow=1.1,**k_))
    fuera=lambda:light('AREA',p(50,115,10),'#8fa9b8',800,8,p(50,92))
    D.board(lambda:(fi(),silueta(),fuera()),6); S=D.S
    S('ashcombe_hollow',(48,85,1.7),(54,58,1.4),22,key=.1); S('casa_despierta',(61,84,1.65),(42,63,1.25),22,key=.12,pre=lambda:fi(48,62,-.3))
    S('buzon_casa',(60.5,99,1.5),(58.8,92,1.0),38,pre=fuera,noceil=True,keycol='#cfdde4',mist=(3,20)); S('registro_huespedes',(44.5,72,1.7),(45,66,1.12),42); S('retratos_cubiertos',(52,75,1.65),(62.4,76.5,1.7),30); S('mrs_finch',(49.5,68,1.5),(50.1,60,1.35),40,3.5,pre=lambda:(fi(50,60,.05),candle((p(50,60)[0]-.30,p(50,60)[1]-.5,.98),.12,1.6)))
    S('gramofono',(18.5,72,1.55),(14,65.5,1.1),36); S('piano_casa',(24,72,1.55),(25,81.5,1.05),32) if 0 else S('piano_casa',(26.6,87.4 if 0 else 73,1.5),(25,81.5,1.0),32)
    S('libro_procedimiento',(77,70.5,1.7),(77,66,1.11),42); S('libro_salarios',(82,83,1.3),(86.7,79,.79),36); S('placa_cristal',(45,44,1.5),(46,39,.92),40); S('fotos_familia',(55,37,1.65),(55.5,24.8,1.65),30); S('camas_preparadas',(33,42,1.75),(12,33,.5),26); S('muro_tapiado',(74,52,1.65),(83.6,33.5,1.15),22); S('puerta_ausente',(63,14,1.6),(66.2,4,1.15),32,pre=silueta)
    S('tras_cena',(47,80,1.5),(57.5,62,1.7),26,key=.1); S('pasillo_nuevo',(15,14.5,1.6),(85,13.5,1.2),22,key=.05,mist=(6,24))
    def puerta(op=0,mitad=True):
        a_=mat('pverde','#1f4a33',.3,coat=.5); b_=mat('pburd','#5a1822',.3,coat=.5)
        with rec() as g:
            with rec() as d: [box((.46,.05,2.1),(.23+.46*i,0,1.05),(a_,b_)[i],bevel=.006) for i in(0,1)]; [box((.3,.02,h),(.23+.46*i,-.03,z),(a_,b_)[i],bevel=.02) for i in(0,1) for z,h in((.5,.62),(1.45,.8))]; ball(.034,(.84,-.07,1.02),mat('porc')); text('1',.18,(.38,-.045,1.55),mat('white'),(math.pi/2,0,0),'garamond',.004); text('7',.18,(.54,-.045,1.55),mat('brass'),(math.pi/2,0,0),'garamond',.006)
            group(d.objs,(-.46,0,0),(0,0,op)); [box((.1,.16,2.2),(s*.51,0,1.1),(a_,b_)[(s+1)//2],bevel=.01) for s in(-1,1)]; box((1.14,.18,.12),(0,0,2.24),mat('mahogv'),bevel=.01)
        return P(g.objs,(pv[0],pv[1]-.12,0))
    S('la_puerta',(65.5,21.5,1.5),(66,4,1.25),30,key=.35,pre=lambda:(puerta(),figura((pv[0]-.85,pv[1]-1.7,0),math.pi-.2,**GRUPO[0]),figura((pv[0]+.8,pv[1]-1.8,0),math.pi+.2,**GRUPO[1])))
    def abierta(): puerta(1.9); box((.94,.02,2.1),(pv[0],pv[1]-.09,1.05),mat('sepia','#ffd28a',1,emit=2.6,ecol='#e8a850'),bevel=0); light('AREA',(pv[0],pv[1]-.35,1.1),'#ffc26a',150,.9,(pv[0],pv[1]-4,.4),sy=2)
    S('umbral_abierto',(58,17,1.55),(66.4,4,1.1),30,key=.05,pre=abierta)
    D.go()
def ashext():
    D=ext('ext_ashcombe',40,(.10,.14,.17),.5); 
    def verja():
        ground(120,120,'grass',0,0,30); box((3.2,40,.04),(0,12,.0),mat('gravac','#6d685a',1,tex='noise',scale=30,col2='#4d493e',bump=.5),bevel=0); mansion(26,7); gate((0,0,0),0,3.6,3.0,.5); i=mat('iron'); tube([(-1.8,0,3.0),(-1.2,0,3.7),(0,0,4.05),(1.2,0,3.7),(1.8,0,3.0)],.03,i)
        ball(.22,(-.1,0,4.42),i,scale=(1.7,.5,.9)); tube([(.2,0,4.5),(.36,0,4.75)],.07,i); ball(.08,(.45,0,4.82),i,scale=(1.5,.6,.8)); [tube([(-.35+.16*k+.12*(k>1),0,4.35),(-.36+.16*k+.12*(k>1),0,4.02)],.02,i,smooth=False) for k in range(4)]; [tube([(.38,0,4.88),(.36+s*.16,0,5.1),(.34+s*.3,0,5.3)],.014,i) for s in(-1,1)]; [box((18,.3,1.6),(s*11.4,0,.8),mat('stone'),bevel=.02) for s in(-1,1)]; [tree((x,y,0),h,j) for j,(x,y,h) in enumerate(((-7,6,8),(7,5,9),(-10,14,10),(11,15,9)))]; light('AREA',(-12,34,20),'#8fa9b8',5200,14,(0,5,0)); light('POINT',(0,23,2.5),'#ffab4d',900,1); [figura((x,y,0),math.pi+r,**GRUPO[q]) for q,(x,y,r) in enumerate(((-1.1,-3.2,.1),(-.3,-2.8,0),(.6,-3.1,-.1),(1.3,-2.6,-.15)))]
    D.S('ante_la_verja',(.6,-10.5,1.6),(0,3,2.9),33,key=0,pre=verja,mist=(8,44))
    def mesa():
        M(); D.techo=[]; wall(-3.5,-8,-3.5,6,'papelv2' if 0 else 'paperw'); wall(3.5,6,3.5,-8,'paperw'); wall(-3.5,6,3.5,6,'paperw'); ground(8,16); box((7.2,14.4,.05),(0,-1,3.05),mat('plaster'),bevel=0); box((1.5,9.4,.05),(0,0,.77),mat('mahog')); box((1.7,9.6,.012),(0,0,.80),mat('linen')); [grid(lambda u,v,s=s:(s*(.85+.02*math.sin(u*60)),(u-.5)*9.6,.8-.35*v),90,4,mat('linen')) for s in(-1,1)]
        for i in range(18):
            s=-1 if i<9 else 1; y=-4.1+1.02*(i%9); lathe([(0,0),(.07,0),(.13,.02),(.135,.024),(.07,.01),(0,.01)],(s*.6,y,.808),mat('porc')); lathe([(.05,.012),(.1,.045),(.105,.045),(.055,.016)],(s*.6,y,.808),mat('porc')); cyl(.09,.004,(s*.6,y,.845),mat('sopa','#8a5a20',.1,coat=1)); seat((s*1.15,y,0),s*-math.pi/2+math.pi); lathe([(0,0),(.03,0),(.005,.01),(.005,.075),(.034,.12),(.036,.16),(.033,.16),(0,.1)],(s*.42,y+.2,.81),mat('glass'),n=16); [box((.012,.18,.004),(s*.6,y+q*.18,.81),mat('silver'),(0,0,s*math.pi/2),bevel=0) for q in(-1,1)]; [grid(lambda u,v,k=k:(s*.6+(u-.5)*.03*(1+2*v)+.02*math.sin(v*5+k),y+.02*math.sin(v*4+k),.86+.22*v),5,12,mat('steam')) for k in range(2)]
        [candelabra((0,y,.81),26,.5) for y in(-2.6,.4,3.4)]; portrait((0,5.85,1.9),0,1.1,1.4,cover=True); [gas((s*3.35,y,2.0),-s*math.pi/2,14) for s in(-1,1) for y in(-2,3)]
    D.S('mesa_dieciocho',(1.25,-6.9,1.75),(-.1,1.5,.8),25,key=.06,pre=mesa,mist=(4,18)); D.go()
if __name__=='__main__': main(dict(tren_nocturno=tren,trenext=trenext,ashcombe_hollow=ashcombe,ashext=ashext))
