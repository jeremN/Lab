"""Blender module recipes for 212 neighbourhoods. Run through atelier.py.

Store the mesh of each component once, plus its quantised placements. Assemble
the same parts here for the editable file and in the browser for visible lots.
"""
from random import Random
from math import radians
components={}
families=['Belvédères','Passerelles','Jardins','Flèches','Maisons','Observatoires','Halles','Marinas']
recipes=[]
def component(name):
    global verts,faces,roles
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    mesh.update()
    for p,r in zip(mesh.polygons,roles):p.material_index=r
    components[name]=[vertices_xyz(verts),triangles(mesh)]
    bpy.data.meshes.remove(mesh)
    verts,faces,roles=[],[],[]

verts,faces,roles=[],[],[]
for i in range(11):
    box(0,0,0,1,1,1,i)
    component('slab'+str(i))

# Families of glazed curtain walls with alternating ribs and an overhanging
# sunshade. Each section is one storey high, not a texture stamped on a box.
for name,n in [('round',12),('pane',4),('bevel',8)]:
    deck(0,0,0,.91,.91,.85,2,n)
    deck(0,0,.83,1,1,.11,1,n,.98)
    deck(0,0,.94,.98,.98,.06,0,n)
    if n==4:
        for i in range(4):
            for side in (-1,1):
                box((i-1.5)*.216,.46*side,0,.012,.014,.85,6)
    else:
        for i in range(n):
            t=i*2*pi/n
            box(.456*cos(t),.456*sin(t),0,.017,.017,.85,6)
    component(name)

# Ground-floor arcade with shop fronts, columns and fascia lighting.
box(0,0,0,.937,.77,.91,2)
box(0,0,.91,1,1,.09,9)
for i in range(7):
    for sign in (-1,1):
        box((i-3)*.153,sign*.459,0,.029,.045,.91,9)
        box((i-3)*.153,sign*.484,.67,.142,.024,.064,3 if i%2 else 7)
component('arcade')
box(0,0,0,.93,.93,.66,9)
for s in (-1,1):
    for j in range(3):box(.29*(j-1),s*.465,.18,.17,.029,.31,2)
loft(0,0,1,1,[(.66,1,0,0),(.71,1,0,0),(.99,.1,0,0)],7,4)
box(.28,0,.74,.12,.12,.23,1)
component('house')
for i in range(6):
    t=i*pi/3
    x,y=.36*cos(t),.36*sin(t)
    deck(x,y,0,.19,.19,.35,1,6)
    deck(x,y,.345,.19,.19,.05,8,6)
loft(0,0,.8,.8,[(0,1,0,0),(.53,1,0,0),(.75,.85,0,0),(.94,.44,0,0)],2,12)
deck(0,0,.94,.35,.35,.06,3,12)
component('dome')
deck(0,0,0,.91,.91,.91,2,8,.95)
for i in range(8):
    t=i*pi/4
    x,y=.475*cos(t),.475*sin(t)
    beam((x,y,0),(.94*x,.94*y,.91),.018,1,4)
deck(0,0,.91,1,1,.09,6,8,.96)
component('mast')
loft(0,0,1,1,[(0,1,0,0),(.4,.83,.07,0),(.93,.44,.17,0)],1,8)
deck(0,0,.93,.36,.36,.07,3,8)
component('spire')
box(0,0,0,1,1,.11,7)
box(0,0,.11,.93,.93,.08,4)
for i in range(3):
    plant((i-1)*.29,0,.19,.32+.1*(i%2))
component('garden')
box(0,0,0,1,1,.19,0)
for i in range(4):
    box(0,(i-1.5)*.23,.19,.93,.201,.17,8)
for x in (-.35,.35):
    deck(x,0,.36,.21,.76,.49,6)
    deck(x,0,.85,.16,.68,.14,0)
component('service')
for j in range(3):
    x=(j-1)*.325
    box(x,0,0,.316,.98,.61,2)
    loft(x,0,.329,.995,[(.61,1,0,0),(.86,.85,0,0),(.99,.38,0,0)],1 if j==1 else 8,6)
    for k in range(5):box(x,(k-2)*.193,0,.33,.027,.68,6)
component('hall')

pieces=list(components.values())
def put(name,x,y,z,w,d,h,angle=0,lod=0):
    if isinstance(name,int):name='slab'+str(name)
    recipe.append([list(components).index(name),*(round(v*1000) for v in (x,y,z,w,d,h)),angle,lod])

def floors(x,y,z,w,d,h,n,shape,accent):
    # The low LOD spans the same height as the upper LOD's glazing.
    put(2,x,y,z,w*.9,d*.9,h*n,lod=-1)
    for j in range(n):
        put(shape,x,y,z+j*h,w,d,h,lod=1)
    top=z+h*n
    put(accent,x,y,top,w*1.03,d*1.03,.024)
    put('service',x,y,top+.024,w*.6,d*.48,.069,lod=2)
    return top

