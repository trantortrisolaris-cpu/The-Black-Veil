"""Las tres copias de la fotografía de 1854: una por cada manera de verla."""
import os,sys,numpy as np,cv2
from post import load
DST=sys.argv[1]+'/privadas'; os.makedirs(DST,exist_ok=True)
rng=np.random.default_rng(54)
grain=None; tiles=[]
for n in('foto_a','foto_b','foto_otros'):
    x,_=load(f'out/{n}.exr'); g=np.clip(x@np.array([.3,.55,.15]),0,None); g=cv2.resize(g.astype('f4'),(1200,923)); g=(g*1.0)**(1/1.9)
    h,w=g.shape; g=g+.25*(g-cv2.GaussianBlur(g,(0,0),3)); g=cv2.GaussianBlur(g,(0,0),.8)
    if grain is None:
        grain=cv2.GaussianBlur(rng.normal(0,1,(h,w)).astype('f4'),(0,0),.9)*.035; man=cv2.GaussianBlur(rng.normal(0,1,(h,w)).astype('f4'),(0,0),60); man=man/abs(man).max()*.06
        yy,xx=np.mgrid[0:h,0:w]; r=np.hypot((xx-w/2)/(w*.62),(yy-h/2)/(h*.62)); vig=1-.62*np.clip(r-.35,0,1)**1.5
        sc=np.zeros((h,w),'f4')
        for _ in range(26): a=rng.integers(0,[w,h]); b=a+rng.integers(-60,60,2); cv2.line(sc,tuple(map(int,a)),tuple(map(int,b)),float(rng.uniform(.04,.12)),1,cv2.LINE_AA)
    g=np.clip(((g-.08)*.98+man+grain)*vig+sc,0,1)
    a=np.array([20,30,46.]);m=np.array([82,128,170.]);z=np.array([176,214,234.]) # BGR sepia
    t=g[...,None]; im=np.where(t<.5,a+(m-a)*t*2,m+(z-m)*(t-.5)*2)
    b=26; fr=np.full((h+2*b,w+2*b,3),(150,186,206),'f8'); fr+=rng.normal(0,3,fr.shape[:2])[...,None]; fr[b:-b,b:-b]=im
    cv2.imwrite(f'{DST}/{n}.webp',fr.clip(0,255).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,82]); tiles.append(cv2.resize(fr.clip(0,255).astype('u1'),(620,480)))
cv2.imwrite('out/t1.png',np.hstack(tiles))
