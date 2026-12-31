"""blender -b -t 4 -P models/ilot/vallee.py (from repo root)"""
import bpy,bmesh,json,random
from math import sin,cos,pi
random.seed(48)
bpy.ops.wm.read_factory_settings(use_empty=True)
library={}
wood='754431'; oak='bf7543'; sun='ffcc69'; dark='323646'; teal='19606a'; cream='fff0bb'; red='c64b30'
V=[]; F=[]; C=[]
def rings(levels,c):
    n=len(levels[0]); start=len(V)
    for row in levels: V.extend((x,-z,y) for x,y,z in row)
    F.append(list(range(start,start+n)));C.append(c)
    for k in range(len(levels)-1):
        for i in range(n):
            a=start+k*n+i;b=start+k*n+(i+1)%n
            F.append([a,b,b+n,a+n]);C.append(c)
    F.append(list(range(len(V)-n,len(V))));C.append(c)
def block(x,y,z,w,h,d,c,tilt=0):
    rings([[(x+i*w/2,y+t*h/2*cos(tilt)-j*d/2*sin(tilt),z+t*h/2*sin(tilt)+j*d/2*cos(tilt)) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]] for t in [-1,1]],c)
def cone(x,y,z,r,h,c,end=.003,n=8):
    rings([[(x+a*cos(i*2*pi/n),b,z+a*sin(i*2*pi/n)) for i in range(n)] for a,b in [(r,y),(end,y+h)]],c)
def finish(name):
    m=bpy.data.meshes.new(name);m.from_pydata(V,[],F)
    for col in dict.fromkeys(C):
        mat=bpy.data.materials.get(col) or bpy.data.materials.new(col)
        mat.diffuse_color=[(v/255)**2.2 for v in bytes.fromhex(col)]+[1]
        m.materials.append(mat)
    for f,c in zip(m.polygons,C):f.material_index=m.materials.find(c)
    bm=bmesh.new();bm.from_mesh(m);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(m);bm.free()
    o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o)
    o.location.x=len(library)*1.6
    m.calc_loop_triangles()
    library[name]=[[[round(t,4) for t in (v.co.x,v.co.z,-v.co.y)] for v in m.vertices],[[*f.vertices,m.materials[f.material_index].name] for f in m.loop_triangles]]
    V.clear();F.clear();C.clear()
for name,roof,wall in [('chalet',teal,oak),('grange',red,'ffdb8d')]:
    block(0,.15,0,.49,.3,.36,wall)
    block(0,.035,0,.53,.07,.39,wood)
    for s in [-1,1]:
        block(0,.397,s*.117,.61,.038,.354,roof,s*.83)
        for x in [-.27,-.11,.05,.21]:block(x,.416,s*.117,.012,.014,.35,roof,s*.83)
        block(0,.275,.185*s,.51,.025,.02,wood)
        for x in [-.225,.225]:block(x,.16,s*.18,.026,.29,.02,wood)
        for x in [-.138,.138]:
            block(x,.18,s*.184,.109,.114,.018,wood)
            for i in [-1,1]: block(x+i*.022,.18,s*.196,.036,.082,.008,sun)
        block(0,.126,.19*s,.083,.194,.015,dark)
        block(0,.046,s*.226,.137,.04,.074,oak)
        for j in range(10):block(s*.242,.302+j*.023,0,.02,.024,.37-j*.037,wall)
        block(s*.257,.37,0,.019,.068,.07,dark)
    block(.14,.49,-.07,.064,.211,.07,wood);block(.14,.6,-.07,.082,.026,.089,cream)
    block(0,.538,0,.636,.022,.035,wood)
    finish(name)
for name,colors in [('pin',['135250','197065','369574']),('meleze',['976327','df8d26','ffc748'])]:
    cone(0,0,0,.033,.42,wood,.017,6)
    for i,c in enumerate(colors):cone(0,.105+i*.139,0,.192-i*.033,.326,c,n=7)
    finish(name)
for i in range(3):
    x,z,h,r=[(0,0,1.34,.52),(-.39,.12,.77,.31),(.4,-.14,.86,.32)][i]
    a=[random.uniform(.76,1.18) for j in range(10)]
    rows=[[(x+t*.11+r*s*a[j]*cos(j*pi/5),t*h*(1+(.09*sin(j*9) if t==.72 else 0)),z+r*s*a[j]*sin(j*pi/5)) for j in range(10)] for t,s in [(0,1),(.4,.8),(.72,.49),(.93,.26),(1,.09)]]
    rings(rows[:3],'857775');rings(rows[2:],'fff9ec')
finish('cime')
for i in range(12):block(0,.074,(i-5.5)*.056,.228,.029,.054,oak if i%3 else 'd79353')
for s in [-1,1]:
    for j in [-1,0,1]:cone(s*.102,0,j*.299,.016,.149,wood,.016,6)
    block(s*.102,.148,0,.022,.021,.65,sun)
finish('pont')
for i in range(10):block((i-4.5)*.052,.055,0,.05,.026,.19,oak)
for i in [-1,1]:
    for j in [-1,1]:cone(i*.222,0,j*.083,.016,.108,wood,.016)
