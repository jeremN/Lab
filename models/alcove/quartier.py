"""blender -b -t 4 -P models/alcove/quartier.py -- 3200 12"""
import bpy as b, bmesh, sys, random as R
from math import *
from mathutils import Vector
from pathlib import Path
from functools import lru_cache
R.seed(412)
U=R.uniform
choice=R.choice
base=Path(__file__).resolve().parent
W,N=map(int,sys.argv[-2:])
night='night' in sys.argv
b.ops.wm.read_factory_settings(use_empty=True)
sc=b.context.scene
sc.render.engine='CYCLES'
sc.cycles.samples=N
sc.cycles.max_bounces=4
sc.cycles.use_denoising=False
sc.render.resolution_x=W
sc.render.resolution_y=round(W*.625)
sc.render.resolution_percentage=100
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
sc.view_settings.exposure=.35
sc.world=b.data.worlds.new('Atmosphère')
sc.world.use_nodes=True
sky=sc.world.node_tree.nodes.get('Background')
sky.inputs[0].default_value=(.55,.72,1,1)
sky.inputs[1].default_value=.68
cream='ffedbf'; chalk='fffadf'; wood='8b492a'; dark='4a2d24'; gold='ffb436'; sea='419f91'; red='e44829'; ink='18324a'; mint='91cb98'
greens=['719739','9cac39','417638','658e30','337352','97b439']
@lru_cache(None)
def mat(c):
    m=b.data.materials.new(c)
    m.use_nodes=True
    nodes=m.node_tree.nodes
    link=m.node_tree.links.new
    p=nodes.get('Principled BSDF')
    col=tuple((int(c[j:j+2],16)/255)**2.2 for j in (0,2,4))+(1,)
    m.diffuse_color=col
    p.inputs['Base Color'].default_value=col
    p.inputs['Roughness'].default_value=.63
    if c==gold or c=='bd742d':
        p.inputs['Metallic'].default_value=.36
        p.inputs['Roughness'].default_value=.32
    if c=='ffce69':
        p.inputs['Emission Color'].default_value=col
        p.inputs['Emission Strength'].default_value=2
    if c in ['8eaf46','edc483','edb771','ffe1a0','e7a25e','389fba',wood]:
        t=nodes.new('ShaderNodeTexNoise')
        t.inputs['Scale'].default_value=26
        t.inputs['Detail'].default_value=5
        a=nodes.new('ShaderNodeValToRGB')
        a.color_ramp.elements[0].color=tuple(x*.52 for x in col[:3])+(1,)
        a.color_ramp.elements[1].color=col
        a.color_ramp.elements[0].position=.22
        a.color_ramp.elements[1].position=.71
        link(t.outputs[0],a.inputs[0]);link(a.outputs[0],p.inputs['Base Color'])
        h=nodes.new('ShaderNodeBump')
        h.inputs['Strength'].default_value=.24
        h.inputs['Distance'].default_value=.04
        link(t.outputs[0],h.inputs['Height']);link(h.outputs[0],p.inputs['Normal'])
    return m
def mesh(name,verts,faces,c,smooth=False):
    m=b.data.meshes.new(name)
    m.from_pydata(verts,[],faces)
    if c:m.materials.append(mat(c))
    if smooth:
        for f in m.polygons:f.use_smooth=True
    return m
def obj(m,p=(0,0,0),size=(1,1,1),rot=(0,0,0)):
    o=b.data.objects.new(m.name,m)
    sc.collection.objects.link(o)
    o.location=p;o.scale=size;o.rotation_euler=rot
    return o
@lru_cache(None)
def shape(k,c,a,n):
    bm=bmesh.new()
    if k=='Galet': bmesh.ops.create_icosphere(bm,subdivisions=n,radius=1)
    if k=='Boiserie':
        bmesh.ops.create_cube(bm,size=1)
        if a:bmesh.ops.bevel(bm,geom=list(bm.edges),offset=a,segments=3,affect='EDGES')
    if k=='Tour':bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=1,radius2=a,depth=1)
    m=b.data.meshes.new(k+' '+c)
    bm.to_mesh(m);bm.free()
    for f in m.polygons:f.use_smooth=k=='Galet' or (k=='Tour' and len(f.vertices)==4)
    m.materials.append(mat(c))
    return m
def dot(x,y,z,a,d,h,c,n=2):
    return obj(shape('Galet',c,0,n),(x,y,z),(a,d,h))
