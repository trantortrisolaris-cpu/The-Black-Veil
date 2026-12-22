"""Figuras humanas: malla CC0 de MakeHuman + peinado, ropa y sombreros modelados aquí."""
import gzip,json,numpy as np
from lib import *
MH='/tmp/claude-0/s/048283582507/scratchpad/mh/mpfb2/src/mpfb/data/'
def parse():
    V=[];F={};g=None
    for l in open(MH+'3dobjs/base.obj'):
        if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('g '): g=l.split()[1]; F.setdefault(g,[])
        elif l.startswith('f '): F[g].append([int(x.split('/')[0])-1 for x in l.split()[1:]])
    return np.array(V),F
BV,BF=parse(); W=json.load(open(MH+'rigs/standard/weights.default.json'))['weights']; RIG=json.load(open(MH+'rigs/standard/rig.default.json'))
_c={}
def tgt(n):
    if n not in _c:
        D=np.zeros_like(BV)
        for l in gzip.open(MH+'targets/'+n+'.target.gz','rt'):
            if l.strip() and l[0]!='#': i,x,y,z=l.split()[:4]; D[int(i)]=(float(x),float(y),float(z))
        _c[n]=D
    return _c[n]
def shape(male=True,age=.5,weight=0,muscle=0,mods={},seed=0,asym=.25):
    """age 0=joven 1=viejo; weight -1..1; mods: {'nose/nose-hump-incr':.6}"""
    s='male' if male else 'female'; V=BV.copy()
    for a,w in(('young',1-age),('old',age)):
        if w<=0: continue
        V+=w*tgt(f'macrodetails/caucasian-{s}-{a}')
        wn='maxweight' if weight>0 else 'minweight'; q=abs(weight); mu='maxmuscle' if muscle>0 else 'averagemuscle'
        V+=w*(1-q)*tgt(f'macrodetails/universal-{s}-{a}-{mu}-averageweight')+w*q*tgt(f'macrodetails/universal-{s}-{a}-{mu}-{wn}')
    for k,v in mods.items():
        d,n=k.split('/')
        for p in(('l-','r-') if os.path.exists(MH+f'targets/{d}/l-{n}.target.gz') else ('',)): V+=v*tgt(f'{d}/{p}{n}')
    return V
def joint(V,name): return V[np.unique(np.concatenate(BF['joint-'+name]))].mean(0)
def weights(bones):
    w=np.zeros(len(BV))
    for b in bones:
        for i,x in W.get(b,[]): w[i]+=x
    return np.clip(w,0,1)
def rotm(axis,a): return np.array(Matrix.Rotation(a,3,Vector(axis)))
def pose(V,arms=.86,fore=0.,turn=0,nod=0,elbow=0.,both=False):
    V=V.copy()
    for s,q in(('l',1),('r',-1)):
        S='.L' if s=='l' else '.R'
        fa=[b for b in W if b.endswith(S) and any(b.startswith(k) for k in('lowerarm','wrist','finger','metacarpal'))]; ua=[b for b in W if b.endswith(S) and b.startswith('upperarm')]
        w=weights(fa); e=joint(V,s+'-elbow'); sh=joint(V,s+'-shoulder')
        if (elbow or fore) and (both or q<0): R=rotm((0,1,0),-q*fore)@rotm((1,0,0),-elbow); V+=(w[:,None])*(((V-e)@R.T+e)-V)
        w=weights(fa+ua); R=rotm((0,0,1),-q*arms); V+=w[:,None]*(((V-sh)@R.T+sh)-V)
    hb=[b for b in W if b.startswith(('head','jaw','eye','oculi','orbicularis','levator','oris','risorius','special','temporalis','tongue'))]; nk=[b for b in W if b.startswith('neck')]
    w=np.clip(weights(hb)+weights(nk)*.5,0,1); hg=np.unique(np.concatenate([np.concatenate(BF[k]) for k in BF if any(t in k for t in('eye','teeth','tongue','hair','lid','joint-head','joint-mouth','joint-jaw'))])); w[hg]=1
    c=joint(V,'neck'); R=rotm((0,1,0),turn)@rotm((1,0,0),nod); V+=w[:,None]*(((V-c)@R.T+c)-V); return V
