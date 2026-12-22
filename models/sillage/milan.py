"""Milan, patrouilleur à double quille et magasin dorsal."""
import bpy, bmesh, math
from pathlib import Path
from math import sin,cos,pi
bpy.ops.wm.read_factory_settings(use_empty=True)
mats=[]
for name,rgb in zip(['Carbone','Acier','Céramique','Coque','Livrée','Cuivre','Ombre','Arête','Ambre','Glace','Verre'],[0x202935,0x697483,0xd4d8d5,0xa7c6ce,0xbd5027,0xb58a52,0x10141a,0x899aa3,0xffbd63,0x7affff,0x144261]):
 m=bpy.data.materials.new(name)
 m.diffuse_color=tuple(((rgb>>i&255)/255)**2 for i in [16,8,0])+(1,)
 mats.append(m)
def mesh(name,v,f,mat,b=.008,id=0):
 d=bpy.data.meshes.new(name)
 d.from_pydata(v,[],f)
 bm=bmesh.new();bm.from_mesh(d);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(d);bm.free()
 o=bpy.data.objects.new(name,d);bpy.context.collection.objects.link(o)
 for m in mats:d.materials.append(m)
 for p in d.polygons:p.material_index=mat
 if b:
  mod=o.modifiers.new('Chanfrein','BEVEL');mod.width=b;mod.segments=2
 o['armor']=id
 return o
def join(name,rings,mat,b=.008,id=0):
 n=len(rings[0]);v=sum(rings,[])
 faces=[tuple(range(n)),tuple(range(len(v)-n,len(v)))]
 for j in range(len(rings)-1):
  for i in range(n):
   a=j*n+i;c=j*n+(i+1)%n;faces.append((a,c,c+n,a+n))
 return mesh(name,v,faces,mat,b,id)
def plate(name,outline,z,h,mat,b=.007,id=0):
 return join(name,[[(x,y,k) for x,y in outline] for k in (z,z+h)],mat,b,id)
def pad(name,x,y,z,l,w,h,m,b=.004,id=0):
 return plate(name,[(x+u*l/2,y+v*w/2) for u,v in [(-1,-1),(1,-1),(1,1),(-1,1)]],z,h,m,b,id)
def body(name,frames,m):
 return join(name,[[(x,y+w*u,z+h*v) for u,v in [(-.68,1),(.68,1),(1,.32),(1,-.38),(.62,-1),(-.62,-1),(-1,-.38),(-1,.32)]] for x,y,z,w,h in frames],m,.012)
def disk(x,y,z,r,h,m):
 return plate('Couronne',[(x+r*cos(i*pi/20),y+r*sin(i*pi/20)) for i in range(40)],z,h,m,.002)
body('Quille',[(-1.41,0,-.035,.33,.13),(-.95,0,-.03,.73,.21),(-.3,0,-.07,.82,.16),(.57,0,-.04,.63,.18),(1.54,0,0,.24,.1)],0)
body('Étrave',[(.45,0,.07,.29,.12),(1.05,0,.06,.36,.175),(1.69,0,.03,.13,.085)],3)
body('Passerelle',[(.55,0,.2,.19,.085),(.74,0,.23,.21,.115),(1.16,0,.197,.09,.04)],10)
body('Visière',[(.54,0,.285,.18,.04),(.68,0,.337,.19,.04),(1.03,0,.276,.106,.022)],2)
pad('Fond du magasin',-.04,0,.083,1.02,.52,.034,6)
for s in [-1,1]:
 body('Longeron',[(x,s*y,z,w,h) for x,y,z,w,h in [(-1.39,.68,0,.235,.215),(-1.08,.68,0,.31,.29),(-.62,.57,0,.4,.235),(-.18,.54,0,.44,.17),(.65,.395,0,.32,.135),(1.39,.23,0,.18,.092)]],1)
 def armor(points,z,h,m=3):
  return plate('Écaille',[(x,s*y) for x,y in points],z,h,m,.012)
 armor([(-1.31,.43),(-.88,.315),(-.48,.41),(-.67,.88),(-1.33,.952)],.16,.114)
 armor([(-1.28,.97),(-.58,.91),(-.38,1.08),(-.96,1.184)],-.058,.208)
 armor([(-.84,.878),(-.62,.41),(-.28,.29),(.017,.308),(-.28,.89),(-.43,1.07)],.13,.14,2)
 armor([(-.376,1.05),(-.135,.66),(.69,.61),(.89,.71),(-.16,1.058)],.054,.155)
 armor([(.678,.588),(.745,.293),(1.48,.114),(1.325,.441),(.916,.686)],.063,.132,2)
 armor([(.96,.652),(1.38,.432),(1.565,.152),(1.662,.185),(1.48,.449)],-.04,.109,4)
 armor([(-1.27,.915),(-.826,.874),(-.798,.835),(-1.26,.862)],.274,.009,4)
 for j in range(7):
  pad('Échangeur',-.73+j*.06,s*(.751-.025*j),.264,.029,.175,.012,0)
 # The shoulder armour ends at the circular well, leaving the firing arc clear.
 for r,z,h,m in [(.211,.112,.053,0),(.188,.165,.018,7),(.169,.183,.008,6),(.124,.191,.013,1)]:
  disk(.313,s*.481,z,r,h,m)
 for i in range(12):
  a=i*pi/6
  pad('Verrou',.313+.18*cos(a),s*.481+.18*sin(a),.183,.013,.013,.008,5,.001)
 for j in range(6):
  x=-.437+j*.155
  pad('Râtelier',x,s*.118,.117,.13,.19,.066,1)
  pad('Conteneur',x,s*.113,.181,.1,.152,.04,5 if j%3==0 else 7)
  pad('Attache',x,s*.119,.22,.022,.15,.006,0,.001)
  pad('Témoin',x,s*.064,.226,.013,.021,.005,8,.001)
  pad('Panneau coulissant',x,s*.121,.249,.15,.237,.027,3,.004,s*(j+1))
  pad('Guide',x,s*.214,.276,.116,.018,.006,4,.001,s*(j+1))
 for edge in [-.526,.437]:pad('Rail transversal',edge,s*.138,.103,.025,.278,.175,1)
 pad('Balise',-.069,s*.254,.212,.865,.015,.022,9)
 # Faceted cowl ducts and external vernier thrusters.
 for j in range(10):
  x=-1.263+j*.043
  pad('Ailette',x,s*.367,.127,.019,.122,.106,7)
 for x,y in [(-.964,1.172),(-.73,1.12),(.39,.857)]:
  for w,d,m in [(.148,0,0),(.102,.023,7),(.086,.042,6),(.056,.05,9)]:
   pad('Vernier',x,s*(y+d),-.015,w,.06,w*.64,m)
 for j in range(9):
  x=.951+j*.043
  pad('Hublot',x,s*(.49-.38*(x-.951)),.194,.024,.022,.009,9 if j%3 else 0,.001)
 for j in range(16):
  a=j*pi/8
  body('Pétale divergent',[(x,s*.68+r*cos(a),r*sin(a),w,w) for x,r,w in [(-1.625,.242,.013),(-1.455,.2,.022),(-1.34,.213,.016)]],5 if j%4==0 else 7)
body('Dorsale arrière',[(-1.432,0,0,.106,.144),(-1.1,0,.055,.38,.236),(-.56,0,.061,.274,.221)],3)
for j in range(9):pad('Extracteur',-1.242+j*.069,0,.271,.039,.249,.025,0)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(Path(__file__).with_name('Milan.blend')),compress=True)
