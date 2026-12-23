import sys
from office import *
from figuras import *
n='foto54'; pct=int(sys.argv[2]); S=int(sys.argv[3]); out=HERE+f'/out/{sys.argv[1]}.exr'; kw=dict(pct=pct,samples=S); P=HERE+'/out/foto54.png' if os.path.exists(HERE+'/out/foto54.png') else HERE+'/out/photo.png'
reset(); materials(); BK=[('#23211d','#161512'),('#2c2a33','#1b1a20'),('#33241c','#221812'),('#1f2a26','#141b18'),('#4a4a4c','#323234'),('#3a1218','#260b10')]
def street(num=True):
    wet=mat('adoq','#2a2926',.18,tex='brick',scale=5,col2='#121211',ramp=(.0,.9),bump=.5,mortar=.03,bdist=.02,coat=.6); box((16,40,.1),(0,8,-.05),wet,bevel=0)
    br=mat('ladr','#3a2620',.9,tex='brick',scale=5,col2='#1c1310',ramp=(0,1),bump=.4,rot=(math.pi/2,0,0),dirt=.5); st=mat('piedra','#5c564b',.8,tex='noise',scale=4,col2='#3e3a33'); return wet,br,st
def farola(x,y,p=260,h=3.3):
    m=mat('iron'); lathe([(.16,0),(.16,.1),(.09,.2),(.07,.5),(.045,.6),(.035,h-.2),(.06,h-.1),(.03,h)],(x,y,0),m); tube([(x-.3,y,h-.35),(x+.3,y,h-.35)],.015,m,smooth=False)
    lathe([(.10,h),(.18,h+.42)],(x,y,0),mat('gshade'),n=4); lathe([(.21,h+.42),(.10,h+.56),(.03,h+.6),(.03,h+.66),(0,h+.68)],(x,y,0),m,n=4); light('POINT',(x,y-.0,h+.95),'#ffb45e',p*.25,.1); light('POINT',(x,y-.3,h+.2),'#ffb45e',p,.12)
def facade(y=0,lit=True):
    """Hatton Row n.º 9: fachada en y, mirando a -y."""
    wet,br,st=street(); W=9
    box((W,.3,9),(-W/2-.62,y+.15,4.5),br,bevel=0); box((W,.3,9),(W/2+.62,y+.15,4.5),br,bevel=0); box((1.24,.3,6),(0,y+.15,2.75+3),br,bevel=0); box((2*W,.5,.18),(0,y+.05,3.55),st,bevel=.03); box((2*W,1.4,.14),(0,y-.55,.0),st,bevel=.02)
    for i in range(3): box((2.0-.0*i,.42,.16),(0,y-.75+.36*i,.08+.16*i),st,bevel=.015)
    d=mat('puertav','#12241c',.25,coat=.8); box((1.0,.08,2.1),(0,y+.18,1.5),d,bevel=.01)
    for sx in(-1,1):
        for z,h in((.95,.6),(1.9,.75)): box((.36,.03,h),(sx*.23,y+.13,z),d,bevel=.02)
        box((.2,.3,2.5),(sx*.62,y+.0,1.65),st,bevel=.02); cyl(.085,2.3,(sx*.62,y-.18,1.6),st)
    box((1.6,.55,.2),(0,y-.1,2.95),st,bevel=.03); lathe([(.0,0),(.05,.0),(.05,.02),(0,.03)],(0,y+.10,1.52),mat('brass'),(math.pi/2,0,0))
    box((1.02,.04,.34),(0,y+.12,2.72),mat('abanico','#ffc26a',.4,emit=2.4 if lit else 0,ecol='#ffab4d'),bevel=0); 
    for i in range(5): box((.02,.05,.34),(-.4+i*.2,y+.1,2.72),d,bevel=0)
    text('9',.24,(0,y+.09,2.18),mat('brass'),(math.pi/2,0,0),'garamond',.008)
    for sx in(-1,1):
        for k in(0,1):
            x=sx*(2.1+1.9*k); on=(sx,k)==(1,1); box((1.0,.1,1.9),(x,y+.02,1.95),mat('vlit','#ffb45e',.4,emit=.8,ecol='#e08a35') if on else mat('vosc','#0a0d10',.05,coat=1),bevel=0)
            for q in(-.5,0,.5): box((.05,.08,1.9),(x+q*.98,y-.04,1.95),mat('white'),bevel=0)
            for z in(1.0,1.95,2.9): box((1.05,.08,.05),(x,y-.04,z),mat('white'),bevel=0)
            box((1.3,.3,.12),(x,y-.08,.95),st,bevel=.02)
        for i in range(24): cyl(.014,1.0,(sx*(1.15+i*.19),y-1.35,.5),mat('iron'),n=8); lathe([(.02,0),(.028,.02),(0,.09)],(sx*(1.15+i*.19),y-1.35,1.0),mat('iron'),n=8)
        box((4.6,.04,.04),(sx*3.35,y-1.35,.9),mat('iron'),bevel=0)
