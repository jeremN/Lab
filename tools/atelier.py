"""blender -b -t 4 -P tools/atelier.py -- atelier
Set PLATE=1 for the orthographic terrain bake or KIT=1 for runtime meshes."""
import os, json, struct
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).parent))
sys.dont_write_bytecode=True
import miniatures as kit
from miniatures import *
out=Path.cwd()/'labs/braise'
rng=random.Random(813)
R=rng.uniform
def finish(m,scale,grain,rough):
    tree=m.node_tree
    sh=tree.nodes.get('Principled BSDF')
    sh.inputs['Roughness'].default_value=rough
    sh.inputs['Coat Weight'].default_value=.21 if rough<.5 else 0
    def node(t):return tree.nodes.new('ShaderNode'+t)
    def link(a,x,d,y):tree.links.new(a.outputs[x],d.inputs[y])
    n=node('TexNoise')
    n.inputs['Scale'].default_value=scale
    n.inputs['Detail'].default_value=4
    n.inputs['Roughness'].default_value=.72
    vec=node('VectorMath');vec.operation='MULTIPLY'
    vec.inputs[1].default_value=(1,3,1.8) if rough<.5 else (1,1,1)
    link(node('TexCoord'),'Object',vec,0);link(vec,0,n,0)
    bump=node('Bump')
    bump.inputs['Strength'].default_value=grain
    bump.inputs['Distance'].default_value=.035
    link(n,0,bump,'Height');link(bump,0,sh,'Normal')
    ramp=node('ValToRGB')
    col=sh.inputs[0].default_value[:3]
    for e,k in zip(ramp.color_ramp.elements,[.54,1.46]):
        e.position=.25 if k<1 else .75
        e.color=(*[x*k for x in col],1)
    link(n,0,ramp,0);link(ramp,0,sh,0)
for m in teams+[white,iron,gold]:finish(m,9,.19,.33)
def tank():
    # Separate running gear, turret ring and recoil slide.
    box(-.32,0,.91,5.68,3.8,1.42,paint,.52)
    for s in (-1,1):
        y=s*1.94
        box(-.42,y,.62,5.94,1.06,1.23,black,.3)
        for i in range(13):box(i*.434-3,y,1.2,.31,1.04,.16,steel)
        for x in (-2.47,-1.1,.26,1.63):
            for d,r,m in [(2.46,.57,iron),(2.54,.43,paint),(2.59,.23,gold),(2.65,.115,black)]:
                drum(x,s*d,.63,r,.12,m,1,(pi/2,0,0))
        box(-.36,y,1.41,4.95,1.22,.47,paint,.2)
        box(-.36,y,1.59,4.69,.13,.14,white)
        for x in (-1.84,1.16):box(x,y,1.62,.29,1.16,.11,white)
        for i in range(8):drum(i*.56-2.36,s*2.35,1.65,.055,.05,gold)
        for x,r,m in [(2.49,.33,iron),(2.61,.22,amber)]:drum(x,s*1.22,1.16,r,.22,m,1,(0,pi/2,0))
        drum(-2.51,s*1.28,1.97,.23,.96,iron)
        drum(-2.51,s*1.28,2.38,.26,.1,gold)
    for i in range(5):box(-2.77+i*.23,0,1.67,.14,1.61,.13,iron)
    for s in (-1,1):
        # Paired stowage boxes with leather straps and towing eyes
        box(-1.61,s*1.94,1.88,1.64,.86,.48,iron,.12)
        for x in (-2.08,-1.17):box(x,s*1.94,1.91,.16,.91,.53,gold)
        drum(2.49,s*.68,.69,.19,.24,gold,1,(0,pi/2,0))
