import bpy, sys, math
from mathutils import Vector
mode, out, res, samples = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
import os; S=os.path.dirname(os.path.abspath(__file__))+'/'
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; col=sc.collection
def mat(name,c,metal,rough,coat=0):
    m=bpy.data.materials.new(name); m.use_nodes=True
    b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value=(*c,1); b.inputs['Metallic'].default_value=metal
    b.inputs['Roughness'].default_value=rough; b.inputs['Coat Weight'].default_value=coat
    return m
gold=mat('gold',(1.0,.60,.22),1,.2)
gold2=mat('goldtext',(1.0,.64,.27),1,.26)
navy=mat('navy',(.008,.018,.05),0,.3,.6)
wallm=mat('wall',(.006,.013,.034),0,.7) if mode!='light' else mat('wall',(.86,.83,.78),0,.6)
def obj(name,me,m):
    o=bpy.data.objects.new(name,me); col.objects.link(o); o.data.materials.append(m); return o
def bevel(o,w,seg=4):
    b=o.modifiers.new('b','BEVEL'); b.width=w; b.segments=seg; b.limit_method='ANGLE'; b.angle_limit=math.radians(12); b.harden_normals=False
    for p in o.data.polygons: p.use_smooth=False
def solid(name,bl,br,tr,tl,ridge_b,ridge_t,d0,d1,m):
    R0,R1=Vector(ridge_b),Vector(ridge_t); n=Vector((-(R1-R0).y,(R1-R0).x)).normalized()
    dist=lambda p:abs((Vector(p)-R0).dot(n))
    ko=(d1-d0)/dist(bl); ki=(d1-d0)/dist(br)
    dep=lambda p,k:max(.1,d1-k*dist(p))
    # folded front: outline at depth d0, ridge at depth d1, flat back on wall
    pts=[(*bl,d0),(*ridge_b,d1),(*br,d0),(*tr,dep(tr,ki)),(*ridge_t,d1),(*tl,dep(tl,ko))]
    v=[(x,-d,z) for x,z,d in pts]+[(x,0,z) for x,z,d in pts]
    f=[(0,1,4,5),(1,2,3,4)]
    f+=[(i,i+6,(i+1)%6+6,(i+1)%6) for i in range(6)]+[(11,10,9,8,7,6)]
    me=bpy.data.meshes.new(name); me.from_pydata(v,[],f); 
    import bmesh; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
    return obj(name,me,m)
def cut(o,quads,depth=2):
    for i,q in enumerate(quads):
        n=len(q)
        me=bpy.data.meshes.new('c'); v=[(x,-depth,z) for x,z in q]+[(x,.5,z) for x,z in q]
        f=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(k,k+n,(k+1)%n+n,(k+1)%n) for k in range(n)]
        me.from_pydata(v,[],f)
        import bmesh; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
        c=bpy.data.objects.new('cut',me); col.objects.link(c); c.hide_render=True; c.hide_viewport=True
        mo=o.modifiers.new('x','BOOLEAN'); mo.object=c; mo.operation='DIFFERENCE'; mo.solver='EXACT'
lerp=lambda a,b,t:(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)
for s in (-1,1):
    P=lambda x,z:(s*x,z)
    bi,bo,ti,to=(.74,0),(1.62,0),(.86,2.15),(2.12,3.25)
    rb=lerp(bi,bo,.42); rt=lerp(ti,to,.42)
    o=solid('tower',P(*bo),P(*bi),P(*ti),P(*to),P(*rb),P(*rt),.42,.74,gold)
    # vertical window slits on the outer facet, following the tower's flare
    def at(u,z):
        b=lerp(bi,bo,u); t=lerp(ti,to,u); k=z/t[1]; return P(b[0]+(t[0]-b[0])*k,z)
    def top(u): return lerp(ti,to,u)[1]
    qs=[]
    for u in (.56,.73):
        w=.075
        qs.append([at(u,.34),at(u+w,.34),at(u+w,top(u+w)-.36),at(u,top(u)-.36)])
    cut(o,qs); bevel(o,.022)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=48,radius=.17,location=(s*2.12,-.17,3.36))
    b=bpy.context.object; b.data.materials.append(gold); bpy.ops.object.shade_smooth()
# centre house: gable folded on its axis, arched door
w=.60; h=1.72; pk=2.62
def gable(sx):
    pts=[(0,0,.86),(sx*w,0,.46),(sx*w,h,.46),(0,pk,.86)]
    return pts
