"""Blender 4.3: blender -b -t 4 -P forge.py -- 0 1 2 3
Axes X bow, Y starboard, Z crown. Each unit spans the nominal ship size.
Two LODs, quantized positions, split normals, palette and actuator per vertex."""
import bpy,bmesh,sys,os,gzip,struct,random
from math import sin,cos,pi,sqrt
from mathutils import Vector
from pathlib import Path
root=Path(__file__).resolve().parent
names=['Obelisque','Oracle','Cathedrale','Couronne']
colors=['564f49','877567','c7b9a2','241e1b','100f10','8f6440','fcb65a','44332a','988269','e0d4bd','e9d8a1','393635']
bpy.ops.wm.read_factory_settings(use_empty=True)
mats=[]
for i,h in enumerate(colors):
 m=bpy.data.materials.new(name='Metal %02d'%i)
 m.diffuse_color=(*(int(h[j:j+2],16)/255 for j in (0,2,4)),1)
 m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF')
 p.inputs['Base Color'].default_value=m.diffuse_color
 p.inputs['Metallic'].default_value=.38
 p.inputs['Roughness'].default_value=.51
 if i in (6,10):
  p.inputs['Emission Color'].default_value=m.diffuse_color
  p.inputs['Emission Strength'].default_value=4
 mats.append(m)
def solid(rings,paint,closed=False):
 n=len(rings[0]);i=len(V)
 for r in rings: V.extend(r)
 for a in range(len(rings)-1+closed):
  u=i+a*n;v=i+(a+1)%len(rings)*n
  for j in range(n):
   k=(j+1)%n
   F.append(([u+j,u+k,v+k,v+j],paint(a,j) if callable(paint) else paint))
 if not closed:
  F.append((list(reversed(range(i,i+n))),paint(0,0) if callable(paint) else paint))
  F.append((list(range(len(V)-n,len(V))),paint(len(rings)-1,0) if callable(paint) else paint))
def box(x,y,z,a,b,c,col,angle=0):
 u,v=cos(angle),sin(angle)
 solid([[(x+i*a*.5,y+j*b*.5*u-s*v,z+j*b*.5*v+s*u) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]] for s in (-c*.5,c*.5)],col)
def finish(label,edge=0,smooth=False,move=0):
 if not V:return
 mesh=bpy.data.meshes.new(label);mesh.from_pydata(V,[],[f for f,c in F])
 for m in mats:mesh.materials.append(m)
 for p,(_,col) in zip(mesh.polygons,F):p.material_index=col;p.use_smooth=smooth
 bm=bmesh.new();bm.from_mesh(mesh)
 bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);bm.to_mesh(mesh);bm.free()
 o=bpy.data.objects.new(label,mesh);collection.objects.link(o);o['actuator']=move
 if edge and not low:
  b=o.modifiers.new('Chanfrein','BEVEL');b.width=edge;b.segments=3;b.limit_method='ANGLE';b.angle_limit=.32;b.harden_normals=True
  w=o.modifiers.new('Normales','WEIGHTED_NORMAL');w.keep_sharp=True
 V.clear();F.clear()