def turret():
    drum(0,0,1.74,1.69,.28,iron)
    ball(0,0,2.2,3.54,3.29,2.39,paint)
    drum(0,0,2.18,1.71,.16,white,.99)
    drum(0,0,2.07,1.71,.065,gold)
    for i in range(16):ball(1.63*cos(i*pi/8),1.54*sin(i*pi/8),2.44,.14,.14,.14,gold)
    drum(-.32,0,3.28,.65,.16,gold)
    drum(-.32,0,3.4,.51,.1,iron)
    ball(-.32,0,3.46,.89,.89,.5,glass)
    drum(-.94,.76,3.85,.044,2.33,iron)
    ball(-.94,.76,5,.24,.24,.24,amber)
    for x,r,l,m in [(1.52,.48,1.2,iron),(2,.44,.28,gold),(2.92,.28,2,white),(3.8,.46,.96,paint),(4.26,.49,.21,gold),(4.39,.33,.11,black)]:
        drum(x,0,2.47,r,l,m,1,(0,pi/2,0))
    for j in range(3):drum(2.36+j*.24,0,2.47,.34,.11,iron,1,(0,pi/2,0))
    for s in (-1,1):
        for i in range(3):
            y=s*(1.12+i*.24)
            drum(.27,y,2.77,.16,.99,iron,1,(0,pi/2,0))
            drum(.77,y,2.77,.17,.12,gold,1,(0,pi/2,0))
            drum(.85,y,2.77,.11,.06,black,1,(0,pi/2,0))
        box(.62,s*.58,3.21,.48,.31,.25,white,.05)
        box(.86,s*.58,3.23,.06,.24,.14,glass)
def village(name):
    if name=='house':
        box(0,0,.91,3.8,2.9,1.82,white,.12)
        for s in (-1,1):
            box(s*1.04,0,2.35,2.54,3.44,.22,paint,.07,(0,s*.55,0))
            for j in range(6):box(s*1.04,j*.57-1.42,2.46,2.54,.085,.09,paint,.03,(0,s*.55,0))
            for j in [-1,1]:
                box(j*1.26,s*1.47,1.02,.68,.14,.93,iron)
                box(j*1.26,s*1.56,1.02,.52,.09,.69,amber)
                box(s*1.91,j*.77,1,.14,.65,.82,glass)
            box(0,s*1.5,.71,.81,.19,1.42,iron)
        box(.93,.65,2.72,.45,.56,1.34,iron)
        box(.93,.65,3.39,.59,.7,.18,gold)
    if name in ['bus','truck','rig']:
        box(0,0,1.1,5.9,2.93,1.12,iron,.29)
        box(1.95,0,1.82,2.08,3.06,2.05,paint,.36)
        box(2.94,0,2.09,.21,2.58,.81,glass)
        box(1.96,0,2.84,1.87,2.95,.19,white)
        for s in (-1,1):
            drum(1.5,s*1.02,3.04,.23,.26,gold)
            ball(1.5,s*1.02,3.23,.39,.39,.44,amber)
            box(2.61,s*1.72,2.24,.11,.52,.11,steel)
            box(2.61,s*1.98,2.3,.16,.22,.46,iron)
            box(1.99,s*1.5,2.07,1.21,.17,.81,glass)
            for x in [-2.27,-.8,1.99]:
                drum(x,s*1.52,.71,.71,.46,black,1,(pi/2,0,0))
                drum(x,s*1.78,.71,.41,.13,gold,1,(pi/2,0,0))
            box(-1,s*1.38,1.98,3.77,.25,1.17,paint)
            ball(3,s*1.02,1.35,.4,.45,.47,amber)
        if name=='truck':
            for j in range(7):ball(-2+j%3,j%2-.5,2.14,.94,.96,1.3,gold)
        if name=='bus':
            box(-1,0,2.21,3.82,2.65,1.52,white,.32)
            for i in range(4):box(-2.51+i,0,2.95,.18,2.43,.14,paint)
        if name=='rig':
            drum(-1,0,2.25,1.2,1.66,paint)
            drum(-1,0,3.19,.86,.27,gold)
            drum(-1,0,4,.09,1.71,steel)
    if name=='trooper':
        for s in (-1,1):
            drum(.96,s*.36,2.78,.24,.14,gold,1,(0,pi/2,0))
            drum(1.05,s*.36,2.78,.16,.09,blue,1,(0,pi/2,0))
        box(.66,0,1.41,.23,1.5,.24,iron)
        box(.8,0,1.41,.09,.43,.3,gold)
        box(-.93,.36,2.8,.07,.07,1.07,iron)
        ball(-.93,.36,3.37,.19,.19,.19,amber)
        for s in (-1,1):
            box(0,s*.4,.65,.66,.54,1.27,iron)
            ball(.13,s*.82,1.75,1,.61,.65,paint)
            box(.18,s*.4,.26,.99,.65,.52,black,.12)
            drum(.02,s*.89,2.82,.31,.21,gold,1,(pi/2,0,0))
            box(.12,s*1.11,1.79,.41,.09,.16,white)
            drum(-.94,s*.36,1.7,.26,1.4,iron)
            drum(-.94,s*.36,2.33,.27,.15,amber)
        drum(0,0,3.12,.92,.11,white)
        box(0,0,3.58,1.02,.16,.15,gold)
        drum(2.15,-.73,1.73,.26,.33,gold,1,(0,pi/2,0))
        box(0,0,1.65,1.35,1.44,1.44,paint,.32)
        ball(0,0,2.81,1.65,1.83,1.68,paint)
        box(.75,0,2.74,.34,1.47,.62,glass,.22)
        box(-.63,0,1.74,.62,1.28,1.42,gold)
        drum(1.09,-.73,1.73,.19,2.23,iron,1,(0,pi/2,0))

