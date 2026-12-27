"""blender -b -t 2 -P models/emergence/habitat31.py"""
from pathlib import Path
import bpy,bmesh,math,struct,gzip
from mathutils import Matrix
folder=Path(__file__).resolve().parent
out=folder.parents[1]/'labs/emergence/usines'
bpy.ops.wm.read_factory_settings(use_empty=True)
palette='20354a 386580 e5f2ee fff5da ee7738 ffc75f 149baf 74dbe7 717f88 4b8064 89b85f 223958 ffd792 90ecff c5d1d1 b86444 864434 394759'.split()
mats=[]
for hexcode in palette:
 m=bpy.data.materials.new(hexcode)
 m.diffuse_color=[(n/255)**2.2 for n in bytes.fromhex(hexcode)]+[1]
 mats.append(m)
bm=bmesh.new()
def face(v,c):
 bm.faces.new(v).material_index=c
def loft(x,y,z,w,d,h,c,r=0,shift=0,shrink=0):
 r=min(r,w*.4,d*.4)
 a,b=w/2,d/2
 points=[(-a+r,-b),(a-r,-b),(a,-b+r),(a,b-r),(a-r,b),(-a+r,b),(-a,b-r),(-a,-b+r)] if r else [(-a,-b),(a,-b),(a,b),(-a,b)]
 def ring(t):return [bm.verts.new((x+u*(1-t*shrink),y+v*(1-t*shrink)+shift*t,z+t*h)) for u,v in points]
 low,high=ring(0),ring(1)
 face(low[::-1],c);face(high,c)
 for i in range(len(points)):face([low[i-1],low[i],high[i],high[i-1]],c)
def tree(x,y,z):
 loft(x,y,z,1,1,5,8)
 for v in bmesh.ops.create_icosphere(bm,subdivisions=1,radius=1,matrix=Matrix.Translation((x,y,z+6))@Matrix.Diagonal((3,3,4,1)))['verts']:
  for f in v.link_faces:f.material_index=9 if f.calc_center_median().z<z+6 else 10
def park(x,y,z,w,d):
 loft(x,y,z,w,d,.8,9,2)
 if hd:
  for i in range(int(w/8)):tree(x-w/2+4+i*8,y,z+.8)
def cap(x,y,z,w,d):
 loft(x,y,z,w,d,1,2,3)
 loft(x,y,z+1,w-3,d-3,.6,8,2)
 if not hd:return
 loft(x,y+d*.17,z+1.6,w*.75,d*.33,1,11)
 for i in range(-2,3):loft(x+i*w*.14,y+d*.17,z+2.6,.33,d*.33,.18,7)
 for a in [-1,1]:
  loft(x+a*3.1,y-d*.21,z+1.6,5.6,4.7,1.9,14)
  loft(x+a*3.1,y-d*.21,z+3.5,4,3.8,.36,0,1.4)
def wing(x,y,z,w,d,n,accent,step=0):
 # Continuous glazing, inset mechanical spine and walkable projecting floors.
 h=n*4
 loft(x,y,z,w,d,h,1,3,step)
 for k in range(0,n,1 if hd else 3):
  v=y+step*k/n
  loft(x,v,z+k*4,w+2,d+2,1.05,2 if k%4 else accent,3)
  if hd:
   for s in [-1,1]:
    for j in range(5,int(w)-3,6):
     px=x-w/2+j
     if (k*11+j*7+s+int(x))%5<2:
      loft(px,v+s*d*.5,z+k*4+1.5,3.9,.45,1.86,12 if (j+k)%3 else 13)
    if k%3==1:
     loft(x,v+s*(d/2+1),z+k*4,w*.7,3.6,.7,3)
     loft(x,v+s*(d/2+2.6),z+k*4+.7,w*.69,.28,.97,6)
 for s in [-1,1]:
  loft(x+s*(w/2-.8),y,z,3,d*.53,h+2,2,1,step)
  loft(x+s*(w/2+.73),y,z+h*.22,.47,d*.25,h*.73,accent,0,step*.73)
  if hd:
   for j in range(4,int(w)-2,6):loft(x-w/2+j,y+s*d*.5,z,.55,.88,h,14,0,step)
 cap(x,y+step,z+h,w+2,d+2)
def court():
 for s in [-1,1]:
  wing(28*s,2,2,21,54,9 if s==1 else 6,6)
 wing(0,23,2,32,16,5,5)
 park(0,-6,2,26,23)
 loft(0,-9,2.81,10,14,.4,7,3)
def twins():
 for s in [-1,1]:
  wing(22*s,6*s,2,26,29,20 if s==1 else 15,4,5*s)
  park(23*s,-28,2,28,8)
 for z in [19,47]:
  loft(0,1,z,19,10,4,6,1)
  loft(0,1,z+4,20,11,1,2)
  loft(0,-4,z+1,19,.3,1.7,13)
def terraces():
 for k in range(4):
  y=-24+k*16
  wing(0,y,2,57-k*6,14,3+k*3,6 if k%2 else 4)
  park(0,y-1,18+k*12,32-k*4,5)
def villas():
 for s in [-1,1]:
  for x in [-26,13]:
   y=s*19
   wing(x,y,2,19,21,3 if x<0 else 4,6)
   loft(x+15,y,2,11,20,7,2,2)
   park(x+15,y,9,10,14)
   loft(x+14,y-10,2,7,.4,4,0)
