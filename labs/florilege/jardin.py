"""blender -b -t 4 -P jardin.py. Local X right, Y north, Z up."""
import bpy,bmesh,random,math,struct,os,json
from math import sin,cos,pi
from mathutils import Vector,Euler
from functools import lru_cache
random.seed(27)
u=random.uniform
pick=random.choice
bpy.ops.wm.read_factory_settings(use_empty=True)
wood='974e34'; dark='633844'; pine='247864'; leaf='73b840';cream='fff1bb';red='ed5353';gold='ffbe39';ink='402b38';rose='ff9796'
parts={}
def model(name):
 global vs,fs,cs
 vs,fs,cs=parts[name]=[],[],[]
def append(v,f,c,p,r=(0,0,0)):
 n=len(vs);rot=Euler(r).to_matrix() if isinstance(r,tuple) else r
 vs.extend([rot@Vector(a)+Vector(p) for a in v])
 fs.extend([tuple(n+i for i in a) for a in f])
 cs.extend([c]*len(v))
@lru_cache(None)
def cube(x,y,z,b):
 m=bmesh.new();bmesh.ops.create_cube(m,size=1)
 for v in m.verts:v.co.x*=x;v.co.y*=y;v.co.z*=z
 bmesh.ops.bevel(m,geom=list(m.edges),offset=min(b,min(x,y,z)*.39),segments=1,affect='EDGES')
 m.verts.index_update()
 return [tuple(v.co) for v in m.verts],[tuple(v.index for v in f.verts) for f in m.faces]
def box(p,d,c,b=.035,r=(0,0,0)):append(*cube(*d,b),c,p,r)
def beam(p,q,w,c,d=None):
 a,b=Vector(p),Vector(q)
 box((a+b)*.5,(w,d or w,(a-b).length),c,.018,(b-a).to_track_quat('Z','Y').to_matrix())
def lathe(p,profile,c,n=12,r=(0,0,0),sy=1,lobes=0):
 v=[];f=[]
 for j,(z,x) in enumerate(profile):
  for i in range(n):
   a=2*pi*i/n;t=x*(1+.07*cos(lobes*a) if lobes else 1)
   v.append((t*cos(a),t*sin(a)*sy,z))
   k=j*n+i;l=j*n+(i+1)%n
   if j:f.append((k-n,l-n,l,k))
 f.extend([tuple(reversed(range(n))),tuple(range(len(v)-n,len(v)))])
 append(v,f,c,p,r)
def ball(p,x,y,z,c,r=(0,0,0),n=10):
 if n<=6:
  lathe(p,[(-z*.84,x*.51),(0,x),(z*.84,x*.51)],c,5,r,y/x)
  return
 lathe(p,[(z*sin(i*pi/6),x*cos(i*pi/6)) for i in range(-2,3)],c,n,r,y/x)
def blade(p,a,L,w,h,c):
 v=[];f=[]
 for i in range(5):
  t=i/4;z=h*t+L*.21*sin(t*pi);b=w*(.04+sin(t*pi))
  v.extend([(L*t,-b,z),(L*t,0,z+b*.4),(L*t,b,z)])
  k=i*3
  if i:f.extend([(k-3,k,k+1,k-2),(k-2,k+1,k+2,k-1)])
 append(v,f,c,p,(0,0,a))
def petals(p,size,c,num=6):
 x,y,z=p
 for i in range(num):
  a=2*pi*i/num
  ball((x+cos(a)*size*.6,y+sin(a)*size*.6,z),size*.55,size*.35,size*.29,c,(0,-.36,a),6)
 ball((x,y,z+.03),size*.46,size*.46,size*.41,gold,n=7)
def sprig(p,size=.23):
 for j in range(7):blade(p,j*2.4,size*u(.55,1.3),size*.39,size*u(.25,1.2),pick([pine,leaf,'aacf39','47a758']))
model('home')
box((0,0,1.05),(3.86,2.95,2.1),'ffe2a1')
for j in range(2):
 for i in range(9):box(((i-4)*.45,-1.5,.1+j*.2),(.44,.24,.21),pick(['ac8072','c89377','d69b80']))
