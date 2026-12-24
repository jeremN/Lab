"""Rig de Mica et Rune, appelé par portraits.py. Angles locaux en degrés autour de X monde."""
from mathutils import Matrix
data=b.data.armatures.new(name.capitalize())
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
    bone('Main'+p,(.586*side,-.117,2.50),(.582*side,-.162,2.077),'Coude'+p,14 if side<0 else -13)
    bone('Cuisse'+p,hip,knee,'Hanches',-59 if side>0 else 21)
    bone('Pied'+p,(.24*side,0,.4),(.24*side,-.36,.16),'Cuisse'+p,0)
    bone('Genou'+p,knee,(.26*side,0,.46),'Cuisse'+p,69 if side>0 else 76)
b.ops.object.mode_set(mode='OBJECT')
for collection in sc.collection.children:collection.hide_viewport=False
b.context.view_layer.update()
for o in meshes:
    arm=o.get('arm');leg=o.get('leg')
    if o.get('boot'):a=z='Pied'+str(leg);h=0
    elif o.get('neck'):a=z='Dos';h=0
    elif o.get('hand'):a=z='Main'+str(arm);h=0
    elif arm:a,z,h='Bras'+str(arm),'Coude'+str(arm),3.17
    elif leg:a,z,h='Cuisse'+str(leg),'Genou'+str(leg),1.63
    elif o.get('head') or o.get('pose'):a=z='Tête';h=0
    else:a,z,h='Dos','Hanches',3.07
    groups={k:o.vertex_groups.new(name=k) for k in set([a,z])}
    for v in o.data.vertices:
        t=min(1,max(0,.5+(v.co.z-h)/.46))
        if t:groups[a].add([v.index],t,'REPLACE')
        if t<1:groups[z].add([v.index],1-t,'REPLACE')
    if o.get('cape'):
        for sign in (-1,1):
            sleeve=o.vertex_groups.new(name='Bras'+str(sign))
            for v in o.data.vertices:
                w=min(1.,max(0.,(sign*v.co.x-.31)/.36))
                weight=.84*w*w*(3-2*w)
                if weight:
                    sleeve.add([v.index],weight,'REPLACE')
                    groups['Dos'].add([v.index],1-weight,'REPLACE')
    # Plis de compression modelés sur la face interne, côté opposé tendu.
    if o.get('fabric') and (arm or leg):
        joint=3.17 if arm else 1.63
        o.shape_key_add(name='Repos')
        shape=o.shape_key_add(name='Compression')
        for v in o.data.vertices:
            x,y,z=v.co
            h=z-joint
            inside=(-1 if arm else 1)*y
            amplitude=exp(-((h/.32)**2))*min(1,max(0,(inside+.13)/.31))
            wave=sin(29*h+7*x+1.5*sin(9*x))
            shape.data[v.index].co.y+=(1 if leg else -1)*.051*amplitude*wave
            shape.data[v.index].co.z-=.043*amplitude*wave
        link=shape.driver_add('value').driver
        arg=link.variables.new()
        arg.name='bend';arg.type='TRANSFORMS'
        source=arg.targets[0];source.id=rig
        source.bone_target=('Coude' if arm else 'Genou')+str(arm or leg)
        source.transform_type='ROT_X';source.transform_space='LOCAL_SPACE'
        link.expression='min(1.0,abs(bend)*0.82)'
    mod=o.modifiers.new('Pose','ARMATURE');mod.object=rig
    mod.use_deform_preserve_volume=True
# Quatre poses clés. La rotation du buste entraîne bras et tête.
data.pose_position='POSE'
# Les deux silhouettes n'ont pas la même jambe porteuse.
appui={'Dos':(5,-8,22),'Tête':(-6,13,-21),'Bras1':(11,-4,9),'Coude1':(-21,-6,-2),
       'Bras-1':(7,15,0),'Coude-1':(-31,-47,12),'Cuisse1':(-11,-10,10),'Genou1':(10,0,0)}
salut={'Dos':(4,-5,-11),'Tête':(-8,10,20),'Bras-1':(-9,2,0),'Coude-1':(-10,0,0),
       'Bras1':(-48,-53,0),'Coude1':(-112,49,0),'Cuisse-1':(-13,10,-10),'Genou-1':(18,0,0)}
# Élan : épaule et bassin en opposition, poignet en extension.
elan={'Dos':(26,-15,14),'Tête':(-20,10,-10),
      'Bras-1':(-89,21,0),'Coude-1':(-34,4,0),'Main-1':(-23,6,-11),
      'Bras1':(29,-31,0),'Coude1':(-17,0,0),'Main1':(13,-6,9),
      'Cuisse1':(-66,-12,0),'Genou1':(70,0,0),
      'Cuisse-1':(23,16,0),'Genou-1':(59,0,0)}
invocation={'Dos':(-6,4,-21),'Tête':(-8,-11,11),
            'Bras1':(-41,-46,5),'Coude1':(-89,0,10),'Main1':(-16,7,0),
            'Bras-1':(-12,39,0),'Coude-1':(-22,0,-13),'Main-1':(24,7,0),
            'Cuisse-1':(-14,12,0),'Genou-1':(19,0,0)}
for frame,suffix in [(1,'-course'),(2,'-revers'),(3,'-appui'),(4,'-elan')]:
    file=name+suffix
    sc.frame_set(frame)
    for k,angle in angles.items():
        pose=rig.pose.bones[k]
        axes=pose.bone.matrix_local.to_3x3()
        if frame==1 and not rune:
            rotation=Matrix.Rotation(radians(angle),3,'X')
        else:
            x,y,z={'Dos':(4,-4,23),'Tête':(-10,7,67),'Coude1':(-19,0,0),
                   'Bras1':(8,0,0),'Coude-1':(-32,0,0)}.get(k,(0,0,0))
            if frame!=2:
                x,y,z=(salut if frame==1 else appui).get(k,(0,0,0))
                if rune and frame==3:
                    x,y,z=appui.get(k[:-2]+'1' if k.endswith('-1') else k[:-1]+'-1' if k.endswith('1') else k,(0,0,0))
                    y,z=-y,-z
            if frame==4:x,y,z=(invocation if rune else elan).get(k,(0,0,0))
            elif k.startswith('Main'):
                x,y,z=(-18,5,9) if rune and frame==1 and k=='Main1' else (7,4,int(k[4:])*19)
            rotation=Matrix.Rotation(radians(z),3,'Z') @ Matrix.Rotation(radians(y),3,'Y') @ Matrix.Rotation(radians(x),3,'X')
        pose.rotation_quaternion=(axes.inverted() @ rotation @ axes).to_quaternion()
        pose.keyframe_insert('rotation_quaternion',frame=frame)
    # Planter les semelles au sol et orienter les pointes séparément.
    b.context.view_layer.update()
    for side in (-1,1):
        foot=rig.pose.bones['Pied'+str(side)]
        shin=rig.pose.bones['Genou'+str(side)]
        displacement=shin.matrix @ shin.bone.matrix_local.inverted()
        matrix=displacement @ foot.bone.matrix_local
        if rune or frame in (2,3):
            matrix=Matrix.Rotation(radians(side*23),4,'Z') @ foot.bone.matrix_local
            location=displacement @ Vector((.24*side,0,.4))
            location.z=.4
            matrix.translation=location
        foot.matrix=matrix
        foot.keyframe_insert('location',frame=frame)
        foot.keyframe_insert('rotation_quaternion',frame=frame)
    export(file)
sc.frame_set(1)
sc.frame_end=4
data.pose_position='REST'
for collection in sc.collection.children:collection.hide_viewport=collection.hide_render
