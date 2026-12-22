import sys
from people import *
def cloth(n,a,b,s=90,sheen=.25,bump=.35): return mat(n,a,.95,tex='noise',scale=s*5,col2=b,sheen=sheen,bump=bump*.6,bdist=.001)
def hm(n,a,rough=.42): return mat('pelo'+n,a,rough,sheen=.2)
def base(coat,coatb,vestc=None,tie=None,kind='corbata',shirtc='#d9d0bb',co=.026,**k):
    pass
def dress_man(V,H,coat,vestm,tie,kind,overcoat=None,pin=False,lap=True):
    sh=mat('camisa','#d8cfbc',.8,tex='noise',scale=120,col2='#c5baa3',bump=.1); shirt(V,H,sh); collar(H,sh,.050,.066,.28,.004,-.012); vest(V,H,vestm); cravat(V,H,tie,kind,pin)
    garment(V,H,coat,.026,-.012,'chaqueta',openv=.085,vdepth=.27); lapels(V,H,coat,0,.062,.27,.085); collar(H,coat,.03,.078,.95,.004,-.020,.004,fold=.035)
    if overcoat: garment(V,H,overcoat,.042,-.02,'gaban',openv=.12,vdepth=.36); lapels(V,H,overcoat,0,.092,.36,.12); collar(H,overcoat,.045,.092,.95,.008,-.022,.006,fold=.055)
