"""blender -b -P atelier.py. Sculpted sections use game coordinates (Y up)."""
import bpy as b, os, json
from math import sin, cos, tau
from mathutils import Vector
os.chdir(os.path.dirname(os.path.abspath(__file__)))
b.ops.wm.read_factory_settings(use_empty=True)
b.context.preferences.filepaths.save_version=0
ink='151326'; salt='fffce9'; gold='ffc254'; red='df3424'; plum='41214b'
out={}
def start(name,x):
    global root,geo
    root=b.data.objects.new(name,None)
    root.location.x=x
    b.context.scene.collection.objects.link(root)
    geo=out[name]=[[],[],[]]
def shell(color,rings):
    n=len(rings[0])
    verts=[(x,-z,y) for row in rings for x,y,z in row]
    faces=[tuple(range(n)),tuple(reversed(range(len(verts)-n,len(verts))))]
    for j in range(len(rings)-1):
        for i in range(n):
            a,c=j*n+i,j*n+(i+1)%n
            faces.append((a,a+n,c+n,c))
    mesh=b.data.meshes.new(root.name)
    mesh.from_pydata(verts,[],faces)
    mesh.update()
    o=b.data.objects.new(root.name,mesh)
    o.parent=root
    b.context.scene.collection.objects.link(o)
    mat=b.data.materials.get(color) or b.data.materials.new(color)
    mat.diffuse_color=[(v/255)**2.2 for v in bytes.fromhex(color)]+[1]
    mesh.materials.append(mat)
    offset=len(geo[1])
    for v in mesh.vertices:
        x,z,y=v.co
        geo[0].extend(round(q,4) for q in (x,y,-z))
        geo[1].append(int(color,16))
    mesh.calc_loop_triangles()
    for t in mesh.loop_triangles:
        geo[2].extend(i+offset for i in t.vertices)
def loft(color,rows,n=12,fold=0):
    rings=[]
    for x,y,z,w,d in rows:
        ring=[]
        for i in range(n):
            a=tau*i/n
            k=1+(-1)**i*fold
            ring.append((x+w*cos(a)*k,y,z+d*sin(a)*k))
        rings.append(ring)
    shell(color,rings)
def sweep(col,pts,n=7):
    rings=[]
    for i,(*p,r) in enumerate(pts):
        axis=Vector(pts[min(i+1,len(pts)-1)][:3])-Vector(pts[max(0,i-1)][:3])
        v=axis.cross(Vector((0,0,1))).normalized()
        u=v.cross(axis).normalized()
        rings.append([Vector(p)+r*(v*cos(tau*j/n)+u*sin(tau*j/n)) for j in range(n)])
    shell(col,rings)
for idx,name in enumerate(['Kitsune','Héron','Ombre']):
    start(name,idx*3)
    ghost=idx==2
    coat=[red,'12667c',ink][idx]
    face=ink if ghost else salt
    loft(ink,[(0,.04,-.16,.5,.49),(0,.22,-.1,.47,.47),(0,.73,0,.2,.2)],24,.12)
    loft(coat,[(0,.13,-.17,.54,.52),(0,.27,-.11,.48,.48),(0,.61,0,.25,.24),(0,.86,0,.38,.32)],24,.09)
    loft(gold if not ghost else plum,[(0,.54,0,.32,.31),(0,.64,0,.31,.29)])
    loft(plum if ghost else red,[(0,.76,0,.36,.33),(0,.85,0,.47,.39),(0,.95,0,.38,.33)])
    # Raised mask, brow, lacquer inlays, flared sleeves
    loft(face,[(0,.76,.32,.12,.17),(0,.94,.13,.43,.42),(0,1.25,0,.56,.54),(0,1.43,-.04,.47,.42),(0,1.56,-.1,.24,.25)],16)
    for s in (-1,1):
        sweep(coat,[(s*.2,.75,0,.16),(s*.47,.65,0,.24),(s*.64,.56,.19,.3)])
        sweep(ink if not ghost else plum,[(s*.57,.56,.17,.27),(s*.7,.56,.25,.26)])
        sweep(gold if ghost else ink,[(s*.07,1.24,.553,.01),(s*.21,1.29,.499,.078),(s*.39,1.38,.336,.014)])
        sweep('ff3578' if ghost else red,[(s*.13,1.11,.55,.01),(s*.33,1.16,.435,.047),(s*.49,1.26,.26,.008)])
        if idx==1:
            for j in range(4):
                x=s*(.39+j*.1)
                sweep(ink,[(x,.67,0,.14),(x*1.3,.81,-.4,.155),(x*1.72,.87,-1+j*.16,.004)])
                sweep(salt,[(x,.71,0,.14),(x*1.3,.86,-.4,.155),(x*1.63,.93,-.9+j*.16,.005)])
        elif ghost:
            sweep(plum,[(s*.27,1.4,0,.22),(s*.68,1.58,-.06,.14),(s*.61,1.88,.08,.008)])
            for j in range(3):
                sweep(ink,[(s*.29,.45,0,.18),(s*(.65+j*.09),.78-j*.2,-.33,.12),(s*(.76+j*.13),1.14-j*.23,-.52,.005)])
        else:
            sweep(ink,[(s*.28,1.31,-.1,.28),(s*.48,1.66,-.13,.185),(s*.59,1.99,-.22,.004)])
            sweep(salt,[(s*.29,1.32,-.05,.26),(s*.48,1.66,-.09,.164),(s*.58,1.94,-.19,.004)])
            sweep(red,[(s*.36,1.39,.12,.12),(s*.55,1.82,-.047,.008)])
    if idx==1:
        loft(red,[(0,1.46,-.08,.32,.3),(0,1.66,-.13,.1,.1)])
        sweep(gold,[(0,1.15,.42,.13),(0,.97,.99,.004)])
    if idx==0:
        sweep(ink,[(0,1.09,.51,.085),(0,1.03,.62,.045)])
        sweep(red,[(0,1.35,.49,.015),(0,1.48,.3,.085),(0,1.54,.12,.01)])
    if not ghost:
        sweep(ink,[(.18,.19,.55,.047),(1.2,1.43,.41,.068)])
        sweep(gold,[(1.04,1.24,.43,.103),(1.23,1.47,.4,.11)])
        sweep(ink,[(1.19,1.43,.4,.117),(1.4,1.62,.39,.2),(1.59,1.88,.37,.075),(1.79,1.98,.37,.003)])
