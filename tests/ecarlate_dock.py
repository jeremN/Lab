"""blender -b models/sillage/ecarlate-b.blend --python-exit-code 1 -P tests/ecarlate_dock.py"""
import bpy
from mathutils import Vector

scene=bpy.context.scene
objects=list(scene.objects)
assert any(i.packed_file and 'ecarlate-b' in i.name for i in bpy.data.images)
assert all(o.data.materials[0].use_nodes for o in objects)
bounds=[(o.matrix_world@Vector(c)).y for o in objects for c in o.bound_box]
assert abs(max(bounds)-min(bounds)-448)<.01

# Measure on the finished mesh, in the coordinates of the profile drawing.
scale=448/818
def vertices(part):
    points=[(o.matrix_world@v.co)/scale for o in objects
            if o.name.startswith('port:'+part+' ') for v in o.data.vertices]
    assert points,part
    return [(v.x,432-v.y,v.z) for v in points]

for part in ('Atelier','Portique','Grue','Berceau'):vertices(part)
hook=vertices('Palan')
eye=vertices('Navette')
tip=min(hook,key=lambda p:p[2])
lug=max(eye,key=lambda p:p[2])
assert abs(tip[0]-lug[0])<1 and abs(tip[1]-lug[1])<1
# The hook goes through the eye without cutting into its rim.
assert -12<tip[2]<-10 and lug[2]>-9
from mathutils.bvhtree import BVHTree
deps=bpy.context.evaluated_depsgraph_get()
def meshes(part):
    return [BVHTree.FromObject(o,deps) for o in objects if o.name.startswith('port:'+part+' ')]
assert not any(a.overlap(b) for a in meshes('Palan') for b in meshes('Navette'))
outer=min(x for x,q,z in vertices('Passerelles') if 560<q<605 and z>0)
assert max(x for x,q,z in hook if z>10)<outer
# A lateral sight line into the unobstructed forward part of the bay must
# reach the internal workshop bulkhead rather than hit exterior armour.
hit,point,_,_,obj,_=scene.ray_cast(bpy.context.evaluated_depsgraph_get(),
    Vector((-160,432-494,-20))*scale,Vector((1,0,0)))
assert hit and obj.name.startswith('port:Atelier') and point.x/scale>-60
print('Dock OK',tip,lug,'bulkhead',point.x/scale)
