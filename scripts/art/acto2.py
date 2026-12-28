from decorado import *
def casos():
    D=Deco('casos_especiales',16); p=D.p; k=dict(m='brick',wains=False)
    D.floor(2,2,98,98,'stoned'); [D.m(*w,**k) for w in((3,4,97,4),(97,4,97,96),(3,96,97,96),(3,4,3,96))]; D.ceil(2,2,98,98)
    # arcos y pilares
    for x in(20,45,70): 
        for y in(47,): x_,y_,_=p(x,y); box((.45,.45,3),(x_,y_,1.5),mat('brick'),bevel=.01)
    # escalera de caracol
    x,y,_=p(12,78); cyl(.06,3.2,(x,y,1.6),mat('iron'))
    for i in range(16): a=i*.42; box((.95,.3,.04),(x+.5*math.cos(a),y+.5*math.sin(a),.1+i*.19),mat('iron'),(0,0,a),bevel=.004); tube([(x+.95*math.cos(a),y+.95*math.sin(a),.1+i*.19),(x+.95*math.cos(a),y+.95*math.sin(a),1.0+i*.19)],.01,mat('iron'),smooth=False)
    tube([(x+.95*math.cos(i*.21),y+.95*math.sin(i*.21),1.0+i*.095) for i in range(32)],.018,mat('iron'))
    # estanterías: tres filas dobles
    for i,xx in enumerate((24,38,53)):
        for q in(-1,1):
            a=p(xx,22); [shelf((a[0]+q*.17,a[1]+t*1.32,0),q*math.pi/2,1.3,2.3,('cajas','libros')[(i+t+q)%2],seed=i*5+t,m='pine') for t in(-1,0,1)]
    # carpetas señaladas
    a=p(24,20); [box((.03,.26,.34),(a[0]+.36,a[1]-.2+.05*j,1.2),mat('gris','#6f7276',.9,tex='paper',scale=12,col2='#54575a'),bevel=.002) for j in range(0)]
    # jaula
    im=mat('iron'); 
    for (x0,y0,x1,y1) in((70,6,70,45),(70,45,96,45)):
        A,B=p(x0,y0),p(x1,y1); L=math.hypot(B[0]-A[0],B[1]-A[1]); n=int(L/.13)
        for j in range(n+1): t=j/n; cyl(.007,2.4,(A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,1.2),im,n=6)
        for z in(.05,.8,1.6,2.4): tube([(A[0],A[1],z),(B[0],B[1],z)],.018,im,smooth=False,res=2)
    a=p(80,12); table((a[0],a[1],0),0,2.6,.7,.8,'pine'); a=p(92,24); shelf((a[0]+.3,a[1],0),math.pi/2*-1,2.2,2.1,'cajas',9,m='pine'); a=p(86,36); table((a[0],a[1],0),0,1.2,.7,.75,'pine')
    a=p(79,20); table((a[0],a[1],0),0,.9,.6,.8,'pine'); cup((a[0],a[1],.8),True,1.25); lathe([(0,0),(.012,0),(.014,.003),(0,.005)],(a[0]+.02,a[1]-.09,.803),mat('lacre','#7a1420',.3,coat=.5)); tube([(a[0]-.09,a[1]-.05,.80),(a[0],a[1]-.08,.86),(a[0]+.09,a[1]-.04,.80)],.003,mat('red'))
    a=p(86,34); box((.5,.36,.2),(a[0],a[1],.86),mat('carton','#8a6f48',.95,tex='paper',scale=9,col2='#6a5434'),(0,0,.2),bevel=.005); papers((a[0],a[1]+.02,.965),5,3,.12); [tube([(a[0]+.33+.03*math.cos(q),a[1]-.1+.03*math.sin(q),.757) for q in [i*.5 for i in range(14)]],.002,mat('brass'))]; [box((.018,.07,.004),(a[0]+.33+.02*j,a[1]-.18-.01*j,.757),mat('brass'),(0,0,.3*j-.3),bevel=.001) for j in range(4)]
    # mostrador
    a=p(33,66); box((.8,3.6,1.02),(a[0]+.45,a[1]-.3,.51),mat('mahogv'),bevel=.01); box((.95,3.75,.05),(a[0]+.45,a[1]-.3,1.04),mat('mahog'),bevel=.012); [box((.02,.8,.7),(a[0]+.04,a[1]-1.6+j*.88,.5),mat('mahog'),bevel=.015) for j in range(4)]
    b=p(38,72); lectern((b[0],b[1],-.02),-math.pi/2) if 0 else None
    with rec() as g:
        for s in(-1,1): grid(lambda u,v,s=s:(s*(.002+u*.22),(v-.5)*.34,.012+.03*math.sin(min(1,u*2)*math.pi/2)*(1-u*.7)),20,4,mat('paper'),thick=.002)
        for q in range(4): scribble((-.2+.05*q+(.13 if q>1 else 0),.13),.045,.006,13,.046,.018,seed=q+3)
    P(g.objs,(b[0]-.55,b[1]+.0,1.07),-math.pi/2); quinque((a[0]+.5,a[1]+.9,1.065),26,1.2); lathe([(0,0),(.04,0),(.042,.09),(.04,.09),(.038,.005)],(a[0]+.45,a[1]+.45,1.065),mat('hojalata','#8e9296',.35,1,tex='noise',scale=20,col2='#5f6366')); [cyl(.03,.008,(a[0]+.3+.03*j,a[1]+.55+.02*j,1.07+.008*j),mat('galleta','#b98a4c',.9),n=14) for j in range(4)]
    # mesa de lectura
    a=p(58,74); table((a[0],a[1],0),0,2.6,1.1,.78); [seat((a[0]+x,a[1]+s*.9,0),0 if s>0 else math.pi) for x in(-.7,.5) for s in(-1,1)]
    verde=mat('verdeg','#1f6a44',.2,trans=.3,emit=.9,ecol='#3fae72'); lathe([(0,0),(.09,0),(.09,.015),(.015,.04),(.012,.36),(0,.36)],(a[0]+.6,a[1]+.2,.79),mat('brass')); grid(lambda u,v:(a[0]+.6+(u-.5)*.42,a[1]+.2+.1*math.cos(math.pi*(1-v)),1.12+.09*math.sin(math.pi*v)),20,14,verde,thick=.003); light('AREA',(a[0]+.6,a[1]+.2,1.11),'#ffdf9f',9,.3,(a[0]+.4,a[1],.78))
    with rec() as g:
        box((.6,.42,.02),(0,0,.01),mat('leather'),bevel=.004); [box((.27,.38,.012),(s*.14,0,.026),mat('paper2'),bevel=.002) for s in(-1,1)]
        rr=random.Random(4); [box((rr.uniform(.05,.1),rr.uniform(.08,.14),.001),(s*.14+rr.uniform(-.07,.07),rr.uniform(-.1,.1),.0335+.0006*j),mat('prensa%d'%(j%2),'#c4b590' if j%2 else '#b7a57d',.95),(0,0,rr.uniform(-.2,.2)),bevel=0) for s in(-1,1) for j in range(7)]; [scribble((s*.14-.1,.13),.08,.005,9,.0385,.026,seed=20+s) for s in(-1,1)]
    P(g.objs,(a[0]-.1,a[1]+.0,.785),.1); papers((a[0]-.9,a[1],.785),8,5,.2)
    # caldera
    a=p(86,76); cyl(.75,1.9,(a[0]+.3,a[1]+.1,.95),mat('iron'),n=48); [lathe([(.76,z),(.79,z+.02),(.79,z+.06),(.76,z+.08)],(a[0]+.3,a[1]+.1,0),mat('iron')) for z in(.15,.9,1.7)]; lathe([(.75,1.9),(.5,2.2),(.16,2.35),(.16,3.0)],(a[0]+.3,a[1]+.1,0),mat('iron'))
    hot=mat('brasa','#ff7a2a',emit=14,ecol='#ff5a14'); cyl(.26,.06,(a[0]+.02,a[1]-.62,.95),mat('iron'),(math.pi/2,0,-.35)); 
    q=(a[0]+.02,a[1]-.67,.95); cyl(.2,.05,q,hot,(math.pi/2,0,-.35)); box((.05,.42,.42),(q[0]-.3,q[1]-.16,.95),mat('iron'),(0,0,.5),bevel=.02); light('POINT',(q[0]-.05,q[1]-.35,.95),'#ff7a35',34,.12); [tube([(q[0]-.18+.07*j,q[1]-.03,.8),(q[0]-.18+.07*j,q[1]-.03,1.1)],.012,mat('iron'),smooth=False) for j in range(6)]; grid(lambda u,v:(q[0]-.1+u*.24,q[1]-.1-.12*v,.78+.03*math.sin(u*7+v*5)),14,10,mat('paper'),thick=.001)
    b=p(93,88); [ball(random.Random(j).uniform(.06,.14),(b[0]+random.Random(j+9).uniform(-.6,.5),b[1]+random.Random(j+5).uniform(-.4,.5),.05+random.Random(j+2).random()*.3),mat('coal','#141210',.7,tex='noise',scale=20,col2='#2a2623',bump=.5),n=6) for j in range(60)]
    a=p(47,12); quinque((a[0],a[1],0.02),0,1); [light('POINT',(*p(x,y)[:2],2.5),'#ffb765',w,.12) for x,y,w in((31,20,40),(46,34,34),(83,24,46),(12,70,26),(45,60,30),(70,60,20))]
    tib=lambda sit=False: pj('tibbs',(p(33,62)[0]+1.15,p(33,62)[1]+.0,0),-math.pi/2,elbow=.9)
    D.board(tib)
    S=D.S; S('casos_especiales',(16,60,1.8),(60,30,1.1),24,pre=tib,key=.15); S('archivo_yard',(31,50,1.6),(31,8,1.3),26,key=.25,pre=lambda:quinque((*p(32,36)[:2],.0),40,1.3))
    S('sargento_tibbs',(24,64,1.55),(38,61.5,1.35),45,3.5,pre=tib); S('libro_consultas',(31.5,78,1.75),(36,72,1.06),42)
    S('expedientes_ausentes',(31,24,1.5),(25,18,1.25),34,pre=lambda:[box((.27,.045,.34),(p(24,20)[0]+.38,p(24,20)[1]-.25+.06*j,1.27),mat('gris','#777b80',.9,tex='paper',scale=12,col2='#5c5f63'),(0,0,0),bevel=.003) for j in range(7)]+[box((.004,.03,.09),(p(24,20)[0]+.518,p(24,20)[1]-.25+.06*j,1.32),mat('paper'),bevel=0) for j in range(7)])
    def th(): t=p(45,40); table((t[0],t[1],0),0,1,.7,.76,'pine'); folder((t[0]-.1,t[1],.765),.1); gl=mat('guante2','#6d7075',.6,sheen=.4); [tube([(t[0]+.2+.02*i,t[1]-.05,.79),(t[0]+.19+.03*i,t[1]+.10+.01*(2-abs(i-1.5)),.785)],.012,gl) for i in range(4)]; box((.1,.12,.03),(t[0]+.23,t[1]-.1,.785),gl,bevel=.012); tube([(t[0]+.27,t[1]-.1,.79),(t[0]+.32,t[1]-.04,.79)],.012,gl)
    S('expediente_thorne',(45,44,1.55),(45.2,40,.78),40,pre=th)
    def ma(): t=p(60,40); table((t[0],t[1],0),0,1,.7,.76,'pine'); box((.3,.42,.001),(t[0],t[1],.762),mat('paper2'),(0,0,.08),bevel=0); group([o for o in []]) if 0 else None; scribble((t[0]-.11,t[1]+.15),.2,.014,1,.7635,seed=2,r=.0012); scribble((t[0]-.12,t[1]+.09),.2,.007,9,.7635,.021,seed=7); cyl(.028,.004,(t[0]+.09,t[1]-.14,.764),mat('lacre'),n=20); scribble((t[0]-.1,t[1]-.15),.1,.013,1,.7635,seed=12,r=.0008)
    S('certificado_marlowe',(60,45,1.35),(60,40.3,.76),46,pre=ma)
    S('taza_precintada',(77,26,1.15),(79,20,.87),50,4); S('caja_meridian',(84,41,1.35),(86.5,34.5,.85),40); S('recortes_prensa',(56.5,80,1.4),(57.5,73.6,.8),42); S('boca_caldera',(78,86,1.3),(86,79,1.0),36,key=.4)
    def orden(): pj('agente',p(18,64),-2.0,elbow=.3); pj('agente',p(22,56),-1.7,seed=61,barba=0) if 0 else pj('agente',p(20,54),-1.6,seed=61); a=p(26,50); box((.6,1.0,.05),(a[0],a[1],.4),mat('pine'),bevel=.01); [tube([(a[0]+s*.25,a[1]-.5,.42),(a[0]+s*.27,a[1]-1.2,.8)],.02,mat('pine'),smooth=False) for s in(-1,1)]; tube([(a[0]+.02,a[1]+.55+.22*math.cos(t),.22+.22*math.sin(t)) for t in [i*.4 for i in range(17)]],.02,mat('iron')); crates((a[0],a[1]+.1,.42),2,3,.7)
    S('orden_superior',(44,50,1.6),(19,60,1.2),32,pre=orden,key=.7)
    S('tras_orden',(38.5,50,1.2),(45,12,.9),26,key=.2,pre=lambda:[papers(p(45,44-6*j),6,j,.5) for j in range(4)])
    def hg(): a=p(58,74); pj('hargreaves',(a[0]-.7,a[1]+.95,0),0,sit=True,hatk=None); hat_=lathe([(.10,0),(.1,.05),(.06,.1),(0,.11)],(a[0]-.7,a[1]+.45,.6),cl('som2','#141311','#0d0c0b')); light('SPOT',(a[0]-1.9,a[1]-.4,2.6),'#8fb0c4',90,.1,(a[0]-.7,a[1]+.9,1.1),45)
    S('hargreaves_espera',(57,90,1.5),(54,68,1.1),36,pre=hg,key=.12)
    D.go()

