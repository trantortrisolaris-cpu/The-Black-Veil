"""Atrezo para los capítulos II–V. Cada función coloca una pieza con su base en z=0, mirando a -y."""
from office import *
from figuras import *
ROOT='/home/user/the-black-veil/src/assets/art/'
def M():
    materials()
    mat('sheet','#cfc8b6',.95,tex='noise',scale=6,col2='#a49c88',sheen=.3); mat('linen','#c9c1ac',.95,tex='noise',scale=30,col2='#aaa28c'); mat('enamel','#d7d6cc',.3,coat=.6,tex='noise',scale=3,col2='#b9b7a8',dirt=.25)
    mat('stone','#5c564b',.85,tex='noise',scale=4,col2='#3e3a33',bump=.4,dirt=.4); mat('stoned','#33302b',.9,tex='noise',scale=5,col2='#1f1d1a',bump=.5,dirt=.5); mat('brick','#4a2f26',.9,tex='brick',scale=4,col2='#241713',ramp=(0,1),bump=.4,rot=(math.pi/2,0,0),dirt=.5)
    mat('pine','#7a5a38',.7,tex='wood',scale=2,stretch=(1,9,9),col2='#4b341e',ramp=(.3,.7),bump=.2,dirt=.4); mat('velvet','#4d1420',.95,tex='noise',scale=50,col2='#2f0b13',sheen=.7); mat('velvetg','#1f3a2c',.95,tex='noise',scale=50,col2='#12241b',sheen=.6); mat('velvetb','#1c2738',.95,tex='noise',scale=50,col2='#111927',sheen=.6)
    mat('silver','#b9bcc0',.22,1); mat('mirror','#c8ccd0',.03,1); mat('oil','#1d1a14',.3,tex='noise',scale=4,col2='#3a2f1e'); mat('wax','#d9cba6',.5,sss=.3); mat('flame','#ffcf80',emit=60,ecol='#ffae4a'); mat('soil','#2c251c',1,tex='noise',scale=9,col2='#17130e',bump=.6); mat('grass','#2c3322',1,tex='noise',scale=22,col2='#171c12',bump=.6); mat('bark','#231d18',.95,tex='noise',scale=20,col2='#120f0c',bump=.6)
    mat('ivory','#e6dcc0',.3,coat=.6); mat('bone','#cfc4a6',.7)
def P(objs,loc,rz=0,s=1): return group(objs,(loc[0],loc[1],loc[2] if len(loc)>2 else 0),(0,0,rz),s)
BK=[('#5a2018','#3a120d'),('#22392c','#14241b'),('#3b2a18','#241809'),('#1f2a3a','#121a26'),('#6a5530','#4a3a1e'),('#2b2320','#171210')]
def books(x0,x1,y,z,h=.26,d=.2,seed=1,fill=.95):
    rr=random.Random(seed); x=x0
    while x<x1-.03:
        t=rr.uniform(.02,.055); hh=h*rr.uniform(.72,1)
        if rr.random()<fill: c=rr.choice(BK); box((t*.95,d*rr.uniform(.8,1),hh),(x+t/2,y,z+hh/2),mat('bk'+c[0],c[0],.6,tex='noise',scale=30,col2=c[1]),bevel=.003); 
        x+=t
def bookcase(loc,rz=0,w=1.4,h=2.4,seed=1,fill=.95):
    with rec() as g:
        w_=mat('mahogv'); box((w,.03,h),(0,.16,h/2),w_,bevel=0)
        for s in(-1,1): box((.05,.36,h),(s*w/2,0,h/2),w_)
        box((w+.14,.44,.08),(0,0,h+.02),mat('mahog'),bevel=.02); n=int(h/.38)
        for i in range(n+1):
            z=.06+i*(h-.08)/n; box((w,.34,.03),(0,0,z),mat('mahog'),bevel=.004)
            if i<n: books(-w/2+.04,w/2-.04,.0,z+.015,.29,.24,seed*17+i,fill)
    return P(g.objs,loc,rz)
def cabinet(loc,rz=0,w=.9,h=1.5,cols=2,rows=5,open_=None):
    """Archivador de cajones con tarjetero."""
    with rec() as g:
        box((w,.5,h),(0,0,h/2),mat('mahogv'),bevel=.01); box((w+.06,.56,.05),(0,0,h+.02),mat('mahog'),bevel=.015)
        for i in range(cols):
            for j in range(rows):
                cw=w/cols; ch=(h-.1)/rows; x=-w/2+cw*(i+.5); z=.06+ch*(j+.5); o=.28 if open_==(i,j) else 0
                box((cw-.04,.03+o,ch-.04),(x,-.26-o/2,z),mat('mahog'),bevel=.01); y=-.28-o; box((.09,.008,.045),(x,y,z+.03),mat('paper'),bevel=.001); tube([(x-.05,y,z-.03),(x-.03,y-.03,z-.045),(x+.03,y-.03,z-.045),(x+.05,y,z-.03)],.006,mat('brass'))
                if o: [box((cw-.09,.004,ch-.02),(x,-.29-k*.03,z+.03),mat('file%d'%(k%2),'#cdb98e' if k%2 else '#b7a27a',.9),bevel=0) for k in range(8)]
    return P(g.objs,loc,rz)
