"""blender -b models/sillage/ecarlate-c.blend --python-exit-code 1 -P tests/ecarlate_lance.py"""
import bpy
from mathutils import Vector

scene=bpy.context.scene
objects=list(scene.objects)
assert any(i.packed_file and 'ecarlate-c' in i.name for i in bpy.data.images)
assert all(o.data.materials[0].use_nodes for o in objects)
bounds=[(o.matrix_world@Vector(c)).y for o in objects for c in o.bound_box]
assert abs(max(bounds)-min(bounds)-448)<.01

# Verify actual lateral sight lines on the finished geometry, including the
# reveal between consecutive fins, and check that the exhaust booms stay split.
deps=bpy.context.evaluated_depsgraph_get()
def depth(sign,q,z):
    hit,point,_,_,obj,_=scene.ray_cast(deps,Vector((sign*80,435.5-q,z))*(448/811),Vector((-sign,0,0)))
    if not hit:return 0,''
    return point.x*sign*811/448,obj.name

for sign,side in ((-1,'bâbord'),(1,'tribord')):
    for z,bank in ((34,'Dorsal'),(-34,'Ventral')):
        for i in range(32):
            q=641+i*4.18
            fin,name=depth(sign,q,z)
            assert name.startswith('engine:'+bank+' '+side),(q,name)
            if i<31 and (i+1)%8:
                back,_=depth(sign,q+2.09,z)
                assert fin-back>2,(side,z,i,fin,back)
            assert depth(sign,q,0)[0]==0
    assert depth(sign,57,100)[0]<depth(sign,144,100)[0]
print('128 fins, 4 banks, blade taper and 448 m length OK')
