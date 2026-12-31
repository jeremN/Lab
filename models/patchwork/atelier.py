"""blender -b -t 4 -P models/patchwork/atelier.py  (from Lab root)"""
import bpy as b, bmesh, struct, random
from math import *
from mathutils import Vector
from pathlib import Path
b.ops.wm.read_factory_settings(use_empty=True)
rng=random.Random(44)
parts={}
mats={}
def part(name):
    global key
    key=name
    parts[key]=([],[],[])
def add(v,f,c):
    verts,faces,cols=parts[key]
    n=len(verts)
    verts.extend(v)
    faces.extend(tuple(n+i for i in p) for p in f)
    cols.extend([c]*len(f))
def orb(p,r,c,n=12,m=8,ang=0,tilt=0,warp=None):
    v=[];f=[]
    for j in range(m+1):
        a=pi*(j/m-.5)
        for i in range(n):
            t=tau*i/n
            x,y,z=r[0]*cos(a)*cos(t),r[1]*sin(a),r[2]*cos(a)*sin(t)
            if warp:x,y,z=warp(x,y,z)
            x,y=x*cos(ang)-y*sin(ang),x*sin(ang)+y*cos(ang)
            y,z=y*cos(tilt)-z*sin(tilt),y*sin(tilt)+z*cos(tilt)
            v.append((x+p[0],y+p[1],z+p[2]))
            if j:
                k=j*n+i;l=j*n+(i+1)%n
                f.append((k-n,k,l,l-n))
    add(v,f,c)
def tube(path,r,c,n=7):
    v=[];f=[];axis=Vector((0,0,1))
    path=list(map(Vector,path))
    for j,p in enumerate(path):
        d=(path[min(j+1,len(path)-1)]-path[max(0,j-1)]).normalized()
        if abs(axis.dot(d))>.98:axis=Vector((1,0,0))
        side=d.cross(axis).normalized()
        axis=side.cross(d).normalized()
        for i in range(n):
            a=tau*i/n
            v.append(p+(side*cos(a)+axis*sin(a))*(r[j] if isinstance(r,list) else r))
            if j:
                k=j*n+i;l=j*n+(i+1)%n
                f.append((k-n,l-n,l,k))
    f.extend([tuple(reversed(range(n))),tuple(range(len(v)-n,len(v)))])
    add(v,f,c)
def box(p,d,c,ang=0):
    v=[]
    for i in range(8):
        x,y,z=[d[k]*((i>>k&1)-.5) for k in range(3)]
        v.append((p[0]+x*cos(ang)-y*sin(ang),p[1]+x*sin(ang)+y*cos(ang),p[2]+z))
    add(v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],c)
def ring(p,r,w,c,n=20):
    tube([(p[0]+r*cos(i*tau/n),p[1]+r*sin(i*tau/n),p[2]) for i in range(n+1)],w,c)
cream='fff1cf';toast='c58250';dark='432639';rose='e88978';fur='fcdfae';red='bd3644';gold='fcb337'
part('museau')
orb((0,0,0),(.445,.372,.38),fur,36,22,warp=lambda x,y,z:(x*(1-.28*y),y,z))
for s in [-1,1]:
    orb((s*.264,-.098,.298),(.064,.031,.023),'ed9982',12,6,-s*.16)
    orb((s*.065,-.107,.354),(.10,.076,.044),cream)
    tube([(s*x,y,.403) for x,y in [(0,-.106),(.02,-.13),(.043,-.134),(.058,-.12)]],.008,dark)
    for k in [-1,1]:
        tube([(s*.218,-.089+.021*k,.339),(s*.356,-.105+.052*k,.328),(s*.523,-.124+.085*k,.282)],[.006,.005,.002],'714239',5)
    for i in range(2):
        orb((s*.407,.054+i*.075,.06),(.041,.024,.123),toast,10,6,-s*.2)
for i in [-1,0,1]:
    orb((i*.094,.237,.271),(.037,.101,.023),toast,14,9,i*.19,-.68)
