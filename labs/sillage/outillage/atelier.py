"""Run from labs/sillage with Blender --background --factory-startup --python outillage/atelier.py -- BUILD_ROOT."""
import bpy,sys,struct,addon_utils,mathutils
from pathlib import Path
root=Path(sys.argv[sys.argv.index('--')+1]).resolve()
sys.path.insert(0,str(root))
scene=bpy.context.scene
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete()
scene.render.engine='CYCLES'
scene.cycles.samples=6
scene.render.resolution_x=1440
scene.render.resolution_y=810
data=Path('rempart.bin').read_bytes()
assert data[:4]==b'S122'
offset=4
# The Blender bench uses the same service channels as WebGL.
atlas=bpy.data.images.load(str(Path('rempart-service.webp').resolve()))
atlas.colorspace_settings.name='Non-Color';atlas.pack()
materials=[]
for i,col in enumerate(['282d32','707984','c7bfae','495b5c','b84f26','bb844d','1a2025','acb7bd','ffd287','b5e3ff','123e56']):
    m=bpy.data.materials.new(str(i));m.use_nodes=True
    shader=m.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value=[(n/255)**2.2 for n in bytes.fromhex(col)]+[1.]
    shader.inputs['Metallic'].default_value=.29 if i in (2,3,4) else .75
    shader.inputs['Roughness'].default_value=.47 if i in (2,3,4) else .32
    if i<8:
        nodes=m.node_tree.nodes;link=m.node_tree.links.new
        tex=nodes.new('ShaderNodeTexImage');tex.image=atlas;tex.location=(-980,60)
        split=nodes.new('ShaderNodeSeparateColor');split.location=(-660,70)
        link(tex.outputs[0],split.inputs[0])
        def mix(a,b,f,x,y):
            node=nodes.new('ShaderNodeMixRGB');node.location=x,y
            link(f,node.inputs[0])
            if isinstance(a,tuple):node.inputs[1].default_value=a
            else:link(a,node.inputs[1])
            node.inputs[2].default_value=b
            return node.outputs[0]
        c=tuple(shader.inputs['Base Color'].default_value)
        clean=mix(c,(.36,.34,.31,1),split.outputs[2],-445,430)
        stained=mix(clean,(.027,.023,.021,1),split.outputs[1],-235,430)
        link(stained,shader.inputs['Base Color'])
        r=mix((.57,.57,.57,1),(.2,.2,.2,1),split.outputs[2],-440,150)
        link(r,shader.inputs['Roughness'])
        bump=nodes.new('ShaderNodeBump');bump.location=(-240,-180)
        bump.inputs['Distance'].default_value=.0009
        link(split.outputs[0],bump.inputs['Height']);link(bump.outputs[0],shader.inputs['Normal'])
    materials.append(m)
while offset<len(data):
    section,n,l=struct.unpack_from('<bHH',data,offset);offset+=5
    points=list(struct.iter_unpack('<3h3b2H',data[offset:offset+13*n]));offset+=13*n
    faces=list(struct.iter_unpack('<3HB',data[offset:offset+7*l]));offset+=7*l
    mesh=bpy.data.meshes.new('Plaque %d'%section)
    mesh.from_pydata([tuple(a/16000 for a in v[:3]) for v in points],[],[f[:3] for f in faces]);mesh.update()
    obj=bpy.data.objects.new(mesh.name,mesh);scene.collection.objects.link(obj)
    for m in materials:mesh.materials.append(m)
    uv=mesh.uv_layers.new()
    for f,poly in zip(faces,mesh.polygons):poly.material_index=f[3]
    for loop in mesh.loops:
        a,b=points[loop.vertex_index][-2:]
        uv.data[loop.index].uv=(a/65535,1-b/65535)
for name,loc,power,color in [('Soleil',(1,-2,5),430,(1,.85,.69)),('Liseré',(-1,3,1),315,(.35,.67,1)),('Réflexion',(-2,-3,.2),90,(1,.64,.43))]:
    bpy.ops.object.light_add(type='AREA',location=loc)
    ob=bpy.context.object;ob.name=name;ob.data.energy=power;ob.data.color=color
    ob.data.shape='RECTANGLE';ob.data.size=4;ob.data.size_y=.5
    ob.rotation_euler=(-ob.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(3.4,-5.2,3.2))
scene.camera=bpy.context.object
scene.camera.rotation_euler=(-scene.camera.location).to_track_quat('-Z','Y').to_euler()
addon_utils.enable('gaffer',default_set=True)
import gaffer
gaffer.functions.refresh_light_list(scene)
print('Gaffer',scene.gaf_props.Lights)
bpy.ops.wm.save_as_mainfile(filepath=str(root/'Rempart.blend'))