def box(x,y,z,a,d,h,c,r=0,B=.09):
    return obj(shape('Boiserie',c,B,0),(x,y,z),(a,d,h),(0,0,r))
def cyl(x,y,z,a,h,c,t=1,n=32):
    return obj(shape('Tour',c,t,n),(x,y,z),(a,a,h))
def bar(p,q,a,c,t=1,n=12):
    v=Vector(q)-Vector(p)
    o=obj(shape('Tour',c,t,n),Vector(p)+v*.5,(a,a,v.length))
    o.rotation_euler=v.to_track_quat('Z','Y').to_euler()
    return o
def ring(x,y,z,a,w,c,front=False):
    vs=[];fs=[]
    for i in range(40):
        A=i*pi/20
        for j in range(8):
            B=j*pi/4;l=a+w*cos(B)
            vs.append((l*cos(A),w*sin(B) if front else l*sin(A),l*sin(A) if front else w*sin(B)))
            k=i*8+j;q=i*8+(j+1)%8
            fs.append([k,q,(q+8)%320,(k+8)%320])
    return obj(mesh('Cerclage',vs,fs,c,True),(x,y,z))
def lamp(x,y,z=0):
    cyl(x,y,z+.59,.052,1.18,dark)
    cyl(x,y,z+.155,.115,.31,ink,.68)
    cyl(x,y,z+1.12,.18,.1,ink)
    cyl(x,y,z+1.34,.138,.37,'ffce69',1.18,6)
    for i in (-1,1):
        for j in (-1,1):bar((x+i*.09,y+j*.09,z+1.13),(x+i*.116,y+j*.116,z+1.53),.017,ink)
    cyl(x,y,z+1.6,.25,.19,ink,.14,6)
    dot(x,y,z+1.72,.05,.05,.06,gold)
# The meadow slopes into a scalloped cove
def coast(y):return -8.67+.55*cos(y*1.35)+.14*sin(y*3)
def sand(y):return -4.13-.046*y*y+.21*sin(2*y)
def strip(f,g,z,c):
    v=[];faces=[]
    for i in range(181):
        y=i/6-13
        v.extend([(f(y),y,z),(g(y),y,z)])
        if i:faces.append((2*i-2,2*i-1,2*i+1,2*i))
    obj(mesh('Rive',v,faces,c))
strip(lambda y:-15,coast,-.035,'389fba')
strip(coast,sand,0,'edc483')
strip(sand,lambda y:16,0,'8eaf46')
for i in range(430):
    y=U(-11,14);x=coast(y)
    if i<305:
        dot(x+U(-.13,.01),y,0,U(.06,.17),U(.07,.18),.022,choice([chalk,'acebdd']))
    else:dot(x-U(.3,3),y,0,U(.07,.32),.036,.016,'94e5da')
def way(x):return -2.05+.31*cos(.96*x)+.27*sin(x*1.18)
def gate(x):return min(abs(x-t) for t in [-6,0,6])
for j in range(64):
    x=-7.65+j*.24
    for s in (-1,1):
        y=way(x)+s*.216+U(-.07,.07)
        o=cyl(x,y,.029,U(.23,.323),.101,choice(['eac688','f5d69c','d9b685','fee1ae']),.904,7)
        o.scale.y*=.77;o.rotation_euler.z=U(-.22,.22)
for x in (-6,0,6):
    for j in range(11):
        y=way(x)+.4+j*.338
        if y>.8:break
        cyl(x+U(-.106,.106),y,.042,.28,.08,choice([cream,'edbf8b','ffe0a6']),.92,8)
# Cottage with arched door and scalloped overlapping terracotta tiles
box(0,2.52,1.02,3.54,3.14,2.04,'ffe1a0')
obj(mesh('Pignon',[(-1.77,y,1.96) if i==0 else (1.77,y,1.96) if i==1 else (0,y,3.88) for y in (.921,4.08) for i in range(3)],[(0,1,2),(5,4,3),(0,2,5,3),(2,1,4,5)],'ffe1a0'))
for s in (-1,1):
    for j in range(8):
        box(s*1.59,.938,.14+j*.252,U(.23,.48),.17,.23,choice(['cb8152','edb771','ffd289']),U(-.09,.09))
    for j in range(4):box(s*(.718+j*.286),.92,.17,.27,.25,.34,'ae8161')
    box(s*.995,2.45,3,2.925,3.96,.156,dark).rotation_euler.y=s*.78
    for i in range(9):
        x=.106+i*.244
        for j in range(12):
            y=.631+.33*j+U(-.018,.018)
            o=box(s*x,y,4.18-x*1.037+U(-.025,.025),.55,.364,.152,choice(['b93f29','cd472c','ec6838','df5331','b93928','dd4127']),0,.21)
            o.rotation_euler.y=s*U(.63,.7)
    bar((0,.441,4.064),(s*2.176,.441,1.86),.114,wood)
    for j in range(11):
        dot(s*(.16+.187*j),.387,3.9-.19*j,.068,.07,.07,cream)