def calle(num=None,puerta='#0c0d10',yy=0,piedra='#8d8778',vent=True,W=9):
    """Fachada en y=yy mirando a -y, con puerta central."""
    wet,br,st=_street(); f=mat('fach'+piedra,piedra,.85,tex='noise',scale=2.5,col2='#5d584c',bump=.2,dirt=.45)
    for s in(-1,1): box((W,.3,9),(s*(W/2+.62),yy+.15,4.5),f,bevel=0)
    box((1.24,.3,6),(0,yy+.15,5.75),f,bevel=0); d=mat('pta'+puerta,puerta,.18,coat=.9); box((1.0,.08,2.3),(0,yy+.18,1.6),d,bevel=.01); [box((.36,.03,h),(sx*.23,yy+.13,z),d,bevel=.02) for sx in(-1,1) for z,h in((.95,.6),(1.95,.95))]
    for i in range(3): box((2.0,.42,.16),(0,yy-.75+.36*i,.08+.16*i),st,bevel=.015)
    if vent:
        for sx in(-1,1):
            for k in range(3):
                x=sx*(2.0+1.9*k); box((1.0,.1,1.9),(x,yy+.02,1.95),mat('vosc','#0a0d10',.05,coat=1) if (k+sx)%2 else mat('vlit','#ffb45e',.4,emit=.8,ecol='#e08a35'),bevel=0); [box((.05,.08,1.9),(x+q*.98,yy-.04,1.95),mat('white'),bevel=0) for q in(-.5,0,.5)]; [box((1.05,.08,.05),(x,yy-.04,z),mat('white'),bevel=0) for z in(1.0,1.95,2.9)]; box((1.3,.3,.12),(x,yy-.08,.95),st,bevel=.02)
    return wet,br,st,d
def _street():
    wet=mat('adoq','#2a2926',.18,tex='brick',scale=5,col2='#121211',ramp=(.0,.9),bump=.5,mortar=.03,bdist=.02,coat=.6); box((26,60,.1),(0,8,-.05),wet,bevel=0); return wet,mat('ladr','#3a2620',.9,tex='brick',scale=5,col2='#1c1310',ramp=(0,1),bump=.4,rot=(math.pi/2,0,0),dirt=.5),mat('piedra','#5c564b',.8,tex='noise',scale=4,col2='#3e3a33')
def farola(x,y,p=260,h=3.3,col='#ffb45e'):
    m=mat('iron'); lathe([(.16,0),(.16,.1),(.09,.2),(.07,.5),(.045,.6),(.035,h-.2),(.06,h-.1),(.03,h)],(x,y,0),m); lathe([(.10,h),(.18,h+.42)],(x,y,0),mat('gshade'),n=4); lathe([(.21,h+.42),(.10,h+.56),(.03,h+.6),(0,h+.68)],(x,y,0),m,n=4); light('POINT',(x,y-.0,h+.95),col,p*.25,.1); light('POINT',(x,y-.3,h+.2),col,p,.12)