def sail():
 wing(-18,1,2,28,29,16,6,10)
 wing(13,-6,2,22,22,11,4,-9)
 loft(-18,11,67,22,22,14,2,5,5,.44)
 loft(-18,16,81,4,4,12,1,1)
 loft(-18,16,93,2,2,2,12)
 park(17,21,2,34,11)
def market():
 for s in [-1,1]:
  wing(s*24,7,2,24,49,4,4)
  for j in range(4):
   loft(s*24,-22,2+j*4,24,8,.95,5,1)
 for j in range(7):
  y=-18+j*7
  loft(0,y,16,27,6.8,4,7,1,0,.25)
  loft(0,y,20,21,1,.65,2)
def forum():
 for z,r,h,c,end in [(2,33,5,14,32),(7,28,10,1,35),(17,36,2,2,36),(19,31,9,6,24),(28,25,2,2,25),(30,22,6,1,14),(36,14,1,13,14)]:
  for v in bmesh.ops.create_cone(bm,cap_ends=True,segments=32 if hd else 16,radius1=r,radius2=end,depth=h,matrix=Matrix.Translation((0,0,z+h/2)))['verts']:
   for f in v.link_faces:f.material_index=c
 for i in range(16):
  t=math.pi*i/8
  loft(31*math.sin(t),31*math.cos(t),2,2,2,16,2)
 park(0,-37,2,29,5)
def lab():
 wing(0,13,2,63,24,6,6)
 for s in [-1,1]:
  wing(s*22,-14,2,17,22,4,5)
  loft(s*22,-14,22,14,14,7,2,5,0,.53)
 park(0,-15,2,15,28)
def brick(x,y,w,d,n):
 h=n*4
 loft(x,y,2,w,d,h,15,1)
 for z in range(3,h+2,4):
  for sign in [-1,1]:
   loft(x,y+sign*d/2,z,w-1,.43,2.4,0)
   if hd:
    for j in range(3,w-1,5):
     loft(x-w/2+j,y+sign*d/2,z,1.4,.74,2.6,15)
     if (j+z)%3==0:loft(x-w/2+j+1.9,y+sign*d/2,z+.28,1.6,.64,1.8,12)
 loft(x,y,h+2,w+1,d+1,1,3)
 loft(x,y,h+3,w+1,d+1,4,17,1,0,.33)
 loft(x,y,h+7,w*.66,d*.66,.5,16)
 if hd:
  for i in [-1,1]:
   loft(x+i*w*.25,y,h+6,2.2,2.2,4,15)
   loft(x+i*w*.25,y,h+10,2.6,2.6,.4,3)
  for j in range(1,w-5,6):
   loft(x-w/2+j+2,y-d*.48,2,4.7,1,3,11)
   loft(x-w/2+j+2,y-d*.57,5,5,3,.65,5 if j%4 else 6)
def passage():
 for s in [-1,1]:brick(0,s*21,64,16,5 if s==1 else 4)
 for j in range(-2,3):loft(j*7,0,9,6.6,28,2,7,0,0,.2)
 for x in [-28,28]:park(x,0,2,12,16)
def verriere():
 for s in [-1,1]:brick(s*25,1,20,45,5)
 wing(0,9,2,26,22,10,6)
 park(0,-18,2,23,21)
def ateliers():
 for x in [-26,0,26]:brick(x,14,20,28,3 if x else 5)
 wing(-11,-17,2,48,15,3,4)
 park(24,-20,2,16,16)
for index,build in enumerate([court,twins,terraces,villas,sail,market,forum,lab,passage,verriere,ateliers]):
 for hd in [False,True]:
  name=build.__name__+('-hd' if hd else '-lo')
  loft(0,0,-2.5,98,93,3,8,5)
  loft(0,0,.5,90,84,1.5,14,4)
  for s in [-1,1]:
   loft(43*s,0,2,1,68,.08,2)
   if hd:
    for y in [-31,0,31]:
     loft(43*s,y,2,.56,.56,4.7,8)
     loft(43*s,y,6.7,1.1,1.1,1,12)
  if hd:
   for s in [-1,1]:
    park(s*23,36,2,24,5)
    loft(s*23,-35,2,26,2,.56,8)
    for k in [-1,1]:loft(s*23+k*6,-35,2.56,9,1.7,.5,3)
  build()
  bm.normal_update()
  mesh=bpy.data.meshes.new(name)
  bm.to_mesh(mesh)
  for m in mats:mesh.materials.append(m)
  obj=bpy.data.objects.new(name,mesh)
  bpy.context.collection.objects.link(obj)
  obj.location=(index%4*115,index//4*115,0)
  obj.hide_set(not hd);obj.hide_render=not hd
  mesh.calc_loop_triangles()
  data=bytearray()
  for tri in mesh.loop_triangles:
   n=tri.normal
   for i in tri.vertices:
    x,y,z=mesh.vertices[i].co
    data.extend(struct.pack('<hhhbbbBBB',round(x*200),round(z*200),round(-y*200),round(n.x*127),round(n.z*127),round(-n.y*127),*bytes.fromhex(palette[tri.material_index])))
  (out/(name+'.bin')).write_bytes(gzip.compress(data,mtime=0))
  print(name,len(data)//36)
  bm.clear()
bpy.ops.wm.save_as_mainfile(filepath=str(folder/'Habitat31.blend'),compress=True)
