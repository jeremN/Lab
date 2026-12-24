"""blender -b -P models/emergence/aerogares.py"""
import bpy,bmesh,json
from pathlib import Path
from math import sin,cos,tau
bpy.ops.wm.read_factory_settings(use_empty=True)
library={}
colors=['213847','e3e6dc','32728b','83eaff','659746','f08b32','82969c','b9673c','214c71','d7c7aa','497638']
for c in colors:
    m=bpy.data.materials.new(c)
    m.diffuse_color=tuple((v/255)**2.2 for v in bytes.fromhex(c))+(1,)
def stack(x,y,w,d,levels,n=16,turn=0):
    base=len(vs)
    for i,(z,r,s) in enumerate(levels):
        for j in range(n):
            t=(j+.5)*tau/n
            a=w*r*cos(t);b=d*r*sin(t)
            vs.append((x+a*cos(turn)-b*sin(turn),y+a*sin(turn)+b*cos(turn),z))
            if i:
                u=base+n*(i-1)+j;v=base+n*(i-1)+(j+1)%n
                faces.append((u,v,v+n,u+n));slots.append(s)
    faces.extend([tuple(reversed(range(base,base+n))),tuple(range(len(vs)-n,len(vs)))])
    slots.extend([0,s])
def beam(x,y,z,w,d,h,s,t=0):
    stack(x,y,w*.707,d*.707,[(z,1,s),(z+h,1,s)],4,t)
for i,name in enumerate(['belvedere','portique','raffinerie','taxi']):
    vs=[];faces=[];slots=[]
    if i<3:
        stack(0,0,466,412,[(0,1,0),(41,1,6),(55,.95,1),(102,.86,2),(118,.88,1)])
        for j in range(10):
            t=j*tau/10
            beam(385*cos(t),341*sin(t),51,46,22,63,5,t)
    if i==0:
        stack(0,0,226,196,[(118,1,0),(192,.82,1),(585,.69,2),(628,.88,0),(702,1.9,1),(726,1.94,5),(739,1.82,0),(795,1.72,2),(812,1.76,1),(875,1.38,1),(910,.9,6),(910,.62,0),(977,.58,2),(988,.59,1)],24)
        for j in range(12):
            t=j*tau/12
            beam(170*cos(t),148*sin(t),132,42,18,506,1 if j%3 else 5,t)
            beam(381*cos(t),332*sin(t),737,24,17,62,6,t)
        for j in range(5):beam(74+j*22,12,900,10,10,112-j*19,0)
        for j in range(3):stack(0,0,235,205,[(226+j*111,1,6),(241+j*111,1,6)])
    if i==1:
        for s in [-1,1]:
            x=280*s
            stack(x,0,142,245,[(118,1,0),(202,.91,1),(718,.71,2),(793,.82,5),(841,.8,1)],8)
            for k in [-1,1]:
                beam(x,168*k,120,54,49,672,1)
                beam(x,192*k,342,17,8,399,3)
            for j in range(6):beam(x,0,227+78*j,247,406,12,6)
        for z in (354,707):
            beam(0,0,z,687,242,73,0)
            beam(0,0,z+24,652,250,42,2)
            beam(0,0,z+66,715,284,21,5)
        stack(-134,0,146,152,[(777,1,0),(922,.68,1),(943,.66,5)])
        for x in [-310,-232,-197]:beam(x,12,814,12,12,184,6)
    if i==2:
        for j,(x,y,r,h) in enumerate([(-171,72,211,938),(171,95,147,703),(52,-190,128,484)]):
            stack(x,y,r,r,[(115,.83,6),(h-257,.76,0),(h-228,.95,5),(h-72,.89,9),(h-57,.89,5),(h,.52,1),(h+6,.45,8)])
            for l in range(4):stack(x,y,r,r,[(170+l*(h-380)/4,.83,6),(189+l*(h-380)/4,.83,6)],12)
            for k in range(8):
                t=k*tau/8
                beam(x+.79*r*cos(t),y+.79*r*sin(t),119,32,28,h-343,7,t)
    if i==3:
        stack(0,0,481,233,[(194,.66,0),(404,1,5),(564,.94,1),(722,.61,2),(776,.45,1)],10)
        for s in [-1,1]:
            beam(0,s*301,312,356,223,174,6)
            stack(0,s*339,167,137,[(151,.72,3),(273,1,0),(582,1,5),(611,.88,0)],10)
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(vs,[],faces)
    assert not mesh.validate()
    for c in colors:mesh.materials.append(bpy.data.materials[c])
    for p,s in zip(mesh.polygons,slots):p.material_index=s
    mesh.calc_loop_triangles()
    ob=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(ob)
    ob.location.x=i*1150
    library[name]=[[round(k) for x,y,z in vs for k in (x,z,-y)],[k for t in mesh.loop_triangles for k in (*t.vertices,t.material_index)]]
Path('labs/emergence/aerogares.js').write_text('// models/emergence/aerogares.py\nexport const aero='+json.dumps(library,separators=(',',':'))+'\n')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(Path(__file__).with_name('Aerogares.blend')),compress=True)
