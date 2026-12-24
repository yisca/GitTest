import bpy, sys, math, bmesh, os
from mathutils import Vector
H=os.path.dirname(os.path.abspath(__file__))+'/'
con,out,res,samples=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); FONT=sys.argv[5] if len(sys.argv)>5 else 'frank300.ttf'
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; col=sc.collection
def bsdf(M): return next(x for x in M.node_tree.nodes if x.type=='BSDF_PRINCIPLED')
def mat(n,c,m,r):
    M=bpy.data.materials.new(n); M.use_nodes=True; b=bsdf(M)
    b.inputs['Base Color'].default_value=(*c,1); b.inputs['Metallic'].default_value=m; b.inputs['Roughness'].default_value=r; return M
gold=mat('gold',(.95,.61,.26),1,.19); goldt=mat('goldt',(.95,.62,.28),1,.27)
def glow(e,c=(1,.62,.28)):
    M=bpy.data.materials.new('g'); M.use_nodes=True; b=bsdf(M); b.inputs['Base Color'].default_value=(0,0,0,1)
    b.inputs['Emission Color'].default_value=(*c,1); b.inputs['Emission Strength'].default_value=e; return M
wall=mat('wall',(.040,.038,.040),0,.55); bsdf(wall).inputs['Specular IOR Level'].default_value=.12
U=.01; LIFT=.17; GL=13
def finish(bm,m,bev=.010,ang=9):
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    for f in bm.faces: f.smooth=True
    for e in bm.edges: e.smooth=not(len(e.link_faces)==2 and e.calc_face_angle(0)>math.radians(ang))
    me=bpy.data.meshes.new('m'); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('m',me); col.objects.link(o); me.materials.append(m)
    if bev:
        v=o.modifiers.new('v','BEVEL'); v.width=bev; v.segments=3; v.limit_method='ANGLE'; v.angle_limit=math.radians(ang)
    return o
def loft(secs,m=gold,lift=LIFT,back=True):
    """secs: list of (outer, ridge, inner, edgeDepth, ridgeDepth) - a blade with a ridge"""
    bm=bmesh.new(); V=lambda p,d:bm.verts.new((p[0]*U,-d-lift,p[1]*U)); rows=[]
    for o,r,i,d0,d1 in secs: rows.append((V(o,0),V(o,d0),V(r,d1),V(i,d0),V(i,0)))
    for a,c in zip(rows,rows[1:]):
        for k in range(5): 
            q=(a[k],a[(k+1)%5],c[(k+1)%5],c[k])
            bm.faces.new(q)
    for r in (rows[0],rows[-1]):
        try: bm.faces.new(r)
        except ValueError: pass
    return finish(bm,m)
def flat(poly,d,m):
    bm=bmesh.new(); bm.faces.new([bm.verts.new((x*U,-d,y*U)) for x,y in poly]); me=bpy.data.meshes.new('f'); bm.to_mesh(me); bm.free()
    o=bpy.data.objects.new('f',me); col.objects.link(o); me.materials.append(m); return o
def bez(p0,p1,p2,p3,n=56): return [tuple((1-t)**3*a+3*(1-t)**2*t*b_+3*(1-t)*t*t*c+t**3*d for a,b_,c,d in zip(p0,p1,p2,p3)) for t in [k/n for k in range(n+1)]]
def shrink(poly,k=.93):
    cx=sum(p[0] for p in poly)/len(poly); cy=sum(p[1] for p in poly)/len(poly); return [(cx+(x-cx)*k,cy+(y-cy)*k) for x,y in poly]
def blade(outer,inner,rt=.5,d0=.10,slope=.0145):
    secs=[]
    for o,i in zip(outer,inner):
        r=(o[0]+(i[0]-o[0])*rt,o[1]+(i[1]-o[1])*rt); w=math.dist(o,i); secs.append((o,r,i,d0,d0+min(w,30)*slope))
    loft(secs); flat(outer+inner[::-1],.08,glow(GL))
def flame():
    # a candle flame, sliced into nine slim towers
    w=11.2; g=2.6; n=9; E=54
    bot=lambda x: 0
    L=bez((-64,64),(-52,118),(-16,130),(5.6,208),600); Rr=bez((64,40),(54,92),(24,96),(8,160),600)
    def top(x,left): return min(L if left else Rr,key=lambda p:abs(p[0]-x))[1]
    for k in range(n):
        c=(k-(n-1)/2)*(w+g); l=k<=4; x0,xr,x1=c-w/2,c,c+w/2; d=.22; r=d+.065
        ta,tb=top(x0,l),top(x1,l); ba,bb=bot(x0),bot(x1)
        secs=[((x0,ba),(xr,(ba+bb)/2),(x1,bb),d,r),((x0,ta),(xr,(ta+tb)/2),(x1,tb),d,r)]
        loft(secs); flat([secs[0][0],secs[0][2],secs[1][2],secs[1][0]],.08,glow(GL))
def arch():
    # two blades lean together: a flame outside, a doorway inside
    lo=bez((-66,0),(-66,84),(-42,132),(7,200)); li=bez((-15,0),(-15,84),(-13,132),(7,200))
    ro=bez((66,0),(66,66),(47,104),(4,150)); ri=bez((15,0),(15,70),(14,106),(4,150))
    blade(lo,li,.52,.15,.0125); blade(ro,ri,.52,.15,.0125)