def table(loc,rz=0,w=1.4,d=.8,h=.76,m='mahog',cloth_=None):
    with rec() as g:
        box((w,d,.045),(0,0,h-.02),mat(m),bevel=.012); box((w-.12,d-.12,.09),(0,0,h-.08),mat(m),bevel=.006)
        for s in(-1,1):
            for t in(-1,1): lathe([(.035,0),(.022,.06),(.04,.2),(.03,.35),(.042,h-.16),(.042,h-.05)],(s*(w/2-.1),t*(d/2-.1),0),mat(m),n=16)
        if cloth_: grid(lambda u,v:((u-.5)*(w+.06),(v-.5)*(d+.06),h+.006+.004*math.sin(u*9)*math.sin(v*7)),20,20,mat(cloth_),thick=.004); 
    return P(g.objs,loc,rz)
def rtable(loc,r=.5,h=.74,cloth_=None):
    with rec() as g:
        cyl(r,.04,(0,0,h),mat('mahog'),n=64); lathe([(.05,.1),(.04,.3),(.07,.45),(.04,.6),(.06,h)],(0,0,0),mat('mahog'))
        for i in range(3): a=i*2.09+.4; tube([(0,0,.22),(.16*math.cos(a),.16*math.sin(a),.2),(.32*math.cos(a),.32*math.sin(a),.03)],.03,mat('mahog'))
        if cloth_: lathe([(0,h+.026),(r,h+.026),(r+.015,h+.01),(r+.05,h-.25),(r+.09,.12)],(0,0,0),mat(cloth_),thick=.004)
    return P(g.objs,loc)
def seat(loc,rz=0,m='mahog'):
    with rec() as g:
        box((.44,.42,.05),(0,0,.45),mat(m),bevel=.015)
        for s in(-1,1):
            tube([(s*.19,.19,0),(s*.19,.2,.45),(s*.18,.25,.98)],.018,mat(m),smooth=False); tube([(s*.19,-.18,0),(s*.19,-.17,.44)],.018,mat(m),smooth=False)
        for z in(.62,.78,.94): box((.36,.02,.07),(0,.215+.05*(z-.45)/.53,z),mat(m),bevel=.008)
    return P(g.objs,loc,rz)
def sofa(loc,rz=0,w=1.7,m='velvet'):
    with rec() as g:
        box((w,.7,.2),(0,0,.34),mat(m),bevel=.05,seg=4); grid(lambda u,v:((u-.5)*w,.3+.08*v,.4+(.5+.12*math.sin(u*math.pi))*v),40,12,mat(m),thick=.12); 
        for s in(-1,1): cyl(.09,.66,(s*w/2,.02,.58),mat(m),(math.pi/2,0,0)); box((.12,.62,.3),(s*w/2,.02,.4),mat(m),bevel=.03); [lathe([(.02,0),(.035,.12),(.03,.24)],(s*(w/2-.08),t*.28,0),mat('mahog'),n=14) for t in(-1,1)]
        tube([((u/20-.5)*w,.4,.92+.12*math.sin(u/20*math.pi)) for u in range(21)],.022,mat('mahog'))
    return P(g.objs,loc,rz)
def rug(loc,w=2.6,d=1.8,m='burg',rz=0):
    with rec() as g:
        box((w,d,.012),(0,0,.007),mat(m),bevel=.003)
        for k in(.12,.24):
            for s in(-1,1): box((w-2*k,.03,.003),(0,s*(d/2-k),.0145),mat('burg2'),bevel=0); box((.03,d-2*k,.003),(s*(w/2-k),0,.0145),mat('burg2'),bevel=0)
        for i in range(int(w/.26)): 
            for s in(-1,1): box((.1,.1,.003),(-w/2+.2+i*.26,s*(d/2-.38),.0145),mat('burg2'),(0,0,.785),bevel=0)
    return P(g.objs,loc,rz)
def bed(loc,rz=0,iron=True,mess=0,straps=False):
    with rec() as g:
        m=mat('iron') if iron else mat('mahog'); L,W=1.9,.86 if iron else 1.4
        for y,h in((L/2,1.15),(-L/2,.8)):
            if iron:
                tube([(-W/2,y,0),(-W/2,y,h-.15),(-W/4,y,h),(W/4,y,h),(W/2,y,h-.15),(W/2,y,0)],.018,m); [tube([(-W/2+W*i/6,y,.3),(-W/2+W*i/6,y,h-.04)],.008,m,smooth=False) for i in range(1,6)]; box((W,.02,.02),(0,y,.32),m,bevel=0)
            else: box((W+.1,.07,h),(0,y,h/2),m,bevel=.02); box((W-.2,.09,h-.5),(0,y,h/2+.1),mat('mahogv'),bevel=.03); [lathe([(.05,0),(.04,h),(.06,h+.06),(0,h+.16)],(s*(W/2+.03),y,0),m,n=20) for s in(-1,1)]
        box((W,L,.04),(0,0,.32),m,bevel=0); box((W-.02,L-.04,.18),(0,0,.44),mat('linen'),bevel=.05,seg=4)
        grid(lambda u,v:((u-.5)*(W+.16),-L/2+.02+v*L*.72,.575+.012*math.sin(u*11+v*5)*math.sin(v*13)+mess*.05*abs(math.sin(u*4)*math.sin(v*9))-(.18*(abs(u-.5)*2)**8)),40,50,mat('blanket','#5b5a4c' if iron else '#4d1420',.98,tex='noise',scale=60,col2='#3f3e34' if iron else '#2f0b13'),thick=.03)
        box((W*.62,.34,.13),(0,L/2-.26,.6),mat('linen'),bevel=.06,seg=5)
        if straps: [tube([(-W/2-.03,y,.36),(-W/2+.02,y,.58),(0,y,.6),(W/2-.02,y,.58),(W/2+.03,y,.36)],.012,mat('leather')) for y in(-.35,.2)]
    return P(g.objs,loc,rz)