def go(n,**kw):
    out=HERE+f'/out/{n}.exr'; M='male'
    if n=='hargreaves':
        V,H=human(True,.55,.12,0,{'nose/nose-hump-incr':.5,'head/head-rectangular':.4,'eyes/eye-bag-incr':.7,'chin/chin-width-incr':.4,'mouth/mouth-angles-down':.5},'#c49372','#59645c',.42,.03,seed=3)
        h=hm('h','#3a2a1e'); hair(V,H,h,'corto',4200,L=.03); brows(V,H,h,1.25,-.4); beard(V,H,h,'bigote',1500,.013); waxed(H,h,.05,.013)
        dress_man(V,H,cloth('tweed','#3a3128','#241e18',140),cloth('chal','#3b2f22','#2a2018'),mat('corb','#4a141c',.6,sheen=.5),'corbata',cloth('gaban','#2b2a26','#171613',70))
        hat(H,'bombin',cloth('fieltro','#1c1a18','#121110',60),mat('cinta','#0a0a0a',.35),(-.10,.05,0)); set_portrait(H,side=1)
    elif n=='dobbs':
        V,H=human(True,.85,-.35,0,{'nose/nose-width3-incr':.4,'eyes/eye-bag-incr':.8,'cheek/cheek-volume-decr':.6,'nose/nose-scale-vert-incr':.3},'#c08d70','#5c6e78',-.35,.10,seed=5)
        h=hm('d','#9a9288',.6); hair(V,H,h,'corto',3000,recede=.9,L=.03); brows(V,H,h,1.3,.6); beard(V,H,h,'patillas',1300,.018)
        sh=mat('camisa','#b9ad95',.9); shirt(V,H,sh); vest(V,H,cloth('chald','#3a3226','#28221a')); garment(V,H,cloth('chaqd','#33291f','#211a13',60),.028,-.012,'c',openv=.09,vdepth=.27); lapels(V,H,cloth('chaqd',''  or '#33291f','#211a13'),0,.06,.27,.09); scarf(H,mat('lana','#4a3a30',1,tex='noise',scale=75,col2='#2f2621',bump=.8,bdist=.006,sheen=.6)); hat(H,'gorra',cloth('gorrad','#2c2720','#1d1915'),mat('cinta','#15120f',.6),(-.05,0,0)); 
        # pipa apagada
        p=H.lip-H.z*.004+H.x*.012; w=mat('brezo','#3a1a0c',.25,coat=.5); tube([tuple(p-H.f*.01),tuple(p+H.f*.035-H.z*.004),tuple(p+H.f*.06-H.z*.012+H.x*.006)],.0033,mat('black','#0b0a09',.4)); q=p+H.f*.068-H.z*.018+H.x*.008; lathe([(0,-.012),(.012,-.01),(.0155,.002),(.0145,.026),(.011,.026),(.0105,.008),(0,.006)],tuple(q),w)
        set_portrait(H,key=19,rim=26,fill=4,side=-1); c=H.mid; light('POINT',(c[0]-.32,c[1]-.42,c[2]-.42),'#ffa148',9,.04)
    elif n=='wren':
        V,H=human(True,.38,-.45,0,{'head/head-oval':.5,'nose/nose-scale-vert-incr':.4,'cheek/cheek-bones-incr':.6,'mouth/mouth-angles-up':.45,'mouth/mouth-scale-horiz-incr':.3},'#d3b7a0','#8f9a92',-.3,.05,seed=7)
        h=hm('w','#17120f',.25); hair(V,H,h,'peinado',6000,L=.06,part=.3,recede=.35); brows(V,H,h,.8,.1)
        dress_man(V,H,cloth('levita','#17171a','#0e0e10',160,.2,.15),mat('seda','#26302a',.4,sheen=.6),mat('corbw','#0e0e10',.35,sheen=.5),'panuelo',pin=True); set_portrait(H,key=30,rim=30,fill=2.2,keycol='#ffd9a8',side=-1,bg=('#20302a','#0c100d'))
        c=H.mid
    elif n=='crowe':
        V,H=human(True,.6,-.1,0,{'head/head-oval':.4,'forehead/forehead-scale-vert-incr':.6,'mouth/mouth-angles-up':.3},'#cda48a','#6b7f86',.25,.0,seed=9)
        h=hm('c','#8a8178',.5); hair(V,H,h,'peinado',4200,recede=1.0,L=.045); brows(V,H,h,1,.3); beard(V,H,h,'corta',3600,.022); specs(H,'gafas'); dress_man(V,H,cloth('negro','#1b1a1a','#101010',150),cloth('chc','#2e2b28','#1e1c1a'),mat('corbc','#1f3b2d',.6,sheen=.5),'lazo'); set_portrait(H,side=1,key=28)
    elif n=='bell':
        V,H=human(True,1.0,-.3,0,{'nose/nose-hump-incr':.7,'eyes/eye-bag-incr':1.,'cheek/cheek-volume-decr':.8},'#b57f5f','#6f8790',.4,.08,seed=11)
        h=hm('b','#c9c2b6',.6); hair(V,H,h,'corto',3200,L=.03); brows(V,H,h,1.6,.2); beard(V,H,h,'corta',5200,.034); 
        sh=mat('camisa','#a89d86',.9); shirt(V,H,sh); vest(V,H,cloth('chb','#2e3138','#1e2026')); garment(V,H,cloth('ferro','#1d232c','#12161c',70),.028,-.01,'c',openv=.08,vdepth=.2); lapels(V,H,cloth('ferro','#1d232c','#12161c'),0,.055,.2,.08); collar(H,cloth('ferro','#1d232c','#12161c'),.03,.078,.9,.004,-.02,.004,fold=.035); cravat(V,H,mat('pa','#5a1a22',.9),'panuelo'); hat(H,'gorra',cloth('gorrab','#161b23','#0e1116'),mat('cintab','#8a6a2c',.4,.8),(-.05,0,0)); set_portrait(H,key=31,side=-1)
    elif n=='pembroke':
        V,H=human(True,.42,-.05,0,{'head/head-rectangular':.5,'nose/nose-scale-vert-incr':.3,'eyes/eye-bag-incr':.4},'#c79a7c','#4f6470',-.38,.02,seed=13)
        h=hm('p','#3b332d',.45); hair(V,H,h,'peinado',5200,L=.05,recede=.3); brows(V,H,h,1.1,-.1); beard(V,H,h,'corta',4600,.015); dress_man(V,H,cloth('chp','#25262a','#17181b'),cloth('chalp','#33302c','#22201d'),mat('corbp','#22303a',.6,sheen=.5),'corbata',cloth('gabp','#55565a','#3a3b3f',70)); set_portrait(H,side=-1)
    elif n=='reed':
        V,H=human(True,.1,-.1,0,{'nose/nose-point-up':.4,'mouth/mouth-angles-up':.9,'chin/chin-cleft-incr':.5,'head/head-triangular':.3},'#d3a284','#4b6b52',.45,-.04,seed=15)
        h=hm('r','#6b3d1d',.4); hair(V,H,h,'rizado',5200,L=.05); brows(V,H,h,1.05,.3); dress_man(V,H,cloth('chr','#5a4a32','#40341f',80),cloth('chalr','#3d2f22','#2b2118'),mat('corbr','#1f4a3a',.6,sheen=.5),'lazo'); hat(H,'bombin',cloth('fr','#3a2c1f','#2a1f15',60),mat('cr','#1a120b',.4),(-.12,.20,0),.008); set_portrait(H,side=1,key=37)
    elif n=='vale':
        V,H=human(True,.75,.45,0,{'nose/nose-width3-incr':.5,'head/head-round':.4,'cheek/cheek-volume-incr':.4},'#cc9f86','#5e6a72',.3,.06,seed=17)
        h=hm('v','#b9b2a6',.6); hair(V,H,h,'peinado',3600,recede=1.3,L=.05); brows(V,H,h,2.2,.2); beard(V,H,h,'patillas',2400,.022); beard(V,H,h,'bigote',3200,.013,full=.2); specs(H,'quevedos'); dress_man(V,H,cloth('lv','#2f2a23','#1f1b16',110),mat('bv','#6b4f2a',.6,tex='noise',scale=60,col2='#3e2b14',sheen=.5),mat('cv','#141416',.5),'lazo'); set_portrait(H,side=1)
    elif n=='ashcombe':
        V,H=human(True,.4,-.15,0,{'cheek/cheek-bones-incr':.7,'chin/chin-prominent-incr':.4,'nose/nose-hump-incr':.3,'eyes/eye-height2-decr':.4,'head/head-diamond':.3},'#d2a98d','#6f8f9c',-.42,-.05,seed=19)
        h=hm('a','#8a6236',.35); hair(V,H,h,'peinado',6200,L=.06,part=-.3); brows(V,H,h,.95,-.2); beard(V,H,h,'bigote',1100,.010); dress_man(V,H,cloth('fa','#15161b','#0d0d10',160,.2,.12),mat('va','#cfc6b1',.5,sheen=.4),mat('ca','#5a1a22',.35,sheen=.7),'panuelo',pin=True); set_portrait(H,side=-1,key=35)
    else: women(n)
    portrait_cam(HEAD[0] if n in WOM else H,out,**kw)