orb((0,-.084,.403),(.042,.027,.02),'834040',14,8,warp=lambda x,y,z:(x*(1+16*y),y,z))
# Local pivots are at the base of each ear and the centre of each bead.
part('oreille')
def ear(x,y,z):return x*(1-2.95*y),y,z*(1-2.2*y)
orb((.056,.143,0),(.149,.238,.128),toast,18,14,-.33,warp=ear)
orb((.062,.171,.061),(.099,.156,.095),rose,16,10,-.33,warp=ear)
for i in range(5):
    tube([(.018+i*.026,.126,.142),(.029+i*.023,.16,.149)],[.009,.002],cream,4)
part('oeil')
orb((0,0,0),(.058,.068,.04),dark,16,12)
orb((-.014,.02,.036),(.016,.017,.011),'fffefa')
orb((.019,-.016,.036),(.006,)*3,cream,8,6)
part('ventre')
orb((0,.477,-.069),(.345,.34,.491),fur,26,16)
orb((0,.435,.242),(.276,.246,.209),cream)
orb((0,.696,.218),(.354,.113,.309),red,24,8)
orb((0,.595,.532),(.083,.088,.061),gold,14)
tube([(-.064,.59,.575),(0,.585,.597),(.064,.59,.575)],.008,toast)
for s in [-1,1]:
    for j in range(3):
        orb((s*(.312-j*.023),.523,-.083-j*.105),(.036,.131,.036),toast,10,7,tilt=-.34)
part('patte')
orb((0,-.113,0),(.131,.216,.128),fur,14,10)
orb((0,-.276,.03),(.134,.104,.163),cream,14,8)
for s in [-1,1]:orb((s*.044,-.312,.182),(.007,.028,.007),toast,8,5)
part('queue')
def curve(t):return (.19*sin(3.9*t),.77*t,-.28*sin(t*2.7))
for i in range(7):
    tube([curve((i+j/4)/7) for j in range(5)],.086,cream if i==6 else [toast,fur][i%2],12)
orb(curve(1),(.088,)*3,cream)
part('maison')
box((0,.56,0),(1.54,1.19,1.25),'ffcc87')
for i in range(16):box((0,1.15+.04*i,0),(1.55-.094*i,.05,1.24),'ffcc87')
for s in [-1,1]:
    box((s*.48,1.417,0),(1.32,.154,1.68),'a43940',-s*.68)
    for j in range(6):
        for i in range(8):
            orb((s*(.082+.153*j),1.817-.124*j,(i-3.5)*.212),(.169,.071,.128),['e86248','e55347','bf3847'][(i+j*5)%3],10,6,-s*.68)
    tube([(0,1.856,.86),(s*1.034,1.015,.86)],.063,cream)
    for i in range(7):
        tube([(s*(i*.14+.035+j*.069),1.815-.114*i-j*.055,.924) for j in range(2)],.013,red)
    for i in range(4):box((s*.752,.146+i*.26,.614),(.126,.112,.088),'c27850')
box((.527,1.65,-.26),(.232,.74,.28),'bd5950')
box((.527,2,-.26),(.298,.125,.33),cream)
for x in [-.49,.49]:
    box((x,.68,.641),(.352,.403,.076),'754348')
    box((x,.68,.686),(.277,.314,.03),'ffed95')
    box((x,.68,.709),(.035,.333,.04),cream)
    box((x,.68,.707),(.282,.034,.04),cream)
    box((x,.46,.697),(.41,.058,.14),toast)
box((0,.262,.67),(.432,.67,.092),'376761')
orb((0,.587,.667),(.216,.2,.05),'376761')
orb((.132,.31,.742),(.041,)*3,gold)
orb((0,1.238,.641),(.144,.144,.042),'ffed95')
ring((0,1.238,.663),.149,.033,'82504b')
part('bobine')
for y in [.037,.492]:tube([(0,y-.037,0),(0,y+.037,0)],.236,toast,22)
for j in range(13):tube([(0,.076+j*.03,0),(0,.112+j*.03,0)],.189+rng.random()*.014,'ffffff',18)
tube([(0,.529,0),(0,.536,0)],.067,dark,14)
part('bouton')
tube([(0,0,-.034),(0,0,.026)],.234,'ffffff',32)
ring((0,0,.03),.203,.031,'ffffff',32)
for x in [-1,1]:
    for y in [-1,1]:orb((x*.065,y*.065,.028),(.033,.033,.007),'372438',10,5)
