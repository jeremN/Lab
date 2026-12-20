"""Exercise a grounded assembly, a suspended part and a penetrating part."""
import json
from pathlib import Path
import subprocess
import tempfile

root = Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as tmp:
    path = Path(tmp)/'audit.json'
    fixture = """
import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
for name,position in [('base',(0,0,1)), ('upper',(0,0,3)), ('bolt',(.2,.3,4.5)), ('loose',(8,0,4))]:
    bpy.ops.mesh.primitive_cube_add(location=position)
    bpy.context.object.name=name
"""
    subprocess.run(['blender','-b','--factory-startup','--python-exit-code','1',
                    '--python-expr',fixture,'-P',str(root/'models/shared/audit_mesh.py'),
                    '--',str(path),'--scene'],check=True)
    data = json.loads(path.read_text())['scene']
    assert data['floating'] == ['loose#0'], data
    assert len(data['contacts']) == 1 and set(data['contacts'][0]) == {'bolt#0','upper#0'}, data
