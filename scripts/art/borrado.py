"""Tinta corrida de un nombre sobre la palma: borrado.py <tras_borrado.webp>"""
import sys,random
from PIL import Image,ImageDraw,ImageFilter
f=sys.argv[1]; im=Image.open(f).convert('RGB'); w,h=im.size; r=random.Random(5)
L=Image.new('L',(420,150),0); d=ImageDraw.Draw(L)
for fila,(y,n,a) in enumerate(((45,9,215),(98,6,150))):
    x=30
    for k in range(n):
        pts=[(x+i*4,y+r.uniform(-15,15)*(1 if i%2 else -.7)) for i in range(8)]; d.line(pts,fill=int(a*(1-.55*k/n)),width=4,joint='curve'); x+=36
B=Image.blend(L.filter(ImageFilter.GaussianBlur(1.6)),L.filter(ImageFilter.BoxBlur(9)),.45).rotate(float(sys.argv[4]),expand=True,resample=Image.BICUBIC); k=float(sys.argv[5]); B=B.resize((int(B.width*k),int(B.height*k)),Image.LANCZOS)
M=Image.new('L',(w,h),0); M.paste(B,(int(sys.argv[2])-B.width//2,int(sys.argv[3])-B.height//2)); M=M.point(lambda v:int(v*.8)); im.paste(Image.composite(Image.new('RGB',(w,h),'#2a1a24'),im,M)); im.save(f,'WEBP',quality=84); print(w,h)
