"""Periódicos de cada mañana (documentos/doc_prensa_*): portada dibujada y doblada sobre la mesa."""
from acto4 import *
from PIL import Image,ImageDraw,ImageFont
import random
F=lambda n,s: ImageFont.truetype(HERE+f'/fonts/{n}.ttf',s)
DIAS=dict(miercoles=('MIÉRCOLES, 18 DE NOVIEMBRE DE 1891','NIEBLA SOBRE LONDRES',1),jueves=('JUEVES, 19 DE NOVIEMBRE DE 1891','CONTINÚA LA LLUVIA',2),viernes=('VIERNES, 20 DE NOVIEMBRE DE 1891','EL YARD SE MUDA',3))
def portada(k):
    fecha,tit,sd=DIAS[k]; R=random.Random(sd); W,H=1500,2000; i=Image.new('RGB',(W,H),(214,199,164)); d=ImageDraw.Draw(i); ink=(38,32,26)
    c=lambda y,t,f: d.text(((W-d.textlength(t,font=f))/2,y),t,font=f,fill=ink)
    c(60,'The Morning Lantern',F('fell',150)); d.line((60,250,W-60,250),fill=ink,width=5); c(262,fecha,F('garamond',40)); d.line((60,322,W-60,322),fill=ink,width=3); c(345,tit,F('fell',96))
    x0=[70+345*n for n in range(4)]
    d.rectangle((x0[1],490,x0[2]+325,900),outline=ink,width=4)
    for n in range(260):  # grabado a línea
        y=495+n*1.55; x=x0[1]+6
        while x<x0[2]+318:
            l=R.randint(8,60); u=(x-x0[1])/670; sky=math.sin(u*9+sd)*30+690
            if (y>sky and R.random()<.75) or (y<sky and n%5==0 and R.random()<.7): d.line((x,y,min(x+l,x0[2]+319),y),fill=ink,width=1)
            x+=l+R.randint(2,14)
    for n,x in enumerate(x0):
        if n: d.line((x-12,470,x-12,H-60),fill=ink,width=2)
        y=490 if n in(0,3) else 930
        while y<H-90:
            if R.random()<.05: d.line((x+90,y+8,x+230,y+8),fill=ink,width=3); y+=24; [d.rectangle((x+20+q*48,y,x+20+q*48+R.randint(26,42),y+20),fill=ink) for q in range(6)]; y+=40
            u=x
            while u<x+318: l=R.randint(12,52); d.rectangle((u,y,min(u+l,x+320),y+8),fill=(70,60,48)); u+=l+9
            y+=19
    p=HERE+f'/out/prensa_{k}.png'; i.save(p); return p
def hojap(k,z=.004,r=.1,l=(0,0)):
    f=lambda u,v:((u-.5)*.36,(v-.5)*.48,z+.012*math.exp(-((v-.5)/.03)**2)+.004*math.sin(u*7)*math.sin(v*5)+.004)
    o=grid(f,40,60,imgmat('prensa_'+k,portada(k),.9),thick=.0006); me=o.data
    if not me.uv_layers: me.uv_layers.new()
    uv=me.uv_layers.active.data
    for lp in me.loops: v=me.vertices[lp.vertex_index].co; uv[lp.index].uv=(v.x/.36+.5,v.y/.48+.5)
    return P([o],(l[0],l[1],0),r)
def prensa():
    D=ext('ext_prensa',4,(.10,.11,.12),.18); box((4,4,.05),(0,0,-.025),mat('mahog'),bevel=0)
    luz=lambda a:(light('AREA',(-.5,.45,.4),a,9,.12,(0,0,0)),light('AREA',(.5,.4,.45),'#8fb0c4',4,.3,(0,0,0)))
    D.S('doc_prensa_miercoles',(.05,-.44,.52),(0,.03,0),46,8,pre=lambda:(luz('#ffc68a'),hojap('miercoles')),key=0)
    D.S('doc_prensa_jueves',(-.20,-.42,.46),(.0,.05,0),46,6,pre=lambda:(luz('#c9d4dc'),hojap('jueves',r=-.22)),key=0)
    D.S('doc_prensa_viernes',(.20,-.40,.50),(0,.05,0),46,7,pre=lambda:(luz('#ffb878'),hojap('viernes',r=.3),candle((-.24,.17,0),.06,.4)),key=0)
    D.go()
if __name__=='__main__': main(dict(prensa=prensa))
