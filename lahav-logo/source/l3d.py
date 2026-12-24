import bpy, sys, math, bmesh, os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from geo import *
from mathutils import Vector
mode,out,res,samples=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; col=sc.collection
def mat(n,c,m,r,spec=.5):
    M=bpy.data.materials.new(n); M.use_nodes=True; b=next(x for x in M.node_tree.nodes if x.type=='BSDF_PRINCIPLED')
    for k,v in (('Base Color',(*c,1)),('Metallic',m),('Roughness',r),('Specular IOR Level',spec)): b.inputs[k].default_value=v
    return M
steel=mat('steel',(.80,.85,.92),1,.2); ember=mat('ember',(.95,.24,.055),.55,.3); white=mat('white',(.86,.88,.92),1,.3)
wall=mat('wall',(.007,.015,.032),0,.7,.08)
U=.01
def shape(polys,ext,bev,m,s=1,dx=0,dy=0):
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'
    for p in polys:
        sp=c.splines.new('POLY'); sp.points.add(len(p)-1); sp.use_cyclic_u=True
        for q,(x,y) in zip(sp.points,p): q.co=((dx+x*s)*U,(dy+y*s)*U,0,1)
    c.extrude=ext; c.bevel_depth=bev; c.bevel_resolution=3; c.offset=-bev*.5; c.materials.append(m)
    o=bpy.data.objects.new('o',c); col.objects.link(o); o.rotation_euler=(math.pi/2,0,0); o.location=(0,-ext-bev,0); return o
def blade3d(s,dx,dy,d0,d1):
    O=sample(EDGE); Gd=sample(GRIND); mx=24; n=len(O); bm=bmesh.new()
    V=lambda p,d:bm.verts.new(((dx+p[0]*s)*U,-d,(dy+p[1]*s)*U))
    # denser base segment so shading follows the grind
    dep=[d0+(d1-d0)*min(1,math.dist(a,b)/mx) for a,b in zip(O,Gd)]
    o=[V(p,d0) for p in O]; g=[V(p,d) for p,d in zip(Gd,dep)]; i=[V((-G,p[1]),d) for p,d in zip(Gd,dep)]
    ob=[V(p,0) for p in O]; ib=[V((-G,p[1]),0) for p in Gd]
    for k in range(n-1):
        for a,b in ((o,g),(g,i),(i,ib),(ob,o)): bm.faces.new((a[k],b[k],b[k+1],a[k+1]))
    bm.faces.new((o[0],ob[0],ib[0],i[0],g[0]))
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    for f in bm.faces: f.smooth=True
    for e in bm.edges: e.smooth = not(len(e.link_faces)==2 and e.calc_face_angle(0)>math.radians(9))
    me=bpy.data.meshes.new('b'); bm.to_mesh(me); bm.free(); ob_=bpy.data.objects.new('b',me); col.objects.link(ob_); me.materials.append(steel)
    b=ob_.modifiers.new('v','BEVEL'); b.width=.012; b.segments=3; b.limit_method='ANGLE'; b.angle_limit=math.radians(9)
sx,sy=2.55,(0 if mode=='icon' else 60)
blade3d(sx,0,sy,.30,.62)
hs=shape([R]+P,.17,.025,ember,sx,0,sy); hs.rotation_euler=(math.pi/2,0,math.radians(9)); hs.location.y-=.02
if mode!='icon':
    w,ww=word(); s=1.62; shape(w,.13,.018,white,s,-ww*s/2,-255)
    f=bpy.data.fonts.load(H+'heebo500.ttf'); c=bpy.data.curves.new('t','FONT'); c.font=f; c.body='נדל״ן'[::-1]; c.size=.92; c.space_character=1.45; c.align_x='CENTER'
    c.extrude=.04; c.bevel_depth=.008; c.offset=-.003; c.materials.append(ember); o=bpy.data.objects.new('t',c); col.objects.link(o); o.rotation_euler=(math.pi/2,0,0)
    bpy.context.view_layer.update(); xs=[p[0] for p in o.bound_box]; tw=max(xs)-min(xs); o.location=(-(max(xs)+min(xs))/2,-.05,-3.42)
    e=ww*s/2; g=tw/2/U+24
    for a,b in ((-e,-g),(g,e)): shape([[(a,-317),(b,-317),(b,-312),(a,-312)]],.02,.004,white)
bpy.ops.mesh.primitive_plane_add(size=80,rotation=(math.pi/2,0,0)); bpy.context.object.data.materials.append(wall)
def area(l,t,x,y,e,c):
    L=bpy.data.lights.new('a','AREA'); L.shape='RECTANGLE'; L.size=x; L.size_y=y; L.energy=e; L.color=c
    o=bpy.data.objects.new('a',L); col.objects.link(o); o.location=l; o.rotation_euler=(Vector(t)-Vector(l)).to_track_quat('-Z','Y').to_euler()
area((-7,-7,5),(0,0,0),3,8,900,(1,.95,.9)); area((8,-6,2),(0,0,0),2,8,520,(.8,.89,1))
area((0,-5,9),(0,0,0),9,2.5,650,(1,.98,.95)); area((0,-14,-5),(0,0,-1),10,3,480,(.95,.97,1))
W_=bpy.data.worlds.new('w'); sc.world=W_; W_.use_nodes=True; bg=next(n for n in W_.node_tree.nodes if n.type=='BACKGROUND')
bg.inputs[0].default_value=(.55,.62,.75,1); bg.inputs[1].default_value=.2
cam=bpy.data.cameras.new('c'); cam.lens=85; co=bpy.data.objects.new('c',cam); col.objects.link(co); sc.camera=co
cz,dist=(2.14,14) if mode=='icon' else (.70,22.8)
a=math.radians(-7); t=Vector((0,-.2,cz)); co.location=t+Vector((math.sin(a)*dist,-math.cos(a)*dist,.8)); co.rotation_euler=(t-co.location).to_track_quat('-Z','Y').to_euler()
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=samples; sc.cycles.use_denoising=True
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'
sc.render.resolution_x=sc.render.resolution_y=res; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGB'; sc.render.filepath=out
bpy.ops.render.render(write_still=True)