def landing():
    """Rellano estrecho: puerta de Wren al fondo (y=0) iluminada por dentro."""
    materials(); wp=mat('pared','#3a3a2a',.85,tex='damask',scale=3.0,col2='#4a4833',ramp=(.35,.55),dirt=.6); w2=mat('mahogv')
    box((5,6,.05),(0,-2.5,-.025),mat('floor'),bevel=0)
    for s in(-1,1): box((2,.1,3),(s*1.47,.05,1.5),wp,bevel=0); box((1.9,.06,1.0),(s*1.5,-.02,.5),w2,bevel=0); box((1.9,.09,.06),(s*1.5,-.03,1.02),mat('mahog'),bevel=.012)
    box((1.0,.1,.9),(0,.05,2.57),wp,bevel=0); box((.1,6,3),(1.5,-2.5,1.5),wp,bevel=0); box((.06,6,1),(1.44,-2.5,.5),w2,bevel=0); box((5,6,.05),(0,-2.5,3),mat('plaster'),bevel=0); box((.1,6,3),(-2.6,-2.5,1.5),wp,bevel=0)
    for i in range(12): lathe([(.02,0),(.03,.1),(.018,.25),(.03,.45),(.02,.7),(.025,.85)],(-1.35,-.35-i*.2,0),mat('mahog'),n=14)
    tube([(-1.35,-.1,.9),(-1.35,-2.8,.9)],.035,mat('mahog'),smooth=False); lathe([(.06,0),(.06,.9),(.075,.95),(.05,1.0),(.07,1.06),(0,1.12)],(-1.35,-.12,0),mat('mahog'))
def dobbs(loc,rz,elbow=1.15,turn=0):
    pos=[]
    def ex(V,H,P):
        scarf(H,mat('lana','#4a3a30',1,tex='noise',scale=75,col2='#2f2621',bump=.8,bdist=.006,sheen=.5)); h=hm_('d'); hair(V,H,h,'corto',2500,recede=.9,L=.03); brows(V,H,h,1.6,.6); beard(V,H,h,'patillas',1200,.018); p=H.lip-H.z*.004+H.x*.012; tube([tuple(p),tuple(p+H.f*.06-H.z*.012)],.0035,mat('black')); lathe([(0,-.012),(.012,-.01),(.0155,.002),(.0145,.026),(.011,.026),(0,.006)],tuple(p+H.f*.066-H.z*.018),mat('brezo','#3a1a0c',.25,coat=.5)); pos.append((tob(joint(V,'r-hand')),P[np.unique(BODY)][:,2].min()))
    e=figura(loc,rz,True,.85,-.3,('#33291f','#211a13'),'gorra','#2c2720',False,elbow=elbow,face=True,fine=True,seed=5,tone='#c08d70',hairc='#9a9288',extra=ex,turn=turn,nod=.05)
    h,z=pos[0]; q=Euler((0,0,rz)).to_matrix()@Vector((h[0],h[1],h[2]-z)); return (loc[0]+q.x,loc[1]+q.y,loc[2]+q.z)
def hm_(n): return mat('pelo'+n,'#9a9288',.6)
if n=='introduccion':
    facade(); farola(-2.6,-2.3,230); farola(4.6,-3.2,120)
    X=[(-1.05,-3.1,.12,1,'bombin',1),(-.35,-2.75,-.08,0,None,0),(.35,-3.0,.05,1,'chistera',1),(1.05,-2.6,.2,1,'bombin',0),(1.65,-3.2,-.15,0,'hongo_blando',1)]
    for i,(x,y,r,mm,h,u) in enumerate(X): figura((x,y,0),math.pi+r,bool(mm),.4,0,BK[i],h,umb=bool(u),bag='#2b1a10' if i==3 else None,seed=30+i,elbow=1.95 if u else .1)
    world((.10,.14,.17),.35); light('AREA',(-3,-9,7),'#5f7f95',160,5,(0,-2,1)); shoot(out,(.5,-9.2,1.5),(.15,0,1.85),40,**kw)
