"""blender -b -t 2 -P labs/miso/source/model.py
Cross sections in game coordinates (width, up, forward). Export two
corresponding poses for the runtime spine, plus reusable joint surfaces.
"""
import bpy, math, json
from pathlib import Path
from math import sin,cos,pi
out=Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
data={}
def loft(name,sections,n=24,offset=(0,0,0),stand=None):
    def points(rows):
        result=[]
        for x,y,z,width,depth,angle in rows:
            for i in range(n):
                t=i*2*pi/n
                d=depth*cos(t)
                result.append([round(v,3) for v in (x+width*sin(t),y-d*sin(angle),z+d*cos(angle))])
        return result
    vertices=points(sections)
    faces=[]
    for j in range(len(sections)-1):
        for i in range(n):
            a=j*n+i
            b=j*n+(i+1)%n
            faces.extend([(a,b,b+n),(a,b+n,a+n)])
    for i in range(1,n-1):
        a=len(vertices)-n
        faces.extend([(0,i+1,i),(a,a+i,a+i+1)])
    def coords(v):return [(x,-z,y) for x,y,z in v]
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(coords(vertices),[],faces)
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    obj.location=(offset[0],-offset[2],offset[1])
    record=dict(v=vertices,f=faces)
    if stand:
        obj.shape_key_add(name="Assis")
        key=obj.shape_key_add(name="Debout")
        record['walk']=points(stand)
        for k,pos in zip(key.data,coords(record['walk'])):k.co=pos
    for p in mesh.polygons:p.use_smooth=True
    data[name]=record
    return obj
loft('head',[(0,y,z,w,d,0) for y,z,w,d in [
 (-39,3,2,2),(-37,3,16,15),(-32,4,29,25),(-25,4,38,33),(-16,3,44,38),(-6,2,46,40),
 (5,0,46,40),(16,-1,44,38),(26,-2,40,33),(34,-3,32,25),(39,-4,20,16),(41,-4,2,2)]],36,(0,132,27))
ear=loft('ear',[(x,y,z,w,d,0) for x,y,z,w,d in [
 (24,1,0,21,24),(24,17,0,21,23),(24,31,-1,19,19),(25,45,-2,15,14),
 (26,59,-3,10,9),(27,71,-4,5,5),(27,75,-4,2,2),(27,76,-4,.3,.3)]],20,(0,132,27))
left=ear.copy();left.scale.x=-1;bpy.context.collection.objects.link(left)
sit=[(6,-23,6,9),(8,-24,20,24),(15,-23,32,35),(26,-20,38,44),(42,-17,39,48),
 (58,-11,37,44),(72,-3,35,42),(87,7,30,34),(103,17,28,29),(119,24,25,24),(132,27,8,7)]
walk=[(66,-81,5,6),(67,-77,17,17),(68,-66,28,28),(67,-48,32,33),(64,-29,33,34),
 (63,-8,30,31),(65,13,31,32),(69,32,32,34),(76,46,29,31),(83,57,25,24),(88,67,9,10)]
loft('body',[(0,y,z,w,d,0) for y,z,w,d in sit],28,stand=[(0,y,z,w,d,pi/2) for y,z,w,d in walk])
joint=loft('joint',[(0,-cos(i*pi/10),0,sin(i*pi/10),sin(i*pi/10),0) for i in range(11)],14)
joint.hide_set(True)
# Flat sole, full toe box, narrower wrist. Origin 9 units above the floor.
paw=loft('paw',[(0,h,z,w,d,0) for h,z,w,d in [
 (-9,3,6,8),(-8,4,10,12),(-5,5,11,14),(0,5,11.5,14),
 (4,4,11,12),(7,1,9,10),(10,0,7,7),(12,0,3,3)]],20,(14,9,28))
for x,z in [(-14,28),(-20,1),(20,1)]:
    other=paw.copy()
    other.location=(x,-z,9)
    bpy.context.collection.objects.link(other)
# Closed strap with rounded edges. The runtime fits it along the moving neck.
profile=[(30,-4),(31,-5),(33,-5),(34,-4),(34,4),(33,5),(31,5),(30,4)]
verts=[]
faces=[]
for i in range(40):
    a=2*pi*i/40
    for j,(r,h) in enumerate(profile):
        verts.append([round(r*sin(a),3),h,round(r*cos(a),3)])
        b=i*8+j
        c=i*8+(j+1)%8
        faces.extend([(b,c,(c+8)%320),(b,(c+8)%320,(b+8)%320)])
strap=bpy.data.meshes.new('collar')
strap.from_pydata([(x,-z,y) for x,y,z in verts],[],faces)
obj=bpy.data.objects.new('collar',strap)
obj.location=(0,-18,98)
obj.rotation_euler.x=-.24
bpy.context.collection.objects.link(obj)
data['collar']=dict(v=verts,f=faces)
(out/'mesh.js').write_text('export default '+json.dumps(data,separators=(',',':'))+'\n')
bpy.ops.wm.save_as_mainfile(filepath=str(out/'source'/'Miso.blend'),compress=True)