def ext(name,W=20,amb=(.12,.16,.19),st=.45): D=Deco(name,W,amb,st); D.tablero=False; D.p=lambda x,y,z=0:(x,y,z); return D
def yard():
    D=ext('ext_yard'); wet=_street(); br=mat('ladr'); st=mat('piedra')
    box((20,.3,8),(0,.15,4),br,bevel=0); box((1.7,.3,2.5),(0,.02,1.25),st,bevel=.03); d=mat('ptay','#1a2230',.4,coat=.5); box((1.15,.1,2.2),(0,-.16,1.1),d,bevel=.01); [box((.035,.02,2.1),(-.4+.27*i,-.22,1.1),mat('iron'),bevel=0) for i in range(4)]; ball(.04,(.42,-.27,1.05),mat('brass')); box((2.1,.7,.16),(0,-.4,.02),st,bevel=.02); [box((1.0,.12,1.2),(sx*(2.9+2.4*k),-.03,2.2),mat('vosc','#0a0d10',.05,coat=1),bevel=0) for sx in(-1,1) for k in range(3)]; [cyl(.015,1.2,(sx*(2.9+2.4*k)-.35+.17*j,-.12,2.2),mat('iron')) for sx in(-1,1) for k in range(3) for j in range(5)]
    tube([(0,-.05,2.95),(0,-.45,3.0)],.02,mat('iron'),smooth=False); box((.28,.28,.4),(0,-.5,2.75),mat('azul','#2f6fd0',.2,emit=5,ecol='#3b7ff0'),bevel=.02); lathe([(.24,0),(.02,.16),(0,.2)],(0,-.5,2.95),mat('iron'),n=4,rot=(0,0,.785)); light('POINT',(0,-.75,2.6),'#6fa0ff',150,.12); light('AREA',(-6,-9,7),'#5f7f95',220,5,(0,-2,1)); farola(-5.2,-3.2,150)
    D.S('puerta_yard',(1.5,-6.6,1.6),(-.1,0,1.75),34,key=0,pre=lambda:[figura(q[:2]+(0,),math.pi+q[2],**{**GRUPO[i],'umb':i==0,'elbow':1.95 if i==0 else .1}) for i,q in enumerate(((-1.5,-3.0,-.2),(-.7,-2.5,-.1),(.55,-2.9,.15)))],mist=(5,22))
    def fuera():
        box((60,.6,1.0),(0,-9,.5),mat('piedra'),bevel=.05); box((200,120,.1),(0,-70,-.3),mat('rio','#1a242a',.08,coat=1,tex='noise',scale=.8,col2='#0e1418',bump=.3),bevel=0)
        rr=random.Random(4); [box((rr.uniform(3,7),4,rr.uniform(3,9)),(-40+i*5.2,-85,2),mat('silueta','#1c2428',1),bevel=0) for i in range(17)]; box((2.4,2.4,17),(-12,-84,8),mat('silueta'),bevel=0); lathe([(1.7,17),(.1,22)],(-12,-84,0),mat('silueta'),n=4); farola(-3,-8.2,260); farola(5.5,-8.2,260); [figura((x,y,0),r,**{**GRUPO[i],'umb':i in(0,2),'elbow':1.95 if i in(0,2) else .1}) for i,(x,y,r) in enumerate(((-.8,-6.6,0.1),(.0,-6.2,.0),(.9,-6.7,-.1),(1.8,-6.0,.2)))]; light('AREA',(0,-60,25),'#8fa9b8',9000,30,(0,-10,0))
    D.S('fuera_yard',(.4,-.9,1.75),(.2,-9,1.5),30,key=0,pre=fuera,mist=(6,70))
    D.go()