elif n=='fin':
    wet,br,st=street()
    for s in(-1,1): 
        for k in range(8): 
            box((3,3.9,7.5+(k%3)*.7),(s*4.8,-4+k*4,3.7),br,bevel=.02); box((.1,1.0,1.7),(s*3.29,-4.6+k*4,2.1),mat('vosc','#0a0d10',.05,coat=1),bevel=0); box((.1,1.0,1.7),(s*3.29,-3+k*4,2.1),mat('vosc'),bevel=0)
            box((.4,3.9,.15),(s*3.2,-4+k*4,3.6),st,bevel=.02)
        box((1.3,40,.14),(s*2.7,10,.05),st,bevel=.02)
    farola(-2.3,3.5,260); farola(2.3,9.5,300); farola(-2.3,16,380); farola(2.3,24,500)
    for i,(x,y,r,mm,h,u,b) in enumerate([(-.75,.6,.05,1,'bombin',1,None),(.0,1.0,-.06,0,None,0,'#7d6440'),(.72,.5,.1,1,'chistera',0,None),(.25,2.3,0,1,'bombin',1,None)]): figura((x,y,0),math.pi+r,bool(mm),.4,0,BK[i],h,umb=bool(u),bag=b,seed=40+i,elbow=1.95 if u else .15)
    world((.13,.17,.20),.5); light('AREA',(0,34,9),'#8fa9b8',2600,9,(0,0,0)); shoot(out,(.1,-6.3,1.35),(0,6,1.75),36,mist=(5,36),**kw)
elif n in('llegada','dobbs_e'):
    landing(); door(0,0,0); light('AREA',(0,1.0,1.7),'#ffb45e',20,.9,(0,-2,1.2)); light('AREA',(-.75,-2.9,2.1),'#ffa04a',26,.35,(.3,-1,1.35)); light('AREA',(1.2,-3.4,2.6),'#7f9db0',14,.6,(-.4,-.5,1.2)); light('POINT',(-2.2,-1.2,2.3),'#ffa855',22,.15); a=(.62,-1.0,0) if n=='llegada' else (.0,-1.3,0); L=dobbs(a,-.35 if n=='llegada' else -.15,turn=.15); quinque((L[0]-.0,L[1],L[2]-.36),24,1.05)
    if n=='llegada':
        figura((-.85,-2.45,0),math.pi-.5,True,.4,0,BK[0],'bombin',seed=51); figura((1.15,-2.75,0),math.pi+.35,False,.3,0,BK[3],None,seed=52)
        world((.09,.10,.11),.25); shoot(out,(-.15,-4.7,1.55),(.1,0,1.28),35,**kw)
    else: world((.09,.10,.11),.3); shoot(out,(-.35,-3.25,1.62),(-.05,-1.2,1.36),42,fstop=4,focus=(a[0],a[1],1.6),**kw)
elif n in('inspector','tras_inspector'):
    landing(); op=-1.75 if n=='inspector' else -.75
    box((5,.1,3),(0,-4.6,1.5),mat('pared'),bevel=0); box((5,.12,1),(0,-4.55,.5),mat('mahogv'),bevel=0); gas((-.55,-4.53,1.95),math.pi,16); light('POINT',(1.0,-3.2,2.4),'#ffa855',14,.15)
    # interior: vista desde el despacho hacia la puerta
    office(P,door_open=0,lampw=110) if 0 else None
    for o in list(bpy.context.scene.objects):
        if o.name.startswith('t') and False: pass
    room_y=.1; wp=mat('paperw')
    for s in(-1,1): box((2.53,.06,3.1),(s*(1.735),.13,1.55),wp,bevel=0); box((2.4,.05,.95),(s*1.75,.17,.475),mat('mahogv'),bevel=0); box((2.4,.08,.06),(s*1.75,.18,.96),mat('mahog'),bevel=.015); [box((.42,.02,.6),(s*(.92+.55*i),.2,.53),mat('mahogv'),bevel=.012) for i in range(3)]
    box((.94,.06,.95),(0,.13,2.6),wp,bevel=0); box((6,4,.05),(0,2.1,-.025),mat('floor'),bevel=0); door(0,.12,-op if 0 else op+math.pi*0)
    light('AREA',(-1.0,2.6,1.9),'#ffbd74',95 if n=='inspector' else 120,.5,(0,.2,1.2)); light('POINT',(.9,-1.6,2.3),'#8fa9b8',24,.2); world((.09,.10,.11),.22)
    if n=='inspector':
        def ex(V,H,PP): h=mat('peloh','#3a2a1e',.42); hair(V,H,h,'corto',2500,L=.03); brows(V,H,h,1.3,-.4); beard(V,H,h,'bigote',2200,.013); waxed(H,h,.05,.013); vest(V,H,cl('chal','#3b2f22','#2a2018')); cravat(V,H,mat('corb','#4a141c',.6),'corbata')
        figura((.02,.05,0),math.pi+.12,True,.55,.12,('#2b2a26','#171613'),'bombin','#1c1a18',True,seed=3,fine=True,extra=ex,tone='#c49372',turn=-.12); dr=mat('agua','#cfe0e6',.02,trans=1); rr=random.Random(3)
        for i in range(40): ball(rr.uniform(.003,.006),(rr.uniform(-.5,.5),rr.uniform(.15,.6),.003),dr,scale=(1.6,1.6,.3),n=6)
        shoot(out,(-.3,2.55,1.6),(.03,0,1.5),50,fstop=5,focus=(0,.05,1.6),**kw)
    else:
        w=mat('huella','#0b0a09',.05,coat=1)
        for i in range(7): x=.02+(-1)**i*.10+.05*math.sin(i); y=1.5-i*.38; ball(.06,(x,y,.0015),w,scale=(.8,1.35,.02)); ball(.04,(x,y+.13,.0015),w,scale=(.85,.9,.02))
        shoot(out,(-.75,3.0,1.45),(.05,0,.98),32,**kw)
