"""blender -b -t 2 -P models/sillage/dominion.py from the repository root."""
import bpy, json, math
from mathutils import Vector
from pathlib import Path
out=Path('labs/sillage')
for name in ['titan']:
 bpy.ops.wm.read_factory_settings(use_empty=True)
 groups={}
 def plate(tag,mat,xy,z,h,b=.032):
  n=len(xy)
  v=[(x,y,z+d) for d in [-h/2,h/2] for x,y in xy]
  faces=[list(reversed(range(n))),list(range(n,n*2))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
  m=bpy.data.meshes.new(tag);m.from_pydata(v,[],faces);m.update()
  obj=bpy.data.objects.new(tag,m);bpy.context.collection.objects.link(obj)
  if name=='titan' and h<1.1:
   groups.setdefault((tag,mat),[]).append(obj)
   return
  mod=obj.modifiers.new('Chanfrein','BEVEL');mod.width=min(h*.24,b);mod.segments=2
  groups.setdefault((tag,mat),[]).append(obj)
 def bar(tag,m,x,y,z,w,l,h):
  plate(tag,m,[(x+w*i*.5,y+l*j*.5) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]],z,h)
 def column(tag,m,x,y,z,r,h):
  plate(tag,m,[(x+r*math.cos(i*math.pi/6),y+r*math.sin(i*math.pi/6)) for i in range(12)],z,h)
 def shell(tag,mat,stations,bevel=.022):
  # Loft octagonal frames along the keel. Each station defines the actual
  # chines and deck edge, not a stack of horizontal slabs.
  verts=[];faces=[]
  for j,(y,x,z,w,h) in enumerate(stations):
   for u,v in [(-.68,-1),(.68,-1),(1,-.46),(1,.42),(.66,1),(-.66,1),(-1,.42),(-1,-.46)]:
    verts.append((x+w*u,y,z+h*v))
   if j:
    for k in range(8):
     a=(j-1)*8+k;b=(j-1)*8+(k+1)%8
     faces.append((a,a+8,b+8,b))
  faces.extend([tuple(range(8)),tuple(range(len(verts)-1,len(verts)-9,-1))])
  mesh=bpy.data.meshes.new(tag);mesh.from_pydata(verts,[],faces);mesh.update()
  obj=bpy.data.objects.new(tag,mesh);bpy.context.collection.objects.link(obj)
  mod=obj.modifiers.new('Biseau','BEVEL');mod.width=bevel;mod.segments=2
  groups.setdefault((tag,mat),[]).append(obj)
 def skin(tag,sections,materials,bevel=.012,closed=False):
  # Stitch matching contour loops. Preserve the returns inside lips and cavities.
  n=len(sections[0])
  verts=[v for loop in sections for v in loop]
  faces=[];colors=[]
  for j in range(len(sections) if closed else len(sections)-1):
   for k in range(n):
    a=j*n+k;b=j*n+(k+1)%n
    faces.append((a,(a+n)%len(verts),(b+n)%len(verts),b))
    colors.append(materials(j,k))
  if not closed:
   faces.extend([tuple(range(n)),tuple(range(len(verts)-1,len(verts)-n-1,-1))])
   colors.extend([0,0])
  mesh=bpy.data.meshes.new(tag);mesh.from_pydata(verts,[],faces)
  for face,mat in zip(mesh.polygons,colors):face.material_index=mat
  import bmesh
  bm=bmesh.new();bm.from_mesh(mesh)
  bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
  bm.to_mesh(mesh);bm.free();mesh.update()
  obj=bpy.data.objects.new(tag,mesh);bpy.context.collection.objects.link(obj)
  if bevel:
   mod=obj.modifiers.new('Congés','BEVEL');mod.width=bevel;mod.segments=2
   mod.limit_method='ANGLE';mod.angle_limit=.38;mod.harden_normals=True
  groups.setdefault((tag,-1),[]).append(obj)
 def drive(x,y,z,r):
  rings=[(.76,.71),(.42,1.02),(.26,1.04),(.21,.89),(-.13,.84),(-.23,.99),(-.34,.99),(-.37,.68),(-.59,.67),(-1.37,1),(-1.55,1.02),(-1.55,.86),(-1.24,.78),(-.61,.46)]
  skin('engine',[[(x+w*r*math.cos(i*math.pi/10),y+d*r,z+w*r*math.sin(i*math.pi/10))
                   for i in range(20)] for d,w in rings],
       lambda j,k:[0,5,2,0,5,2,5,0,5 if k%4 else 0,2,0,5,3][j],0)
 if name=='titan':
  # One of 24 sectors. One Blender unit is 60 metres. The hub is empty.
  def band(r,z,w,h,m,a=-.13,b=.13):
   profile=[(r-w,z-h),(r+w,z-h),(r+w,z+h),(r-w,z+h)]
   skin('arc',[[(x*math.cos(t),x*math.sin(t),v) for x,v in profile]
     for t in [a+(b-a)*i/6 for i in range(7)]],lambda j,k:m,0)
  band(33,0,2.38,.67,0)
  band(33,-1.03,1.67,.43,5)
  for z in (-.58,.58):
   band(33,z,2.73,.11,5)
   for r in (30.26,35.74):band(r,z,.032,.066,6)
  for r in (30.46,35.56):
   for j in range(6):
    a=-.128+.043*j
    band(r,.02,.22,.33,1 if j%3==0 else 5,a,a+.038)
    band(r+(-.24 if r<33 else .24),.03,.024,.035,3,a,a+.028)
  for i in range(9):
   y=(i-4)*.91
   for j in range(4):
    x=31.4+j*1.1-y*y/66
    h=.12+.09*((i*7+j*3)%5)
    bar('arc',5 if j%2 else 4,x,y,.63+h/2,1.01,.85,h)
    bar('arc',0,x,y,.65+h,.73,.47,.06)
    bar('arc',6 if j==1 else 3,x,y+.14,.7+h,.48,.045,.032)
  # Hammerhead transfer pier. Triangulated undercarriage, inset launch throat.
  shell('pier',0,[(-1.61,26.8,0,4,.43),(-1.21,26.8,0,5.21,.87),(1.21,26.8,0,5.21,.87),(1.61,26.8,0,4,.43)])
  for s in (-1,1):
   bar('pier',5,26.92,s*1.22,.81,10.4,.51,.28)
   for j in range(12):
    bar('pier',2 if j%4 else 6,22+j*.78,s*1.23,.99,.59,.19,.09)
    bar('pier',3,22+j*.78,s*.86,.894,.26,.058,.043)
  for j in range(6):bar('pier',5,22.45+j*1.38,0,.892,1.31,1.46,.04)
  # Tapered service pylon and projecting control gallery.
  def mast(z,x,w,l):
   return [(x+u*w,l*v,z) for u,v in [(-1,-.6),(-.58,-1),(.62,-1),(1,-.6),(1,.6),(.6,1),(-.58,1),(-1,.6)]]
  skin('tower',[mast(*f) for f in [(0,33,1.91,2.43),(2,33,1.46,2),(4,33.2,.88,1.2),(9,33.2,.72,1.05),(11,33,.52,.79),(15.1,33,.32,.49)]],lambda j,k:0 if k%2 else 5,.052)
  for i in range(8):
   z=3.12+i*.87
   bar('tower',1 if i%4==0 else 5,32.36,0,z,.47,1.94,.76)
   bar('tower',3,32.1,0,z,.061,1.46,.065)
  for s in (-1,1):
   bar('tower',2,33,s*1.16,6.35,.18,.19,9.43)
   for i in range(10):bar('tower',0,33,s*1.16,2.88+i*.74,.6,.44,.17)
  skin('tower',[mast(*f) for f in [(9.91,32.6,.89,1.26),(10.7,32.4,1.64,1.72),(10.93,32.4,1.66,1.7),(11.09,32.4,1.56,1.68),(11.4,32.4,1.74,1.79),(11.51,32.4,1.41,1.46)]],lambda j,k:[0,1,3,5,4][j],.023)
  for i in range(5):
   h=1.9+(i*7)%5
   column('tower',5,33,(i-2)*.21,14+h/2,.078,h)
   column('tower',6,33,(i-2)*.21,14+h,.089,.15)
  # Hinged clamps are exported in pivot-local coordinates.
  shell('clamp',5,[(-.16,.19,0,.39,.18),(-.12,.19,.39,.31,.16),(.12,.19,.39,.31,.16),(.16,.19,0,.39,.18)])
  bar('clamp',2,.42,0,.41,.42,.26,.16)
  bar('clamp',3,.55,0,.52,.16,.12,.064)
 graph=bpy.context.evaluated_depsgraph_get()
 data=[]
 for (tag,mat),objs in groups.items():
  vertices=[];indices=[]
  for obj in objs:
   m=obj.evaluated_get(graph).data;m.calc_loop_triangles()
   if mat==-1:
    # Compact each material's indexed triangle set independently.
    for slot in sorted(set(f.material_index for f in m.loop_triangles)):
     remap={}
     ids=[remap.setdefault(v,len(remap)) for f in m.loop_triangles if f.material_index==slot for v in f.vertices]
     data.append([tag,slot,[round(c,4) for v in remap for c in m.vertices[v].co],ids])
    continue
   offset=len(vertices)//3
   vertices.extend(round(v,4) for p in m.vertices for v in p.co)
   indices.extend(i+offset for f in m.loop_triangles for i in f.vertices)
  if indices:data.append([tag,mat,vertices,indices])
 # Retain destructible parts for Dominion and moving groups for Titan.
 batches={}
 for tag,mat,vertices,indices in data:
  _,_,verts,ids=batches.setdefault((tag,mat),[tag,mat,[],[]])
  offset=len(verts)//3
  verts.extend(vertices);ids.extend(i+offset for i in indices)
 data=list(batches.values())
 (out/(name+'.json')).write_text(json.dumps(data,separators=(',',':')))

# The combat series has its own modular shipyard.
exec(Path('models/sillage/series.py').read_text())

# Keep the prototype meshes in sync with their editable Blender sources.
import sys
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path('models/sillage').resolve()))
import series,prototypes
for name,build in [('isthme',prototypes.carrier),('vesper',prototypes.crescent)]:
 bpy.ops.wm.read_factory_settings(use_empty=True)
 series.name=name
 series.engines=[]
 series.parts.clear()
 build()
 series.export(name)
