"""De EXR a pintura: niebla, halo, pinceladas, color y grano."""
import sys,numpy as np,cv2,OpenEXR
def load(p):
    f=OpenEXR.File(p,separate_channels=True); ch={}
    for part in f.parts:
        for k,c in part.channels.items(): ch[k]=c.pixels.astype(np.float32)
    g=lambda s:[v for k,v in ch.items() if k.endswith(s)][0]
    rgb=np.dstack([g('Combined.R'),g('Combined.G'),g('Combined.B')]); m=[v for k,v in ch.items() if 'Mist' in k][0]
    return np.nan_to_num(rgb),np.clip(m,0,1)
def aces(x):
    x=x*.8; return np.clip((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0,1)
def blur(x,s): return cv2.GaussianBlur(x,(0,0),s)
def fbm(h,w,seed,scale=6):
    r=np.random.default_rng(seed); o=np.zeros((h,w),np.float32); a=1;t=0
    for i in range(6):
        n=r.random((max(2,int(scale*2**i*h/w)),max(2,int(scale*2**i)))).astype(np.float32); o+=a*cv2.resize(n,(w,h),interpolation=cv2.INTER_CUBIC); t+=a; a*=.5
    return o/t
def orient(g,s):
    gx=cv2.Sobel(g,cv2.CV_32F,1,0); gy=cv2.Sobel(g,cv2.CV_32F,0,1)
    a,b,c=blur(gx*gx,s),blur(gx*gy,s),blur(gy*gy,s)
    th=.5*np.arctan2(2*b,a-c)+np.pi/2; co=np.sqrt((a-c)**2+4*b*b)/(a+c+1e-6); return th,co
def lic(img,th,L):
    h,w=img.shape[:2]; yy,xx=np.mgrid[0:h,0:w].astype(np.float32); acc=img.copy(); n=1
    dx,dy=np.cos(th).astype(np.float32),np.sin(th).astype(np.float32)
    for sg in (1,-1):
        x,y=xx.copy(),yy.copy(); px,py=dx*sg,dy*sg
        for i in range(L):
            x+=px;y+=py
            vx=cv2.remap(dx,x,y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);vy=cv2.remap(dy,x,y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
            s=np.sign(vx*px+vy*py);s[s==0]=1;px,py=vx*s,vy*s
            acc+=cv2.remap(img,x,y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);n+=1
    return acc/n
def kuwahara(img,r):
    k=r+1; g=img.mean(2); best=None;bv=None
    for ax,ay in((0,0),(r,0),(0,r),(r,r)):
        m=cv2.boxFilter(img,-1,(k,k),anchor=(ax,ay));mg=cv2.boxFilter(g,-1,(k,k),anchor=(ax,ay));v=cv2.boxFilter(g*g,-1,(k,k),anchor=(ax,ay))-mg*mg
        if best is None: best,bv=m.copy(),v
        else: q=v<bv; best[q]=m[q]; bv=np.where(q,v,bv)
    return best
def paint(c,seed,r=3,stroke=7,strength=.05,detail=.5):
    k=kuwahara(c,r); g=cv2.cvtColor(k,cv2.COLOR_RGB2GRAY); th,co=orient(blur(g,1),5)
    h,w=g.shape; sw=(fbm(h,w,seed+5,4)-.5)*2.2; th=np.where(co>.35,th,th*co/.35+sw*(1-co/.35)).astype(np.float32)
    k=lic(k,th,stroke); n=np.random.default_rng(seed).random((h,w)).astype(np.float32); n=lic(blur(n,1.0),th,stroke*2); n=(n-n.mean())/n.std()
    bump=cv2.Sobel(n,cv2.CV_32F,1,1,ksize=3); bump=bump/(bump.std()+1e-6)
    lum=g[...,None]; out=k*(1-detail)+(k+(c-blur(c,2))*.9)*detail
    e=np.clip(co*blur(np.abs(g-blur(g,4)),6)*40,.18,1)[...,None]; return out*(1+strength*n[...,None]*(.4+.6*e))+ .009*bump[...,None]*(.12+lum)*e
def finish(src,dst,size,exposure=1.,fog=0,fogcol=(.35,.36,.32),glow=.35,vign=.55,seed=1,sat=.85,rain=0,r=3,stroke=7,detail=.5,tint=(1.04,1.0,.93),q=84,contrast=1.08,shadow=(.030,.029,.027),limit=340):
    x,m=load(src); x=x*exposure; h,w=m.shape
    if fog:
        f=(fbm(h,w,seed+9,3)*1.1+.35); x=x*(1-(m*fog*f)[...,None])+np.array(fogcol,np.float32)*(m*fog*f)[...,None]
    hi=np.clip(x-.75,0,6); s=w/1200
    x=x+glow*(blur(hi,9*s)*.5+blur(hi,38*s)*.35+blur(hi,110*s)*.3)
    c=aces(x)**(1/2.2)
    l=c.mean(2,keepdims=True); c=l+(c-l)*sat; c=np.clip((c-.45)*contrast+.45,0,1)*np.array(tint,np.float32)
    c=cv2.resize(c.astype(np.float32),size,interpolation=cv2.INTER_LANCZOS4); w,h=size
    if rain:
        rg=np.random.default_rng(seed+3); la=np.zeros((h,w),np.float32)
        for i in range(int(900*rain)):
            px,py=rg.random()*w,rg.random()*h; L=rg.uniform(14,60); cv2.line(la,(int(px),int(py)),(int(px-L*.16),int(py+L)),float(rg.uniform(.05,.3)),1,cv2.LINE_AA)
        c=c+(blur(la,.7)*(.25+blur(c.mean(2),30)*1.6))[...,None]*np.array((.9,.95,1),np.float32)
    c=paint(np.clip(c,0,1).astype(np.float32),seed,r,stroke,detail=detail)
    yy,xx=np.mgrid[0:h,0:w]; d=np.sqrt(((xx/w-.5)/.5)**2+((yy/h-.5)/.5)**2); v=1-vign*np.clip((d-.45)/1.0,0,1)**1.6
    c=c*v[...,None]; c=np.array(shadow,np.float32)+c*(1-np.array(shadow,np.float32))
    c+=np.random.default_rng(seed+1).normal(0,.010,(h,w,1)).astype(np.float32)
    u=(np.clip(c,0,1)*255).astype(np.uint8)[...,::-1]
    while True:
        ok,b=cv2.imencode('.webp',u,[cv2.IMWRITE_WEBP_QUALITY,q])
        if len(b)<limit*1024 or q<50: break
        q-=5
    open(dst,'wb').write(b); print(dst,len(b)//1024,'KB q',q)
def antigua(src,dst,seed=3,size=(1040,800),movidos=()):
    """Copia a la albúmina: sepia, rostros movidos por la larga exposición."""
    x,m=load(src); c=np.clip(x*.62,0,1)**(1/2.2); g=c@np.array((.15,.45,.40),np.float32); g=cv2.resize(g,size,interpolation=cv2.INTER_AREA); h,w=g.shape
    g=blur(g,1.0); r=np.random.default_rng(seed); g=(g-.45)*1.12+.50
    for (px,py,rad) in movidos:
        X,Y,R=int(px*w),int(py*h),int(rad*w); yy,xx=np.mgrid[0:h,0:w]; a=np.exp(-(((xx-X)/R)**2+((yy-Y)/R)**2)**2).astype(np.float32); k=np.zeros((1,41),np.float32); k[:]=1/41; g=g*(1-a)+cv2.filter2D(blur(g,3),-1,k)*a
    f=fbm(h,w,seed,5); g=g*(.88+.24*f)+r.normal(0,.02,(h,w)); yy,xx=np.mgrid[0:h,0:w]; d=np.sqrt(((xx/w-.5)*2)**2+((yy/h-.5)*2)**2); g=g+.18*np.clip(d-.75,0,1)+.12*np.clip(fbm(h,w,seed+7,3)-.6,0,1)
    o=np.clip(g,0,1)[...,None]**1.1*np.array((1.0,.86,.64))*.92+np.array((.08,.045,.015)); cv2.imwrite(dst,(np.clip(o,0,1)[...,::-1]*255).astype(np.uint8))
