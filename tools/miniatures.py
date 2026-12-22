"""From repo root: blender -b -t 4 -P tools/miniatures.py -- braise (or filon, veille).
The transparent WebP sheets are orthographic Cycles renders, in reading order.
"""
import bpy as b, bmesh, random, sys
from math import pi, sin, cos, atan2, acos, tau
from mathutils import Vector, Matrix, Euler
from pathlib import Path

b.ops.wm.read_factory_settings(use_empty=True)
game=sys.argv[-1]
assert game in ('filon','braise','veille','atelier')
battle=game=='braise'
scene=b.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=16
scene.cycles.max_bounces=2
scene.cycles.use_denoising=False
scene.render.film_transparent=True
scene.render.image_settings.file_format='WEBP'
scene.render.image_settings.color_mode='RGBA'
scene.render.image_settings.quality=96
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.view_settings.exposure=-.33 if battle else .15
world=b.data.worlds.new('Overcast')
scene.world=world
world.color=(.22,.3,.46) if battle else (.14,.22,.33)
cols,rows,px=(8,14,192) if battle else (8,4,256)
scene.render.resolution_x=cols*px
scene.render.resolution_y=rows*px
scene.render.resolution_percentage=100
b.ops.object.camera_add(location=(0,0,180))
scene.camera=b.context.object
scene.camera.data.type='ORTHO'
scene.camera.data.ortho_scale=10*max(cols,rows)
scene.camera.data.clip_end=400
for direction,energy,col in [((-5,6,8),5,(1,.84,.64)),((6,2,2),3,(.45,.78,1)),((0,-6,3),1.5,(1,.49,.21))]:
    b.ops.object.light_add(type='SUN')
    sun=b.context.object
    sun.rotation_euler=Vector(direction).to_track_quat('Z','Y').to_euler()
    sun.data.energy=energy
    sun.data.color=col
    sun.data.angle=.22

def material(name,rgb,metal=.38,glow=0):
    m=b.data.materials.new(name)
    m.use_nodes=True
    shader=m.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value=(*rgb,1)
    shader.inputs['Metallic'].default_value=metal
    shader.inputs['Roughness'].default_value=.31
    if glow:
        shader.inputs['Emission Color'].default_value=(*rgb,1)
        shader.inputs['Emission Strength'].default_value=glow
    return m

iron=material('Gunmetal',(.048,.066,.094),.7)
steel=material('Nickel',(.36,.44,.49),.8)
black=material('Coal',(.009,.013,.019))
gold=material('Brass',(.88,.4,.068),.69)
white=material('Porcelain',(.83,.79,.64),.25)
amber=material('Furnace',(1,.23,.012),0,4)
blue=material('Arc',(.03,.81,1),0,3)
glass=material('Glazing',(.01,.13,.24),.56)
teams=[material('Verdigris',(.008,.53,.49),.28),material('Vermilion',(.83,.035,.017),.28)]
lightweight=False
cache={}
parts=[]

def part(shape,xyz,size,mat,bevel=.04,rot=(0,0,0)):
    key=shape,size,mat,bevel
    if key not in cache:
        mesh=b.data.meshes.new(mat.name)
        bm=bmesh.new()
        if shape=='box':
            bmesh.ops.create_cube(bm,size=1)
        elif shape=='ball':
            bmesh.ops.create_uvsphere(bm,u_segments=10 if lightweight else 32,v_segments=6 if lightweight else 16,radius=.5)
        else:
            bmesh.ops.create_cone(bm,cap_ends=True,segments=9 if lightweight else 24,radius1=.5,radius2=.5*shape,depth=1)
        bmesh.ops.scale(bm,vec=size,verts=list(bm.verts))
        if bevel and (not lightweight or min(size)>.47):
            bmesh.ops.bevel(bm,geom=list(bm.edges),offset=min(bevel,min(size)*.25),segments=1 if lightweight else 2,affect='EDGES',clamp_overlap=True)
        bm.to_mesh(mesh)
        bm.free()
        mesh.materials.append(mat)
        cache[key]=mesh
    parts.append((cache[key],Matrix.Translation(xyz)@Euler(rot).to_matrix().to_4x4()))