def tob(v): v=np.asarray(v); return np.stack([v[...,0],-v[...,2],v[...,1]],-1)*.1   # metros, z arriba, mira a -y
def mesh(V,faces,m,name='b',sub=1,smooth=True,offset=0,fn=None,thick=0):
    """Malla con las caras dadas; offset desplaza por la normal (ropa)."""
    ids=np.unique(np.concatenate(faces)); mp={int(a):i for i,a in enumerate(ids)}; P=tob(V[ids]); f=[[mp[i] for i in q] for q in faces]
    if offset or fn:
        N=np.zeros_like(P)
        for q in f: n=np.cross(P[q[1]]-P[q[0]],P[q[2]]-P[q[0]]); N[q]+=n
        N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12
        P=P+N*offset if not callable(offset) else P+N*np.array([offset(p) for p in P])[:,None]
        if fn: P=fn(P,N)
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in P],[],f); o=link(me,name,m,smooth=smooth)
    if thick: s=o.modifiers.new('s','SOLIDIFY'); s.thickness=thick; s.offset=1
    if sub: s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=sub
    return o
BODY=np.array([f if len(f)==4 else f+[f[-1]] for f in BF['body']])
def skinmat(name,tone='#c99a78',old=.3,pale=0):
    if name in MATS: return MATS[name]
    m=mat(name,tone,.5,tex='noise',scale=38,col2=tone,sss=.12,sscale=.012,bump=.12+.25*old,bdist=.002); nt=m.node_tree; p=[n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'][0]
    r=[n for n in nt.nodes if n.type=='VALTORGB'][0]; c=np.array(lin(tone)); r.color_ramp.elements[0].color=(*(c*np.array((1.0,.80-.1*old,.74-.1*old))),1); r.color_ramp.elements[1].color=(*(c*1.06),1)
    p.inputs['Specular IOR Level'].default_value=.35; return m
def strands(roots,normals,fn,m,r=.00055,n=7,taper=True,name='pelo'):
    """Mechones como cintas curvas: fn(root,normal,t,rnd)->punto."""
    c=bpy.data.curves.new(name,'CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=0; c.resolution_u=2
    for a,b in zip(roots,normals):
        rn=np.random.rand(4); s=c.splines.new('NURBS'); s.points.add(n-1); pts=fn(a,b,rn,n)
        for i,p in enumerate(pts): s.points[i].co=(*p,1); s.points[i].radius=(1-.75*(i/(n-1))) if taper else 1
        s.order_u=3; s.use_endpoint_u=True
    return link(c,name,m)
def sample(V,faces,n,keep):
    """Puntos al azar sobre las caras; `keep` decide punto a punto (bordes finos)."""
    P=tob(V); F=np.array([f[:4] if len(f)>=4 else f+[f[-1]] for f in faces]); a,b,c,d=(P[F[:,i]] for i in range(4)); cs=(a,b,c,d,(a+b+c+d)/4,(a+b)/2,(c+d)/2,(a+d)/2,(b+c)/2)
    k=np.array([any(keep(q[i]) for q in cs) for i in range(len(F))]); a,b,c,d=a[k],b[k],c[k],d[k]; N=np.cross(c-a,d-b); A=np.linalg.norm(N,axis=1); N/=A[:,None]+1e-12; R=[];M=[]
    for _ in range(60):
        i=np.random.choice(len(a),n,p=A/A.sum()); u,v=np.random.rand(n,1),np.random.rand(n,1); q=(a[i]*(1-u)+b[i]*u)*(1-v)+(d[i]*(1-u)+c[i]*u)*v; z=np.array([float(keep(x)) for x in q])>np.random.rand(n); R.append(q[z]);M.append(N[i][z])
        if sum(map(len,R))>=n: break
    return np.vstack(R)[:n],np.vstack(M)[:n]
class Head:
    """Puntos de referencia del rostro ya posado (en metros)."""
    def __init__(s,V):
        E=[tob(V[np.unique(np.concatenate(BF[f'helper-{q}-eye']))]) for q in'lr']; s.er=[(e.max(0)-e.min(0))[2]/2 for e in E]; s.eye=[(e.min(0)+e.max(0))/2 for e in E]
        s.mouth=tob(joint(V,'mouth')); s.neck=tob(joint(V,'neck')); s.x=s.eye[0]-s.eye[1]; s.ipd=np.linalg.norm(s.x); s.x/=s.ipd
        mid=(s.eye[0]+s.eye[1])/2; up=mid-tob(joint(V,'jaw')); s.mid=mid
        B=tob(V[np.unique(BODY)]); hv=B[B[:,2]>s.neck[2]+.06]; s.top=hv[np.argmax(hv[:,2])]; d=np.cross(s.x,(0,0,1)); d/=np.linalg.norm(d); s.f=d if d[1]<0 else -d
        s.z=np.array((0,0,1.)); q=(hv-mid)@s.f; s.front=q.max(); s.back=q.min(); s.c=mid+s.f*(s.front+s.back)/2; s.c=s.c+s.z*.025; lt=np.abs((hv-s.c)@s.x)
        s.half=np.sort(lt[(hv[:,2]>mid[2]+.03)])[-3]; s.lipz=(s.mouth-mid)@s.z
        fr=hv[np.abs((hv-mid)@s.x)<.012]; lo=fr[((fr-mid)@s.z<s.lipz+.012)&((fr-mid)@s.z>s.lipz-.004)]; s.lip=mid+s.z*s.lipz+s.f*((lo-mid)@s.f).max()
        d=np.linalg.norm(tgt('mouth/mouth-upperlip-middle-up'),axis=1); e=np.linalg.norm(tgt('mouth/mouth-lowerlip-middle-up'),axis=1); d[13380:]=0; e[13380:]=0
        w=d+e; i=w>w.max()*.45; Q=tob(V[i]); s.lip=(Q*w[i][:,None]).sum(0)/w[i].sum(); s.lip=s.lip+s.f*(((Q-s.lip)@s.f).max()); s.lipz=(s.lip-mid)@s.z
        s.R=np.stack([s.x,-s.f,s.z],1)   # ejes locales: x lado, y atrás, z arriba
    def loc(s,p): return (np.asarray(p)-s.mid)@s.R
    def wld(s,q): return s.mid+np.asarray(q)@s.R.T
def eyes(V,H,iris='#4a5a55'):
    for e,r in zip(H.eye,H.er):
        with rec() as g:
            ball(r,(0,0,0),mat('sclera','#cfc4b4',.12,coat=1,sss=.1),n=24); 
            cap=lambda A,q,m: lathe([(r*q*math.sin(A*i/8),r*q*math.cos(A*i/8)) for i in range(9)],(0,0,0),m,(math.pi/2,0,0)); cap(.50,1.004,mat('limbo','#0c0f0e',.2,coat=1)); cap(.45,1.007,mat('iris'+iris,iris,.2,coat=1)); cap(.20,1.010,mat('pupil','#020202',.05,coat=1))
        d=Vector(H.f); q=(-d).to_track_quat('Y','Z'); group(g.objs,tuple(e),q.to_euler())
def human(male=True,age=.5,weight=0,muscle=0,mods={},tone='#c99a78',iris='#4a5a55',turn=0,nod=0,arms=.86,elbow=0,fore=0,seed=1,full=False,muscl=0):
    np.random.seed(seed); random.seed(seed); V=pose(shape(male,age,weight,muscle,mods),arms,fore,turn,nod,elbow); H=Head(V)
    PZ=tob(V); mesh(V,[f for f in BF['body'] if PZ[f][:,2].mean()>H.neck[2]-.035 and (abs(PZ[f][:,0].mean()-H.neck[0])<.088 or PZ[f][:,2].mean()>H.neck[2]+.06)],skinmat(f'skin{tone}{age}',tone,age),'piel',2); eyes(V,H,iris)
    lash=mat('lash','#15100c',.7)
    for q in'lr':
        for k in(1,2): mesh(V,BF[f'helper-{q}-eyelashes-{k}'],mat('lasha','#15100c',.8,alpha=.55),sub=0)
    d=sum(np.linalg.norm(tgt('mouth/mouth-'+t),axis=1) for t in('upperlip-height-incr','lowerlip-height-incr','upperlip-volume-incr','lowerlip-volume-incr')); d=d/d[:13380].max(); lf=[f for f in BF['body'] if d[f].mean()>(.30 if male else .24)]
    c=np.array(lin(tone)); lm=skinmat('labio'+tone+str(male),tone,age); q=(lambda x:tuple(np.clip(x,0,1))); lr=[n for n in lm.node_tree.nodes if n.type=='VALTORGB'][0]; k=(.80,.52,.50) if male else (.78,.38,.36)
    for e in lr.color_ramp.elements: e.color=(*q(c*np.array(k)),1)
    [n for n in lm.node_tree.nodes if n.type=='BSDF_PRINCIPLED'][0].inputs['Roughness'].default_value=.32
    if lf: mesh(V,lf,lm,'labios',2,offset=.0003)
    return V,H
def brows(V,H,m,thick=1.,angle=0,n=420):
    def keep(p):
        x,y,z=H.loc(p); ax=abs(x); t=(ax-.012)/.046
        if y>.03 or not 0<t<1: return 0
        arch=.0185+.006*math.sin(min(1,t*1.25)*math.pi*.75)+angle*(t-.4)*.012; return 1 if abs(z-arch)<.0023*thick*(1-.45*t) else 0
    P,N=sample(V,BF['body'],n,keep)
    def fn(a,b,r,k):
        s=np.sign(H.loc(a)[0]); d=H.x*s*.9+H.z*(.35-.4*r[0]); L=.007+.004*r[1]; return [a+b*(.0002+.0012*math.sin(i/(k-1)*3))+d*L*i/(k-1) for i in range(k)]
    strands(P,N,fn,m,.00038,4)
from mathutils.bvhtree import BVHTree
def skin_tree(V):
    P=tob(V); return BVHTree.FromPolygons([tuple(p) for p in P],BF['body'])
def hair(V,H,m,style='corto',n=12000,part=.35,recede=0,L=.05,grey=None):
    """Cabello peinado siguiendo el cráneo. style: corto, peinado (raya), mono (recogido), rizado."""
    def keep(p):
        x,y,z=H.loc(p); ax=abs(x)
        line=.060+recede*(.030-.03*ax/.07)-.0*ax        # línea frontal
        side=.030 if y<.055 else -.012 if y<.085 else -.055
        if y<.03: return z>line-ax*.12
        if y<.10 and z<.028 and ax>.055: # patilla y oreja
            return (y<.062 and z>-.02) or z>.034
        return z>side
    T=skin_tree(V); PP=tob(V); cap=[f for f in BF['body'] if keep(PP[f].mean(0)) and all(keep(q-H.z*.018+H.f*.010) for q in PP[f])]
    if cap: mesh(V,cap,m,'cuero',1,offset=.0025)
    P,N=sample(V,BF['body'],n,keep); c=H.c
    ear=H.mid+H.z*-.01+(-H.f)*.09; bun=H.wld((0,.150,.118)) if style=='mono' else None
    def shell(p,h):
        q=(p-c)@H.R; R=np.array((H.half+.004,(H.front-H.back)/2+.004,.125)); l=np.linalg.norm(q/R); return p if l>1+h else p+(q/l*(1+h)-q)@H.R.T
    def fn(a,b,r,k):
        x,y,z=H.loc(a); pts=[a]; p=a.copy(); st=(L if style!='mono' else .02)*(.75+.5*r[0])/(k-1); lift=.6
        for i in range(1,k):
            t=i/(k-1)
            if style=='mono': d=bun-p; D=np.linalg.norm(d); st=max(.004,np.linalg.norm(bun-a)/(k-1)); d=d/(D+1e-9); d=d+b*(.55*(1-t)**2)+H.z*.25*(1-t)
            else:
                sd=1 if x>part*.07 else -1; d=H.x*sd*(.9 if abs(z)>.05 else .3)+(-H.f)*(.9 if y>.0 else .55)-H.z*(.15+1.1*t*(abs(x)>.03 or y>.07))
                if style=='rizado': d=d+np.random.randn(3)*.9
            d=d-b*(d@b)*.85 if i<k-1 else d; d=d/(np.linalg.norm(d)+1e-9); p=p+d*st+b*.0012*lift*(1-t)
            hh=.003+(.016 if style=='mono' else .012 if style=='rizado' else .006)*math.sin(t*math.pi)**.7*((.92+.16*r[1]) if style=='mono' else (.6+.6*r[1]))*(1 if a[2]>H.mid[2]+.03 else .4); q,nn,_,_=T.find_nearest(Vector(p)); q=np.array(q); nn=np.array(nn); dd=(p-q)@nn
            if dd<hh: p=q+nn*hh
            elif dd>hh+.006 and style!='rizado': p=p-nn*(dd-hh)*.6
            pts.append(p)
        return pts
    strands(P,N,fn,m,.0007,7)
    if style=='mono':
        # mechones sueltos en sienes y nuca
        Pw,Nw=sample(V,BF['body'],90,lambda p:(lambda q:1 if .052<abs(q[0])<.075 and .03<q[1]<.075 and .0<q[2]<.05 else 0)(H.loc(p)))
        strands(Pw,Nw,lambda a,b,r,k:[a+b*(.004+.004*math.sin(i*1.3+r[0]*6))+H.f*(.008*math.sin(i*.9+r[1]*5))*(i/k)-H.z*(.05+.05*r[2])*i/(k-1) for i in range(k)],m,.0004,9)
        for k in range(26):
            a=k*2.4; R=.040; pts=[]
            for i in range(14): t=i/13*5; rr_=R*(.5+.5*math.sin(k*.7)**2); pts.append(tuple(bun+H.x*rr_*math.cos(t+a)+H.z*(rr_*math.sin(t+a))+(-H.f)*(.022*math.sin(t*.9+k))))
            tube(pts,.006,m,res=2)
        ball(.040,tuple(bun),m,scale=(1,.75,1))
def beard(V,H,m,kind='bigote',n=2600,L=.012,full=1.):
    lz=H.lipz
    def keep(p):
        x,y,z=H.loc(p); ax=abs(x)
        if kind=='bigote': return ax<.030 and .004<z-lz<.0165-ax*.18 and y<.02
        if kind=='patillas': return ax>.045 and .02<y<.075 and lz-.03<z<.0
        if kind=='corta':
            if y>.085: return 0
            if ax<.021 and -.012<z-lz<.004: return 0
            jaw=lz-.012+max(0,ax-.030)*1.5; mo=ax<.032 and .003<z-lz<.0165-ax*.15
            return (z<jaw and z>lz-.062) or mo
    P,N=sample(V,BF['body'],n,keep)
    def fn(a,b,r,k):
        x,y,z=H.loc(a); s=np.sign(x) or 1; l=L*(.7+.6*r[0])
        if kind=='bigote' or (abs(x)<.034 and z>lz+.002):
            l=L*(.8+.5*r[0]); w=abs(x)/.03
            d=H.x*s*(.5+.9*w)-H.z*(.75-.5*w); return [a+b*(.0035*math.sin(min(1,i/(k-1)*1.5)*1.57))+d*l*i/(k-1)+(H.z*full*.010*w*(i/(k-1))**2 if kind=='bigote' else 0) for i in range(k)]
        d=-H.z*.9+H.f*.25+H.x*s*.05; return [a+b*(.0045*math.sin(i/(k-1)*2))+d*l*i/(k-1) for i in range(k)]
    strands(P,N,fn,m,.0005,5)
def waxed(H,m,w=.052,curl=.012,th=.0045):
    """Guías enceradas del bigote."""
    b=H.lip+H.z*.0105+H.f*.0015
    for s in(-1,1):
        for k in range(7):
            j=(k-3)*.0011; pts=[tuple(b+H.x*s*(.001+w*t)+H.z*(-.006*math.sin(t*2.6)+curl*max(0,t-.45)**1.5*3+j*(1-t))-H.f*(.022*t*t)+H.f*(.003*math.cos(k)*(1-t))) for t in [i/8 for i in range(9)]]
            tube(pts,th*.42,m,radii=[.7,1.1,1.2,1.1,.95,.75,.5,.3,.12],res=2)
def torso(p,H): return p[2]<H.neck[2]+.055
def garment(V,H,m,off=.02,neck=.0,name='abrigo',length=None,openv=0,sub=2,flare=0.,vdepth=.30,arms=True,smooth=22,fit=0):
    """Ropa ceñida a partir del propio cuerpo; openv abre un escote en pico."""
    P=tob(V); nz=H.neck[2]; nx,ny=H.neck[0],H.neck[1]; hw=weights([b for b in W if any(b.startswith(k) for k in('wrist','finger','metacarpal'))]+([] if arms else [b for b in W if b.startswith(('upperarm','lowerarm'))])); fs=[]
    for f in BF['body']:
        c=P[f].mean(0); top=nz+neck-.30*max(0,-(c[1]-ny))*.0
        if c[2]>top+.02*(c[1]>ny): continue
        if hw[f].mean()>.5: continue
        if name=='chaleco' and (abs(c[0]-nx)>.125 or c[1]>ny+.02): continue
        if length is not None and c[2]<length: continue
        if openv and c[1]<ny+.01 and c[2]>nz-vdepth:
            if abs(c[0]-nx)<openv*(1-(nz+.03-c[2])/(vdepth+.03)): continue
        fs.append(f)
    ids=np.unique(np.concatenate(fs)); mp={int(q):i for i,q in enumerate(ids)}; Q=P[ids].copy(); ff=[[mp[q] for q in f] for f in fs]; Nn=np.zeros_like(Q)
    ed={}
    for f in ff:
        for i in range(len(f)): e=tuple(sorted((f[i],f[(i+1)%len(f)]))); ed[e]=ed.get(e,0)+1
    E=np.array(list(ed)); bd=np.zeros(len(Q),bool); bd[np.unique(E[np.array(list(ed.values()))==1])]=True; deg=np.bincount(E.ravel(),minlength=len(Q))[:,None]
    EB=E[np.array(list(ed.values()))==1]; db=np.bincount(EB.ravel(),minlength=len(Q))[:,None]; front=np.clip((ny-Q[:,1])/.05,0,1)
    for k in range(smooth):
        if k%3==0:
            S=np.zeros_like(Q); np.add.at(S,EB[:,0],Q[EB[:,1]]); np.add.at(S,EB[:,1],Q[EB[:,0]]); L=S/np.maximum(db,1)-Q; L[~bd]=0; Q=Q+.5*L
        S=np.zeros_like(Q); np.add.at(S,E[:,0],Q[E[:,1]]); np.add.at(S,E[:,1],Q[E[:,0]]); L=S/np.maximum(deg,1)-Q; L[bd]*=0; Q=Q+.6*L
    for f in ff: n=np.cross(Q[f[1]]-Q[f[0]],Q[f[2]]-Q[f[0]]); Nn[f]+=n
    Nn/=np.linalg.norm(Nn,axis=1,keepdims=True)+1e-12; Q=Q+Nn*off
    for T,gap in getattr(H,'capas',[]):
        for i in range(len(Q)):
            r=T.find_nearest(Vector(Q[i]))
            if r[0] is None or r[3]>.08: continue
            nn=np.array(r[1]); nn=nn if nn@Nn[i]>0 else -nn; dd=(Q[i]-np.array(r[0]))@nn
            if dd<gap: Q[i]=Q[i]+nn*(gap-dd)
    H.capas=getattr(H,'capas',[])+[(BVHTree.FromPolygons([tuple(p) for p in Q],ff),.011)]
    H.srf=np.vstack([getattr(H,'srf',np.zeros((0,3))),Q[(Q[:,1]<ny)&(Q[:,2]<nz+.05)&(np.abs(Q[:,0]-nx)<.26)]])
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in Q],[],ff); o=link(me,name,m,smooth=True); q=o.modifiers.new('s','SOLIDIFY'); q.thickness=.006; q.offset=1; q=o.modifiers.new('s','SUBSURF'); q.levels=q.render_levels=sub; return o
def collar(H,m,h=.045,r=.068,open_=.35,flare=.012,z=-.012,thick=.003,fold=0,dy=.0):
    """Cuello de camisa o de abrigo alrededor del cuello."""
    c=np.array((H.neck[0],H.neck[1]+dy,H.neck[2]+z))
    def f(u,v):
        a=-math.pi/2+open_+u*(2*math.pi-2*open_); R=r+flare*v; q=np.array((R*math.cos(a)*.98,R*math.sin(a)*1.1,h*v*(1-.25*abs(math.sin(a)) if fold else 1)+.018*(math.sin(a)>0)*math.sin(a))); return tuple(c+q)
    o=grid(f,60,8,m,thick=thick,sub=1)
    if fold:
        def g(u,v):
            a=-math.pi/2+open_+u*(2*math.pi-2*open_); R=r+flare+.004+fold*v*.75; return tuple(c+np.array((R*math.cos(a),R*math.sin(a)*1.08,h*(1-.25*abs(math.sin(a)))-fold*v*.9+.018*(math.sin(a)>0)*math.sin(a))))
        grid(g,60,8,m,thick=thick,sub=1)
    return o
