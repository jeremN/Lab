"""Rebuild Port Nacre components with blender -b -P port.py.
Coordinates in metres, Blender X forward, Z up. Palette indices in port.js.
"""
import bpy,math,json
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
out={}
def part(x,y,z,a,b,c,k=0,r=.07,n=0,tilt=0):
    if n:bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=.5,depth=1)
    else:bpy.ops.mesh.primitive_cube_add(size=1)
    o=bpy.context.object
    o.scale=a,b,c
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if r:
        m=o.modifiers.new('Chanfrein','BEVEL')
        m.width=min(r,min(a,b,c)*.23);m.segments=1
    o.location=x,y,z;o.rotation_euler.y=tilt;o['k']=k
def bake(name):
    graph=bpy.context.evaluated_depsgraph_get()
    ar=[]
    for o in bpy.context.scene.objects:
        obj=o.evaluated_get(graph);m=obj.data;m.calc_loop_triangles()
        for t in m.loop_triangles:
            ar.append(o['k'])
            for i in t.vertices:
                x,y,z=obj.matrix_world@m.vertices[i].co
                ar.extend(round(v,3) for v in (x,z,-y))
    out[name]=ar
    bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete()
# Modular pressure buttress, inset coolant lines and armoured breaker cabinets
part(0,0,0,5,4,16,0,.68)
for j in (-1,1):
    part(j*2.35,1.8,0,.6,1.6,17,1)
    for h in range(-7,8,2):part(j*2.35,2.67,h,.43,.09,1.3,4 if h%4==1 else 2,0)
    part(j*1.72,2.15,0,.44,.44,16,2,0,8)
    for z in [-6,-3,3,6]:part(j*1.72,2.15,z,.6,.6,.38,3,0,8)
for z in (-5.35,0,5.35):
    part(0,2.22,z,2.85,1.05,4.95,1,.28)
    part(0,2.79,z+.5,2.06,.14,2.82,0)
    for i in range(6):part(0,2.96,z-.55+i*.43,1.92,.17,.12,2,0)
    part(0,2.86,z-1.6,1.89,.2,.3,3)
bake('rib')
# Telescopic gantry head
part(0,0,.61,4.4,3.8,1.2,0,.26)
for z,d,k in [(1.26,3.9,3),(1.6,3.65,2),(1.97,3.2,0)]:part(0,0,z,d,d,.39,k,0,16)
for s in [-1,1]:
    part(0,s*1.08,3.18,1.25,.78,3.48,3,.15,tilt=.42)
    part(.46,s*1.08,4.68,.78,.92,.78,1)
    part(0,s*1.1,3.11,.28,.32,3.31,2,tilt=-.34)
part(.69,0,4.83,1.85,3.64,1.4,1,.23)
part(1.63,0,4.83,.08,2.79,.72,4,0)
for i in [-1,1]:part(.77,i*1.6,5.6,.59,.28,.3,5)
bake('motor')
# Service tug
part(0,0,.56,4.5,2.3,.8,1,.18)
part(.97,0,1.27,1.75,2,1.37,3,.25)
part(1,0,1.5,1.86,2.1,.55,0)
part(-1,0,1,1.64,2,.61,2)
part(1,0,2,.4,.4,.35,5,0,8)
for s in [-1,1]:
    for x in [-1.52,1.49]:part(x,s*1.12,.46,.91,.45,.91,0)
    part(2.29,s*.82,.68,.11,.41,.19,4,0)
bake('tug')
part(0,0,1.09,.55,.37,.69,3)
part(0,0,1.61,.43,.45,.44,2,.11)
part(.21,0,1.62,.08,.37,.17,0)
part(0,0,1.11,.59,.42,.089,4,0)
for s in [-1,1]:
    part(0,s*.14,.38,.2,.19,.77,0)
    part(0,s*.33,1,.15,.15,.64,3)
bake('crew')
# Twin pressure accumulators with stepped flanges and feed lines.
part(0,-.8,0,4,.9,6.6,0,.2)
for s in [-1,1]:
    x=s*.96
    part(x,0,0,1.52,1.52,5.25,1,.18,12)
    for h in [-1,1]:
        for z,d,t,k in [(2.63,1.21,.56,2),(2.96,.72,.26,0),(1.89,1.73,.34,3),(1.52,1.66,.09,0)]:
            part(x,0,h*z,d,d,t,k,0,12)
    part(x,.78,0,.57,.17,2.38,0)
    for i in range(6):part(x,.88,i*.34-.84,.41,.09,.13,2,0)
    part(s*1.83,.56,0,.16,.16,5.9,2,0,8)
    for z in [-2,0,2]:part(s*1.83,.56,z,.27,.27,.22,3,0,8)
part(0,.66,0,.19,.19,6,2,0,8)
bake('accumulator')
# Powered service shoe. The pivot axis is parallel to the ram.
part(0,0,0,2.5,2.65,1.45,0,.26)
for s in [-1,1]:
    part(s*1.13,0,0,.42,3.2,1.95,3,.11)
    part(s*.73,.97,.12,.27,1.64,.27,2,0,10)
    bpy.context.object.rotation_euler.x=math.pi/2
    for z in [-.54,0,.54]:part(s*1.36,0,z,.13,1.79,.19,0,0)
