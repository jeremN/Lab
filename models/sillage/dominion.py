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
 if name=='isthme':
  # A wide overhanging flight deck around a recessed double hangar.
  frames=[(-5.3,1.42),(-4.4,2.38),(-1.6,2.49),(1.6,2.08),(4.9,1.32),(6.1,.81),(6.45,.42)]
  shell('keel',0,[(y,0,-.16,w*.81,.61) for y,w in frames])
  shell('belly',5,[(y,0,-.67,w*.64,.22) for y,w in frames])
  for s in (-1,1):
   for j,((a,u),(b,v)) in enumerate(zip(frames,frames[1:])):
    def rail(t,scale,z,w,h):
     r=u+t*(v-u)
     return a+t*(b-a),s*r*scale,z,r*w,h
    for z in (-.43,.41):
     shell('armour',4,[rail(t,.56,z,.46,.165) for t in (.006,.994)])
    shell('channel',0,[rail(t,.80,0,.088,.36) for t in (0,1)])
    for z in (-.16,.145):
     shell('pipe',5,[rail(t,.89,z,.034,.027) for t in (0,1)],.006)
    count=int((b-a)*4)+1
    for k in range(count):
     t=k/count
     shell('frame',5 if k%4 else 2,[rail(f,.904,0,.046,.33) for f in (t,t+.21/count)],.006)
     if k%3:
      shell('bay',3,[rail(f,.89,.06,.025,.026) for f in (t+.32/count,t+.86/count)],.004)
    for k in range(3):
     shell('deck',1 if j==2 and k==0 else 4,[rail(t,.57,.566,.37,.051) for t in ((k+.014)/3,(k+.986)/3)],.012)
    shell('stripe',2,[rail(t,.79,.622,.014,.008) for t in (.01,.99)],.003)
   for i in range(3):
    x=s*(.25+i*.49)
    shell('engine',0,[(-5.62,x,0,.225,.33),(-5.21,x,0,.273,.41)])
    bar('engine',3,x,-5.627,0,.36,.025,.43)
   for y in (-3.81,-2.61,1.3,2.65):
    x=s*(1.63 if y<0 else 1.15)
    column('turret',0,x,y,.64,.31,.12)
    column('turret',4,x,y,.76,.237,.19)
    for d in (-.084,.084):bar('turret',5,x+d,y+.32,.79,.071,.62,.082)
   for j in range(23):
    bar('deck',3 if j%5==0 else 4,s*.37,-.7+j*.26,.635,.048,.161,.018)
  shell('deck',0,[(-5.21,0,.55,.49,.079),(5.63,0,.55,.49,.079),(6.4,0,.55,.24,.079)])
  # Offset the island to clear the flight lane, with a projecting control room.
  for i in range(4):
   z=.71+i*.27
   w=[.69,.55,.44,.67][i]
   for m,d,h in [(4,0,.151),(0,.146,.067),(3,.16,.031)]:
    shell('bridge',m,[(-4.27+i*.21,-.91,z+d,w*.69,h),(-3.1,-.91,z+d,w+.012*m,h),(-1.08-i*.34,-.91,z+d,w*.63,h)])
  for i in range(-2,3):
   column('mast',5,-.91+i*.17,-3.11,1.93,.038,.72 if i else 1.49)
  for z in (2.12,2.31):bar('mast',0,-.91,-3.11,z,.64,.06,.066)
  for j in range(11):
   y=-4.85+j*.31
   bar('deck',4,0,y,.639,.034,.18,.019)
  for s in (-1,1):
   for j in range(6):
    y=-1.69+j*.52
    x=s*(2.18-.064*j)
    bar('vent',0,x,y,.625,.36,.44,.035)
    for k in range(5):bar('vent',5,x,y-.16+.08*k,.65,.31,.033,.048)
   for y in (3.4,4.19):
    x=s*.86
    bar('hatch',5,x,y,.628,.41,.69,.028)
    bar('hatch',4,x,y,.65,.33,.59,.024)
    for k in range(3):bar('hatch',0,x,y+.07*k,.666,.24,.036,.015)
   for j in range(3):
    bar('deck',4,s*(.14+j*.09),4.97,.639,.052,.59,.017)
  for j in range(7):
   bar('radar',5,-.91,-3.58+j*.087,1.79,.76,.045,.095)
  for j in range(4):
   column('sensor',0,-1.34+.31*j,-2.61,1.78,.071,.22)
   column('sensor',3,-1.34+.31*j,-2.61,1.898,.047,.029)
 elif name=='vesper':
  # Curved blade pairs arch over an exposed luminous gravity chamber.
  shell('seed',0,[(-4.7,0,.6,.05,.04),(-2.2,0,.16,1.02,.59),(-.74,0,0,1.21,.88),(1.4,0,0,.71,.42),(3.8,0,.08,.019,.016)])
  for s in (-1,1):
   for i in range(4):
    def blade(t,w,h,d=0):
     arc=math.sin(math.pi*t)
     width=.009+(.51-.051*i)*arc**.74
     x=.41+i*.24+arc*(.55+i*.43)+t*(.26+i*.29)
     z=(.86-i*.59)*arc+(.47-i*.34)*(1-t)**3+.41*math.sin(5*t+i*.52)
     return -4.7+i*.62+t*(11.2-i*.94),s*(x+d*width),z,width*w,width*h
    shell('vein',3,[blade(t/28,.72,.34) for t in range(29)],.003)
    for j in range(6):
     lo=j/6;hi=(j+1)/6
     shell('scale',1 if (i+j)%3 else 5,[blade(lo+t/6,1,.85) for t in (.03,.22,.46,.7,.96)],.012)
     shell('ridge',2,[blade(lo+t/6,.39,1.02,.28) for t in (.16,.34,.61,.89)],.009)
     shell('light',3,[blade(lo+t/6,.066,.132,.985) for t in (.27,.55,.81)],.004)
    for t in (.24,.37,.51):
     y,x,z,w,h=blade(t,1,1)
     shell('barb',1,[(y-1.82,x+s*.91,z+.81,.009,.009),(y-.38,x+s*.32,z+.21,.16,.14),(y,x,z,.27,.25)])
   for j in range(9):
    y=-2.6+j*.37
    shell('rib',5,[(y-.51,s*2.39,-.32,.04,.05),(y-.21,s*1.52,0,.15,.19),(y,s*.42,0,.23,.27)])
  for i in range(7):
   column('reactor',3 if i%2 else 2,0,0,.84+.05*i,.69-i*.084,.061)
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
   offset=len(vertices)//3
   vertices.extend(round(v,4) for p in m.vertices for v in p.co)
   indices.extend(i+offset for f in m.loop_triangles for i in f.vertices)
  data.append([tag,mat,vertices,indices])
 (out/(name+'.json')).write_text(json.dumps(data,separators=(',',':')))