HEAD=[None]; WOM=('shaw','holloway','finch','lady_margaret')
def dress_woman(V,H,m,lace=None,high=True,puff=.0,trim=None):
    garment(V,H,m,.014,.038 if high else .005,'vestido',smooth=30,openv=0 if high else .05,vdepth=.12); y=surf(V,H); x,z=H.neck[0],H.neck[2]
    collar(H,m,.055,.058,.02,.003,-.010); 
    if lace: 
        def f(u,v): a=2*math.pi*u; R=.061+.014*v+.004*math.sin(a*26)*v; return (x+R*math.cos(a),H.neck[1]+R*1.08*math.sin(a),z+.044+.012*v+.018*max(0,math.sin(a))+.002*math.sin(a*26))
        grid(f,220,6,lace,thick=.001,cu=True)
    for i in range(7): zz=z-.03-i*.034; ball(.0055,(x,y(x,zz)-.004,zz),trim or mat('boton','#1a120b',.25,coat=1),scale=(1,.6,1),n=10)
    if puff:
        for s,q in((1,'l'),(-1,'r')): p=tob(joint(V,q+'-shoulder')); ball(puff,(p[0]+s*.012,p[1],p[2]-.005),m,scale=(.85,.95,1.05),n=30)
def women(n):
    if n=='shaw':
        V,H=human(False,.18,-.25,0,{'head/head-oval':.6,'mouth/mouth-upperlip-volume-incr':.4,'mouth/mouth-lowerlip-volume-incr':.4,'eyes/eye-scale-incr':.3,'chin/chin-width-incr':.3,'cheek/cheek-bones-incr':.5,'mouth/mouth-angles-down':.2},'#cfa085','#56665a',.38,.0,seed=21)
        h=hm('s','#3b2115',.4); hair(V,H,h,'mono',7000); brows(V,H,h,.85,-.15); sh=mat('camisa','#d8cfbc',.85); dress_woman(V,H,sh); cl=cloth('abs','#242a31','#161a1f',80); garment(V,H,cl,.030,-.012,'abrigo',openv=.075,vdepth=.26); lapels(V,H,cl,0,.08,.26,.075); collar(H,cl,.045,.080,.85,.008,-.018,.005,fold=.05); cravat(V,H,mat('cs','#2a1216',.5,sheen=.4),'lazo'); set_portrait(H,side=1,key=33)
    elif n=='holloway':
        V,H=human(False,.10,-.3,0,{'head/head-oval':.6,'eyes/eye-scale-incr':.5,'mouth/mouth-upperlip-volume-incr':.5,'mouth/mouth-lowerlip-volume-incr':.5,'chin/chin-width-decr':.5},'#dcb8a2','#7d8a72',-.32,.06,seed=23)
        h=hm('ho','#5a2412',.38); hair(V,H,h,'mono',7000); brows(V,H,h,.75,.25); d=cloth('vh','#5a1a24','#3a0f16',60,.8,.2); dress_woman(V,H,d,mat('encaje','#d9ccb0',.9),puff=.074); m=mat('plata','#c9c9c4',.2,1); x,z=H.neck[0],H.neck[2]; y=surf(V,H); tube([(x-.05,y(x-.05,z-.02)-.006,z-.01),(x-.03,y(x-.03,z-.08)-.008,z-.08),(x,y(x,z-.125)-.008,z-.125),(x+.03,y(x+.03,z-.08)-.008,z-.08),(x+.05,y(x+.05,z-.02)-.006,z-.01)],.0013,m); ball(.017,(x,y(x,z-.14)-.012,z-.142),m,scale=(.85,.35,1.1)); set_portrait(H,side=-1,key=28,bg=('#33211f','#120c0c'))
    elif n=='finch':
        V,H=human(False,.8,.35,0,{'cheek/cheek-volume-incr':.5,'mouth/mouth-angles-up':.7,'head/head-round':.4},'#d3a58d','#5d7078',.2,.04,seed=25)
        h=hm('f','#a79f94',.55); hair(V,H,h,'mono',7000); brows(V,H,h,.8,.4); d=cloth('vf','#1c1d20','#111214',120); dress_woman(V,H,d,mat('encaje','#e2d9c4',.9)); set_portrait(H,key=15,rim=18,fill=3,side=1); c=H.mid; light('POINT',(c[0]+.18,c[1]-.40,c[2]-.42),'#ffa148',9,.03)
    elif n=='lady_margaret':
        V,H=human(False,.72,-.35,0,{'cheek/cheek-bones-incr':.8,'nose/nose-hump-incr':.4,'eyes/eye-height2-decr':.4,'head/head-diamond':.3},'#d8b9a5','#8fa3ad',-.35,-.07,seed=27)
        h=hm('lm','#cfcac0',.45); hair(V,H,h,'mono',7500); brows(V,H,h,.8,.7); d=mat('sedan','#0f0f12',.62,sheen=.5,tex='noise',scale=300,col2='#17171c'); dress_woman(V,H,d,mat('encajen','#111114',.8),puff=.07); x,z=H.neck[0],H.neck[2]; pm=mat('perla','#efe6d2',.12,coat=1); y=surf(V,H)
        for r,dz in((.074,.0),(.092,-.028)):
            for i in range(46):
                a=math.pi+ (i+.5)*math.pi/46; px=x+r*math.cos(a)*1.0; pz=z+.004+dz+ -.05*(-math.sin(a))**2*(1+ (dz<0)*.6); ball(.0042,(px,min(H.neck[1]+r*1.1*math.sin(a),y(px,pz))-.008,pz),pm,n=8)
        set_portrait(H,key=30,rim=60,fill=2,keycol='#ffe0bd',side=-1)
    HEAD[0]=H
if __name__=='__main__':
    reset(); go(sys.argv[1],pct=int(sys.argv[2]) if len(sys.argv)>2 else 100,samples=int(sys.argv[3]) if len(sys.argv)>3 else 90)
