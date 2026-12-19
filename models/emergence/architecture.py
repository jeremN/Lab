"""Run blender -b --factory-startup -P models/emergence/architecture.py from the repository root."""
import bpy
import json
from pathlib import Path
from math import pi
models={}
stone=0xdedbc8
dark=0x30475a
glass=0x489eaa
gold=0xf9ad50
def part(x,y,z,w,d,h,c,sides=0,top=1):
    if sides:
        bpy.ops.mesh.primitive_cone_add(vertices=sides,radius1=.5,radius2=.5*top,depth=1)
    else:
        bpy.ops.mesh.primitive_cube_add(size=1)
    o=bpy.context.object
    o.location=(x,y,z+h/2)
    o.scale=(w,d,h)
    o['paint']=c
def save(key):
    bpy.context.view_layer.update()
    pos=[];faces=[];colors=[]
    for o in bpy.context.scene.objects:
        if o.type!='MESH': continue
        base=len(pos)//3
        for v in o.data.vertices:
            p=o.matrix_world@v.co
            pos.extend(round(n*1000) for n in (p.x,p.z,-p.y))
        o.data.calc_loop_triangles()
        for f in o.data.loop_triangles:
            faces.extend(base+i for i in f.vertices)
            colors.append(o['paint'])
    models[key]=[pos,faces,colors]
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete()
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete()
# Terraced blocks around an offset light well.
part(0,0,0,1,1,.28,stone)
for i in range(3):
    w=1-.12*i
    part(-.05*i,0,.28+.21*i,w,.94,.13,glass)
    part(-.05*i,0,.41+.21*i,w+.035,1,.08,stone)
part(.31,.28,.28,.24,.35,.72,dark)
part(-.18,0,.91,.39,.66,.07,dark)
save('housing')
part(0,0,0,1,.89,.45,dark)
for x in [-.33,0,.33]:
    part(x,0,.45,.32,.9,.22,stone,4,.34)
    part(x,.23,.55,.18,.18,.45,gold,8,.75)
    part(x,.23,.94,.16,.16,.06,dark,8)
save('factory')
part(0,0,0,1,1,.16,dark)
for x in [-.36,.36]:
    part(x,0,.16,.09,.16,.72,gold)
part(.08,0,.88,1.26,.14,.12,gold)
part(-.34,0,.68,.22,.28,.21,glass)
part(.53,0,.38,.025,.025,.5,dark)
part(.53,0,.31,.16,.12,.07,stone)
save('quay')
for i in range(-3,4):
    part(i*.14,.009*i*i,0,.146,.27,.87,stone,0)
    part(i*.14,.009*i*i,.87,.146,.3,.13,dark)
    if i%2==0:part(i*.14,.009*i*i-.1,0,.065,.32,.65,glass)
save('dam')
part(0,0,0,.9,.9,.31,dark,10)
for x in [-.21,.21]:
    part(x,0,.21,.38,.38,.5,stone,12,.64)
    part(x,0,.71,.24,.24,.29,stone,12,1.35)
    part(x,0,.99,.3,.3,.015,dark,12)
save('plant')
part(0,0,0,1,1,.12,dark,8)
part(0,0,.12,.78,.78,.5,glass,8)
part(0,0,.62,.9,.9,.09,stone,8)
part(0,0,.71,.74,.74,.29,0x95dce1,12,.35)
save('lab')
out=Path(__file__).resolve().parents[2]/'labs/emergence/architecture.js'
out.write_text('// Generated in Blender by models/emergence/architecture.py\nexport const architecture='+json.dumps(models,separators=(',',':'))+'\n')
