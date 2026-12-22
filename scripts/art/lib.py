"""Utilidades de modelado, materiales y render (Blender como módulo)."""
import bpy, bmesh, math, random, os, sys
from mathutils import Vector, Matrix, Euler
HERE=os.path.dirname(os.path.abspath(__file__))
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    import addon_utils; addon_utils.enable('cycles')
    s=bpy.context.scene; s.render.engine='CYCLES'
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True
    MATS.clear(); return s
MATS={}
def world(col,st):
    b=[n for n in bpy.context.scene.world.node_tree.nodes if n.type=='BACKGROUND']
    b=b[0] if b else None
    if b is None:
        nt=bpy.context.scene.world.node_tree; b=nt.nodes.new('ShaderNodeBackground'); o=nt.nodes.new('ShaderNodeOutputWorld'); nt.links.new(b.outputs[0],o.inputs[0])
    b.inputs[0].default_value=(*col,1); b.inputs[1].default_value=st
def lin(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)
def mat(name,col='#888888',rough=.5,metal=0,**k):
    """k: col2, tex ('wood','noise','damask','brick','fabric','paper','marble'), scale, bump, emit, trans, sheen, coat, sss"""
    if name in MATS: return MATS[name]
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree
    p=[n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'][0]; L=nt.links.new; N=nt.nodes.new
    c1=lin(col); I=p.inputs
    I['Base Color'].default_value=(*c1,1); I['Roughness'].default_value=rough; I['Metallic'].default_value=metal
    if k.get('emit'): I['Emission Color'].default_value=(*lin(k.get('ecol',col)),1); I['Emission Strength'].default_value=k['emit']
    if k.get('trans'): I['Transmission Weight'].default_value=k['trans']; I['IOR'].default_value=k.get('ior',1.45)
    if k.get('coat'): I['Coat Weight'].default_value=k['coat']; I['Coat Roughness'].default_value=.15
    if k.get('sheen'): I['Sheen Weight'].default_value=k['sheen']; I['Sheen Roughness'].default_value=.4
    if k.get('sss'): I['Subsurface Weight'].default_value=k['sss']; I['Subsurface Radius'].default_value=(1,.35,.2); I['Subsurface Scale'].default_value=k.get('sscale',.01)
    if k.get('alpha') is not None: I['Alpha'].default_value=k['alpha']
    t=k.get('tex')
    if t:
        co=N('ShaderNodeTexCoord'); mp=N('ShaderNodeMapping'); L(co.outputs[k.get('coord','Object')],mp.inputs[0])
        sc=k.get('scale',5); st=k.get('stretch',(1,1,1)); mp.inputs['Scale'].default_value=tuple(sc*x for x in st)
        if k.get('rot'): mp.inputs['Rotation'].default_value=k['rot']
        if t=='wood':
            x=N('ShaderNodeTexNoise'); x.inputs['Scale'].default_value=1; x.inputs['Detail'].default_value=9; x.inputs['Distortion'].default_value=1.2; L(mp.outputs[0],x.inputs['Vector']); f=x.outputs[0]
        elif t in('noise','paper','fabric','marble'):
            x=N('ShaderNodeTexNoise'); x.inputs['Scale'].default_value=1; x.inputs['Detail'].default_value=8 if t!='marble' else 12; x.inputs['Distortion'].default_value=.0 if t!='marble' else 3; L(mp.outputs[0],x.inputs['Vector']); f=x.outputs[0]
        elif t=='brick':
            x=N('ShaderNodeTexBrick'); x.inputs['Scale'].default_value=1; x.inputs['Color1'].default_value=(1,1,1,1); x.inputs['Color2'].default_value=(.5,.5,.5,1); x.inputs['Mortar'].default_value=(0,0,0,1); x.inputs['Mortar Size'].default_value=k.get('mortar',.012); L(mp.outputs[0],x.inputs['Vector']); f=x.outputs[0]
        elif t=='damask':
            # rombos con flor: producto de senos en espacio de pared
            sx=N('ShaderNodeSeparateXYZ'); L(mp.outputs[0],sx.inputs[0])
            def M(op,a,b=None):
                n=N('ShaderNodeMath'); n.operation=op
                for i,v in enumerate((a,b)):
                    if v is None: continue
                    if isinstance(v,(int,float)): n.inputs[i].default_value=v
                    else: L(v,n.inputs[i])
                return n.outputs[0]
            u=M('ADD',sx.outputs[0],sx.outputs[1]); v=sx.outputs[2]
            a=M('ADD',M('SINE',M('MULTIPLY',u,6.283)),M('SINE',M('MULTIPLY',v,6.283)))
            b=M('MULTIPLY',M('SINE',M('MULTIPLY',u,18.85)),M('SINE',M('MULTIPLY',v,12.566)))
            f=M('SMOOTH_MIN',M('ABSOLUTE',M('ADD',a,M('MULTIPLY',b,.9))),1.0); 
        r=N('ShaderNodeValToRGB'); lo,hi=k.get('ramp',(.35,.65)); r.color_ramp.elements[0].position=lo; r.color_ramp.elements[1].position=hi
        r.color_ramp.elements[0].color=(*c1,1); r.color_ramp.elements[1].color=(*lin(k.get('col2',col)),1); L(f,r.inputs[0])
        out=r.outputs[0]
        if k.get('dirt'):
            d=N('ShaderNodeTexNoise'); d.inputs['Scale'].default_value=k.get('dscale',1.3); d.inputs['Detail'].default_value=6; L(co.outputs['Object'],d.inputs['Vector'])
            rr=N('ShaderNodeValToRGB'); rr.color_ramp.elements[0].position=.3; rr.color_ramp.elements[1].position=.65; q=1-k['dirt']; rr.color_ramp.elements[0].color=(q,q*.95,q*.88,1); L(d.outputs[0],rr.inputs[0])
            mx=N('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; L(out,mx.inputs[6]); L(rr.outputs[0],mx.inputs[7]); out=mx.outputs[2]
        L(out,I['Base Color'])
        if k.get('emit') and k.get('etex'): L(out,I['Emission Color'])
        if k.get('bump'):
            b=N('ShaderNodeBump'); b.inputs['Strength'].default_value=k['bump']; b.inputs['Distance'].default_value=k.get('bdist',.01); L(f,b.inputs['Height']); L(b.outputs[0],I['Normal'])
    MATS[name]=m; return m
def imgmat(name,path,rough=.6,emit=0):
    if name in MATS: return MATS[name]
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; p=[n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'][0]
    t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(path); nt.links.new(t.outputs[0],p.inputs['Base Color']); p.inputs['Roughness'].default_value=rough
    if emit: nt.links.new(t.outputs[0],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=emit
    MATS[name]=m; return m
def link(me,name,m,loc=(0,0,0),rot=(0,0,0),smooth=False):
    o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); o.location=loc; o.rotation_euler=rot
    if m: me.materials.append(m)
    if smooth and hasattr(me,'polygons'): me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return o
def box(size,loc,m,rot=(0,0,0),bevel=.004,name='box',seg=2):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.scale(bm,vec=size,verts=bm.verts)
    if bevel: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(bevel,min(size)*.45),segments=seg,affect='EDGES',profile=.6)
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); return link(me,name,m,loc,rot)
def cyl(r,h,loc,m,rot=(0,0,0),r2=None,n=32,name='cyl',smooth=True):
    bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r,radius2=r if r2 is None else r2,depth=h)
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o=link(me,name,m,loc,rot)
    if smooth:
        for p in me.polygons: p.use_smooth=len(p.vertices)==4
    return o