def surf(V,H):
    '''Superficie frontal de lo ya puesto: la y más adelantada cerca de (x,z).'''
    Q=H.srf
    def y(x,z):
        d=np.sqrt((Q[:,0]-x)**2+(Q[:,2]-z)**2); r=max(.022,np.sort(d)[4]); w=np.clip(1-d/(r*1.6),0,1)**2; i=w>0; ys=Q[i,1]; lo=ys.min(); k=w[i]*np.exp(-(ys-lo)/.008); return (ys*k).sum()/k.sum()
    return y
def lapels(V,H,m,off=0,w=.075,depth=.30,openv=.085,top=.025,notch=True,lift=.008):
    y=surf(V,H); nx,nz=H.neck[0],H.neck[2]
    for s in(-1,1):
        def f(u,v):
            z=nz+top-(depth+top)*v; inner=openv*(1-(nz+.03-z)/(depth+.03))-.008; ww=w*math.sin(min(1,(v+.12)*1.4)*math.pi*.5)*(1-max(0,v-.5)/.5*.95)
            if notch and .20<v<.27: ww*=.70
            x=nx+s*(inner+ww*u); return (x,y(x,z)-lift-.007*math.sin(u*2.8),z)
        grid(f,10,40,m,thick=.005,sub=1)
def shirt(V,H,m,off=.008): return garment(V,H,m,off,-.012,'camisa')
def vest(V,H,m,off=.016,depth=.20,buttons=True):
    o=garment(V,H,m,off,.0,'chaleco',openv=.075,vdepth=depth,arms=False); y=surf(V,H)
    if buttons:
        for i in range(4): z=H.neck[2]-depth-.02-i*.055; ball(.0065,(H.neck[0]+.004,y(H.neck[0],z)-.006,z),mat('boton','#2a1c10',.25,coat=1),scale=(1,.5,1),n=10)
    return o
