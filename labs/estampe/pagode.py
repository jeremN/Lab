"""blender -b -t 2 -P pagode.py. Export one facade with a curved tiled roof."""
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
beam(0,-.28,.6,2.4,.51,1.2,0)
for i in range(4):
    beam(0,-.15,1.7-i*.15,.83,.11+i*.09,.18,0)
for n in range(3):
    s=1-.18*n
    y=.23+1.42*n
    beam(0,y,.56*s,2.24*s,.1,1.12*s,1)
    beam(0,y+.1,.75*s,1.52*s,.78,.04,2)
    for i in range(-6,7):
        beam(i*.13*s,y+.08,.79*s,.08 if i%3==0 else .024,.83,.08,1)
        if i%2==0:beam(i*.17*s,y+.09,1.07*s,.043,.29,.042,3)
        if i%3==0:
            beam(i*.16*s,y+.72,.91*s,.13,.09,.38,3)
            beam(i*.16*s,y+.81,.91*s,.21,.08,.56,1)
    for j in (.21,.37):beam(0,y+j,1.07*s,s*2.19,.04,.05,3)
    for j in (.25,.66):beam(0,y+j,.79*s,s*1.6,.035,.06,1)
    def roof(i,j,lift=0):
        u=i/9
        v=j/5
        d=s*(1.49-1.29*v)
        return u*d,y+.87+.66*v*v+.24*u**4*(1-v)+lift,d
    for i in range(-9,9):
        for j in range(5):
            face(4+(i%3==1),roof(i,j),roof(i+1,j),roof(i+1,j+1),roof(i,j+1))
            face(0,roof(i,j,.022),roof(i+.1,j,.022),roof(i+.1,j+1,.022),roof(i,j+1,.022))
        face(3,roof(i,0,-.07),roof(i+1,0,-.07),roof(i+1,0),roof(i,0))
for i in range(9):beam(0,4.52+i*.085,0,.24-i*.023,.058,.24-i*.023,3)
beam(0,4.5,0,.038,1,.038,1)
m=bpy.data.meshes.new("Hikari")
m.from_pydata(V,[],F)
bpy.context.collection.objects.link(bpy.data.objects.new(m.name,m))
palette=['#777682','#582938','#ffca68','#be4928','#223544','#364660']
for col in palette:
    mat=bpy.data.materials.new(col)
    mat.diffuse_color=tuple((int(col[i:i+2],16)/255)**2.2 for i in (1,3,5))+(1,)
    m.materials.append(mat)
data=[]
for p,c in zip(m.polygons,C):
    p.material_index=c
    data.append([c]+[[round(x,3),round(z,3),round(-y,3)] for x,y,z in (m.vertices[i].co for i in p.vertices)])
with open(os.path.join(os.path.dirname(__file__),'pagode.json'),'w') as f:json.dump([palette,data],f,separators=(',',':'))
