"""Texturas 2D pintadas: calle tras la ventana y fotografía de 1854."""
import numpy as np,cv2
from post import fbm,blur
def outside():
    h,w=1100,720; y=np.linspace(0,1,h)[:,None]; r=np.random.default_rng(2); f=fbm(h,w,4,3)
    img=np.dstack([(.10+.10*y+.10*f)*c for c in(.85,1.0,1.05)]).astype(np.float32)
    # casas de enfrente
    for x0,x1,t in((0,300,430),(300,520,360),(520,720,470)):
        img[t:,x0:x1]*=.42; 
        for i in range(3):
            for j in range(4):
                X=int(x0+30+i*(x1-x0-40)/3);Y=t+50+j*135
                if r.random()<.3: cv2.rectangle(img,(X,Y),(X+38,Y+70),(.85,.52,.20),-1); cv2.line(img,(X+19,Y),(X+19,Y+70),(.05,.05,.05),3); cv2.line(img,(X,Y+35),(X+38,Y+35),(.05,.05,.05),3)
                else: cv2.rectangle(img,(X,Y),(X+38,Y+70),(.03,.035,.04),-1)
        for c in range(3): X=int(x0+40+c*70); img[t-60:t,X:X+26]*=.4
    img=blur(img,3); g=np.zeros((h,w),np.float32)
    for X,Y,a in((210,700,1.),(560,620,.55)):
        cv2.line(img,(X,Y),(X,h),(.02,.02,.02),9); cv2.circle(g,(X,Y-14),int(17*a+4),a*3,-1)
    g=blur(g,5)*1.0+blur(g,30)*3+blur(g,95)*9; img+=g[...,None]*np.array((1,.72,.36),np.float32); img=img*(1-.35*f[...,None])+.10*f[...,None]*np.array((.9,1,1.05))
    img=blur(img.astype(np.float32),4)
    # gotas y regueros en el cristal
    dx=np.zeros((h,w),np.float32);dy=np.zeros((h,w),np.float32); sp=np.zeros((h,w),np.float32); yy,xx=np.mgrid[0:h,0:w].astype(np.float32)
    for i in range(420):
        X,Y,R=r.integers(8,w-8),r.integers(8,h-8),r.uniform(1.5,6); m=np.zeros((h,w),np.float32); 
        y0,y1,x0,x1=max(0,int(Y-R*2)),min(h,int(Y+R*2)),max(0,int(X-R*2)),min(w,int(X+R*2)); sy,sx=yy[y0:y1,x0:x1]-Y,xx[y0:y1,x0:x1]-X
        k=np.clip(1-(sx**2+(sy*.8)**2)/R**2,0,1); dx[y0:y1,x0:x1]+=-sx*6*k; dy[y0:y1,x0:x1]+=-sy*9*k; sp[y0:y1,x0:x1]+=k*(sy<-R*.2)*.25
    for i in range(38):
        X=r.uniform(10,w-10);Y0=r.uniform(-100,h*.7);L=r.uniform(120,600)
        for t in range(int(L)):
            Y=int(Y0+t);x=int(X+5*np.sin(t*.02+i)+3*np.sin(t*.07))
            if 0<=Y<h and 3<x<w-3: dx[Y,x-2:x+3]+=np.array((14,8,0,-8,-14)); sp[Y,x-1]+=.10; sp[Y,x+1]-=.05
    img=cv2.remap(img,xx+blur(dx,.8),yy+blur(dy,.8),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)+blur(sp,.8)[...,None]*(.25+img)
    cv2.imwrite('out/outside.png',(np.clip(img,0,1)[...,::-1]*255).astype(np.uint8))
