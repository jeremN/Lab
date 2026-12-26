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

H=(-43,0,66); S=(36,0,69); F=(65,0,93)
loft('trunk',[
 (-79,0,62,1,1),(-74,0,62,18,20),(-60,0,62,31,34),
 (-39,0,63,38,39),(-14,0,64,37,39),(10,0,64,36,40),
 (31,0,66,36,39),(47,0,72,29,34),(59,0,79,18,24),(65,0,82,1,1)],True,40)
loft('face',[
 (52,68,0,1,1),(57,69,0,23,26),(68,67,0,36,42),(84,65,0,42,49),
 (100,64,0,42,48),(117,62,0,34,41),(130,61,0,23,28),(136,60,0,1,1)],n=44)
for side in [-1,1]:
    loft('face',[(95,62,side*23,26,22),(111,62,side*24,26,24),
      (130,60,side*26,20,20),(149,58,side*29,12,12),
      (161,57,side*31,6,6),(164,57,side*31,1,1)])
legs={}
for i in range(4):
    fore=i<2;y=(-1 if i%2 else 1)*(16 if fore else 20)
    a=(36 if fore else -43,y,66);k=(25 if fore else -28,y,38);p=(43 if fore else -47,y,10)
    legs[i]=a,k,p
    X=p[0]
    loft(i,[(0,X+3,y,6,6),(3,X+3,y,12,11),(9,X+2,y,14,13),
      (16,X,y,13,12),(24,X-5 if fore else X+5,y,12,12),
      (38,k[0],y,14 if fore else 17,13 if fore else 16),
      (53,a[0]-3,y,16 if fore else 22,15 if fore else 17),
      (66,a[0],y,15,14),(78,a[0],y,1,1)],n=24)
tail=[(-67-13*i,0,74) for i in range(11)]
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
b.ops.object.armature_add(enter_editmode=True)
rig=b.context.object;rig.name='Miso · appuis IK';rig.show_in_front=True
bones=rig.data.edit_bones;bones.remove(bones[0])
def bone(name,a,z,parent=None):
    d=bones.new(name);d.head=a;d.tail=z
    if parent:d.parent=bones[parent]
def control(name,p):bone(name,p,V(p)+V((10,0,0)))
for name,p in [('bassin',H),('garrot',S),('tete',F)]:control(name,p)
for i,(a,k,p) in legs.items():
    bone('haut%d'%i,a,k);bone('bas%d'%i,k,p,'haut%d'%i);control('patte%d'%i,p)
for i in range(10):bone('queue%d'%i,tail[i],tail[i+1])
control('lombaires',(-6,0,68))
for i in range(2):control('omoplate%d'%i,(31,(-1 if i else 1)*19,73))
b.ops.object.mode_set(mode='POSE')
pb=rig.pose.bones
for i in legs:
    ik=pb['bas%d'%i].constraints.new('IK');ik.target=rig;ik.subtarget='patte%d'%i;ik.chain_count=2
b.ops.object.mode_set(mode='OBJECT')
names=list(pb.keys());groups=[cat.vertex_groups.new(name=n) for n in names]
# Smooth the wrist and ankle within the limb only.
xyz=np.array(verts)
x,y,z=xyz.T
sig=lambda a:1/(1+np.exp(-a))
mask=lambda region:np.array([float(r==region) for r in regions])
trunk=mask('trunk')
front=sig(x/10)
weights=[(1-front)*trunk,front*trunk,mask('face')]
for i in legs:
    w=mask(i)
    upper=sig((z-38)/5);paw=sig((21-z)/2.4)
    weights.extend([w*upper,w*(1-upper)*(1-paw),w*paw])
tailw=mask('tail')
for i in range(10):
    weights.append(tailw*np.maximum(0,1-abs(np.clip((-x-73.5)/13,0,9)-i)))
lumbar=np.exp(-((x+6)/22)**2)*sig((z-42)/6)*.82
shoulder=np.exp(-((x-31)/16)**2)*sig((z-51)/5)*.81
weights.extend([(weights[0]+weights[1])*lumbar,weights[1]*shoulder*sig(y/3),weights[1]*shoulder*sig(-y/3)])
weights[0]*=1-lumbar
weights[1]*=(1-lumbar)*(1-shoulder)
weights=np.array(weights).T
idx=np.argsort(weights,axis=1)[:,-4:]
w=np.take_along_axis(weights,idx,axis=1);w/=w.sum(axis=1)[:,None]
for j,row in enumerate(idx):
    for k,i in enumerate(row):groups[i].add([j],float(w[j,k]),'REPLACE')
