"""Extend the four-action skeleton. Inputs and output paths in README."""
import bpy as b, sys, os, numpy as np, struct
from math import *
from mathutils import Vector,Matrix
from pathlib import Path
src,name=sys.argv[-2:]
s=b.context.scene;rig=b.data.objects['Course'];rune=name=='rune'
parts=sorted([o for o in s.objects if o.type=='MESH'],key=lambda o:o.get('pose',0))
for col in s.collection.children:col.hide_viewport=False
def vertices(graph):
 points=[]
 for o in parts:
  ob=o.evaluated_get(graph);m=ob.data
  p=np.empty(len(m.vertices)*3,np.float32);m.vertices.foreach_get('co',p)
  points.append(p.reshape(-1,3)@np.array(ob.matrix_world.to_3x3()).T+np.array(ob.matrix_world.translation))
 return np.concatenate(points)
rest=vertices(b.context.evaluated_depsgraph_get())
raw=Path(name+'.bin').read_bytes()
stored=np.ndarray((len(rest),3),'<i2',raw,offset=24,strides=(12,2))/5000
assert np.max(abs(stored-rest))<.0002
exec(Path(__file__).with_name('patron6.py').read_text())
b.context.view_layer.objects.active=rig
b.ops.object.mode_set(mode='EDIT')
digits={}
for side in [-1,1]:
 hand=[o for o in parts if o.get('hand')==side]
 assert len(hand)==25
 for i in range(5):
  finger=hand[3+i*5:8+i*5] if i<4 else hand[-2:]
  base=finger[0]
  start=sum((v.co for v in base.data.vertices),Vector())/len(base.data.vertices)
  k=['Index','Majeur','Annulaire','Auriculaire','Pouce'][i]+str(side)
  bone=rig.data.edit_bones.new(k);bone.parent=rig.data.edit_bones['Main'+str(side)]
  bone.head=start;bone.tail=start+Vector((-.043*side if i==4 else 0,.024,-.193))
  digits[k]=(side,i,finger)
b.ops.object.mode_set(mode='OBJECT')
for key,(side,i,objs) in digits.items():
 for o in objs:
  group=o.vertex_groups.new(name=key)
  for v in o.data.vertices:
   w=min(1,max(0,((2.394 if i==4 else 2.329)-v.co.z)/.086))
   group.add([v.index],w,'REPLACE')
   o.vertex_groups['Main'+str(side)].add([v.index],1-w,'REPLACE')
def turn(k,x=0,y=0,z=0):
 p=rig.pose.bones[k];axes=p.bone.matrix_local.to_3x3()
 rot=Matrix.Rotation(radians(z),3,'Z')@Matrix.Rotation(radians(y),3,'Y')@Matrix.Rotation(radians(x),3,'X')
 p.rotation_quaternion=(axes.inverted()@rot@axes).to_quaternion()
 p.keyframe_insert('rotation_quaternion',frame=s.frame_current)
def pose(frame,action,angles,curl):
 s.frame_set(frame)
 for p in rig.pose.bones:
  p.location=(0,0,0);p.keyframe_insert('location',frame=frame)
  turn(p.name,*angles.get(p.name,(0,0,0)))
 for key,(side,i,objs) in digits.items():
  t=curl if side==1 else 12
  turn(key,t*(.49 if i==4 else .8+.1*i),side*((1.5-i)*3.9 if i!=4 else 9),0)
 graph=b.context.evaluated_depsgraph_get()
 v=vertices(graph)
 piv=[rig.pose.bones[k].head for k in ('Tête','Coude-1','Coude1')]
 out=np.zeros(len(v),dtype=[('position','<i2',3),('pad','u1',3)])
 assert np.max(abs(v))<6.55
 out['position']=np.rint(v*5000)
 Path(name+'-'+action+'.bin').write_bytes(raw[:24]+out.tobytes()+np.asarray(piv,'<f4').tobytes())
pose(5,'garde',{'Dos':(6,-6,9),'Bras1':(-37,-28,-2),'Coude1':(-95,11,0),'Main1':(-13,10,5),'Bras-1':(-13,14,2),'Coude-1':(-31,-22,4),'Cuisse-1':(-3,17,1),'Cuisse1':(5,-9,-3)},48)
pose(6,'appel',{'Dos':(-3,5,-11),'Bras1':(-32,-58,7),'Coude1':(-119,37,-12),'Main1':(-19,18,-6),'Bras-1':(11,19,0),'Coude-1':(-41,-7,4),'Cuisse1':(-7,-8,2),'Genou1':(10,0,0)},-6)
pose(7,'horizon',{'Dos':(-6,4,-18),'Bras1':(-64,-56,2),'Coude1':(-84,46,-7),'Main1':(16,-18,0),'Bras-1':(15,9,0),'Coude-1':(-24,17,0),'Cuisse1':(2,-9,0),'Cuisse-1':(-9,9,0)},-4)
pose(8,'envol',{'Dos':(19,-9,22),'Bras-1':(-78,33,8),'Coude-1':(-18,-12,9),'Main-1':(12,6,0),'Bras1':(24,-53,7),'Coude1':(-16,-14,0),'Cuisse1':(-51,-9,7),'Genou1':(39,0,0),'Cuisse-1':(32,23,2),'Genou-1':(50,0,0)},16)
s.frame_end=8
# Attach each portrait to a shared bone space without disturbing expression keys.
rig.data.pose_position='REST';b.context.view_layer.update()
for o in parts:
 if o.get('head') and not o.get('neck') or o.name==('Patron.008' if rune else 'Cerclage'):o.hide_render=True;o.hide_viewport=True
with b.data.libraries.load(src) as (available,load):load.objects=available.objects
mounts={}
for k in ('Tête','Dos'):
 parent=b.data.objects.new('Support '+k,None);s.collection.objects.link(parent)
 parent.parent=rig;parent.parent_type='BONE';parent.parent_bone=k
 b.context.view_layer.update()
 parent.matrix_world=Matrix.Translation((0,0,4.83))@Matrix.Scale(.355,4)
 mounts[k]=parent
for o in load.objects:
 if not o or o.type!='MESH' or o.hide_render:continue
 if o.name.startswith(('Atelier • Veste','Atelier • Épaule','Atelier • Capuche','Atelier • Ourlet','Atelier • Cordon','Atelier • Glissière','Atelier • Chemise','Atelier • Encolure','Pèlerine')):continue
 s.collection.objects.link(o)
 torso=o.name.startswith(('Cou','Atelier • Col','Atelier • Point','Atelier • Patte','Atelier • Croisé','Atelier • Bord','Atelier • Rivet','Atelier • Anneau','Atelier • Repli','Atelier • Liseré','Chemisier','Serti','Soutache','Revers','Boucle','Petite perle','Sphere','Sphère'))
 o.parent=mounts['Dos' if torso else 'Tête']
rig.data.pose_position='POSE'
s.frame_set(6);b.context.view_layer.update()
for i,n in enumerate(['Course / salut','Revers','Appui','Élan','Garde','Appel','Horizon','Envol']):s.timeline_markers.new(n,frame=i+1)
b.ops.wm.save_as_mainfile(filepath=os.environ.get('EPREUVES_OUT','/tmp')+'/'+name.capitalize()+'-6.blend',compress=True)
