from decorado import *
from acto2 import ext,farola
from acto3 import mansion,coche
from acto4 import fcam,pano
def hierba(cx,cy,w,d,n,h=.09,m=None,seed=1,hueco=None):
    """Briznas de hierba en una sola malla."""
    r=np.random.default_rng(seed); x=cx+(r.random(n)-.5)*w; y=cy+(r.random(n)-.5)*d; a=r.random(n)*6.28; k=h*(.5+r.random(n)); l=k*(.2+.5*r.random(n)); t=.004+.02*h
    if hueco: q=(abs(x-hueco[0])<hueco[2])&(abs(y-hueco[1])<hueco[3]); k=np.where(q,k*.25,k)
    c,s=np.cos(a),np.sin(a); V=np.stack([np.c_[x-t*s,y+t*c,0*x],np.c_[x+t*s,y-t*c,0*x],np.c_[x+l*c,y+l*s,k]],1).reshape(-1,3); me=bpy.data.meshes.new('h'); me.from_pydata(V.tolist(),[],np.arange(3*n).reshape(-1,3).tolist()); return link(me,'h',m or mat('grass'),(0,0,0),(0,0,0))
FEM={1,3,6,8,10,13,15}
T=[('#24211d','#181613'),('#3a352c','#282419'),('#15161a','#0d0e11'),('#4d4638','#38321f')]; DR=[('#7c7360','#5f5745'),('#2a1c20','#1b1215'),('#b5ab95','#958b74'),('#3a3f38','#262a25')]
def huesped(k,l,r=0,**kw):
    rr=random.Random(60+k); f=k in FEM; a=dict(male=not f,age=rr.choice((.15,.4,.7,.9)),weight=rr.uniform(-.3,.4),coat=T[k%4],hatk=None if f or k%3==0 else rr.choice(('chistera','chistera','hongo_blando')),long_=not f and k%2==0,dress=DR[k%4],seed=60+k,turn=rr.uniform(-.15,.15),elbow=rr.choice((0,.2)),hairc=rr.choice(('#2a1c12','#8b8478','#4a3220'))); a.update(kw); return figura(l,r,**a)
def filas(x0,y0,fuera=(5,7),sp=(1.5,1.05,1.7)):
    """Diez huéspedes en tres filas, con dos huecos en la segunda."""
    k=0
    for m,y,z,s in((3,y0+1.55,.75,sp[0]),(6,y0+.75,.50,sp[1]),(3,y0-.05,.25,sp[2])):
        for j in range(m):
            if k not in fuera: huesped(k,(x0+(j-(m-1)/2)*s,y,z))
            k+=1
