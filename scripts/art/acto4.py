from decorado import *
from acto2 import ext,farola,calle
from acto3 import mansion
import office
from PIL import Image,ImageDraw,ImageFilter
def paisajes():
    """Cuatro vistas que no pueden caber en la misma ventana."""
    R=np.random.default_rng(6); W,H=300,420; y=np.linspace(0,1,H)[:,None,None]
    def base(a,b): return np.repeat(np.array(a)*(1-y)+np.array(b)*y,W,1)
    def sv(i,a,f):
        im=Image.fromarray(np.clip(a+R.normal(0,4,a.shape),0,255).astype('uint8')); f(ImageDraw.Draw(im)); im.filter(ImageFilter.GaussianBlur(1.6)).save(f'{HERE}/out/pais{i}.png')
    def lond(d):
        for k in range(9): x=k*36; h=int(R.integers(200,280)); d.rectangle((x,h,x+34,H),fill=(14,20,26)); [d.rectangle((x+6+12*q,h+14+26*j,x+12+12*q,h+26+26*j),fill=(230,160,70) if R.random()<.35 else (24,32,38)) for q in(0,1) for j in range(6)]
        d.ellipse((200,40,240,80),fill=(230,232,215))
    def mar(d): d.rectangle((0,230,W,H),fill=(58,110,128)); [d.line((int(R.integers(0,W)),int(q),int(R.integers(0,W)),int(q)),fill=(150,190,196),width=2) for q in R.integers(235,H,40)]; d.polygon([(190,232),(232,232),(212,150)],fill=(236,232,220)); d.rectangle((186,230,238,238),fill=(60,40,28))
    def nieve(d): d.polygon([(0,300),(110,170),(190,250),(250,180),(W,260),(W,H),(0,H)],fill=(214,222,230)); [d.polygon([(x-14,h+50),(x+14,h+50),(x,h)],fill=(40,58,52)) for x,h in((40,280),(80,300),(150,290),(240,300),(270,280))]
    def prado(d): d.rectangle((0,250,W,H),fill=(126,140,70)); d.ellipse((190,60,250,120),fill=(255,240,190)); d.rectangle((60,190,150,262),fill=(170,158,132)); d.polygon([(52,190),(158,190),(140,150),(70,150)],fill=(70,64,58)); [d.rectangle((70+20*q,205+26*j,80+20*q,220+26*j),fill=(30,30,30)) for q in range(4) for j in(0,1)]
    sv(0,base((18,30,44),(52,66,74)),lond); sv(1,base((150,196,214),(226,232,220)),mar); sv(2,base((92,110,140),(196,178,180)),nieve); sv(3,base((236,190,120),(250,226,170)),prado)
def fcam(loc,rz=0,cloth=False,tapa=False):
    """Cámara de fuelle sobre trípode; el objetivo mira a -y."""
    with rec() as g:
        m,b=mat('mahog'),mat('brass'); [tube([(.05*math.sin(a),.05*math.cos(a),1.12),(.38*math.sin(a),.38*math.cos(a),0)],.017,m,smooth=False) for a in(0,2.1,-2.1)]; cyl(.1,.05,(0,0,1.14),b); box((.2,.5,.025),(0,0,1.18),m,bevel=.004)
        for y,s_ in((.18,.34),(-.2,.24)): [box((.03,.035,s_),(q*(s_/2-.015),y,1.2+s_/2),m,bevel=.004) for q in(-1,1)]; [box((s_,.035,.03),(0,y,1.2+t),m,bevel=.004) for t in(.015,s_-.015)]
        box((.3,.02,.3),(0,.2,1.37),mat('glass') if not cloth else mat('black'),bevel=0); f=mat('fuelle','#17100d',.7)
        for k in range(11): v=k/10; z=.30-.09*v-(.02 if k%2 else 0); box((z,.03,z),(0,.17-.36*v,1.2+(.34-.10*v)/2),f,bevel=.004)
        box((.22,.03,.22),(0,-.215,1.32),m,bevel=.004); cyl(.058,.10,(0,-.27,1.32),b,(math.pi/2,0,0)); cyl(.064,.03,(0,-.32,1.32),b,(math.pi/2,0,0)); cyl(.05,.012,(0,-.338,1.32),mat('lente','#1c2a33',.02,coat=1) if not tapa else mat('leather'),(math.pi/2,0,0))
        if cloth: pano((0,.05,0))
    return P(g.objs,loc,rz)
