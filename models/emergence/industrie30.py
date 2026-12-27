"""blender -b -t 2 -P models/emergence/industrie30.py"""
import bpy,bmesh,math,gzip,struct
from mathutils import Vector,Matrix
from pathlib import Path
out=Path(__file__).resolve().parents[2]/'labs/emergence/usines'
out.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
colors=['233545','50687b','a4bdc6','f3efe0','e46828','ffc150','117a91','92e3ed','993d24']
mats=[]
for c in colors:
 m=bpy.data.materials.new(c)
 m.diffuse_color=[(n/255)**2.2 for n in bytes.fromhex(c)]+[1]
 mats.append(m)
bm=bmesh.new()
def piece(op,c,**kwargs):
 result=op(bm,**kwargs)
 for vert in result["verts"]:
  for face in vert.link_faces:face.material_index=c
def box(x,y,z,w,d,h,c=1):
 piece(bmesh.ops.create_cube,c,size=1,matrix=Matrix.Translation((x,y,z))@Matrix.Diagonal((w,d,h,1)))
def pipe(a,b,r,c=2,end=None):
 d=Vector(b)-Vector(a)
 mat=Matrix.Translation(Vector(a)+d*.5)@d.to_track_quat('Z','Y').to_matrix().to_4x4()
 piece(bmesh.ops.create_cone,c,cap_ends=True,segments=6 if r<1 else 12 if r<4 else 24,radius1=r,radius2=r if end is None else end,depth=d.length,matrix=mat)
def drum(x,y,z,r,h,c=2,end=None):pipe((x,y,z),(x,y,z+h),r,c,end)
def tank(x,y,r,h,c):
 drum(x,y,0,r+1.1,3,0)
 drum(x,y,3,r,h-3,c)
 drum(x,y,h,r,2.4,2,r*.46)
 drum(x,y,h+2.4,r*.39,1,1)
 for z in range(5,h,6):drum(x,y,z,r+.23,.55,1)
 drum(x,y,h-4,r+.25,2,4)
 for u in [-1,1]:box(x+u,y-r-.55,h/2,.27,.3,h+3,5)
 for z in range(2,h+2,2):box(x,y-r-.65,z,2.3,.3,.28,2)
def lattice(x,y,h,w=9):
 for a in [-1,1]:
  for b in [-1,1]:box(x+a*w/2,y+b*w/2,h/2,1,1,h,1)
 for i in range(0,h,9):
  box(x,y,i,w+2,w+2,.85,4)
  for s in [-1,1]:
   for k in (-1,1):
    pipe((x-k*w/2,y+s*w/2,i),(x+k*w/2,y+s*w/2,i+9),.29,2)
    pipe((x+s*w/2,y-k*w/2,i),(x+s*w/2,y+k*w/2,i+9),.29,2)
def hall(x,y,w,d,h,c):
 box(x,y,h/2,w,d,h,3)
 for z in range(4,h-1,4):
  box(x,y,z,w+.2,d+.2,2,0)
  box(x,y,z-.88,w+.8,d+.8,.4,c)
 for a in range(2,w,4):
  for b in [-1,1]:box(x-w/2+a,y+b*d/2,h/2,.54,.8,h,2)
 box(x,y,h,w+1,d+1,1,1)
 for a in range(4,w-2,7):
  box(x-w/2+a,y,h+1,5,6,2,2)
  drum(x-w/2+a,y,h+2,2,.48,0)
def base():
 box(0,0,-1.3,98,93,3,1)
 box(0,0,.2,96,91,.38,0)
 for j in range(-42,45,6):box(j,-41,.5,3,.44,.12,5)
