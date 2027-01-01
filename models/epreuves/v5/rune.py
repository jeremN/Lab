# Assemble a second portrait around the shared expression topology.
for o in list(S.objects):
 if o.name.startswith(('Mesh_','Mica ·','Atelier')):D.objects.remove(o,do_unlink=True)
 elif o.name.startswith('Iris'):
  nt=o.active_material.node_tree
  bs=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED')
  mix=nt.nodes.new('ShaderNodeHueSaturation')
  mix.inputs['Hue'].default_value=.765
  src=bs.inputs['Base Color'].links[0].from_socket
  nt.links.new(src,mix.inputs['Color']);nt.links.new(mix.outputs[0],bs.inputs['Base Color'])
 elif o.name.startswith('Sourcil'):o.active_material.diffuse_color=(.044,.013,.022,1)
navy=palette('Velours',[(.014,.009,.023),(.027,.019,.049),(.058,.04,.087),(.088,.063,.12)])
wine=palette('Grenat',[(.109,.021,.022),(.257,.044,.035),(.351,.063,.052),(.478,.109,.089)])
ivory=mat('Batiste',(.85,.648,.418))
rim=mat('Cuivre bruni',(.188,.082,.043),.5)
emerald=mat('Jade',(.012,.129,.083),.38)
def loft(name,profile,m,fold=.0,shift=lambda a,t:0):
 v=[];f=[];K=96
 for j,(z,x,y,d) in enumerate(profile):
  t=j/(len(profile)-1)
  for i in range(K):
   a=tau*i/K;r=1+fold*(sin(9*a+t*3)+.38*sin(17*a-t*6))
   v.append((x*sin(a)*r,d-y*cos(a)*r,z+shift(a,t)))
   if j:
    l=j*K+i;h=j*K+(i+1)%K;f.append((l-K,h-K,h,l))
 o=mesh(name,v,f,[m]);sub=o.modifiers.new('Galbe','SUBSURF');sub.levels=1;sub.render_levels=2
 return o
def oval(name,c,w,h,depth,m,r=.008):
 return tube(name,lambda t:c+Vector((w*cos(tau*t),depth*cos(tau*t),h*sin(tau*t))),r,m,80,8)
loft('Carré de soie',[(.87,.53,.52,.06),(.62,.85,.77,.13),(.23,.94,.64,.31),(-.49,.918,.62,.44),(-1.45,1.19,.66,.48),(-2.51,1.64,.72,.44)],ink[1],.049)
loft('Calotte',[(1.11,.03,.03,.09),(.99,.52,.56,.08),(.76,.78,.85,.062),(.48,.86,.89,.06),(.18,.83,.856,.069),(.115,.797,.817,.076)],ink[2],.013)
for s in [-1,1]:
 for j in range(13):
  a=j/12;h=rng.uniform(-.12,.12)
  lock([(210+s*45,84,.58),(210+s*(68+a*46),127,.69-a*.57),(210+s*(85+24*a),289,.542-a*.64),(210+s*(58+99*a),387+h*181,.721-a*.7),(210+s*(95+109*a),537,.82-a*.42)],14+rng.random()*5,2+j%3,shine=.63)
 for j in range(5):
  lock([(210+s*(41+j*5),86,.68),(210+s*(96-j*4),157,.7),(210+s*(58+j*4),294,.59),(210+s*(69+j*3),420,1.38),(210+s*(123+j*4),515,1.30)],11,2+j%2,shine=.34)
 for j in range(4):
  line([(210+s*48,92,.64),(210+s*(163-j*7),195,.76),(210+s*157,367,.4),(210+s*(108+j*9),287,.34)],.0036,ink[j+1])
 for j in range(8):
  u=(j+.37)/8
  x=u*76;end=180-14*sin(pi*u)+7*u**6+rng.uniform(-3,4)-4*s
  lock([(207+s*x*.47,54,.59),(206+s*x*.99,71,.94),(210+s*(x+6),119,.958-u*u*.22),(210+s*x-3+5*sin(j),end,.796-u*u*.205)],19,2+j%3,shine=.53)
  line([(208+s*x*.63,68,.79),(211+s*x,99,.95),(210+s*(x-6),end+11,.817-u*u*.21)],.004,ink[0])
 # Pantoscopic copper rims with raised temples.
 c=Vector((s*.322,-.83,-.189))
 oval('Monture',c,.284,.231,s*.047,rim,.011)
 oval('Filet',c+Vector((0,-.007,0)),.284,.231,s*.047,gold,.003)
 tube('Branche',lambda t:bez([Vector((s*.6,-.783,-.115)),Vector((s*.763,-.693,-.06)),Vector((s*.757,-.21,-.135)),Vector((s*.728,-.08,-.264))],t),.014,rim)