v=[];f=[]
r=.23
D=lambda x:.86-.40*abs(x)/w
arc=[(r*math.cos(math.pi*i/32),.92+r*math.sin(math.pi*i/32)) for i in range(33)]
ol=[(-r,0),(-w,0),(-w,h),(0,pk),(w,h),(w,0),(r,0)]+arc
N=len(ol)
v=[(x,-D(x),z) for x,z in ol]+[(x,0,z) for x,z in ol]
ap=7+16
right=[3,4,5,6]+list(range(7,ap+1)); left=[3]+list(range(ap,N))+[0,1,2]
f=[tuple(right),tuple(left),tuple(N+i for i in right),tuple(N+i for i in left)]+[(i,(i+1)%N,(i+1)%N+N,i+N) for i in range(N)]
me=bpy.data.meshes.new('house')
me.from_pydata(v,[],f)
import bmesh; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
o=obj('house',me,gold)
bevel(o,.022)
bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=48,radius=.17,location=(0,-.62,2.74))
b=bpy.context.object; b.data.materials.append(gold); bpy.ops.object.shade_smooth()
# crown band
def bar(z,hh,hw,d):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(0,-d/2,z)); b=bpy.context.object; b.scale=(2*hw,d,hh)
    bpy.ops.object.transform_apply(location=False,scale=True); b.data.materials.append(gold); bevel(b,.03)
bar(-.19,.28,1.68,.95); bar(-.42,.10,1.54,.72)
# text (Blender has no bidi: Hebrew is stored in visual order)
def text(s,z,width,font,ext,bev,m,track=1,rtl=True):
    c=bpy.data.curves.new('t','FONT'); c.body=s[::-1] if rtl else s; c.font=bpy.data.fonts.load(S+'f/'+font)
    c.align_x='CENTER'; c.size=1; c.space_character=track; c.resolution_u=24
    o=bpy.data.objects.new('t',c); col.objects.link(o); bpy.context.view_layer.update()
    k=width/o.dimensions.x; c.size=k; c.extrude=ext; c.bevel_depth=bev; c.bevel_resolution=4; c.offset=-bev*.6
    bpy.context.view_layer.update(); xs=[p[0] for p in o.bound_box]; 
    o.rotation_euler=(math.pi/2,0,0); o.location=(-(min(xs)+max(xs))/2,-ext-bev-.03,z); c.materials.append(m)
if mode!='icon':
    tm=navy if mode=='light' else gold2
    text('ממלכות',-1.98,4.5,'frank600.ttf',.15,.022,tm,1.06)
    text('יהודה וישראל',-2.72,2.75,'frank600.ttf',.05,.008,gold2 if mode!='light' else gold,1.12)
    text('תיווך ונדל״ן',-3.26,2.1,'frank600.ttf',.04,.006,tm,1.2)
    for s in (-1,1):
        bpy.ops.mesh.primitive_cube_add(size=1,location=(s*1.87,-.03,-2.56)); b=bpy.context.object; b.scale=(.62,.05,.022)
        b.data.materials.append(gold)
if mode!='alpha':
    bpy.ops.mesh.primitive_plane_add(size=80,rotation=(math.pi/2,0,0)); bpy.context.object.data.materials.append(wallm)
# lights
def area(loc,tgt,sx,sy,e,c=(1,1,1)):
    l=bpy.data.lights.new('a','AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.energy=e; l.color=c
    o=bpy.data.objects.new('a',l); col.objects.link(o); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
wallm.node_tree.nodes[0].inputs
for n in wallm.node_tree.nodes:
    if n.type=='BSDF_PRINCIPLED': n.inputs['Specular IOR Level'].default_value=0.08
g=1.0 if mode!='light' else .42
area((-7,-7,5),(0,0,0),3,8,900*g,(1,.93,.84))
area((8,-6,2),(0,0,0),2,8,420*g,(.85,.91,1))
area((0,-5,9),(0,0,0),9,2.5,650*g,(1,.96,.9))
area((0,-14,-5),(0,0,-1),10,3,420*g,(1,.9,.78))
w_=bpy.data.worlds.new('w'); sc.world=w_; w_.use_nodes=True
bg=next(n for n in w_.node_tree.nodes if n.type=='BACKGROUND')
bg.inputs[0].default_value=(.55,.6,.7,1) if mode!='light' else (.95,.95,1,1); bg.inputs[1].default_value=.16 if mode!='light' else .45
cam=bpy.data.cameras.new('c'); cam.lens=85; co=bpy.data.objects.new('c',cam); col.objects.link(co); sc.camera=co
cz=.08 if mode!='icon' else 1.5
dist=20 if mode!='icon' else 13.5
a=math.radians(-7); tgt=Vector((0,-.2,cz)); co.location=tgt+Vector((math.sin(a)*dist,-math.cos(a)*dist,.8))
co.rotation_euler=(tgt-co.location).to_track_quat('-Z','Y').to_euler()
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=samples; sc.cycles.use_denoising=True; sc.cycles.max_bounces=8
sc.view_settings.view_transform='AgX' if mode!='light' else 'Standard'
try: sc.view_settings.look='AgX - Medium High Contrast' if mode!='light' else 'None'
except Exception as e: print(e)
sc.render.film_transparent = mode=='alpha'
sc.render.resolution_x=sc.render.resolution_y=res; sc.render.image_settings.file_format='PNG'
sc.render.image_settings.color_mode='RGBA' if mode=='alpha' else 'RGB'
sc.render.filepath=out; bpy.ops.render.render(write_still=True)