def candle(loc,h=.14,p=3,stick=True,lit=True):
    with rec() as g:
        z=0
        if stick: lathe([(0,0),(.05,0),(.055,.012),(.018,.03),(.012,.09),(.024,.11),(.024,.12),(0,.12)],(0,0,0),mat('brass')); z=.12
        cyl(.011,h,(0,0,z+h/2),mat('wax')); 
        if lit: ball(.007,(0,0,z+h+.016),mat('flame'),scale=(.7,.7,2))
    if lit: light('POINT',(loc[0],loc[1],loc[2]+z+h+.05),'#ffa84a',p,.02)
    return P(g.objs,loc)
def candelabra(loc,p=14,h=1.4,n=5):
    with rec() as g:
        b=mat('brass'); lathe([(0,0),(.16,0),(.17,.02),(.05,.06),(.02,.1),(.03,.3),(.018,.5),(.03,h-.3),(.02,h)],(0,0,0),b)
        for i in range(n):
            x=(i-(n-1)/2)*.13; z=h+.12-abs(x)*.25; tube([(0,0,h-.18),(x*.6,0,h-.16),(x,0,h-.08),(x,0,z)],.008,b); lathe([(.0,0),(.03,.01),(.026,.02)],(x,0,z),b); cyl(.011,.14,(x,0,z+.08),mat('wax')); ball(.007,(x,0,z+.17),mat('flame'),scale=(.7,.7,2))
    light('POINT',(loc[0],loc[1],h+.4+(loc[2] if len(loc)>2 else 0)),'#ffa84a',p,.12); return P(g.objs,loc)
def chandelier(loc,p=60,lit=True):
    with rec() as g:
        b=mat('brass'); tube([(0,0,0),(0,0,-.7)],.01,b,smooth=False); lathe([(0,-1.1),(.05,-1.05),(.09,-.95),(.04,-.85),(.06,-.75),(0,-.7)],(0,0,0),b)
        for i in range(8):
            a=i*math.pi/4; c,s=math.cos(a),math.sin(a); tube([(0,0,-.95),(.2*c,.2*s,-1.08),(.42*c,.42*s,-1.0),(.45*c,.45*s,-.88)],.01,b); cyl(.012,.12,(.45*c,.45*s,-.82),mat('wax'))
            if lit: ball(.009,(.45*c,.45*s,-.74),mat('flame'),scale=(.7,.7,2))
            for k in range(4): ball(.012,(.1*k*c+.05*c,.1*k*s+.05*s,-1.12-.02*k*(3-k)),mat('glass'),n=8)
    if lit: light('POINT',(loc[0],loc[1],loc[2]-.8),'#ffb765',p,.35)
    return P(g.objs,loc)
def portrait(loc,rz=0,w=.7,h=.95,img=None,cover=False,half=False):
    """Retrato en la pared (o tapado con una sábana). loc: centro."""
    with rec() as g:
        for s in(-1,1): box((.07,.05,h+.07),(s*w/2,0,0),mat('gilt'),bevel=.016,seg=3); box((w+.07,.05,.07),(0,0,s*h/2),mat('gilt'),bevel=.016,seg=3)
        if img: picture(w,h,(0,-.004,0),imgmat('im'+img,ROOT+img+'.webp' if not img.startswith('/') else img,.35))
        else: box((w,.01,h),(0,.01,0),mat('oil'),bevel=0)
        if cover:
            k=.55 if half else 1
            grid(lambda u,v:((u-.5)*(w+.16)*(1+.05*v)+(.10*v if half else 0),-.05-.03*math.sin(u*23+v*2)*v-.03*(1-abs(u-.5)*2)**.3,h/2+.06-v*(h+.3)*(k+(0 if not half else .5*u))),70,40,mat('sheet'),thick=.004)
    return P(g.objs,loc,rz)
def mirror(loc,rz=0,w=.7,h=1.7,crack=False,cover=False):
    with rec() as g:
        for s in(-1,1): box((.08,.07,h),(s*w/2,0,h/2+.15),mat('mahog'),bevel=.02); box((.08,.5,.06),(s*w/2,0,.04),mat('mahog'),bevel=.02); ball(.05,(s*w/2,0,h+.2),mat('mahog'))
        box((w,.07,.08),(0,0,h+.13),mat('mahog'),bevel=.02); box((w,.07,.08),(0,0,.2),mat('mahog'),bevel=.02); box((w,.02,h-.1),(0,0,h/2+.17),mat('mirror'),bevel=0)
        if cover: grid(lambda u,v:((u-.5)*(w+.2),-.09-.03*math.sin(u*21),h+.24-v*(h*.95)),60,30,mat('sheet'),thick=.005)
    return P(g.objs,loc,rz)