for x in [-1.87,-.57,.57,1.87]:box((x,-1.525,1.07),(.14,.16,2.14),wood)
for z in [.44,2.1]:box((0,-1.54,z),(4,.17,.13),wood)
# Curved eaves and individually overlapping terracotta tiles
for side in [-1,1]:
 for j in range(9):
  t=j/9;x=side*(2.35*(1-t));z=2.06+1.3*t-.24*sin(t*pi)
  ang=side*math.atan((1.3-.24*pi*cos(t*pi))/2.35)
  for i in range(10):
   y=(i-4.5)*.381+.055*(j%2)
   box((x,y,z),(.47,.39,.148),pick(['d84639','e85d39','cd4339','f67743','e34c3b']),.06,(0,ang,0))
  box((x,-1.92,z-.082),(.44,.15,.19),wood,.035,(0,ang,0))
for i in range(11):ball((0,(i-5)*.36,3.38),.21,.25,.152,'fc8845')
for j in range(13):
 t=j/13
 box((0,0,2.21+t*.99),(3.04*(1-t),3,.135),'ffdc99')
for s in [-1,1]:
 beam((s*1.72,-1.69,2.27),(s*.56,-1.69,2.55),.096,wood)
# Gabled porch
for i in range(7):
 x=(i-3)*.131;h=1.36+math.sqrt(.48**2-x*x)
 box((x,-1.627,h/2),(.13,.12,h),['228e84','319b88'][i%2])
for j in range(11):
 a=(j+.5)*pi/11
 box((.545*cos(a),-1.65,1.33+.545*sin(a)),(.17,.18,.16),wood,.024,(0,-a,0))
ball((.29,-1.765,.77),.068,.068,.068,gold)
for x,z,s in [(-1.22,1.36,.41),(1.22,1.36,.41),(0,2.63,.285),(0,1.39,.17)]:
 for y,t,c in [(-1.715,s+.075,dark),(-1.75,s+.036,cream),(-1.78,s,'ffb747')]:
  ball((x,y,z),t,.049,t,c,n=18)
 for a in [0,pi/2]:box((x,-1.838,z),(s*2,.058,.047),wood,.01,(0,a,0))
 if x:
  box((x,-1.73,.825),(.98,.36,.25),wood)
  for i in range(6):
   pos=(x+(i-2.5)*.15,-1.83,u(.95,1.08));sprig(pos,.115);petals((pos[0],pos[1],pos[2]+.1),.093,pick([cream,rose,red]))
for i in range(2):box((0,-1.84-i*.25,.135-i*.075),(1.28+i*.15,.38,.16),'d4aa87')
box((1.4,.51,3.03),(.51,.52,1.46),'af6148')
for i in range(6):box((1.4,.51,2.76+i*.18),(.53,.54,.044),'e39268')
box((1.4,.51,3.82),(.7,.7,.21),wood)
for side in [-1,1]:
 for j in range(23):
  ball((side*u(1.7,2.25),u(-1.93,-1.6),u(.17,.65)),.24,.21,.23,pick([pine,leaf,'389f54']),n=7)
 for j in range(14):
  x=side*(2.2-j*.053)
  blade((x,-2,2.25+j*.026),u(0,6),.17,.094,u(-.36,.05),pick([pine,leaf]))
model('fence')
for z in [.23,.52]:box((0,0,z),(1.53,.1,.13),'c27c4a')
for x in [-.54,-.18,.18,.54]:
 box((x,-.06,.388),(.237,.106,.76),'f1b668')
 lathe((x,-.06,.75),[(0,.16),(.15,.024)],'f8c576',4,(0,0,.785),.48)
 for z in [.23,.52]:ball((x,-.122,z),.024,.018,.024,wood,n=6)
for i,c in enumerate(['fff9dd','ff8c91','a084f0','ffbd29']):
 model('flower'+str(i))
 for j in range(3):
  x,y=u(-.16,.16),u(-.14,.14);h=u(.16,.42)
  beam((x,y,0),(x,y,h),.025,pine);petals((x,y,h),u(.085,.135),c,5)
 sprig((0,0,0))
