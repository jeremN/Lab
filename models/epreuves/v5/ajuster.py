# Round the Cupid's bow and show a shallower band of enamel at the smile apex.
for name in ['Mica • cage','Arcade']:
 for v in D.objects[name].data.shape_keys.key_blocks['Joie'].data:
  x,y,z=v.co
  if y<-.48 and -.97<z<-.39:
   v.co.z+=.028*gauss(x,0,.112)*gauss(z,-.62,.096)
   if name=='Arcade':v.co.z+=.038-.016*(x/.188)**2
if R:
 for o in S.objects:
  if o.name.startswith('Iris'):
   nt=o.active_material.node_tree
   bs=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED')
   src=next(n for n in nt.nodes if n.type=='TEX_IMAGE')
   mix=nt.nodes.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY'
   mix.inputs[0].default_value=1;mix.inputs[2].default_value=(1.68,1.05,.34,1)
   nt.links.new(src.outputs[0],mix.inputs[1]);nt.links.new(mix.outputs[0],bs.inputs['Base Color'])
  if o.name.startswith(('Béret',)):
   remap(o,lambda x,y,z:(x,y-.126*gauss(y,-.91,.37)*gauss(z,.94,.24),z))
 for s in [-1,1]:
  for j in range(4):
   x=210+22*s*j
   lock([(210+s*15,66,.649),(x-9,94,.95),(x+18,134,.961-.015*j*j),(x+6,170+9*cos(j*4+s),.815-.015*j*j)],15,3,shine=.41)
  for j in range(4):
   line([(210+s*67,108,.64),(210+s*(166-j*7),229,.80),(210+s*167,331,.681),(210+s*105,286,.726)],.004,ink[j])
else:
 for s in [-1,1]:
  for j in range(3):
   lock([(210+s*(113+j*6),45,.179),(210+s*(170-j*3),73,.442),(210+s*120,123,.493),(210+s*(85+j*2),102,.266)],4+j,3+j%2)
  for j in range(6):
   line([(210+s*(31+j),76,.703),(210+s*(75+j*3),100,.799),(210+s*(30+j*4),166,.879),(210+s*(84-j*2),207,.68)],.0027,wheat[j])
