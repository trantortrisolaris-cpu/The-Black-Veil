"""Plano cenital del despacho (el tablero de juego) y posición de zonas y elementos sobre él."""
import sys,json,office
from figuras import *
from office import *
pct=int(sys.argv[1]); S=int(sys.argv[2]); VISP=len(sys.argv)>3; reset(); P=HERE+('/out/foto54dos.png' if VISP else '/out/foto54t.png')
OF=sys.modules['office']; _room=OF.room; OF.room=lambda ceiling=True,**k:_room(ceiling=False,**k)
OF.HORA=(9,20) if VISP else (3,17); OF.office(P,door_open=0 if VISP else -1.9,lampw=130 if VISP else 110,nt=not VISP)
if VISP: from props import gdoor; gdoor((-2.93,1.86,0),math.pi/2,-.5,num='17'); light('AREA',(-2.6,1.9,1.3),'#ffd9a0',40,.7,(0,1.2,0))
# rellano y escalera
wp=mat('pared','#3a3a2a',.85,tex='damask',scale=3.0,col2='#4a4833',ramp=(.35,.55),dirt=.6); mh=mat('mahog'); fl=mat('floor')
box((3.2,2.3,.05),(-.2,-3.75,-.03),fl,bevel=0); box((1.7,1.0,.012),(-.1,-3.4,.006),mat('burg'),bevel=.003)
box((.1,2.4,3.1),(-1.85,-3.75,1.55),wp,bevel=0); box((3.3,.1,3.1),(-.2,-4.95,1.55),wp,bevel=0); box((.1,2.4,3.1),(3.05,-3.75,1.55),wp,bevel=0)
for i in range(6): box((.27,2.3,.06),(1.55+i*.26,-3.75,-.06-i*.17),mh,bevel=.01); box((.03,2.3,.2),(1.42+i*.26,-3.75,-.15-i*.17),mat('mahogv'),bevel=0)
for i in range(7): lathe([(.02,0),(.03,.1),(.018,.25),(.03,.45),(.02,.7),(.025,.85)],(1.36,-4.8+i*.2,0),mh,n=14)
tube([(1.36,-4.85,.9),(1.36,-3.5,.9)],.035,mh,smooth=False); lathe([(.06,0),(.06,.9),(.075,.95),(.05,1.0),(.07,1.06),(0,1.12)],(1.36,-3.5,0),mh)
box((.9,.36,.8),(-1.3,-4.65,.4),mh,bevel=.01); quinque((-1.3,-4.62,.8),30,1.2)
# muros vistos desde arriba: coronación oscura
cor=mat('corona','#0f0d0b',.9); T=3.13
for (w,d,x,y) in((6.5,.34,0,2.7),(.34,5.7,-3.2,0),(.34,5.7,3.2,0),(2.75,.24,-1.86,-2.6),(2.75,.24,1.86,-2.6),(.26,2.6,-1.95,-3.8),(5.3,.24,.6,-5.06),(.26,2.5,3.18,-3.8)): box((w,d,.06),(x,y,T),cor,bevel=0)
light('AREA',(0,.3,6.5),'#c7a878',330,5.0,(0,0,0)); light('AREA',(.2,-3.8,6.5),'#d8a468',330,2.2,(.2,-3.8,0)); box((60,60,.1),(0,0,-2.2),mat('vacio','#050505',1),bevel=0); light('POINT',(-1.6,-.6,2.4),'#ffb45e',26,.2); light('POINT',(2.0,-1.2,2.4),'#ffb45e',22,.2)
for o in bpy.data.objects:
    if o.type=='LIGHT': o.visible_camera=False
s=bpy.context.scene; c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); s.collection.objects.link(o); s.camera=o
HC=26; CY=-1.12; o.location=(0,CY,HC); o.rotation_euler=(0,0,-math.pi/2+math.pi); RX,RY=1600,1200
c.sensor_width=36; WID=10.3; c.lens=36*(HC-0.0)/WID*1.0
r=s.render; r.resolution_x,r.resolution_y=RX,RY; r.resolution_percentage=pct; cy=s.cycles; cy.device='CPU'; cy.samples=S; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.03; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.max_bounces=7; cy.diffuse_bounces=3; cy.sample_clamp_indirect=4; cy.caustics_reflective=cy.caustics_refractive=False
s.view_settings.view_transform='Standard'; s.view_layers[0].use_pass_mist=True; s.world.mist_settings.start=40; s.world.mist_settings.depth=8; r.image_settings.media_type='MULTI_LAYER_IMAGE'; r.image_settings.file_format='OPEN_EXR_MULTILAYER'; r.image_settings.color_depth='16'; r.filepath=HERE+('/out/tab_despacho_vispera.exr' if VISP else '/out/plano.exr')
from bpy_extras.object_utils import world_to_camera_view as w2c
bpy.context.view_layer.update()
A=dict(nota=(.17,.16,.8),fotografia=(-.2,.24,.8),marco=(-.33,.02,.8),taza=(.62,.12,.84),reloj=(-2.8,.95,1.5),cajon=(0,-.3,.64),escritorio=(-.62,.5,1.12),archivo=(-2.7,-1.1,1.5),chimenea=(2.45,.2,.9),ventana=(0,2.4,1.2),puerta=(.3,-2.55,1.2),telefono=(2.8,-1.45,1.4),dobbs=(-.95,-4.2,1.0))
Z=dict(rellano=(.2,-3.8,0),archivo=(-2.0,-.6,0),escritorio=(0,-1.15,0),ventana=(0,1.55,0),chimenea=(1.95,-.4,0))
pos={k:[round(q.x*100,2),round((1-q.y)*100,2)] for k,q in((k,w2c(s,o,Vector(v))) for k,v in{**{'e_'+k:v for k,v in A.items()},**{'z_'+k:v for k,v in Z.items()}}.items())}
VISP or json.dump(pos,open(HERE+'/out/plano.json','w')); print(pos)
bpy.ops.render.render(write_still=True); print('OK')
