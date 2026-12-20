"""Run an actual Blender glTF export on a procedural sphere in a temporary scene."""
from pathlib import Path
import gzip
import json
import struct
import subprocess
import tempfile


def validate(path):
    data = gzip.decompress(path.read_bytes())
    magic, version, length, size, kind = struct.unpack_from('<4sIII4s', data)
    assert magic == b'glTF' and version == 2 and length == len(data) and kind == b'JSON'
    scene = json.loads(data[20:20+size])
    assert len(scene['materials']) == 1 and len(scene['images']) == 2
    pbr = scene['materials'][0]['pbrMetallicRoughness']
    assert pbr['baseColorTexture']['index'] != pbr['metallicRoughnessTexture']['index']
    triangles = 0
    for mesh in scene['meshes']:
        for primitive in mesh['primitives']:
            assert 'TEXCOORD_0' in primitive['attributes']
            triangles += scene['accessors'][primitive['indices']]['count'] // 3
    return triangles


if __name__ == '__main__':
    root = Path(__file__).resolve().parents[1]
    with tempfile.TemporaryDirectory() as folder:
        subprocess.run(['blender', '-b', '--factory-startup', '--python-exit-code', '1',
                        '--python-expr', 'import bpy; bpy.ops.mesh.primitive_uv_sphere_add()',
                        '-P', str(root/'models/shared/export_glb.py'), '--', folder], check=True)
        low = validate(Path(folder)/'scene-low.glb.gz')
        high = validate(Path(folder)/'scene-high.glb.gz')
        assert 0 < low < high, (low, high)
        print(f'{high} triangles en haute qualité et {low} en basse qualité')