model('grass')
for j in range(8):blade((u(-.12,.12),u(-.1,.1),0),u(0,7),.09,.024,u(.08,.2),pick(['a6cd43','77b949','d2e859']))
for j,colors in enumerate([['38874c','6db941','94ce46'],['d75642','ff8555','ffad55'],['288369','35a479','70c766']]):
 model('tree'+str(j))
 lathe((0,0,0),[(0,.34),(.18,.23),(.86,.168),(1.82,.1)],wood)
 for i in range(6):
  a=i*2.4
  beam((0,0,.74),(.63*cos(a),.63*sin(a),1.53),.14,wood)
  beam((.47*cos(a),.47*sin(a),.02),(0,0,.28),.125,wood)
 for i in range(23):
  a=i*2.4;z=i/22;d=(1-z**2)*u(.54,.91)
  ball((d*cos(a),d*sin(a),1.52+1.03*z),.64,.62,.635,colors[min(2,int(z*3))],n=8)
 for i in range(34):
  a=i*2.4;z=u(0,1);d=1.34-z**2*.65
  p=(d*cos(a),d*sin(a),1.64+z*1.14)
  if i%3==0:ball(p,.114,.114,.13,[red,gold,'ffbd4b'][j])
  blade(p,a,.15,.09,.13,colors[2])
model('cap')
lathe((0,0,0),[(0,.1),(.1,.078),(.32,.058)],cream)
lathe((0,0,.25),[(0,.234),(.1,.212),(.205,.118),(.24,.04)],red)
for i in range(6):ball((.174*cos(i*1.047),.174*sin(i*1.047),.385),.039,.039,.037,cream,n=6)
model('plot')
box((0,0,.04),(1.09,1.09,.14),'97533b',.067)
for j in range(5):ball((0,(j-2)*.196,.115),u(.502,.57),.138,.061,pick(['bc7046','be714e','b36842']))
for i in range(25):ball((u(-.47,.47),u(-.48,.48),.17),.042,.033,.019,pick(['de9057','8d4a39']),n=5)
model('shoot')
sprig((0,0,0),.38)
for j in range(4):blade((0,0,0),1+j*1.57,.37,.11,.44,'bdda49')
for j,c in enumerate(['ff7c37','fd5572','9e82e0','57d7be']):
 for pet in [0,1]:
  model(('pet' if pet else 'fruit')+str(j))
  if j==0:
   lathe((0,0,.33),[(-.31,.14),(-.26,.32),(-.12,.39),(.09,.405),(.24,.33),(.31,.18),(.27,.045)],c,40,lobes=8)
  elif j==1:
   lathe((0,0,.32),[(-.32,.08),(-.18,.24),(.08,.38),(.24,.32),(.34,.18)],c,22)
   for i in range(25):
    a=i*2.4;z=(i%3)*.125;d=[.276,.339,.372][i%3]
    if not pet or sin(a)>-.5:ball((d*cos(a),d*sin(a),.2+z),.023,.022,.035,cream,n=6)
  elif j==2:
   ball((0,0,.36),.362,.36,.38,c,n=18)
   for i in range(7):
    a=i*2*pi/7;blade((0,0,.12),a,.44,.17,.23,'b398ff')
  else:
   ball((0,0,.37),.4,.4,.39,c,n=20)
   for i in range(7):ball((0,0,.23+i*.067),.424-.005*(i-2)**2,.416-.005*(i-2)**2,.095,['ff869d','ffb352','ffe679','bada76','75edd3','7dcade','cf9be5'][i])
  for i in range(6):blade((0,0,.65),i*1.047,.31,.102,u(-.096,.04),leaf)
  beam((0,0,.617),(.064,0,.86),.084,pine)
  blade((.056,0,.787),.13,.25,.108,.13,'a7d63a')
  if pet:
   for s in [-1,1]:
    ball((s*.19,0,.73),.095,.082,.219,cream,(0,s*.4,0))
    ball((s*.16,-.144,.082),.137,.167,.1,cream)
    ball((s*.362,-.09,.255),.1,.105,.148,cream,(0,-s*.55,0))
    ball((s*.14,-.38,.38),.052,.065,.082,ink)
    ball((s*.14-.016,-.435,.41),.02,.022,.022,'fffef9')
    ball((s*.23,-.33,.293),.068,.046,.039,rose)
   ball((0,-.415,.282),.039,.028,.026,ink)