def photo(path='out/photo.png',gap=None,size=(1040,800)):
    """Grupo de dieciocho huéspedes ante una casa de campo (sin rostros reconocibles)."""
    w,h=size; r=np.random.default_rng(17); im=np.full((h,w),.74,np.float32); im+=(fbm(h,w,3,4)-.5)*.18
    S=2; big=cv2.resize(im,(w*S,h*S)); q=lambda *p:[int(v*S) for v in p]
    def R(x0,y0,x1,y1,c): cv2.rectangle(big,tuple(q(x0,y0)),tuple(q(x1,y1)),c,-1)
    R(150,150,890,560,.50); cv2.fillPoly(big,[np.array([q(120,155),q(260,60),q(780,60),q(920,155)])],.34); cv2.fillPoly(big,[np.array([q(420,150),q(520,40),q(620,150)])],.44)
    for x in(230,350,690,800): R(x,20,x+34,90,.36)
    for i in range(9):
        X=185+i*78
        for Y,H in((185,85),(330,130)):
            if i==4 and Y>300: continue
            R(X-5,Y-5,X+43,Y+H+5,.62); R(X,Y,X+38,Y+H,.13+.05*r.random()); R(X+18,Y,X+20,Y+H,.55); R(X,Y+H//2,X+38,Y+H//2+2,.55)
    R(485,320,555,470,.09); R(470,305,570,320,.66); R(470,320,482,470,.62); R(558,320,570,470,.62)
    for t in range(26): # hiedra
        X,Y=r.integers(150,330),r.integers(170,520); cv2.circle(big,tuple(q(X,Y)),int(r.integers(10,26)*S),float(.22+.08*r.random()),-1)
    R(0,555,w,h,.58)
    def person(x,base,H,female,seat=False,blur_=False):
        d=.10+.13*r.random(); u=H/7.2; hd=(x,base-H+u*.55); lay=big
        if female:
            pts=[(x-u*.62,base-H+u*1.5),(x+u*.62,base-H+u*1.5),(x+u*.5,base-H+u*3.0),(x+u*2.0,base),(x-u*2.0,base),(x-u*.5,base-H+u*3.0)]
            light_=r.random()<.35; d=.62 if light_ else d
            cv2.fillPoly(lay,[np.array([q(*p) for p in pts],np.int32)],d); 
            for k in range(7): X=x-u*1.7+k*u*.56; cv2.line(lay,tuple(q(x+(X-x)*.3,base-H+u*3.1)),tuple(q(X,base)),max(0,d-.07),2*S)
        else:
            pts=[(x-u*.85,base-H+u*1.5),(x-u*.3,base-H+u*1.2),(x+u*.3,base-H+u*1.2),(x+u*.85,base-H+u*1.5),(x+u*.8,base-H+u*4.4),(x+u*.5,base-H+u*4.5),(x+u*.42,base),(x-u*.42,base),(x-u*.5,base-H+u*4.5),(x-u*.8,base-H+u*4.4)]
            cv2.fillPoly(lay,[np.array([q(*p) for p in pts],np.int32)],d); cv2.fillPoly(lay,[np.array([q(x-u*.22,base-H+u*1.25),q(x+u*.22,base-H+u*1.25),q(x,base-H+u*2.3)])],.78); cv2.line(lay,tuple(q(x,base-H+u*1.3)),tuple(q(x,base-H+u*2.0)),.12,int(u*.12*S)+1)
        for s in(-1,1): cv2.line(lay,tuple(q(x+s*u*.75,base-H+u*1.75)),tuple(q(x+s*u*.72,base-H+u*3.2)),d*.85,int(u*.42*S)); cv2.line(lay,tuple(q(x+s*u*.72,base-H+u*3.2)),tuple(q(x+s*u*.2,base-H+u*3.6)),d*.85,int(u*.36*S)); cv2.circle(lay,tuple(q(x+s*u*.18,base-H+u*3.6)),int(u*.2*S),.66,-1)
        cv2.rectangle(lay,tuple(q(x-u*.16,base-H+u*.9)),tuple(q(x+u*.16,base-H+u*1.35)),.58,-1)
        cv2.ellipse(lay,tuple(q(*hd)),(int(u*.40*S),int(u*.53*S)),0,0,360,.70,-1)
        cv2.ellipse(lay,tuple(q(hd[0],hd[1]-u*.2)),(int(u*.46*S),int(u*.42*S)),0,180,360,.13+.2*r.random(),-1)
        if female: 
            for s in(-1,1): cv2.ellipse(lay,tuple(q(hd[0]+s*u*.36,hd[1]+u*.05)),(int(u*.15*S),int(u*.36*S)),0,0,360,.14,-1)
        else:
            k=r.random()
            if k<.45: cv2.rectangle(lay,tuple(q(x-u*.36,hd[1]-u*1.35)),tuple(q(x+u*.36,hd[1]-u*.36)),.08,-1); cv2.ellipse(lay,tuple(q(x,hd[1]-u*.36)),(int(u*.62*S),int(u*.12*S)),0,0,360,.08,-1)
            if k>.3: cv2.ellipse(lay,tuple(q(x,hd[1]+u*.34)),(int(u*.3*S),int(u*.26*S)),0,0,180,.2,-1)
        for s in(-1,1): cv2.ellipse(lay,tuple(q(hd[0]+s*u*.16,hd[1]-u*.02)),(int(u*.10*S),int(u*.06*S)),0,0,360,.3,-1)
        cv2.line(lay,tuple(q(hd[0]-u*.1,hd[1]+u*.27)),tuple(q(hd[0]+u*.1,hd[1]+u*.27)),.4,S*2)
        if blur_:
            Y0,Y1,X0,X1=q(0,hd[1]-u*.9,0,0)[1],q(0,hd[1]+u*.7)[1],q(x-u*.8)[0],q(x+u*.8)[0]; p=lay[Y0:Y1,X0:X1]; lay[Y0:Y1,X0:X1]=cv2.GaussianBlur(p,(0,0),u*.28*S)
    fem={1,3,6,8,10,13,15}; k=0
    for n,base,H,x0,x1 in((6,600,215,270,770),(7,655,225,190,850),(5,745,250,270,770)):
        for i in range(n):
            if k!=gap: person(x0+(x1-x0)*i/(n-1)+r.uniform(-9,9),base+r.uniform(-5,5),H*r.uniform(.94,1.04)*(.93 if k in fem else 1),k in fem,blur_=k in(4,11,17))
            k+=1
    im=cv2.resize(big,(w,h),interpolation=cv2.INTER_AREA); im=blur(im,1.6); g=fbm(h,w,8,5); im=im*(.86+.28*g)+(r.normal(0,.022,(h,w)))
    yy,xx=np.mgrid[0:h,0:w]; d=np.sqrt(((xx/w-.5)*2)**2+((yy/h-.5)*2)**2); im=im*(1-.35*np.clip(d-.6,0,1))+.14*np.clip(d-.95,0,1); st=fbm(h,w,31,3); im+=.18*np.clip(st-.6,0,1)
    out=np.clip(im,0,1)[...,None]**1.15*np.array((1.0,.86,.63))+np.array((.09,.05,.02)); cv2.imwrite(path,(np.clip(out,0,1)[...,::-1]*255).astype(np.uint8))
if __name__=='__main__': outside(); photo(); photo('out/photo_v.png',size=(1040,800))
