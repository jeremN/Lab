# Asymmetric hair part, tapered flyaways and polished glass.
if R:
 glass=mat('Cristal fumé',(.9,.91,1))
 glass.use_nodes=True
 bs=glass.node_tree.nodes.get('Principled BSDF')
 bs.inputs['Alpha'].default_value=.075
 bs.inputs['Roughness'].default_value=.145
 for s in [-1,1]:
  center=Vector((s*.322,-.83,-.189))
  vertices=[center+Vector((0,-.021,0))];faces=[]
  for j in range(1,9):
   t=j/8
   for i in range(64):
    a=tau*i/64
    vertices.append(center+Vector((.278*t*cos(a),.047*s*t*cos(a)-.021*(1-t*t),.226*t*sin(a))))
    k=1+(j-1)*64+i;h=1+(j-1)*64+(i+1)%64
    faces.append((0,k,h) if j==1 else (k-64,k,h,h-64))
  mesh('Verre',vertices,faces,[glass])
 # Close the sawtooth at the hairline, preserve gaps at the temples.
 for o in list(S.objects):
  if o.name.startswith('Ruban de cheveux') and min(v.co.z for v in o.data.vertices)>-.11:
   for v in o.data.vertices:
    x,y,z=v.co
    v.co.x+=.062*sin(x*5+.41)*gauss(z,.07,.29)
    v.co.z+=.021*sin(x*9)*gauss(z,.07,.24)
 for j in range(9):
  x=172+j*10
  line([(x+20,77,.812),(x+18,125,.996),(x+8,162,.899),(x-4,164+12*sin(j*1.63),.855)],.003,ink[j%3])
else:
 for s in [-1,1]:
  for j in range(4):
   h=j*4
   lock([(206+s*h,83,.629),(209+s*(19+h),69,.734),(211+s*(15+h),117,.849),(209+s*(4+h),135+17*sin(j+.7*s),.816)],4+j,3+j%2)
  for j in range(9):
   h=j*2
   line([(210+s*107,51+h,.253),(210+s*(70+h),52,.451),(210+s*(126+h),152,.535),(210+s*148,92-h,.273)],.0027,wheat[j%5])
 for o in S.objects:
  if o.name.startswith('Atelier • Anneau'):
   o.scale.z=1.09
for o in S.objects:
 if o.name.startswith('Cils'):
  remap(o,lambda x,y,z:(x,y-.002,z+.002*sin(x*9)))
exec(open('meches.py').read())
b.ops.wm.save_as_mainfile(filepath='/tmp/'+who+'5.blend',compress=True)