def assemble(name,x,y):
    if '--' not in sys.argv:return
    vertices,polys,materials=[],[],[]
    for idx,u,v,z,w,d,h,angle,lod in recipe:
        if lod<0:continue
        pos,indices=pieces[idx]
        start=len(vertices)
        c,s=cos(radians(angle)),sin(radians(angle))
        for i in range(0,len(pos),3):
            a,b=pos[i]*w*.001,-pos[i+2]*d*.001
            vertices.append(((u+c*a-s*b)*.001,(v+s*a+c*b)*.001,(z+pos[i+1]*h*.001)*.001))
        for i in range(0,len(indices),4):
            polys.append(tuple(start+j for j in indices[i:i+3]))
            materials.append(indices[i+3])
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(vertices,[],polys)
    mesh.update()
    for p,r in zip(mesh.polygons,materials):p.material_index=r
    obj=bpy.data.objects.new(name,mesh)
    collection.objects.link(obj)
    obj.location=(x,y,0)

for family,label in enumerate(families):
    collection=bpy.data.collections.new(label)
    bpy.context.scene.collection.children.link(collection)
    group=[]
    for i in range(27 if family<4 else 26):
        recipe=[]
        rng=Random(32*i+family)
        n=4+i%5
        a=[1,7,9,6][(i+family)%4]
        w=.323+.024*(i//5)
        put(0,0,0,0,.97,.94,.045)
        put('arcade',0,0,.045,.94,.854,.11,lod=1)
        put(9,0,0,.045,.91,.84,.11,lod=-1)
        if family==0:
            # Twin outlooks offset in plan, capped with a suspended terrace.
            top=floors(-.21,.074,.155,w,.59,.133,n,'bevel',a)
            floors(.235,-.08,.155,.338,.49,.11,n-1,'pane',a)
            put(a,-.21,.074,top+.024,w*.83,.067,.096)
            put('garden',.197,.319,.155,.40,.183,.16)
            for s in (-1,1):put(1,-.21+s*w*.455,.074,.155,.024,.19,top-.155,lod=2)
        elif family==1:
            for sign in (-1,1):
                floors(sign*.285,0,.155,.31,.41+.04*(i//5),.109,n+(sign+1)//2,'pane',a)
            for j in range(1+i%3):
                z=.26+j*(n-1)*.039
                put('pane',0,.1*(-1)**j,z,.31,.207,.092)
                put(3,0,.1*(-1)**j-.11,z+.06,.31,.015,.013,lod=2)
            put('garden',0,-.294,.155,.234,.21,.16)
        elif family==2:
            for j in range(n):
                sign=1 if (i+j)%2 else -1
                offset=(.025+.012*(i//5))*sign
                put('pane',offset,0,.155+.106*j,.71-j*.036,.57,.105,(j-2)*(i%5-2)*3)
                put('garden',offset,.324*sign,.165+.106*j,.59-j*.032,.104,.09,lod=2)
            put('service',offset,0,.155+.106*n,w,.35,.078)
        elif family==3:
            h=.156
            top=floors(-.08,0,.155,w+.14,.52,h,n,'round',a)
            put('spire',-.08,0,top+.024,w+.12,.51,.23+.08*(i%3))
            for s in (-1,1):
                put('mast',.272,s*.165,.155,.25,.25,.376+.16*rng.random())
            for j in range(5):
                t=pi*2*j/5
                put(a,-.08+(w+.142)*.5*cos(t),.263*sin(t),.155,.026,.026,top-.155,lod=2)
        elif family==4:
            for s in (-1,1):
                for j in range(3):
                    put('house',.29*(j-1),s*.21,.155,.27,.35,.23+.27*rng.random(),(i%3-1)*3)
            put('garden',0,0,.155,.78,.062,.105,lod=2)
        elif family==5:
            top=floors(-.123,0,.155,w+.16,.56,.091,n-2,'round',a)
            put('dome',-.123,0,top+.024,.65,.65,.36+.026*(i%4))
            for j in range(3):put('mast',.308,.225*(j-1),.155,.175,.174,.26+.19*rng.random())
        elif family==6:
            put('hall',0,-.11,.155,.87,.56,.21+.04*(i%4),180*(i%2))
            put('pane',0,.289,.155,.844,.21,.21)
            for j in range(2+i%3):
                put('service',-.316+.21*j,.289,.365,.161,.185,.045+.09*rng.random(),lod=2)
            put(a,-.395,.308,.155,.047,.046,.38+.035*n)
        else:
            for j in range(3):
                x=(j-1)*.294
                floors(x,.112,.155,.26,.39+.022*(i//5),.095,2+(j+i)%4,'bevel',a)
                put('garden',x,-.267,.155,.254,.245,.149)
                put(a,x,-.411,.155,.277,.025,.077,lod=2)
            put('mast',.38,0,.155,.06,.073,.45+.048*n)
        # Recessed entrance, bollards, signs and walkable front edge.
        put(a,0,-.413,.156,.34,.081,.013,lod=2)
        for j in range(4):
            put(6,(j-1.5)*.195,-.427,.045,.022,.023,.079,lod=2)
        put(3,0,-.452,.155,.325,.013,.012,lod=2)
        group.append(recipe)
        assemble(label+' '+str(i+1),(i%9)*1.32,18+(family*3+i//9)*1.43)
    recipes.append(group)
write_catalog('labs/emergence/boulevards.js','models/emergence/boulevards.py',
              families=families,pieces=pieces,recipes=recipes)
