"""Blender 4.3.2 • run on Mica-ambre.blend, -- mica or -- rune.
Coordinates of portrait controls are in the 420px study frame. Depth is estimated."""
import bpy as b,sys,random,os
from math import *
from mathutils import Vector
D=b.data; S=b.context.scene; S.frame_set(1)
who=sys.argv[-1]; R=who=='Rune'
rng=random.Random(137)
def mat(name,c,metal=0):
 m=D.materials.new(name);m.diffuse_color=(*c,1);m.roughness=.69;m.metallic=metal
 return m
def palette(name,cols):return [mat(name+' %02d'%i,col) for i,col in enumerate(cols)]
wheat=palette("Safran",[(.097,.032,.018),(.25,.095,.044),(.41,.172,.07),(.6,.294,.12),(.84,.452,.192),(1,.635,.301),(1,.8,.482)])
ink=palette("Cassis",[(.012,.004,.014),(.027,.011,.029),(.05,.024,.044),(.096,.039,.061),(.171,.072,.089),(.27,.12,.136),(.41,.201,.18)])
gold=mat('Fil de laiton',(.84,.462,.153),.64)
hair=ink if R else wheat
def xyz(x,y,d):return Vector(((x-210)/131.66,-d,(181-y)/131.66))
def mesh(name,v,f,p,indices=None):
 m=D.meshes.new(name);m.from_pydata(v,[],f);m.update()
 o=D.objects.new(name,m);S.collection.objects.link(o)
 for col in p:m.materials.append(col)
 for i,poly in enumerate(m.polygons):
  poly.use_smooth=True
  if indices:poly.material_index=indices[i]
 return o
def bez(P,t):
 a=list(map(Vector,P))
 while len(a)>1:a=[u.lerp(v,t) for u,v in zip(a,a[1:])]
 return a[0]
def tube(name,fn,rad,m,n=40,k=7):
 v=[];f=[];axis=Vector((0,1,0))
 for i in range(n+1):
  t=i/n;pt=fn(t);direction=(fn(min(1,t+.001))-fn(max(0,t-.001))).normalized()
  if abs(direction.dot(axis))>.999:axis=Vector((1,0,0))
  perp=direction.cross(axis).normalized();axis=perp.cross(direction).normalized()
  r=rad(t) if callable(rad) else rad
  for j in range(k):
   a=tau*j/k;v.append(pt+r*(axis*cos(a)+perp*sin(a)))
   if i:
    l=i*k+j;h=i*k+(j+1)%k;f.append((l-k,h-k,h,l))
 return mesh(name,v,f,[m])
def line(P,r,m,name='Trait'):
 q=[xyz(*p) for p in P]
 return tube(name,lambda t:bez(q,t),lambda t:r*(.025+sin(pi*t)**.66),m,32,5)
def lock(P,w,tone=3,p=None,shine=.33):
 p=p or hair
 q=[xyz(*a) for a in P]
 v=[];f=[];ids=[];N=28;M=14
 streak=[rng.choice([-1,0,0,0,0,1]) for j in range(M)]
 for i in range(N+1):
  t=i/N;a=bez(q,t)
  tangent=bez(q,min(1,t+.002))-bez(q,max(0,t-.002))
  side=Vector((tangent.z,0,-tangent.x)).normalized()
  width=w*(.008+(.33+.67*sin(pi*t)**.6)*(1-t**4)**.65)/131.66
  for j in range(M+1):
   u=2*j/M-1
   v.append(a+side*(width*u)+Vector((0,-width*(.32*(1-u*u)+.033*sin(u*13+t*3)),0)))
   if i*j:
    l=len(v)-1;f.append((l-M-2,l-M-1,l,l-1))
    value=tone+streak[j-1]+int(1.95*exp(-((t-shine+.02*sin(18*u))/.074)**2))-int(abs(u)>.66)-int(t<.12)
    ids.append(0 if j==1 else min(6,max(1,value)))
 o=mesh('Ruban de cheveux',v,f,p,ids)
 solid=o.modifiers.new('Épaisseur','SOLIDIFY');solid.thickness=.004
def remap(o,fn):
 # Preserve relative keys, including the closed lid poses.
 for layer in (o.data.shape_keys.key_blocks if o.data.shape_keys else [None]):
  for v in (layer.data if layer else o.data.vertices):
   v.co=fn(*v.co)
