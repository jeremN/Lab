"""From repo root: blender -b --python-exit-code 1 -P models/sillage/salve_blend.py
Keep the production mesh in quads. The viewport palette stands in for WebGL.
"""
import bpy
import sys
from pathlib import Path

here=Path(__file__).resolve().parent
sys.dont_write_bytecode=True
sys.path.insert(0,str(here))
import series
bpy.ops.wm.read_factory_settings(use_empty=True)
series.name="salve"
series.engines=[]
series.sockets["salve"]=[]
series.salve_a()
series.export('salve')
palette=[]
for label,color in [('Graphite',0x202126),('Vermillon',0xab3822),('Cuivre',0x96643b),
                    ('Ambre',0xffd998),('Ivoire',0xcac7bf),('Acier',0x5a595b)]:
    mat=bpy.data.materials.new(label)
    mat.diffuse_color=tuple((((color>>n)&255)/255)**2.2 for n in (16,8,0))+(1,)
    mat.metallic=.34 if label=='Ivoire' else .7
    mat.roughness=.42
    palette.append(mat)
bounds=[corner[1] for o in bpy.data.objects for corner in o.bound_box]
length=max(bounds)-min(bounds)
for (tag,m,bevel),obj in zip(series.parts,list(bpy.context.collection.objects),strict=True):
    assert obj.name.split('.')[0]==tag
    obj.data.materials.append(palette[m])
    obj.name=tag+' · '+palette[m].name+(' · chanfreins' if bevel else '')
    obj.scale=(216/length,)*3
concept=bpy.data.images.load(str(here.parents[1]/'labs/sillage/concepts/salve.png'))
concept.use_fake_user=True
concept.pack()
concept.filepath='//../../labs/sillage/concepts/salve.png'
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        space=area.spaces.active
        space.shading.color_type='MATERIAL'
        space.shading.show_cavity=True
        space.overlay.show_overlays=False
        space.region_3d.view_distance=305
        from mathutils import Vector
        space.region_3d.view_rotation=Vector((.79,-.67,-.44)).to_track_quat('-Z','Y')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(here/'salve.blend'),compress=True)