for j in range(11):bar((0,.408+j*.367,4.168),(0,.814+j*.367,4.168),.17,'ec6731',.88)
for j in range(8):box(1.122,3.17,3.13+j*.18,.52,.57,.17,choice(['9d4331','bc5632','ab5939']))
box(1.122,3.17,4.53,.71,.72,.21,'ffcc81')
cyl(1.122,3.17,4.69,.195,.2,dark)
for j in range(13):
    a=j*pi/12
    box(.667*cos(a),.826,1.027+.667*sin(a),.257,.36,.158,choice(['ca9969','ffcf8d','dcab77'])).rotation_euler.y=-a
for s in (-1,1):
    for j in range(5):box(s*.66,.82,.1+.207*j,.264,.344,.194,'d69864')
for j in range(9):
    x=(j-4)*.117;h=1.04+sqrt(.53**2-x*x)
    box(x,.715,h*.5,.111,.12,h,choice(['3c9788','479f8d','5bac93']))
for h in (.28,1.098):box(0,.622,h,1.043,.08,.102,'256560')
dot(.321,.559,.794,.085,.085,.085,gold)
box(0,.503,.085,1.35,.539,.17,'cea77e')
def window(x,y,z,r):
    bar((x,y+.1,z),(x,y-.025,z),r,'ffce69')
    ring(x,y-.05,z,r,.064,dark,True)
    box(x,y-.072,z,2*r,.06,.053,wood);box(x,y-.071,z,.052,.06,2*r,wood)
window(0,.84,2.61,.39)
for s in (-1,1):
    window(s*1.16,.83,1.23,.246)
    cyl(s*1.12,.496,.24,.209,.48,wood,1.29)
    for j in range(9):
        dot(s*1.12+U(-.19,.19),.5+U(-.158,.158),U(.49,.665),.109,.102,.164,choice(greens+[red,gold]))
# Sand keep
def turret(x,y,h,r):
    cyl(x,y,h*.49,r*1.22,h*.98,'edb771',.78)
    for k in (.19,.814,.95):cyl(x,y,h*k,r*(1.22-.26*k),.103,'ffd48d',1.04)
    cyl(x,y,h,r,.06,'bf7d45')
    for j in range(9):
        a=j*tau/9
        box(x+.905*r*cos(a),y+.905*r*sin(a),h+.112,r*.36,r*.416,.254,'ffd18c',a)
    for a in [-2.26,-1.57,-.88]:
        box(x+r*1.043*cos(a),y+r*1.043*sin(a),h*.66,.077,.098,.25,'9d562b',a)
def flag(x,y,z):
    cyl(x,y,z+.467,.028,1.072,wood)
    dot(x,y,z+1,.065,.065,.065,gold)
    for j in range(9):
        box(x+.044+.085*j,y+.06*sin(j*.7),z+.772+.04*sin(.82*j),.112,.045,.346-.031*j,red if j!=2 else cream)
box(-6,2.4,.654,2.89,2.25,1.306,'edb771')
for j in range(9):box(-7.3+.319*j,1.3,1.422,.208,.299,.248,'ffcd88')
for s in (-1,1):
    turret(-6+1.316*s,1.39,1.76,.501)
    turret(-6+1.077*s,3.111,2.17,.423)
turret(-6,2.38,2.99,.743);flag(-6,2.38,2.99)
box(-6,1.231,.335,.847,.122,.714,'763f28')
bar((-6,1.285,.665),(-6,1.161,.665),.426,'763f28')
for j in range(11):
    a=j*pi/10
    box(-6+.49*cos(a),1.136,.66+.49*sin(a),.177,.194,.139,'ffe1a0').rotation_euler.y=-a
for j in range(8):box(-6,1.046-.184*j,.086,1.016,.153,.106,wood)
for j in range(19):
    x=U(-8,-4.5);y=U(-5,-.51)
    if abs(y-way(x))<.754 or abs(x+6)<.7:continue
    for i in range(5):box(x+.103*cos(i*tau/5),y+.103*sin(i*tau/5),.05,.26,.092,.074,'fb7044',i*tau/5,.31)