def gauss(x,c,w):return exp(-((x-c)/w)**2)
def fit(x,y,z):
 # Relative width follows the temples, the zygoma, jaw and chin.
 profile=[(-1.1,.88),(-.94,.945),(-.76,.94),(-.54,.944),(-.32,.985),(-.19,1),(0,1),(.48,1),(.9,.976)]
 if R:profile=[(-1.1,.84),(-.95,.87),(-.72,.92),(-.51,.91),(-.29,.968),(-.18,1),(0,1),(.48,.99),(.9,.94)]
 f=1
 for (a,l),(c,r) in zip(profile,profile[1:]):
  if a<=z<c:
   t=(z-a)/(c-a);f=l+(r-l)*t*t*(3-2*t)
 if abs(x)<.23 and y<-.48 and -.8<z<-.5:
  z+=.0075*tanh((-z-.66)/.016)*gauss(z,-.66,.044)*gauss(x,0,.155)
 if R:
  z+=.042*min(1,max(0,(-.2-z)/.79))**1.5
  y+=.041*gauss(z,-.42,.155)*gauss(x,0,.16)*gauss(y,-.84,.22)
 else:z-=.024*gauss(z,-1,.19)
 return (x*f,y,z)
for o in list(S.objects):
 if o.type!='MESH':continue
 n=o.name
 if n.startswith(('Mesh_','Mica ·','Atelier')):
  continue
 if n.startswith('Sourcil'):
  remap(o,lambda x,y,z:(x,y,z))
 elif n.startswith('Hachure'):remap(o,lambda x,y,z:(x,y,z))
 elif n.startswith(('Cil','Pointe')):remap(o,lambda x,y,z:(x,y-.002,z))
 elif n=='Mica • cage' or n.startswith(('Arcade','Langue')):remap(o,fit)
if not R:
 for o in S.objects:
  if o.name.startswith(('Atelier • Anneau','Atelier • Patte','Atelier • Rivet')):
   o.location.x+=.408;o.location.y-=.075;o.location.z-=.091;o.rotation_euler.z+=.063
  if o.name.startswith(('Atelier • Col','Atelier • Croisé','Atelier • Repli','Atelier • Bord','Atelier • Liseré','Atelier • Point')):
   o.scale.x*=1.147
  if o.name in ('Mesh_1','Mesh_2','Mesh_3','Mica · mèches à la gouache','Atelier • Raie et mèches tirées'):
   def crown(x,y,z):
    return x*(1+.024*gauss(z,.58,.29)),y,z-.078*gauss(x,0,.52)*gauss(z,1.05,.34)
   remap(o,crown)
 for s in [-1,1]:
  def L(P,w,k):lock([(210+s*x,y,d) for x,y,d in P],w,k)
  L([(2,85,.568),(28,46,.71),(58,112,.825),(73,186,.691)],11,4)
  L([(7,81,.644),(32,76,.841),(39,127,.891),(35,158,.811)],7,5)
  L([(23,91,.75),(29,135,.919),(15,175,.88),(10,178,.856)],2.9,4)
  L([(48,103,.571),(57,147,.867),(91,201,.613),(90,254,.541)],4.6,4)
  L([(77,159,.46),(95,253,.57),(110,340,.57),(69,362,.743)],3.8,4)
  for j in range(5):
   h=j*2
   line([(210+s*x,y,d) for x,y,d in [(43,94+h,.59),(117+h,212,.768),(69-h,256,.86),(103+h,323,.66)]],.0025,wheat[j])
  for j in range(5):
   h=j*7
   L([(69+h,71,.20),(79+h,112,.46),(135+h,91-h,.43),(132-h,44,.16)],7,3+j%3)
   line([(210+s*x,y,d) for x,y,d in [(63+h,90,.178),(72+h,8,.411),(191-h,19+h,.405),(140+h,123,.163)]],.004,wheat[1+j%2])
  L([(83,116,.256),(108,135,.391),(173,75,.491),(128,45,.276)],6,3)
  L([(122,128,.191),(166,103,.391),(122,43,.459),(81,62,.166)],7,4)
  L([(156,81,.156),(137,45,.511),(81,64,.474),(94,116,.24)],5,4)
  L([(87,48,.13),(122,23,.427),(169,90,.437),(153,119,.18)],7,4)
  line([(210+s*x,y,d) for x,y,d in [(101,55,.22),(199,65,.382),(181,189,.372),(118,141,.145)]],.005,wheat[1])
 for o in S.objects:
  if o.name.startswith(("Ruban de cheveux","Trait")):
   remap(o,lambda x,y,z:(x,y+.12*gauss(x,0,.4)*gauss(z,.4,.6),z))
else:
 exec(open('rune.py').read())
exec(open('ajuster.py').read())
exec(open('finition.py').read())