def box(x,y,z,w,d,h,m,e=.045,rot=(0,0,0)):
    part('box',(x,y,z),(w,d,h),m,e,rot)

def drum(x,y,z,r,h,m,taper=1,rot=(0,0,0)):
    part(taper,(x,y,z),(r*2,r*2,h),m,.035,rot)

def ball(x,y,z,w,d,h,m):
    part('ball',(x,y,z),(w,d,h),m,0)

def stamp(index,pitch=0,angle=0,shift=0):
    move=Matrix.Translation(((index%cols+.5-cols/2)*10,(rows/2-index//cols-.5)*10+shift,0))
    transform=move@Matrix.Rotation(-pitch,4,'X')@Matrix.Rotation(angle,4,'Z')
    for mesh,local in parts:
        obj=b.data.objects.new(mesh.name,mesh)
        scene.collection.objects.link(obj)
        obj.matrix_world=transform@local

def stack(x,y,h):
    drum(x,y,h/2,.51,h,iron,.72)
    for i in range(5):
        drum(x,y,h*(.2+i*.19),.54-i*.027,.14,gold if i%2 else paint)
    drum(x,y,h,.52,.33,steel)
    drum(x,y,h+.18,.41,.035,black)
    drum(x,y,h+.21,.28,.025,amber)

def works(kind):
    box(0,0,.18,5.7,4.6,.38,iron,.18)
    box(0,0,.41,5.5,4.4,.15,steel)
    for x in (-2.4,2.4):
        for y in (-1.9,1.9):
            drum(x,y,.44,.3,.36,gold)
    if kind==2:
        for i in range(3):
            drum(0,0,.7+i*.42,2.35-i*.26,.48,[iron,paint,steel][i],.91)
        for i in range(12):
            a=i*tau/12
            box(2.24*cos(a),2.24*sin(a),1.04,.64,.65,.78,gold if i%3==0 else iron,.1,(0,0,a))
        return
    stack(-1.95,1.35,5.4)
    if kind==0:
        stack(-.56,1.35,4.85)
        for i in range(3):
            x=-1.98+1.39*i
            box(x,-.56,1.43,1.38,3.04,2,iron)
            for s in (-1,1):
                box(x+s*.36,-.56,2.73,.98,3.28,.19,paint,.045,(0,-s*.64,0))
                for y in (-1.97,-.78,.41):
                    box(x+s*.36,y,2.78,1.03,.095,.21,gold,.04,(0,-s*.64,0))
            box(x,-2.1,1.44,1.12,.15,1.63,steel)
            for j in range(3):
                box(x+.29*(j-1),-2.21,1.55,.18,.1,.95,amber)
            box(x,-2.26,2.18,1.43,.3,.15,paint)
    else:
        box(-.8,-.4,1.15,3.6,3.25,1.48,paint)
        for x in (-1.9,-.35):
            drum(x,-.6,2.35,.67,1.7,steel)
            ball(x,-.6,3.1,1.37,1.37,1.05,gold)
            for z in (2,2.7,3):
                drum(x,-.6,z,.74,.15,iron)
        for j in range(6):
            box(-2+j*.45,-2.1,1.3,.27,.15,.8,iron)
    for y in (-1.12,.88):
        drum(1.95,y,1.67,.76,2.4,paint)
        drum(1.95,y,2.95,.68,1.2,blue)
        for i in range(8):
            a=tau*i/8
            drum(1.95+.69*cos(a),y+.69*sin(a),2.95,.055,1.44,iron)
        for z in (1,2.4,3.53):
            drum(1.95,y,z,.82,.16,gold)
        ball(1.95,y,3.55,1.5,1.5,.87,paint)
        drum(1.95,y,4.02,.32,.2,steel)

def vehicle(kind):
    if kind==1:
        ball(0,0,0,7.36,3.28,3.16,white)
        for i in range(-3,4):
            drum(i,0,0,1.68*(1-(i/3.75)**2)**.5,.19,paint if i%2 else gold,1,(0,pi/2,0))
        ball(3.21,0,0,1.32,1.82,1.82,paint)
        box(-3,0,0,1.3,4.78,.22,paint)
        box(-3,0,.54,1.22,.23,2.48,paint)
        for side in (-1,1):
            box(-3,side*1.98,0,1.32,.19,.25,gold)
            box(0,side*1.57,-.46,2.15,.82,.78,iron)
            box(.12,side*1.66,-.24,1.26,.78,.62,paint)
            drum(-1.09,side*1.68,-.46,.36,.25,gold,1,(0,pi/2,0))
        box(0,0,-1.56,3,1.25,1.08,iron)
        return
    if kind==0:
        box(-.34,0,.8,5.6,3.7,1.28,paint,.32)
        for s in (-1,1):
            y=s*1.87
            box(-.42,y,.56,5.87,1.03,1.28,black,.3)
            for i in range(13):
                box(i*.43-3,y,1.21,.29,1,.16,steel)
            box(-.45,y,1.37,4.35,.88,.17,paint)
            for x in (-2.1,.95):
                box(x,y,1.48,.21,.9,.09,gold)
            for x in (-2.35,-1.05,.25,1.55):
                drum(x,s*2.39,.59,.53,.16,gold,1,(pi/2,0,0))
            box(2.47,s*1.22,1.1,.19,.4,.31,amber)
        for i in range(5):
            box(-2.7+i*.23,0,1.55,.15,1.75,.12,iron)
    z=1.6 if kind==0 else 0
    drum(0,0,z,1.66,.44,iron)
    drum(0,0,z+.55,1.5,1,paint,.81)
    drum(0,0,z+1.09,1.2,.15,gold)
    drum(-.22,0,z+1.26,.76,.22,steel)
    drum(-.22,0,z+1.39,.58,.1,iron)
    box(-.22,0,z+1.49,.62,.12,.1,gold)
    for y in ([0] if kind==0 else [-.55,.55]):
        for x,r,l,m in [(1.48,.43,1.2,iron),(2.81,.25,2.24,steel),(3.86,.36,.67,gold),(4.2,.26,.12,black)]:
            drum(x,y,z+.58,r,l,m,1,(0,pi/2,0))

if battle:
    for side,paint in enumerate(teams):
        for kind in range(3):
            parts.clear()
            works(kind)
            stamp(56*side+kind,acos(.72),-.38,-1.6 if kind!=2 else -.65)
            parts.clear()
            vehicle(kind)
            for i in range(16):
                a=tau*i/16
                stamp(56*side+8+kind*16+i,acos(.77),atan2(-sin(a)/.77,cos(a)),-.8 if kind==0 else 0)

def render():
    scene.render.filepath=str(Path.cwd()/'labs'/game/'miniatures.webp')
    b.ops.render.render(write_still=True)

if battle:
    rng=random.Random(632)
    foliage=[material('Spruce',v,.04) for v in [(.016,.09,.05),(.026,.18,.087),(.12,.29,.08)]]
    blossom=[material('Blossom',v,.02) for v in [(.61,.109,.151),(.98,.33,.41),(1,.58,.52)]]
    for i in range(5):
        parts.clear()
        drum(0,0,1.9,.34,3.8,iron,.6)
        if i<3:
            for j in range(5):
                h=1.6+j*1.04
                r=2.41-j*.34
                drum(0,0,h+.64,r,3.5,foliage[j//2],.01)
                for k in range(10):
                    a=tau*(k+j*.41)/10
                    drum(cos(a)*r*.76,sin(a)*r*.76,h-.23,r*.43,r*.89,rng.choice(foliage),.04,(.37*sin(a),-.37*cos(a),0))
        else:
            for j in range(65):
                a=tau*rng.random()
                r=rng.random()*2.58
                ball(cos(a)*r,sin(a)*r,5.1-.6*r+rng.random(),1.72,1.66,1.49,rng.choice(blossom))
        stamp(i+3,.92,0,-2.36)
    render()

def loft(rings,mat):
    # Octagonal stations along the keel. Each ring specifies y, half-beam, keel and deck.
    verts=[]
    for y,r,lo,hi in rings:
        d=(hi-lo)*.24
        for x,z in [(-r,lo+d),(-r*.76,lo),(r*.76,lo),(r,lo+d),(r,hi-d),(r*.72,hi),(-r*.72,hi),(-r,hi-d)]:
            verts.append((x,y,z))
    faces=[tuple(range(8)),tuple(range(len(verts)-1,len(verts)-9,-1))]
    for n in range(0,len(verts)-8,8):
        for j in range(8):
            k=(j+1)%8
            faces.append((n+j,n+j+8,n+k+8,n+k))
    mesh=b.data.meshes.new('Chine')
    mesh.from_pydata(verts,[],faces)
    mesh.materials.append(mat)
    parts.append((mesh,Matrix.Identity(4)))

def bell(x,y,z,r):
    for dy,width,h,m,taper in [(0,1.15,1,iron,.72),(.37,1.05,.14,gold,1),(.65,1.12,.18,steel,1),(.95,.86,.55,black,1)]:
        drum(x,y+dy*r,z,width*r,h*r,m,taper,(-pi/2,0,0))
    for j in range(6):
        a=tau*j/6
        box(x+r*.86*cos(a),y+.56*r,z+r*.86*sin(a),.12,r*.9,.12,gold)

def cutter():
    loft([(-2.2,.72,0,.7),(-1.6,1.21,-.25,1.1),(1.2,1.03,-.21,1.31),(3.24,.57,.07,.87),(3.85,.33,.2,.56)],white)
    loft([(.25,.68,1.24,1.41),(.84,.72,1.14,1.93),(2.55,.46,.91,1.6),(2.94,.34,.92,1.1)],glass)
    box(0,1.51,1.81,.095,1.71,.095,steel,.025,(-.2,0,0))
    for s in (-1,1):
        box(s*1.94,.12,.19,1.14,3.8,.89,iron,.14)
        box(s*1.94,.59,.56,1.29,2.4,.91,white,.21)
        box(s*1.94,1.04,1.04,1.04,.46,.05,orange)
        box(s*1.25,0,.67,.24,3.39,.24,gold)
        box(s*2.83,-.42,.06,.94,2.92,.52,steel,.15,(0,0,s*.49))
        box(s*3.46,-1.34,.32,.72,2.13,.91,orange,.15)
        for j in range(6):
            box(s*1.94,-.77-j*.19,.68,1,.109,.13,steel)
        for j in range(3):
            box(s*3.46,-.93-j*.32,.81,.56,.14,.08,iron)
        drum(s*1.97,.15,1.05,.51,.1,iron)
        drum(s*1.97,.15,1.16,.33,.15,steel)
        drum(s*1.97,.15,1.26,.19,.07,blue)
        box(s*2.48,1.92,.17,.14,2.47,.15,steel)
        ball(s*2.48,3.17,.17,.22,.27,.25,blue if s<0 else amber)
        bell(s*1.94,-2.14,.25,.64)
        bell(s*3.46,-2.36,.32,.36)
    for j in range(4):
        box(0,-.4-j*.37,1.32-j*.04,1.37,.28,.14,orange if j==0 else iron)
    drum(0,3.88,.42,.29,1,iron,1,(pi/2,0,0))
    box(0,4.35,.49,.59,.22,.44,blue)

def ore(index):
    rng=random.Random(437+index%8)
    coal=material('Basalt',(.012,.017,.025),.24)
    tree=coal.node_tree
    noise=tree.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value=9
    noise.inputs['Detail'].default_value=5
    bump=tree.nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value=.69
    bump.inputs['Distance'].default_value=.31
    tree.links.new(noise.outputs['Fac'],bump.inputs['Height'])
    tree.links.new(bump.outputs[0],tree.nodes.get('Principled BSDF').inputs['Normal'])
    pigment=[(1,.32,.043),(.049,.74,1),(.61,.14,1)][index//8]
    vein=material('Crystal',pigment,.34,.94)
    for i in range(14):
        bm=bmesh.new()
        bmesh.ops.create_icosphere(bm,subdivisions=3 if i==0 else 2,radius=1)
        for v in bm.verts:
            v.co*=rng.uniform(.86,1.03)
            for axis in (0,1):
                u=v.co[axis]
                v.co[axis]=(1 if u>0 else -1)*abs(u)**.68
        mesh=b.data.meshes.new('Breccia')
        bm.to_mesh(mesh)
        bm.free()
        for mat in [coal,iron,vein,steel]:
            mesh.materials.append(mat)
        for f in mesh.polygons:
            f.material_index=rng.choices([0,1,2,3],[93,5,2,0])[0]
        if not i:
            pos=(0,0,0)
            scale=(4.32,4.32,3.3)
        else:
            a=i*2.4
            r=rng.uniform(1,3.07)
            pos=(cos(a)*r,sin(a)*r,rng.uniform(1,2.7))
            scale=(1.68,1.63,1.45)
        parts.append((mesh,Matrix.Translation(pos)@Matrix.Diagonal((*scale,1))))
    # Irregular seams along bedding planes on the exposed surface.
    for i in range(3):
        y=rng.uniform(-2,2)
        for j in range(8):
            x=-2.6+j*.71
            y+=rng.uniform(-.45,.45)
            box(x,y,3.05-.07*x*x,.93,rng.uniform(.09,.3),.25,vein,.02,(0,.14*x,rng.uniform(-.55,.55)))

if game=='filon':
    orange=material('Safety orange',(.91,.18,.019))
    cutter()
    stamp(0)
    parts.clear()
    box(0,0,0,8.9,8.9,1,iron,.4)
    for x in range(-2,3):
        for y in range(-3,4):
            box(x*1.65,y*1.2,.6,1.54,1.09,.24,glass)
            box(x*1.65,y*1.2,.8,.06,1.06,.16,steel)
    stamp(1)
    parts.clear()
    box(0,.7,0,7.9,6.6,1.6,iron,.56)
    for x in (-1.9,1.9):
        bell(x,-3,.74,1.64)
        box(x,1,1.1,3.18,5.78,1.5,orange,.48)
        for j in range(4):
            box(x,j*.8,1.9,2.52,.43,.3,iron)
    stamp(2)
    parts.clear()
    box(0,0,0,9,9,1,iron)
    box(0,0,.58,8,8,1.3,white,.32)
    for j in range(5):
        box(0,j-2,1.28,4,.63,.24,iron)
    box(3,0,1.26,.81,7,.21,orange)
    stamp(3)
    for i in range(4):
        parts.clear()
        if i<2:
            for r,z,m in [(4.68,0,iron),(4.18,.27,orange),(3.86,.52,steel),(3.42,.84,black)]:
                drum(0,0,z,r,.4,m)
            for j in range(12):
                a=tau*j/12
                box(4*cos(a),4*sin(a),1.04,.98,1.26,.68,white if j%3 else blue,.11,(0,0,a))
            if i==0:
                for x in (-1.42,1.42):
                    box(x,0,1.18,.66,4.23,.2,white)
                box(0,0,1.18,3,.68,.22,white)
            else:
                for j in range(6):
                    a=tau*j/6
                    box(2.07*cos(a),2.07*sin(a),1.24,2.1,.98,1,orange,.13,(0,0,a+.28))
                drum(0,0,1.54,1.21,.66,steel)
                drum(0,0,1.92,.67,.23,blue)
        else:
            box(0,0,0,8.94,8.94,1.49,iron,.34)
            for x in (-2.08,2.08):
                drum(x,0,1.27,1.66,7,steel if i==2 else glass,1,(pi/2,0,0))
                for j in range(-2,3):
                    drum(x,j*1.47,1.28,1.74,.35,orange if i==2 else white,1,(pi/2,0,0))
                box(x,0,3,.53,5,.3,amber if i==2 else blue)
        stamp(i+4)
    for i in range(24):
        parts.clear()
        ore(i)
        stamp(8+i)
    render()

# Concept only. These four stages do not change the live campaign.
if game=='veille':
    cols,rows=4,1
    scene.camera.data.ortho_scale=40
    scene.render.resolution_x=2048
    scene.render.resolution_y=896
    scene.render.film_transparent=False
    scene.render.filepath=str(Path.cwd()/'labs/veille/fournaises.webp')
    world.color=(.007,.014,.032)
    scene.cycles.samples=24
    scene.use_nodes=True
    nodes=scene.node_tree.nodes
    bloom=nodes.new('CompositorNodeGlare')
    bloom.glare_type='FOG_GLOW'
    bloom.quality='HIGH'
    bloom.size=7
    scene.node_tree.links.new(nodes.get('Render Layers').outputs['Image'],bloom.inputs[0])
    scene.node_tree.links.new(bloom.outputs[0],nodes.get('Composite').inputs[0])
    bronze=material('Bronze',(.39,.118,.032),.77)
    snow=material('Givre',(.52,.67,.87),.12)
    red=material('Refractory',(.22,.047,.021),.3)
    tones=[(1,.052,.006),(1,.19,.012),(1,.44,.03),(1,.73,.32)]
    for level in range(4):
        parts.clear()
        hot=material('Heat',tones[level],0,4+level*2)
        top=4.2+level*1.83
        drum(0,0,0,4.1,.48,iron,.94)
        drum(0,0,.24,3.8,.14,snow)
        drum(0,0,.44,3.35,.35,bronze)
        drum(0,0,1.19,2.77,1.65,iron,.89)
        for j in range(24):
            a=tau*j/24
            x,y=cos(a),sin(a)
            box(2.64*x,2.64*y,1.22,.19,.48,1.1,bronze if j%3 else red,.06,(0,0,a))
            box(2.75*x,2.75*y,1.24,.065,.22,.59,hot,.03,(0,0,a))
            drum(3.12*x,3.12*y,.68,.13,.22,gold)
        for z,r,m in [(1.98,2.87,steel),(2.14,2.8,gold),(2.24,2.65,black)]:
            drum(0,0,z,r,.18,m)
        drum(0,0,(top+2)/2,1.96,top-2,red,.66)
        for j in range(10):
            a=tau*j/10
            x,y=cos(a),sin(a)
            drum(1.84*x,1.84*y,(top+2)/2,.135,top-2,steel if j%2 else bronze)
            drum(1.84*x,1.84*y,top-.3,.2,.29,gold)
            if level>=1:
                drum(2.28*x,2.28*y,3.54,.21,2.63,bronze)
                ball(2.28*x,2.28*y,4.82,.46,.46,.46,gold)
                for z in [2.77,4.32]:
                    drum(2.28*x,2.28*y,z,.26,.18,steel)
        for j in range(2+level):
            z=2.57+j*1.61
            drum(0,0,z,2.02,.27,iron)
            drum(0,0,z+.11,2.04,.065,gold)
        drum(0,0,top,2.08,.36,bronze)
        drum(0,0,top+.19,1.84,.12,gold)
        drum(0,0,top+.27,1.61,.12,black)
        if level>=1:
            for x in [-2.68,2.68]:
                drum(x,0,2.55,.61,4.6,iron)
                for z in [1.12,2.1,3.92,4.77]:
                    drum(x,0,z,.69,.15,bronze)
                drum(x,0,4.91,.54,.11,hot)
                for j in range(6):
                    a=tau*j/6
                    drum(x+.49*cos(a),.49*sin(a),3.1,.065,1.44,gold)
        if level>=2:
            for z,r in [(5.43,2.54),(top-.43,2.46)]:
                drum(0,0,z,r,.28,iron)
                for j in range(36):
                    a=tau*j/36
                    box(r*cos(a),r*sin(a),z,.46,.24,.31,gold,.04,(0,0,a))
            for x,z,r in [(0,4.05,1.23),(1.54,4.68,.56),(-1.41,3.16,.54)]:
                drum(x,-2.16,z,r,.34,gold,1,(pi/2,0,0))
                drum(x,-2.36,z,r*.82,.15,black,1,(pi/2,0,0))
                for j in range(16):
                    a=tau*j/16
                    box(x+r*cos(a),-2.22,z+r*sin(a),.29*r,.27,.25*r,gold,.03,(0,-a,0))
                    if j%2==0:
                        box(x+.47*r*cos(a),-2.46,z+.47*r*sin(a),.77*r,.11,.095,bronze,.02,(0,-a,0))
                drum(x,-2.52,z,r*.25,.26,steel,1,(pi/2,0,0))
            for x in (-1,1):
                for j in range(4):
                    box(2.34*x,0,top-1.11+j*.48,.18,1.53,.39,gold,.045,(0,x*.42,0))
        if level==3:
            drum(0,0,top+1.48,1.38,2.25,hot)
            for i in range(10):
                a=tau*i/10
                drum(1.67*cos(a),1.67*sin(a),top+1.58,.108,2.75,iron)
                drum(0,0,top+.38+i*.23,1.46,.06,gold)
            drum(0,0,top+2.71,2.02,.22,gold)
            drum(0,0,top+3.26,2.09,1,bronze,.28)
            drum(0,0,top+4.05,.21,1.13,gold,.18)
            for j in range(18):
                a=tau*j/18
                drum(2.37*cos(a),2.37*sin(a),top+.14,.034,1.02,steel)
                box(2.37*cos(a),2.37*sin(a),top+.63,.08,.87,.08,gold,.01,(0,0,a))
        else:
            rng=random.Random(level)
            fringe=material('Flame edge',[(1,.008,.001),(1,.076,.002),(1,.24,.009)][level],0,1.7)
            for i in range(24):
                a=i*2.4
                r=1.27*(i/24)**.67
                h=(3.25+level*.46-1.42*r)*rng.uniform(.52,1.1)
                verts=[]
                faces=[]
                width=rng.uniform(.31,.59)
                bend=rng.uniform(-.48,.61)
                phase=rng.random()*tau
                for j in range(15):
                    f=j/14
                    radius=.008+width*(1-f)**.92*(1+.18*sin(8*f))
                    dx=.15*sin(phase+f*7)+bend*f*f+.35*f*f
                    dy=.14*cos(phase+f*6)
                    for k in range(9):
                        b0=tau*k/9
                        verts.append((cos(a)*r+dx+radius*cos(b0),sin(a)*r+dy+radius*sin(b0),top+.31+h*f))
                        if j:
                            n=j*9+k
                            q=j*9+(k+1)%9
                            faces.append((n-9,q-9,q,n))
                mesh=b.data.meshes.new('Flamme')
                mesh.from_pydata(verts,[],faces)
                mesh.materials.append(hot if r<.91 else fringe)
                parts.append((mesh,Matrix.Identity(4)))
            for j in range(47):
                ball(rng.uniform(-1.35,1.79),rng.uniform(-1,1),top+rng.uniform(1,4.35),.034,.034,.105,hot)
        stamp(level,1.21,.39,-5.7)
    b.ops.render.render(write_still=True)