def piano(loc,rz=0,open_=True):
    """Piano de cola."""
    with rec() as g:
        bl=mat('laca','#0b0908',.12,coat=1)
        def edge(t):
            pts=[(-.75,-.75),(.75,-.75),(.75,.0),(.55,.55),(.05,.75),(-.25,1.15),(-.6,1.2),(-.75,1.0)]; n=len(pts); k=t*n; i=int(k)%n; f=k-int(k); a,b=pts[i],pts[(i+1)%n]; return (a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f)
        grid(lambda u,v:(*edge(u),.68+.3*v),160,2,bl,thick=.03,cu=True,smooth=False); grid(lambda u,v:(edge(u)[0]*v,edge(u)[1]*v+.0,.75),160,8,mat('gilt'),cu=True,smooth=False)
        if open_: grid(lambda u,v:(-.75+(edge(u)[0]*v+.75)*math.cos(.75),max(-.3,edge(u)[1]*v),1.0+(edge(u)[0]*v+.75)*math.sin(.75)),160,8,bl,cu=True,smooth=False,thick=.02); tube([(.25,.1,.98),(.42,.1,1.75)],.01,bl,smooth=False)
        else: grid(lambda u,v:(edge(u)[0]*v*1.01,edge(u)[1]*v*1.01,1.0),160,8,bl,cu=True,smooth=False,thick=.02)
        box((1.46,.2,.05),(0,-.86,.74),bl,bevel=.01); box((1.24,.14,.02),(0,-.87,.775),mat('ivory'),bevel=0)
        for i in range(37): box((.002,.14,.004),(-.62+i*1.24/36,-.87,.785),bl,bevel=0); 
        for i in range(36):
            if i%7 not in(2,6): box((.016,.085,.018),(-.62+(i+1)*1.24/36,-.845,.79),bl,bevel=.002)
        for x,y in((-.6,-.6),(.6,-.6),(-.35,.9)): lathe([(.03,0),(.05,.06),(.035,.12),(.06,.45),(.07,.68)],(x,y,0),bl,n=18)
        box((.8,.02,.22),(0,-.6,1.08),bl,rot=(-.25,0,0),bevel=.01); [box((.2,.004,.26),(-.12+.22*i,-.63,1.09),mat('paper'),rot=(-.25,0,0),bevel=0) for i in range(2)]
        box((.8,.34,.07),(0,-1.42,.47),mat('leather'),bevel=.03); [tube([(s*.34,-1.42+t*.12,0),(s*.34,-1.42+t*.12,.45)],.02,bl,smooth=False) for s in(-1,1) for t in(-1,1)]
    return P(g.objs,loc,rz)
def gramophone(loc,rz=0,s=1):
    with rec() as g:
        box((.34,.34,.18),(0,0,.09),mat('mahog'),bevel=.015); box((.38,.38,.02),(0,0,.01),mat('mahogv'),bevel=.006); cyl(.14,.012,(0,0,.195),mat('velvetg')); cyl(.135,.006,(0,0,.206),mat('laca','#0b0908',.12,coat=1),n=64); cyl(.045,.007,(0,0,.207),mat('red'))
        a=[(0,.12,.2),(0,.17,.34),(0,.12,.46),(0,-.0,.5)]; tube(a,.02,mat('brass')); 
        with rec() as h: lathe([(.02,0),(.03,.08),(.05,.18),(.10,.30),(.19,.40),(.27,.44),(.275,.45)],(0,0,0),mat('horn','#8a5a2a',.25,1,tex='noise',scale=6,col2='#5a3516'),n=48,thick=.003)
        group(h.objs,(0,.0,.5),(math.pi/2-.35,0,0)); tube([(.0,.12,.24),(.03,.04,.23),(.05,-.06,.225)],.007,mat('silver')); cyl(.02,.02,(.05,-.07,.222),mat('silver')); tube([(.17,0,.1),(.24,0,.1),(.24,0,.04),(.29,0,.04)],.006,mat('iron'),smooth=False)
    return P(g.objs,loc,rz,s)
def trunk(loc,rz=0,w=.9,open_=0,m='leather'):
    with rec() as g:
        box((w,.5,.4),(0,0,.2),mat(m),bevel=.02); 
        with rec() as t: grid(lambda u,v:((u-.5)*w,-.25-.25*math.cos(v*math.pi),.12*math.sin(v*math.pi)),4,20,mat(m),thick=.03); [box((.05,.5,.02),(x*w*.32,-.25,.12),mat('pine'),bevel=.004) for x in(-1,1)]
        group(t.objs,(0,.25,.41),(-open_,0,0)); [box((.05,.52,.41),(x*w*.32,0,.2),mat('pine'),bevel=.006) for x in(-1,1)]; box((.08,.02,.1),(0,-.26,.36),mat('brass'),bevel=.005)
    return P(g.objs,loc,rz)
def crates(loc,n=3,seed=1,s=1):
    rr=random.Random(seed)
    with rec() as g:
        for i in range(n):
            a=rr.uniform(.4,.65); x,y=rr.uniform(-.5,.5),rr.uniform(-.25,.25); z=0 if i<max(2,n*.6) else .5; r=rr.uniform(-.3,.3); box((a,a*.8,a*.75),(x,y,z+a*.375),mat('pine'),(0,0,r),bevel=.006); 
            for q in(-1,1): box((a+.02,a*.8+.02,.05),(x,y,z+a*.375+q*a*.3),mat('pine'),(0,0,r),bevel=.004)
    return P(g.objs,loc,0,s)
def papers(loc,n=9,seed=1,spread=.25,m='paper'):
    rr=random.Random(seed); return P([box((.21,.29,.0014),(rr.gauss(0,spread*.5),rr.gauss(0,spread*.4),.001+i*.0016),mat(m if i%3 else 'paper2'),(0,0,rr.uniform(-1,1)),bevel=0) for i in range(n)],loc)
