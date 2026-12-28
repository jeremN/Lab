"""blender -b -P bourg.py — export flat-shaded, palette-indexed prototypes."""
import bpy,math,json,random
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
data={}
def piece(x,y,z,w,d,h,c,angle=0,n=4,taper=1):
    if n==4:
        bpy.ops.mesh.primitive_cube_add(size=1)
    else:
        bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=.5,radius2=.5*taper,depth=1)
    o=bpy.context.object
    o.location=x,y,z;o.scale=w,d,h;o.rotation_euler.y=angle;o['paint']=c
def save(name):
    result=[]
    bpy.context.view_layer.update()
    for o in bpy.context.scene.objects:
        m=o.data;m.calc_loop_triangles()
        for tri in m.loop_triangles:
            result.append(o['paint'])
            for i in tri.vertices:
                x,y,z=o.matrix_world@m.vertices[i].co
                result.extend(round(v,3) for v in (x,z,-y))
    data[name]=result
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete()
def timber(floors,shop):
    piece(0,0,.24,2.1,2.7,.8,0)
    for k in range(floors):
        z=.57+1.23*k
        piece(0,0,z+.62,2,2.6,1.24,1)
        piece(0,0,z,2.14,2.7,.13,2)
        for s in (-1,1):
            for i in (-1,0,1):
                piece(i,s*1.31,z+.6,.085,.09,1.24,2)
                piece(s*1.01,i*1.25,z+.6,.09,.09,1.24,2)
            for i in (-.5,.5):
                piece(i,s*1.32,z+.64,.35,.08,.53,3)
                piece(i,s*1.39,z+.34,.5,.18,.07,2)
                piece(s*1.03,i*1.3,z+.69,.06,.42,.55,3)
                piece(s*1.04,i*1.3,z+.36,.08,.62,.06,2)
    z+=1.24
    piece(0,0,z,2.23,2.72,.16,2)
    for s in (-1,1):
        piece(.59*s,0,z+.58,1.84,3.04,.16,4,s*.83)
        for i in range(5):piece(0,0,z+.13+i*.23,2-.4*i,2.6,.24,1)
        piece(0,1.32*s,z+.59,.09,.08,1.3,2)
        piece(.47*s,1.34,z+.49,.08,.08,1.24,2,.75*s)
    piece(0,0,z+1.27,.18,3.15,.18,4)
    piece(.57,-.78,z+1,.34,.36,1.25,0)
    piece(.57,-.78,z+1.63,.43,.45,.12,2)
    piece(-.48,1.39,.63,.64,.12,1.45,2)
    if shop:
        for i in range(8):piece(-.94+i*.27,1.92,1.55,.27,1.29,.1,5 if i%2 else 1)
        for i in [-1,1]:piece(i,2.43,.74,.08,.08,1.6,2)
        piece(0,2.3,.42,2,.42,.8,2)
        for i in range(8):piece(-.87+i*.25,2.31,.84,.29,.32,.23,5 if i%3 else 6,0,7,.35)
for k in range(3):
    timber(1 if k==0 else 2,k==2);save('home'+str(k))
piece(0,0,2.65,3,3,6.1,0,0,12,.87)
for z in [.3,4.7,5.25,5.65]:piece(0,0,z,3.22,3.22,.19,7,0,12)
for i in range(12):
    a=math.pi*i/6
    piece(1.34*math.cos(a),1.34*math.sin(a),5.98,.49,.5,.66,0)
    for z in [2,4]:piece(1.35*math.cos(a),1.35*math.sin(a),z,.23,.23,.65,2)
piece(0,0,7.36,3.36,3.36,3.55,4,0,12,0)
piece(0,0,9.52,.07,.07,1.64,2)
piece(.63,0,9.95,1.25,.06,.65,5)
save('spire')
with open('bourg.json','w') as f:json.dump(data,f,separators=(',',':'))
