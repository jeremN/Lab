"""Run inside Blender with one of the three .blend files loaded."""
from pathlib import Path
import bpy
from mathutils import Vector

name=Path(bpy.data.filepath).stem
scene=bpy.context.scene
target,stations,origin={'isthme':(624,840.5,420),'vesper':(392,790,395),
                        'ecarlate-ii-c':(448,870,435)}[name]
assert any(name in i.name and i.packed_file for i in bpy.data.images)
bounds=[(o.matrix_world@Vector(c)).y for o in scene.objects for c in o.bound_box]
assert abs(max(bounds)-min(bounds)-target)<.01
unit=target/stations
deps=bpy.context.evaluated_depsgraph_get()
def ray(x,q,z,axis):
    hit,point,_,_,obj,_=scene.ray_cast(deps,Vector((x,origin-q,z))*unit,Vector(axis))
    if not hit:return None
    return point/unit,obj.name

for s in (-1,1):
    if name=='isthme':
        assert not ray(0,320,500,(0,0,-1))
        for z in (-25,25):
            for q in (357,474,590):
                hit=ray(250*s,q,z,(-s,0,0))
                assert hit and abs(hit[0].x)<125,hit
        jets=[(s*88,z) for z in (-30,30)]
    elif name=='vesper':
        for q in (455,505,555):assert not ray(s*20,q,500,(0,0,-1))
        assert 'Suspension' in ray(s*100,505,500,(0,0,-1))[1]
        jets=[(s*117,0)]
    else:
        assert not ray(s*250,808,-132,(-s,0,0))
        jets=[(s*27,z) for z in (-192,-72)]
    for x,z in jets:
        hit=ray(x,1000,z,(0,1,0))
        assert hit and 'Ambre' in hit[1],(x,z,hit)
print(name,'OK')
