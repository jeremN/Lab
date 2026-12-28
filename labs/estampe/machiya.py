"""blender -b -t 2 -P machiya.py. Canal house with shoji and tiled ridges."""
import bpy, json, os
bpy.ops.wm.read_factory_settings(use_empty=True)
V,F,C=[],[],[]
def face(c,*points):
    F.append(list(range(len(V),len(V)+len(points))))
    V.extend((x,-z,y) for x,y,z in points)
    C.append(c)
def beam(x,y,z,w,h,d,c):
    a,b=x-w/2,x+w/2
    e,f=z-d/2,z+d/2
    p=[(u,v,t) for v in (y,y+h) for u,t in [(a,e),(a,f),(b,f),(b,e)]]
    for i in range(4):
        j=(i+1)%4
        face(c,p[i],p[j],p[j+4],p[i+4])
    face(c,*p[4:])
    face(c,*reversed(p[:4]))
beam(0,0,0,2.4,.21,1.95,0)
beam(0,.21,0,2,1.35,1.38,1)
for s in (-1,1):
    for i in range(-4,5):
        beam(i*.24,.18,s*.74,.056,1.42,.09,3)
        if i%2==0:beam(i*.24,1.38,s*.88,.12,.11,.46,3)
    for y in (.22,.44,.74,1.08,1.27,1.46):
        beam(0,y,s*.74,2,.048,.095,3)
    for i in range(-8,9):
        beam(i*.135,.22,s*.92,.122,.056,.39,3)
    for i in range(-3,4):
        beam(i*.25,.99,s*.83,.237,.37,.036,4 if i else 5)
    for i in range(-10,10):
        for j in range(4):
            def roof(k,l,dy=0):
                return k*.13,2.24-.87*l/4+.13*(l/4)**2+.13*(k/10)**6+dy,s*l*.3
            face(0 if i%2 else 2,roof(i,j),roof(i,j+1),roof(i+1,j+1),roof(i+1,j))
            face(2,roof(i,j,.022),roof(i,j+1,.022),roof(i+.21,j+1,.022),roof(i+.21,j,.022))
        face(3,roof(i,4),roof(i+1,4),roof(i+1,4,-.085),roof(i,4,-.085))
    for j in range(9):beam(s*1.01,1.43+j*.084,0,.09,.09,1.41-j*.152,3)
    beam(s*.81,.82,.962,.126,.31,.141,5)
beam(0,2.24,0,2.73,.125,.165,2)
for i in range(3):beam(0,.061*i,1.34-.14*i,.83,.082,.18,0)
m=bpy.data.meshes.new("Machiya")
m.from_pydata(V,[],F)
bpy.context.collection.objects.link(bpy.data.objects.new(m.name,m))
palette=['#544b50','#fedfa3','#2c3542','#723e29','#234559','#c6482c']
for col in palette:
    mat=bpy.data.materials.new(col)
    mat.diffuse_color=tuple((int(col[i:i+2],16)/255)**2.2 for i in (1,3,5))+(1,)
    m.materials.append(mat)
data=[]
for p,c in zip(m.polygons,C):
    p.material_index=c
    data.append([c]+[[round(x,3),round(z,3),round(-y,3)] for x,y,z in (m.vertices[i].co for i in p.vertices)])
with open(os.path.join(os.path.dirname(__file__),'machiya.json'),'w') as f:json.dump([palette,data],f,separators=(',',':'))