tube('Pont',lambda t:Vector(((t-.5)*.11,-.856,-.169+.034*sin(pi*t))),.013,rim)
loft('Béret',[(.12,1.025,1.02,.08),(.12,1.136,1.1,.12),(.25,1.148,1.18,.086),(.49,1.164,1.137,.11),(.96,1.006,1,.083),(1.129,.686,.685,.065),(1.15,.061,.069,.061),(1.158,0,0,.06)],navy[2],.036,lambda a,t:(.775*cos(a)-.085*sin(a))*(1-t)**1.37)
def edge(a):
 return Vector((1.023*sin(a),.08-1.024*cos(a),.12+.775*cos(a)-.085*sin(a)))
tube('Biais',lambda t:edge(t*tau),.043,navy[0],128)
tube('Couture',lambda t:edge(t*tau)+Vector((0,-.039,.016)),.006,navy[3],128)
for j in range(3):lock([(293,88,-edge(.71).y+.13),(319,38+j*8,1.03),(357,17+j*8,.869),(394-j*19,14+j*6,.76)],10-j,2,wine)
line([(294,88,.997),(331,31,1.073),(389,16,.91)],.009,gold)
oval('Épingle',Vector((.651,-1.02,.71)),.069,.091,0,gold,.024)
loft('Chemisier',[(-2.7,.88,.79,.05),(-1.59,.839,.62,0),(-1.36,.456,.463,-.117),(-.974,.415,.439,-.12),(-.933,.382,.423,-.12)],ivory,.062,lambda a,t:-.229*gauss(cos(a),1,.039))
loft('Pèlerine',[(-2.8,1.898,1.08,.04),(-1.51,1.699,.989,.06),(-1.30,1.226,.746,.055),(-1.247,.58,.533,-.07),(-1.18,.443,.392,-.104)],wine[1],.05,lambda a,t:-.214*gauss(cos(a),1,.188))
for s in [-1,1]:
 for j in range(2):
  tube('Soutache',lambda t:Vector((s*(.12+1.12*t),-.784-.2*sin(t*pi/2)+.18*t,-1.473-.64*t-.055*j)),.012,gold)
oval('Serti',Vector((0,-.844,-1.488)),.14,.186,0,gold,.035)
b.ops.mesh.primitive_uv_sphere_add(location=(0,-.868,-1.488));o=b.context.object;o.scale=(.134,.064,.186);o.data.materials.append(emerald)
# pleated collar, brooch, engraved filigree
for s in [-1,1]:
 for j in range(3):
  tube('Revers plissé',lambda t:bez([Vector((s*(.057+.058*j),-.825,-1.45)),Vector((s*(.05+.1*j),-.674,-.88)),Vector((s*(.293+.04*j),-.531,-.906))],t),.014 if j else .028,ivory)
 tube('Boucle',lambda t:Vector((s*(.139+.168*sin(t*pi)),-.879+.036*sin(pi*t),-1.482+.081*cos(pi*t))),.021,gold)
 for j in range(11):
  t=j/12
  oval('Petite perle',Vector((s*(.12+1.12*t),-.784-.2*sin(t*pi/2)+.18*t,-1.501-.64*t)),.016,.014,0,gold,.009)
 for j in range(6):
  line([(210+s*(59+j*4),99,.67),(210+s*(131+j*6),235,.434),(210+s*(71+j*6),312,.702),(210+s*(145+j*4),382,.994)],.0037,ink[3])
 for j in [0,1,2]:
  lock([(210+s*(61+7*j),83,.58),(210+s*92,172,.668),(210+s*(59+j*8),344,1.01),(210+s*(90+21*j),482,1.33)],9,3+j%2,shine=.48)
for j in range(2):
 tube('Ganse',lambda t:edge(t*tau)+Vector((0,-.041,.033*j)),.009,navy[3],96)
for j in range(15):
 t=j/16
 line([(299+72*t,79-57*t,1.015),(301+72*t,74-57*t,1.027),(299+74*t,71-55*t,1.02)],.005,wine[3])
tube('Attache',lambda t:Vector((.65,-1.02+.32*t,.71)),.048,gold)
for s in [-1,1]:
 tube('Plaquette',lambda t:Vector((s*.062,-.85+.124*t,-.203-.052*t)),.008,rim)
# Light from brushed velvet
for m in navy+[emerald]:
 col=m.diffuse_color[:]
 m.use_nodes=True
 bs=m.node_tree.nodes.get('Principled BSDF')
 bs.inputs['Base Color'].default_value=col
 bs.inputs['Roughness'].default_value=.21 if m==emerald else .73
 bs.inputs['Sheen Weight'].default_value=.063 if m!=emerald else 0
 if m!=emerald:
  noise=m.node_tree.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=138
  bump=m.node_tree.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.28;bump.inputs['Distance'].default_value=.027
  m.node_tree.links.new(noise.outputs[0],bump.inputs['Height']);m.node_tree.links.new(bump.outputs[0],bs.inputs['Normal'])