def ball(r,loc,m,scale=(1,1,1),n=24,name='ball',rot=(0,0,0)):
    bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=n*2,v_segments=n,radius=r); bmesh.ops.scale(bm,vec=scale,verts=bm.verts)
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); return link(me,name,m,loc,rot,True)
def lathe(prof,loc,m,rot=(0,0,0),n=48,name='lathe',scale=(1,1,1),thick=0):
    vs=[];fs=[]
    for r,z in prof:
        for i in range(n):
            a=2*math.pi*i/n; vs.append((r*math.cos(a)*scale[0],r*math.sin(a)*scale[1],z*scale[2]))
    for j in range(len(prof)-1):
        for i in range(n): fs.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    me=bpy.data.meshes.new(name); me.from_pydata(vs,[],fs); me.validate(); o=link(me,name,m,loc,rot,True)
    if thick: s=o.modifiers.new('s','SOLIDIFY'); s.thickness=thick
    return o
def tube(pts,r,m,name='tube',cyclic=False,smooth=True,radii=None,res=6):
    c=bpy.data.curves.new(name,'CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=res; c.use_fill_caps=True
    s=c.splines.new('NURBS' if smooth and len(pts)>3 else 'POLY'); s.points.add(len(pts)-1)
    for i,p in enumerate(pts):
        s.points[i].co=(*p,1)
        if radii: s.points[i].radius=radii[i]
    s.use_cyclic_u=cyclic
    if s.type=='NURBS': s.order_u=4; s.use_endpoint_u=not cyclic
    return link(c,name,m)
def grid(fn,nu,nv,m,name='grid',smooth=True,thick=0,cu=False,sub=0,uv=False):
    vs=[fn(i/(nu-1 if not cu else nu),j/(nv-1)) for j in range(nv) for i in range(nu)]; fs=[]
    for j in range(nv-1):
        for i in range(nu-(0 if cu else 1)): fs.append((j*nu+i,j*nu+(i+1)%nu,(j+1)*nu+(i+1)%nu,(j+1)*nu+i))
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in vs],[],fs)
    if uv:
        l=me.uv_layers.new()
        for p in me.polygons:
            for li,vi in zip(p.loop_indices,p.vertices): l.data[li].uv=((vi%nu)/(nu-1),(vi//nu)/(nv-1))
    o=link(me,name,m,smooth=smooth)
    if thick: s=o.modifiers.new('s','SOLIDIFY'); s.thickness=thick; s.offset=0
    if sub: s=o.modifiers.new('ss','SUBSURF'); s.levels=s.render_levels=sub
    return o
def picture(w,h,loc,m,rot=(0,0,0),name='pic'):
    o=grid(lambda u,v:((u-.5)*w,0,(v-.5)*h),2,2,m,name,False,uv=True); o.location=loc; o.rotation_euler=rot; return o
def text(s,size,loc,m,rot=(0,0,0),font='fell',ext=0,align='CENTER'):
    c=bpy.data.curves.new('t','FONT'); c.body=s; c.size=size; c.align_x=align; c.align_y='CENTER'; c.extrude=ext
    c.font=bpy.data.fonts.load(HERE+f'/fonts/{font}.ttf',check_existing=True); return link(c,'t',m,loc,rot)
def light(kind,loc,col,power,size=.1,target=None,spot=60,blend=.5,sy=None):
    l=bpy.data.lights.new('l',kind); l.color=lin(col); l.energy=power
    if kind=='AREA': l.size=size; 
    if kind=='AREA' and sy: l.shape='RECTANGLE'; l.size_y=sy
    if kind in('POINT','SPOT'): l.shadow_soft_size=size
    if kind=='SPOT': l.spot_size=math.radians(spot); l.spot_blend=blend
    o=bpy.data.objects.new('l',l); bpy.context.scene.collection.objects.link(o); o.location=loc
    if target is not None: o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    return o
def group(objs,loc=(0,0,0),rot=(0,0,0),scale=1):
    e=bpy.data.objects.new('g',None); bpy.context.scene.collection.objects.link(e)
    for o in objs:
        if o.parent is None: o.parent=e
    e.location=loc; e.rotation_euler=rot; e.scale=(scale,)*3 if isinstance(scale,(int,float)) else scale; return e
class rec:
    """Recoge los objetos creados dentro del bloque."""
    def __enter__(s): s.b=set(bpy.context.scene.objects); return s
    def __exit__(s,*a): s.objs=[o for o in bpy.context.scene.objects if o not in s.b]
def shoot(out,cam,target,lens=35,size=(1200,900),samples=72,fstop=None,focus=None,pct=100,mist=(2,14)):
    s=bpy.context.scene; c=bpy.data.cameras.new('c'); c.lens=lens; c.clip_start=.01; o=bpy.data.objects.new('c',c); s.collection.objects.link(o)
    o.location=cam; o.rotation_euler=(Vector(target)-Vector(cam)).to_track_quat('-Z','Y').to_euler(); s.camera=o
    if fstop: c.dof.use_dof=True; c.dof.aperture_fstop=fstop; c.dof.focus_distance=(Vector(focus or target)-Vector(cam)).length
    r=s.render; r.resolution_x,r.resolution_y=size; r.resolution_percentage=pct; r.film_transparent=False
    cy=s.cycles; cy.device='CPU'; cy.samples=samples; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.03; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.max_bounces=7; cy.diffuse_bounces=3; cy.sample_clamp_indirect=4; cy.caustics_reflective=cy.caustics_refractive=False
    r.use_persistent_data=True; s.view_settings.view_transform='Standard'
    vl=s.view_layers[0]; vl.use_pass_mist=True; s.world.mist_settings.start=mist[0]; s.world.mist_settings.depth=mist[1]-mist[0]; s.world.mist_settings.falloff='LINEAR'
    r.image_settings.media_type='MULTI_LAYER_IMAGE' if hasattr(r.image_settings,'media_type') else r.image_settings.media_type
    r.image_settings.file_format='OPEN_EXR_MULTILAYER'; r.image_settings.color_depth='16'; r.filepath=out; bpy.ops.render.render(write_still=True); print('OK',out,flush=True)