def lamed():
    # calligraphic lamed: the ascender is a stepped skyline, the leg is a sabre
    for x,t,d in ((-58,118,.14),(-42.5,152,.20),(-27,200,.26)):
        w=13; sl=1.9; secs=[((x,70),(x+w/2,70),(x+w,70),d,d+.09),((x,t-w*sl),(x+w/2,t-w*sl*.5),(x+w,t),d,d+.09)]
        loft(secs); flat([secs[0][0],secs[0][2],secs[1][2],secs[1][0]],.08,glow(GL))
    o=[(-11.5,95)]+bez((44,95),(86,95),(66,30),(-24,-22)); i=[(-11.5,70)]+bez((26,70),(44,70),(34,26),(-24,-22))
    blade(o,i,.5,.14,.006)
sc_={'flame':flame,'arch':arch,'lamed':lamed}; before=set(col.objects); sc_[con]()
k=1.78; up={'flame':-.05,'arch':-.05,'lamed':.22}[con]; k*={'flame':1,'arch':.98,'lamed':.94}[con]
for o in set(col.objects)-before: o.scale=(k,1.25,k); o.location.z+=up
def text(s,z,size,ext,bev,m,track,back=9):
    f=bpy.data.fonts.load(H+(FONT if size>1 else 'noto300.ttf'))
    def mk(mm,e,bv,y,off):
        c=bpy.data.curves.new('t','FONT'); c.font=f; c.body=s[::-1]; c.size=size; c.space_character=track; c.align_x='CENTER'; c.extrude=e; c.bevel_depth=bv; c.bevel_resolution=3; c.offset=off; c.materials.append(mm)
        o=bpy.data.objects.new('t',c); col.objects.link(o); o.rotation_euler=(math.pi/2,0,0); bpy.context.view_layer.update(); xs=[p[0] for p in o.bound_box]; o.location=(-(max(xs)+min(xs))/2,y,z); return max(xs)-min(xs)
    if back: mk(glow(back),0,0,-.06,.004)
    return mk(m,ext,bev,-.12-ext-bev,0)
tw=text('להב',-2.02,2.05,.06,.016,goldt,1.4); sw=text('נדל״ן',-2.86,.60,.02,.006,goldt,1.9,4)
for s in (-1,1):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(s*(tw/2+sw/2+.28)/2,-.12,-2.69)); b_=bpy.context.object; b_.scale=(max(.1,tw/2-sw/2-.28),.03,.016); b_.data.materials.append(goldt)
bpy.ops.mesh.primitive_plane_add(size=80,rotation=(math.pi/2,0,0)); bpy.context.object.data.materials.append(wall)
def area(l,t,x,y,e,c):
    A=bpy.data.lights.new('a','AREA'); A.shape='RECTANGLE'; A.size=x; A.size_y=y; A.energy=e; A.color=c
    o=bpy.data.objects.new('a',A); col.objects.link(o); o.location=l; o.rotation_euler=(Vector(t)-Vector(l)).to_track_quat('-Z','Y').to_euler(); return o
area((-8,-7,4),(0,0,.5),2,9,620,(1,.93,.84)); area((9,-6,3),(0,0,.5),1.6,9,420,(1,.95,.9)); area((0,-4,10),(0,0,0),8,2,520,(1,.95,.88)); area((0,-15,-6),(0,0,0),9,2.5,260,(1,.92,.82)); area((2.4,-23,-4.4),(0,0,-1),7,4.2,430,(1,.93,.82)); area((1.5,-23,7),(0,0,1.5),6,3,190,(1,.93,.82)); area((-13,-2.5,1),(0,0,1.5),3,9,420,(1,.9,.76)); area((13,-2.5,1),(0,0,1.5),3,9,300,(1,.93,.84))
for o in col.objects:
    if o.type=='LIGHT': o.data.specular_factor=1
rc=bpy.data.collections.new('metal')
for o in col.objects:
    if o.type in('MESH','FONT') and wall.name not in [m.name for m in o.data.materials]: rc.objects.link(o)
for o in col.objects:
    if o.type=='LIGHT': o.light_linking.receiver_collection=rc
P=bpy.data.lights.new('p','AREA'); P.size=5; P.energy=130; P.color=(1,.86,.72); po=bpy.data.objects.new('p',P); col.objects.link(po); po.location=(0,-6,5); po.rotation_euler=(Vector((0,0,1.2))-po.location).to_track_quat('-Z','Y').to_euler(); P.specular_factor=0
W_=bpy.data.worlds.new('w'); sc.world=W_; W_.use_nodes=True; bg=next(n for n in W_.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=(.9,.8,.7,1); bg.inputs[1].default_value=.08
cam=bpy.data.cameras.new('c'); cam.lens=85; co=bpy.data.objects.new('c',cam); col.objects.link(co); sc.camera=co
t=Vector((0,-.2,.1)); a=math.radians(-5); dist=19.5; co.location=t+Vector((math.sin(a)*dist,-math.cos(a)*dist,.4)); co.rotation_euler=(t-co.location).to_track_quat('-Z','Y').to_euler()
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=samples; sc.cycles.use_denoising=True; sc.cycles.sample_clamp_indirect=4
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Punchy'; sc.view_settings.exposure=.22
sc.render.resolution_x=sc.render.resolution_y=res; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGB'; sc.render.filepath=out
bpy.ops.render.render(write_still=True)