def folder(loc,rz=0,s=1,open_=True):
    with rec() as g:
        m=mat('carpeta','#a5814b',.9,tex='paper',scale=12,col2='#7e5f33',dirt=.4)
        if open_:
            for q in(-1,1): box((.25,.34,.004),(q*.127,0,.003),m,bevel=.001); [box((.21,.295,.001),(q*.127+.004*k,.002*k,.007+.0016*k),mat('paper' if k%2 else 'paper2'),(0,0,.02*(k-2)*q),bevel=0) for k in range(5)]
            scribble((-.215,.11),.17,.007,12,.0155,.018,seed=5); scribble((.04,.11),.17,.007,9,.0155,.018,seed=6); box((.09,.12,.001),(.17,-.07,.016),mat('fotob','#6d5a40',.4,tex='noise',scale=30,col2='#3a2d1e'),(0,0,.1),bevel=0)
        else: box((.26,.35,.03),(0,0,.016),m,bevel=.004); box((.265,.02,.034),(0,0,.017),mat('red'),bevel=.002); box((.02,.355,.034),(0,0,.017),mat('red'),bevel=.002)
    return P(g.objs,loc,rz,s)
def typewriter(loc,rz=0):
    with rec() as g:
        k=mat('black','#0b0a09',.35,coat=.4); box((.32,.34,.09),(0,0,.05),k,bevel=.02); box((.28,.14,.10),(0,.08,.13),k,bevel=.03); cyl(.022,.36,(0,.13,.21),mat('black'),(0,math.pi/2,0)); [cyl(.018,.02,(s*.19,.13,.21),mat('brass'),(0,math.pi/2,0)) for s in(-1,1)]
        for r in range(4):
            for i in range(10): cyl(.009,.006,(-.125+i*.027+r*.006,-.13+r*.032,.105+r*.012),mat('ivory'),n=12)
        grid(lambda u,v:((u-.5)*.21,.15+.02*v,.2+.24*v),4,8,mat('paper'),thick=.0005)
    return P(g.objs,loc,rz)
def press(loc,rz=0):
    """Prensa de imprimir."""
    with rec() as g:
        i=mat('iron'); [box((.12,.14,1.8),(s*.5,0,.9),i,bevel=.02) for s in(-1,1)]; box((1.3,.2,.2),(0,0,1.8),i,bevel=.04); box((1.0,1.5,.08),(0,-.2,.85),i,bevel=.02); box((.8,.62,.09),(0,0,1.12),i,bevel=.02); cyl(.07,.6,(0,0,1.45),i); tube([(0,0,1.5),(.5,-.35,1.5),(.75,-.55,1.48)],.02,i); ball(.04,(.77,-.56,1.48),mat('mahog')); box((.62,.8,.01),(0,-.5,.9),mat('paper'),bevel=0); [box((.1,1.3,.8),(s*.4,-.2,.42),i,bevel=.02) for s in(-1,1)]
        for s in(-1,1): lathe([(0,0),(.05,0),(.09,.06),(.03,.12),(0,.14)],(s*.5,0,1.9),mat('brass'),n=20)
    return P(g.objs,loc,rz)
def bottles(loc,w=.8,n=14,seed=1,s=1):
    rr=random.Random(seed); C=['#5a3a14','#1d3a2a','#27333f','#cfd6c8']
    with rec() as g:
        for i in range(n):
            h=rr.uniform(.09,.2); r=rr.uniform(.018,.035); c=rr.choice(C); lathe([(0,0),(r,0),(r,h*.62),(r*.4,h*.78),(r*.4,h),(r*.55,h),(r*.55,h+.01),(0,h+.01)],(-w/2+w*(i+.5)/n,rr.uniform(-.05,.05),0),mat('bot'+c,c,.08,trans=.6,coat=1),n=16); 
            if i%2: box((r*1.3,.002,h*.25),(-w/2+w*(i+.5)/n,-r-.045,h*.32),mat('paper'),bevel=0)
    return P(g.objs,loc,0,s)
def shelf(loc,rz=0,w=1.1,h=1.9,kind='bottles',seed=1,m='enamel'):
    with rec() as g:
        k=mat(m); [box((.04,.3,h),(s*w/2,0,h/2),k) for s in(-1,1)]; box((w,.02,h),(0,.14,h/2),k,bevel=0); n=5
        for i in range(n+1):
            z=.05+i*(h-.08)/n; box((w,.3,.025),(0,0,z),k,bevel=.003)
            if i<n: bottles((0,-.02,z+.014),w-.12,int(w*13),seed+i) if kind=='bottles' else ([box((.34,.24,.24),(-w/2+.22+q*.37,0,z+.135),mat('caja%d'%(q%2),'#6b5333' if q%2 else '#54462f',.9,tex='paper',scale=10,col2='#3e301c'),bevel=.006) for q in range(int((w-.08)/.37))] if kind=='cajas' else books(-w/2+.05,w/2-.05,0,z+.013,.26,.22,seed*7+i))
    return P(g.objs,loc,rz)
def tallclock(loc,rz=0):
    with rec() as g: box((.5,.3,.5),(0,0,.25),mat('mahogv'),bevel=.015); box((.36,.22,1.0),(0,0,.95),mat('mahogv'),bevel=.012)
    P(g.objs,loc,rz); q=Euler((0,0,rz)).to_matrix()@Vector((0,.02,0)); return clock((loc[0]+q.x,loc[1]+q.y,1.78),(0,0,rz))
