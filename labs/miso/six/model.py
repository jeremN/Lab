"""blender -b -t 4 -P model.py. Z up, X forward. Animation sampled in bone space."""
import bpy as b, math, json, os, numpy as np
from mathutils import Vector as V, Matrix
from math import sin,cos,pi
os.chdir(os.path.dirname(os.path.abspath(__file__)))
b.ops.wm.read_factory_settings(use_empty=True)
b.context.preferences.filepaths.save_version=0
scene=b.context.scene
# Build the kitten from cross sections. Every ring belongs to a named
# anatomical region, so neither the belly nor the tail can inherit a foot.
verts=[];polys=[];regions=[]
def loft(region,sections,longitudinal=False,n=28):
    first=len(verts)
    # Interpolate centre and radii separately to keep the cheeks round.
    rows=np.array(sections,dtype=float)
    for i in range(len(rows)-1):
        a,b0,c,d=rows[max(0,i-1)],rows[i],rows[i+1],rows[min(i+2,len(rows)-1)]
        for step in range(3 if i<len(rows)-2 else 4):
            t=step/3
            q,u,v,r,h=b0+.5*t*(c-a+t*(2*a-5*b0+4*c-d+t*(3*(b0-c)+d-a)))
            start=len(verts)
            for j in range(n):
                theta=2*pi*j/n
                U=u+max(.15,r)*cos(theta);V0=v+max(.15,h)*sin(theta)
                verts.append((q,U,V0) if longitudinal else (U,V0,q))
                regions.append(region)
                if start!=first:
                    k=start+j;l=start+(j+1)%n
                    polys.append((k-n,l-n,l,k))
    polys.extend([tuple(reversed(range(first,first+n))),tuple(range(start,start+n))])

loft('trunk',[
 (-79,0,62,1,1),(-74,0,62,18,20),(-60,0,62,31,34),
 (-39,0,63,38,39),(-14,0,64,37,39),(10,0,64,36,40),
 (31,0,66,36,39),(47,0,72,29,34),(59,0,79,18,24),(65,0,82,1,1)],True,40)
loft('face',[
 (52,68,0,1,1),(57,69,0,23,26),(68,67,0,36,42),(84,65,0,42,49),
 (100,64,0,42,48),(117,62,0,34,41),(130,61,0,23,28),(136,60,0,1,1)],n=44)
for side in [-1,1]:
    loft('ear6' if side==1 else 'ear7',[(95,62,side*23,26,22),(111,62,side*24,26,24),
      (130,60,side*26,20,20),(149,58,side*29,12,12),
      (161,57,side*31,6,6),(164,57,side*31,1,1)])
for i in range(4):
    fore=i<2;y=(-1 if i%2 else 1)*(16 if fore else 20)
    a=(36 if fore else -43,y,66);k=(25 if fore else -28,y,38);p=(43 if fore else -47,y,10)
    X=p[0]
    loft(i,[(0,X+3,y,6,6),(3,X+3,y,12,11),(9,X+2,y,14,13),
      (16,X,y,13,12),(24,X-5 if fore else X+5,y,12,12),
      (38,k[0],y,14 if fore else 17,13 if fore else 16),
      (53,a[0]-3,y,16 if fore else 22,15 if fore else 17),
      (66,a[0],y,15,14),(78,a[0],y,1,1)],n=24)
loft('tail',[(-202,0,74,.3,.3),(-200,0,74,4,4),(-196,0,74,5.3,5.3),
  (-169,0,74,5.7,5.7),(-136,0,74,6,6),(-106,0,74,6.6,6.6),
  (-79,0,74,8,8),(-67,0,74,10,10),(-61,0,74,1,1)],True,18)
mesh=b.data.meshes.new('Chaton · profils')
mesh.from_pydata(verts,[],polys);mesh.update()
cat=b.data.objects.new('Miso',mesh);scene.collection.objects.link(cat)
b.context.view_layer.objects.active=cat
cat.select_set(True)
b.ops.object.shade_smooth()
mat=b.data.materials.new('Encre');mat.diffuse_color=(.003,.003,.004,1);cat.data.materials.append(mat)
import subprocess
animation=json.loads(subprocess.check_output(['node','bake.mjs']))
spec=animation['bones']
b.ops.object.armature_add(enter_editmode=True)
rig=b.context.object
rig.name='Miso · colonne et quatre appuis'
rig.show_in_front=True
bones=rig.data.edit_bones
bones.remove(bones[0])
for i,item in enumerate(spec):
    bone=bones.new(item['name'])
    bone.head=item['p']
    children=[child for child in spec if child['parent']==i]
    bone.tail=children[0]['p'] if children else bone.head+V((-11,0,0) if i>=24 else (9,0,0))
    if item['parent']>=0:bone.parent=bones[spec[item['parent']]['name']]
b.ops.object.mode_set(mode='OBJECT')
xyz=np.array(verts)
x,y,z=xyz.T
skin=np.zeros((len(verts),len(spec)))
# Restrict every section to a chain. Blend between neighbouring pivots.
def chain(region,axis,joints):
    select=np.array([r==region for r in regions])
    centres=np.array([spec[i]['p'][axis] for i in joints])
    for i,k in enumerate(joints):
        skin[select,k]=np.interp(xyz[select,axis],centres,np.eye(len(joints))[i])
chain('trunk',0,[0,1,2,3,4])
chain('tail',0,list(range(35,23,-1)))
for i in range(4):chain(i,2,[11+4*i,10+4*i,9+4*i,8+4*i])
skin[np.array([r=='face' for r in regions]),5]=1
for i in [6,7]:
    mask=np.array([r=='ear'+str(i) for r in regions])
    skin[mask,i]=np.clip((z[mask]-114)/27,0,1)
    skin[mask,5]=1-skin[mask,i]
assert np.allclose(skin.sum(axis=1),1)
idx=np.argsort(skin,axis=1)[:,-4:]
w=np.take_along_axis(skin,idx,axis=1)
for k,item in enumerate(spec):
    group=cat.vertex_groups.new(name=item['name'])
    for j in np.flatnonzero(skin[:,k]):group.add([int(j)],float(skin[j,k]),'REPLACE')
modifier=cat.modifiers.new('Squelette','ARMATURE')
modifier.object=rig
pb=rig.pose.bones
frame=0
scene.render.fps=24
for mode,clip in animation['clips'].items():
    scene.timeline_markers.new(mode,frame=frame+1)
    for sample in clip:
        frame+=1
        matrices=[]
        for i,item in enumerate(spec):
            joint=pb[item['name']]
            rest=joint.bone.matrix_local
            M=Matrix(np.reshape(sample['M'][i*12:i*12+12],(3,4)).tolist()+[[0,0,0,1]])
            M.translation.z+=sample['height']
            world=M@rest
            parent=item['parent']
            if parent<0:local=rest.inverted()@world
            else:local=rest.inverted()@joint.parent.bone.matrix_local@matrices[parent].inverted()@world
            matrices.append(world)
            joint.matrix_basis=local
            joint.keyframe_insert('location',frame=frame)
            joint.keyframe_insert('rotation_quaternion',frame=frame)
scene.frame_end=frame;scene.frame_set(1)
cat.data.calc_loop_triangles()
faces=np.array([t.vertices[:] for t in cat.data.loop_triangles],dtype='<u2')
with open('miso.bin','wb') as file:
    for arr in [xyz.astype('<f4'),idx.astype('uint8'),w.astype('<f4'),faces]:file.write(arr.tobytes())
json.dump(dict(count=len(x),bones=[j['name'] for j in spec]),open('poses.json','w'))
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('Miso.blend'),compress=True)