def cesped():
    D=Deco('huesped_dieciocho',26,(.12,.17,.22),.6); p=D.p; D.bcol='#b4b8b4'; esc=mat('escarcha','#5f7068',1,tex='noise',scale=9,col2='#2f3d36',ramp=(.3,.7),bump=.5)
    box((90,80,.05),(0,0,-.025),esc,bevel=0); hierba(0,-1,24,15,26000,.07,mat('brizna','#8a9c94',.9)); cx,cy,_=p(50,20); Y=8.6
    mansion(Y,6); fr=p(50,53); [tree((x,y,0),h,i) for i,(x,y,h) in enumerate(((-11.5,6.5,8),(12,7,9),(-13,10,9),(14,10,8)))]
    # carro laboratorio
    a=p(12.5,50)
    with rec() as g:
        w=mat('carro','#2b1a14',.5,tex='wood',scale=2,col2='#160c08'); box((1.7,3.0,.1),(0,0,.8),w,bevel=.01); [box((.05,3.0,1.0),(s*.85,0,1.3),w,bevel=.01) for s in(-1,1)]; box((1.7,.05,1.0),(0,1.5,1.3),w,bevel=.01); grid(lambda u,v:(.9*math.cos(math.pi*u),(v-.5)*3.2,1.8+.62*math.sin(math.pi*u)),30,8,mat('lona','#5d584a',.95,tex='noise',scale=9,col2='#403c31'),thick=.02)
        for s in(-1,1):
            for y in(-1,1): tube([(s*1.0,y+.45*math.cos(t),.45+.45*math.sin(t)) for t in [k*.35 for k in range(19)]],.03,w); [tube([(s*1.0,y,.45),(s*1.0,y+.44*math.cos(t),.45+.44*math.sin(t))],.013,w,smooth=False) for t in [k*.785 for k in range(8)]]
        tube([(0,-1.5,.7),(0,-3.0,.35)],.035,w,smooth=False)
    P(g.objs,(a[0]-.5,a[1]+1.0,0),0); b=p(15.5,47); table((b[0]+.6,b[1],0),0,1.5,.65,.8,'pine'); [box((.34,.26,.05),(b[0]+.1+.42*i,b[1],.83),mat('porc'),bevel=.01) for i in range(3)]; [box((.3,.22,.01),(b[0]+.1+.42*i,b[1],.852),mat('liq%d'%i,('#20180f','#3a4a44','#1a2226')[i],.05,coat=1),bevel=0) for i in range(3)]; box((.34,.12,.3),(b[0]+1.15,b[1]+.15,.95),mat('mahog'),bevel=.01); lr=mat('rojol','#ff3a20',.3,emit=9,ecol='#ff2a10'); lathe([(.05,0),(.05,.13),(0,.17)],(b[0]-.05,b[1]+.2,.8),lr); light('POINT',(b[0]+.1,b[1]-.1,1.3),'#ff5a30',16,.08)
    c=p(21,58); rtable(c,.32,.7); box((.24,.32,.012),(c[0],c[1],.71),mat('leather'),(0,0,.2),bevel=.002); box((.22,.3,.012),(c[0],c[1],.72),mat('paper'),(0,0,.2),bevel=0)
    with rec() as g: scribble((-.08,.12),.13,.008,12,0,.02,seed=5,strike=6,r=.0008)
    P(g.objs,(c[0],c[1],.7275),.2); quinque((c[0]+.2,c[1]+.12,.70),10,.7)
    # puerta sola
    d=p(83,50); pt=lambda op=0:(gdoor((d[0],d[1],0),0,op,num='17'),light('AREA',(d[0]-.8,d[1]-1.8,2.2),'#ffd9a0',30,.3,(d[0],d[1],1.1))); 
    # apeadero, vía y tren (mira hacia el prado)
    e=p(50,87); box((19,1.6,.3),(0,e[1],.15),mat('tablas','#4a3a28',.85,tex='wood',scale=1.5,stretch=(1,9,1),col2='#2a2016',bump=.3),bevel=.02); ri=mat('rail','#8a8f94',.25,1); yv=p(0,97)[1]; [box((40,.07,.13),(0,yv+s*.7,.07),ri,bevel=0) for s in(-1,1)]; farola(p(30,0)[0],e[1]-.4,90,2.6); farola(p(70,0)[0],e[1]-.4,90,2.6)
    def tren():
        with rec() as g: coche(-6,0,2,humo=False)
        P(g.objs,(0,yv+1.3,1.0),math.pi)
    fl=lambda **k: filas(cx,cy-.75+.35,**k); cm=lambda **k: fcam((fr[0],fr[1],0),math.pi,**k)
    silla=lambda x=69,y=22.5: seat((*p(x,y)[:2],0),0); wr=lambda: (silla(),pj('wren',(p(70.5,20)[0]+.25,p(70.5,20)[1]+.1,0),.1,elbow=1.0))
    luna=lambda q=1: (light('AREA',(-9,-10,14),'#a8c4dc',2600*q,7,(0,5,0)),light('AREA',(0,4.2,5.5),'#ffc27a',160*q,3,(0,6.2,.8)))
    D.board(lambda:(fl(),wr(),cm(),pt(),pj('finch',p(77,59),-.5,elbow=1.2),pj('bell_joven',(p(40,86)[0],p(40,86)[1],.3),math.pi+.3,elbow=1.2),tren()),15); S=D.S; N=dict(mist=(9,40))
    S('huesped_dieciocho',(47,83,2.0),(51,20,1.5),28,key=0,pre=lambda:(luna(),fl(),wr(),cm(),pt()),**N); S('cesped',(47.5,66,1.75),(50.6,20,1.35),25,key=0,pre=lambda:(luna(),fl(),wr(),cm()),**N); S('acto5',(56,70,1.25),(48,20,2.2),25,key=0,pre=lambda:(luna(),cm()),**N)
    S('camara_final',(44,45,1.55),(50,53.5,1.3),42,key=.8,keycol='#cfdde4',pre=lambda:(luna(),cm(tapa=True)),**N); S('fila_huespedes',(41,35,1.55),(45,17,1.45),34,key=.35,pre=lambda:(luna(),fl(),[ball(.09,(cx-2.4+1.05*i,cy-1.1,1.95),mat('vaho','#dfe8ee',1,alpha=.05),scale=(1.4,1.6,1)) for i in range(5)]),**N)
    S('dos_huecos',(57,36,1.7),(55,18,1.35),32,key=.35,pre=lambda:(luna(),fl()),**N); S('wren_cesped',(66,34,1.5),(70,20,1.15),40,key=.6,pre=lambda:(luna(),wr(),fl()),**N)
    S('placa_final',(17,56,1.6),(17.6,47,.86),36,key=.4); S('libreta_nombres',(21.4,63,1.4),(21.2,58,.72),46,key=.5); S('puerta_cesped',(76,66,1.45),(83,50,1.2),32,key=0,pre=lambda:(luna(),pt()),**N)
    S('finch_cesped',(74.5,70,1.5),(77.3,58.5,1.25),36,key=.6,pre=lambda:(luna(),pt(),pj('finch',p(77,58),-.35,elbow=1.25),box((.42,.3,.015),(p(77,58)[0]-.27,p(77,58)[1]-.42,1.03),mat('silver')),cup((p(77,58)[0]-.35,p(77,58)[1]-.42,1.04),True,1.2),cup((p(77,58)[0]-.18,p(77,58)[1]-.45,1.04),True,1.2)),**N)
    S('bell_joven',(47,79.5,1.75),(40.3,88,1.5),32,key=2.2,keycol='#ffd2a0',pre=lambda:(luna(),tren(),pj('bell_joven',(p(40,87)[0],p(40,87)[1],.3),math.pi-.6,elbow=1.25),quinque((p(40,87)[0]+.45,p(40,87)[1]+.35,1.15),14,1.0)),**N)
    fg=lambda q=1:(light('POINT',(fr[0]+.9,fr[1]+.6,2.2),'#ffffff',5200*q,.15),light('AREA',(0,2,2.5),'#f4f8ff',900*q,2,(0,6.5,1.2)))
    S('fogonazo',(45,40,1.6),(51,18,1.45),26,key=0,pre=lambda:(fl(),wr(),fg()),**N); hu=lambda:[ball(random.Random(i).uniform(.35,.9),(fr[0]+random.Random(i+50).uniform(-2.2,2.2),fr[1]+random.Random(i+90).uniform(1.0,2.6),random.Random(i+7).uniform(1.0,3.4)),mat('humo','#e6ecf0',1,alpha=.045,emit=.35,ecol='#cdd6dc'),n=18) for i in range(34)]
    S('tras_fogonazo',(47,62,1.7),(51,20,1.4),26,key=0,pre=lambda:(luna(),fl(fuera=(5,7,10)),wr(),cm()),mist=(4,20))
    def pañomano():
        luna(); fl(); wr(); x,y=p(54.5,44)[:2]; figura((x,y,0),0+math.pi,**{**GRUPO[0],'elbow':.5}); vm=mat('paño2','#070708',.95,sheen=.5); grid(lambda u,v:(x-.42+(u-.5)*.34*(1+.9*v)+.03*math.sin(u*19)*v,y+.16+.05*math.sin(u*14+v*3),1.02-.80*v),50,30,vm,thick=.006)
    S('las_tres_diecisiete',(55,51,1.6),(50.5,19,1.3),28,key=0,pre=pañomano,**N)
    S('bajo_el_velo',(46.5,62.5,1.75),(50.3,52.5,1.3),36,key=.6,keycol='#cfdde4',pre=lambda:(luna(),fl(),cm(cloth=True),figura((fr[0]+.05,fr[1]-.72,0),math.pi,**{**GRUPO[0],'hatk':None,'nod':.35,'elbow':1.0})),**N)
    def ocupado(): luna(); fl(); cm(cloth=True); figura((fr[0],fr[1]-.62,-.12),math.pi,**{**GRUPO[0],'hatk':None,'nod':.5}); pano((fr[0],fr[1]-.50,.06),1.15); pj('wren',(fr[0]+1.5,fr[1]+.6,0),math.pi-.7,elbow=1.0)
    S('sitio_ocupado',(43.5,68,1.6),(51.5,50,1.25),34,key=.5,keycol='#cfdde4',pre=ocupado,**N)
    S('final_notario',(45,45,1.3),(52.2,54,.98),36,key=.7,keycol='#ffe0b8',pre=lambda:(luna(),cm(),seat((p(53.6,54)[0],p(53.6,54)[1],0),math.pi-.6),pj('wren_viejo',(p(53.6,54)[0],p(53.6,54)[1],0),math.pi-.45,sit=True,elbow=.7)),**N)
    def lista():
        luna(1.1); fl(fuera=(5,7,9)); wr(); huesped(9,(cx-.2,cy-1.15,0),math.pi-.75,elbow=1.15,nod=-.1); huesped(4,(cx+1.15,cy-.95,.0),.5,elbow=.6); pt(1); light('AREA',(cx-3,cy-4,3.2),'#ffcf98',150,1.2,(cx,cy,1.4))
    S('pasar_lista',(45.5,37,1.55),(50.5,19,1.35),30,key=.3,pre=lista,**N)
    D.go()
