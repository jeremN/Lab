"""blender -b -t 4 -P model.py. Z up, X forward. Animation sampled in bone space."""
import bpy as b, math, json, os, numpy as np
from mathutils import Vector as V, Matrix
from math import sin,cos,pi
os.chdir(os.path.dirname(os.path.abspath(__file__)))
b.ops.wm.read_factory_settings(use_empty=True)
b.context.preferences.filepaths.save_version=0
scene=b.context.scene
parts=[]
def ball(p,r,axis=None):
    b.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=16,location=p)
    obj=b.context.object
    obj.scale=r
    if axis: obj.rotation_euler=axis.to_track_quat('Z','Y').to_euler()
    parts.append(obj)
def rod(a,z,r):
    a,z=V(a),V(z)
    ball((a+z)/2,(r,r,(z-a).length/2+r*.79),z-a)
H=(-43,0,66); S=(36,0,69); F=(65,0,93)
# Separate rib cage and lumbar volumes, with a tucked flank.
ball((14,0,66),(53,34,37))
ball((-25,0,69),(43,31,31))
rod((33,0,69),(60,0,91),30)
ball(H,(35,34,37));ball(S,(37,34,36))
ball(F,(41,44,40))
for s in [-1,1]:
    verts=[];faces=[]
    for i,(z,x,y,w,d) in enumerate([(8,0,21,25,27),(32,-1,24,20,20),(51,-3,27,14,14),(65,-5,28,7,7),(70,-5,28,3,4),(71,-5,27,1,1)]):
        for j in range(24):
            a=2*pi*j/24
            verts.append((65+x+d*cos(a),s*y+w*sin(a),93+z))
            k=i*24+j;l=i*24+(j+1)%24
            if i: faces.append((k-24,l-24,l,k))
    faces.extend([tuple(reversed(range(24))),tuple(range(120,144))])
    data=b.data.meshes.new('Oreille');data.from_pydata(verts,[],faces)
    o=b.data.objects.new('Pointe',data);scene.collection.objects.link(o);parts.append(o)
legs={}
for i in range(4):
    fore=i<2;y=(-1 if i%2 else 1)*(16 if fore else 20)
    a=(36 if fore else -43,y,66);k=(25 if fore else -28,y,38);p=(43 if fore else -47,y,10)
    legs[i]=a,k,p
    rod(a,k,13 if fore else 16)
    ball((a[0]-3,y,58),(13 if fore else 18,12 if fore else 14,23))
    # Narrow wrist, rounded hock, low metacarpal pad.
    hock=(p[0]-4,y,18)
    rod(k,hock,10 if fore else 11);rod(hock,p,8.5)
    ball(k,(10,9,10));ball((p[0]+4,y,8),(12,10,8.5))
tail=[(-67-13*i,0,74) for i in range(11)]
# Continuous taper avoids a scalloped outline between controls.
b.ops.mesh.primitive_cone_add(vertices=32,radius1=5.1,radius2=8.3,depth=130,location=(-132,0,74),rotation=(0,pi/2,0))
parts.append(b.context.object)
ball(tail[-1],(5.2,5.2,5.2))
for o in parts:o.select_set(True)
b.context.view_layer.objects.active=parts[0]
b.ops.object.join();cat=b.context.object;cat.name='Miso'
b.ops.object.transform_apply(location=True,rotation=True,scale=True)
cat.data.remesh_voxel_size=2.45
b.ops.object.voxel_remesh()
m=cat.modifiers.new('Velours','SMOOTH');m.factor=.84;m.iterations=5
b.ops.object.modifier_apply(modifier=m.name)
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
# Soft overlapping envelopes, excluding the opposite limb at the paws.
xyz=np.array([v.co[:] for v in cat.data.vertices])
x,y,z=xyz.T
sig=lambda a:1/(1+np.exp(-a))
head=sig((x+.85*(z-88)-33)/4)*sig((z-54)/4)
tailw=sig((-x-75)/2.8)
leg=sig((48-z)/5)*sig((abs(x)-17)/3)*sig((abs(y)+np.maximum(0,32-z)-6)/3)
front=sig(x/7)
weights=[(1-front)*(1-leg)*(1-head)*(1-tailw),front*(1-leg)*(1-head)*(1-tailw),head]
for i in legs:
    w=leg*(front if i<2 else 1-front)*sig(y*(-1 if i%2 else 1)/1.6)
    upper=sig((z-37)/4);paw=sig((15-z)/2)
    weights.extend([w*upper,w*(1-upper)*(1-paw),w*paw])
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
        hip=(-16,0,35) if sit else (-39,0,29) if rest else (-43+(3*cos(t) if run else 0),2*sin(t),62+bob)
        neck=(21,0,83+bob) if sit else (29,0,30+bob) if rest else (36-(3*cos(t) if run else 0),-3*sin(t),69+bob)
        face=(31,0,128+bob) if sit else (62,0,43+bob) if rest else (68-(3*cos(t) if run else 0),-2*sin(t),91+bob*.55)
        yaw=.49+.035*sin(t) if sit else -.35 if rest else 0
        place('bassin',hip,.5 if sit else -.14*sin(t) if run else 0);place('garrot',neck,.55 if sit else .12*sin(t) if run else 0);place('tete',face,0,yaw)
        bend=.65 if sit else -.12*sin(t) if run else 0
        place('lombaires',(V(hip)+V(neck))*.5+V((0,0,3+(3*sin(t) if run else 0))),bend)
        for i in range(2):
            side=1-i*2
            phase=t+(0 if not i else .65 if run else pi)
            sweep=0 if sit or rest else cos(phase)
            place('omoplate%d'%i,V(neck)+V((-5+6*sweep,side*19,4-3*sweep)),.55 if sit else -.13*sweep)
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
