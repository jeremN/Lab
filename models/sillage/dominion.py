"""blender -b -t 2 -P models/sillage/dominion.py from the repository root."""
import bpy, json, math
from mathutils import Vector
from pathlib import Path
out=Path('labs/sillage')
for name in ['isthme','vesper','ecarlate','salve']:
 corvette=name=='salve'
 bpy.ops.wm.read_factory_settings(use_empty=True)
 groups={}
 def plate(tag,mat,xy,z,h,b=.032):
  n=len(xy)
  v=[(x,y,z+d) for d in [-h/2,h/2] for x,y in xy]
  faces=[list(reversed(range(n))),list(range(n,n*2))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
  m=bpy.data.meshes.new(tag);m.from_pydata(v,[],faces);m.update()
  obj=bpy.data.objects.new(tag,m);bpy.context.collection.objects.link(obj)
  mod=obj.modifiers.new('Chanfrein','BEVEL');mod.width=min(h*.24,b);mod.segments=1 if name=="isthme" and h<.12 else 2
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
 if name=='isthme':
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
  shell('deck',0,[(-5.68,0,0,.49,.54),(3.9,0,0,.49,.54),(4.36,0,-.08,.46,.39)])
  # Raked command island. A recessed band wraps the glazing below the brow.
  def bridge(z,x,y,w,l):
   return [(x+u*w,y+v*l,z) for u,v in [(-.72,-1),(.48,-1),(1,-.57),(.89,.64),
           (.41,1),(-.78,.76),(-1,.52),(-1,-.7)]]
  skin('bridge',[bridge(*f) for f in [
   (.64,-1.03,-2.36,.74,1.52),(.97,-1.03,-2.51,.7,1.27),
   (1.07,-1.09,-2.62,.49,.95),(1.39,-1.12,-2.79,.38,.76),
   (1.51,-1.12,-2.84,.77,.94),(1.58,-1.12,-2.84,.76,.93),
   (1.59,-1.12,-2.84,.65,.82),(1.71,-1.12,-2.84,.69,.86),
   (1.73,-1.12,-2.84,.81,.97),(1.84,-1.12,-2.84,.74,.90),
   (1.92,-1.12,-2.84,.42,.64)]],lambda j,k:[4,5,4,0,4,0,3 if k in (2,3,4,5) else 0,0,4,5][j])
  for i in range(-2,3):
   column('mast',5,-1.12+i*.147,-3.11,2.1,.033,.65 if i else 1.53)
  for z in (2.27,2.47):bar('mast',0,-1.12,-3.11,z,.64,.06,.066)
  for j in range(5):bar('radar',5,-1.12,-2.84+j*.081,1.96,.5,.041,.09)
 elif name=='vesper':
  # Twist asymmetric airfoil sections around swept splines. The leading edge
  # folds inward to form a light well, with a much thinner trailing edge.
  profile=[(-1,0),(-.78,.47),(-.38,.88),(-.26,.9),(-.21,.69),
           (.03,.69),(.09,.99),(.28,.93),(.68,.42),(.98,.06),
           (1,-.04),(.28,-.85),(-.3,-.74),(-.81,-.4)]
  for s in (-1,1):
   for i in range(3):
    def foil(t,scale=1):
     arc=math.sin(t*math.pi)
     u,v=[(-5.84,6.42),(-6.34,3.54),(-4.52,5.13)][i]
     y=u+(v-u)*t
     x=[.38+1.12*arc+.13*t,3.51-2.1*t+.35*math.sin(7*t),.24+2.18*arc][i]
     z=[.44+.69*math.sin(t*5.2),1.54-1.6*arc,-1.37+.65*arc][i]
     a=[.75,-.91,.54][i]*math.cos(5.2*t)+i*.26
     w=.012+scale*[.72,.59,.56][i]*arc**.88
     return [(s*(x+w*(p*math.cos(a)-q*.68*math.sin(a))),y,
               z+w*(p*math.sin(a)+q*.68*math.cos(a))) for p,q in profile]
    skin('carapace',[foil(j/52) for j in range(53)],
         lambda j,k:3 if k==4 else 0 if k in (3,5,11) else 2 if k in (2,9) else 5 if k in (1,7,12) else 1,0)
    for j in range(8):
     # Oblique transverse armour seams taper toward the trailing edge.
     loops=[]
     for d,scale in [(-.009,1.003),(-.006,1.064),(.005,1.074),(.009,1.003)]:
      loops.append([foil((j+1)/9+d+p*.037,scale)[k] for k,(p,q) in enumerate(profile)])
     skin('clasp',loops,lambda n,k:3 if k==4 else 2 if n==1 else 0,0)
   for j in range(8):
    y=-3.81+j*.42
    shell('rib',5,[(y-1.13,s*2.83,.56,.01,.01),(y-.38,s*1.52,.15,.23,.21),(y,s*.42,0,.24,.31)])
  shell('heart',1,[(-5.74,0,0,.02,.02),(-3.45,0,0,.86,.6),(-1.3,0,0,1.01,.79),(-.48,0,0,.52,.45)])
  # Segmented toroidal accelerator, visible through the opening between the jaws.
  for i,(r,w) in enumerate([(1.28,.154),(1.02,.051),(.87,.026)]):
   loops=[]
   for j in range(96):
    t=j*math.pi/48
    loops.append([((r+w*math.cos(a))*math.cos(t),.67+(r+w*math.cos(a))*math.sin(t),
                   .14+.23*math.sin(2*t)+w*math.sin(a)) for a in [k*math.pi/5 for k in range(10)]])
   skin('iris',loops,lambda j,k:3 if i==1 or j%8==0 else 2 if k in (1,4,7) else 0,0,True)
 else:
  end=4.35 if corvette else 5.95
  shell('core',0,[(-3.42,0,0,1.58,.51),(-2.78,0,0,1.96,.79),(-.94,0,0,1.83,.76),
                  (1.3,0,0,1.19,.57),(end-.54,0,-.09,.57,.44),(end,0,-.15,.37,.31)])
  # Split pressure shell, thermal break, and recessed service corridor.
  for side in (-1,1):
   tag='port' if side<0 else 'starboard'
   stations=[(-3.19,1.18,.87,.61),(-2.56,1.44,.98,.85),(-.83,1.39,.94,.78),
             (.72,1.07,.69,.74),(2.14,.86,.54,.56),(end-.5,.49,.28,.39),(end,.38,.16,.29)]
   if corvette:
    stations=[(y,x*.82,w*.84,h) for y,x,w,h in stations]
   for i,(a,b) in enumerate(zip(stations,stations[1:])):
    def station(t):
     y,x,w,h=[u+(v-u)*t for u,v in zip(a,b)]
     return y,side*x,0,w,h
    shell(tag,[0,4,1,4,4,1][i],[station(.012),station(.984)])
    if i in (2,3,4):
     # A recessed utility spine follows each chine, with individual conduit clips.
     def rail(t,offset,z,r,h):
      y,x,_,w,_=station(t)
      return y,x+side*(w+offset),z,r,h
     shell(tag,0,[rail(t,0,0,.048,.155) for t in (.05,.94)],.009)
     for z in (-.062,.062):
      shell(tag,5,[rail(t,.056,z,.023,.024) for t in (.09,.89)],.006)
     for t in (.17,.41,.76):
      shell(tag,2,[rail(k,.066,0,.031,.13) for k in (t,t+.024)],.005)
     for t in (.27,.86):
      shell(tag,3,[rail(k,.077,.03,.021,.022) for k in (t,t+.052)],.003)
     # Interrupt the wide dorsal surface with stepped service covers.
     for t in (.31,.76):
      cy,cx,_,cw,ch=station(t)
      bar(tag,5,cx,cy,ch+.016,cw*.79,.165,.047)
      bar(tag,0,cx,cy,ch+.046,cw*.58,.078,.018)
    if i in (1,3,4):
     shell(tag,1 if i!=3 else 2,[(y,x,z,w+.014,h+.014) for y,x,z,w,h in [station(.12),station(.21)]],.006)
    if i in (1,2,3,4):
     y,x,_,w,h=station(.53)
     bar(tag,0,x,y,h+.01,w*.88,.38,.04)
     for k in range(5):bar(tag,5,x,y-.14+k*.07,h+.045,w*.72,.035,.038)
     for k in [-1,1]:bar(tag,2,x+k*w*.47,y,h+.03,.036,.38,.035)
   for i in range(3):
    x=side*(.36+i*.595)
    bar('engine',0,x,-3.22,0,.54,.68,.78)
    bell(x,.272,(.85 if corvette else 1.26)-i*.1)
    for k in range(3):bar('engine',2 if k==1 else 5,x,-3.06-.18*k,.43,.45,.077,.09)
   # Recessed paired missile magazines under staggered deck shutters.
   if corvette:
    x=side*2.18
    shell(tag,0,[(-3.1,x,0,.58,.47),(-2.52,x,0,.86,.7),(1.6,x,0,.86,.7),(2.54,x*.89,0,.46,.39)])
    for k in range(4):
     y=-2.46+k*1.01
     shell(tag,4 if k!=1 else 1,[(y,x,0,.9,.74),(y+.12,x,0,.92,.78),(y+.95,x,0,.92,.78)])
     for d in [-.32,.32]:
      column(tag,0,x+d,y+.53,.796,.292,.045)
      column(tag,2,x+d,y+.53,.823,.239,.023)
      column(tag,0,x+d,y+.53,.842,.2,.04)
      bar(tag,5,x+d,y+.53,.867,.26,.055,.022)
     bar(tag,3,x+side*.88,y+.45,.39,.066,.32,.056)
    shell(tag,1,[(1.55,x,0,.9,.73),(2.1,x*.94,0,.68,.52),(2.68,x*.81,0,.36,.25)])
    for k in range(4):
     y=-2.46+k*1.01
     bar(tag,0,side*3.105,y+.51,0,.074,.74,.56)
     for j in range(3):bar(tag,5,side*3.148,y+.51,.15*j-.15,.052,.59,.071)
     bar(tag,2,side*3.09,y+.09,0,.105,.087,.71)
    for y in (-1.5,.51):
     bar(tag,0,side*2.08,y,.817,1.22,.06,.053)
    for i in range(4):
     bar(tag,5,side*2.13,1.67+i*.092,.694-i*.031,.54,.049,.09)
   else:
    # Flanking radiator shrouds, exposed trusses and rotating gun cradles.
    shell(tag,0,[(-3,side*2.11,0,.23,.22),(-2.41,side*2.37,0,.5,.5),(-.48,side*2.22,0,.34,.47),(.75,side*1.76,0,.17,.22)])
    for k in range(10):
     bar(tag,5,side*(2.55-k*.023),-2.27+k*.18,.49,.42,.074,.12)
    for x,y,z in [(1.46,-1.85,.86),(.87,1.64,.65)]:
     x*=side
     column(tag,0,x,y,z,.405,.16)
     column(tag,2,x,y,z+.09,.343,.061)
     shell(tag,4,[(y-.32,x,z+.25,.22,.11),(y-.13,x,z+.25,.34,.2),(y+.29,x,z+.21,.26,.115)])
     for d in [-.12,.12]:
      bar(tag,0,x+d,y+.51,z+.22,.094,.92,.106)
      bar(tag,5,x+d,y+.97,z+.22,.129,.19,.134)
   for k in range(10):
    y=-2.87+k*.25
    bar('core',5,side*.32,y,.803,.135,.121,.11)
   bar('core',2,side*.205,-1.62,.779,.048,2.52,.092)
   bar(tag,3,side*.73,2.73,.54,.068,.37,.058)
  # Raked command blister with a continuous visor and inset sensor crown.
  by=-1.52 if not corvette else .32
  bz=.79 if not corvette else .71
  for j,mat in enumerate([4,0,3,5]):
   z=bz+[.12,.36,.47,.54][j]
   h=[.28,.157,.048,.068][j]
   shell('bridge',mat,[(by-.89,0,z,.31,h),(by-.46,0,z,.55,h),(by+.32,0,z,.48,h),(by+.84-j*.09,0,z,.19,h*.44)])
  for k in range(3):
   x=(k-1)*.23
   column('bridge',0,x,by-.43,bz+.65,.072,.16)
   bar('bridge',5,x,by-.43,bz+.89,.043,.043,.46+(k%2)*.44)
  if not corvette:
   shell('gun',0,[(.18,0,.71,.37,.23),(1.38,0,.72,.28,.23),(5.07,0,.46,.18,.18),(6.37,0,.37,.13,.14)])
   for j in range(11):
    y=.54+j*.38
    bar('gun',5 if j%3 else 2,0,y,.99-.063*j*.38,.59-j*.019,.17,.085)
   for s in [-1,1]:bar('gun',3,s*.08,5.75,.59,.041,1.09,.045)
  else:
   shell('gun',4,[(1.32,0,.62,.44,.17),(2.57,0,.51,.28,.16),(4.5,0,.19,.27,.12)])
   for s in [-1,1]:bar('gun',0,s*.14,4.42,.19,.135,1.06,.12)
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
 # The hangar viewer does not animate these parts. Batch by finish.
 if name in ('vesper','isthme'):
  batches={}
  for tag,mat,vertices,indices in data:
   _,_,verts,ids=batches.setdefault(mat,['hull',mat,[],[]])
   offset=len(verts)//3
   verts.extend(vertices);ids.extend(i+offset for i in indices)
  data=list(batches.values())
 (out/(name+'.json')).write_text(json.dumps(data,separators=(',',':')))
