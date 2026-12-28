"""Retratos de los personajes de los actos II–V."""
import sys, cast
from cast import *
def go2(n,**kw):
    out=HERE+f'/out/{n}.exr'; Hf=None
    if n=='marlowe':
        V,H=human(True,.62,.2,0,{'cheek/cheek-volume-incr':.6,'mouth/mouth-angles-up':.9,'head/head-round':.4,'nose/nose-width3-incr':.3},'#d8a58c','#6a7f86',.35,-.02,seed=31)
        h=hm('ma','#a79c8c',.5); hair(V,H,h,'peinado',4200,recede=.8,L=.05); brows(V,H,h,1.3,.5); beard(V,H,h,'patillas',2600,.024); beard(V,H,h,'bigote',1500,.012)
        dress_man(V,H,cloth('lma','#3b3a2c','#26251b',120),mat('vma','#7a5b34',.6,tex='noise',scale=60,col2='#553c1e',sheen=.5),mat('cma','#2b3a4a',.5,sheen=.5),'lazo'); x,z=H.neck[0]+.085,H.neck[2]-.10; y=surf(V,H)(x,z)-.045
        for i in range(34): a=i*2.399; r=.0045*math.sqrt(i); ball(.0055,(x+r*math.cos(a),y-.012+.0006*i,z+r*math.sin(a)),mat('crisan','#e6d9b8',.8,sss=.2),scale=(1,.6,1),n=8)
        set_portrait(H,side=1,key=34)
    elif n=='tibbs':
        V,H=human(True,.78,.95,0,{'cheek/cheek-volume-incr':.9,'head/head-round':.7,'eyes/eye-bag-incr':.6,'nose/nose-width3-incr':.6,'mouth/mouth-angles-up':.5},'#cf9478','#5c6e78',-.3,.06,seed=33)
        h=hm('ti','#d2ccc0',.6); hair(V,H,h,'corto',2600,recede=1.1,L=.03); brows(V,H,h,1.8,.3); beard(V,H,h,'patillas',4200,.034); beard(V,H,h,'bigote',2600,.018,full=.2)
        c=cloth('ftib','#1a2230','#10151f',90); garment(V,H,c,.030,-.0,'guerrera',smooth=26); collar(H,c,.05,.076,.1,.004,-.014,.004); m=mat('brass','#b98a3c',.28,1); y=surf(V,H); x,z=H.neck[0],H.neck[2]
        for i in range(5): zz=z-.05-i*.052; ball(.011,(x,y(x,zz)-.034,zz),m,scale=(1,.5,1))
        rr=random.Random(2)
        for i in range(12): xx,zz=x+rr.uniform(-.05,.07),z-rr.uniform(.1,.22); ball(.0022,(xx,y(xx,zz)-.034,zz),mat('miga','#c9a56a',.9),n=5)
        set_portrait(H,side=-1,key=26)
    elif n=='quill':
        V,H=human(False,.58,-.1,0,{'chin/chin-width-incr':.7,'head/head-rectangular':.5,'eyes/eye-bag-incr':.9,'mouth/mouth-angles-down':.4,'cheek/cheek-bones-incr':.4},'#cfa086','#566a66',.3,.0,seed=35); Hf=H
        h=hm('qu','#5d5148',.5); hair(V,H,h,'mono',6500); brows(V,H,h,1.05,-.1); d=cloth('vq','#4a5a6a','#36434f',100); dress_woman(V,H,d,mat('almid','#e6e1d4',.8)); w=mat('cofia','#e9e4d8',.85,sheen=.3)
        R=H.half+.012; ry=((H.front-H.back)/2+.010)/R
        with rec() as g: grid(lambda u,v:((R+.018*math.sin(v*3.1)+.0025*math.sin(u*150)*(1-v))*math.cos(2*math.pi*u)*math.cos(v*math.pi/2)**.45,(R+.018*math.sin(v*3.1))*ry*math.sin(2*math.pi*u)*math.cos(v*math.pi/2)**.45,.075*math.sin(v*math.pi/2)),160,16,w,cu=True,thick=.002)
        p=H.c+H.z*.045-H.f*.045; e=group(g.objs,tuple(p),(0,0,0)); e.rotation_euler=(Matrix(np.array(H.R).tolist())@Euler((-.55,0,0)).to_matrix()).to_euler(); x,y_=H.neck[0],surf(V,H); [grid(lambda u,v,q=q:(x+q*(.055+.03*v)+(u-.5)*.05,y_(x+q*(.055+.03*v),H.neck[2]-.02-.24*v)-.012,H.neck[2]-.02-.24*v),6,24,w,thick=.003) for q in(-1,1)]; set_portrait(H,side=1,key=26,bg=('#4a5350','#1d2422'))
    elif n=='oake':
        V,H=human(True,.08,-.75,0,{'cheek/cheek-volume-decr':.9,'cheek/cheek-bones-incr':.5,'eyes/eye-bag-incr':.8,'eyes/eye-scale-incr':.4,'head/head-oval':.5},'#d6b39c','#56707a',-.38,.10,seed=37)
        h=hm('oa','#2a1f16',.5); hair(V,H,h,'corto',3600,L=.022); brows(V,H,h,.95,.5); sh=mat('camiso','#b9b3a2',.95,tex='noise',scale=90,col2='#a29b89',bump=.2); shirt(V,H,mat('camisa','#8b8474',.9)); garment(V,H,sh,.016,.03,'blusa',openv=0,smooth=30); collar(H,sh,.030,.062,.12,.005,-.012,.004); set_portrait(H,side=-1,key=26,keycol='#cfdbe0',rimcol='#ffbd84',bg=('#48514d','#1a201e'))
    elif n=='pym':
        V,H=human(True,.95,-.5,0,{'head/head-oval':.5,'nose/nose-scale-vert-incr':.6,'cheek/cheek-volume-decr':.6,'mouth/mouth-scale-horiz-decr':.5,'forehead/forehead-scale-vert-incr':.6},'#d2a78f','#7a8a90',.25,-.05,seed=39)
        h=hm('py','#d8d3c8',.6); hair(V,H,h,'peinado',2400,recede=1.5,L=.04); brows(V,H,h,1.1,.7); specs(H,'gafas'); dress_man(V,H,cloth('lpy','#121317','#0b0c0f',160,.2,.12),mat('vpy','#3f3320',.5,tex='brick',scale=40,col2='#241c10',sheen=.4),mat('cpy','#e2ddd0',.6),'lazo'); set_portrait(H,side=1,key=30)
    elif n=='pike':
        V,H=human(True,.55,.6,.2,{'head/head-square':.6,'chin/chin-width-incr':.7,'mouth/mouth-angles-up':.8,'mouth/mouth-scale-horiz-incr':.6,'nose/nose-width3-incr':.5},'#c98f72','#59594a',-.42,.02,seed=41)
        h=hm('pi','#4a3524',.5); hair(V,H,h,'corto',3200,L=.028); brows(V,H,h,1.3,-.5); beard(V,H,h,'bigote',2200,.012,full=.2); dress_man(V,H,cloth('cpk','#4a3b26','#2f2516',60),cloth('vpk','#6a5420','#4a3a14'),mat('tpk','#6a1f1a',.5,sheen=.5),'corbata',cloth('gpk','#2a241d','#191511',70)); hat(H,'bombin',cloth('fpk','#1d1813','#120f0c',60),mat('cpk2','#0a0806',.35),(-.12,-.12,0),.004)
        p=H.lip+H.x*.014; tube([tuple(p-H.f*.006),tuple(p+H.f*.075+H.x*.02-H.z*.008)],.0072,mat('puro','#4a2c16',.9,tex='noise',scale=90,col2='#2f1a0c',bump=.3),smooth=False); set_portrait(H,side=-1,key=30)
    elif n=='noakes':
        V,H=human(True,.48,-.7,0,{'nose/nose-hump-incr':.5,'nose/nose-scale-vert-incr':.6,'cheek/cheek-volume-decr':.7,'chin/chin-prominent-decr':.5},'#cb9c80','#66705f',.38,.05,seed=43)
        h=hm('no','#3b2d20',.5); hair(V,H,h,'corto',2600,L=.03); brows(V,H,h,1.0,.6); beard(V,H,h,'bigote',700,.010); c=cloth('uno','#1c2a22','#111a15',90); garment(V,H,c,.028,.0,'uniforme',smooth=26); collar(H,c,.045,.074,.15,.004,-.014,.004); m=mat('brass','#b98a3c',.28,1); y=surf(V,H); x,z=H.neck[0],H.neck[2]
        for i in range(5):
            for s in(-1,1): zz=z-.06-i*.05; ball(.009,(x+s*.03,y(x+s*.03,zz)-.032,zz),m,scale=(1,.5,1))
        tube([(x-.05,y(x-.05,z-.05)-.034,z-.05),(x-.03,y(x-.03,z-.13)-.04,z-.14),(x+.05,y(x+.05,z-.12)-.036,z-.11)],.002,mat('silver','#b9bcc0',.22,1)); cyl(.010,.04,(x+.06,y(x+.06,z-.12)-.04,z-.12),mat('silver'),(0,math.pi/2,0)); hat(H,'gorra',cloth('gno','#16221b','#0d1510',60),mat('brass'),(-.02,0,0),-.006,1.12); set_portrait(H,side=1,key=30)
    portrait_cam(Hf or H,out,**kw)
if __name__=='__main__':
    for n in sys.argv[3:]:
        try: reset(); go2(n,pct=int(sys.argv[1]),samples=int(sys.argv[2]))
        except Exception as e: import traceback; traceback.print_exc()