def vuelta():
    D=Deco('tren_de_vuelta',24,(.80,.62,.50),.75); p=D.p; D.bcol='#ffdcb0'; g_=mat('prado','#5a6636',1,tex='noise',scale=3,col2='#3c4a26',bump=.5); box((120,110,.05),(0,20,-.03),g_,bevel=0); br=mat('brizna2','#7d8a48',.9); hierba(0,p(0,22)[1],24,9,22000,.10,br,hueco=(*p(38,20)[:2],.52,1.05))
    h=p(38,20); box((1.0,2.1,.02),(h[0],h[1],.0),mat('seca','#a08a4c',1,tex='noise',scale=14,col2='#7d6a38'),bevel=0); tb=mat('tablas','#6a543a',.85,tex='wood',scale=1.5,stretch=(1,9,1),col2='#3a2c1e',bump=.3); a0,a1=p(4,49),p(96,70); box((a1[0]-a0[0],a0[1]-a1[1],.3),(0,(a0[1]+a1[1])/2,.15),tb,bevel=.02)
    [tree((*p(x,y)[:2],0),h_,i) for i,(x,y,h_) in enumerate(((3,6,6),(95,8,7),(88,3,6)))]; Z=.3
    t=p(63,24); box((.46,.32,.02),(t[0],t[1],.12),mat('silver'),(.03,.04,.2),bevel=.004); [cup((t[0]+x,t[1]+y,.13),False,1.2) for x,y in((-.12,.03),(.06,-.05),(.14,.09))]; lathe([(0,0),(.06,0),(.09,.05),(.07,.12),(.03,.14),(0,.16)],(t[0]-.02,t[1]+.1,.13),mat('silver'))
    # furgón de correos (sin techo en el tablero)
    k=dict(m='verdev',wains=False,h=2.3); mat('verdev','#1c3327',.4,tex='wood',scale=2,stretch=(9,9,1),col2='#12241c',coat=.4); [D.m(*q,gaps=g,**k) for q,g in(((56,50,92,50),((.35,.6),)),((56,67,92,67),()),((56,50,56,67),((.3,.65),)),((92,50,92,67),()))]; D.floor(56,50,92,67,'pine',Z+.02)
    lona=mat('lona','#a8987a',.95,tex='noise',scale=30,col2='#8a7a5c',bump=.4); sq=p(66,57)
    for i,(x,y,r) in enumerate(((0,0,.42),(-1.0,-.7,.36),(-.5,-1.1,.34))): lathe([(0,0),(r*.8,.0),(r,.18),(r*.95,.5),(r*.55,.72),(r*.3,.78),(r*.42,.9),(r*.2,.86)],(sq[0]+x,sq[1]+y,Z+.03),lona); 
    [box((.2,.13,.004),(sq[0]+.1*i-.12,sq[1]-.36-.05*i,Z+.05+.006*i),mat('paper'),(0,0,.5*i),bevel=0) for i in range(4)]; box((.22,.14,.004),(sq[0]-.02,sq[1]-.06,Z+.93),mat('paper'),(.25,0,.3),bevel=0); b=p(80,60); pr=mat('prensa','#c4b590',.95)
    for j in(0,1): [box((.44,.34,.016),(b[0]+.7*j,b[1]+.25*j,Z+.04+.017*i),pr,(0,0,.02*math.sin(i*5)+.2*j),bevel=.002) for i in range(18-7*j)]; tube([(b[0]+.7*j-.23,b[1]+.25*j,Z+.35-.12*j),(b[0]+.7*j+.23,b[1]+.25*j,Z+.35-.12*j)],.005,mat('cuerda','#c9b888',.9),smooth=False); tube([(b[0]+.7*j,b[1]+.25*j-.18,Z+.35-.12*j),(b[0]+.7*j,b[1]+.25*j+.18,Z+.35-.12*j)],.005,mat('cuerda'),smooth=False)
    with rec() as g: box((.38,.03,.001),(0,.13,0),mat('black'),bevel=0); scribble((-.18,.09),.10,.006,12,0,.019,seed=3); scribble((-.05,.09),.10,.006,12,0,.019,seed=4); scribble((.08,.09),.10,.006,12,0,.019,seed=5)
    P(g.objs,(b[0],b[1]+.0,Z+.352))
    # coche salón, sin techo en el tablero
    k=dict(m='panel',wains=False,h=2.4); mat('panel','#5a3018',.3,tex='wood',scale=2.2,stretch=(9,9,1),col2='#2d160a',coat=.5,bump=.1); [D.m(*q,**k) for q in((10,77,90,77),(10,95,90,95),(10,77,10,95),(90,77,90,95))]; D.floor(10,77,90,95,'floor',.04); techo=box((19.2,3.3,.06),(0,p(0,86)[1],2.45),mat('panel'),bevel=0); D.techo.append(techo); rug((*p(50,86)[:2],.045),12,1.7,'velvetb')
    def ven(e=2.0): [box((1.1,.02,.85),(p(x,0)[0],p(0,77)[1]-.085,1.45),mat('albav','#ffd9a0',1,emit=2.0,ecol='#ffc27a'),bevel=0) for x in(18,30,42,54,66,78)]; [light('AREA',(p(x,0)[0],p(0,77)[1]-.2,1.5),'#ffc98a',40*e,1.0,p(x,92,.4)) for x in(24,42,60,78)]
    ven(.6); [seat((*p(x,y)[:2],.04),r,'mahog') if q else chair((*p(x,y)[:2],.04),r) for x,y,r,q in((38,83.5,0,0),(26,89,math.pi/2,0),(47,90,-1.9,0),(70,90,-1.4,0),(79,84,.4,0))]; m=p(62,86); rtable((m[0],m[1],.04),.42,.7); mf=imgmat('foto54f',HERE+'/out/foto54t.png',.4)
    box((.30,.24,.004),(m[0]-.06,m[1]-.03,.775),mat('paper2'),(0,0,.3),bevel=0); picture(.27,.21,(m[0]-.06,m[1]-.03,.780),mf,(-math.pi/2,0,.3)); cup((m[0]+.2,m[1]+.12,.75),True,1.1)
    ri=mat('rail','#8a8f94',.25,1); [box((60,.07,.13),(0,p(0,86)[1]+s*.72,-.02),ri,bevel=0) for s in(-1,1)]
    def tren():
        with rec() as g: coche(-10,0,3,humo=True)
        P(g.objs,(0,p(0,76)[1]+.12,1.0),math.pi)
    sol=lambda e=1: (light('AREA',(-16,26,9),'#ffc98a',9000*e,7,(0,0,0)),light('AREA',(4,18,12),'#c9d4dc',1200*e,8,(0,0,0)))
    be=lambda **k_: (pj('bell_joven',(*p(19,57)[:2],Z),.3,elbow=1.25,**k_),quinque((p(19,57)[0]-.28,p(19,57)[1]-.45,Z+.85),2,.9)); ha=lambda r=.1: pj('hargreaves',(*p(35,60)[:2],Z),r); ma=lambda: pj('marlowe',(*p(38,83.5)[:2],.04),0,sit=True,elbow=.7)
    gr=lambda L:[figura((*p(x,y)[:2],z),r,**GRUPO[i]) for i,(x,y,r,z) in enumerate(L)]
    D.board(lambda:(be(),ha(),ma()),9); S=D.S; N=dict(mist=(9,70))
    S('tren_de_vuelta',(30,9,2.1),(44,66,1.1),24,key=0,pre=lambda:(sol(),tren(),be(),ha(math.pi),gr(((40,38,.1,0),(44,34,0,0),(49,37,-.1,0)))),**N); S('huella_puerta',(43,41,2.0),(38,20,.0),34,key=0,pre=sol,**N); S('finch_alba',(66.5,33,1.0),(63,24,.16),44,key=0,pre=sol,**N)
    S('bell_alba',(21,71,1.75),(18.8,57,1.55),38,key=2.0,pre=lambda:(sol(),be()),**N); S('hargreaves_alba',(37,74,1.8),(35,60,1.62),40,key=2.0,pre=lambda:(sol(),ha()),**N); S('saca_correo',(68,65.5,1.7),(65.4,57,.72),30,key=.5,pre=lambda:sol(.5)); S('periodico_alba',(82,66,1.45),(80.6,59.6,.45),34,key=.5,pre=lambda:sol(.5))
    S('marlowe_alba',(41,93,1.4),(37.8,84.5,1.0),36,key=.5,pre=lambda:(ma(),ven())); S('bolsillos',(63.2,90.5,1.3),(61.8,86,.75),42,key=.4,pre=ven)
    S('camino_de_vuelta',(87,88,1.65),(40,85,1.0),23,key=.06,pre=lambda:(ven(),ma(),[pj(dict(GRUPO[i],hatk=None),(*p(x,y)[:2],.04),r,sit=True,nod=.15) for i,(x,y,r) in enumerate(((70,90,-1.4),(47,90,-1.9)))]))
    D.go()
