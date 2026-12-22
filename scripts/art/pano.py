"""Panorámica de 360° del despacho y posición de cada elemento sobre ella."""
import sys,json
from figuras import *
from office import *
pct=int(sys.argv[1]); S=int(sys.argv[2]); reset(); P=HERE+'/out/foto54t.png'; office(P,door_open=-1.9,lampw=120)
frm=(0,-1.5,1.6); C=50.; LAT=(-45.,33.)
# rellano al otro lado de la puerta
wp=mat('pared','#3a3a2a',.85,tex='damask',scale=3.0,col2='#4a4833',ramp=(.35,.55),dirt=.6); box((4,.1,3),(0,-4.6,1.5),wp,bevel=0); box((4,2.2,.05),(0,-3.6,-.03),mat('floor'),bevel=0); box((4,2.2,.05),(0,-3.6,3),mat('plaster'),bevel=0)
box((.7,.4,.8),(.15,-4.3,.4),mat('mahog'),bevel=.01); quinque((.15,-4.25,.8),26,1.1)
gas((2.93,-.75,2.1),-math.pi/2,22); light('AREA',(.9,-.6,2.0),'#ffbd74',12,.4,(2.6,.1,.7)); light('POINT',(-.7,-3.7,2.2),'#ffa64f',14,.2); light('AREA',(0,-1.0,2.95),'#c9a06a',26,2.0,(0,-1.2,0))
s=bpy.context.scene; c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); s.collection.objects.link(o); o.location=frm; o.rotation_euler=(math.pi/2,0,-math.radians(C)); s.camera=o
c.type='PANO'; c.clip_start=.01; T=c if hasattr(c,'panorama_type') else c.cycles; T.panorama_type='EQUIRECTANGULAR'; T.latitude_min=math.radians(LAT[0]); T.latitude_max=math.radians(LAT[1])
W=3900; H=int(W*(LAT[1]-LAT[0])/360)
r=s.render; r.resolution_x,r.resolution_y=W,H; r.resolution_percentage=pct; cy=s.cycles; cy.device='CPU'; cy.samples=S; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.03; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.max_bounces=7; cy.diffuse_bounces=3; cy.sample_clamp_indirect=4; cy.caustics_reflective=cy.caustics_refractive=False
s.view_settings.view_transform='Standard'; s.view_layers[0].use_pass_mist=True; s.world.mist_settings.start=2; s.world.mist_settings.depth=8; r.image_settings.media_type='MULTI_LAYER_IMAGE'; r.image_settings.file_format='OPEN_EXR_MULTILAYER'; r.image_settings.color_depth='16'; r.filepath=HERE+'/out/panorama.exr'
A=dict(nota=(.17,.16,.8),fotografia=(-.2,.24,.8),marco=(-.33,.02,.8),taza=(.62,.12,.84),reloj=(-2.8,.95,2.0),cajon=(0,-.22,.64),escritorio=(-.62,.5,1.12),archivo=(-2.65,-1.1,1.5),chimenea=(2.4,.2,.6),ventana=(0,2.45,1.9),puerta=(-.62,-2.5,1.5),telefono=(2.85,-1.45,1.55),dobbs=(.15,-4.2,1.25))
pos={}
for k,v in A.items():
    d=np.array(v)-np.array(frm); lon=math.degrees(math.atan2(d[0],d[1])); lat=math.degrees(math.atan2(d[2],math.hypot(d[0],d[1]))); x=((lon-C+180)%360)/360; pos[k]=(round(x*100,2),round((LAT[1]-lat)/(LAT[1]-LAT[0])*100,2))
json.dump(pos,open(HERE+'/out/pano.json','w')); print(pos)
bpy.ops.render.render(write_still=True); print('OK')
