"""Rebuild editable UV preview, weighted loop normals and the game mesh."""
import bpy, struct, math
from mathutils import Vector
from pathlib import Path

name=Path(bpy.data.filepath).stem.lower()
scenery={'anneau','relais','convoi','epave','tuyere','panneau','breche','fer','carbone','silice'}
assert name in scenery or name in ('bastide','mante','cathedrale','dard','orque','milan','rempart','zenith','chrysalide','halo','alveole','cabestan','vigie','vigie-a','vigie-c','atlas','citadelle','foudre','epervier','basalte','etau','elingue','soute','nourrice','noria','spectre','prisme','fleche','essaim','drone')
target=Path(__file__).resolve().parents[2]/'labs/sillage'/(name+'.bin')
tmp=target.with_suffix('.tmp')
plates=[]
preview='UV • 12.2'
old=bpy.data.collections.get(preview)
if old:
    for obj in list(old.objects):
        mesh=obj.data
        bpy.data.objects.remove(obj,do_unlink=True)
        if not mesh.users:bpy.data.meshes.remove(mesh)
    bpy.data.collections.remove(old)
uvs=bpy.data.collections.new(preview)
bpy.context.scene.collection.children.link(uvs)
objects=[o for o in bpy.context.scene.objects if o.type=='MESH' and not o.get('cutter')]
for obj in objects:
    for p in obj.data.polygons:p.use_smooth=True
    for m in obj.modifiers:
        if m.type=='BEVEL':m.harden_normals=True
    mod=obj.modifiers.get('Normales pondérées') or obj.modifiers.new('Normales pondérées','WEIGHTED_NORMAL')
    mod.mode='FACE_AREA_WITH_ANGLE'
    mod.weight=65
    mod.keep_sharp=True
bpy.ops.object.select_all(action='DESELECT')
deps=bpy.context.evaluated_depsgraph_get()
# Unwrap the final surfaces, including bevels and cuts. Keep the original
# non-destructive modifier stacks separately from this baked UV collection.
for obj in objects:
    mesh=bpy.data.meshes.new_from_object(obj.evaluated_get(deps))
    part=bpy.data.objects.new('UV '+obj.name,mesh)
    part.matrix_world=obj.matrix_world
    part['armor']=obj.get('armor',0)
    uvs.objects.link(part)
    part.select_set(True)
    bpy.context.view_layer.objects.active=part
# Parts fixed to a common carriage share one motion in the runtime.
# Join evaluated copies only, keeping the editable pieces separate.
for plate in sorted({o['armor'] for o in uvs.objects if o['armor']}):
    members=[o for o in uvs.objects if o['armor']==plate]
    if len(members)<2:continue
    bpy.ops.object.select_all(action='DESELECT')
    for o in members:o.select_set(True)
    bpy.context.view_layer.objects.active=members[0]
    bpy.ops.object.join()
for part in uvs.objects:part.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(61),island_margin=.0012,area_weight=.35)
bpy.ops.object.mode_set(mode='OBJECT')
with tmp.open('wb') as out:
    out.write(b'S122')
    for part in uvs.objects:
        mesh=part.data
        mesh.calc_loop_triangles()
        if part['armor']:plates.append(part['armor'])
        coords=[tuple(round(x*16000) for x in part.matrix_world @ v.co) for v in mesh.vertices]
        uv=mesh.uv_layers.active.data
        normal_matrix=part.matrix_world.to_3x3().inverted().transposed()
        corners=mesh.corner_normals
        vertices={}
        tris=[]
        for tri in mesh.loop_triangles:
            a,b,c=(Vector(coords[i]) for i in tri.vertices)
            if (a-b).cross(c-b).length_squared==0:continue
            ids=[]
            for loop,i in zip(tri.loops,tri.vertices):
                normal=(normal_matrix @ corners[loop].vector).normalized()
                if not normal.length:normal=tri.normal
                vertex=(*coords[i],*(round(x*127) for x in normal),
                        *(round(min(1,max(0,x))*65535) for x in uv[loop].uv))
                ids.append(vertices.setdefault(vertex,len(vertices)))
            tris.append((*ids,tri.material_index))
        out.write(struct.pack('<bHH',part['armor'],len(vertices),len(tris)))
        for v in vertices:out.write(struct.pack('<3h3b2H',*v))
        for tri in tris:out.write(struct.pack('<3HB',*tri))
assert sorted(plates)==([] if name in scenery or name=='drone' else [i for i in range(-6,7) if i])
tmp.replace(target)
bpy.ops.object.select_all(action='DESELECT')
uvs.hide_viewport=uvs.hide_render=True
bpy.context.view_layer.objects.active=objects[0]
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=bpy.data.filepath,compress=True)