def larkfield():
    D=Deco('sanatorio_larkfield',20,(.15,.17,.18),.4); p=D.p; wp=mat('blanco','#b9bcae',.8,tex='noise',scale=2,col2='#a3a698',dirt=.25); k=dict(m='blanco',top='corona'); los=mat('losa','#c2bfae',.25,tex='brick',scale=2.2,col2='#6f7a70',ramp=(0,.4),mortar=.02,coat=.5)
    k['wains']=False
    D.floor(-8,-8,108,108,'grass',-.04); D.floor(25,58,58,97,'losa'); D.floor(25,14,58,58,'pine'); D.floor(58,30,84,62,'floor'); D.floor(58,66,95,97,'losa'); D.floor(58,3,97,30,'losa'); D.floor(58,58,84,66,'losa')
    for x0,y0,x1,y1,g in((25,97,58,97,((.4,.62),)),(25,14,25,97,((.62,.72),)),(25,14,58,14,()),(25,60,58,60,((.35,.6),)),(58,3,58,97,((.18,.235),(.54,.6),(.72,.78),(.66,.70))),(58,3,97,3,()),(97,3,97,30,()),(58,30,97,30,()),(84,30,84,66,()),(58,60,84,60,((.4,.55),)),(58,66,95,66,((.3,.45),)),(95,66,95,97,()),(58,97,95,97,())): D.m(x0,y0,x1,y1,g,**k)
    D.ceil(25,14,58,97); D.ceil(58,3,97,97)
    wn=lambda x,y,r,**a: gwindow(p(x,y),r,curt=None,**a)
    # recepción
    a=p(42,76); box((2.6,.7,1.05),(a[0]+.1,a[1]-.55,.52),mat('mahogv'),bevel=.012); box((2.75,.85,.05),(a[0]+.1,a[1]-.55,1.07),mat('mahog'),bevel=.012); b=p(48,85)
    def flores(x,y,z,c='#d7d0dc',n=26,s=1):
        rr=random.Random(3); lathe([(0,0),(.06,0),(.09,.08),(.05,.2),(.075,.26)],(x,y,z),mat('porc')); 
        for i in range(n): u=(rr.uniform(-.16,.16)*s,rr.uniform(-.16,.16)*s,rr.uniform(.36,.62)*s); tube([(x,y,z+.2),(x+u[0]*.5,y+u[1]*.5,z+u[2]*.7),(x+u[0],y+u[1],z+u[2])],.004,mat('tallo','#3d4f2f',.8),res=1); ball(.036*s,(x+u[0],y+u[1],z+u[2]),mat('flor'+c,c,.8,sss=.2),scale=(1,1,.7),n=8)
    flores(a[0]-.9,a[1]-.5,1.1); tb=table((b[0]+.3,b[1],0),0,1.2,.7,.78); 
    with rec() as g: [grid(lambda u,v,s=s:(s*(.002+u*.25),(v-.5)*.36,.015+.05*math.sin(min(1,u*2)*math.pi/2)*(1-u*.7)),20,4,mat('paper'),thick=.003) for s in(-1,1)]; [scribble((-.22+.26*q,.14),.18,.007,13,.066,.019,seed=q+3) for q in(0,1)]
    P(g.objs,(b[0]+.25,b[1]-.05,.785),.1); lathe([(0,.05),(.045,.04),(.05,.0),(.06,0)],(b[0]+.72,b[1]+.1,.785),mat('brass')); ball(.008,(b[0]+.72,b[1]+.1,.845),mat('brass'))
    c=p(42,60.8); q=(c[0]-1.5,c[1]-.1,2.1); cyl(.3,.05,q,mat('mahog'),(math.pi/2,0,0),n=48); cyl(.27,.06,q,mat('dial','#e9dfc4',.5),(math.pi/2,0,0),n=48); [box((.008,.004,.03),(q[0]+.23*math.cos(t),q[1]-.033,q[2]+.23*math.sin(t)),mat('black'),(0,-(t-math.pi/2),0),bevel=0) for t in [i*math.pi/6 for i in range(12)]]
    sofa((p(29,86)[0],p(29,86)[1],0),math.pi/2,1.8,'velvetg'); wn(33,97,math.pi,moon=20); wn(53,97,math.pi,moon=20)
    # jardín
    rr=random.Random(7)
    for i in range(7):
        x,y,_=p(8+i%2*8,30+i*8)
        for j in range(6): h=rr.uniform(.5,1.1); tube([(x,y,0),(x+rr.uniform(-.2,.2),y+rr.uniform(-.2,.2),h*.5),(x+rr.uniform(-.35,.35),y+rr.uniform(-.35,.35),h)],.012,mat('bark'),res=2)
        lathe([(.5,0),(.52,.08),(.42,.1),(0,.1)],(x,y,0),mat('soil'),n=20)
    [box((.9,14,.03),(p(20,0)[0],0,.01),mat('gravac','#8d8878',1,tex='noise',scale=30,col2='#6d6858',bump=.5),bevel=0)]; tree((p(3,20)[0],p(3,20)[1],0),6,4); tree((p(4,88)[0],p(4,88)[1],0),6,9)
    # sala de día
    [wn(30+9*i,14,0,moon=70,tint='#a8bfca',w=1.5) for i in range(3)]
    x,y,_=p(45,44); 
    a=p(57.3,42); drawings((a[0],a[1],1.55),math.pi/2+math.pi,3.0,1.3,22,2,'black') if 0 else drawings((a[0],a[1],1.55),-math.pi/2,3.0,1.3,24,2,'black')
    a=p(36,34); table((a[0],a[1]+.55,0),0,1.1,.7,.74,'pine'); papers((a[0]+.05,a[1]+.5,.745),7,4,.22); drawings((a[0]-.1,a[1]+.45,.755),0,.01,.01,1,3,'black') if 0 else None; [seat((p(x,y)[0],p(x,y)[1],0),r) for x,y,r in((30,45,.5),(48,27,2.4),(33,52,-.8))]; wheelchair((p(51,33)[0],p(51,33)[1],0),-.9); rtable(p(44,52),.45,.72); 
    # puerta forrada (muro este, sala→pabellón)
    def forrada(op=0):
        x,y,_=p(58,20.2)
        with rec() as g:
            box((1.0,.08,2.15),(.5,0,1.08),mat('cueroverde','#2e3a30',.5,tex='noise',scale=40,col2='#212a23',bump=.3),bevel=.02); [ball(.014,(.1+.2*i,-.045,.2+.29*j),mat('brass'),n=8) for i in range(5) for j in range(7)]; box((.24,.02,.09),(.5,-.05,1.55),mat('black'),bevel=.005); box((.05,.05,.16),(.9,-.05,1.05),mat('brass'),bevel=.006)
        group(g.objs,(x-.1,y+.5,0),(0,0,-math.pi/2+op)); return g.objs
    pf=forrada()
    # consulta de Crowe
    a=p(70,46); rug((a[0],a[1],0),2.8,2.0,'velvetb'); table((a[0]+.2,a[1]+.1,0),0,1.7,.85,.77); chair((a[0]+.2,a[1]+.95,0),math.pi) if 0 else seat((a[0]+.2,a[1]+.85,0),0); seat((a[0]-.3,a[1]-.85,0),math.pi); lamp((a[0]+.85,a[1]+.3,.775),46); folder((a[0]+.1,a[1]+.05,.775),.05,.9); bookcase((p(70,31.8)[0],p(70,31.8)[1],0),0,2.2,2.4,3)
    b=p(61,42); shelf((p(59.6,40)[0],p(59.6,40)[1],0),math.pi/2,1.3,2.1,'bottles',5,'mahogv'); [box((.12,.004,.16),(p(59.6,40)[0]+.19,p(59.6,40)[1]-.45+.17*i,1.42),mat('placa','#1a1d1c',.05,coat=1,trans=.3),(0,0,math.pi/2),bevel=0) for i in range(5)]
    cabinet((p(82.3,51)[0],p(82.3,51)[1],0),-math.pi/2,1.2,1.4,2,4,(0,2)); papers((p(79,53)[0],p(79,53)[1],.01),5,7,.4)
    # lavandería
    for i in range(3): a=p(64+i*7,93); lathe([(0,0),(.36,0),(.4,.6),(.42,.62),(.38,.62),(.35,.1),(0,.1)],(a[0],a[1],0),mat('zinc','#7d8386',.4,.8,tex='noise',scale=6,col2='#565b5e')); 
    [tube([(p(61,y)[0],p(61,y)[1],2.2),(p(92,y)[0],p(92,y)[1],2.2)],.006,mat('cuerda','#8a7a58',.9),smooth=False) for y in(76,86)]
    for i in range(7): x,y,_=p(63+i*4.2,76 if i%2 else 86); grid(lambda u,v:((x+(u-.5)*.75),y+.05*math.sin(u*9+i)*v,2.2-v*1.15),16,16,mat('linen'),thick=.004)
    a=p(72,80); lathe([(0,0),(.32,0),(.42,.5),(.44,.52),(.40,.52),(.3,.05),(0,.05)],(a[0],a[1],0),mat('mimbre','#8a6b3c',.9,tex='brick',scale=24,col2='#4b3a1e')); [grid(lambda u,v,i=i:(a[0]+.34*math.cos(i*1.3+u)*(1-v*.8),a[1]+.34*math.sin(i*1.3+u)*(1-v*.8),.5+.16*math.sin(v*3+i)+.05*math.sin(u*9)),16,16,mat(('linen','cam1')[i%2] if 0 else 'linen'),thick=.008) for i in range(6)]; [box((.07,.002,.03),(a[0]-.2+.1*i,a[1]-.3+.02*i,.6+.02*i),mat('paper'),(.9,0,.3*i),bevel=0) for i in range(4)]
    a=p(94.4,85); box((.14,1.2,1.2),(a[0]-.02,a[1],1.35),mat('mahogv'),bevel=.01); box((.2,.95,.95),(a[0]-.07,a[1],1.35),mat('soot','#070606',1),bevel=0); box((.3,.9,.04),(a[0]-.15,a[1],.95),mat('pine')); [tube([(a[0]-.16,a[1]+q,.97),(a[0]-.16,a[1]+q,1.85)],.012,mat('cuerda','#8a7a58',.9),smooth=False) for q in(-.18,.2)]
    # pabellón
    for i in range(4): a=p(64+i*9.3,11.5); bed((a[0],a[1],0),0,True,1.3 if i in(1,2) else 0,straps=i==0); [wn(68.5+9.3*i,3,0,moon=26,bars=True,w=.8,h=1.2,zb=1.4) for i in range(3) if i==j] if 0 else None
    [wn(68.6+9.3*i,3,0,moon=22,bars=True,w=.8,h=1.2,zb=1.4) for i in range(3)]
    for a_,b_ in((73.3,'agnes'),(82.6,'henrietta')): 
        a=p(a_,8); ball(.1,(a[0],a[1]-.05,.72),mat('piel1','#cfa287',.5,sss=.1),scale=(.8,1.1,.9)); ball(.115,(a[0],a[1]+.0,.72),mat('pelo_'+b_,'#5a3a20' if b_=='agnes' else '#8b8478',.6),scale=(.9,1,.8)); ball(.2,(a[0],a[1]-.75,.55),mat('blanket'),scale=(1,2.6,.6))
    [light('POINT',(*p(x,y)[:2],2.5),c,w,.15) for x,y,c,w in((42,84,'#ffd9a0',90),(33,72,'#ffd9a0',40),(40,36,'#ffd9a0',40),(70,54,'#ffcf90',46),(76,82,'#ffd9a0',80),(70,20,'#a9d0e8',50),(88,20,'#a9d0e8',50))]
    qu=lambda x=42,y=73.5,r=0,**k_: pj('quill',p(x,y),r,**{**dict(elbow=.6,extra=None),**k_}) if 0 else enf(p(x,y),r,**k_)
    def enf(l,r=0,**k_):
        def ex(V,H,P_): PJ['quill']['extra'](V,H,P_); w=mat('cofia','#e9e4d8',.85); R=H.half+.012; lathe([(R*math.cos(t),.075*math.sin(t)) for t in [i*math.pi/2/10 for i in range(11)]],tuple(H.c+H.z*.05-H.f*.03),w,(-.35,0,0)); garment(V,H,w,.030,-.10,'delantal',smooth=30,length=H.neck[2]-.36,arms=False); skirt(V,H,w,H.neck[2]-.55,H.neck[2]-1.28,.185,.385,.95,9,0,1,.02) if 0 else None
        return pj('quill',l,r,**{**dict(elbow=.8,extra=ex),**k_})
    def board(): qu(42,72); pj('fenn',p(13,50),.6,elbow=.9); pj('oake',(p(36,34)[0],p(36,34)[1]-.15,0),math.pi,sit=True); pj('crowe',(p(70,46)[0]+.2,p(70,46)[1]+.95,0),0,sit=True); light('AREA',(-8,0,9),'#9fb8c4',300,5,(-8,0,0))
    D.board(board,7); S=D.S; niebla=lambda:light('AREA',p(5,50,8),'#a8c0cc',500,7,p(13,55))
    S('sanatorio_larkfield',(28,95,1.75),(50,66,1.1),23,key=.2,pre=lambda:qu(42,72)); S('larkfield',(56,94,1.7),(38,66,1.25),25,key=.25,pre=lambda:qu(42,72,.3))
    S('enfermera_quill',(41,86,1.55),(42.3,73,1.4),42,3.5,pre=lambda:(qu(42,72,.1),[box((.02,.012,.09),(p(42,72)[0]+.18+.02*i,p(42,72)[1]-.17,.96-.02*i),mat('brass'),(0,.2*i-.3,0),bevel=.002) for i in range(5)])); S('libro_ingresos',(47.5,90.5,1.5),(49.2,85.3,.8),42)
    S('senor_fenn',(13.5,66,1.5),(13,49,1.15),40,key=.5,keycol='#cfdde4',mist=(3,16),pre=lambda:(niebla(),pj('fenn',p(13,50),.25,elbow=1.1),tube([p(14.3,52.4,.98),p(14.9,54,1.02)],.012,mat('silver'),smooth=False)))
    S('samuel_oake',(43,40,1.45),(35.8,32.5,.95),36,4,pre=lambda:pj('oake',(p(36,34)[0]-.1,p(36,34)[1]-.1,0),math.pi-.9,sit=True,nod=.15,elbow=1.1),keycol='#cfdde4',key=.6)
    S('dibujos_pared',(45,43,1.6),(57.5,42,1.5),30,keycol='#dfe6e6'); S('puerta_pabellon',(48,25,1.55),(58,20.4,1.3),34)
    S('gabinete_crowe',(68,43,1.5),(59.8,40,1.35),36); S('archivador_crowe',(75,55,1.55),(82,51,.95),34); S('cesto_ropa',(66,80.5,1.5),(72,80,.45),36); S('montaplatos',(83,82,1.5),(94,85,1.3),32); S('camas_pabellon',(95,27,1.7),(72,11,.6),26,keycol='#b9d3e0',key=.5)
    S('crowe_recibe',(66,55.5,1.45),(71.2,43.5,1.05),34,4,key=.5,pre=lambda:(pj('crowe',(p(70,46)[0]+.25,p(70,46)[1]+.9,0),-.1,elbow=1.0,nod=.05),cup((p(70,46)[0]+.0,p(70,46)[1]-.05,.79),True,1.3)))
    S('tras_crowe',(60,64.5,1.6),(83,62.5,1.2),24,key=.0,keycol='#cfe0e8',pre=lambda:(gdoor((p(83.4,63)[0],p(83.4,63)[1],0),-math.pi/2,-.5,'enamel'),light('AREA',p(83.6,63,1.6),'#ffe2b0',60,.8,p(66,63,0)),light('POINT',p(65,63,2.6),'#cfe4ec',30,.1)))
    S('campana_dosis',(46,29,1.6),(57,19.5,1.15),32,3.5,key=.5,keycol='#cfdde4',pre=lambda:(enf((p(54.5,21)[0],p(54.5,21)[1],0),-1.9+math.pi*0,elbow=1.25),box((.42,.3,.015),(p(52.7,22.3)[0],p(52.7,22.3)[1],1.06),mat('silver')),[lathe([(0,0),(.018,0),(.024,.05),(.022,.05),(.016,.006)],(p(52.7,22.3)[0]-.14+.09*(i%4),p(52.7,22.3)[1]-.07+.14*(i//4),1.07),mat('vasito','#c98a3a',.08,trans=.6)) for i in range(8)]))
    S('tras_campana',(49,31,1.6),(59,18.5,1.2),32,key=.15,keycol='#9fc4d8',hide=pf,pre=lambda:(forrada(-1.0),light('AREA',p(61,20,1.7),'#8fd0f0',110,1.0,p(50,28,.6))))
    S('decision_larkfield',(62,28.5,1.6),(77,17,1.05),28,key=.6,keycol='#cfdde4',pre=lambda:(pj('agnes',p(72,21),-.8),pj('henrietta',p(77,20),-.6),pj('oake',p(82,23),-.7,elbow=1.4),box((.3,.05,.24),(p(81,25.5)[0],p(81,25.5)[1],1.1),mat('burg'),(0,0,-.7))))
    D.go()
def larkext():
    D=ext('ext_larkfield',30,(.42,.48,.5),.8); ground(90,120,'grass',0,0,20); st=mat('casac','#c9c5b4',.85,tex='noise',scale=2,col2='#a9a594',dirt=.3); box((4,40,.04),(0,2,.0),mat('gravac','#8d8878',1,tex='noise',scale=30,col2='#6d6858',bump=.5),bevel=0)
    box((15,6,6.5),(0,24,3.2),st,bevel=.03); box((15.6,6.6,.25),(0,24,6.5),st,bevel=.04); grid(lambda u,v:((u-.5)*(16-6*v),20.8+3*v,6.6+2*v),2,2,mat('tejado','#3b3833',.9),smooth=False); [box((1.0,.1,1.8),(-6+2.4*i,20.95,z),mat('vlit2','#ffcf8a',.4,emit=.5,ecol='#e0a050') if (i+int(z))%3==0 else mat('vosc','#0a0d10',.05,coat=1),bevel=0) for i in range(6) for z in(1.9,4.7)]
    w=mat('verjab','#dedbd0',.5); 
    for s in(-1,1):
        box((.5,.5,2.4),(s*2.4,0,1.2),st,bevel=.03); ball(.28,(s*2.4,0,2.65),st)
        for i in range(34): cyl(.018,1.5,(s*(2.8+i*.3),0,.85),w,n=8)
        [box((10.4,.05,.05),(s*7.9,0,z),w,bevel=0) for z in(.25,1.45)]
        with rec() as g: [cyl(.018,1.9,(-s*(i+.5)*.21,0,1.05),w,n=8) for i in range(10)]; [box((2.1,.05,.05),(-s*1.05,0,z),w,bevel=0) for z in(.2,1.1,1.9)]
        group(g.objs,(s*2.15,0,0),(0,0,-s*1.0))
    [tree((x,y,0),h,i) for i,(x,y,h) in enumerate(((-7,8,8),(8,5,9),(-11,16,9),(12,18,9),(6,14,7)))]; light('AREA',(0,-10,16),'#cfdde4',2500,14,(0,8,0))
    D.S('verja_larkfield',(1.2,-9,1.7),(0,8,2.0),32,key=0,pre=lambda:[figura((x,y,0),math.pi+r,**GRUPO[i]) for i,(x,y,r) in enumerate(((-1.0,-3.4,.1),(-.2,-2.9,-.1),(.7,-3.3,.05)))],mist=(5,34))
    def pa():
        rr=random.Random(3); grid(lambda u,v:((u-.5)*160,-14-v*110,-1.0-9*v+1.0*math.sin(u*19)*math.sin(v*9)),40,30,mat('grass')); [box((rr.uniform(2,8),3,rr.uniform(2,7)),(-70+i*2.6,-105+rr.uniform(-8,8),-9),mat('silueta','#3c464a',1),bevel=0) for i in range(56)]; cyl(3.2,7,(6,-104,-4),mat('silueta')); ball(3.3,(6,-104,0),mat('silueta')); lathe([(.6,3),(.1,7)],(6,-104,0),mat('silueta')); [figura((x,y,0),r,**{**GRUPO[i],'bag':'#2b1a10' if i==0 else None}) for i,(x,y,r) in enumerate(((-1.6,-7.2,0.1),(-.7,-7.8,-.05),(.3,-7.2,.05),(1.3,-7.6,-.1)))]
    D.S('fuera_larkfield',(-.4,-1.2,1.9),(.6,-20,.4),34,key=0,pre=pa,mist=(8,110))
    D.go()
def club():
    D=Deco('san_bartolome',20,(.09,.09,.10),.3); p=D.p; mat('papelv','#1c3327',.75,tex='damask',scale=3.2,stretch=(1,1,.7),col2='#2d4c39',ramp=(.35,.55),dirt=.4,bump=.1); mat('papelr','#3a1218',.75,tex='damask',scale=3.0,col2='#571d26',ramp=(.35,.55),dirt=.4); mat('papela','#1a2433',.75,tex='damask',scale=3.0,col2='#293a52',ramp=(.35,.55),dirt=.4); mat('marmol','#b9b3a4',.12,tex='marble',scale=1.4,col2='#6f6a5f',ramp=(.35,.7),coat=.8)
    D.floor(1,1,99,99,'floor'); D.floor(33,64,61,98,'marmol',.012)
    for x0,y0,x1,y1,g,m in((2,2,98,2,(),'papelv'),(2,98,98,98,((.41,.5),),'papelr'),(2,2,2,98,(),'papelr'),(98,2,98,98,(),'papelv'),(2,47,98,47,((.12,.18),(.42,.51),(.77,.84)),'papelr'),(34,2,34,98,((.18,.26),(.76,.86)),'papelv'),(62,2,62,98,((.18,.26),(.76,.86)),'papela')): D.m(x0,y0,x1,y1,g,m=m)
    D.ceil(1,1,99,99,3.0)
    # vestíbulo
    a=p(47,82); rug((a[0],a[1],.012),2.4,5.4,'velvet'); stairs((p(55.5,72)[0],p(55.5,72)[1],0),0,11,1.7); bust((p(37,67)[0],p(37,67)[1],0),.5); tallclock((p(35.8,90)[0],p(35.8,90)[1],0),math.pi/2); coatrack((p(59,93)[0],p(59,93)[1],0)); chandelier((a[0],a[1],3.0),90)
    # retratos
    SOC=HERE+'/out/soc%d.png'; IM=[SOC%0,SOC%2,SOC%1,SOC%3,SOC%0]
    for i in range(6): y=54+i*8; a=p(2.6,y); portrait((a[0],a[1],1.75),math.pi/2,.75,1.0,IM[i%5]) 
    a=p(21,78); box((1.5,4.0,.05),(a[0],a[1],.77),mat('mahog'),bevel=.012); box((1.56,4.06,.02),(a[0],a[1],.80),mat('linen'),bevel=.006); [grid(lambda u,v,s=s:(a[0]+s*(.78+.02*math.sin(u*40)),a[1]+(u-.5)*4.06,.8-.35*v),80,4,mat('linen')) for s in(-1,1)]; [lathe([(.05,0),(.04,.7)],(a[0]+s*.6,a[1]+t*1.7,0),mat('mahog')) for s in(-1,1) for t in(-1,1)]
    copa=[(0,0),(.034,0),(.034,.004),(.005,.01),(.005,.075),(.02,.09),(.034,.12),(.036,.16),(.034,.16),(.03,.12),(0,.095)]
    for i in range(18): s=-1 if i<9 else 1; q=(a[0]+s*.5,a[1]-1.7+.42*(i%9),.812); lathe(copa,q if i!=13 else (q[0],q[1],q[2]+.16),mat('cristal','#ffffff',.02,trans=1),(math.pi,0,0) if i==13 else (0,0,0),n=24); (cyl(.031,.03,(q[0],q[1],q[2]+.128),mat('vino','#4a0a14',.05,coat=1),n=20) if i!=13 else None)
    candelabra((a[0],a[1]-.7,.4),26,.95) if 0 else [candle((a[0],a[1]+t,.812),.2,7) for t in(-1.3,-.4,.5,1.4)]
    [seat((a[0]+s*1.05,a[1]-1.6+.8*j,0),-s*math.pi/2*-1) for s in(-1,1) for j in range(5)]
    # biblioteca
    [bookcase((p(x,3.8)[0],p(x,3.8)[1],0),0,1.6,2.6,i) for i,x in enumerate((8,17,26))]; [bookcase((p(3.7,y)[0],p(3.7,y)[1],0),math.pi/2,1.6,2.6,i+5) for i,y in enumerate((15,26,37))]
    a=p(18,21); cabinet((a[0],a[1],0),0,1.5,1.15,6,6,(2,3)); chair((p(27,34)[0],p(27,34)[1],0),2.6); chair((p(20,37)[0],p(20,37)[1],0),-2.6); rug((p(20,31)[0],p(20,31)[1],0),3,2); rtable(p(23.5,38),.3,.6); quinque((*p(23.5,38)[:2],.62),26,1.2)
    # actas
    a=p(45,21); lectern((a[0],a[1],0),0,False); 
    with rec() as g: box((.52,.38,.12),(0,0,.06),mat('verdel','#1d4a33',.5,tex='noise',scale=40,col2='#14331f'),bevel=.012); box((.5,.34,.09),(.02,0,.06),mat('paper'),bevel=0); [box((.05,.39,.125),(x,0,.06),mat('brass'),bevel=.006) for x in(-.2,.2)]; box((.05,.06,.09),(0,-.2,.06),mat('brass'),bevel=.01)
    e=group(g.objs,(a[0],a[1]-.0,1.10),(.35,0,0))
    b=p(53,33); table((b[0],b[1],0),0,1.5,.8,.77); folder((b[0],b[1],.775),.0,1.25); box((.02,.4,.008),(b[0]+.42,b[1],.779),mat('brass'),(0,0,.15),bevel=0); cyl(.011,.09,(b[0]+.5,b[1]+.15,.785),mat('lacre','#7a1420',.3),(math.pi/2,0,.4)); lamp((b[0]-.55,b[1]+.2,.775),40); [bookcase((p(x,3.8)[0],p(x,3.8)[1],0),0,1.5,2.6,i+11) for i,x in enumerate((41,49,57))]; seat((b[0],b[1]-.8,0),math.pi)
    # vitrinas
    def vit(x,y,r=0,w=1.3,cosa=None):
        a=p(x,y)
        with rec() as g: box((w,.6,.85),(0,0,.42),mat('mahogv'),bevel=.012); [box((.03,.03,.85),(s*(w/2-.02),t*.28,1.27),mat('brass'),bevel=.003) for s in(-1,1) for t in(-1,1)]; [box((w,.03,.03),(0,t*.28,1.7),mat('brass'),bevel=.003) for t in(-1,1)]; [box((.03,.56,.03),(s*(w/2-.02),0,1.7),mat('brass'),bevel=.003) for s in(-1,1)]; box((w-.04,.5,.01),(0,0,.86),mat('velvetb'),bevel=0); box((w,.6,.006),(0,0,1.712),mat('glass'),bevel=0)
        P(g.objs,(a[0],a[1],0),r); light('POINT',(a[0],a[1]-.1,1.6),'#ffdca0',7,.05); return a
    a=vit(80,21,w=1.7); lathe([(.09,0),(.095,.02),(.085,.05),(.085,.16),(.10,.18),(.10,.22),(.075,.22),(.07,.05),(0,.05)],(a[0]-.4,a[1],.965),mat('brass'),(math.pi/2,0,.3)); cyl(.068,.01,(a[0]-.41,a[1]-.18,.965),mat('lente','#1c2a33',.02,coat=1),(math.pi/2,0,.3)); grid(lambda u,v:(a[0]+.3+(u-.5)*.75*(1-.25*v),a[1]+(v-.5)*.42,.872),12,12,mat('hueco2','#2b3f61',.95)); box((.12,.05,.002),(a[0]+.3,a[1]-.24,.88),mat('paper'),bevel=0)
    for i,(x,y) in enumerate(((69,12),(91,12),(69,34),(91,34))): a=vit(x,y); [box((.1,.1,.05+.05*(j%3)),(a[0]-.4+.2*j,a[1],.9),mat(('brass','marbb','silver','gilt')[(i+j)%4]),bevel=.02) if (i+j)%2 else ball(.05,(a[0]-.4+.2*j,a[1],.92),mat(('bone','marbb','brass')[(i+j)%3])) for j in range(5)]
    # salón verde
    a=p(80,74); rug((a[0],a[1],0),4.4,3.2,'velvetg'); sofa((a[0]+.2,a[1]+1.5,0),0,1.9,'velvetg'); chair((a[0]-1.7,a[1]+.3,0),-1.9); b=p(87,64); rtable(b,.34,.7); fireplace(p(97.6,84)[0],p(97.6,84)[1])
    with rec() as g: lathe([(0,0),(.09,0),(.09,.02),(.03,.05),(.018,.24),(.03,.26)],(0,0,0),mat('brass')); lathe([(.015,0),(.02,.04),(.045,.08),(.04,.08),(.01,.03)],(0,-.02,.27),mat('black'),(math.pi/2,0,0)); lathe([(0,0),(.015,0),(.013,.1),(.034,.14),(.03,.15),(0,.15)],(.055,0,.08),mat('black')); tube([(.02,0,.2),(.05,0,.2)],.005,mat('brass'),smooth=False); box((.22,.16,.1),(-.0,.17,.05),mat('mahog'),bevel=.01)
    P(g.objs,(b[0],b[1],.725),-.6,1.15)
    c=p(73,97.4); portrait((c[0],c[1],1.7),math.pi,1.0,1.35,HERE+'/out/margaret54.png' if os.path.exists(HERE+'/out/margaret54.png') else 'investigadores/holloway'); gwindow(p(86,97.4),math.pi,moon=16,curt='velvetg'); lamp((a[0]-2.9,a[1]+1.6,.0),0) if 0 else candelabra((p(68,56)[0],p(68,56)[1],0),30)
    [light('POINT',(*p(x,y)[:2],2.6),'#ffb765',w,.15) for x,y,w in((17,68,40),(12,26,55),(48,30,50),(80,30,30),(84,78,50),(47,90,20))]
    lm=lambda x=80,y=66,r=0,**k: pj('lady',p(x,y),r,sit=True,**k)
    D.board(lambda:(pj('pym',p(47,78),0,elbow=.9),lm(81,64.5)),6); S=D.S
    S('san_bartolome',(47,97,1.65),(47,62,1.35),24,key=.1,pre=lambda:pj('pym',p(44,76),.0,elbow=.9)); S('club_bartolome',(39,96,1.6),(52,66,1.3),25,key=.1)
    S('mr_pym',(45.6,91,1.45),(47.2,77.5,1.32),40,3.5,pre=lambda:(pj('pym',p(47,78),.1,elbow=1.25),cyl(.19,.012,(p(47,78)[0]-.24,p(47,78)[1]-.5,1.13),mat('silver'),n=48)))
    S('retratos_socios',(17,66,1.65),(2.6,61,1.7),30); S('mesa_copas',(14,92,1.5),(21,78,.85),32,key=.4); S('fichero_manuscritos',(19.5,31,1.5),(17.5,20,.85),34); S('libro_actas',(43.5,27.5,1.65),(45,21.2,1.12),40); S('libro_cuentas',(53,41,1.45),(53,33,.79),38); S('vitrina_fotografo',(78,28.5,1.5),(80,21,.95),38); S('telefono_club',(83,71,1.3),(87,64,.9),42); S('retrato_margaret',(75,82,1.65),(73,97.4,1.68),38)
    S('brindis_ausentes',(30,96,1.6),(16,66,1.2),26,key=.25,pre=lambda:[pj('socio',(p(21,78)[0]+s*1.45,p(21,78)[1]-1.5+.85*j,0),(math.pi/2 if s>0 else -math.pi/2)*-1,elbow=1.3,seed=47+j+5*(s>0),hairc='#d5cfc2') for s in(-1,1) for j in range(4)])
    S('tras_brindis',(21,99,1.45),(21,72,.85),30,key=.05,mist=(1,9),noceil=False) if 0 else S('tras_brindis',(27,94,1.35),(19,74,.8),32,key=.05)
    S('margaret_recibe',(75,80,1.35),(82,63,.95),34,4,key=.35,pre=lambda:(chair((p(82,63)[0],p(82,63)[1]+.05,0),0),pj('lady',p(82,63),-.35,sit=True,turn=0)))
    D.go()
def clubext():
    D=ext('ext_club',20); calle(puerta='#08090b'); lathe([(0,0),(.05,.0),(.06,.03),(0,.04)],(0,.10,1.75),mat('brass'),(math.pi/2,0,0)); br=mat('brass')
    with rec() as g: [tube([(-.03+.02*i,0,.0),(-.032+.021*i,-.04,-.05),(-.028+.019*i,-.03,-.11-.01*(i in(1,2)))],.011,br) for i in range(4)]; ball(.045,(0,-.02,.02),br,scale=(1,.6,1.1)); tube([(.05,0,.0),(.065,-.03,-.04),(.05,-.04,-.07)],.012,br); cyl(.032,.05,(0,0,.075),br)
    group(g.objs,(0,.05,1.72),(0,0,0),1.5); farola(-1.7,-1.6,170); farola(3.6,-3.4,120); light('AREA',(-6,-9,8),'#5f7f95',240,5,(0,-2,1))
    D.S('puerta_st_james',(.75,-3.6,1.65),(-.05,0,1.7),36,key=.12,mist=(3,20))
    def coches():
        for i,(x,y) in enumerate(((-3.4,-4.2),(4.2,-5.2))):
            with rec() as g:
                l=mat('laca','#0b0908',.12,coat=1); box((1.1,1.3,1.5),(0,0,1.35),l,bevel=.12,seg=5); box((.02,.6,.6),(.55,0,1.6),mat('vlit','#ffb45e',.4,emit=.8,ecol='#e08a35'),bevel=0); box((.6,.02,.6),(0,-.66,1.6),mat('vosc','#0a0d10',.05,coat=1),bevel=0)
                for s in(-1,1): tube([(-.1+.62*math.cos(t),s*.75,.64+.62*math.sin(t)) for t in [k*math.pi/14 for k in range(29)]],.03,l); [tube([(-.1,s*.75,.64),(-.1+.6*math.cos(t),s*.75,.64+.6*math.sin(t))],.014,l,smooth=False) for t in [k*math.pi/5 for k in range(10)]]; tube([(.4,s*.4,.9),(2.2,s*.35,1.1)],.025,l,smooth=False)
                h=mat('caballo','#1d1410',.5,sheen=.4); ball(.36,(1.75,0,1.25),h,scale=(1.9,.75,.9)); tube([(2.25,0,1.4),(2.55,0,1.8),(2.7,0,2.05)],.17,h,radii=[1.3,.9,.7]); ball(.13,(2.88,0,1.98),h,scale=(1.9,.8,.9)); [tube([(1.2+a,b,1.1),(1.18+a,b,.55),(1.22+a,b,.03)],.055,h,radii=[1.5,.8,.7]) for a in(0,1.05) for b in(-.15,.15)]; figura((-.75,0,1.35),math.pi/2,**GRUPO[0])
            P(g.objs,(x,y,0),0 if i else .1)
        figura((-.35,-2.3,0),.2,**GRUPO[1]); figura((.45,-2.5,0),-.1,**GRUPO[2]); figura((1.1,-2.0,0),-.3,**GRUPO[0])
    D.S('fuera_club',(-1.2,-11,1.9),(.3,-1,1.6),34,key=0,pre=coches,mist=(8,28)); D.go()
def caseta():
    D=Deco('caseta_bell',14,(.10,.12,.14),.4); p=D.p; tb=mat('tabla','#5a4026',.8,tex='wood',scale=2,stretch=(1,1,9),col2='#33220f',bump=.25,dirt=.4); k=dict(m='tabla',wains=False); grv=mat('balasto','#4a463f',1,tex='noise',scale=26,col2='#26231f',bump=1,bdist=.03)
    D.floor(-20,-20,120,120,'balasto',-.03); D.floor(3,2,97,71,'pine')
    for x0,y0,x1,y1,g in((3,3,97,3,()),(3,3,3,71,()),(97,3,97,71,()),(3,71,97,71,((.44,.54),)),(3,32,97,32,((.2,.32),(.66,.78))),(52,3,52,32,())): D.m(x0,y0,x1,y1,g,**k)
    D.ceil(3,3,97,71,3.0,'tabla')
    ri=mat('rail','#6b4a35',.6,.7,tex='noise',scale=9,col2='#3e2a1e'); rb=mat('railb','#c9ccd0',.15,1); [box((24,.07,.13),(0,p(0,y)[1],.09),ri,bevel=.01) for y in(82.5,93.5)]; [box((3.0,.075,.02),(p(64,0)[0],p(0,y)[1],.16),rb,bevel=.004) for y in(82.5,93.5)]; [box((.24,2.2,.12),(-11+i*.62,p(0,88)[1],-.0),mat('pine') if 0 else mat('trav','#2b2118',.95,tex='noise',scale=9,col2='#1a130d',bump=.4),bevel=.01) for i in range(37)]
    # palancas
    a=p(26,46); box((4.2,.55,.18),(a[0],a[1],.09),mat('iron'),bevel=.02); C=['#7a1a1a','#23406a','#c9c2ac','#1b1b1b']
    for i in range(12): x=a[0]-1.85+i*.335; l=.55 if i==2 else 0; tube([(x,a[1],.15),(x,a[1]+.12-l*.6,.8),(x,a[1]+.18-l,1.18)],.02,mat('pal%d'%(i%4),C[i%4],.35,coat=.4),smooth=False); tube([(x,a[1]+.18-l,1.18),(x,a[1]+.21-l,1.38)],.018,mat('silver'),smooth=False)
    x=a[0]-1.85+2*.335; [tube([(x+.024*math.cos(t),a[1]+.15-.5+.024*math.sin(t),1.05+.012*j) for t in [q*.6 for q in range(12)]],.006,mat('black')) for j in range(5)]; box((.03,.004,.2),(x+.02,a[1]-.38,.95),mat('black'),(.1,0,.1),bevel=0)
    b=p(34,55); shelf_=box((1.0,.4,.04),(b[0],b[1],1.1),mat('mahog')); [box((.05,.35,1.1),(b[0]+s*.45,b[1],.55),mat('mahog')) for s in(-1,1)]; box((.36,.26,.34),(b[0],b[1],1.29),mat('mahogv'),bevel=.015); lathe([(0,.06),(.03,.055),(.06,.03),(.07,0)],(b[0]-.05,b[1],1.47),mat('brass')); lathe([(0,.05),(.02,.045),(.045,.02),(.05,0)],(b[0]+.09,b[1],1.47),mat('brass')); cyl(.07,.01,(b[0],b[1]-.135,1.3),mat('dial','#e9dfc4',.5),(math.pi/2,0,0)); tube([(b[0],b[1]-.142,1.3),(b[0]+.03,b[1]-.142,1.345)],.003,mat('black'),smooth=False); gwindow(p(18,70),math.pi,w=1.6,h=1.2,zb=1.0,moon=16,curt=None); gwindow(p(80,70),math.pi,w=1.6,h=1.2,zb=1.0,moon=10,curt=None)
    # estufa
    a=p(66,40); stove((a[0],a[1],0),0,26); c=p(68,58); rtable(c,.5,.62); lathe([(0,0),(.09,0),(.11,.05),(.09,.13),(.04,.15),(.045,.16),(0,.17)],(c[0],c[1],.645),mat('hojalata','#8e9296',.35,1,tex='noise',scale=20,col2='#5f6366')); tube([(c[0]+.09,c[1],.7),(c[0]+.15,c[1],.74),(c[0]+.17,c[1],.80)],.014,mat('hojalata')); tube([(c[0]-.07,c[1],.76),(c[0],c[1],.92),(c[0]+.07,c[1],.76)],.008,mat('iron'))
    TC=['#e9e2d2','#7a2a22','#2f4a6a','#8a9a7a','#c9a24a','#5a4a3a','#d0d0d4']; [lathe([(0,0),(.028,0),(.03+.006*(i%3),.06+.01*(i%2)),(.028+.006*(i%3),.06+.01*(i%2)),(.024,.008),(0,.008)],(c[0]+.33*math.cos(i*.9),c[1]+.33*math.sin(i*.9),.645),mat('tz%d'%i,TC[i],.25,coat=.6),n=20) for i in range(7)]
    chair((p(57,48)[0],p(57,48)[1],0),1.2); [seat((p(x,y)[0],p(x,y)[1],0),r) for x,y,r in((76,54,-1.7),(72,66,2.8),(80,44,-1.2))]
    # consigna
    [shelf((p(x,5.5)[0],p(x,5.5)[1],0),0,1.9,2.2,'nada',m='pine') for x in(13,28,43)] if 0 else None
    rr=random.Random(5)
    for j,x in enumerate((13,28,43)):
        a=p(x,6.5); [box((2.0,.5,.03),(a[0],a[1],z),mat('pine')) for z in(.1,.8,1.5,2.2)]; [box((.04,.5,2.25),(a[0]+s*1.0,a[1],1.12),mat('pine')) for s in(-1,1)]
        for z in(.115,.815,1.515):
            xx=a[0]-.9
            while xx<a[0]+.6: w=rr.uniform(.35,.62); h=rr.uniform(.22,.45); c_=rr.choice(('leather','pine','burg','velvetb')); box((w,.36,h),(xx+w/2,a[1],z+h/2),mat(c_),bevel=.03); tube([(xx+w/2-.07,a[1]-.19,z+h*.75),(xx+w/2,a[1]-.24,z+h*.68),(xx+w/2+.07,a[1]-.19,z+h*.75)],.01,mat('leather')); box((.09,.003,.06),(xx+w*.3,a[1]-.183,z+h*.4),mat('paper'),bevel=0); xx+=w+rr.uniform(.03,.25)
    a=p(35,17); [tube([(a[0]+.2*math.cos(t),a[1]+.2*math.sin(t),0),(a[0]+.2*math.cos(t),a[1]+.2*math.sin(t),.4),(a[0],a[1],.62)],.005,mat('brass'),res=1) for t in [i*.42 for i in range(15)]]; tube([(a[0]+.2*math.cos(t*.3),a[1]+.2*math.sin(t*.3),.2) for t in range(22)],.005,mat('brass')); [tube([(p(47,18)[0]+.06*i,p(47,18)[1],0),(p(47,18)[0]+.06*i-.05,p(47,18)[1]+.5,.85)],.022,mat('black'),smooth=False) for i in range(3)]
    # rincón
    a=p(87,13); bed((a[0],a[1]-.1,0),math.pi/2*0,True,.8); b=p(68,12); table((b[0],b[1]-.3,0),0,1.3,.65,.76,'pine')
    with rec() as g: [grid(lambda u,v,s=s:(s*(.002+u*.19),(v-.5)*.28,.012+.03*math.sin(min(1,u*2)*math.pi/2)*(1-u*.7)),20,4,mat('paper2'),thick=.002) for s in(-1,1)]; [scribble((-.17+.19*q,.1),.14,.006,10,.046,.018,seed=q+3) for q in(0,1)]
    P(g.objs,(b[0],b[1]-.38,.765),.1,1.1); quinque((b[0]+.45,b[1]-.15,.765),24,1.1); seat((b[0],b[1]-1.1,0),math.pi)
    c=p(77.5,3.8); box((1.3,.02,.8),(c[0],c[1],1.65),mat('paper2'),bevel=.002); tube([(c[0]-.55,c[1]-.015,1.5),(c[0]-.2,c[1]-.015,1.62),(c[0]+.2,c[1]-.015,1.7),(c[0]+.55,c[1]-.015,1.9)],.006,mat('black')); [ball(.016,(c[0]-.55+.18*i,c[1]-.018,1.5+.055*i),mat('red'),scale=(1,.3,1),n=8) for i in range(7)]; tube([(c[0]+.05,c[1]-.015,1.67),(c[0]+.2,c[1]-.015,1.5),(c[0]+.4,c[1]-.015,1.42)],.005,mat('borrado','#b59f74',.9)); box((.36,.004,.1),(c[0]+.32,c[1]-.016,1.44),mat('borrado'),(0,.3,0),bevel=0)
    [light('POINT',(*p(x,y)[:2],2.5),'#ffb765',w,.12) for x,y,w in((28,58,36),(28,22,34),(66,58,24),(80,22,20))]
    be=lambda s=True,x=60,y=47,r=.6,**k_: pj('bell',p(x,y),r,sit=s,**{**(dict(regazo=('#5a2a22','#3d1b16')) if s else {}),**k_})
    noche=lambda:(farola(p(8,78)[0],p(8,78)[1],60),light('AREA',p(50,120,8),'#7f9db0',260,8,p(50,88)))
    D.board(lambda:(be(x=57,y=47),noche()),8); S=D.S
    S('caseta_bell',(8,67,1.7),(56,42,1.0),21,key=.1,pre=lambda:be(x=57,y=47)); S('dentro_caseta',(92,68,1.65),(45,44,1.0),22,key=.12,pre=lambda:be(x=57,y=47))
    S('via_oxidada',(54,97,1.2),(68,87,.1),32,key=.3,keycol='#a9c0cc',pre=noche,noceil=True,mist=(3,14)); S('jonah_bell',(66,60,1.2),(57.5,47,.98),38,3.5,pre=lambda:be(x=57,y=47,r=.75)); S('tetera_bell',(72,68,1.35),(68,58,.7),42); S('palanca_17',(14,62,1.55),(17.5,47,1.0),40); S('telegrafo_bell',(35,64,1.55),(34,55,1.3),44); S('estantes_consigna',(31,29,1.6),(28,7,1.05),26); S('libro_servicio',(68.5,21,1.35),(68,14.3,.79),40); S('plano_linea',(77,15,1.6),(77.5,3.8,1.65),40)
    S('campana_linea',(30,69,1.4),(36,50,1.3),28,4,key=.3,pre=lambda:be(False,42,49,-.6)); S('tras_campana_linea',(-4,86,.55),(70,88,.25),26,key=.15,keycol='#a9c0cc',pre=lambda:(noche(),light('SPOT',p(130,88,2),'#ffe6b0',2500,.3,p(20,88,0),30)),noceil=True,mist=(2,20))
    def paq(): be(False,58,56,.1,elbow=1.3); a=p(56,62.5); box((.34,.24,.13),(a[0]-.02,a[1]+.0,1.08),mat('kraft','#8a6b42',.9,tex='paper',scale=9,col2='#6a5030'),(0,0,.1),bevel=.01); [tube([(a[0]-.2,a[1],1.148),(a[0]+.17,a[1],1.148)],.004,mat('cuerda','#c9b888',.9),smooth=False),tube([(a[0]-.02,a[1]-.13,1.148),(a[0]-.02,a[1]+.13,1.148)],.004,mat('cuerda'),smooth=False)]
    S('bell_recuerda',(54,75,1.5),(57.5,56,1.3),36,3.5,key=.7,pre=paq)
    D.go()
def casetaext():
    D=ext('ext_caseta',30,(.12,.16,.19),.5); grv=mat('balasto','#4a463f',1,tex='noise',scale=26,col2='#26231f',bump=1,bdist=.03); box((60,120,.1),(0,30,-.05),grv,bevel=0); ri=mat('rail','#8a8f94',.25,1); tr=mat('trav','#2b2118',.95,tex='noise',scale=9,col2='#1a130d',bump=.4)
    for x0 in(-5,0,3.4): [box((.07,110,.13),(x0+s*.72,30,.1),ri,bevel=0) for s in(-1,1)]; [box((2.3,.24,.1),(x0,-14+i*.65,.02),tr,bevel=0) for i in range(110)]
    tb=mat('tabla','#5a4026',.8,tex='wood',scale=2,stretch=(1,1,9),col2='#33220f',bump=.25,dirt=.4)
    def cas():
        box((3.2,5,2.8),(-2.6+5.0*0-.0,6,1.6),tb,bevel=.01) if 0 else None; x=6.6; box((3,5,3),(x,7,1.7),tb,bevel=.01); [grid(lambda u,v,s=s:(x+s*1.9*(1-v),4.2+u*5.6,3.1+1.1*v),2,2,mat('tejado','#2b2925',.9),smooth=False,thick=.05) for s in(-1,1)]; [box((.05,1.2,1.0),(x-1.52,5.6+1.9*i,2.1),mat('vlit','#ffb45e',.4,emit=2.2,ecol='#ffab4d'),bevel=0) for i in range(2)]; box((1.1,.05,1.0),(x-.5,4.48,2.1),mat('vlit'),bevel=0); box((.8,.05,1.9),(x+.8,4.48,1.15),mat('mahogv'),bevel=.01); light('POINT',(x-2.2,6.5,2),'#ffab4d',160,.3); light('POINT',(x-.4,3.8,2),'#ffab4d',120,.3); cyl(.12,1.2,(x+.6,8,4.3),mat('iron'))
    def senal(x,y): cyl(.06,5,(x,y,2.5),mat('iron')); box((1.1,.04,.22),(x-.5,y-.05,4.6),mat('red'),(0,.4,0),bevel=.01); ball(.09,(x+.12,y-.06,4.55),mat('verdel2','#3aa86a',.3,emit=9,ecol='#4ad08a'))
    D.S('llegada_bell',(.4,-8,1.7),(3.6,6,1.9),32,key=0,pre=lambda:(cas(),senal(-1.9,4),light('AREA',(-8,20,14),'#8fa9b8',2500,10,(0,4,0)),[figura((x,y,0),math.pi+r,**GRUPO[i]) for i,(x,y,r) in enumerate(((1.6,-2.4,-.3),(2.3,-1.9,-.35),(1.0,-1.6,-.25)))]),mist=(6,36))
    D.S('camino_charing',(.9,-7,1.6),(-.4,8,1.6),34,key=.1,pre=lambda:(senal(2,8),senal(-2.6,20),light('AREA',(0,60,16),'#8fa9b8',9000,16,(0,4,0)),pj('bell',(-.9,-2.6,0),math.pi-.4,elbow=1.9),quinque((-1.35,-3.0,1.75),90,1.5)),mist=(6,50)); D.go()
if __name__=='__main__': main(dict(casos_especiales=casos,yard=yard,sanatorio_larkfield=larkfield,larkext=larkext,san_bartolome=club,clubext=clubext,caseta_bell=caseta,casetaext=casetaext))
