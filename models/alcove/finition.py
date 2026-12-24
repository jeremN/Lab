"""Edge-preserving Cycles night pass for Blender builds without OpenImageDenoise."""
from pathlib import Path
import bpy
p=Path(__file__).resolve().parents[2]/'labs/alcove/veille.webp'
sc=bpy.context.scene
sc.render.engine='CYCLES'
sc.cycles.samples=1
sc.cycles.use_denoising=False
sc.use_nodes=True
tree=sc.node_tree
tree.nodes.clear()
source=tree.nodes.new('CompositorNodeImage')
source.image=bpy.data.images.load(str(p))
sc.render.resolution_x,sc.render.resolution_y=source.image.size
sc.render.resolution_percentage=100
sc.view_settings.view_transform='Standard'
node=tree.nodes.new('CompositorNodeBilateralblur')
node.iterations=2
node.sigma_color=.186
node.sigma_space=2.2
tree.links.new(source.outputs[0],node.inputs[0])
guide=tree.nodes.new('CompositorNodeBlur')
guide.filter_type='GAUSS'
guide.size_x=guide.size_y=3
tree.links.new(source.outputs[0],guide.inputs[0])
tree.links.new(guide.outputs[0],node.inputs[1])
tree.links.new(node.outputs[0],tree.nodes.new('CompositorNodeComposite').inputs[0])
sc.render.image_settings.file_format='WEBP'
sc.render.image_settings.quality=93
sc.render.filepath=str(p)
bpy.ops.render.render(write_still=True)