def pano(l,s=1.0):
    vm=mat('paño','#070708',.95,tex='noise',scale=40,col2='#0e0e10',sheen=.5)
    def f(u,v):
        a=2*math.pi*u; r=.10+.17*min(1,v*2.2)+.06*v; sq=1/max(abs(math.cos(a)),abs(math.sin(a)))**.5; top=1.58-.02*v; z=top if v<.25 else top-(v-.25)*.75-.06*max(0,math.sin(a))*v
        return (l[0]+s*r*sq*math.cos(a)*(1+.07*v*math.sin(a*7)),l[1]+s*r*sq*math.sin(a)*(1.1+.07*v*math.cos(a*6)),l[2]+z)
    return grid(f,90,30,vm,cu=True,thick=.006)
def diecisiete():
    paisajes(); D=Deco('habitacion_17',10,(.11,.09,.07),.35); p=D.p; mat('papels','#5a4428',.75,tex='damask',scale=2.8,col2='#74592f',ramp=(.35,.55),dirt=.4); D.bcol='#e0b878'
    D.floor(4,4,96,96)
    for x0,y0,x1,y1,g in((4,4,96,4,()),(4,4,4,96,((.45,.595),)),(96,4,96,96,()),(4,96,96,96,())): D.m(x0,y0,x1,y1,g,m='papels',h=3.2)
    D.ceil(4,4,96,96,3.2); rug((p(50,56)[0],p(50,56)[1],0),3.6,2.5,'burg'); 
    def puerta(op): return gdoor((p(4,52)[0],p(4,52)[1],0),math.pi/2,op,num='17')
    office.phone((p(5.3,65)[0],p(5.3,65)[1],1.5),(0,0,math.pi/2),cortado=False)
    a=p(32,19)
    with rec() as g: bed((a[0],a[1]-.05,0),0,True,.35)
    for o in g.objs:
        if o.type in('MESH','CURVE') and o.data.materials and o.data.materials[0]==mat('iron'): o.data.materials[0]=mat('brass')
    hu=mat('hundido','#8f8a78',1); ball(.16,(a[0],a[1]+.6,.665),mat('linen'),scale=(1.2,.8,.12)); grid(lambda u,v:(a[0]+(u-.5)*.42*(1+.3*math.sin(v*6)),a[1]-.75+v*1.1,.618+.02*abs(u-.5)),10,16,hu,thick=.004); b=p(43,15); rtable(b,.24,.62); candle((b[0],b[1],.62),.14,6)
    m=p(61,16); table((m[0],m[1],0),0,1.6,.75,.77); lamp((m[0]+.62,m[1]+.18,.77),70); papers((m[0]-.25,m[1],.775),8,4,.2); [scribble((m[0]-.42,m[1]+.1),.26,.007,7,.782,.022,seed=2)]
    lathe([(0,0),(.045,0),(.05,.03),(.03,.05),(.02,.055),(.024,.07)],(m[0]-.6,m[1]+.15,.775),mat('vidriot','#3a1c0c',.08,coat=1)); tube([(m[0]-.6,m[1]+.15,.83),(m[0]-.5,m[1]+.22,1.05)],.006,mat('pluma','#7a5a38',.8),smooth=False); q=p(67,21); grid(lambda u,v:(q[0]+(u-.5)*.24,q[1]+(v-.5)*.19,.782+.028*abs(v-.5)**1.2),20,20,mat('paper'),thick=.0006); seat((m[0],m[1]-.75,0),math.pi-.5)
    c=p(93.4,24); cabinet((c[0],c[1],0),-math.pi/2,1.8,1.35,3,4,(0,4)); [cabinet((c[0],c[1]-1.6,0),-math.pi/2,.9,1.9,2,6)]; [folder((c[0]-.05,c[1]-.6+.0*i,1.36+.012*i),1.5+.1*i,.8,False) for i in range(3)]; [box((.02,.24,.30),(c[0]-.52+.036*i,c[1]+.6,1.12),mat('carp%d'%(i%3),('#c4a56a','#b08f55','#a88a5c')[i%3],.9),(0,.06,0),bevel=.002) for i in range(12)]
    # ventana imposible
    w=p(94.5,71)
    with rec() as g:
        f=mat('mahogv'); [box((.09,.12,1.9),(s*.75,0,1.7),f,bevel=.01) for s in(-1,1)]; [box((1.6,.14,.09),(0,0,z),f,bevel=.01) for z in(.75,2.65)]; box((.07,.09,1.9),(0,-.01,1.7),f,bevel=.01); box((1.5,.09,.07),(0,-.01,1.7),f,bevel=.01)
        for i in range(4): picture(.7,.92,(-.375+.75*(i%2),-.01,1.22+.96*(i//2)),imgmat('pais%d'%i,f'{HERE}/out/pais{i}.png',.4,emit=.8))
    P(g.objs,w,-math.pi/2); [light('AREA',(w[0]-.25,w[1]+y,1.7),cl_,16,.6,(0,w[1]+y,.4),sy=1.6) for y,cl_ in((.38,'#8fb0c4'),(-.38,'#ffd9a0'))]
    b=p(27,93); basin((b[0],b[1],0),math.pi); e=p(27,95); box((.8,.05,1.05),(e[0],e[1],1.62),mat('mahog'),bevel=.01); box((.68,.02,.93),(e[0],e[1]+.03,1.62),mat('mirror'),bevel=0); gas((p(16,95)[0],p(16,95)[1],2.0),math.pi,14); gas((p(47,4.5)[0],p(47,4.5)[1],2.1),0,18); [light('POINT',(*p(x,y)[:2],2.7),'#ffc27a',w_,.2) for x,y,w_ in((50,45,60),(25,70,24))]
    cm=lambda **k: fcam((p(50,56)[0],p(50,56)[1],0),-math.pi/2,**k)
    cr=lambda: (pj('crowe',(p(41,87)[0],p(41,87)[1],-.40),math.pi-.15,sit=True,elbow=1.3,nod=.25),[ball(.05,(p(41,87)[0]+s*.09,p(41,87)[1]+.92,.05),mat('piel1','#cfa287',.5,sss=.1),scale=(.8,1.6,1)) for s in(-1,1)])
    S0=lambda:D.S('habitacion_17',(90,90,1.75),(28,30,.95),20,key=.08,pre=lambda:(cm(),puerta(0)))
    S0(); D.board(lambda:(puerta(-1.2),cm(),cr()),8); S=D.S
    S('dentro_17',(5,53,1.7),(58,42,1.0),20,key=.1,pre=lambda:(cm(),puerta(-2.0))); S('telefono_317',(17,61,1.6),(5.2,65.3,1.42),42,pre=lambda:puerta(0)); S('cama_17',(40,45,1.6),(31.5,20,.55),32); S('mesa_tinta',(58,30,1.5),(55.5,15.5,.8),40); S('nota_en_blanco',(66.5,31,1.35),(66.8,21,.78),44)
    S('expediente_completo',(80,24,1.85),(90,17,1.12),36,key=.35); S('camara_tripode',(33,63,1.35),(49,56,1.2),36,pre=cm); S('ventana_imposible',(73,69,1.6),(95,71,1.65),28); S('espejo_lavabo',(30,76,1.5),(27,94.5,1.35),30); S('silas_crowe',(43,68,1.15),(41,86,.38),34,pre=cr)
    S('wren_se_vuelve',(66,38,1.4),(60,22,1.02),34,3.5,pre=lambda:(pj('wren',(m[0]-.0,m[1]-.72,0),math.pi-.0+2.55,sit=True,turn=.35,elbow=.8))); S('tras_wren',(66,58,1.5),(86,68,1.25),30,4,pre=lambda:(pj('wren',p(86,63),-1.35,elbow=1.1),[folder((p(83,81)[0]+.3*i-.3,p(83,81)[1]-.1*i,.01),.4*i,1,True) for i in range(3)]))
    S('otra_puerta',(28,55,1.6),(4.2,52,1.15),30,key=.1,pre=lambda:(puerta(2.0),picture(3.4,2.55,(p(4,52)[0]-1.2,p(4,52)[1],1.25),imgmat('despw','/home/user/the-black-veil/src/assets/art/escenas/despacho_wren.webp',.9,emit=1.1),(0,0,math.pi/2)),light('AREA',p(3,52,1.3),'#ffbd74',60,.8,p(30,54,.3),sy=1.8)))
    D.go()
def vispera():
    P2=HERE+'/out/foto54dos.png'; D=ext('ext_despacho',8,(.10,.12,.13),.14); office.HORA=(9,20); office.office(P2,lampw=120,nt=False); S=D.S
    dn=lambda op=0: gdoor((-2.93,1.86,0),math.pi/2,op,num='17')
    S('despacho_vispera',(1.95,-2.2,1.75),(-.75,.8,1.1),23,key=0,pre=dn); S('despacho_vacio',(.12,-2.42,1.66),(-.5,.6,1.02),22,key=0,pre=dn)
    S('reloj_antes',(-1.2,.45,1.88),(-2.85,.95,1.99),46,key=.5); S('nota_antes',(.36,-.30,1.16),(.14,.17,.80),46,key=.2,pre=lambda:box((.2,.14,.001),(.17,.16,.7925),mat('hueconota','#2c5c42',.95),(0,0,-.15),bevel=0)); S('fotografia_antes',(-.06,-.24,1.30),(-.19,.195,.79),46,key=.2); S('taza_antes',(.86,-.30,1.0),(.61,.13,.875),56,3.2,key=.2)
    def cajon():
        box((.70,.42,.012),(0,-.42,.60),mat('mahogv')); [box((.012,.42,.10),(s*.35,-.42,.64),mat('mahogv')) for s in(-1,1)]; box((.78,.03,.13),(0,-.64,.635),mat('mahogv'),bevel=.012); box((.14,.2,.025),(-.05,-.44,.62),mat('tapa','#0d0c0c',.45),(0,0,.2),bevel=.004); box((.13,.19,.02),(-.048,-.44,.621),mat('paper'),(0,0,.2),bevel=0); tube([(-.05,-.34,.635),(-.03,-.5,.636),(.0,-.58,.64)],.002,mat('red'))
    S('cajon_antes',(.28,-1.25,1.25),(-.02,-.45,.62),44,key=.8,pre=cajon)
    def libro():
        with rec() as g: [grid(lambda u,v,s=s:(s*(.002+u*.21),(v-.5)*.32,.02+.03*math.sin(min(1,u*2)*math.pi/2)*(1-u*.7)),20,4,mat('paper'),thick=.003) for s in(-1,1)]; [box((.22,.34,.01),(s*.11,0,.006),mat('burg'),bevel=.002) for s in(-1,1)]; [scribble((-.18+.21*q,.12),.15,.006,12,.05,.019,seed=q+3) for q in(0,1)]
        P(g.objs,(1.72,.05,.03),-1.2)
    S('chimenea_antes',(.75,-.35,1.15),(2.3,.17,.42),31,key=.5,pre=libro); S('telefono_antes',(1.75,-1.25,1.6),(2.9,-1.45,1.45),40,key=.4); S('puerta_antes',(-.25,-1.15,1.36),(.17,-2.5,1.16),36,key=.5)
    land=lambda: (box((5,.1,3),(0,-4.6,1.5),mat('plaster'),bevel=0),box((5,2.2,.05),(0,-3.6,-.03),mat('floor'),bevel=0))
    lz=[o for o in bpy.context.scene.objects if o.type=='LIGHT']
    tenue=lambda: light('POINT',(-.62,.5,1.15),'#ffb765',9,.05)
    som=lambda x,y,z=0,h='bombin',rz=0,**k: figura((x,y,z),rz,coat=('#0c0c0c','#080808'),tone='#141210',hatk=h,face=False,**k)
    S('dobbs_sube',(-.35,.0,1.5),(.05,-2.5,1.4),34,key=0,hide=lz,pre=lambda:(land(),tenue(),som(-.02,-2.86,-.05,'gorra',0,elbow=1.2),light('POINT',(.24,-3.0,1.25),'#ffb45e',26,.05),light('AREA',(0,-4.2,1.7),'#ffb45e',90,1.2,(0,-2.5,1.4))))
    S('tras_dobbs',(-.35,.0,1.5),(.05,-2.5,1.4),34,key=0,hide=lz,pre=lambda:(land(),tenue(),som(.28,-3.25,-.55,'gorra',math.pi,elbow=1.2),light('POINT',(.5,-3.5,.8),'#ffb45e',20,.05),light('AREA',(.4,-4.2,1.2),'#ffb45e',45,1.0,(0,-2.5,1.4))))
    S('pasos_escalera',(-.95,.35,1.5),(-.12,-2.5,1.35),30,key=.12,hide=lz,pre=lambda:(land(),tenue(),som(-.27,-2.80,-.05,'bombin'),som(.03,-2.84,-.10,None,male=False),som(.29,-2.78,-.12,'chistera'),light('AREA',(.15,-4.2,1.7),'#ffb45e',70,1.2,(0,-2.5,1.4)),gdoor((-1.28,-.75,0),1.15,0,num='17',frame_=False),light('AREA',(-2.4,1.2,1.7),'#ffd9a0',10,.5,(-1.4,.2,1.4))))
    S('relevo',(.45,-.9,1.6),(-2.6,1.6,1.25),30,None,key=.1,pre=lambda:(dn(1.9),pj('wren',(-2.05,1.5,0),-2.1,elbow=.5),figura((-1.75,2.1,0),1.1,**GRUPO[0]),figura((-2.35,.55,0),2.2,**GRUPO[1]),box((.9,.02,2.1),(-2.975,1.86,1.05),mat('sepia','#ffd28a',1,emit=2.2,ecol='#e8a850'),(0,0,math.pi/2),bevel=0),light('AREA',(-2.75,1.86,1.2),'#ffc26a',60,.8,(0,1.5,.6),sy=1.8)))
    S('huida_archivo',(-.7,1.35,1.55),(-2.9,1.86,1.15),25,None,key=.1,pre=lambda:(dn(1.9),box((.9,.02,2.1),(-2.975,1.86,1.05),mat('nochep','#5a7488',1,emit=.5,ecol='#7f9db0'),(0,0,math.pi/2),bevel=0),light('AREA',(-2.8,1.86,1.2),'#9fc0d8',55,.8,(0,1.6,.4),sy=1.8),figura((-2.5,1.88,0),-math.pi/2,**GRUPO[0]),figura((-1.95,1.45,0),-math.pi/2+.2,**GRUPO[1])))
    def cub2():
        pm=mat('paper')
        for i,(x,y,r) in enumerate(((-.32,.0,.15),(.0,-.06,-.08),(.32,.02,.1))):
            with rec() as g: box((.24,.15,.004),(0,0,.002),pm,bevel=.001); grid(lambda u,v:((u-.5)*.24*v,.075-.09*(1-v),.0065),10,10,pm,thick=.0006); lathe([(0,.008),(.014,.008),(.02,.005),(.021,0)],(0,-.01,.005),mat('lacre2','#0b090a',.22,coat=.6))
            P(g.objs,(x,y,.79),r)
            with rec() as g: [box((.03,.03,.36),(s*.13,0,.18),mat('gilt'),bevel=.006) for s in(-1,1)]; [box((.29,.03,.03),(0,0,z),mat('gilt'),bevel=.006) for z in(.015,.35)]; box((.25,.01,.32),(0,.01,.18),mat('oscret','#2a221a',.6),bevel=0); ball(.05,(0,.004,.22),mat('sincara','#b59a78',.8),scale=(.8,.12,1.1)); ball(.1,(0,.004,.08),mat('black'),scale=(1,.08,.8))
            P(g.objs,(x*1.35-.05,.42,.785),-x*.7)
        light('AREA',(-1.2,-.6,1.8),'#ffbd74',20,.25,(0,.2,.8))
    fr=[o for o in bpy.context.scene.objects if o.type!='LIGHT' and o.parent is None and .55>o.location.y>.05 and abs(o.location.x)<.75 and .77<o.location.z<.9 and o.location.x>-.4]
    S('acto2',(.35,-1.15,1.35),(0,.5,.98),30,key=0,pre=cub2,hide=[c for o in fr for c in [o,*o.children_recursive]])
    D.go()
def calleext():
    D=ext('ext_vispera',20,(.12,.16,.19),.5); calle(yy=6.5,vent=True); [box((1.3,40,.14),(s*0+0,0,-9),mat('piedra')) for s in()]
    def f():
        farola(-1.6,2.2,300); farola(3.4,4.4,160); figura((-1.1,1.7,.0),-.4,**GRUPO[0]); [figura((x,y,0),r,**{**GRUPO[i],'umb':i==2}) for i,(x,y,r) in enumerate(((1.0,1.2,-1.2),(1.6,1.8,-1.3),(2.2,1.0,-1.4),(2.7,1.7,-1.2)))]
        m=mat('mahogv'); q=Euler((-.62,0,0)); c=Vector((.2,-4.2,4.6))
        with rec() as g: [box((.05,.05,2.4),(x,0,0),m,bevel=.006) for x in(-.62,0,.62)]; [box((1.4,.05,.05),(0,0,z),m,bevel=.006) for z in(-.55,.02,.6)]; [box((1.2,.06,4),(s*1.25,0,0),mat('oscuro','#0a0908',1),bevel=0) for s in(-1,1)]; [box((4,.06,1.2),(0,0,s*1.2),mat('oscuro'),bevel=0) for s in(-1,1)]
        group(g.objs,tuple(c),(-.62*0,0,0)); light('AREA',(0,-6,9),'#7f9db0',500,6,(0,2,0))
    D.S('ventana_antes',(.2,-5.4,5.0),(.5,2.0,.6),30,key=0,pre=f,mist=(6,26)); D.go()
def pasillo17():
    D=ext('ext_pasillo17',6,(.08,.09,.09),.3); wp=mat('paredh','#2c2016',.8,tex='damask',scale=3.0,col2='#46301f',ramp=(.35,.55),dirt=.5); box((3,14,.05),(0,-3,-.025),mat('floor'),bevel=0); rug((0,-3.5,0),1.2,6.6,'burg')
    for s in(-1,1): wall(s*1.4,-9,s*1.4,.0,'paredh',h=3.2) if s>0 else wall(s*1.4,.0,s*1.4,-9,'paredh',h=3.2)
    for s in(-1,1): box((.86,.1,3.2),(s*.95,.05,1.6),wp,bevel=0)
    box((1.1,.1,1.1),(0,.05,2.7),wp,bevel=0); box((3,14,.05),(0,-3,3.2),mat('plaster'),bevel=0); [gas((s*1.32,y,2.0),-s*math.pi/2,8) for s in(-1,1) for y in(-2.6,)]
    def pl():
        gdoor((0,.0,0),0,.75,num='17'); box((.92,.02,2.1),(0,.9,1.05),mat('sepia','#ffd28a',1,emit=2.2,ecol='#e8a850'),bevel=0); light('AREA',(0,.6,1.3),'#ffc26a',170,.8,(-.3,-3,.2),sy=1.9)
    D.S('acto4',(-.35,-4.6,1.5),(.02,0,1.3),34,key=0,pre=pl,mist=(2,10)); D.go()
def cerca():
    """Primeros planos: certificados, mano, calco, puertas y papeles."""
    D=ext('ext_cerca',4,(.10,.11,.12),.18); box((4,4,.05),(0,0,-.025),mat('mahog'),bevel=0); S=D.S; pa,p2=mat('paper'),mat('paper2'); K=dict(key=0)
    luz=lambda p_=6,l=(-.42,.38,.3): (light('AREA',l,'#ffc68a',p_,.12,(0,0,0)),light('AREA',(.5,.4,.45),'#8fb0c4',p_*.45,.3,(0,0,0)))
    pale=mat('inkpal','#a8906a',.9)
    def hoja(w,h,l,r=0,m=pa): return box((w,h,.0012),(l[0],l[1],l[2] if len(l)>2 else .001),m,(0,0,r),bevel=.0004)
    def sello(x,y,z=.003,c='#7a1420',s=1): lathe([(0,.004),(.012*s,.004),(.016*s,.006),(.02*s,.003),(.021*s,0)],(x,y,z),mat('lac'+c,c,.25,coat=.6)); [tube([(x+.006*s*math.cos(a),y+.006*s*math.sin(a),z+.007),(x+.011*s*math.cos(a),y+.011*s*math.sin(a),z+.007)],.0005,mat('lac'+c),smooth=False,res=2) for a in [i*.6 for i in range(10)]]
    def cert(l=(0,0),r=0,z=.001,firma=mat('inkline')):
        with rec() as g:
            hoja(.21,.29,(0,0)); [box((.19,.0008,.0004),(0,s*.13,.002),mat('inkline'),bevel=0) for s in(-1,1)]; [box((.0008,.26,.0004),(s*.095,0,.002),mat('inkline'),bevel=0) for s in(-1,1)]; text('CERTIFICADO',.017,(0,.108,.002),mat('inkline'),font='garamond'); scribble((-.075,.075),.15,.005,8,.002,.0165,seed=4); scribble((-.02,-.085),.09,.013,1,.002,seed=8,m='inkpal' if firma is pale else 'inkline',r=.0007); sello(-.055,-.095)
        return P(g.objs,(l[0],l[1],z),r)
    S('doc_certificados',(.04,-.30,.42),(0,-.01,0),46,8,pre=lambda:(luz(),cert(r=.08)),**K)
    S('nombre_borrado',(.10,-.36,.27),(-.01,-.05,0),44,3.5,pre=lambda:(luz(7),cert((.0,.02),.1,.006,pale),cert((-.2,.09),.35),cert((.21,.12),-.3,.003)),**K)
    az=mat('azulp','#9fb0bd',.9,tex='paper',scale=12,col2='#7f92a2')
    S('doc_thorne',(.03,-.28,.38),(0,0,0),50,8,pre=lambda:(luz(),P([hoja(.19,.26,(0,0),0,az)],(0,0,0),-.1),P((lambda g:[scribble((-.075,.10),.15,.007,14,.002,.0145,seed=14)] and [])(0),(0,0,0)),[box((.18,.0004,.0003),(0,.1-.0145*i,.0018),mat('raya','#7a8a9a',.9),(0,0,0),bevel=0) for i in range(0)]),**K)
    def libro(m1=pa,cols=1,tapa='burg',filas=13,w=.16,h=.23,extra=None):
        with rec() as g:
            f=lambda u:.012+.014*math.sin(min(1,u*2.2)*math.pi)**.8*(u<.45)*(1-u)+.004*math.sin(u*3.1)
            for s in(-1,1): box((w+.008,h+.012,.005),(s*(w/2+.002),0,.003),mat(tapa),bevel=.0015); [grid(lambda u,v,s=s,k=k:(s*(.001+u*(w-.001*k)),(v-.5)*h,f(u)-.0016*k),26,3,m1,thick=.0003) for k in range(4)]
            for s in(-1,1):
                for c in range(cols): x0=(-w+.018 if s<0 else .026)+c*(w-.03)/cols; scribble((x0,h/2-.02),(w-.045)/cols-.006*(cols>1),.0052,filas,.0175,(h-.04)/filas,seed=3+c+s*5)
                if cols>1: [box((.0006,h-.02,.0004),((-w+.014 if s<0 else .022)+c*(w-.03)/cols,0,.0172),mat('red'),bevel=0) for c in range(1,cols)]
            if extra: extra()
        return P(g.objs,(0,0,0),-.09)
    vista=((.03,-.33,.36),(0,-.005,.005),48,8)
    S('doc_notas_crowe',*vista,pre=lambda:(luz(),libro(cols=2,tapa='leather')),**K); S('doc_acta_1854',*vista,pre=lambda:(luz(),libro(p2,1,'velvetg',14,extra=lambda:sello(.12,-.085,.016,'#1d4a33'))),**K)
    S('doc_libro_bell',*vista,pre=lambda:(luz(),libro(p2,3,'leather',15,.13,.2,lambda:[ball(.012+.006*(i%3),(-.09+.043*i,.05*math.sin(i*2.3),.0168),mat('grasa','#6d5430',.3,alpha=.45),scale=(1.2,1,.03)) for i in range(5)]),cyl(.012,.05,(.19,.06,.012),mat('brass'),(math.pi/2,0,.4))),**K)
    S('doc_registro',*vista,pre=lambda:(luz(),libro(pa,2,'burg',12,.19,.25)),**K)
    def proc(z=0):
        with rec() as g:
            grid(lambda u,v:((u-.5)*.3,(v-.5)*.24,.002+.010*(abs(u-.5)*2)**6),40,20,p2,thick=.0008); tube([(.066*math.cos(math.radians(110+i*8.2)),.066*math.sin(math.radians(110+i*8.2)),.0045) for i in range(41)],.0012,mat('inkline')); [tube([(.048*math.cos(a),.048*math.sin(a),.0045),(.084*math.cos(a),.084*math.sin(a),.0045)],.0007,mat('inkline'),smooth=False,res=2) for a in [math.radians(118+i*19.5) for i in range(17)]]; scribble((-.13,.1),.05,.004,12,.0045,.016,seed=5); scribble((.095,.1),.045,.004,12,.0045,.016,seed=6)
        return P(g.objs,(0,0,z),.06)
    S('doc_procedimiento',*vista,pre=lambda:(luz(),proc(),candle((-.2,.13,0),.06,.4)),**K)
    S('doc_carta_daniel',(.03,-.28,.38),(0,0,0),50,8,pre=lambda:(luz(),P([grid(lambda u,v:((u-.5)*.19,(v-.5)*.26,.002+.008*math.exp(-((v-.5)/.05)**2)),20,30,pa,thick=.0005)],(0,0,0),0),text('HOTEL MERIDIAN',.013,(0,.108,.0045),mat('burg2'),font='garamond'),box((.06,.0006,.0004),(0,.098,.004),mat('burg2'),bevel=0),scribble((-.075,.08),.15,.006,11,.0075,.0155,seed=17)),**K)
    def exp17():
        for i in range(17): box((.012,.24,.17),(-.13+.0165*i,0,.085),mat('carp%d'%(i%3),('#c4a56a','#b08f55','#a88a5c')[i%3],.9),(0,-.12,0),bevel=.001); box((.003,.05,.022),(-.13+.0165*i-.0,-.08+.055*(i%4),.18),pa,(0,-.12,0),bevel=0)
        box((.012,.24,.19),(.165,0,.095),mat('negra','#141210',.9),(0,-.12,0),bevel=.001); [box((.42,.014,.14),(.01,s*.135,.07),mat('mahog'),bevel=.003) for s in(-1,1)]; [box((.014,.28,.14),(.01+s*.21,0,.07),mat('mahog'),bevel=.003) for s in(-1,1)]
    S('doc_expediente_17',(-.16,-.42,.42),(.01,0,.09),48,6,pre=lambda:(luz(10),exp17()),**K)
    def calco():
        box((.6,.5,.004),(0,0,.0),mat('mesaluz','#fff2d0',1,emit=1.4,ecol='#ffe0a0'),bevel=0); P([hoja(.21,.15,(0,0,.004),0,mat('papelt','#e4d6b4',.9,alpha=.85))],(0,0,0),.05); scribble((-.08,.03),.16,.012,3,.0062,.03,seed=8,r=.0009); tr=mat('calcop','#e9ecdf',.4,alpha=.38); grid(lambda u,v:(.012+(u-.5)*.24,.01+(v-.5)*.18,.009+.004*math.sin(u*5+v*3)),20,20,tr); scribble((-.075,.034),.16,.012,3,.0145,.03,seed=8,r=.0008,m='iron')
    S('el_calco',(.05,-.26,.24),(0,0,0),46,5,pre=lambda:(calco(),light('AREA',(-.3,.3,.4),'#ffc68a',1.5,.1,(0,0,0))),**K)
    S('lista_tu_nombre',(.03,-.26,.30),(0,-.01,0),50,5,pre=lambda:(luz(5),hoja(.2,.27,(0,0),.04),scribble((-.07,.1),.10,.007,11,.002,.017,seed=21,strike=4),scribble((-.07,-.088),.05,.008,1,.002,seed=33,r=.0007),scribble((-.02,-.088),.06,.008,1,.002,seed=34,m='inkpal',r=.0006),tube([(.05,-.12,.006),(.13,.0,.006)],.0035,mat('black'),smooth=False)),**K)
    def cierre():
        luz(7); folder((.0,.0,.0),.06,1.0,True); box((.022,.5,.002),(-.2,0,.012),mat('red'),(0,0,.3),bevel=0); tube([(.06,-.13,.022),(.15,.02,.022)],.004,mat('black'),smooth=False); cyl(.0036,.03,(.052,-.143,.022),mat('brass'),(math.pi/2,0,-.54+math.pi),r2=.0004); lathe([(0,0),(.04,0),(.045,.03),(.02,.05),(.022,.06)],(.27,.16,.0),mat('ink'))
    S('cerrar_expediente',(.05,-.52,.50),(0,-.01,0),42,6,pre=cierre,**K)
    def mano():
        box((.4,.6,.04),(0,.1,.0),mat('mahog')); hs=[]
        def ex(V,H,PP): hs.append((tob(joint(V,'r-hand')),PP[np.unique(BODY)][:,2].min()))
        figura((0,0,0),0,True,.6,-.1,('#1b1a1a','#101010'),None,elbow=1.25,seed=9,tone='#cda48a',face=False,fine=True,extra=ex); h,z=hs[0]; print('MANO',h[0],h[1],h[2]-z,flush=True); [ball(.0,(0,0,0),pa) for _ in()]
        with rec() as g: scribble((-.032,.0),.06,.011,1,.0,seed=8,r=.0011); scribble((-.03,-.018),.045,.009,1,.0,seed=9,r=.0008,m='inkpal')
        P(g.objs,(h[0]+.0,h[1]-.055,h[2]-z+.030),1.2); light('AREA',(h[0]-.5,h[1]-.5,h[2]-z+.7),'#ffc68a',2.2,.15,(h[0],h[1],h[2]-z))
    from figuras import joint,tob,BODY
    hm=[(-.30,-.40,1.02)]
    S('tras_borrado',(-.42,-.62,1.52),(-.312,-.20,1.13),50,5,pre=mano,**K)
    D.go()
def privadas():
    D=ext('ext_privadas',6,(.10,.11,.12),.25); mat('papelb','#4a1520',.7,tex='damask',scale=2.6,col2='#6a2430',ramp=(.35,.55),dirt=.35); wall(-3,0,3,0,'papelb',h=3.0,gaps=[(2.42,3.58,2.2)]); box((8,6,.05),(0,-2.5,-.025),mat('floor'),bevel=0); gas((-1.15,-.1,2.0),0,22)
    def pt(c,num,pomo):
        gdoor((0,-.08,0),0,0,m=c); text('17',.24,(0,-.14,1.60),num,(math.pi/2,0,0),'garamond',.004); [ball(.042,(.38,-.17,1.02),pomo)]; light('AREA',(-1.0,-2.0,2.1),'#ffc890',42,.3,(0,0,1.2))
    D.S('puerta_verde',(-.35,-2.5,1.5),(0,0,1.25),38,key=0,pre=lambda:(mat('verdebot','#0f3a28',.3,coat=.6),pt('verdebot',mat('pintbl','#e6e2d4',.7),mat('brass')))); D.S('puerta_burdeos',(-.35,-2.5,1.5),(0,0,1.25),38,key=0,pre=lambda:(mat('burdeos','#5a1220',.3,coat=.6),pt('burdeos',mat('brass'),mat('porc')))); D.go()
if __name__=='__main__': main(dict(habitacion_17=diecisiete,despacho=vispera,calleext=calleext,pasillo17=pasillo17,cerca=cerca,privadas=privadas))