finish('quai')
for y,w,d,c in [(0,.33,.13,dark),(.04,.37,.15,cream),(.064,.31,.123,red),(.076,.263,.114,cream),(.118,.29,.13,teal),(.134,.127,.1,cream),(.17,.142,.114,red)]:
    block(0,y+.01,0,w,.04 if y in [0,.076,.134] else .018,d,c)
for s in [-1,1]:
    for i in range(6):block((i-2.5)*.04,.094,s*.058,.028,.023,.006,teal)
cone(-.099,.14,0,.023,.076,dark,.023);cone(-.099,.183,0,.024,.02,red,.024)
finish('bac')
for y,r,h,c,e in [(0,.16,.09,wood,.15),(.09,.145,.21,cream,.122),(.3,.122,.15,red,.11),(.45,.11,.14,cream,.099),(.59,.157,.028,dark,.157),(.62,.094,.126,sun,.094),(.746,.155,.14,red,.012)]:
    cone(0,y,0,r,h,c,e,10)
for j in range(10):cone(.103*cos(j*pi/5),.61,.103*sin(j*pi/5),.009,.14,wood,.009,5)
finish('phare')
# Timber fence, mill and small details
for i in [-1,0,1]:
    block(.21*i,.066,0,.03,.132,.029,wood)
for j in [.05,.102]:block(0,j,.012,.48,.019,.018,oak)
finish('cloture')
cone(0,0,0,.167,.43,'fff1be',.113,10)
cone(0,.43,0,.168,.192,red,.02,10)
block(0,.09,.158,.067,.176,.02,wood)
finish('moulin')
for i in range(4):
    a=pi*.17+i*pi/2
    def vane(lo,hi,w,col,z):
        rings([[(x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),k) for x,y in [(lo,0),(hi,0),(hi,w),(lo,w)]] for k in [z,z+.012]],col)
    vane(.06,.308,.067,'fff4ce',.192)
    vane(0,.326,.015,wood,.207)
    for n in range(4):vane(.08+n*.062,.088+n*.062,.067,oak,.208)
block(0,0,.22,.069,.069,.05,wood)
finish('ailes')
for j in range(7):
    block(0,.007,j*.053-.159,.4,.014,.052,'cd883c')
    block(0,.033,j*.053-.159,.388,.046,.039,'ffc545' if j%2 else 'ffdc67')
finish('ble')
cone(0,0,0,.102,.107,'988a75',.066,5)
cone(.088,0,.043,.073,.059,'b4a492',.036,6)
finish('roc')
# Covered produce stand
for s in [-1,1]:
    for j in [-1,1]:block(.138*s,.095,.075*j,.013,.19,.013,wood)
    block(0,.062,.074*s,.31,.053,.019,oak)
block(0,.059,0,.303,.019,.152,wood)
for j in range(7):
    x=(j-3)*.05
    c=cream if j%2 else red
    for s in [-1,1]:
        block(x,.206,.055*s,.05,.012,.123,c,.46*s)
        block(x,.16,.11*s,.05,.045,.009,c)
    for i in [-1,0,1]:cone(x*.8,.07,i*.039,.023,.032,[sun,red,'9fbf39'][i],.014,6)
finish('marche')
# Clock tower
block(0,.242,0,.22,.484,.22,cream)
for y in [.052,.36,.48,.664]:block(0,y,0,.271,.039,.271,wood)
for s in [-1,1]:
    for j in [-1,1]:block(.103*s,.37,.103*j,.024,.59,.024,oak)
    for x,z in [(s*.115,0),(0,s*.115)]:
        block(x,.42,z,.085,.084,.085,dark)
        block(x*1.08,.42,z*1.08,.08,.063,.08,sun)
cone(0,.505,0,.077,.102,sun,.04)
cone(0,.68,0,.223,.326,teal,.01,8)
cone(0,1,0,.012,.139,wood,.008)
block(.078,1.093,0,.15,.066,.012,red)
finish('beffroi')
for name,color in [('facteur',teal),('guide',red)]:
    cone(0,.032,0,.026,.057,color,.021,7)
    block(0,.105,0,.04,.039,.04,'ffbe86')
    cone(0,.12,0,.037,.01,wood,.037)
    cone(0,.13,0,.026,.018,sun,.021)
    block(0,.065,-.028,.035,.038,.018,oak)
    for s in [-1,1]:block(s*.025,.069,0,.011,.036,.014,color)
    finish(name)
block(0,-.013,0,.015,.038,.018,dark)
block(0,-.032,.004,.016,.009,.025,wood)
finish('botte')
# Trail signs
block(0,.1,0,.018,.2,.018,wood)
block(.018,.155,0,.148,.038,.025,oak)
block(-.031,.109,0,.123,.032,.026,sun)
finish('panneau')
bpy.ops.wm.save_as_mainfile(filepath=bpy.path.abspath('//Ilot-Villages.blend'))
with open('labs/ilot/vallee.json','w') as f:json.dump(library,f,separators=(',',':'))
