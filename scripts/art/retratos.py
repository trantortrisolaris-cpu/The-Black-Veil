"""Rostros para los cuadros del club y de la casa (fundadores de 1854 y Margaret joven)."""
from decorado import *
from decorado import _pelo,_vestir
D=Deco('retratos',4,(.10,.10,.10),.3); D.tablero=False; D.p=lambda x,y,z=0:(x,y,z); box((4,.05,4),(0,.9,1.5),mat('fondoo','#2a2418',.9,tex='noise',scale=1.5,col2='#14110c'),bevel=0)
def luz(): light('AREA',(-.9,-1.2,2.1),'#ffd9a8',34,.35,(0,0,1.55)); light('AREA',(1.2,-.3,1.9),'#8fa9b8',9,.4,(0,0,1.5))
F=[dict(age=.5,weight=.2,seed=101,hairc='#4a3422',extra=_pelo('#4a3422','peinado',('patillas','corta'),L=.05,mas=_vestir('#4a3b22','#d8cfb8','lazo')),coat=('#1d2430','#12161e')),dict(age=.75,weight=.5,seed=104,hairc='#8b8478',extra=_pelo('#8b8478','peinado',('patillas','bigote'),rec_=.9,L=.045,mas=_vestir('#5a2a22','#d8cfb8','lazo')),coat=('#24211d','#171511')),dict(age=.35,weight=-.3,seed=109,hairc='#2a1c12',extra=_pelo('#2a1c12','peinado',('patillas',),L=.055,mas=_vestir('#2f3b2f','#d8cfb8','lazo')),coat=('#2b1a1a','#1a1010')),dict(age=.6,weight=0,seed=113,hairc='#6a4a30',extra=_pelo('#6a4a30','peinado',('bigote',),L=.05,mas=_vestir('#3b3a2c','#d8cfb8','lazo')),coat=('#15161b','#0d0d10'))]
for i,f in enumerate(F): D.S(f'soc{i}',(0,-1.75,1.62),(0,0,1.5),62,key=0,pre=lambda f=f:(luz(),figura((0,0,0),(-.25,.2,-.15,.3)[i%4],male=True,hatk=None,fine=True,long_=False,**f)))
def marg():
    luz(); e=figura((0,0,0),.28,male=False,age=.12,weight=-.35,coat=('#2a1c20','#1b1215'),hatk='hongo_blando',hatc='#2a1c20',long_=False,fine=True,seed=27,tone='#dcbca8',hairc='#4a2f1c',extra=_pelo('#4a2f1c','mono'),turn=-.1)
    grid(lambda u,v:(.17*math.cos(math.pi*(1.05+.9*u))*(1+.12*v),.05+.17*math.sin(math.pi*(1.05+.9*u))*(1+.1*v)*(-1 if 0 else 1),1.665-.02*v+.05*math.sin(u*16)*v*.3),50,10,mat('velor','#060607',.9,alpha=.55),thick=0)
D.S('margaret54',(0,-1.75,1.60),(0,0,1.47),62,key=0,pre=marg)
if __name__=='__main__': ARG.update(pct=40,s=12,solo=sys.argv[1:]); D.go()
