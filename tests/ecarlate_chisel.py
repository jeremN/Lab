"""blender -b models/sillage/ecarlate-ii-b.blend --python-exit-code 1 -P tests/ecarlate_chisel.py"""
import bpy
from mathutils import Vector

scene=bpy.context.scene
assert any(i.packed_file and 'ecarlate-ii-b' in i.name for i in bpy.data.images)
bounds=[(o.matrix_world@Vector(c)).y for o in scene.objects for c in o.bound_box]
assert abs(max(bounds)-min(bounds)-448)<.01
unit=448/872
deps=bpy.context.evaluated_depsgraph_get()
def ray(origin,direction):
    hit,point,_,_,obj,_=scene.ray_cast(deps,Vector(origin)*unit,Vector(direction))
    assert hit,origin
    return point/unit,obj.name

for s in (-1,1):
    for x in (8,21):
        nose=[445-ray((s*x,500,z),(0,-1,0))[0].y for z in (29,4,-18)]
        assert nose[0]<23 and nose[0]+16<nose[1]<nose[2]-10,nose
    for z in (74,98):
        # Each belt must be visible from outside, and its visor must project beyond it.
        def side(q,h):return ray((s*160,445-q,h),(-s,0,0))
        panes=[side(q,z) for q in range(678,720)]
        visible=[s*v.x for v,n in panes if 'Pont' in n and 'Ambre' in n]
        assert len(visible)>13,(z,len(visible))
        assert s*side(698,83 if z==74 else 105)[0].x>max(visible)+2
print('448 m, inclined bow, four exposed window bands and overhangs OK')
