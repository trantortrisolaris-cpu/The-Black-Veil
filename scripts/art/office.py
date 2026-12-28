from lib import *
def materials():
    mat('mahog','#4a1f10',.32,tex='wood',scale=2.2,stretch=(1,9,9),col2='#1f0b06',ramp=(.3,.7),coat=.5,bump=.12,dirt=.35)
    mat('mahogv','#43200f',.4,tex='wood',scale=2.2,stretch=(9,9,1),col2='#1d0c07',ramp=(.3,.7),coat=.3,bump=.12,dirt=.35)
    mat('floor','#4a3322',.45,tex='wood',scale=1.5,stretch=(14,1,1),col2='#21150d',bump=.3,dirt=.45,coat=.12)
    mat('paperw','#1c3327',.75,tex='damask',scale=3.2,stretch=(1,1,.7),col2='#2d4c39',ramp=(.35,.55),dirt=.5,bump=.1)
    mat('plaster','#6d6250',.9,tex='noise',scale=3,col2='#4b4335',dirt=.3)
    mat('brass','#b98a3c',.28,1,tex='noise',scale=20,col2='#7d5a22',dirt=.3); mat('gilt','#c79a45',.35,1,tex='noise',scale=30,col2='#7a5520',bump=.25)
    mat('iron','#1b1a19',.5,.6,tex='noise',scale=30,col2='#2c2926',bump=.3); mat('blotter','#1f4a33',.95,tex='noise',scale=60,col2='#183b29',dirt=.25)
    mat('paper','#e4d6b4',.85,tex='paper',scale=9,col2='#c9b78e',dirt=.12); mat('paper2','#c8b48a',.9,tex='paper',scale=14,col2='#a58d60',dirt=.3)
    mat('porc','#efe9dc',.12,coat=1); mat('tea','#3b1505',.05); mat('ink','#07070c',.1); mat('black','#0b0a09',.5); mat('glass','#ffffff',.02,trans=1); mat('gshade','#f3e2b8',.35,trans=.35,emit=2.6,ecol='#ffb45c')
    mat('red','#7a1420',.5,sheen=.5); mat('leather','#2b120c',.45,tex='noise',scale=60,col2='#3b1a10',bump=.25); mat('burg','#47121a',.9,tex='noise',scale=70,col2='#2d0b11'); mat('burg2','#7d5a2c',.9)
    mat('inkline','#4a2a14',.9); mat('white','#d9d0bb',.6)
def desk(x=0,y=.25):
    W,D,H=1.9,.95,.78
    with rec() as g:
        box((W,D,.045),(0,0,H-.022),mat('mahog'),bevel=.014,seg=3); box((W-.06,D-.06,.03),(0,0,H-.06),mat('mahog'),bevel=.01)
        for s in(-1,1):
            box((.5,D-.12,.62),(s*.66,0,.36),mat('mahog'),bevel=.008); box((.54,D-.08,.05),(s*.66,0,.03),mat('mahog'),bevel=.01)
            for k in range(3):
                z=.17+k*.185; box((.42,.03,.16),(s*.66,-(D-.12)/2-.005,z),mat('mahogv'),bevel=.012); 
                for q in(-.08,.08): ball(.012,(s*.66+q,-(D-.12)/2-.03,z+.02),mat('brass'))
                tube([(s*.66-.08,-(D-.12)/2-.035,z+.02),(s*.66-.06,-(D-.12)/2-.05,z-.012),(s*.66+.06,-(D-.12)/2-.05,z-.012),(s*.66+.08,-(D-.12)/2-.035,z+.02)],.005,mat('brass'))
        box((.78,.03,.13),(0,-(D-.12)/2-.005,H-.145),mat('mahogv'),bevel=.012); box((.05,.008,.065),(0,-(D-.12)/2-.022,H-.14),mat('brass'),bevel=.003)
        cyl(.008,.012,(0,-(D-.12)/2-.026,H-.13),mat('black'),(math.pi/2,0,0)); box((.006,.012,.022),(0,-(D-.12)/2-.026,H-.146),mat('black'),bevel=0)
        for q in(-.24,.24):
            for e in(-.045,.045): ball(.011,(q+e,-(D-.12)/2-.03,H-.13),mat('brass'))
            tube([(q-.045,-(D-.12)/2-.034,H-.13),(q-.03,-(D-.12)/2-.05,H-.16),(q+.03,-(D-.12)/2-.05,H-.16),(q+.045,-(D-.12)/2-.034,H-.13)],.004,mat('brass'))
        box((.74,.5,.008),(0,-.06,H+.004),mat('blotter'),bevel=.002)
        for sx in(-1,1):
            for sy in(-1,1): box((.07,.07,.006),(sx*.345,-.06+sy*.225,H+.009),mat('leather'),bevel=.002)
        # tintero y plumas
        with rec() as t:
            box((.24,.12,.018),(0,0,.009),mat('mahog'),bevel=.006); box((.055,.055,.045),(0,.01,.04),mat('glass'),bevel=.008); box((.038,.038,.025),(0,.01,.033),mat('ink'),bevel=.004); cyl(.02,.014,(0,.01,.07),mat('brass')); ball(.01,(0,.01,.082),mat('brass'))
        group(t.objs,(.0,.32,H))
        for i in range(3): tube([(-.17+i*.0,.215-i*.022,H+.012),(.05,.215-i*.022,H+.012)],.0035,mat('mahogv' if i else 'black'),smooth=False); cyl(.003,.03,(.064,.215-i*.022,H+.012),mat('brass'),(0,math.pi/2,0),r2=.0005)
    return group(g.objs,(x,y,0))
