"""From repo root: blender -b --python-exit-code 1 -P models/sillage/salve_blend.py
Append -- isthme or -- vesper for the prototypes, -- salve-b for the B-406 or -- salve-c for C-218 or -- ecarlate / -- ecarlate-b / -- ecarlate-c / -- ecarlate-ii-a / -- ecarlate-ii-b / -- ecarlate-ii-c for the cruisers. Keep the production mesh in quads. The viewport palette stands in for WebGL.
"""
import bpy
import sys
from pathlib import Path

here=Path(__file__).resolve().parent
sys.dont_write_bytecode=True
sys.path.insert(0,str(here))
import series,prototypes,furtif
bpy.ops.wm.read_factory_settings(use_empty=True)
model=sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else 'salve'
build={'vesper':furtif.build,'palan':furtif.palan,'isthme':prototypes.carrier,'salve':series.salve_a,'salve-b':series.salve_b,'salve-c':series.salve_c,'ecarlate':series.cruiser,'ecarlate-b':series.dock_cruiser,'ecarlate-c':series.lance,'ecarlate-ii-a':series.flagship,'ecarlate-ii-b':series.chisel,'ecarlate-ii-c':series.cleaver}[model]
series.name=model
series.engines=[]
series.sockets[model]=[]
build()
series.export(model)
palette=[]
# Match the hangar base coats. WebGL adds its own clearance and wear maps.
for label,color,metal,rough in [
        ('Graphite',0x19191c,.61,.48),('Vermillon',0x842e24,.13,.53),
        ('Cuivre',0xa47643,.82,.33),('Ambre',0xffbb60,0,.4),
        ('Ivoire',0xc0ad98,.13,.53),('Acier',0x474344,.68,.32)]:
    if model.startswith('ecarlate'):color=[0x202126,0x862321,0x96643b,0xffd998,0xaea391,0x5a595b][len(palette)]
    if model=='ecarlate-ii-b' and label=='Ambre':color=0xe69643
    if model=='ecarlate-c' and label=='Cuivre':color,metal=0xdc8248,.62
    if model=='ecarlate-b' and label=='Cuivre':label,color,metal='Jaune chantier',0xffb21c,.24
    if model=="palan":color=[0x192331,0xe68b22,0xae5734,0xb5fff7,0xeee0bc,0x526074][len(palette)]
    if model=='vesper':color=[0x101324,0x27304f,0xcb7450,0x70fff3,0xaca7c8,0x514b74][len(palette)]
    if model=='isthme':color=[0x121921,0x17606b,0xb78653,0xffdc9f,0xbab4a8,0x576379][len(palette)]
    mat=bpy.data.materials.new(label)
    def linear(channel):
        v=channel/255
        return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
    mat.diffuse_color=tuple(linear((color>>n)&255) for n in (16,8,0))+(1,)
    mat.metallic=metal
    mat.roughness=rough
    mat.use_nodes=True
    bsdf=mat.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value=mat.diffuse_color
    bsdf.inputs['Metallic'].default_value=metal
    bsdf.inputs['Roughness'].default_value=rough
    if label=='Ambre':
        bsdf.inputs['Emission Color'].default_value=mat.diffuse_color
        bsdf.inputs['Emission Strength'].default_value=2.5
    palette.append(mat)
bounds=[corner[1] for o in bpy.data.objects for corner in o.bound_box]
length=max(bounds)-min(bounds)
for (tag,m,bevel),obj in zip(series.parts,list(bpy.context.collection.objects),strict=True):
    assert obj.name.split('.')[0]==tag
    obj.data.materials.append(palette[m])
    obj.name=tag+' · '+palette[m].name+(' · chanfreins' if bevel else '')
    obj.scale=((336 if model=="palan" else 392 if model=='vesper' else 624 if model=='isthme' else 448 if model.startswith('ecarlate') else 216)/length,)*3
concept=bpy.data.images.load(str(here.parents[1]/f'labs/sillage/concepts/{model}.png'))
concept.use_fake_user=True
concept.pack()
concept.filepath=f'//../../labs/sillage/concepts/{model}.png'
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        space=area.spaces.active
        space.shading.color_type='MATERIAL'
        space.shading.show_cavity=True
        space.overlay.show_overlays=False
        space.region_3d.view_distance=630 if model.startswith('ecarlate') else 305
        from mathutils import Vector
        space.region_3d.view_rotation=Vector((.79,-.67,-.44)).to_track_quat('-Z','Y')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(here/f'{model}.blend'),compress=True)