def cravat(V,H,m,kind='corbata',pin=False):
    y=surf(V,H); x,z=H.neck[0],H.neck[2]
    if kind=='corbata':
        ball(.017,(x,y(x,z-.012)-.010,z-.012),m,scale=(1,.75,.95)); grid(lambda u,v:(x+(u-.5)*(.026+.045*v**.8),y(x,z-.02-.2*v)-.006-.010*math.sin(u*3.14),z-.02-.22*v),10,14,m,thick=.004,sub=1)
    elif kind=='lazo':
        ball(.011,(x,y(x,z-.008)-.010,z-.008),m,scale=(1,.7,1.1))
        for s in(-1,1): grid(lambda u,v:(x+s*(.006+.045*u),y(x,z)-.010-.008*math.sin(u*3),z-.008+(v-.5)*(.014+.034*u)),10,8,m,thick=.004,sub=1)
    elif kind=='panuelo':
        for i in range(7): k=i-3; grid(lambda u,v,k=k:(x+(u-.5)*.05+k*.010*(1-v*.4),y(x,z-.02-.13*v)-.004-.010*math.sin(u*3.14+k)-.002*k*k*.3,z+.012-.15*v),8,14,m,thick=.003,sub=1)
    if pin: ball(.005,(x,y(x,z-.05)-.022,z-.05),mat('perla','#efe6d2',.1,coat=1))