def lamp(loc,power=38,scale=1):
    with rec() as g:
        lathe([(0,0),(.085,0),(.09,.012),(.05,.03),(.02,.045),(.014,.09),(.022,.11),(.014,.13),(.012,.2),(.055,.235),(.075,.27),(.06,.31),(.028,.325),(.03,.345),(0,.345)],(0,0,0),mat('brass'))
        lathe([(.028,.345),(.034,.40),(.026,.46),(.022,.55)],(0,0,0),mat('glass'),thick=.002)
        lathe([(.052,.52),(.09,.47),(.125,.405),(.128,.395)],(0,0,0),mat('gshade'),thick=.003); ball(.016,(0,0,.395),mat('flame','#ffcf80',emit=60,ecol='#ffae4a'),scale=(.6,.6,1.6))
        for i in range(3):
            a=i*2.09; tube([(.03*math.cos(a),.03*math.sin(a),.34),(.125*math.cos(a),.125*math.sin(a),.396)],.002,mat('brass'),smooth=False)
    e=group(g.objs,loc,scale=scale)
    if power: light('POINT',(loc[0],loc[1],loc[2]+.37*scale),'#ffb765',power,.05); light('POINT',(loc[0],loc[1],loc[2]+.62*scale),'#ffb765',power*.45,.05)
    return e
def cup(loc,steam=True,scale=1):
    with rec() as g:
        lathe([(0,.004),(.045,.004),(.05,.006),(.078,.014),(.082,.016),(.078,.018),(.05,.010),(0,.009)],(0,0,0),mat('porc'))
        lathe([(0,.012),(.022,.012),(.024,.018),(.034,.032),(.041,.055),(.044,.072),(.0425,.072),(.039,.055),(.031,.033),(.02,.022),(0,.02)],(0,0,0),mat('porc'))
        lathe([(.0438,.0705),(.0447,.0735),(.0418,.0735),(.0424,.0705)],(0,0,0),mat('gilt')); lathe([(.0805,.0155),(.083,.017),(.0795,.0185)],(0,0,0),mat('gilt'))
        cyl(.0405,.002,(0,0,.063),mat('tea')); tube([(.040,0,.06),(.062,0,.064),(.068,0,.045),(.055,0,.028),(.032,0,.03)],.0032,mat('porc'))
        tube([(-.07,-.03,.02),(-.02,-.063,.02),(.03,-.07,.022)],.0022,mat('brass'),smooth=False); ball(.009,(.036,-.071,.022),mat('brass'),scale=(1.5,1,.35))
        if steam:
            sm=mat('steam','#ffffff',1,alpha=.07); 
            for k in range(5):
                rr=random.Random(k); ph=rr.random()*6
                grid(lambda u,v,k=k,ph=ph:((u-.5)*.022*(1+v*2.0)+.022*math.sin(v*5+ph)*v+(k-2)*.006,.012*math.sin(v*4+ph*2)*v+(k-2)*.003,.07+v*.24),6,24,sm)
    return group(g.objs,loc,scale=scale)