def envelope():
    # Longitudinal gores, separate brass hoops, fabric seams and a painted nose.
    stations=[(-4.4,.09),(-3.8,.47),(-2.6,.96),(-1.3,1.31),(.8,1.47),(2.3,1.33),(3.25,.95),(3.78,.44),(3.86,.04)]
    count=12 if kit.lightweight else 24
    for i,((x,r),(u,v)) in enumerate(zip(stations,stations[1:])):
        for j in range(12):
            points=[]
            for a in range(count//12+1):
                theta=tau*(j/12+a/count)
                for q,k in [(x,r),(u,v)]:
                    points.append((q,k*cos(theta),k*sin(theta)))
            mesh=b.data.meshes.new('Fuseau')
            mesh.from_pydata(points,[],[(k,k+2,k+3,k+1) for k in range(0,len(points)-2,2)])
            mesh.materials.append(gold if i==7 else paint if i in (0,1,6) or j in (0,5,6,11) else white)
            parts.append((mesh,Matrix.Identity(4)))
        if i:drum(x,0,0,r+.035,.075,gold if i%2 else iron,1,(0,pi/2,0))
    for sign in (-1,1):
        for angle in [0,pi/2]:
            box(-3.43,sign*.91*cos(angle),sign*.91*sin(angle),1.49,1.69,.13,paint,.06,(angle,0,0))
            box(-3.82,sign*1.12*cos(angle),sign*1.12*sin(angle),.19,1.1,.15,white,.03,(angle,0,0))
        drum(-1.27,sign*1.52,-.72,.38,1.96,paint,.76,(0,pi/2,0))
        drum(-2.29,sign*1.52,-.72,.37,.19,gold,1,(0,pi/2,0))
        for x in (-1.6,1.25):
            box(x,sign*.52,-1.34,.1,.13,1.11,iron)
    box(.08,0,-1.71,3.8,1.24,.84,iron,.26)
    box(.09,0,-1.54,3.87,1.28,.19,gold)
    for j in range(7):box(-1.48+j*.5,0,-1.82,.31,1.27,.23,amber)
    ball(1.84,0,-1.65,.96,1.16,.83,glass)
    drum(.8,0,1.48,.53,.12,paint)
    for a in (0,pi/2):box(.8,0,1.56,.74,.16,.04,white,.01,(0,0,a))

def twin():
    drum(0,0,1.85,1.64,.38,iron)
    box(-.18,0,2.52,3.68,3.15,1.4,paint,.52)
    box(-.18,0,2.31,3.72,3.18,.19,white)
    for s in (-1,1):
        y=s*.72
        for x,r,l,m in [(1.51,.49,1.22,iron),(2.06,.44,.28,gold),(3.32,.236,2.53,steel),(4.5,.4,.76,paint),(4.92,.41,.13,gold),(5.01,.31,.08,black)]:
            drum(x,y,2.62,r,l,m,1,(0,pi/2,0))
        for j in range(4):drum(2.42+j*.23,y,2.62,.31,.09,iron,1,(0,pi/2,0))
        box(-.1,s*1.61,2.77,1.64,.23,.47,iron,.08)
        for j in range(5):box(-.74+j*.31,s*1.75,2.8,.14,.12,.37,gold)
        box(.93,y,3.21,.26,1,.04,white)
    drum(-.63,0,3.27,.82,.22,gold)
    drum(-.63,0,3.41,.7,.15,iron)
    ball(-.63,0,3.52,1.26,1.26,.54,glass)
    for j in range(8):ball(-.63+.73*cos(j*pi/4),.73*sin(j*pi/4),3.41,.14,.14,.14,white)

def walker(name):
    if name=='leg':
        box(.1,0,.24,1.64,1,.47,iron,.18)
        for s in (-1,1):box(.74,.24*s,.19,.64,.41,.38,gold,.09)
        box(-.31,0,1.12,.62,.72,1.88,paint,.16,(0,-.43,0))
        box(.24,0,1.03,.22,.52,1.29,steel,.06,(0,-.43,0))
        box(-.35,0,2.36,.74,.71,1.74,iron,.16,(0,.57,0))
        for y,r,m in [(0,.58,paint),(.47,.37,gold),(-.47,.37,gold)]:
            drum(-.63,y,1.79,r,.94 if not y else .19,m,1,(pi/2,0,0))
        return
    drum(0,0,3,.99,.47,iron)
    ball(0,0,4.06,3.58,3.19,2.99,paint)
    drum(0,0,4.15,1.73,.27,white)
    box(1.36,0,4.3,.96,2.15,1.08,iron,.34)
    for s in (-1,1):
        box(1.86,s*.48,4.38,.14,.78,.28,amber)
        drum(-1.41,s*.7,4.47,.38,2.3,iron)
        for z in [4.1,5.34,5.7]:drum(-1.41,s*.7,z,.45,.16,gold)
        ball(0,s*1.68,4,1.7,1.15,1.68,paint)
        for x,r,m in [(.94,.38,iron),(1.6,.28,steel),(2.19,.34,gold),(2.24,.2,black)]:
            drum(x,s*1.69,3.97,r,1.54 if x<2 else .42,m,1,(0,pi/2,0))
    drum(0,0,5.5,.64,.18,gold)
    ball(0,0,5.56,1,1,.72,glass)

def scout():
    ball(0,0,0,2.38,1.58,1.22,paint)
    drum(0,0,.49,.59,.22,white)
    drum(0,0,.65,.44,.17,iron)
    ball(0,0,.76,.72,.72,.4,blue)
    for x,r,m in [(1,.52,iron),(1.19,.41,gold),(1.31,.29,blue)]:
        drum(x,0,0,r,.27,m,1,(0,pi/2,0))
    for sign in (-1,1):
        y=sign*1.65
        box(-.43,sign*.84,.03,1,.84,.34,steel,.14)
        # Open annular shrouds around the independently animated rotors.
        for j in range(16):
            a=tau*j/16
            box(-.31+.93*cos(a),y+.93*sin(a),.12,.19,.39,.45,white if j in (0,1,7,8) else paint,.05,(0,0,a))
        for a in [0,pi/2]:
            box(-.31,y,-.04,.13,1.86,.11,iron,.025,(0,0,a))
        drum(-.31,y,.18,.23,.4,gold)
        box(-1.07,sign*.43,.21,1,.13,.61,white,.05,(0,0,sign*.23))
        box(-1.37,sign*.51,.21,.23,.14,.62,paint,.03,(0,0,sign*.23))

def railway(name):
    if name=='carriage':
        box(0,0,.94,2.24,6.52,.68,iron,.14)
        box(0,0,1.25,2.32,6.34,.19,paint)
        for side in (-1,1):
            for i in [-2.57,-1.69,-.8,.8,1.69,2.57]:
                for d,r,m in [(.79,.48,black),(.91,.34,steel),(1.04,.17,gold)]:
                    drum(side*d,i,.46,r,.19,m,1,(0,pi/2,0))
            box(1.13*side,0,.97,.16,5.95,.11,white)
            for x in [-.56,.56]:
                box(x,side*2.35,1.61,.91,1.11,.64,paint,.13)
                for k in (-1,1):box(x+k*.23,side*2.35,1.64,.09,1.15,.66,gold)
        drum(0,0,1.48,1.13,.37,steel)
        return
    drum(0,0,1.76,1.08,.32,gold)
    box(-.24,0,2.32,2.9,1.92,1.18,paint,.33)
    box(-.49,0,2.49,.28,1.98,1.23,white)
    drum(-1.04,0,2.94,.39,.14,iron)
    for side in (-1,1):
        drum(.56,side*.95,2.55,.56,.27,iron,1,(pi/2,0,0))
        drum(.56,side*1.11,2.55,.38,.16,gold,1,(pi/2,0,0))
        for i in range(4):box(-1.39+i*.21,side*.97,2.27,.1,.09,.38,iron)
    for x,r,l,m in [(1.48,.65,1.84,iron),(2.38,.55,.31,paint),(3.6,.33,2.44,steel),(4.86,.48,.88,paint),(5.27,.51,.17,gold),(5.4,.33,.13,black)]:
        drum(x,0,2.61+x*.12,r,l,m,1,(0,pi/2-.12,0))
    for j in range(6):
        x=2.67+j*.21
        drum(x,0,2.61+.12*x,.43,.09,gold,1,(0,pi/2-.12,0))

def model(name):
    parts.clear()
    if name in ['house','bus','rig','truck','trooper']:village(name)
    elif name=='scout':scout()
    elif name in ['carriage','pulverizer']:railway(name)
    elif name=='hangar':
        box(0,0,.12,6,5,.24,iron)
        box(0,2.32,1.34,6,.25,2.68,paint)
        for side in (-1,1):
            box(side*2.85,0,1.27,.28,4.92,2.54,paint)
            for y in (-1.84,0,1.84):
                box(side*2.86,y,1.72,.34,1.28,.68,glass)
                box(side*2.88,y,1.74,.35,.08,.76,white)
            box(side*2.72,-2.36,1.41,.53,.44,2.82,gold)
            for z in (.48,1.23,1.98):box(side*2.72,-2.36,z,.54,.49,.32,iron)
            box(side*1.53,.95,3.02,3.32,3.23,.22,paint,.08,(0,side*.31,0))
            for j in range(5):box(side*1.53,j*.68-.42,3.13,3.32,.08,.09,white,.03,(0,side*.31,0))
        for x in (-1.92,-1.23,1.23,1.92):
            drum(x,-1.22,.81,.31,1.14,steel)
            drum(x,-1.22,1.18,.34,.23,gold)
        box(0,-1.21,.56,1.72,1.92,.68,paint,.16)
        drum(0,-1.2,1.02,.68,.32,iron)
        box(0,-1.55,2.68,5.63,.37,.31,gold)
        box(.37,-1.55,2.23,.18,.18,.86,black)
        ball(.37,-1.55,1.78,.44,.44,.44,amber)
        for x in (-2.18,-1.28):stack(x,1.45,4.5)
    elif name=='envelope':envelope()
    elif name in ['walker','leg']:walker(name)
    elif name=='twin':twin()
    elif name=='tank':tank()
    elif name=='turret':turret()
    elif name=='air':vehicle(1)
    elif name=='gunner':vehicle(2)
    else:works(['hq','mine','gun'].index(name))
def place(x=0,y=0,z=0,k=1,a=0):
    move=Matrix.Translation((x,y,z))@Matrix.Rotation(a,4,'Z')@Matrix.Scale(k,4)
    for mesh,local in parts:
        o=b.data.objects.new(mesh.name,mesh)
        scene.collection.objects.link(o);o.matrix_world=move@local
    parts.clear()
paint=kit.paint=teams[0]
if os.getenv('KIT'):
    kit.lightweight=os.getenv('KIT')=='pocket'
    library={};meshes={};binary=bytearray()
    for name in ['tank','turret','air','hq','mine','gun','gunner','house','bus','rig','truck','trooper','envelope','leg','walker','twin','hangar','scout','carriage','pulverizer']:
        model(name)
        group=library[name]=[]
        for mesh,mat in parts:
            if mesh not in meshes:
                mesh.calc_loop_triangles()
                material=mesh.materials[0]
                rgb=material.node_tree.nodes.get('Principled BSDF').inputs[0].default_value[:3]
                meshes[mesh]=[len(binary),len(mesh.vertices),len(mesh.loop_triangles)*3,material.name,list(rgb)]
                for v in mesh.vertices:binary.extend(struct.pack('<3f',*v.co))
                for f in mesh.loop_triangles:binary.extend(struct.pack('<3H',*f.vertices))
            group.append([meshes[mesh][0],*[round(v,5) for row in mat for v in row]])
    data=json.dumps([list(meshes.values()),library],separators=(',',':')).encode()
    (out/('pocket.bin' if kit.lightweight else 'kit.bin')).write_bytes(struct.pack('<I',len(data))+data+binary)
    raise SystemExit
plate=os.getenv('PLATE')
grass=material('Flocage',(.31,.48,.09),0)
soil=material('Liège',(.36,.15,.046),0)
wood=material('Noyer',(.16,.047,.016),0)
road=material('Piste',(.53,.36,.19),0)
water=material('Résine',(.015,.42,.49),.22)
for m,f,g,r in [(grass,7,.98,.89),(soil,4,.83,.76),(road,6,.56,.67),(wood,2,.34,.37),(water,1,.28,.16)]:finish(m,f,g,r)
moss=[material('Mousse',col,0) for col in [(.033,.23,.094),(.14,.37,.036),(.62,.27,.021),(.19,.51,.23)]]
for m in moss:finish(m,6,1,.87)
def tree(x,y,h):
    drum(x,y,.72,.19,1.67,wood,.64)
    m=rng.choice(moss)
    for i in range(14):
        a=i*2.4;r=R(.38,.72);s=R(.76,1.39)
        ball(x+cos(a)*r,y+sin(a)*r,h+R(-.66,.47),s,s,s*1.22,m)
    ball(x,y,h+.5,1.64,1.64,1.76,m)
def bridge(y):
    box(0,y,-.09,9,3.53,.48,iron)
    for j in range(19):box((j-9)*.47,y,.18,.45,3.42,.14,road)
    for sign in (-1,1):
        t=y+sign*1.8
        for z in [.3,1.33]:box(0,t,z,8.94,.21,.23,paint)
        for i in range(8):
            box(i*1.08-3.78,t,.81,1.55,.14,.16,white,.04,(0,(-1)**i*.76,0))
        for x in [-4.3,-2.16,0,2.16,4.3]:
            drum(x,t,.85,.153,1.42,iron)
            ball(x,t,1.58,.42,.42,.4,gold)
        for x in [-4.33,4.33]:
            box(x,t,.42,.78,.79,1.72,paint,.15)
            ball(x,t,1.37,.64,.64,.64,amber)
w,d=(64,44) if plate else (24,16)
box(0,0,-1.65,w+.42,d+.42,1.12,wood,.3)
box(0,0,-1.25,w+.3,d+.3,.11,gold)
box(0,0,-.8,w,d,.73,water)
for s in (-1,1):
    x=s*(w/4+1.6)
    box(x,0,-.64,w/2-3.2,d,1,soil,.18)
    box(x,0,-.12,w/2-3.2,d,.32,grass,.14)
    for i in range(int(d*4)):
        y=R(.4-d/2,d/2-.4)
        r=R(.23,.72)
        ball(s*R(2.97,3.71),y,-.18,r*1.42,r,.82*r,rng.choice([grass,soil,road,moss[0]]))
    for i in range(int(w*d*.52)):
        x=R(3.36,w/2-.13)*s;y=R(.2-d/2,d/2-.2)
        r=R(.06,.32)
        ball(x,y,.04,r,r*.75,r*.46,rng.choice([grass,grass,moss[1],road]))
    for y in ([-9.5,9.5] if plate else [0]):
        length=14 if plate else 7.6
        box(s*(4.25+length/2),y,.042,length,3.5,.15,road)
        if plate:
            box(s*21,y/2,.048,11.44,3.48,.15,road,.045,(0,0,-s*y/9.5*1.012))
        for i in range(int(length)):box(s*(4.71+i),y,.129,.56,.104,.026,white)
    if plate:
        for i in range(32):
            x,y=rng.choice([(R(5,30),R(17.6,20.6)),(R(28.3,30.5),R(6,18)),(R(6,10),R(0,5))])
            tree(s*x,y*rng.choice([-1,1]),R(1.5,2.28))
    else:
        for x,y in [(10,-5),(8,-5.7),(5,5),(10,4),(7,4.6)]:
            if s==1 or y<0:tree(x*s,y,R(1.74,2.48))
for i in range(int(d*3)):
    box(R(-2.3,2.3),R(.25-d/2,d/2-.25),-.427,R(.07,.17),R(.23,.86),.026,white)
for y in ([-9.5,9.5] if plate else [0]):bridge(y)
if plate:
    for x,y in [(-22.5,14),(-15.5,-12.5),(22.5,-14),(15.5,12.5)]:
        for j in range(17):ball(x+R(-1.7,1.7),y+R(-1.2,1.2),.27,.85,.65,R(.47,1.12),gold)
else:
    box(0,0,-2.37,180,180,.32,material('Studio',(.024,.043,.057),0))
place()
if not plate:
    model('hq');place(-8.1,4.45,0,1.07,-.15)
    for i,s in enumerate([-1,1]):
        paint=kit.paint=teams[i]
        for name in ['tank','turret']:
            model(name);place(5.28*s,-.68,.22,.85,pi*i+.18*s)
    b.ops.object.text_add(location=(0,-8.25,-1.94),rotation=(pi/2,0,0))
    text=b.context.object.data;text.body='B R A I S E    •    N° 02';text.align_x='CENTER';text.size=.71;text.extrude=.016;text.materials.append(gold)
    cam=scene.camera
    cam.location=(12,-36,27)
    cam.rotation_euler=(-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.shift_y=.026
    cam.data.dof.use_dof=True;cam.data.dof.focus_distance=cam.location.length-1
    cam.data.dof.aperture_fstop=1.5
scene.camera.data.ortho_scale=64 if plate else 34
scene.render.resolution_x,scene.render.resolution_y=(2048,1408) if plate else (1440,960)
scene.cycles.samples=8 if plate else 48
scene.cycles.use_denoising=False
scene.view_settings.exposure=-.08
scene.render.filepath=str(out/('plateau.webp' if plate else 'atelier.webp'))
if not plate:b.context.preferences.filepaths.save_version=0;b.ops.wm.save_as_mainfile(filepath=str(Path.cwd().parent/"Braise-2.0.blend"),compress=True)
b.ops.render.render(write_still=True)
