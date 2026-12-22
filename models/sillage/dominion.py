"""blender -b -t 2 -P models/sillage/dominion.py from the repository root."""
import bpy, json, math
from mathutils import Vector
from pathlib import Path
out=Path('labs/sillage')
for name in ['isthme','vesper','ecarlate','salve','titan']:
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
  mod=obj.modifiers.new('Chanfrein','BEVEL');mod.width=min(h*.24,b);mod.segments=1 if name=="isthme" and h<.12 else 2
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
 elif name=='isthme':
  # Continuous double chine. Forward launch jaws extend beyond the flight lane.
  frames=[(-5.72,1.94,.83),(-5.29,2.38,1),(-4.42,2.64,1.07),
          (-3.81,2.64,1.07),(-3.52,2.42,1),(-2.31,2.42,1),
          (-2.03,2.72,1),(-1.7,2.76,1),(.12,2.57,.96),
          (.46,2.18,.92),(1.04,2.1,.9),(1.36,2.17,.9),
          (2.92,1.87,.82),(3.25,1.67,.76),(5.86,1.1,.58),(6.37,.91,.49)]
  for s in (-1,1):
   def hull(y,r,h):
    # A recessed hangar cut into the beam with a sloping sill, duct and keel.
    profile=[(.41,.6),(.56,.68),(.62,.71),(.68,.65),(.84,.65),
             (.91,.79),(r-.4,.79),(r-.34,.745),(r-.31,.745),(r-.24,.79),
             (r,.48),(r,.32),(r-.12,.27),(r-.2,.32),(.62*r+.08,.32),
             (.62*r,.26),(.62*r,-.23),(r-.25,-.28),(r-.14,-.2),
             (r-.09,-.21),(r-.09,-.37),(r-.45,-.76),(r*.54,-.84),
             (.61,-.95),(.41,-.67)]
    # Narrow nose frames merge their inboard channels into a single chamfer.
    if r<1.6:
     p=hull(y,1.67,h)
     return [(s*(.41+(abs(x)-.41)*(r-.41)/1.26),y,z) for x,y,z in p]
    return [(s*x,y,z*h) for x,z in profile]
   def colour(j,k):
    if k in (1,7,13,14,15,16,19,22,24):return 0
    if k in (2,12,17):return 2
    if k in (3,6,8,11,21):return 5
    return 1 if j in (2,6,9,12) else 4
   skin('citadel',[hull(*f) for f in frames],colour,.016)
   for j,((a,u,h),(b,v,g)) in enumerate(zip(frames,frames[1:])):
    def station(t):
     return a+t*(b-a),u+t*(v-u),h+t*(g-h)
    if j in (5,8,11,13):
     # Angled armour facets break the shoulder, and wrap the deck edges.
     skin('pauldron',[[ (s*(r+dx),y,z*hh) for dx,z in
       [(-.72,.77),(-.56,.87),(-.19,.87),(.052,.51),(.04,.37),(-.18,.35)]]
       for y,r,hh in [station(.03),station(.19),station(.94)]],
       lambda a,k:5 if k==0 or a==0 else 4)
    if j in (1,4,7,11,13):
     y,r,hh=station(.46)
     # Transverse portal frames, with working depth behind each opening.
     for t in (.08,.92):
      yy,rr,ht=station(t)
      shell('bulkhead',5,[(yy+d,s*rr*.784,0,rr*.162,.34*ht) for d in (-.04,.04)],.008)
     for z in (-.19,.235):
      shell('guides',3,[(yy,s*(rr*.67+.04),z*ht,.025,.018) for yy,rr,ht in [station(.12),station(.88)]],0)
     for k in range(5):
      yy,rr,ht=station(.19+.15*k)
      bar('rib',5,s*rr*.695,yy,.02,.092,.046,.53*ht)
    if j in (1,4,7,11):
     for t in (.23,.66):
      y,r,hh=station(t)
      bar('vent',0,s*(r-.69),y,.79*hh,.32,.27,.038)
      for k in range(4):bar('vent',5,s*(r-.69),y-.09+k*.06,.79*hh+.026,.27,.027,.039)
   # Flared thrust chambers with an internal throat and three retaining rings.
   for i in range(3):
    x=s*(.38+i*.663)
    rings=[(-5.46,.32),(-5.8,.34),(-5.85,.30),(-5.89,.31),(-5.96,.237),
           (-6.14,.28),(-6.19,.323),(-6.28,.323),(-6.28,.27),(-6.17,.246),(-5.98,.17)]
    skin('drive',[[(x+r*math.cos(t*.314159),y+.105*i,r*math.sin(t*.314159))
                    for t in range(20)] for y,r in rings],
         lambda j,k:[5,2,0,5,0,5,2,5,0,3][j],.005)
   for y,x,z in [(-4.81,1.36,.836),(-3.91,1.37,.86),(1.78,1.12,.70),(2.78,1.05,.65)]:
    x*=s
    column('turret',0,x,y,z,.292,.11)
    column('turret',2,x,y,z+.065,.235,.047)
    shell('turret',4,[(y-.22,x,z+.17,.16,.09),(y-.11,x,z+.18,.245,.15),(y+.21,x,z+.14,.18,.091)])
    for d in (-.084,.084):
     bar('turret',0,x+d,y+.39,z+.17,.069,.62,.074)
     bar('turret',5,x+d,y+.69,z+.17,.09,.13,.091)
   for j in range(25):
    bar('deck',3 if j%5==0 else 4,s*.37,-5.37+j*.39,.556,.036,.18,.018)
   # Tapered ventral armour with an inset radiator.
   shell('keel',0,[(-5.52,s*.58,-.58,.38,.32),(-3.67,s*.63,-.71,.56,.58),
                   (.27,s*.51,-.71,.41,.42),(3.86,s*.46,-.47,.16,.22)])
   for j in range(12):
    bar('cooler',5,s*.66,-3.76+j*.21,-1.23+j*.009,.51,.084,.085)
   # Recessed maintenance ports, cut from nested loops following the deck camber.
   for j in (1,4,7,13):
    a,u,h=frames[j];b,v,g=frames[j+1]
    if s<0 and j==4:continue
    for part in range(2 if j in (7,13) else 1):
     f=.25+part*.5 if j in (7,13) else .5
     span=.17 if j in (7,13) else .32
     def hatch(scale,z):
      loop=[]
      for p,q in [(-1,-.82),(-.74,-1),(.48,-1),(1,-.53),(1,.82),(.77,1),(-.55,1),(-1,.58)]:
       t=f+q*scale*span
       r=u+t*(v-u)
       x=1.29 if j!=13 else .767
       w=.31 if j!=13 else .118
       loop.append((s*(x+w*p*scale),a+t*(b-a),.79*(h+t*(g-h))+z))
      return loop
     skin('hatch',[hatch(1,-.037),hatch(.96,.042),hatch(.83,.063),hatch(.76,.064),
                   hatch(.73,.022),hatch(.61,.022),hatch(.55,.049)],
          lambda j,k:[5,4,5,0,0,2 if k==1 else 5][j],.004)
   # Cantilevered service gantries mounted to the hangar ceiling.
   for j in (4,7,11):
    a,u,h=frames[j];b,v,g=frames[j+1]
    def conduit(t,x,z,w,d):
     return a+t*(b-a),s*(u+t*(v-u)+x),z,w,d
    for z in (.141,.204,-.174):
     shell('cable',2 if z==.141 else 5,[conduit(t,-.31,z,.031,.023) for t in (.05,.94)],.004)
    for k in range(6):
     t=.11+k*.145
     y,x,_,_,_=conduit(t,-.285,0,0,0)
     bar('clamp',0,x,y,.197,.082,.039,.159)
     if k%2:bar('guide',3,x+s*.041,y,.159,.024,.083,.045)
     shell('brace',5,[conduit(t,-.41,-.22,.058,.042),conduit(t+.068,-.41,.03,.046,.039),
                       conduit(t+.068,-.41,.28,.046,.052)],.006)
   for k in range(13):
    y=-4.89+k*.66
    bar('runway',2,s*.296,y,.551,.015,.51,.015)
   for y in (-4.2,-1.2,2.4):
    for k in range(5):bar('runway',4,s*(.062+k*.046),y,.551,.021,.252,.017)
  # Separate the two hangar hulls. The port ship carries the island,
  # the shorter starboard wing ends before the catapult.
  for (tag,_),objects in groups.items():
   for obj in objects:
    for vert in obj.data.vertices:
     x,y,z=vert.co
     side=1 if x>0 else -1
     vert.co.x+=side*1.03
     vert.co.y=(y+6.3)*(.72 if side>0 else .9)-6.3
  shell('deck',0,[(-5.96,0,0,1.56,.55),(-5.13,0,0,1.68,.56),(5.96,0,.03,1.38,.53),(6.51,0,.12,1.19,.43)])
  for s in (-1,1):
   for j in range(18):
    y=-5.47+j*.655
    bar('landing',5,s*.66,y,.57,1.12,.624,.035)
    bar('lane',2,s*.84,y,.592,.048,.61,.012)
    bar('lane',3 if j%3==0 else 4,s*1.13,y,.596,.039,.22,.02)
   for i in range(2):
    x=s*(.11+i*.19)
    bar('track',0,x,.2,.6,.112,12.36,.083)
    bar('maglev',3 if i==0 else 2,x,.2,.645,.029,12.35,.021)
   for j in range(4):
    bar('landing',4,s*(.42+.088*j),4.73,.601,.052,.81,.02)
   for j in range(3):
    y=2.9+j*1.12
    shell('wing',0,[(y,s*1.4,-.23,.52,.33),(y+.99,s*1.35,-.2,.49,.32)])
    for k in range(5):bar('radiator',5,s*1.74,y+k*.19,.095,.35,.086,.084)
   for i in range(4):
    y=-5.03+2.29*i
    shell('floor',5,[(y,0,-.56,2.52,.23),(y+.37,0,-.54,2.52,.21)])
  for j in range(3):drive((j-1)*.84,-5.88,0,.406)
  # Raked command island. A recessed band wraps the glazing below the brow.
  def bridge(z,x,y,w,l):
   return [(x-1.03+u*w,y+v*l,z*1.46-.31) for u,v in [(-.72,-1),(.48,-1),(1,-.57),(.89,.64),
           (.41,1),(-.78,.76),(-1,.52),(-1,-.7)]]
  skin('bridge',[bridge(*f) for f in [
   (.64,-1.03,-2.36,.74,1.52),(.97,-1.03,-2.51,.7,1.27),
   (1.07,-1.09,-2.62,.49,.95),(1.39,-1.12,-2.79,.38,.76),
   (1.51,-1.12,-2.84,.77,.94),(1.58,-1.12,-2.84,.76,.93),
   (1.59,-1.12,-2.84,.65,.82),(1.71,-1.12,-2.84,.69,.86),
   (1.73,-1.12,-2.84,.81,.97),(1.84,-1.12,-2.84,.74,.90),
   (1.92,-1.12,-2.84,.42,.64)]],lambda j,k:[4,5,4,0,4,0,3 if k in (2,3,4,5) else 0,0,4,5][j])
  for i in range(-2,3):
   column('mast',5,-2.15+i*.147,-3.11,2.72,.033,.65 if i else 1.53)
  for z in (2.27,2.47):bar('mast',0,-2.15,-3.11,z+.62,.64,.06,.066)
  for j in range(5):bar('radar',5,-2.15,-2.84+j*.081,2.55,.5,.041,.09)
 elif name=='vesper':
  # Lenticular induction yoke. The void goes all the way through the ship.
  def orbit(tag,a,b,count,profile,finish):
   loops=[]
   for j in range(count+1):
    t=a+(b-a)*j/count
    loops.append([(r*math.cos(t),r*math.sin(t)+.36,z) for r,z in profile])
   skin(tag,loops,lambda j,k:finish[k],0)
  tau=math.tau
  orbit('reactor',0,tau,80,[(1.18,-.34),(1.72,-.55),(1.86,.34),(1.5,.57),(1.18,.34)],[5,0,1,5,0])
  for i in range(20):
   t=i*tau/20
   orbit('cap',t+.012,t+.301,4,[(1.27,.35),(1.34,.59),(1.62,.76),(1.96,.55),(2.09,.14),(1.8,.04)],[0,2,4 if i%5 else 2,1,0,0])
   orbit('coil',t+.016,t+.298,4,[(1.22,-.28),(1.1,-.23),(1.1,.22),(1.22,.28)],[2,3,2,0])
   orbit('iris',t+.02,t+.28,3,[(1.15,.12),(.92,-.1),(.89,-.22),(1.16,-.19)],[5,2,0,0])
   for j in range(3):
    a=t+.055+j*.08
    orbit('teeth',a,a+.03,1,[(1.21,.38),(1.36,.63),(1.44,.69),(1.32,.42)],[0,5,2,0])
  for side in (-1,1):
   # Cranked shoulders blend into the reactor housing and sweep back to the drives.
   frames=[(-4.3,3.98,.28,.13,.09),(-3.3,3.54,.21,.69,.34),(-1.86,2.9,.05,1.26,.68),(-.74,2.53,0,1.36,.86),(.26,2.52,0,.98,.79),(1.55,2.08,.06,.67,.59),(2.97,1.08,.29,.45,.32),(3.96,.36,.46,.16,.12)]
   profile=[(-1,0),(-.84,.62),(-.47,1),(-.35,.96),(-.29,.75),(.07,.75),(.11,.94),(.31,.91),(.91,.18),(1,0),(.95,-.2),(.26,-.88),(-.54,-.84),(-.93,-.33)]
   def lobe(f,scale):
    y,x,z,w,h=f
    return [(side*(x+u*w*scale),y,z+v*h*scale) for u,v in profile]
   skin('mantle',[lobe(f,.96) for f in frames],lambda j,k:3 if k==4 else 0,.008)
   for i,(a,b) in enumerate(zip(frames,frames[1:])):
    def at(t):return [u+t*(v-u) for u,v in zip(a,b)]
    skin('shell',[lobe(at(t),k) for t,k in [(.014,.98),(.05,1.04),(.89,1.04),(.967,.98)]],
         lambda j,k:0 if k in (3,5,10) else 3 if k==4 else 2 if k in (2,8) else 4 if k in (1,7) and i not in (0,3) else 1,.009)
   for i in range(9):
    y=-2.76+i*.22
    x=side*(2.76-i*.137)
    shell('vane',5,[(y-.73,x,-.1,.055,.17),(y,x,-.06,.124,.23)],.008)
   # Two converging ventral power paths physically join the ring.
   for z in [-.44,.36]:
    shell('link',2,[(-2.2,side*2.35,z,.29,.15),(-1.38,side*1.52,z,.29,.18),(-.82,side*1.26,z,.18,.13)])
   drive(side*3.48,-3.04,.21,.38)
  shell('stern',1,[(-2.91,0,-.17,.25,.19),(-1.87,0,-.05,1.22,.54),(-1.17,0,0,.82,.39)])
  drive(0,-2.36,-.11,.48)
 elif name=='ecarlate':
  # A vertical reactor stack and a long open mass driver, with no flight deck.
  shell('core',0,[(-3.81,0,0,.83,1.33),(-3.15,0,0,1.06,1.86),(-1.77,0,0,.97,1.65),(-.28,0,0,.67,.91),(1.74,0,0,.45,.54)])
  for i in (-1,0,1):
   drive(0,-3.57,i*.99,.54 if i else .62)
  for s in (-1,1):
   tag='port' if s<0 else 'starboard'
   for i,(y,w,h) in enumerate([(-3.46,.92,1.48),(-2.82,1,1.74),(-2.18,.91,1.62),(-1.54,.82,1.35),(-.9,.74,1.14)]):
    def shield(t):
     return [(s*(w*x-.085*t),y+t*.59,z*h) for x,z in [(.5,.91),(.87,1.08),(1.36,.76),(1.41,.4),(1.27,.33),(1.27,-.23),(1.44,-.31),(1.36,-.71),(.77,-1.03),(.4,-.9)]]
    skin(tag,[shield(0),shield(.94)],lambda j,k:[5,1 if i in (0,1,4) else 5,1,2,0,5,1,5,5,0][k],.018)
    # Sacrificial cheek inserts and the exposed fasteners below the waterline.
    for sign in (-1,1):
     def pad(t,offset):
      return [(s*(w*(1.36+v)-.085*t),y+t*.59,sign*h*(u+offset)) for u,v in [(.48,.04),(.68,.012),(.7,.058),(.52,.087)]]
     skin(tag,[pad(.08,0),pad(.76,.015),pad(.85,-.03)],lambda j,k:5 if k!=2 else 4,.006)
     for b in (.17,.61):
      bar(tag,2,s*(1.421*w-.085*b),y+b*.59,sign*h*.54,.044,.052,.082)
    if i%2==0:
     bar(tag,0,s*.784*w,y+.23,1.053*h,.282,.28,.044)
     for j in range(4):bar(tag,5,s*.784*w,y+.12+j*.065,1.07*h,.212,.026,.032)
    for k in range(4):bar(tag,5,s*(w*1.29-.04),y+.08+k*.126,.07,.07,.06,.42*h)
   for z in (-.35,.35):
    shell(tag,2,[(-3.59,s*1.48,z,.04,.05),(-2.35,s*1.46,z,.04,.05),(-.38,s*.91,z,.04,.05)])
   for y,x,z in [(-2.49,1.48,.61),(-.94,1.15,.32)]:
    shell(tag,0,[(y-.45,s*x,z,.16,.24),(y-.19,s*x,z,.33,.32),(y+.25,s*x,z,.27,.25)])
    for d in (-.1,.1):bar(tag,5,s*x+d,y+.51,z,.096,.93,.1)
   # Separate barrel rails with an exposed induction gap and tapered heat shields.
   shell('gun',0,[(-.44,s*.43,0,.34,.69),(1.79,s*.44,0,.29,.55),(4.78,s*.31,0,.21,.31),(5.38,s*.31,0,.22,.33)])
   bar('gun',3,s*.119,3.31,.18,.039,4.14,.043)
   for i in range(12):
    t=i/12;y=-.13+i*.42
    x=s*(.466-.151*t)
    w=.35-.12*t;h=.715-.39*t
    shell('gun',2 if i==10 else 1 if i in (1,2,7) else 5,[(y,x,0,w,h),(y+.32,x,0,w,h)],.014)
    if i<10:
     shell('gun',0,[(y,x+s*w,0,.056,h*.42),(y+.4,x+s*w,0,.056,h*.46)],.007)
     for z in [-.097,.097]:
      bar('gun',2 if z>0 else 5,x+s*(w+.068),y+.19,z,.045,.432,.048)
     bar('gun',0,x,y+.17,h+.006,w*.98,.22,.022)
     for j in range(3):bar('gun',5,x,y+.09+j*.072,h+.022,w*.77,.028,.021)
   for i in range(6):
    y=-1.52+i*.4
    shell(tag,5,[(y,s*.72,-.27,.25,.48),(y+.18,s*.74,-.24,.23,.46)])
  for i in range(3):
   shell('bridge',[5,3,1][i],[(-2.02,0,1.49+i*.13,.26,.08),(-1.36,0,1.53+i*.13,.39,.09),(-.99,0,1.43+i*.13,.24,.065)])
  for i in range(4):column('bridge',5,-.15+.1*i,-1.73,1.88,.026,.55+i*.16)
 else:
  # Salve carries removable missile cassettes on a compact transverse spar.
  shell('core',0,[(-3.39,0,0,.84,.68),(-2.8,0,0,1.28,.9),(.92,0,0,1.16,.83),(2.27,0,0,.84,.66)])
  for s in (-1,1):
   tag='port' if s<0 else 'starboard'
   drive(s*.62,-3.19,0,.57)
   shell(tag,5,[(-2.14,s*1.8,0,1.36,.43),(.91,s*1.89,0,1.44,.52)])
   for k in range(4):
    x=s*(2.06+.29*min(k,3-k));y=-2.12+k*1.08
    shell(tag,1 if k==0 else 4,[(y-.49,x,0,.99,.67),(y-.36,x,0,1.04,.84),(y+.42,x,0,1.04,.84)])
    for d in [-.39,.39]:
     for m,r,z in [(0,.366,.846),(2,.305,.88),(0,.262,.909),(5,.21,.933)]:
      column(tag,m,x+d,y,z,r,.039)
     bar(tag,0,x+d,y,.955,.38,.04,.02)
     for j in (-1,1):
      bar(tag,2,x+d,y+j*.122,.962,.17,.027,.02)
      bar(tag,5,x+d+j*.246,y,.93,.046,.16,.044)
    for j in range(5):bar(tag,0,x+s*1.043,y-.34+j*.15,0,.06,.086,.51)
    bar(tag,2,x+s*.98,y-.44,0,.11,.08,1.04)
   shell(tag,1,[(1.56,s*2.03,0,1.04,.83),(2.01,s*1.99,0,.87,.61),(2.42,s*1.89,0,.58,.52)])
   shell('gun',5,[(1.34,s*.91,-.12,.34,.33),(2.6,s*.91,-.12,.21,.26)])
   bar('gun',0,s*.91,2.96,-.12,.21,1.1,.2)
   for i in range(9):bar('engine',5,s*.51,-2.93+i*.174,.87,.74,.087,.104)
   for j in range(3):
    shell(tag,0,[(1.74,s*(1.62+j*.33),.65,.095,.086),(2.34,s*(1.56+j*.33),.54,.095,.066)])
    bar(tag,3,s*(1.56+j*.33),2.34,.54,.116,.045,.052)
   for j in range(4):
    x=s*(.11+j*.108)
    bar('bridge',0,x,-.18,1.392,.083,.92,.07)
    bar('bridge',5,x,-.23,1.437,.055,.72,.041)
   for j in range(3):
    bar('bridge',5,s*.382,.61+j*.14,1.34,.46,.085,.064)
   column('bridge',5,s*.43,-.81,1.37,.055,.27)
   column('bridge',0,s*.43,-.81,1.56,.022,.32)
  for i in range(3):
   shell('bridge',[4,3,1][i],[(-1.53+i*.23,0,.81+i*.17,.49,.1),(.43,0,.93+i*.17,.88,.12),(1.86-i*.13,0,.79+i*.17,.64,.087)])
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
  if name in ('vesper','isthme'):tag='hull'
  _,_,verts,ids=batches.setdefault((tag,mat),[tag,mat,[],[]])
  offset=len(verts)//3
  verts.extend(vertices);ids.extend(i+offset for i in indices)
 data=list(batches.values())
 (out/(name+'.json')).write_text(json.dumps(data,separators=(',',':')))