def export(k):
 dg=bpy.context.evaluated_depsgraph_get();idx=[];verts={}
 for o in collection.objects:
  m=o.evaluated_get(dg).data
  coords=[tuple(round(v*30000) for v in p.co) for p in m.vertices]
  normals=[tuple(round(x*127) for x in a.vector) for a in m.corner_normals]
  for t in m.loop_triangles:
   for j in t.loops:
    p=(*coords[m.loops[j].vertex_index],*normals[j],t.material_index,o['actuator'])
    idx.append(verts.setdefault(p,len(verts)))
 data=struct.pack('<II',len(verts),len(idx))+b''.join(struct.pack('<hhhbbbBB',*v) for v in verts)+struct.pack('<%dI'%len(idx),*idx)
 # Bake short-range ambient visibility in object space for the indirect pass.
 from mathutils.bvhtree import BVHTree
 points=[Vector(v[:3])/30000 for v in verts]
 tree=BVHTree.FromPolygons(points,[idx[i:i+3] for i in range(0,len(idx),3)],all_triangles=True)
 def ao(v,p):
  if v[6] in (6,10) or low:return 255
  n=Vector(v[3:6]).normalized()
  t=n.orthogonal().normalized()
  b=n.cross(t)
  total=0
  for i in range(16):
   r=sqrt((i+.5)/16)
   ray=t*(r*cos(i*2.39996))+b*(r*sin(i*2.39996))+n*sqrt(1-r*r)
   d=tree.ray_cast(p+n*.00016,ray,.088)[3]
   if d is not None:total+=1-d/.088
  return round(255-211*total/16)
 data+=bytes(ao(v,p) for v,p in zip(verts,points))
 blob=gzip.compress(data,6,mtime=0)
 (root/(str(k)+('l' if low else '')+'.bin')).write_bytes(blob)
 print(names[k],low,len(idx)//3,len(blob))
def obelisque():
 # height, half breadth, bow, aft, cleft, shoulder chamfer
 ribs=[(-.5,.248,.251,-.069,.207,.04),(-.443,.28,.262,-.137,.19,.052),(-.25,.305,.247,-.164,.11,.058),(-.018,.348,.218,-.193,.032,.066),(.238,.37,.185,-.218,.023,.085),(.442,.362,.158,-.247,.021,.063),(.5,.304,.125,-.228,.021,.038)]
 for s in (-1,1):
  rings=[]
  for z,w,x,b,g,c in ribs:
   r=[(x,g),(x,w-c),(x-c*.9,w-.018),(x-c*1.7,w),(b+.056,w-.02),(b,w-.074),(b,.001),(b+.073,.001),(b+.079,g*.74),(x-.035,g*.87)]
   rings.append([(u,s*y,z) for u,y in r])
  solid(rings,lambda a,j: 3 if j in (7,8) else 11 if j in (2,9) else 0)
 finish('01 • Élytres',.004)
 # sunken structural core
 box(-.092,0,.005,.098,.39,.958,4)
 for j in range(-9,10):
  y=j*.019;x=-.043+rand()*.027
  box(x,y,.002,.025,.014,.96,j%3+3 if j%3!=2 else 7)
  if low:continue
  for i in range(34):
   z=-.47+i*.028
   box(x+.015,y,z,.011,.012,.024,pick([3,4,7,11]))
   if rand()<.28:box(x+.021,y,z,.002,.006,.0014,6)
 for j in range(12):
  box(.094,0,.46-j*.055,.037,.048,.009,3)
 for s in (-1,1):
  for j in range(6):
   y=s*(.038+j*.029);h=.35-j*.055
   box(.05,y,-.485+h/2,.208,.013,h,3)
   box(.155,y,-.485+h/2,.004,.002,h,5)
  for i in range(5):
   z=-.459+i*.062;y=s*(.17-i*.024)
   box(.105,y,z,.29,.076,.011,7)
   box(.25,y,z,.007,.065,.003,5)
   if not low:
    for j in range(13):
     box(.254,y+s*(j*.005-.03),z,.002,.002,.0015,6 if j%4 else 4)
    for j in range(6):box(.125+rand()*.09,y+s*(rand()-.5)*.064,z+.009,.013,.008,rand()*.02,11)
 for y in (-.072,0,.072):
  for a,b in zip(ribs[:3],ribs[1:4]):
   solid([[(r[3]+d,y+v,r[0]) for d,v in [(-.004,-.012),(-.004,.012),(.004,.012),(.004,-.012)]] for r in (a,b)],4)
 if not low:
  for i in range(-18,19):
   y=i*.009
   for j in range(5):
    x=-.09+j*.052
    box(x,y,-.498,.046,.008,.005+rand()*.015,pick([3,4,7,11]))
    if rand()<.15:box(x,y,-.509,.006,.003,.001,6)
  for s in (-1,1):
   for j in range(5):
    for i in range(20):
     y=s*(.008+i*.004)
     box(-.006,y,-.455+j*.042,.003,.002,.0016,6 if rand()<.22 else 3)
  # Deep service trench behind the two receding wall galleries.
  for s in (-1,1):
   for j in range(7):
    x=.007+j*.027
    w=.047+j*.008
    box(x,s*w,-.37,.006,.014,.225,7)
    box(x+.004,s*(w-.007),-.373,.002,.003,.198,5)
    for z in (-.446,-.39,-.325,-.283):
     box(x,s*w,z,.024,.021,.005,3)
     box(x,s*(w-.011),z+.003,.014,.001,.0016,10 if j%2 else 6)
   # tapered overhead buttresses
   for j in range(4):
    x=.01+j*.037
    solid([[(x+i,y*s,z+v) for i,v in [(-.004,0),(.004,0),(.004,.012),(-.004,.012)]] for y,z in [(.084,-.32),(.03,-.236),(0,-.225)]],7)
   for j in range(9):
    x=.012+.021*j
    box(x,s*.035,-.476,.022,.005,.004,5)
    box(x,s*.031,-.474,.004,.002,.002,10)
 finish('02 • Nef et consoles')
 for s in (-1,1):
  box(.005,.046*s,-.369,.01,.091,.205,11)
  for j in range(8):box(.012,.046*s,-.46+j*.026,.006,.084,.003,7)
  finish('Sas '+str(s),0,False,1 if s>0 else 2)
def oracle():
 n=40 if low else 112
 def contour(i):
  a=i*2*pi/n
  y,z=cos(a),sin(a)
  return .321*y*(1-.09*z),.50*z,.105*y,.062+.273*z
 # Offset annular loft, ceramic crown and rear bronze counterbore.
 def rib(i):
  y,z,u,v=contour(i)
  return [(x,y+(u-y)*t,z+(v-z)*t) for x,t in [
   (0,0),(.051,.035),(.101,.144),(.143,.327),(.169,.529),(.183,.747),(.18,.88),(.169,.942),(.156,.968),(.152,.974),(.149,.97),(.14,.985),(.121,1),(-.096,1),(-.117,.98),(-.139,.92),(-.158,.792),(-.162,.778),(-.16,.764),(-.167,.72),(-.162,.56),(-.138,.32),(-.087,.114),(-.035,.016)]]
 solid([rib(i) for i in range(n)],lambda i,j:4 if j==12 else 5 if j in (9,17) else 7 if 10<=j<=16 else 2,True)
 finish('01 • Porcelaine',smooth=True)
 # Colonnade on the inner ellipse
 def vault(a,x,t):
  return (x,(.105+t)*cos(a),.062+(.273+t)*sin(a))
 for i in range(24 if low else 64):
  a=2*pi*i/(24 if low else 64)
  solid([[vault(b,x,t) for x,t in [(-.096,0),(-.08,-.008),(.09,-.008),(.123,0)]] for b in (a,a+.019)],7)
 for j in range(6):
  x=-.09+j*.041
  solid([[vault(i*2*pi/n,x+d,t) for d,t in [(0,0),(.001,-.012),(.007,-.012),(.01,0)]] for i in range(n)],5 if j in (0,5) else 7,True)
 if not low:
  for s in (-1,1):
   for j in range(13):
    z=j*.035-.16;y=s*.104*sqrt(1-((z-.052)/.28)**2)
    box(.012,y,z,.201,.026,.004,7)
    for i in range(22):
     box(-.078+i*.009,y-s*.014,z+.002,.004,.002,.002,6 if rand()<.23 else 3)
  for j in range(10):
   box((j-5)*.014,0,-.496,.011,.029,.009,3)
  # Twenty small arcades sit behind the front collar, facing into the void.
  for s in (-1,1):
   for j in range(10):
    z=-.128+j*.035
    y=s*(.103*sqrt(1-((z-.062)/.273)**2)-.009)
    for x in (-.061,.021,.091):
     span=.028
     for a in (-1,1):
      box(x+a*span,y,z+.008,.003,.012,.02,5)
     solid([[(x+r*cos(t),y+s*v,z+.017+.012*sin(t)*r/span) for r,v in [(span,-.006),(span+.003,-.006),(span+.003,.006),(span,.006)]] for t in (l*pi/6 for l in range(7))],7)
     box(x,y,z,.049,.015,.002,5)
     box(x,y-s*.008,z+.001,.021,.001,.001,10 if j%3 else 7)
 finish('02 • Déambulatoire')
 # Equatorial band follows the true cross section at z=-.23
 for s in (-1,1):
  line=[]
  for j in range(len(rib(0))):
   lo=-n/4;hi=0
   for _ in range(18):
    b=(lo+hi)*.5
    if rib(b)[j][2]<-.23:lo=b
    else:hi=b
   x,y,z=rib(b)[j]
   line.append([(x*scale,s*y*scale,-.23+dz) for scale,dz in [(.99,-.004),(1.004,-.004),(1.004,.004),(.99,.004)]])
   if j in (0,3,6,20,22):box(x,y*s,-.23,.018,.019,.022,5)
  solid(line,7,True)
  box(.014,s*.096,-.159,.078,.017,.024,5)
 finish('03 • Ceinture')
 for s in (-1,1):
  box(.05,.063*s,-.135,.011,.018,.115,7)
  finish('Sas '+str(s),.002,False,1 if s>0 else 2)
def cathedrale():
 # Longitudinal stations: roof width, crown, arch springline, keel depth
 ribs=[(-.5,.035,.017,.002,-.018),(-.39,.066,.042,.005,-.032),(-.21,.097,.083,.012,-.066),(.04,.137,.127,.018,-.111),(.216,.176,.175,.035,-.151),(.325,.183,.192,.042,-.16),(.403,.169,.189,.026,-.153),(.461,.125,.176,.007,-.126),(.49,.072,.15,-.013,-.089),(.5,.019,.119,-.027,-.06)]
 # Corner cutting in station space. The keel and its inset deck always
 # sample the same longitudinal surface, including at the narrowing stern.
 if not low:
  for _ in range(2):
   ribs=[ribs[0]]+[tuple(u+(v-u)*t for u,v in zip(a,b)) for a,b in zip(ribs,ribs[1:]) for t in (.25,.75)]+[ribs[-1]]
 roof=[];floor=[]
 for x,w,h,z,l in ribs:
  a=[(.011,1),(.41,.967),(.65,.88),(.84,.72),(.95,.5),(.992,.272),(1,.028),(.98,0),(.68,.065),(.4,.014),(.10,-.036),(0,-.04)]
  roof.append([(x,s*y*w,z+(h-z)*r) for s,seq in [(1,a),(-1,a[-2::-1])] for y,r in seq])
  if x<=.472:
   t=[(.03,.93),(.43,.925),(.724,.97),(.72,.79),(.49,.31),(.26,.044),(.174,0)]
   floor.append([(x,s*y*w,l*(1-.46*r)) for s,seq in [(1,t),(-1,t[::-1])] for y,r in seq])
 solid(roof,lambda i,j:4 if j==22 else 7 if 7<=j<=14 else 8)
 finish('01 • Manteau',smooth=True)
 solid(floor,lambda i,j:3 if j in (0,1,11,12,13) else 7)
 finish('02 • Quille',.0006)
 def section(x):
  for a,b in zip(ribs,ribs[1:]):
   if a[0]<=x<=b[0]:return [u+(v-u)*(x-a[0])/(b[0]-a[0]) for u,v in zip(a,b)][1:]
 # The old rectangular support blocks extended through the underside.
 # Retain an inset seat inside the rim and shape every city bay to its station.
 n=24 if low else 54
 def block(x0,x1,y0,y1,z0,z1,col):
  rings=[]
  for x in (x0,x1):
   w,h,z,l=section(x)
   rings.append([(x,y*w,-l*t) for y,t in [(y0,z0),(y1,z0),(y1,z1),(y0,z1)]])
  solid(rings,col)
 for i in range(n):
  a=-.486+.909*i/n;b=-.486+.909*(i+1)/n
  block(a,b,-.19,.19,-.604,.19,4)
  for s in (-1,1):
   d=.245+.157*rand()
   block(a,b,s*.18,s*d,-.59,.18,pick([3,4,7]))
   if i%5==1 and .08<a<.4:
    # Only three principal berths; return each gangway within the mantle.
    z=-.34+.055*(i%3)
    block(a,b,s*d,s*.90,z,z+.034,7)
    block(a,b,s*.886,s*.902,z+.035,z+.042,6)
    for t in (a,b-.002):block(t,t+.002,s*.38,s*.87,z+.037,z+.055,5)
   if low:continue
   if i%3==0:
    block(a,a+.003,s*d,s*(d+.048),-.554,.138,5)
   for j in range(4):
    level=-.51+j*.143
    out=d+.04+.094*rand()
    block(a+.0004,b-.0004,s*(d-.01),s*out,level,level+.021,7 if j%2 else 11)
    if i>12:
     block(a+.001,b-.001,s*(out-.025),s*out,level+.021,level+.036,5 if i%3 else 3)
     if rand()<.7:block(a+.002,a+.009,s*d,s*(d+.007),level+.064,level+.078,6 if j%2 else 10)
   if i%2:
    block(a+.007,a+.011,s*d,s*(d+.052),-.55,.094,11)
 finish('03 • Ville basse')
 # Inset apron and lintels at the head of the central nave
 for j in range(5):
  x=.422+.006*j
  for s in [-1,1]:
   box(x,s*(.045+.004*j),-.026,.003,.004,.082,7)
   box(x,s*(.045+.004*j),-.046,.004,.005,.002,10)
  box(x,0,-.066,.005,.093+.008*j,.005,3)
 finish('04 • Débarcadère')
 for s in (-1,1):
  box(.426,s*.023,-.026,.006,.045,.072,3)
  for j in range(6):box(.43,s*(.004+j*.007),-.026,.003,.002,.071,7)
  finish('Sas '+str(s),.0004,False,1 if s>0 else 2)
def couronne():
 # C-shaped spine sweeps upward around X. A Hermite-like flattened crown
 # extends past the circular arc for the two axial docking halls.
 def arc(t,x,r):
  angle=min(abs(t),1)*pi/2
  extra=max(0,abs(t)-1)
  width=1-.30*abs(t)
  y=.062-.51*cos(angle)+extra*.68
  z=.5*sin(angle)-extra*.072
  return (x*width,y+cos(angle)*r*width,(1 if t>0 else -1)*(z-r*sin(angle)*width))
 def shell(t):
  return [arc(t,x,r) for x,r in [(-.115,.005),(.115,.005),(.158,.055),(.165,.192),(.122,.251),(.106,.256),(.103,.222),(-.103,.222),(-.106,.256),(-.122,.251),(-.165,.192),(-.158,.055)]]
 n=9 if low else 24
 for a,b in [(-1.32,-.448),(-.437,-.006),(.006,.437),(.448,1.36)]:
  solid([shell(a+(b-a)*i/n) for i in range(n+1)],lambda i,j:4 if j in (5,6,7) or i==n else 8 if j in (0,1,11,4,8) else 1)
  finish('01 • Arc',.0018,True)
 solid([[arc(t,x,r) for x,r in [(-.104,.022),(.104,.022),(.104,.216),(-.104,.216)]] for t in (i/40 for i in range(-52,54))],3)
 for i in range(-35,36,4 if low else 1):
  t=i/27
  solid([[arc(t+dt,x,r) for x,r in [(-.107,.22),(.107,.22),(.102,.24),(-.102,.24)]] for dt in (-.005,.005)],7)
  if low:continue
  for j in range(7):
   x=(j-3)*.027
   solid([[arc(t+dt,x+dx,r) for dx,r in [(-.012,.219),(.012,.219),(.012,.238),(-.012,.238)]] for dt in (.009,.024)],pick([3,4,7,11]))
   if rand()<.49:box(*arc(t+.015,x,.239),.008,.002,.002,6)
 for i in range(6):
  box(.014,-.189+i*.008,-.199+i*.058,.114,.117,.006,7)
  box(.014,-.13+i*.008,-.199+i*.058,.091,.002,.001,6)
 if not low:
  for i in range(-10,11):
   y=i*.022;z=-.293-max(0,y)*.22
   for j in range(4):
    x=j*.039-.059
    h=.008+rand()**3*.068
    box(x,y,z+h*.5,.036,.018,h,3 if j%2 else 7)
    box(x,y,z+h,.022,.005,.002,5 if rand()<.6 else 6)
   if i<0:
    box(.045,y-.045,-.22,.067,.018,.155,7)
    box(.072,y-.045,-.205,.019,.007,.13,3)
 finish('02 • Gradins')
 for s in (-1,1):
  t=1.49 if s==1 else -1.45
  x,y,z=arc(t,0,.129)
  # Both halls are hollow for 1 km to the back wall.
  for a in (-1,1):
   box(0,y-.023,z+a*.062,.167,.155,.014,8)
   box(a*.078,y-.023,z,.012,.154,.118,1)
  box(0,y-.079,z,.143,.006,.11,4)
  for j in range(6):
   q=y-.067+j*.022
   for a in (-1,1):
    box(a*.065,q,z,.014,.006,.109,7)
    box(0,q,z+a*.05,.135,.006,.011,7)
    if not low:
     box(a*.057,q,z,.002,.002,.086,5)
     for i in range(3):
      level=z-.032+i*.03
      box(a*.059,q,level,.026,.021,.002,3)
      box(a*.046,q,level,.001,.013,.001,6)
   if not low:
    for l in range(4):
     box((l-1.5)*.029,q,z+.044,.014,.003,.002,10 if j%2 else 5)
  finish('03 • Bassin')
  box(0,y-.005,z-.041,.099,.113,.005,7)
  for a in (-1,1):
   box(a*.043,y-.005,z-.038,.003,.113,.002,5)
   if not low:
    for j in range(9):box(a*.038,y-.05+j*.011,z-.038,.002,.006,.001,6)
  finish('04 • Rampe',0,False,1)
for k in map(int,sys.argv[sys.argv.index('--')+1:]):
 for low in (True,False):
  random.seed(885+k);rand=random.random;pick=random.choice
  V=[];F=[]
  collection=bpy.data.collections.new(names[k]+(' • LOD' if low else ''))
  bpy.context.scene.collection.children.link(collection)
  [obelisque,oracle,cathedrale,couronne][k]()
  export(k)
  collection.hide_viewport=collection.hide_render=low
 bpy.ops.wm.save_as_mainfile(filepath=str(root.parent if not os.getenv('BLEND_DIR') else Path(os.environ['BLEND_DIR']))+'/'+names[k]+'-23.1.blend',compress=True)
 for obj in list(bpy.data.objects):bpy.data.objects.remove(obj,do_unlink=True)