def alba():
    """El prado sin casa, al amanecer."""
    D=ext('ext_alba',40,(.86,.64,.47),1.0); g_=mat('prado','#5a6636',1,tex='noise',scale=3,col2='#3c4a26',bump=.5); [grid(lambda u,v:((u-.5)*170,-14+v*160,-.02+3.2*max(0,v-.18)*math.sin(u*7+1)+2.5*max(0,v-.3)),60,60,g_)]; S=D.S
    br=mat('brizna2','#7d8a48',.9); [tree((x,y,0),h,i) for i,(x,y,h) in enumerate(((-13,24,8),(-9,30,9),(15,28,9),(20,36,10)))]
    sol=lambda e=16000: (light('AREA',(16,46,9),'#ffc98a',e,7,(0,0,0)),ball(1.6,(13,95,10),mat('sol','#fff0c8',1,emit=9,ecol='#ffdf9a')))
    S('amanecer',(0,-9,1.7),(1.5,20,2.6),26,key=0,pre=lambda:(sol(),hierba(0,3,30,24,40000,.16,br),[figura((x,y,0),math.pi+r,**GRUPO[i]) for i,(x,y,r) in enumerate(((-1.7,-1.6,.1),(-.8,-1.2,0),(.2,-1.7,-.1),(1.1,-1.3,-.1)))]),mist=(12,110))
    S('final_velada',(.35,-1.05,.62),(0,.0,.08),36,key=0,pre=lambda:(sol(5000),hierba(0,.6,5,5,30000,.10,br),box((.36,.28,.008),(0,0,.105),mat('placan','#010102',.95),(.12,-.1,.25),bevel=.001),light('AREA',(1.2,1.6,1.4),'#ffe0b0',40,.5,(0,0,.1))),mist=(3,60))
    sec=mat('seca','#a08a4c',1,tex='noise',scale=14,col2='#7d6a38'); S('final_olvido',(.7,-4.2,2.1),(0,.3,.0),32,key=0,pre=lambda:(sol(7000),hierba(0,3,16,18,60000,.17,br,hueco=(0,.3,.5,1.05)),box((1.0,2.1,.02),(0,.3,.005),sec,bevel=0),hierba(0,.3,1.0,2.1,2500,.05,mat('briznas','#b39c58',.9))),mist=(8,80)); D.go()