cyl(-4.56,-.32,.259,.246,.518,red,1.243)
ring(-4.56,-.32,.516,.306,.036,cream)
bar((-4.56,-.32,.371),(-4.312,-.32,1.162),.05,wood)
# Observatory, patinated metal dome and brass optical train
X=6;Y=2.648
cyl(X,Y,.19,2,.38,'76635b',.94)
cyl(X,Y,1.16,1.738,1.825,'ffdda0')
for z in [.417,.681,1.92,2.096]:cyl(X,Y,z,1.795,.131,ink)
for j in range(16):
    a=j*tau/16
    x=X+1.738*sin(a);y=Y-1.738*cos(a)
    if j in (0,1,15):continue
    box(x,y,1.25,.244,.119,1.158,ink,a)
    box(x+.067*sin(a),y-.067*cos(a),1.255,.098,.065,.865,'ffce69',a)
for j in range(4):box(X,.682-j*.192,.407-j*.107,1.36+j*.136,.306,.133,'c69772')
box(X,.913,1.128,1.114,.231,1.473,ink)
for i in [-1,1]:
    box(X+i*.239,.767,1.146,.436,.116,1.311,sea)
    box(X+i*.076,.69,1.1,.035,.075,.306,gold)
window(6,.739,1.494,.19)
dot(X,Y,2.148,1.721,1.721,1.72,'295876',4)
for i in range(12):
    a=i*tau/12
    def rib(t):return (X+1.728*cos(t)*cos(a),Y+1.728*cos(t)*sin(a),2.149+1.728*sin(t))
    for j in range(12):bar(rib(j*pi/24),rib((j+1)*pi/24),.036,'bd742d')
ring(X,Y,2.23,1.748,.076,gold)
for j in range(29):
    a=j*tau/29
    dot(X+1.758*sin(a),Y-1.758*cos(a),2.109,.057,.057,.057,gold)
cyl(X,Y,3.868,.237,.152,gold)
cyl(X,Y,4.173,.03,.587,ink)
ring(X,Y,4.46,.216,.026,gold,True)
dot(X,Y,4.46,.077,.077,.077,gold)
A=Vector((X,Y,2.125));D=Vector((.672,-.67,.596)).normalized()
for a,d,r,t,c in [(1.459,1.936,.589,.81,dark),(1.799,2.155,.488,1,gold),(2.14,3.361,.375,1.32,sea),(2.396,2.468,.445,1,gold),(3.139,3.548,.566,1,'bd742d'),(3.441,3.6,.588,1,gold),(3.585,3.636,.493,1,ink),(3.63,3.643,.386,1,'3b91b8')]:
    bar(A+a*D,A+d*D,r,c,t,48)
dot(*(A+3.657*D+Vector((.1,0,.127))),.103,.097,.092,chalk)
# Borders, lamps, mushrooms and trees
for x in [-3.34,-1.93,1.979,3.97,7.948]:lamp(x,way(x)+.892)
for x in (-3.16,2.589):
    for j in range(4):box(x+.412*j,.841,.44,.155,.16,.855,wood)
    for z in (.26,.626):box(x+.6,.82,z,1.404,.122,.122,'c88347')
def tree(x,y,h):
    cyl(x,y,.32*h,.083*h,.69*h,wood,.52,9)
    for i in range(9):
        a=i*2.39;r=h*U(.119,.289)
        xx=x+r*cos(a);yy=y+r*sin(a)
        z=h*U(.59,.85)
        bar((x,y,.36*h),(xx,yy,z),.037*h,wood,.53)
        q=h*U(.189,.304)
        dot(xx,yy,z,q,q,q*1.172,choice(greens))
    dot(x,y,.915*h,.277*h,.285*h,.278*h,choice(greens))
for j in range(35):tree(U(-12,13),U(6.7,14),U(3.7,7.7))
for x,y,h in [(-3.54,3.493,4.56),(3.27,4.369,5.311),(9.65,2.821,5),(-8.611,5.51,4.75),(10,-3.96,2.93),(-4.66,-9.6,3.21),(6.988,-9.4,2.95)]:tree(x,y,h)
for i in range(560):
    x=U(-9,12);y=U(-11,7)
    if x<sand(y) or (y<3.51 and y>-6.51 and abs(x)<8.951):continue
    r=U(.12,.669)
    dot(x,y,r*.54,r,r,r*U(.683,1.475),choice(greens))