elif n=='foto54':
    gr=mat('grava','#a39a86',1,tex='noise',scale=14,col2='#7d7563'); box((60,60,.1),(0,10,-.05),gr,bevel=0); st=mat('casa','#a89f8a',.9,tex='noise',scale=3,col2='#857c68',dirt=.4); tj=mat('tejado','#3b3833',.9); vd=mat('vid','#0c0d0e',.08,coat=1)
    box((15,5,6.4),(0,6.5,3.2),st,bevel=.03); grid(lambda u,v:((u-.5)*(16-5*v),3.9+2.6*v,6.4+2.4*v),2,2,tj,smooth=False); box((4,5.4,7),(0,6.4,3.5),st,bevel=.03); grid(lambda u,v:((u-.5)*4.4*(1-v),3.6,7+1.3*v),2,2,st,smooth=False); box((15.4,5.4,.2),(0,6.5,6.4),st,bevel=.04)
    for i in range(9):
        x=-6.4+i*1.6; yy=3.98 if abs(x)>2 else 3.68
        for z in(1.9,4.8):
            if i==4 and z<3: continue
            box((.85,.1,1.7),(x,yy,z),vd,bevel=0); box((1.05,.2,.12),(x,yy-.05,z-.92),mat('white'),bevel=.01); box((1.05,.2,.12),(x,yy-.05,z+.92),mat('white'),bevel=.01); box((.05,.14,1.7),(x,yy-.03,z),mat('white'),bevel=0); box((.85,.14,.05),(x,yy-.03,z),mat('white'),bevel=0)
    box((1.2,.1,2.6),(0,3.68,1.3),vd,bevel=0)
    for s in(-1,1): cyl(.18,2.9,(s*1.0,3.0,1.45),st)
    box((2.7,1.2,.3),(0,3.1,3.0),st,bevel=.03)
    for x in(-5,-2.6,2.6,5): box((.9,.9,1.9),(x,7,8.6),st,bevel=.03)
    rr=random.Random(5); hj=mat('hiedra','#2f3626',.9,tex='noise',scale=20,col2='#1b2016')
    for i in range(260): x=-7.4+3.4*rr.random()**1.6; ball(rr.uniform(.08,.2),(x,3.95,rr.uniform(0,6.2)*rr.random()**.4),hj,scale=(1,.4,1),n=5)
    for s in(-1,1):
        for i in range(60): ball(rr.uniform(.4,1.1),(s*(9.5+rr.random()*4),5+rr.random()*6,rr.random()*6+1),hj,n=8)
    fem={1,3,6,8,10,13,15}; k=0; T=[('#24211d','#181613'),('#3a352c','#282419'),('#15161a','#0d0e11'),('#4d4638','#38321f')]; D=[('#7c7360','#5f5745'),('#2a1c20','#1b1215'),('#b5ab95','#958b74'),('#3a3f38','#262a25')]
    for i,(m,y,z,sp) in enumerate(((6,1.35,.50,.80),(7,.45,.25,.80),(5,-.5,0,.92))):
        if z: box((7.5,.8,z),(0,y,z/2),st,bevel=.01)
        for j in range(m):
            f=k in fem; x=(j-(m-1)/2)*sp+rr.uniform(-.06,.06)
            if k!=(int(sys.argv[4]) if len(sys.argv)>4 else -1): figura((x,y+rr.uniform(-.06,.06),z),rr.uniform(-.18,.18),not f,rr.choice((.15,.4,.7,.9)),rr.uniform(-.3,.4),T[k%4],None if f or k%3==0 else rr.choice(('chistera','chistera','hongo_blando')),'#141311',long_=not f and k%2==0,dress=D[k%4],seed=60+k,turn=rr.uniform(-.2,.2),elbow=rr.choice((0,.2)),hairc=rr.choice(('#2a1c12','#8b8478','#4a3220')))
            k+=1
    if len(sys.argv)>5: figura((float(sys.argv[5]),-3.9,0),0,True,.4,0,T[1],None,'#141311',long_=True,dress=D[1],seed=69,turn=0,elbow=0)
    world((.75,.78,.8),1.0); light('AREA',(-6,-9,10),'#ffffff',1500,6,(0,0,1)); s=1; shoot(out,(0,-9.0,1.75),(0,1,1.55),50,(1040,800),**kw)