model('keeper')
for s in [-1,1]:
 ball((s*.115,0,.136),.112,.153,.143,wood)
 ball((s*.262,0,.45),.098,.114,.187,cream,(0,-s*.34,0))
lathe((0,0,.22),[(0,.27),(.1,.278),(.39,.159)],'238789')
ball((0,.041,.901),.398,.366,.426,'813f33')
ball((0,-.128,.863),.334,.301,.338,'ffbf90')
for s in [-1,1]:
 ball((s*.125,-.398,.858),.037,.033,.059,ink)
 ball((s*.196,-.369,.794),.051,.021,.028,rose)
 for i in range(3):ball((s*.306,-.167,.944-.108*i),.08,.117,.127,'974531')
for i in range(5):ball(((i-2)*.116,-.329,1.087),.116,.075,.126,wood,(0,.47,0))
lathe((0,0,1.114),[(0,.53),(.043,.567),(.086,.38),(.234,.322),(.29,.215)],'ffcd69',24)
lathe((0,0,1.19),[(0,.387),(.077,.366)],red,24)
petals((.298,-.25,1.257),.126,cream)
model('cloud')
for i in range(10):
 a=i*2.4
 ball((.47*cos(a),.24*sin(a),u(0,.14)),.35,.351,.269,'e0f5ff')
ball((0,0,.27),.472,.398,.401,'fffdf3')
for i in [-1,1]:ball((i*.141,-.388,.412),.031,.05,.058,ink)
# Keep named, editable meshes. Pack indexed geometry and sRGB colours for WebGL.
out=bytearray();meta={}
for i,(name,(verts,faces,colors)) in enumerate(parts.items()):
 m=bpy.data.meshes.new(name);m.from_pydata(verts,[],faces);m.update()
 ob=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(ob)
 ob.location=(i%6*5,i//6*5,0)
 col=m.color_attributes.new(name='Paint',type='BYTE_COLOR',domain='POINT')
 for v,h in zip(col.data,colors):v.color_srgb=tuple(c/255 for c in bytes.fromhex(h))+(1,)
 mat=bpy.data.materials.new(name);mat.use_nodes=True
 attr=mat.node_tree.nodes.new('ShaderNodeVertexColor');attr.layer_name='Paint'
 mat.node_tree.links.new(attr.outputs[0],mat.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
 m.materials.append(mat)
 m.calc_loop_triangles()
 meta[name]=[len(out),len(verts),len(m.loop_triangles)*3]
 for v in m.vertices:out+=struct.pack('<fff',v.co.x,v.co.z,-v.co.y)
 for c in colors:out+=bytes.fromhex(c)+b'\xff'
 for tri in m.loop_triangles:out+=struct.pack('<HHH',*tri.vertices)
 while len(out)%4:out.append(0)
folder=os.path.dirname(os.path.abspath(__file__))
open(folder+'/garden.bin','wb').write(out)
json.dump(meta,open(folder+'/garden.json','w'))
bpy.ops.wm.save_as_mainfile(filepath=os.environ.get('FLORILEGE_BLEND','/workspace/Florilege.blend'))
# Keep the static diorama out of the phone's WebGL download.
live=bytearray();index={}
for key,(off,n,k) in meta.items():
 if key.startswith(('tree','grass','home','fence','cap')):continue
 index[key]=[len(live),n,k]
 live+=out[off:off+n*16+2*k]
 while len(live)%4:live.append(0)
open(folder+'/live.bin','wb').write(live)
json.dump(index,open(folder+'/live.json','w'))
