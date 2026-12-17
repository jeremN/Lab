import bpy, struct
from mathutils import Vector
from pathlib import Path

# Static triangle stream in model space. Signed plate IDs keep the damage map.
deps=bpy.context.evaluated_depsgraph_get()
name=Path(bpy.data.filepath).stem.lower()
assert name in ('rempart','zenith')
target=Path(__file__).resolve().parents[2]/'labs/sillage'/(name+'.bin')
tmp=target.with_suffix('.tmp')
plates=[]
with tmp.open('wb') as out:
    for obj in bpy.context.scene.objects:
        if obj.type!='MESH' or obj.get('cutter'):continue
        if obj.get('armor',0):plates.append(obj['armor'])
        model=obj.evaluated_get(deps)
        mesh=model.to_mesh()
        mesh.calc_loop_triangles()
        coords=[tuple(round(x*16000) for x in obj.matrix_world @ v.co) for v in mesh.vertices]
        def solid(tri):
            a,b,c=(Vector(coords[i]) for i in tri.vertices)
            return (a-b).cross(c-b).length_squared>0
        tris=[tri for tri in mesh.loop_triangles if solid(tri)]
        out.write(struct.pack('<bHH',obj.get('armor',0),len(coords),len(tris)))
        for xyz in coords:
            out.write(struct.pack('<3h',*xyz))
        for tri in tris:
            out.write(struct.pack('<3HB',*tri.vertices,tri.material_index))
        model.to_mesh_clear()
assert sorted(plates)==[i for i in range(-6,7) if i]
tmp.replace(target)