def gdoor(loc,rz=0,open_=0,m='mahogv',num=None,w=.92,h=2.1,frame_=True):
    """Puerta de cuarterones, con número opcional."""
    with rec() as g:
        with rec() as d:
            box((w,.05,h),(w/2,0,h/2),mat(m),bevel=.008)
            for x in(.27,.73):
                for z,hh in((.5,.62),(1.45,.86)): 
                    for sy in(-1,1): box((w*.32,.02,hh),(w*x,sy*.025,z),mat(m),bevel=.02); 
            for sy in(-1,1): ball(.032,(w-.08,sy*.07,1.02),mat('brass')); box((.05,.008,.18),(w-.08,sy*.028,1.0),mat('brass'),bevel=.003)
            if num: text(num,.19,(w/2,-.044,1.62),mat('num17','#e0b45a',.3,1,emit=.12,ecol='#d6a94e'),(math.pi/2,0,0),'garamond',.006)
        group(d.objs,(-w/2,0,0),(0,0,open_))
        if frame_: [box((.12,.18,h+.12),(s*(w/2+.06),0,h/2+.06),mat(m),bevel=.012) for s in(-1,1)]; box((w+.3,.2,.14),(0,0,h+.09),mat(m),bevel=.015)
    return P(g.objs,loc,rz)
def gwindow(loc,rz=0,w=1.1,h=1.7,zb=.85,moon=30,bars=False,curt='curt',tint='#7fa0b5'):
    mat('curt','#3d0f17',.95,tex='noise',scale=40,col2='#260810',sheen=.6)
    with rec() as g:
        m=mat('mahogv'); box((w,.02,h),(0,.03,zb+h/2),mat('cristaln','#1a2730',.1,emit=.35,ecol='#5d7f92',coat=1),bevel=0)
        for s in(-1,1): box((.09,.1,h+.16),(s*(w/2+.03),0,zb+h/2),m,bevel=.01); box((w+.2,.14,.09),(0,0,zb+h/2+s*(h/2+.04)),m,bevel=.012)
        for i in range(1,3): box((.022,.04,h),(-w/2+w*i/3,0,zb+h/2),m,bevel=.004)
        for i in range(1,4): box((w,.04,.022),(0,0,zb+h*i/4),m,bevel=.004)
        if bars: [cyl(.011,h,(-w/2+w*(i+.5)/7,-.05,zb+h/2),mat('iron')) for i in range(7)]
        elif curt: 
            for s in(-1,1): grid(lambda u,v,s=s:(s*(w/2+.3-u*.42*(1-.4*math.exp(-((v*2.6-1.1)/.4)**2))),-.12-.04*math.sin(u*26+s),.05+v*2.6),70,24,mat(curt),thick=.006)
            tube([(-w/2-.4,-.13,2.66),(w/2+.4,-.13,2.66)],.016,mat('brass'),smooth=False)
    for o in g.objs:
        if o.parent is None: o.location.y-=.10
    if moon: q=Euler((0,0,rz)).to_matrix(); a=q@Vector((0,-.25,0)); b=q@Vector((0,-2.2,0)); light('AREA',(loc[0]+a.x,loc[1]+a.y,zb+h/2),tint,moon,w,(loc[0]+b.x,loc[1]+b.y,.4),sy=h)
    return P(g.objs,loc,rz)
def stairs(loc,rz=0,n=12,w=1.2,rise=.17,run=.26,down=False,m='mahog'):
    with rec() as g:
        for i in range(n): z=(-(i+1)*rise if down else i*rise+rise/2); box((w,run+.02,rise if not down else .05),(0,i*run,z),mat(m),bevel=.008)
        if not down:
            for s in(-1,1):
                for i in range(n): lathe([(.018,0),(.028,.1),(.016,.25),(.026,.45),(.018,.8)],(s*w/2,i*run,(i+1)*rise),mat('mahog'),n=10)
                tube([(s*w/2,0,rise+.82),(s*w/2,(n-1)*run,n*rise+.82)],.035,mat('mahog'),smooth=False)
    return P(g.objs,loc,rz)
def tree(loc,h=6,seed=1):
    rr=random.Random(seed); m=mat('bark')
    def br(p,d,L,r,k):
        q=[p]; 
        for i in range(4): d=Vector((d[0]+rr.uniform(-.25,.25),d[1]+rr.uniform(-.25,.25),d[2]+rr.uniform(-.1,.15))).normalized(); q.append(tuple(Vector(q[-1])+d*L/4))
        tube(q,r,m,radii=[1,.85,.7,.6,.45],res=2)
        if k: 
            for j in range(rr.choice((2,3))): a=rr.uniform(0,6.28); e=Vector((d[0]+.9*math.cos(a),d[1]+.9*math.sin(a),d[2]*.5+rr.uniform(0,.4))); br(q[-1 if j else 3],e,L*rr.uniform(.55,.75),r*.55,k-1)
    with rec() as g: br((0,0,-.2),(0,0,1),h*.45,h*.03,3)
    return P(g.objs,loc)
def gate(loc,rz=0,w=3.2,h=2.6,open_=.0):
    with rec() as g:
        i=mat('iron')
        for s in(-1,1):
            box((.6,.6,h+.3),(s*(w/2+.3),0,(h+.3)/2),mat('stone'),bevel=.03); box((.75,.75,.14),(s*(w/2+.3),0,h+.36),mat('stone'),bevel=.03); ball(.24,(s*(w/2+.3),0,h+.64),mat('stone'))
            with rec() as d:
                for k in range(9): x=k*(w/2-.04)/8; H=h-.1+.25*math.sin(k/8*math.pi/2); cyl(.014,H,(-s*x,0,H/2+.05),i,n=8); lathe([(.02,0),(.03,.03),(0,.12)],(-s*x,0,H+.05),i,n=8)
                for z in(.15,1.2,h-.3): box((w/2-.04,.03,.04),(-s*w/4,0,z),i,bevel=0)
                for k in range(3): tube([(-s*(.3+k*.45+.14*math.cos(a)),0,1.55+.14*math.sin(a)) for a in [j*math.pi/8 for j in range(17)]],.01,i)
            group(d.objs,(s*w/2,0,0),(0,0,s*open_))
    return P(g.objs,loc,rz)
