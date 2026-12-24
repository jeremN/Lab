"""Rig de Mica, appelé par portraits.py. Angles locaux en degrés autour de X monde."""
from mathutils import Matrix
data=b.data.armatures.new('Mica')
rig=b.data.objects.new('Course',data)
sc.collection.objects.link(rig)
b.context.view_layer.objects.active=rig
b.ops.object.mode_set(mode='EDIT')
angles={}
def bone(key,a,z,parent,angle):
    v=data.edit_bones.new(key);v.head=a;v.tail=z
    if parent:v.parent=data.edit_bones[parent]
    angles[key]=angle
bone('Hanches',(0,0,2.8),(0,0,3.07),None,0)
bone('Dos',(0,0,3.07),(0,0,4.51),'Hanches',17)
bone('Tête',(0,0,4.51),(0,0,5.27),'Dos',-20)
for side in [-1,1]:
    p=str(side)
    shoulder=(.428*side,0,4.02);elbow=(.605*side,-.04,3.17)
    hip=(.211*side,0,2.8);knee=(.27*side,-.04,1.63)
    bone('Bras'+p,shoulder,elbow,'Dos',43 if side>0 else -66)
    bone('Coude'+p,elbow,(.64*side,-.12,2.45),'Bras'+p,-24 if side>0 else -55)
    bone('Cuisse'+p,hip,knee,'Hanches',-59 if side>0 else 21)
    bone('Genou'+p,knee,(.26*side,0,.46),'Cuisse'+p,69 if side>0 else 76)
b.ops.object.mode_set(mode='OBJECT')
for collection in sc.collection.children:collection.hide_viewport=False
b.context.view_layer.update()
for o in meshes:
    arm=o.get('arm');leg=o.get('leg')
    if arm:a,z,h='Bras'+str(arm),'Coude'+str(arm),3.17
    elif leg:a,z,h='Cuisse'+str(leg),'Genou'+str(leg),1.63
    elif o.get('head') or o.get('pose'):a=z='Tête';h=0
    else:a,z,h='Dos','Hanches',3.07
    groups={k:o.vertex_groups.new(name=k) for k in set([a,z])}
    for v in o.data.vertices:
        t=min(1,max(0,.5+(v.co.z-h)/.46))
        if t:groups[a].add([v.index],t,'REPLACE')
        if t<1:groups[z].add([v.index],1-t,'REPLACE')
    mod=o.modifiers.new('Pose','ARMATURE');mod.object=rig
    mod.use_deform_preserve_volume=True
# Deux poses clés. La rotation du buste entraîne bras et tête.
data.pose_position='POSE'
for frame,file in [(1,'mica-course'),(2,'mica-revers')]:
    sc.frame_set(frame)
    for k,angle in angles.items():
        pose=rig.pose.bones[k]
        axes=pose.bone.matrix_local.to_3x3()
        if frame==1:
            rotation=Matrix.Rotation(radians(angle),3,'X')
        else:
            x,y,z={'Dos':(4,-4,23),'Tête':(-10,7,67),'Coude1':(-19,0,0),
                   'Bras1':(8,0,0),'Coude-1':(-32,0,0)}.get(k,(0,0,0))
            rotation=Matrix.Rotation(radians(z),3,'Z') @ Matrix.Rotation(radians(y),3,'Y') @ Matrix.Rotation(radians(x),3,'X')
        pose.rotation_quaternion=(axes.inverted() @ rotation @ axes).to_quaternion()
        pose.keyframe_insert('rotation_quaternion',frame=frame)
    export(file)
sc.frame_set(1)
sc.frame_end=2
data.pose_position='REST'
for collection in sc.collection.children:collection.hide_viewport=collection.hide_render