def scarf(H,m,r=.082,turns=2):
    c=H.neck
    for k in range(turns): 
        def f(u,v,k=k):
            a=2*math.pi*u; b=2*math.pi*v; q=.026+.003*math.sin(a*23)+.004*math.sin(a*5+k); R=r+.012*k+q*math.cos(b)*.8
            return (c[0]+R*math.cos(a),c[1]-.004+R*1.1*math.sin(a),c[2]+.004+.034*k+.014*math.sin(a+k)+.018*math.sin(a)+q*math.sin(b)*1.05)
        grid(f,150,16,m,sub=1,cu=True)
    for s in(1,): grid(lambda u,v:(c[0]+s*.045+(u-.5)*.075+.01*math.sin(v*4+s),c[1]-r-.055-.035*math.sin(v*1.6)-.006*math.sin(u*19),c[2]-.01-.17*v),30,16,m,thick=.014,sub=1)
def hat(H,kind,m,band,tilt=(0,0,0),dz=0,scale=1):
    R=H.half+.006
    with rec() as g:
        ry=((H.front-H.back)/2+.008)/R*.97
        if kind=='bombin':
            lathe([(R*math.cos(a)**.62*(1+.03*math.sin(2*a)),.012+.098*math.sin(a)**.80) for a in [i*math.pi/2/20 for i in range(20)]]+[(0,.11)],(0,0,0),m,scale=(1,ry,1)); prof=lambda a:(.044,.016)
        elif kind=='chistera': lathe([(R,.0),(R*.98,.05),(R*1.0,.12),(R*1.07,.165),(R*1.05,.170),(0,.168)],(0,0,0),m,scale=(1,ry,1)); prof=lambda a:(.046,.018)
        elif kind=='hongo_blando':
            lathe([(R,0),(R*1.0,.05),(R*.93,.095),(R*.72,.115),(R*.35,.105),(0,.098)],(0,0,0),m,scale=(1,ry,1)); prof=lambda a:(.062,.006)
        elif kind=='gorra':
            lathe([(R,0),(R*1.02,.035),(R*1.22,.06),(R*1.18,.078),(R*.7,.09),(0,.092)],(0,0,0),m,scale=(1,ry,1)); grid(lambda u,v:((R+.052*v*math.sin(u*math.pi))*math.cos(math.pi+u*math.pi),(R+.052*v*math.sin(u*math.pi))*ry*math.sin(math.pi+u*math.pi),-.0-.020*v*math.sin(u*math.pi)),30,6,mat('visera','#0b0a0a',.2,coat=1),thick=.003,sub=1); prof=None
        if prof:
            b,cu=prof(0)
            def f(u,v): a=2*math.pi*u; r=R+b*v; return (r*math.cos(a),(R*ry+b*v)*math.sin(a),.012-.006*v+cu*v**2.2*(1.0*abs(math.cos(a))-.35*abs(math.sin(a))))
            grid(f,72,8,m,thick=.004,sub=1,cu=True)
        if kind!='x': lathe([(R*1.012,.010),(R*1.012,.034),(R*1.0,.035)],(0,0,0),band,scale=(1,ry,1))
    p=H.c+H.z*(.052+dz); q=Matrix(np.array(H.R).tolist()).to_euler(); e=group(g.objs,tuple(p),q,scale); e.rotation_euler=(Matrix(np.array(H.R).tolist())@Euler(tilt).to_matrix()).to_euler(); return e