part('pompon')
orb((0,0,0),(.449,)*3,'ffffff',16,10)
# Mixed loops and cut strands give a soft silhouette even in profile.
for j in range(590):
    a=j*2.39996; y=j/295-1;r=sqrt(1-y*y)
    d=Vector((r*cos(a),y,r*sin(a)))
    t=d.cross(Vector((.46,1,.29))).normalized()
    size=rng.uniform(.49,.58)
    u=d.cross(t)
    dye=rng.choice(['eeeeee','dedede','ffffff','cccccc'])
    bias=t*rng.uniform(-.041,.041)
    if j%4==0:
        tube([d*.422-t*.034,d*(size-.012)-t*.028+bias,d*size+bias,d*(size-.021)+t*.03+bias,d*.43+t*.031],.014,dye,4)
    else:
        v=[d*rad+bias*k+(t*cos(i*pi/2)+u*sin(i*pi/2))*w for k,(rad,w) in enumerate([(.411,.047),(size,.022)]) for i in range(4)]
        add(v,[(i,(i+1)%4,(i+1)%4+4,i+4) for i in range(4)]+[(4,5,6,7)],dye)
for j,(petal,heart) in enumerate([('ff7084','b41e4e'),('ffd453','ed682f'),('ed89e7','a73888'),('fff4cd','ffad34'),('ac82fc','6548a2'),('ff8563','259d98')]):
    part('fleur'+str(j))
    tube([(0,-.045,0),(.014,.22,0),(0,.44,0)],.014,'437956',5)
    for k in (-1,1):
        orb((.079*k,.156+.041*k,0),(.108,.036,.042),'77a544',7,4,.48*k)
    for k in range(5):
        a=k*tau/5
        orb((.129*cos(a),.44+.129*sin(a),-.005),(.109,.087,.042),petal,8,4,a)
    tube([(0,.44,.014),(0,.44,.062)],.126,heart,16)
    ring((0,.44,.061),.109,.013,heart,12)
    for k in (-1,1):
        tube([(-.044,.44-.044*k,.064),(0,.44,.084),(.044,.44+.044*k,.064)],.011,cream,5)
# Share indexed meshes between the editable Blender file and WebGL.
out=Path('labs/patchwork/atelier.bin').open('wb')
for j,(name,(verts,faces,colors)) in enumerate(parts.items()):
    m=b.data.meshes.new(name)
    m.from_pydata([(x,-z,y) for x,y,z in verts],[],faces)
    ob=b.data.objects.new(name,m);b.context.collection.objects.link(ob)
    ob.location=(j*2,0,0)
    palette=list(dict.fromkeys(colors))
    for col in palette:
        if col not in mats:
            mat=b.data.materials.new(col);mat.diffuse_color=(*[(x/255)**2.2 for x in bytes.fromhex(col)],1)
            mats[col]=mat
        m.materials.append(mats[col])
    for p,col in zip(m.polygons,colors):p.material_index=palette.index(col);p.use_smooth=True
    bm=bmesh.new();bm.from_mesh(m)
    bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=.00001)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    bm.to_mesh(m);bm.free();m.calc_loop_triangles()
    ids={};idx=[]
    for tri in m.loop_triangles:
        for i in tri.vertices:
            pair=(i,tri.material_index)
            idx.append(ids.setdefault(pair,len(ids)))
    out.write(struct.pack('<12sII',name.encode(),len(ids),len(idx)))
    for i,k in ids:
        v=m.vertices[i];x,z,y=v.co;a,c,h=v.normal
        out.write(struct.pack('<hhhbbb3s',round(x*10000),round(y*10000),round(-z*10000),round(a*127),round(h*127),round(-c*127),bytes.fromhex(palette[k])))
    out.write(struct.pack('<%dH'%len(idx),*idx))
out.close()
b.ops.wm.save_as_mainfile(filepath=str(Path('Patchwork-atelier.blend').resolve()),compress=True)
