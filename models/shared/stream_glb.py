"""Export named, single-mesh, local-space GLBs with KTX2 atlas data."""
import gzip
import io
import json
from pathlib import Path
import struct
import sys
import tempfile
import zlib

import bpy
from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
from export_glb import atlas, map_faces


def ktx2(image, srgb):
    """KTX 2.0, Vulkan R8G8B8A8, one level with ZLIB supercompression."""
    rgba = image.convert('RGBA').tobytes()
    data = zlib.compress(rgba, 9)
    # Khronos basic data format descriptor. RGBA alpha is always linear.
    dfd = struct.pack('<IIHH4B4B8B', 92, 0, 2, 88, 1, 1, 2 if srgb else 1, 0,
                      0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0)
    for channel, index in enumerate([0, 1, 2, 31 if srgb else 15]):
        dfd += struct.pack('<HBBIII', channel * 8, 7, index, 0, 0, 255)
    header = b'\xabKTX 20\xbb\r\n\x1a\n' + struct.pack(
        '<13I2Q', 43 if srgb else 37, 1, image.width, image.height,
        0, 0, 1, 1, 3, 104, len(dfd), 0, 0, 0, 0)
    return header + struct.pack('<3Q', 104 + len(dfd), len(data), len(rgba)) + dfd + data


def package(raw, offset):
    """Retain standard PNG fallback for external glTF viewers."""
    size = struct.unpack_from('<I', raw, 12)[0]
    doc = json.loads(raw[20:20+size])
    binary = bytearray(raw[28+size:])
    assert len(doc['meshes']) == len(doc['meshes'][0]['primitives']) == 1
    doc['meshes'][0]['extras'] = {'labOffsetY': offset}
    pbr = doc['materials'][0]['pbrMetallicRoughness']
    for name in ['baseColorTexture', 'metallicRoughnessTexture']:
        texture = doc['textures'][pbr[name]['index']]
        img = doc['images'][texture['source']]
        view = doc['bufferViews'][img['bufferView']]
        start = view.get('byteOffset', 0)
        source = Image.open(io.BytesIO(binary[start:start+view['byteLength']]))
        packed = ktx2(source, name == 'baseColorTexture')
        texture['extras'] = {'labKTX2': len(doc['bufferViews'])}
        doc['bufferViews'].append(dict(buffer=0, byteOffset=len(binary), byteLength=len(packed)))
        binary += packed
        binary += bytes(-len(binary) % 4)
    doc['buffers'][0]['byteLength'] = len(binary)
    meta = json.dumps(doc, separators=(',', ':')).encode()
    meta += b' ' * (-len(meta) % 4)
    data = struct.pack('<4sIII4s', b'glTF', 2, 28+len(meta)+len(binary), len(meta), b'JSON')
    data += meta + struct.pack('<I4s', len(binary), b'BIN\0') + binary
    return gzip.compress(data, compresslevel=9, mtime=0)


def export_piece(obj, path, offset):
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    slots = {}
    for face in obj.data.polygons:
        material = obj.material_slots[face.material_index].material if obj.material_slots else None
        slots.setdefault(material, len(slots))
    side = 1
    while side * side < len(slots):
        side *= 2
    map_faces(obj, slots, side, atlas(list(slots), side))
    with tempfile.TemporaryDirectory() as tmp:
        target = Path(tmp) / 'piece.glb'
        bpy.ops.export_scene.gltf(
            filepath=str(target), export_format='GLB', use_selection=True,
            export_apply=True, export_animations=False, export_yup=True)
        path.write_bytes(package(target.read_bytes(), offset))


if __name__ == '__main__':
    if not bpy.app.background:
        raise RuntimeError('Utiliser le mode batch -b')
    folder, shift, *names = sys.argv[sys.argv.index('--')+1:]
    Path(folder).mkdir(parents=True, exist_ok=True)
    for name in names:
        export_piece(bpy.data.objects[name], Path(folder)/(name+'.glb.gz'), float(shift))