for z,d,k in [(.79,2.1,1),(.98,1.7,3),(1.13,1.27,0),(1.24,.82,2)]:
    part(0,0,z,d,d,.23,k,0,12)
for i in range(8):
    a=math.pi*i/4
    part(.73*math.sin(a),.73*math.cos(a),1.125,.13,.13,.14,2,0,6)
bake('shoe')
# Two telescoping assemblies on a common bearing, in local dock units.
for z,d,h,k in [(.2,8,.4,0),(.53,7.3,.3,2),(.81,6.6,.29,1),(1.5,4.6,1.3,0),(2.21,5.1,.22,3),(2.5,5.3,.33,1)]:
    part(0,0,z,d,d,h,k,0,32)
for i in range(12):
    a=math.tau*i/12
    x,y=2.58*math.cos(a),2.58*math.sin(a)
    part(x,y,1.43,.45,.45,1.6,2,0,8)
    part(x,y,1.83,.56,.56,.24,3,0,8)
    part(x*1.28,y*1.28,.78,.28,.28,.24,0,0,6)
bake('jack')
for z,d,h,k in [(-2.2,3.8,4.6,2),(-.7,4.3,.4,0),(-.38,4.1,.23,3),(0,5,.53,1),(.44,6,.45,0),(.78,8,.35,1),(1.1,8.35,.28,2),(1.33,7.85,.22,0),(1.52,6.3,.23,1)]:
    part(0,0,z,d,d,h,k,0,32)
for i in range(16):
    a=math.tau*i/16
    for radius,z,w,l,h,k in [(3.54,1.54,.66,1.28,.22,2),(3.8,1.69,.13,.86,.08,3 if i%4==0 else 0),(3.26,.27,.68,.44,.7,1)]:
        part(radius*math.cos(a),radius*math.sin(a),z,w,l,h,k,.05)
        bpy.context.object.rotation_euler.z=a
for s in [-1,1]:
    part(0,s*1.54,1.76,4.8,.85,.29,0)
    for j in range(8):part(j*.58-2,s*1.54,1.96,.41,.69,.19,3 if j in [0,7] else 2,0)
bake('cradle')
# Channel-section catwalk with a double handrail and suspended conduits.
part(0,0,0,8,1.6,.38,1)
for y in [-.66,.66]:
    for x in [-3.88,-2,0,2,3.88]:part(x,y,.76,.1,.1,1.18,2,0)
    for z in [.78,1.3]:part(0,y,z,8,.1,.09,3 if z>1 else 1,0)
    part(0,y,-.4,.31,.31,8,2,0,8,math.pi/2)
for i in range(8):part(i-3.5,0,.2,.9,1.2,.08,0,0)
bake('walkway')
# Raked breakwater. Blender X is the approach axis, front faces negative X.
def wedge(x,y,z,w,d,h,lean,k):
    part(x,y,z,w,d,h,k,.075)
    for v in bpy.context.object.data.vertices:v.co.x+=lean*v.co.z/h
wedge(0,0,3.8,2.4,2.45,7.6,2.1,1)
for s in [-1,1]:
    wedge(-1.22,s*.95,3.8,.26,.38,7.6,2.1,2)
    wedge(-1.19,s*.62,3.8,.12,.08,7.5,2.07,0)
for i in range(5):
    z=.76+i*1.52
    x=(z-3.8)*2.1/7.6-1.19
    wedge(x,0,z,.22,1.14,1.49,.41,3 if i==3 else 1)
    part(x-.19,0,z-.53,.14,.95,.1,0,0)
    for j in [-1,1]:part(x-.28,.34*j,z-.53,.06,.12,.053,6,0)
part(1,0,7.6,2.6,2.55,.29,2)
bake('bastion')
# Gantry, traverse wheels and underslung operator cabin
part(0,0,0,1.8,4,1.32,0,.2)
for s in [-1,1]:
    part(s*.91,0,.05,.22,4.2,1.24,3)
    for y in [-1.4,1.4]:
        part(s*1.04,y,.4,.94,.94,.38,1,0,12,math.pi/2)
        part(s*1.26,y,.4,.56,.56,.09,2,0,8,math.pi/2)
part(0,1.2,-1.23,1.67,1.5,1.25,3)
part(0,1.2,-1.14,1.75,1.57,.54,0)
for i in [-1,0,1]:part(-.891,1.2+i*.45,-1.14,.055,.34,.31,6,0)
bake('hoist')
# Upper boom with bearing, side rams and flexible hose guides
part(0,0,0,1,1,4,1,.12)
for side in [-1,1]:
    part(.52*side,0,0,.21,1.16,3.65,3)
    part(.34*side,.69,0,.24,.24,3.83,2,0,8)
    part(.34*side,.69,-.8,.34,.34,1.87,0,0,8)
    for j in range(3):part(.65*side,0,j*.57-.62,.07,.85,.23,0,0)
part(0,0,2,1.62,1.62,1.47,0,0,12,math.pi/2)
for side in [-1,1]:
    part(side*.78,0,2,1.24,1.24,.15,2,0,12,math.pi/2)
    part(side*.87,0,2,.81,.81,.12,3,0,8,math.pi/2)
bake('boom')
with open('port.json','w') as f:json.dump(out,f,separators=(',',':'))