for x,y in [(-2.741,.363),(2.934,-.114),(4.65,-4.735),(-2.82,-4.311),(.886,-6.356),(8.224,-.458)]:
    for j in range(4):
        t=U(.539,1.235);xx=x+U(-.532,.523);yy=y+U(-.367,.423)
        cyl(xx,yy,.237*t,.102*t,.49*t,cream,.691)
        dot(xx,yy,.455*t,.296*t,.296*t,.189*t,choice([red,'fc7342']))
        for k in range(7):
            a=k*2.4
            dot(xx+.183*t*sin(a),yy+.183*t*cos(a),.593*t,.033,.036,.027,chalk)
# Grass blades and miniature meadow flowers, batched by pigment
batches={}
def tri(c,*pts):
    v,f=batches.setdefault(c,([],[]))
    f.append(tuple(range(len(v),len(v)+len(pts))))
    v.extend(pts)
for j in range(17500):
    x=U(-8.34,11);y=U(-10,6)
    if x<sand(y) or abs(y-way(x))<.44 or (gate(x)<.574 and way(x)<y<1.53):continue
    c=choice(greens+['b0be49','d0c74e','ceed6c'])
    h=U(.051,.246)*(.43 if abs(y-way(x))<.758 else 1)
    for k in range(5):
        a=k*2.41+j;l=cos(a);m=sin(a)
        xx=x+l*.054;yy=y+m*.054
        tri(c,(xx-.024,yy,.002),(xx+.024,yy,.002),(xx+l*h*.552,yy+m*h*.556,h*U(.5,1.3)))
    if j%13==0:
        c=choice([chalk,cream,gold,'ffa046','fff4c4','ff8661','ffbcc4'])
        h*=1.43
        tri('54772a',(x-.016,y,0),(x+.016,y,0),(x,y,h))
        for k in range(5):
            a=1.257*k
            tri(c,(x,y,h),(x+.075*cos(a-.452),y+.075*sin(a-.452),h+.026),(x+.078*cos(a),y+.078*sin(a),h+.034),(x+.075*cos(a+.452),y+.075*sin(a+.452),h+.026))
for c,(v,f) in batches.items():obj(mesh('Prairie',v,f,c))
for j in range(185):
    x=U(-8,9);y=U(-7,1)
    if abs(y-way(x))<.631 or gate(x)<.66:continue
    r=U(.034,.118)
    dot(x,y,r*.443,r*1.33,r,r*.75,choice(['ac8c68','e4c792','baa28b']))
sun=b.data.lights.new('Miel','SUN');sun.energy=6.9;sun.color=(1,.784,.496);sun.angle=.19
o=b.data.objects.new('Soleil',sun);sc.collection.objects.link(o)
o.rotation_euler=Vector((.684,.451,-1)).to_track_quat('-Z','Y').to_euler()
cam=b.data.cameras.new('Quartier');cam.type='ORTHO';cam.ortho_scale=21
o=b.data.objects.new('Alcôve',cam);sc.collection.objects.link(o);sc.camera=o
o.location=(0,-25.2,17.056);o.rotation_euler=(acos(.54),0,0)
if night:
    sky.inputs[0].default_value=(.092,.149,.395,1)
    sky.inputs[1].default_value=.39
    sun.color=(.217,.392,1);sun.energy=.81
    mat('ffce69').node_tree.nodes.get('Principled BSDF').inputs['Emission Strength'].default_value=9
    def glow(x,y,z,w):
        data=b.data.lights.new('Luciole','POINT')
        data.energy=w;data.color=(1,.355,.079);data.shadow_soft_size=.43
        ob=b.data.objects.new('Halo',data);sc.collection.objects.link(ob);ob.location=(x,y,z)
    for x in [-3.34,-1.93,1.979,3.97,7.948]:glow(x,way(x)+.65,1.35,47)
    for x in (-1.16,1.16):glow(x,.432,1.21,21)
    glow(0,.39,2.61,37);glow(6,.3,1.54,71);glow(-6,.726,.58,72)
    glow(-6,1.986,3.32,31);glow(6,2.33,4.54,19)
sc.render.image_settings.file_format='WEBP'
sc.render.image_settings.quality=94
sc.render.filepath=str(base.parents[1]/'labs/alcove'/('veille.webp' if night else 'jardin.webp'))
b.context.preferences.filepaths.save_version=0
if W>=2400 and not night:b.ops.wm.save_as_mainfile(filepath=str(base/'Quartier.blend'),compress=True)
b.ops.render.render(write_still=True)