def frame(loc,rot,photo=None,back=False,w=.2,h=.26,scale=1):
    with rec() as g:
        for sx in(-1,1): box((.03,h+.03,.022),(sx*w/2,0,.011),mat('gilt'),bevel=.007,seg=3)
        for sy in(-1,1): box((w+.03,.03,.022),(0,sy*h/2,.011),mat('gilt'),bevel=.007,seg=3)
        for sx in(-1,1):
            for sy in(-1,1): ball(.017,(sx*w/2,sy*h/2,.018),mat('gilt'),scale=(1,1,.6))
        rr=random.Random(4)
        for i in range(44):
            t=i/44*2*(w+h); 
            if t<w: p=(t-w/2,-h/2)
            elif t<w+h: p=(w/2,t-w-h/2)
            elif t<2*w+h: p=(w/2-(t-w-h),h/2)
            else: p=(-w/2,h/2-(t-2*w-h))
            ball(.0055,(p[0],p[1],.0225),mat('gilt'),n=8)
        if not back:
            o=picture(w-.02,h-.02,(0,0,.008),imgmat('photo',photo,.35),(-math.pi/2,0,0)) if photo else box((w-.02,h-.02,.002),(0,0,.008),mat('paper2'))
        else:
            box((w-.02,h-.02,.004),(0,0,.019),mat('card','#8d7450',.95,tex='paper',scale=18,col2='#6b5436',dirt=.4),bevel=.001)
            for i in range(16):
                a=i%4; t=(i//4-1.5)*.22
                p=[(t*w,-h/2+.018),(t*w,h/2-.018),(-w/2+.018,t*h),(w/2-.018,t*h)][a]; tube([(p[0],p[1],.0225),(p[0]+(.0 if a<2 else (.008 if a==2 else -.008))+rr.uniform(-.002,.002),p[1]+((.008 if a==0 else -.008) if a<2 else 0)+rr.uniform(-.002,.002),.024)],.0011,mat('iron'),smooth=False)
    return group(g.objs,loc,rot,scale)
def note(loc,rz=0,scale=1,line=True):
    # hoja doblada en dos, medio abierta
    a=.42
    def f(u,v):
        y=(v-.5)*.2; z=0 if y<0 else math.sin(min(1,y/.1)*a)*.1*(y/.1)**.5*.5+.0015*math.sin(u*9)
        return ((u-.5)*.13,y,.002+.003*abs(math.sin(u*3.1))*(v)+max(0,z))
    with rec() as g:
        grid(f,14,30,mat('paper'),thick=.0006)
        if line: scribble((-.045,-.055),.09,.008,1,.0035)
    return group(g.objs,loc,(0,0,rz),scale)
def scribble(p,w,hh,n,z,gap=.016,m='inkline',seed=3,r=.00045,strike=None):
    """Escritura ilegible."""
    rr=random.Random(seed)
    for k in range(n):
        x=p[0];y=p[1]-k*gap; end=p[0]+w*rr.uniform(.6,1)
        while x<end:
            L=rr.uniform(.012,.03)*hh/.008; pts=[]; q=int(L/.0016*.008/hh)+4
            for i in range(q): pts.append((x+L*i/q+.0006*math.sin(i*2.1),y+hh*.32*math.sin(i*1.9+rr.random())*rr.uniform(.4,1.4 if rr.random()<.85 else 2.6),z))
            tube(pts,r,mat(m),res=2); x+=L+.005*hh/.008
        if strike==k:
            for q in range(9): tube([(p[0]-.004,y+rr.uniform(-.5,.5)*hh,z+.0004),((p[0]+end)/2,y+rr.uniform(-.5,.5)*hh,z+.0004),(end+.004,y+rr.uniform(-.5,.5)*hh,z+.0004)],r*1.6,mat(m),smooth=False,res=2)
HORA=(3,17)
def clock(loc,rot):
    with rec() as g:
        box((.38,.16,.86),(0,0,0),mat('mahogv'),bevel=.012); box((.44,.2,.05),(0,0,.44),mat('mahog'),bevel=.015); box((.44,.2,.05),(0,0,-.44),mat('mahog'),bevel=.015)
        grid(lambda u,v:((u-.5)*.44,-.02+.09*(1-v)*0,.465+.10*math.sin(u*math.pi)**.8*v),24,2,mat('mahog'),thick=.12)
        lathe([(.0,0),(.02,.0),(.026,.03),(.012,.06),(.02,.085),(0,.11)],(0,0,.55),mat('brass'))
        for s in(-1,1): lathe([(0,0),(.018,0),(.022,.02),(.01,.045),(0,.07)],(s*.19,0,.465),mat('brass')); lathe([(.012,-.4),(.02,-.36),(.012,-.3),(.014,0),(.012,.3),(.02,.36),(.012,.4)],(s*.175,-.085,0),mat('mahog'),n=16)
        cyl(.145,.012,(0,-.083,.2),mat('brass'),(math.pi/2,0,0),n=64); cyl(.132,.014,(0,-.084,.2),mat('dial','#e9dfc4',.5,tex='paper',scale=20,col2='#d2c299'),(math.pi/2,0,0),n=64)
        for i,n in enumerate(['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']):
            a=math.pi/2-i*math.pi/6; text(n,.03,(.106*math.cos(a),-.0925,.2+.106*math.sin(a)),mat('black'),(math.pi/2,a-math.pi/2 and -(a-math.pi/2),0),'garamond')
        for i in range(60):
            a=i*math.pi/30; box((.0012 if i%5 else .003,.001,.006),(.126*math.cos(a),-.092,.2+.126*math.sin(a)),mat('black'),(0,-(a-math.pi/2),0),bevel=0)
        for ang,L,w in((HORA[0]+HORA[1]/60)/12*360,.066,.009),(HORA[1]*6,.1,.006):
            a=math.radians(90-ang); d=(math.cos(a),math.sin(a)); tube([(-d[0]*.018,-.096,.2-d[1]*.018),(d[0]*L*.6,-.096,.2+d[1]*L*.6),(d[0]*L,-.096,.2+d[1]*L)],w/2,mat('black'),smooth=False,radii=[.6,1,.2]); 
        ball(.008,(0,-.097,.2),mat('brass'))
        box((.24,.01,.36),(0,-.078,-.2),mat('black'),bevel=.002); 
        for s in(-1,1): box((.014,.02,.38),(s*.127,-.085,-.2),mat('gilt'),bevel=.003); box((.268,.02,.014),(0,-.085,-.2+s*.187),mat('gilt'),bevel=.003)
        cyl(.004,.27,(0,-.088,-.13),mat('brass')); cyl(.05,.012,(0,-.09,-.28),mat('brass'),(math.pi/2,0,0),n=48)
    return group(g.objs,loc,rot)
def phone(loc,rot,swing=0,cortado=True):
    with rec() as g:
        box((.24,.035,.62),(0,.0,0),mat('mahogv'),bevel=.012); box((.2,.12,.24),(0,-.075,.05),mat('mahogv'),bevel=.008); box((.22,.17,.02),(0,-.1,-.085),mat('mahog'),bevel=.006,rot=(.25,0,0)); box((.2,.1,.13),(0,-.065,-.2),mat('mahogv'),bevel=.008)
        for s in(-1,1): lathe([(0,.03),(.012,.03),(.03,.024),(.043,.008),(.046,0),(.043,0),(.03,.018),(0,.024)],(s*.055,-.022,.235),mat('brass'),(math.pi/2,0,0)); ball(.006,(s*.055,-.055,.235),mat('brass'))
        tube([(0,-.03,.19),(0,-.035,.225)],.002,mat('brass'),smooth=False); ball(.008,(0,-.036,.232),mat('brass'))
        lathe([(.02,0),(.018,.04),(.014,.07),(.03,.10),(.042,.12),(.038,.12),(.012,.08),(0,.08)],(0,-.135,.03),mat('black'),(math.pi/2,0,0))
        # auricular en su gancho
        with rec() as e: lathe([(0,0),(.012,0),(.015,.02),(.013,.10),(.02,.13),(.034,.145),(.036,.158),(.03,.16),(.01,.152),(0,.152)],(0,0,0),mat('black')); lathe([(.0155,.03),(.017,.034),(.0155,.038)],(0,0,0),mat('brass'))
        group(e.objs,(-.165,-.07,.0+.01),(math.pi*1+swing,swing*.6,0)); tube([(-.1,-.06,-.02),(-.14,-.06,-.03),(-.165,-.045,-.03),(-.168,-.1,-.02)],.005,mat('brass'))
        tube([(-.165,-.07,.01),(-.19,-.06,.08),(-.2,-.05,-.05),(-.2,-.04,-.2),(-.13,-.03,-.27),(-.09,-.03,-.24)],.004,mat('fabcord','#3a2a1a',.9))
        cyl(.008,.05,(.125,-.07,.03),mat('brass'),(0,math.pi/2,0)); tube([(.15,-.07,.03),(.15,-.11,.03),(.16,-.11,.03),(.18,-.11,.03)],.005,mat('brass'),smooth=False); ball(.012,(.185,-.11,.03),mat('mahog'),scale=(1.4,1,1))
        # cable cortado (o entero, hasta el zócalo)
        if not cortado: tube([(.05,.0,-.3),(.05,-.01,-.6),(.05,-.01,-1.5)],.004,mat('fabcord','#3a2a1a',.9))
        if cortado: tube([(.05,.0,-.3),(.05,-.02,-.4),(.09,-.02,-.47),(.07,-.05,-.55),(.10,-.06,-.6)],.004,mat('fabcord')); 
        for i in range(4 if cortado else 0): tube([(.10,-.06,-.6),(.10+.012*math.cos(i*1.6),-.06+.012*math.sin(i*1.6),-.625)],.0009,mat('copper','#c0643a',.3,1),smooth=False,res=2)
    return group(g.objs,loc,rot)
def window(cx,y):
    W,H,zb=1.15,1.75,.85
    m=mat('sash','#d8ccb0',.5,tex='noise',scale=5,col2='#a89a7a',dirt=.4) if 0 else mat('mahogv')
    for s in(-1,1): box((.1,.12,H+.2),(cx+s*(W/2+.05),y-.04,zb+H/2),m,bevel=.012); 
    box((W+.34,.16,.12),(cx,y-.05,zb+H+.1),m,bevel=.02); box((W+.34,.24,.05),(cx,y-.09,zb-.03),m,bevel=.012)
    for z0,yy in((zb,-.035),(zb+H/2,.0)):
        for s in(-1,1): box((.045,.04,H/2+.02),(cx+s*(W/2-.022),y+yy,z0+H/4),m,bevel=.006)
        for z in(z0+.02,z0+H/2-.01): box((W,.04,.045),(cx,y+yy,z),m,bevel=.006)
        for i in(1,2): box((.018,.03,H/2),(cx-W/2+W*i/3,y+yy,z0+H/4),m,bevel=.004)
        box((W,.03,.018),(cx,y+yy,z0+H/4),m,bevel=.004)
    box((.09,.03,.02),(cx,y-.06,zb+H/2+.02),mat('brass'),bevel=.006); tube([(cx-.03,y-.07,zb+H/2+.03),(cx+.04,y-.08,zb+H/2+.032)],.006,mat('brass'),smooth=False)
    picture(W+.0,H+.0,(cx,y+.03,zb+H/2),imgmat('outside',HERE+'/out/outside.png',.1,emit=.55))
    # cortinas
    cm=mat('curt','#3d0f17',.95,tex='noise',scale=40,col2='#260810',sheen=.6)
    for s in(-1,1):
        def f(u,v,s=s):
            z=.05+v*2.75; pinch=1-.45*math.exp(-((z-1.15)/.45)**2); w=.46*pinch; return (cx+s*(W/2+.42-w*u*1.0+.0),y-.16-.045*math.sin(u*28+s)*(.7+.3*v)-.02*math.sin(u*9),z)
        grid(f,90,30,cm,thick=.006)
        tube([(cx+s*(W/2+.44),y-.1,1.15),(cx+s*(W/2+.3),y-.24,1.12),(cx+s*(W/2+.14),y-.2,1.16)],.012,mat('gilt'))
    tube([(cx-1.15,y-.16,2.82),(cx+1.15,y-.16,2.82)],.018,mat('brass'),smooth=False)
    for s in(-1,1): ball(.035,(cx+s*1.17,y-.16,2.82),mat('brass'))
def files(x,y0,y1):
    """Estantería de expedientes contra el muro izquierdo."""
    D=.36; H=2.55; rr=random.Random(11)
    box((D,.04,H),(x+D/2,y0,H/2),mat('mahogv')); box((D,.04,H),(x+D/2,y1,H/2),mat('mahogv')); box((D+.08,y1-y0+.12,.08),(x+D/2,(y0+y1)/2,H+.02),mat('mahog'),bevel=.02); box((.02,y1-y0,H),(x+.01,(y0+y1)/2,H/2),mat('mahogv'),bevel=0)
    zs=[.08+i*.41 for i in range(7)]; n=3
    for j in range(1,n): box((D-.02,.025,H),(x+D/2,y0+(y1-y0)*j/n,H/2),mat('mahogv'))
    fm=[mat('file%d'%i,c,.9,tex='paper',scale=12,col2=d,dirt=.35) for i,(c,d) in enumerate((('#cdb98e','#a68f62'),('#b7a27a','#8a744d'),('#d8c9a2','#b19c70'),('#9c8a68','#75643f')))]
    for z in zs: box((D-.01,y1-y0,.03),(x+D/2,(y0+y1)/2,z),mat('mahog'),bevel=.004)
    for z in zs[:-1]:
        for j in range(n):
            a=y0+(y1-y0)*j/n+.03; b=y0+(y1-y0)*(j+1)/n-.03; y=a
            while y<b-.05:
                t=rr.uniform(.035,.09); h=rr.uniform(.27,.34); d=rr.uniform(.24,.29); tilt=rr.uniform(-.03,.03)
                if rr.random()<.06: y+=t; continue
                box((d,t*.93,h),(x+.04+d/2,y+t/2,z+.018+h/2),rr.choice(fm),(tilt,0,0),bevel=.005); xf=x+.041+d
                box((.004,t*.97,.012),(xf,y+t/2,z+.018+h*.5),mat('red'),(tilt,0,0),bevel=.001); box((.004,.009,h),(xf,y+t/2,z+.018+h/2),mat('red'),(tilt,0,0),bevel=.001)
                if t>.05: box((.003,t*.6,.05),(xf+.002,y+t/2,z+h*.78),mat('paper'),(tilt,0,0),bevel=.001)
                for s in(-1,1): tube([(xf+.003,y+t/2,z+.018+h*.5),(xf+.012,y+t/2+s*.014,z+.02+h*.5+.008),(xf+.01,y+t/2+s*.017,z+.018+h*.5-.012),(xf+.004,y+t/2+s*.01,z+.018+h*.5-.03)],.0022,mat('red'),res=2)
                y+=t+.002
def fireplace(x,y):
    """Muro derecho, mirando a -x."""
    with rec() as g:
        mb=mat('marb','#3a3833',.25,tex='marble',scale=3,col2='#17161a',ramp=(.4,.6),coat=.4)
        for s in(-1,1): box((.18,.16,1.1),(s*.56,-.08,.55),mb,bevel=.01); box((.22,.2,.08),(s*.56,-.09,.04),mb,bevel=.01); box((.22,.2,.06),(s*.56,-.09,1.05),mb,bevel=.01)
        box((1.34,.18,.18),(0,-.09,1.15),mb,bevel=.01); box((1.5,.3,.05),(0,-.13,1.265),mb,bevel=.012)
        # frente de hierro con arco
        fr=[]; n=40
        def arch(u,v):
            a=math.pi*(1-u); r1x,r1z=.3,.32; ix,iz=r1x*math.cos(a),.4+r1z*math.sin(a); 
            ox=max(-.48,min(.48,.75*math.cos(a)*1.0)); oz=min(1.07,.4+1.0*math.sin(a)); return (ix+(ox-ix)*v,-.02-.05*math.sin(v*3.14)**.5*.6,iz+(oz-iz)*v)
        grid(arch,60,14,mat('iron'),thick=.02)
        for s in(-1,1): box((.19,.05,.42),(s*.39,-.03,.2),mat('iron'),bevel=.01)
        tube([(.3*math.cos(math.pi*(1-i/24)),-.06,.4+.32*math.sin(math.pi*i/24)) for i in range(25)],.012,mat('iron'))
        box((.9,.02,1.1),(0,.35,.5),mat('soot','#070606',1),bevel=0); box((.02,.4,1.1),(-.36,.16,.5),mat('soot'),bevel=0); box((.02,.4,1.1),(.36,.16,.5),mat('soot'),bevel=0); box((.8,.4,.02),(0,.16,.8),mat('soot'),bevel=0)
        for i in range(9): box((.018,.018,.16),(-.24+i*.06,-.09,.2),mat('iron'),bevel=.004)
        for z in(.12,.28): box((.56,.022,.022),(0,-.09,z),mat('iron'),bevel=.005)
        rr=random.Random(5); ash=mat('ash','#6b665f',1,tex='noise',scale=40,col2='#3b3733')
        grid(lambda u,v:((u-.5)*.6,-.06+v*.34,.1+.11*math.sin(u*3.14)*math.sin(v*3.14)**.6+.016*math.sin(u*41)*math.sin(v*33)),60,40,ash)
        for i in range(46): ball(rr.uniform(.012,.034),(rr.uniform(-.24,.24),rr.uniform(-.05,.2),.13+rr.random()*.09),mat('coal','#141210',.7,tex='noise',scale=60,col2='#2a2623',bump=.5) if rr.random()<.6 else ash,scale=(1,rr.uniform(.6,1),rr.uniform(.5,.8)),n=6,rot=(rr.random()*3,rr.random()*3,0))
        # papel medio quemado
        def bp(u,v):
            e=.03*math.sin(v*17)+.02*math.sin(v*39+1); uu=u*(1-.18+e*2); return ((uu-.5)*.2+.02,-.075+v*.12,.235+.045*math.sin(uu*3+v)+.03*v)
        grid(bp,24,24,mat('paper'),thick=.0008); grid(lambda u,v:(bp(1,v)[0]+u*.022*(1+.6*math.sin(v*23)),bp(1,v)[1],bp(1,v)[2]-.004*u+.002),6,24,mat('burnt','#0d0906',1),thick=.001)
        box((1.5,.5,.03),(0,-.35,.015),mb,bevel=.006)
        # sobre la repisa
        for s,h in((-.55,.24),(.55,.24)): lathe([(0,0),(.045,0),(.048,.01),(.015,.03),(.012,.1),(.02,.13),(.012,.16),(.022,.2),(.028,.205),(0,.205)],(s,-.14,1.29),mat('brass')); cyl(.011,.12,(s,-.14,1.29+.26),mat('wax','#d9cba6',.5,sss=.3))
        lathe([(0,0),(.05,0),(.07,.05),(.09,.12),(.06,.2),(.03,.24),(.045,.27)],(-.25,-.14,1.29),mat('vase','#1c2f3b',.15,coat=1)); 
        for i in range(3): box((.17-.02*i,.12,.03+.01*i),(.2,-.14,1.305+.036*i),mat(['leather','file1','burg'][i]),(0,0,.1*i),bevel=.004)
    return group(g.objs,(x,y,0),(0,0,-math.pi/2))
def breast():
    '''Cuerpo de la chimenea que sobresale del muro.'''
    wp=mat('paperw')
    for s in(-1,1): box((.45,.42,1.12),(2.775,.2+s*.57,.56),wp,bevel=0)
    box((.45,1.56,2.0),(2.775,.2,2.1),wp,bevel=.004); box((.5,1.62,.1),(2.76,.2,3.05),mat('plaster'),bevel=.03)
def door(x,y,open_=0,inside=True):
    with rec() as g:
        W,H=.92,2.1
        for s in(-1,1): box((.09,.09,.95),(s*(W/2-.045),0,.475),mat('mahogv')); box((.09,.05,H),(s*(W/2-.045),0,H/2),mat('mahogv'),bevel=.006)
        for z in(.12,.98,H-.06): box((W,.05,.2 if z<.2 else .12),(0,0,z),mat('mahogv'),bevel=.006)
        for s in(-1,1): box((.3,.03,.78),(s*.19,0,.56),mat('mahogv'),bevel=.02)
        box((.07,.05,.8),(0,0,.56),mat('mahogv'))
        box((W-.18,.012,1.0),(0,0,1.54),mat('frost','#cfd6c8',.55,trans=.75,tex='noise',scale=60,col2='#e2e6d8',bump=.25),bevel=0)
        for sy in(-1,1):
            box((.05,.008,.2),(W/2-.05,sy*.03,1.0),mat('brass'),bevel=.003); lathe([(.01,0),(.01,.03),(.028,.045),(.032,.06),(.022,.072),(0,.075)],(W/2-.05,sy*.03,1.05),mat('brass'),(-sy*math.pi/2,0,0))
        cyl(.006,.012,(W/2-.05,.036,.95),mat('black'),(math.pi/2,0,0))
        tube([(W/2-.05,.03,.95),(W/2-.05,.085,.95)],.0045,mat('iron'),smooth=False); tube([(W/2-.05+.016*math.cos(a),.1,.95+.02*math.sin(a)) for a in [i*math.pi/8 for i in range(17)]],.0035,mat('iron')); 
        tube([(W/2-.05,.1,.932),(W/2-.052,.103,.90),(W/2-.047,.102,.87)],.0012,mat('red')); box((.022,.002,.032),(W/2-.047,.104,.855),mat('paper'),bevel=0)
        text('F. WREN',.12,(0,-.012,1.62),mat('letters','#0c0b09',.6),(math.pi/2,0,0),'fell',.002); text('NOTARIO',.065,(0,-.012,1.48),mat('letters'),(math.pi/2,0,0),'fell',.002)
    # bisagra a la izquierda
    for o in g.objs: o.location.x+=.46
    e=group(g.objs,(x-.46,y,0),(0,0,open_)); 
    for s in(-1,1): box((.12,.2,2.25),(x+s*.53,y,1.125),mat('mahogv'),bevel=.012)
    box((1.26,.2,.14),(x,y,2.2),mat('mahogv'),bevel=.015); return e
def chair(loc,rz):
    with rec() as g:
        box((.52,.5,.09),(0,0,.46),mat('leather'),bevel=.035,seg=4)
        grid(lambda u,v:((u-.5)*.5,.24+.05*v+.05*math.sin(u*3.14),.5+v*.62),16,16,mat('leather'),thick=.06)
        for s in(-1,1):
            for t in(-1,1): lathe([(.024,0),(.016,.1),(.026,.2),(.02,.42)],(s*.22,t*.2,0),mat('mahog'),n=16)
            tube([(s*.27,.25,.75),(s*.29,.0,.74),(s*.28,-.2,.7),(s*.26,-.22,.5)],.02,mat('mahog'))
    return group(g.objs,loc,(0,0,rz))
def gas(loc,rz,power):
    '''Aplique de gas en la pared.'''
    with rec() as g:
        cyl(.05,.015,(0,0,0),mat('brass'),(math.pi/2,0,0)); tube([(0,0,0),(0,-.08,-.03),(0,-.15,-.02),(0,-.16,.05)],.007,mat('brass')); lathe([(.012,.05),(.035,.06),(.06,.10),(.065,.15),(.05,.19)],(0,-.16,0),mat('gshade'),thick=.003); ball(.013,(0,-.16,.1),mat('flame','#ffcf80',emit=60,ecol='#ffae4a'),scale=(.7,.7,1.7))
    group(g.objs,loc,(0,0,rz)); c,s=math.cos(rz),math.sin(rz); light('POINT',(loc[0]+.2*s,loc[1]-.2*c,loc[2]+.24),'#ffb765',power,.05)
def room(ceiling=True,door_open=0,dy=True):
    X,Y,Z=3,2.5,3.1
    box((2*X,2*Y,.05),(0,0,-.025),mat('floor'),bevel=0)
    for i in range(41): box((.004,2*Y,.002),(-X+i*.15,0,.0005),mat('black'),bevel=0)
    wp=mat('paperw')
    box((.1,2*Y,Z),(-X-.05,0,Z/2),wp,bevel=0); box((.1,2*Y,Z),(X+.05,0,Z/2),wp,bevel=0)
    # muro de la ventana (hueco) y de la puerta
    for s in(-1,1): box((X-.575,.1,Z),(s*(X+.575)/2,Y+.05,Z/2),wp,bevel=0); box((X-.47,.1,Z),(s*(X+.47)/2,-Y-.05,Z/2),wp,bevel=0)
    box((1.15,.1,.85),(0,Y+.05,.425),wp,bevel=0); box((1.15,.1,Z-2.6),(0,Y+.05,(Z+2.6)/2),wp,bevel=0); box((.94,.1,Z-2.12),(0,-Y-.05,(Z+2.12)/2),wp,bevel=0)
    for s in(-1,1):
        box((.05,2*Y,.95),(s*(X-.02),0,.475),mat('mahogv'),bevel=0); box((.08,2*Y,.06),(s*(X-.04),0,.96),mat('mahog'),bevel=.015); box((.09,2*Y,.16),(s*(X-.04),0,.08),mat('mahog'),bevel=.015)
        n=8
        for i in range(n): box((.02,.42,.6),(s*(X-.05),-Y+.33+i*(2*Y-.66)/(n-1),.53),mat('mahogv'),bevel=.012)
        for q in(1,-1):
            w0=.72 if q>0 else .6; L=X-w0; cx=s*(w0+L/2)
            box((L,.05,.95),(cx,q*(Y-.02),.475),mat('mahogv'),bevel=0); box((L,.08,.06),(cx,q*(Y-.04),.96),mat('mahog'),bevel=.015)
            for i in range(4): box((.42,.02,.6),(s*(w0+.32+i*.55),q*(Y-.05),.53),mat('mahogv'),bevel=.012)
    for s in(-1,1): box((.1,2*Y,.1),(s*(X-.04),0,Z-.05),mat('plaster'),bevel=.03); box((2*X,.1,.1),(0,s*(Y-.04),Z-.05),mat('plaster'),bevel=.03)
    if ceiling: box((2*X,2*Y,.05),(0,0,Z+.02),mat('plaster'),bevel=0)
    # alfombra
    box((2.9,2.1,.012),(0,.0,.008),mat('burg'),bevel=.003); 
    for a,b in((2.7,1.9),(2.5,1.7)):
        for s in(-1,1): box((a,.03,.003),(0,s*b/2,.0155),mat('burg2'),bevel=0); box((.03,b,.003),(s*a/2,0,.0155),mat('burg2'),bevel=0)
    for i in range(11):
        for s in(-1,1): box((.12,.12,.003),(-1.15+i*.23,s*.9,.0155),mat('burg2'),(0,0,.785),bevel=0)
def desk_items(photo,lampw=120,nt=True,ph=True):
    lamp((-.62,.5,.78),lampw); cup((.62,.12,.78)); 
    if ph: frame((-.2,.2,.788),(0,0,.12),photo)
    if nt: note((.17,.16,.788),-.15,1.1)
def office(photo,door_open=0,lampw=120,moon=1.,walls=True,**k):
    materials(); room(door_open=door_open); window(0,2.5); desk(); desk_items(photo,lampw,**k)
    files(-3,-2.1,-.15); clock((-2.89,.95,1.95),(0,0,math.pi/2)); breast(); fireplace(2.55,.2); door(0,-2.5,door_open); phone((2.93,-1.45,1.55),(0,0,-math.pi/2)); chair((-1.55,1.35,0),2.4); chair((-1.75,-2.0,0),-2.6)
    # cuadros
    for (x,y,z,r,w,h) in((-1.75,2.44,1.85,0,.5,.66),(2.2,2.44,1.75,0,.42,.56)):
        with rec() as g:
            for s in(-1,1): box((.05,.04,h+.05),(s*w/2,0,0),mat('gilt'),bevel=.012); box((w+.05,.04,.05),(0,0,s*h/2),mat('gilt'),bevel=.012)
            box((w,.01,h),(0,.01,0),mat('oil','#1d1a14',.3,tex='noise',scale=4,col2='#3a2f1e'),bevel=0)
        group(g.objs,(x,y,z),(0,0,r))
    # luz fría de la calle por la ventana
    light('AREA',(0,2.3,1.75),'#7fa0b5',55*moon,1.0,(0,0,.7),sy=1.6)
    # aplique de gas junto a la puerta: rellena el fondo con calidez
    gas((1.55,2.42,2.0),0,16); gas((-1.55,-2.42,2.05),math.pi,16) 
    light('AREA',(.6,-1.6,2.95),'#c9a06a',30,2.4,(0,.2,0.4)); world((.10,.12,.13),.14)
