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
    # Quillons, contrevents, volets, encadrements, ardoises et enseigne
    for s in (-1,1):
        for j in range(8):
            t=(j+.5)/8
            piece(s*(1.22-1.17*t),0,z+1.29*t,.11,3.09,.076,4,s*.83)
        for k in range(floors):
            q=.57+k*1.23
            for i in (-.5,.5):
                piece(i,s*1.38,q+.66,.038,.045,.53,2)
                piece(i,s*1.38,q+.66,.39,.045,.04,2)
                for side in (-1,1):
                    piece(i+.28*side,s*1.37,q+.66,.136,.065,.51,8)
                piece(i,s*1.36,q+.17,.52,.056,.055,2,-i*1.1)
            for i in [-.84,-.32,.32,.84]:piece(i,s*1.42,q,.11,.32,.13,2)
    for i in range(6):piece(-.69+.086*i,1.46,.65,.071,.04,1.18,8)
    for q in [.34,1.11]:piece(-.48,1.49,q,.55,.055,.05,2)
    if shop:
        piece(.89,1.84,2.52,.08,.91,.08,2)
        for q in [1.73,2.14]:piece(.89,q,2.32,.04,.04,.44,2)
        piece(.89,1.94,2.12,.13,.61,.41,8)
        piece(.89,1.94,2.12,.17,.22,.21,6)
        for j in range(8):piece(-.94+j*.27,2.54,1.45,.27,.055,.17,5 if j%2 else 1)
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
timber(2,False)
for s in [-1,1]:
    piece(s*.7,1.8,.69,.5,.5,1.25,8,0,10)
    for z in [.26,1]:piece(s*.7,1.8,z,.54,.54,.07,2,0,10)
    piece(s*.83,1.83,1.86,.13,1.15,.12,2)
    piece(s*.83,2.28,1.62,.24,.25,.35,9)
save('inn')
timber(1,False)
for j in range(4):
    piece(1.54,j*.73-1.12,.68,.14,.13,1.9,2)
    piece(1.31,j*.73-1.12,.46,.45,.54,.87,6,0,8)
piece(1.35,0,1.88,1.39,3,.13,4,.46)
save('farm')
piece(0,0,2.2,2.8,2.8,5.1,7,0,12,.58)
for z in [1,3.35,4.52]:piece(0,0,z,2.96-z*.21,2.96-z*.21,.19,2,0,12)
piece(0,0,5.23,2.64,2.64,1.45,4,0,12,0)
for i in range(4):
    a=math.pi*(i+.22)/2
    def vane(x,z,w,h,c):
        piece(x*math.cos(a)+z*math.sin(a),1.49,4+z*math.cos(a)-x*math.sin(a),w,.08,h,c,a)
    vane(0,1.5,.11,3,2)
    vane(.36,1.91,.63,2.1,1)
    for j in range(6):vane(.36,1+j*.38,.7,.07,2)
piece(0,1.51,4,.34,.33,.32,8)
save('mill')
piece(0,0,1.43,2.74,5.5,3.58,7)
for s in [-1,1]:
    piece(.78*s,0,3.89,2.3,5.83,.21,4,s*.8)
    for j in range(5):piece(0,0,3.34+j*.27,2.67-j*.51,5.51,.29,7)
    for j in range(6):
        piece(1.44*s,j-2.5,1.23,.41,.22,3,0)
        if j<5:
            piece(1.38*s,j-2,1.98,.12,.43,1.42,3)
            piece(1.46*s,j-2,2,.07,.07,1.46,7)
piece(0,2.7,2.82,1.9,1.88,6.32,0)
for z in (3.15,5,5.9):piece(0,2.7,z,2.1,2.1,.19,7)
for i in [-1,1]:
    piece(.39*i,3.66,5.47,.38,.14,.65,2)
    piece(.29*i,3.65,.85,.55,.18,1.95,8)
piece(0,2.7,7.59,2.89,2.89,3.37,4,0,8,0)
piece(0,2.7,9.42,.09,.09,1,6)
piece(0,2.7,9.61,.62,.09,.1,6)
save('abbey')
for i in range(7):
    piece(i*.46-1.38,0,2.45,.32,.82,.59,7)
    for j in range(5):piece(i*.46-1.38,0,j*.48,.445,.69,.47,0 if (i+j)%3 else 7)
save('wall')
with open('bourg.json','w') as f:json.dump(data,f,separators=(',',':'))