def specs(H,kind='gafas'):
    m=mat('brass','#b98a3c',.28,1)
    for s,e in zip((1,-1),H.eye):
        c=e+H.f*.024-H.z*.003; tube([tuple(c+H.x*.0195*math.cos(a)+H.z*.0175*math.sin(a)) for a in [i*2*math.pi/24 for i in range(24)]],.0009,m,cyclic=True)
        if kind=='gafas': tube([tuple(c+H.x*s*.0195),tuple(c+H.x*s*.034-H.f*.02),tuple(H.wld((s*.075,.075,.004)))],.0008,m,smooth=False)
    a,b=[e+H.f*.024-H.z*.001 for e in H.eye]; tube([tuple(a-H.x*.0195),tuple((a+b)/2+H.f*.006+H.z*.006),tuple(b+H.x*.0195)],.001,m)
    if kind=='quevedos': tube([tuple(H.eye[0]+H.f*.024+H.x*.0195),tuple(H.wld((.062,.02,-.06))),tuple(H.wld((.07,.03,-.15))),tuple(H.wld((.05,.02,-.24)))],.0008,mat('black','#0b0a09',.5))
def set_portrait(H,key=34,rim=30,fill=7,keycol='#ffd9ae',rimcol='#8fb0c4',side=1,bg=('#3a4a3f','#1a211a')):
    """Luz Rembrandt sobre fondo pintado."""
    c=Vector(H.mid); m=mat('fondo',bg[0],1,tex='noise',scale=1.1,col2=bg[1],ramp=(.35,.7)); box((6,.05,5),(c.x,c.y+1.5,c.z),m,bevel=0)
    light('AREA',(c.x+side*.75,c.y-.85,c.z+.62),keycol,key,.35,c); light('AREA',(c.x-side*.85,c.y+.75,c.z+.45),rimcol,rim,.35,c); light('AREA',(c.x-side*.9,c.y-1.1,c.z-.1),'#9a8f78',fill,.9,c); light('SPOT',(c.x+side*.6,c.y+.6,c.z+.9),'#a88a5c',key*2.6,.2,(c.x-side*.1,c.y+1.5,c.z+.05),70,1); world((.05,.055,.05),.12)
def portrait_cam(H,out,dist=1.5,lens=96,dz=-.035,dx=0,**k):
    c=H.mid; shoot(out,(c[0]+dx,c[1]-dist,c[2]+.0),(c[0]+dx*.5,c[1],c[2]+dz),lens,(600,800),fstop=4,focus=tuple(H.eye[0]),mist=(1,6),**k)
