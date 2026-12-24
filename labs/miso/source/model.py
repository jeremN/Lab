"""blender -b -t 2 -P labs/miso/source/model.py
Cross sections in game coordinates (width, up, forward). Export two
corresponding poses for the runtime spine, plus reusable joint surfaces.
"""
import bpy, math, json
from pathlib import Path
from math import sin,cos,pi
out=Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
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
sit=[(3,-21,5,6),(6,-21,24,27),(13,-21,34,41),(25,-20,40,50),(41,-17,42,52),
 (57,-11,39,48),(72,-3,35,42),(87,7,30,34),(103,17,28,29),(119,24,25,24),(132,27,8,7)]
walk=[(66,-82,4,5),(66,-77,19,19),(66,-66,29,29),(66,-48,34,34),(64,-29,33,34),
 (63,-8,30,31),(65,13,31,32),(69,32,32,34),(76,46,29,31),(83,57,25,24),(88,67,9,10)]
loft('body',[(0,y,z,w,d,0) for y,z,w,d in sit],28,stand=[(0,y,z,w,d,pi/2) for y,z,w,d in walk])
joint=loft('joint',[(0,-cos(i*pi/10),0,sin(i*pi/10),sin(i*pi/10),0) for i in range(11)],14)
joint.hide_set(True)
(out/'mesh.js').write_text('export default '+json.dumps(data,separators=(',',':'))+'\n')
bpy.ops.wm.save_as_mainfile(filepath=str(out/'source'/'Miso.blend'),compress=True)