def wheelchair(loc,rz=0):
    with rec() as g:
        w=mat('mahogv'); box((.46,.46,.06),(0,0,.48),mat('leather'),bevel=.02); box((.46,.05,.62),(0,.24,.8),mat('wicker','#8a6b3c',.9,tex='brick',scale=30,col2='#4b3a1e'),(-.12,0,0),bevel=.01)
        for s in(-1,1):
            tube([(s*.3,.12+.33*math.cos(a),.34+.33*math.sin(a)) for a in [k*math.pi/16 for k in range(33)]],.014,mat('iron')); [tube([(s*.3,.12,.34),(s*.3,.12+.33*math.cos(a),.34+.33*math.sin(a))],.005,mat('iron'),smooth=False) for a in [k*math.pi/6 for k in range(12)]]; tube([(s*.25,-.25,.7),(s*.25,.22,.72)],.02,w,smooth=False); tube([(s*.22,-.3,.1),(s*.22,-.22,.48)],.012,mat('iron'),smooth=False)
        box((.4,.18,.02),(0,-.34,.12),w,bevel=.005)
    return P(g.objs,loc,rz)
def basin(loc,rz=0):
    with rec() as g: box((.6,.42,.05),(0,0,.78),mat('marb','#8a867c',.3,tex='marble',scale=3,col2='#5a574f',coat=.4),bevel=.01); [box((.05,.05,.76),(s*.25,t*.16,.38),mat('mahog'),bevel=.005) for s in(-1,1) for t in(-1,1)]; lathe([(0,.0),(.08,.0),(.17,.09),(.19,.11),(.165,.10),(.075,.02),(0,.02)],(0,-.03,.81),mat('porc')); lathe([(0,0),(.05,0),(.08,.09),(.05,.19),(.06,.26),(.045,.26)],(.2,.1,.81),mat('porc')); box((.4,.02,.5),(0,.2,1.3),mat('mirror'),bevel=.005)
    return P(g.objs,loc,rz)
def lectern(loc,rz=0,book=True):
    with rec() as g:
        lathe([(0,0),(.22,0),(.22,.05),(.06,.1),(.05,.9),(.09,1.0)],(0,0,0),mat('mahog')); box((.55,.4,.03),(0,0,1.08),mat('mahog'),(-.35,0,0),bevel=.01)
        if book:
            with rec() as b: 
                for s in(-1,1): grid(lambda u,v,s=s:(s*(.001+u*.2),(v-.5)*.28,.02+.03*math.sin(min(1,u*2)*math.pi/2)*(1-u*.7)),20,4,mat('paper'),thick=.002); 
                scribble((-.18,.1),.14,.007,9,.052,.02,seed=4); scribble((.04,.1),.14,.007,9,.052,.02,seed=8)
            group(b.objs,(0,-.01,1.10),(-.35+.7*0,0,0))
    return P(g.objs,loc,rz)
def bust(loc,rz=0,h=1.1):
    with rec() as g: box((.38,.38,h),(0,0,h/2),mat('stone'),bevel=.02); lathe([(.12,0),(.10,.05),(.16,.14),(.19,.22),(.12,.30),(.055,.34),(.055,.40)],(0,0,h),mat('marbb','#b5b0a4',.4,tex='marble',scale=3,col2='#8a857a'),scale=(1,.7,1)); ball(.095,(0,-.01,h+.49),mat('marbb'),scale=(.82,.95,1.2)); ball(.02,(0,-.105,h+.48),mat('marbb'),scale=(.7,1,1.5))
    return P(g.objs,loc,rz)
def drawings(loc,rz=0,w=2.2,h=1.2,n=16,seed=1,line='inkline'):
    """Pared llena de dibujos de habitaciones. loc: centro sobre la pared."""
    rr=random.Random(seed)
    with rec() as g:
        for i in range(n):
            x,z=rr.uniform(-w/2,w/2),rr.uniform(-h/2,h/2); a=rr.uniform(-.2,.2); s=rr.uniform(.8,1.2)
            with rec() as d:
                box((.24,.002,.19),(0,0,0),mat('paper' if i%3 else 'paper2'),bevel=0); L=lambda *p:tube([(q[0],-.003,q[1]) for q in p],.0011,mat(line),smooth=False,res=1)
                L((-.10,-.08),(-.10,.08),(.10,.08),(.10,-.08),(-.10,-.08)); L((-.10,-.08),(-.04,-.03),(.04,-.03),(.10,-.08)); L((-.04,-.03),(-.04,.045),(.04,.045),(.04,-.03)); L((-.10,.08),(-.04,.045)); L((.10,.08),(.04,.045)); L((-.012,-.03),(-.012,.02),(.012,.02),(.012,-.03)); L((-.09,-.06),(-.06,-.045),(-.06,-.02),(-.09,-.03))
            group(d.objs,(x,-.003*i,z),(0,a,0),s)
    return P(g.objs,loc,rz)
def photowall(loc,rz=0,w=2.6,h=1.3,cols=6,rows=3,imgs=(),seed=2,empty=()):
    rr=random.Random(seed)
    with rec() as g:
        k=0
        for j in range(rows):
            for i in range(cols):
                a,b=rr.uniform(.2,.3),rr.uniform(.26,.36); x=-w/2+w*(i+.5)/cols+rr.uniform(-.03,.03); z=-h/2+h*(j+.5)/rows+rr.uniform(-.03,.03)
                if k in empty: box((a,.002,b),(x,-.001,z),mat('hueco','#5a4a30',.9),bevel=0); k+=1; continue
                portrait((x,-.02,z),rr.uniform(-.03,.03)*0,a,b,imgs[k%len(imgs)] if imgs else None); k+=1
    return P(g.objs,loc,rz)
