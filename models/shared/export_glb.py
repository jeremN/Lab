"""Batch only. blender -b city.blend --python-exit-code 1 -P models/shared/export_glb.py -- /tmp/models"""
import gzip
import math
from pathlib import Path
import sys
import tempfile
import random

import bpy


def atlas(materials, side):
    """Two deterministic maps. ORM = occlusion, roughness, metallic."""
    tile = 32
    width = side * tile
    rng = random.Random(31)
    paint, orm = [], []
    for y in range(width):
        stripe = rng.uniform(-.03, .03)
        for x in range(width):
            slot = (y // tile) * side + x // tile
            mat = materials[min(slot, len(materials)-1)]
            rough = mat.roughness if mat else .65
            metal = mat.metallic if mat else 0
            rgb = mat.diffuse_color[:3] if mat else (.6, .6, .6)
            grain = rng.uniform(-.05, .05) + stripe
            paint.extend([min(1, v*(1+grain)) for v in rgb] + [1])
            orm.extend([1, min(1, max(0, rough-grain)), metal, 1])

    material = bpy.data.materials.new('Lab · Atlas')
    material.use_nodes = True
    tree = material.node_tree
    bsdf = tree.nodes.get('Principled BSDF')

    def raster(name, data, space):
        image = bpy.data.images.new(name, width=width, height=width, alpha=False)
        image.colorspace_settings.name = space
        image.pixels.foreach_set(data)
        image.update()
        image.pack()
        node = tree.nodes.new('ShaderNodeTexImage')
        node.image = image
        return node.outputs['Color']

    tree.links.new(raster('Albedo', paint, 'sRGB'), bsdf.inputs['Base Color'])
    channels = tree.nodes.new('ShaderNodeSeparateColor')
    tree.links.new(raster('ORM', orm, 'Non-Color'), channels.inputs[0])
    tree.links.new(channels.outputs['Green'], bsdf.inputs['Roughness'])
    tree.links.new(channels.outputs['Blue'], bsdf.inputs['Metallic'])
    return material


def map_faces(obj, slots, side, material):
    # Project each face along its dominant normal. A 4px inset keeps bilinear
    # filtering off neighbouring palette colours at working distances.
    mesh = obj.data
    if mesh.users > 1:
        mesh = obj.data = mesh.copy()
    # Original UVs would cause extra UV channels and duplicate glTF materials.
    while mesh.uv_layers:
        mesh.uv_layers.remove(mesh.uv_layers[0])
    uv = mesh.uv_layers.new(name='Lab')
    mesh.uv_layers.active = uv
    uv.active_render = True
    for face in mesh.polygons:
        index = face.material_index
        source = obj.material_slots[index].material if index < len(obj.material_slots) else None
        slot = slots[source]
        axis = max(range(3), key=lambda k: abs(face.normal[k]))
        a, b = (axis+1) % 3, (axis+2) % 3
        coords = [mesh.vertices[v].co for v in face.vertices]
        x, y = min(p[a] for p in coords), min(p[b] for p in coords)
        scale = .75 / max(max(p[a]-x, p[b]-y) for p in coords) if face.area > 0 else 0
        for loop, p in zip(face.loop_indices, coords):
            uv.data[loop].uv = ((slot % side + .125 + (p[a]-x)*scale)/side,
                                (slot // side + .125 + (p[b]-y)*scale)/side)
    mesh.materials.clear()
    mesh.materials.append(material)
    mesh.update()


def export(folder):
    objects = [o for o in bpy.context.scene.objects if o.type == 'MESH' and o.data.polygons]
    if not objects:
        raise ValueError('Aucun maillage dans cette scène')
    slots = {}
    for obj in objects:
        for entry in obj.material_slots:
            slots.setdefault(entry.material, len(slots))
        if not obj.material_slots:
            slots.setdefault(None, len(slots))
    side = math.ceil(math.sqrt(len(slots)))
    material = atlas(list(slots), side)
    for obj in objects:
        map_faces(obj, slots, side, material)

    folder.mkdir(parents=True, exist_ok=True)
    name = Path(bpy.data.filepath).stem or 'scene'
    with tempfile.TemporaryDirectory() as tmp:
        for level in ('high', 'low'):
            if level == 'low':
                for obj in objects:
                    if len(obj.data.polygons) >= 96:
                        simplify = obj.modifiers.new('Lab LOD', 'DECIMATE')
                        simplify.ratio = .45
            target = Path(tmp) / (name + '-' + level + '.glb')
            status = bpy.ops.export_scene.gltf(
                filepath=str(target), export_format='GLB', export_apply=True,
                export_image_format='AUTO', export_animations=False,
                export_yup=True, export_materials='EXPORT')
            if 'FINISHED' not in status:
                raise RuntimeError('Échec export glTF')
            data = target.read_bytes()
            packed = gzip.compress(data, compresslevel=9, mtime=0)
            (folder / (target.name + '.gz')).write_bytes(packed)
            print(target.name, len(data), '->', len(packed))


if __name__ == '__main__':
    if not bpy.app.background:
        raise RuntimeError('Utiliser le mode batch -b pour préserver la scène ouverte')
    export(Path(sys.argv[sys.argv.index('--')+1]))
