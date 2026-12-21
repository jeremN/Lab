"""blender -b -t 2 -P models/sillage/dominion.py from the repository root."""
import bpy, json, math
from mathutils import Vector
from pathlib import Path
out=Path('labs/sillage')
for corvette in [False,True]:
 bpy.ops.wm.read_factory_settings(use_empty=True)
 groups={}
 def plate(tag,mat,xy,z,h,b=.032):
  n=len(xy)
  v=[(x,y,z+d) for d in [-h/2,h/2] for x,y in xy]
  faces=[list(reversed(range(n))),list(range(n,n*2))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
  m=bpy.data.meshes.new(tag);m.from_pydata(v,[],faces);m.update()
  obj=bpy.data.objects.new(tag,m);bpy.context.collection.objects.link(obj)
  mod=obj.modifiers.new('Chanfrein','BEVEL');mod.width=min(h*.24,b);mod.segments=2
  groups.setdefault((tag,mat),[]).append(obj)
 def bar(tag,m,x,y,z,w,l,h):
  plate(tag,m,[(x+w*i*.5,y+l*j*.5) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]],z,h)
 def column(tag,m,x,y,z,r,h):
  plate(tag,m,[(x+r*math.cos(i*math.pi/6),y+r*math.sin(i*math.pi/6)) for i in range(12)],z,h)
 def bell(x,r,depth):
  # Revolve a double-walled flared nozzle around the drive axis.
  rings=[(0,.64),(.18,.86),(.26,.65),(.83,1),(.94,1.04),(1,1.04),(1,.89),(.86,.87),(.21,.49)]
  vertices=[];faces=[]
  for j,(d,width) in enumerate(rings):
   for k in range(16):
    a=math.pi*k/8
    vertices.append((x+r*width*math.cos(a),-3.52-depth*d,r*width*math.sin(a)))
    if j:
     i=(j-1)*16+k;n=(j-1)*16+(k+1)%16
     faces.append((i,n,n+16,i+16))
  mesh=bpy.data.meshes.new('Divergent');mesh.from_pydata(vertices,[],faces);mesh.update()
  obj=bpy.data.objects.new('Divergent',mesh);bpy.context.collection.objects.link(obj)
  groups.setdefault(('engine',0),[]).append(obj)
  bar('engine',3,x,-3.52-depth*.26,0,r*.98,.045,r*.98)
 end=3.1 if corvette else 6
 plate('core',0,[(-1.3,-3),(1.3,-3),(1.5,-1),(.2,end),(-.2,end),(-1.5,-1)],0,.6)
 for i in range(14):
  bar('core',2 if i%4==0 else 0,0,-2.7+.35*i,.4,1.8-i*.076,.27,.25)
 for s in [-1,1]:
  tag='port' if s<0 else 'starboard'
  for i in range(3):
   y=-3+i*(end+3)/3;l=(end+3)/3
   w=(3-i)*.65+.24
   xy=[(.24,y+.08),(w-.35,y+.08),(w+.15,y+.55),(w-.48,y+l-.06),(.24,y+l-.06)]
   for j in [-1,1]:
    plate(tag,1,[(s*x,a) for x,a in xy][::s],j*(.57-i*.06),.32,.06)
    bar(tag,2,s*.32,y+l*.5,j*(.745-i*.06),.048,l-.22,.05)
    for k in range(4):
     bar(tag,0,s*.57,y+.27+k*.13,j*(.74-i*.06),.27,.065,.045)
  for i in range(3):
   x=s*(.38+i*.57)
   bar('engine',0,x,-3.05,0,.49,1.01,.76)
   bar('engine',2,x,-3.56,0,.53,.13,.8)
   bell(x,.265,(.81 if corvette else 1.15)-i*.12)
   for j in range(3):
    bar('engine',2 if j==0 else 0,x,-3.09-j*.12,.415,.32,.052,.086)
  # Recessed inspection hatches and thermal louvres on the shoulders.
  for j in range(2):
   y=-1.24+j*(1.15 if corvette else 1.85)
   x=1.2-j*.34
   plate(tag,0,[(s*a,b) for a,b in [(x-.23,y-.3),(x+.16,y-.3),(x+.24,y-.18),(x+.24,y+.28),(x-.23,y+.28)]][::s],.755-j*.065,.078)
   for k in range(4):bar(tag,2 if k==0 else 1,s*x,y-.18+k*.12,.811-j*.065,.36,.065,.044)
  if not corvette:
   for j in range(7):
    bar(tag,0,s*2.26,-2.16+j*.235,.71,.44,.142,.085)
   bar(tag,3,s*2.23,-.52,.7,.25,.07,.07)
  for k in range(4):
   x=s*(1.64+.16*k)
   bar('core',2,x,-1.45,0,.15,1.8,.26)
  if corvette:
   for i in range(5):
    bar(tag,0,s*2.08,-2.3+i*.82,0,.94,.74,1.25)
    for j in range(2):
     column(tag,2,s*(1.89+.38*j),-2.3+i*.82,.64,.17,.1)
     column(tag,3,s*(1.89+.38*j),-2.3+i*.82,.7,.11,.08)
  else:
   plate(tag,1,[(s*x,y) for x,y in [(2,-2.8),(2.65,-2.3),(2.5,-.4),(2,1.4)]][::s],.24,.86)
   for i in range(2):
    x=s*(1.4-i*.44);y=-2+i*2.45
    column(tag,0,x,y,.81,.39,.2)
    column(tag,2,x,y,.92,.3,.09)
    column(tag,1,x,y,1,.27,.19)
    for j in [-1,1]:bar(tag,0,x+.11*j,y+.38,1.06,.09,.91,.09)
 for i in range(5 if not corvette else 2):
  bar('bridge',1 if i%2==0 else 0,0,-1.68-i*.1,.85+i*.27,.94-i*.14,1.21-i*.14,.33)
  bar('bridge',3,0,-1.06-i*.03,.88+i*.27,.56-i*.1,.04,.055)
 if not corvette:
  for i in range(5):column('bridge',2,i*.14-.28,-2.25,2,.048,2-abs(i-2)*.55)
  bar('gun',0,0,3.55,.61,.32,6,.35)
  for i in range(12):bar('gun',2 if i%3==0 else 3,0,1.1+i*.46,.61,.36,.115,.39)
 graph=bpy.context.evaluated_depsgraph_get()
 data=[]
 for (tag,mat),objs in groups.items():
  vertices=[];indices=[]
  for obj in objs:
   m=obj.evaluated_get(graph).data;m.calc_loop_triangles()
   offset=len(vertices)//3
   vertices.extend(round(v,4) for p in m.vertices for v in p.co)
   indices.extend(i+offset for f in m.loop_triangles for i in f.vertices)
  data.append([tag,mat,vertices,indices])
 (out/('salve.json' if corvette else 'ecarlate.json')).write_text(json.dumps(data,separators=(',',':')))
