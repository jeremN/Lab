"""blender -b models/sillage/ecarlate-ii-a.blend --python-exit-code 1 -P tests/ecarlate_prow.py"""
import bpy
from mathutils import Vector

scene=bpy.context.scene
assert any(i.packed_file and 'ecarlate-ii-a' in i.name for i in bpy.data.images)
bounds=[(o.matrix_world@Vector(c)).y for o in scene.objects for c in o.bound_box]
length=max(bounds)-min(bounds)
assert abs(length-448)<.1,length
deps=bpy.context.evaluated_depsgraph_get()
unit=448/818

def probe(s,q,z):
    hit,point,_,_,obj,_=scene.ray_cast(deps,Vector((s*90,436-q,z))*unit,Vector((-s,0,0)))
    assert hit,(s,q,z)
    return point.x*s/unit,obj.name

for s,side in ((-1,'port'),(1,'starboard')):
    for z,label in ((26.5,'haut'),(-26.5,'bas')):
        for q in (73,89,101):
            ram,name=probe(s,q,z)
            assert name.startswith(side+':Vérin '+label),name
            frame,_=probe(s,q,z+15)
            recess,_=probe(s,q,z+7)
            assert ram>recess+3 and -1<frame-ram<5,(s,q,z,frame,ram,recess)
    assert probe(s,48,0)[0]<probe(s,120,0)[0]<probe(s,186,0)[0]
print('4 exposed actuators, taper and 448 m length OK')