def save(name):
 bm.normal_update()
 me=bpy.data.meshes.new(name)
 bm.to_mesh(me)
 for m in mats:me.materials.append(m)
 obj=bpy.data.objects.new(name,me)
 bpy.context.collection.objects.link(obj)
 obj.location.x=len(bpy.data.objects)*115
 me.calc_loop_triangles()
 data=bytearray()
 for tri in me.loop_triangles:
  n=tri.normal
  for i in tri.vertices:
   x,y,z=me.vertices[i].co
   data.extend(struct.pack('<hhhbbbBBB',round(x*200),round(z*200),round(-y*200),round(n.x*127),round(n.z*127),round(-n.y*127),*bytes.fromhex(colors[tri.material_index])))
 (out/(name+'.bin')).write_bytes(gzip.compress(data,mtime=0))
 print(name,len(data)//36,flush=True)
 bm.clear()
base()
for x,h in [(-32,53),(-14,81),(4,61)]:
 tank(x,16,6,h,2)
 for z in range(12,h,16):
  drum(x,16,z,8,1,1)
  for i in range(16):
   a=i*math.pi/8;b=a+math.pi/8
   p=(x+8*math.cos(a),16+8*math.sin(a),z+3)
   pipe(p,(x+8*math.cos(b),16+8*math.sin(b),z+3),.19,5)
   if i%2==0:drum(*p[:2],z,.17,3,5)
 pipe((x,16,h+3),(x,16,h+6),1,4)
 pipe((x,16,h+6),(x,4,h+6),1,4)
 drum(x,4,4,1,h+2,4)
for x in [-32,-12,8]:tank(x,-24,8.4,18,3)
for i in range(5):
 y=-11+i*2.7
 pipe((-42,y,5),(38,y,5),.96,[4,2,6,2,5][i])
 drum(38,y,1,.96,4,2)
for x in range(-39,38,12):box(x,-6,2,2,15,4,1)
hall(30,14,24,28,21,6)
lattice(34,35,72)
drum(34,35,0,2,81,8)
for i in range(3):drum(34,35,70+4*i,2.15,2,3)
for x in [23,34]:
 for y in range(-34,-13,4):pipe((x-5,y,6),(x+5,y,6),1.75,2)
 for a in [-3,3]:box(x+a,-24,2.4,1,24,5)
save('raffinerie')
base()
drum(0,0,0,24,3,1)
drum(0,0,3,19,.6,5)
drum(0,0,3.6,18,.5,0)
for i in range(24):
 a=i*math.pi/12
 drum(21*math.cos(a),21*math.sin(a),3,.54,.6,7)
for x in [-17,17]:
 lattice(x,9,81 if x<0 else 54)
 for z in range(16,76 if x<0 else 50,16):
  box(x*.72,6,z,13,6,1.3,4)
  for k in range(5):box(x*.72-6+k*3,3,z+1,.32,.32,2,5)
  box(x*.72,3,z+2,13,.24,.25,5)
 for y in [-28,-12,4,20]:tank(x*2.15,y,6.8,23,3)
 for i in range(3):pipe((x*2,-24+i*2,3),(x*.33,-24+i*2,3),.77,2)
hall(0,34,32,14,10,6)
drum(0,0,4,5,58,3)
for z in [8,37,55]:drum(0,0,z,5.1,3,0)
drum(0,0,62,5,14,3,.18)
for x in [-7,7]:
 drum(x,0,4,2.3,33,4)
 drum(x,0,37,2.3,7,3,.2)
save('cosmodrome')
base()
for x in [-25,19]:
 for z,r,t in [(0,18,15),(12,15,11),(24,11,10),(36,10,12)]:
  drum(x,15,z,r,12,2,t)
 drum(x,15,48,12.4,2,4)
 drum(x,15,50,11,.2,0)
hall(0,-22,73,25,18,4)
for x in [-37,37]:
 drum(x,-2,0,3,68,3,2)
 for z in [50,58,66]:drum(x,-2,z,2.3,3,8)
save('centrale')
base()
hall(-13,15,55,40,16,6)
for x in [-36,-26,-16,-6,4]:
 box(x,-5,4,8,.6,8,0)
 for y in [-16,-28]:
  for z in [3,8]:box(x,y,z,8,10,4.8,[4,6,1,8][(x+y+z)%4])
lattice(32,0,36)
box(18,0,38,60,6,4,5)
for x in [-9,44]:pipe((32,0,52),(x,0,40),.44,2)
box(32,0,45,2,2,15,4)
save('fret')
base()
for x in [-30,30]:hall(x,8,26,60,32,6)
hall(0,20,30,27,64,5)
for x in [-9,9]:hall(x,-23,14,28,17,4)
save('arcades')
# Stepped garden residences and street level retail.
base()
for x,y,h in [(-29,13,44),(23,19,64),(30,-21,23)]:
 hall(x,y,25,24,h,6)
 for z in range(7,h,8):
  box(x,y-14,z,25,5,1,3)
  box(x,y-16,z+1,25,.45,1.8,6)
  box(x-8,y-15,z+1,5,2,2,5)
 for dx in [-9,9]:box(x+dx,y+9,h+3,4,4,7,3)
for i in [-1,0,1]:
 box(i*14-9,-27,6,13,13,11,3)
 box(i*14-9,-34,5,11,1,7,6)
 box(i*14-9,-35,9,14,4,1,[4,5,6][i],)
save('jardins')
base()
hall(-6,13,78,27,19,6)
for x in [-35,-10,15]:
 box(x,-9,8,7,18,5,3)
 box(x,-9,8,7.2,18.1,2.4,6)
 box(x,-19,8,11,4,6,1)
 for s in [-1,1]:box(x+s*3,-19,3,1,1,6,2)
for i in range(-4,5):
 box(i*9,13,22,1.2,35,3.8,3)
 pipe((i*9,-4,23),(i*9,13,31),.64,5)
 pipe((i*9,13,31),(i*9,30,23),.64,5)
drum(35,-20,0,4,39,3)
drum(35,-20,39,4,4,1,9)
drum(35,-20,43,9,5,6,11)
drum(35,-20,48,11,2,3)
drum(35,-20,50,.6,13,4)
save('aerogare')
bpy.ops.wm.save_as_mainfile(filepath=str(Path(__file__).with_name('Industrie30.blend')),compress=True)