def reloj18():
    """Las 3:18 en un reloj de bolsillo, entre dos manos con frío."""
    from figuras import joint,tob,BODY
    D=ext('ext_reloj18',6,(.10,.14,.19),.45); K=dict(key=0); box((9,9,.02),(0,0,-.01),mat('escarcha2','#33423d',1,tex='noise',scale=9,col2='#1c2723'),bevel=0)
    def m():
        hs=[]
        def ex(V,H,PP):
            hs.append((tob(joint(V,'r-hand')),PP[np.unique(BODY)][:,2].min()))
        figura((0,0,0),0,True,.35,-.1,('#22242a','#121317'),None,elbow=1.25,seed=9,tone='#cda48a',face=False,fine=True,extra=ex)
        h,z=hs[0]; c=(h[0]-.012,h[1]-.095,h[2]-z+.024)
        with rec() as g:
            lathe([(0,0),(.05,0),(.058,.008),(.058,.018),(.052,.024),(.049,.024)],(0,0,0),mat('silver')); cyl(.050,.002,(0,0,.021),mat('esfera','#efe8d6',.35),n=48)
            for k in range(12): t=k*math.pi/6; box((.0022,.009,.0008),(.042*math.sin(t),.042*math.cos(t),.0226),mat('black'),(0,0,-t),bevel=0)
            for t,l,w in((math.pi/6*(3+18/60),.024,.0032),(math.pi/30*18,.037,.0022)): box((w,l,.001),(l/2*math.sin(t),l/2*math.cos(t),.0238),mat('black'),(0,0,-t),bevel=0)
            ball(.008,(0,.066,.012),mat('silver')); tube([(.011*math.cos(q),.080+.011*math.sin(q),.012) for q in [z*.4 for z in range(17)]],.0018,mat('silver'))
        P(g.objs,c,.35)
        light('AREA',(c[0]-.5,c[1]-.5,c[2]+.7),'#ffc68a',3.2,.18,c); light('AREA',(c[0]+.8,c[1]+.3,c[2]+.9),'#a8c4dc',5,.4,c)
    D.S('tres_dieciocho',(-.40,-.66,1.50),(-.312,-.22,1.13),50,pre=m,**K); D.go()
def pared():
    """La fotografía de 1854 con alguien bajo el velo."""
    import post; f=HERE+'/out/velo54.png'
    if os.path.exists(HERE+'/out/bajo_el_velo.exr'): post.antigua(HERE+'/out/bajo_el_velo.exr',f)
    D=ext('ext_pared',5,(.10,.11,.10),.2); mat('papelv','#1c3327',.75,tex='damask',scale=3.2,col2='#2d4c39',ramp=(.35,.55),dirt=.5); wall(-2.5,0,2.5,0,'papelv',h=3.0); box((5,5,.05),(0,-2.4,-.025),mat('floor'),bevel=0)
    portrait((0,-.09,1.62),0,1.0,.78,f if os.path.exists(f) else 'privadas/foto_otros'); D.S('final_huesped',(-.45,-1.75,1.55),(.02,0,1.6),38,key=.7,pre=lambda:light('POINT',(.7,-.8,2.1),'#ffb765',22,.08)); D.go()
if __name__=='__main__': main(dict(huesped_dieciocho=cesped,tren_de_vuelta=vuelta,alba=alba,reloj18=reloj18,pared=pared))