def coatrack(loc):
    with rec() as g:
        lathe([(0,0),(.2,0),(.2,.03),(.03,.08),(.025,1.75),(.04,1.8),(0,1.86)],(0,0,0),mat('mahog'))
        for i in range(5): a=i*1.257; tube([(0,0,1.65),(.12*math.cos(a),.12*math.sin(a),1.66),(.17*math.cos(a),.17*math.sin(a),1.74)],.01,mat('mahog'))
        grid(lambda u,v:(.15+.13*math.cos(u*6.28)*(.5+.6*v),.10*math.sin(u*6.28)*(.5+.6*v),1.68-v*1.05),30,16,cl('abr','#23211d','#161512'),cu=True,thick=.01); lathe([(.12,0),(.08,.01),(.075,.09),(.05,.12),(0,.125)],(-.14,0,1.72),cl('som','#141311','#0d0c0b'))
    return P(g.objs,loc)
def stove(loc,rz=0,p=10):
    with rec() as g: cyl(.24,.8,(0,0,.5),mat('iron')); cyl(.28,.05,(0,0,.92),mat('iron')); cyl(.07,2.4,(0,.05,2.1),mat('iron')); [cyl(.02,.12,(.18*math.cos(a),.18*math.sin(a),.05),mat('iron')) for a in(.8,2.4,3.9,5.5)]; box((.2,.03,.16),(0,-.235,.42),mat('brasa','#ff7a2a',emit=9,ecol='#ff5a14'),bevel=.01); [box((.012,.04,.17),(-.08+.04*i,-.245,.42),mat('iron'),bevel=0) for i in range(5)]
    q=Euler((0,0,rz)).to_matrix()@Vector((0,-.5,.4)); light('POINT',(loc[0]+q.x,loc[1]+q.y,.4),'#ff7a35',p,.08); return P(g.objs,loc,rz)
# --------------------------------------------------------------- arquitectura
def ground(w,d,m='floor',z=0,cx=0,cy=0): return box((w,d,.05),(cx,cy,z-.025),mat(m),bevel=0)
def wall(x0,y0,x1,y1,m='paperw',h=3.0,t=.14,gaps=(),wains=True,top='corona'):
    """Tabique recto con huecos [(inicio,fin,altura)] medidos desde (x0,y0). `corona` se ve oscura desde arriba."""
    L=math.hypot(x1-x0,y1-y0); a=math.atan2(y1-y0,x1-x0); mat('corona','#0f0d0b',.9)
    def seg(s,e,z0,z1,mm,tt,zz=0): 
        if e-s>.01: c=(s+e)/2; box((e-s,tt,z1-z0),(x0+c*math.cos(a),y0+c*math.sin(a),(z0+z1)/2),mat(mm),(0,0,a),bevel=0)
    cuts=sorted(gaps); p=0
    for s,e,hh in cuts+[(L,L,0)]:
        seg(p,s,0,h,m,t)
        if wains: seg(p,s,0,.95,'mahogv',t+.05); seg(p,s,.95,1.0,'mahog',t+.09)
        if e>s and hh<h: seg(s,e,hh,h,m,t)
        p=e
    seg(0,L,h,h+.05,top,t+.06)
def overhead(out,cx=0,cy=0,W=16,pct=100,samples=32,HC=60):
    """Cámara cenital: W metros de ancho en 4:3."""
    s=bpy.context.scene
    for o in bpy.data.objects:
        if o.type=='LIGHT': o.visible_camera=False
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); s.collection.objects.link(o); s.camera=o; o.location=(cx,cy,HC); o.rotation_euler=(0,0,0); c.sensor_width=36; c.lens=36*HC/W; c.clip_end=200
    render(out,(1600,1200),pct,samples,(HC+5,HC+30))
def render(out,size,pct,samples,mist):
    s=bpy.context.scene; r=s.render; r.resolution_x,r.resolution_y=size; r.resolution_percentage=pct; cy=s.cycles; cy.device='CPU'; cy.samples=samples; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.04; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.max_bounces=5; cy.diffuse_bounces=2; cy.sample_clamp_indirect=4; cy.caustics_reflective=cy.caustics_refractive=False; r.use_persistent_data=True
    s.view_settings.view_transform='Standard'; vl=s.view_layers[0]; vl.use_pass_mist=True; s.world.mist_settings.start=mist[0]; s.world.mist_settings.depth=mist[1]-mist[0]; s.world.mist_settings.falloff='LINEAR'
    r.image_settings.media_type='MULTI_LAYER_IMAGE'; r.image_settings.file_format='OPEN_EXR_MULTILAYER'; r.image_settings.color_depth='16'; r.filepath=out; bpy.ops.render.render(write_still=True); print('OK',out,flush=True)
def view(out,cam,target,lens=30,size=(1200,900),pct=78,samples=28,fstop=None,mist=(2,14)):
    s=bpy.context.scene; c=bpy.data.cameras.new('c'); c.lens=lens; c.clip_start=.02; o=bpy.data.objects.new('c',c); s.collection.objects.link(o); s.camera=o
    o.location=cam; o.rotation_euler=(Vector(target)-Vector(cam)).to_track_quat('-Z','Y').to_euler()
    if fstop: c.dof.use_dof=True; c.dof.aperture_fstop=fstop; c.dof.focus_distance=(Vector(target)-Vector(cam)).length
    render(out,size,pct,samples,mist)