m=cat.modifiers.new('Appuis','ARMATURE');m.object=rig
frames={};frame=0
def place(name,p,angle=0,yaw=0):
    d=pb[name];rest=d.bone.matrix_local
    d.matrix=Matrix.Translation(p)@Matrix.Rotation(yaw,4,'Z')@Matrix.Rotation(-angle,4,'Y')@rest.to_3x3().to_4x4()
    d.keyframe_insert('location');d.keyframe_insert('rotation_quaternion')
for mode in ['sit','walk','run','rest']:
    frames[mode]=[]
    scene.timeline_markers.new(mode,frame=frame+1)
    for j in range(20):
        frame+=1;scene.frame_set(frame)
        t=j*pi/10;run=mode=='run';sit=mode=='sit';rest=mode=='rest'
        bob=sin(t)*(1.2 if sit or rest else 0) if sit or rest else -cos(t*(1 if run else 2))*(4 if run else 1.6)
        hip=(-17,0,38) if sit else (-39,0,29) if rest else (-43+(3*cos(t) if run else 0),1.6*sin(t),62+bob)
        neck=(21,0,83+bob) if sit else (29,0,30+bob) if rest else (36-(3*cos(t) if run else 0),-1.6*sin(t),67+bob)
        face=(29,0,124+bob) if sit else (62,0,43+bob) if rest else (68-(3*cos(t) if run else 0),-2*sin(t),91+bob*.55)
        yaw=.49+.035*sin(t) if sit else -.35 if rest else 0
        place('bassin',hip,.5 if sit else -.14*sin(t) if run else 0);place('garrot',neck,.55 if sit else .12*sin(t) if run else 0);place('tete',face,0,yaw)
        bend=.65 if sit else -.12*sin(t) if run else 0
        place('lombaires',(V(hip)+V(neck))*.5+V((0,0,3+(3*sin(t) if run else 0))),bend)
        for i in range(2):
            side=1-i*2
            phase=t+(0 if not i else .65 if run else pi)
            sweep=0 if sit or rest else cos(phase)
            place('omoplate%d'%i,V(neck)+V((-5+3*sweep,side*19,4-1.5*sweep)),.55 if sit else -.13*sweep)
        for i,(a,k,p) in legs.items():
            f=i<2;u=t+([0,.65,pi,pi+.65] if run else [0,pi,pi*.65,pi*1.65])[i]
            base=neck if f else hip
            anchor=(base[0],p[1]+base[1],base[2]-5 if f else base[2])
            foot=(34 if f else 5,p[1]*.79,11) if sit else (66 if f else -17,p[1],10) if rest else (p[0]+(29 if run else 16)*cos(u),p[1],10+max(0,-sin(u))*(21 if run else 12))
            place('haut%d'%i,anchor);place('patte%d'%i,foot)
        v=V(hip)+V((-24,0,8 if not(sit or rest) else -14))
        for i in range(10):
            pitch=(-.29 if i<3 else .018+.061*sin(t-i*.52)) if sit else (-.2 if i<2 else .007+.038*sin(t-i*.52)) if rest else (
                .18+.46*sin(i*.31-.6)+.11*sin(t-i*.37) if run else
                .1+1.16*sin(i*.237)+.105*sin(t-i*.36))
            turn=(.36*i if rest else -.63+.60*cos(i*.51) if sit else .028*i)+.1*sin(t-i*.33)
            place('queue%d'%i,v,-pitch,turn)
            v+=V((-(9.1 if sit else 13)*cos(pitch)*cos(turn),-(9.1 if sit else 13)*cos(pitch)*sin(turn),(9.1 if sit else 13)*sin(pitch)))
        b.context.view_layer.update()
        matrices=[(pb[n].matrix@pb[n].bone.matrix_local.inverted()) for n in names]
        frames[mode].append([round(v,5) for M in matrices for row in list(M)[:3] for v in row])
scene.frame_end=frame;scene.frame_set(1)
cat.data.calc_loop_triangles()
faces=np.array([t.vertices[:] for t in cat.data.loop_triangles],dtype='<u2')
with open('miso.bin','wb') as file:
    for arr in [xyz.astype('<f4'),idx.astype('uint8'),w.astype('<f4'),faces]:file.write(arr.tobytes())
json.dump(dict(count=len(x),frames=frames),open('poses.json','w'),separators=(',',':'))
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('Miso.blend'),compress=True)