start('Ruban',-2)
for s in [-1,1]:
    sweep(red,[(0,.83,-.2,.12),(-.57,.96,-.48,.138),(-.95,1+s*.15,-.72,.115),(-1.35,1+s*.21,-.74,.07),(-1.63,.91+s*.27,-.96,.002)])
start('Portique',-6)
for s in [-1,1]:
    x=s*1.62
    loft('b33121',[(x,0,0,.17,.17),(x*.95,3,0,.14,.14)])
    for h in (0,.21,2.6,2.91):
        loft(ink,[(x*(1-h*.016),h,0,.24,.24),(x*(1-h*.016),h+.15,0,.205,.205)])
    for j in range(3):
        x=s*(.28+.47*j)
        y=2.14+.15*x*x
        sweep(salt,[(x,y,0,.06),(x-.06,y-.16,0,.08),(x+.06,y-.26,0,.07),(x,y-.45,0,.03)],4)
sweep(gold,[(i*.25,2.14+.15*(i*.25)**2,0,.039) for i in range(-6,7)])
for y,w,d,h,col in [(2.5,2,.11,.09,red),(2.93,2.48,.26,.12,red),(3.09,2.59,.48,.08,ink),(3.25,2.59,.34,.1,'394056'),(3.43,2.67,.1,.05,ink)]:
    shell(col,[[(x,y+dy*h+(x/w)**4*.35,d*dz) for dy,dz in [(-1,-1),(1,-1),(1,1),(-1,1)]] for x in [w*i/10 for i in range(-10,11)]])
for i in range(-18,19):
    x=i*.14
    y=3.36+(x/2.59)**4*.35
    sweep('252940',[(x,y,0,.043),(x,y-.16,.52,.056)],6)
start('Lanterne',9)
for color,profile in [(ink,[(0,.4),(.18,.32),(.22,.19),(.72,.15),(.85,.38)]),('ffca68',[(.85,.29),(1.27,.28)]),(ink,[(1.27,.51),(1.38,.39),(1.56,.14),(1.62,.2),(1.8,.01)])]:
    loft(color,[(0,h,0,r,r) for h,r in profile],6)
for j in range(6):
    x,z=.28*cos(j*tau/6),.28*sin(j*tau/6)
    sweep(ink,[(x,.84,z,.036),(x,1.3,z,.036)])
start('Stèle',11)
loft('aaab8a',[(0,0,0,.96,.58),(-.11,.47,0,.92,.49),(.06,1.53,0,.69,.43),(.23,2.21,0,.52,.34),(.21,2.42,0,.24,.14)],7)
loft('7c9f28',[(.19,2.04,0,.59,.4),(.23,2.27,0,.54,.39),(.2,2.48,0,.27,.15)],7)
for i in range(6):
    x=.14+.36*cos(i*1.25)
    sweep('708c22',[(x,2.18,.32,.078),(x-.05,2-i*.09,.41,.057),(x-.14,1.96-i*.095,.46,.008)])
# Inlaid sun and rolling wave
sweep('424531',[(.045+.32*cos(i*.28),1.27+.32*sin(i*.28),.47,.012+.035*sin(i*.14)) for i in range(22)])
for i in range(2):
    sweep('424531',[(x,.74-.19*i+.076*sin(x*7),.51,.036+.024*cos(5*x)) for x in [j*.09 for j in range(-6,7)]])
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('atelier.blend'),compress=True)
with open('atelier.json','w') as f: json.dump(out,f,separators=(',',':'))
