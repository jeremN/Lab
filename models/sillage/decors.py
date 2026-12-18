"""Generate one editable environment asset, in local flight coordinates."""
from pathlib import Path
from math import sin,cos,pi,exp
import sys,runpy,random
import bpy
from mathutils import Vector
base=Path(__file__).resolve().parent
name=sys.argv[sys.argv.index('--')+1]
lib=runpy.run_path(str(base/'sections.py'))
sweep=lib['sweep']
rng=random.Random(name)
deck=[(-1,-.68),(-.68,-1),(.68,-1),(1,-.68),(1,.68),(.68,1),(-.68,1),(-1,.68)]
def circle(n):
    return [(cos(2*pi*i/n),sin(2*pi*i/n)) for i in range(n)]
def beam(label,a,b,r,c,h=None,n=0,bevel=0):
    a,b=Vector(a),Vector(b)
    d=(b-a).normalized()
    u=d.cross(Vector((0,0,1)) if abs(d.z)<.95 else Vector((1,0,0))).normalized()
    v=d.cross(u)
    rings=[[p+u*(x*r)+v*(y*(h or r)) for x,y in (circle(n) if n else deck)] for p in (a,b)]
    return sweep(label,rings,lambda j,i:c,bevel=bevel)
def barrel(label,rows,y,z,colors,n=16):
    return sweep(label,[[(x,y+r*u,z+r*v) for u,v in circle(n)] for x,r in rows],
                 lambda j,i:colors[j],bevel=0)
def arc(label,r,w,z,h,a,b,c,n=5):
    sweep(label,[[(cos(t)*(r+u*w),sin(t)*(r+u*w),z+v*h) for u,v in deck]
          for t in (a+(b-a)*j/n for j in range(n+1))],lambda j,i:c,bevel=0)
def radial(angle,r,z):
    return (cos(angle)*r,sin(angle)*r,z)
def nozzle(x,y,z,r):
    barrel('Cloche',[(x+r*dx,r*k) for dx,k in [(0,1),(.22,.96),(.97,.64),(1.3,.85),(1.9,.88)]],y,z,[7,0,5,1])
    o=beam('Chambre',(x-.003,y,z),(x+.012,y,z),r*.76,9,n=12)
    o.data.polygons[0].material_index=9

if name=='Anneau':
    # 300 metres per unit. Two pressure rings share eight radial dry docks.
    for j in range(32):
        a=j*pi/16
        arc('Habitat',1.9,.096,0,.101,a-.097,a+.097,3 if j%4 else 4)
        arc('Couverture',1.903,.075,.111,.022,a-.086,a+.086,2 if j%3 else 1)
        arc('Baies vitrées',1.903,.022,.136,.005,a-.074,a+.074,8 if j%3 else 9,3)
        arc('Passage technique',1.746,.024,0,.054,a-.099,a+.099,0,4)
        arc('Navette',.852,.049,0,.081,a-.099,a+.099,1,3)
        arc('Guidage',.852,.018,.082,.009,a-.082,a+.082,9,3)
        if j%4:continue
        for sign in (-1,1):
            t=a+sign*.043
            beam('Longeron',radial(t,.233,0),radial(t,1.88,0),.031,0,.06)
            beam('Traverse',radial(t,.84,.05),radial(t,1.73,.062),.026,7)
            for k in range(4):
                beam('Treillis',radial(t,.87+k*.204,0),radial(a-sign*.043,1.074+k*.204,0),.012,5)
        beam('Quai',radial(a,1.54,0),radial(a,1.915,0),.143,4,.159,bevel=.014)
        beam('Seuil',radial(a,1.53,.152),radial(a,1.83,.152),.098,0,.02)
        beam('Piste',radial(a,1.55,.178),radial(a,1.81,.178),.014,8)
    for z,r,h,c in [(0,.269,.313,1),(.29,.326,.086,4),(.402,.221,.062,2),(.464,.161,.033,0),(-.316,.28,.072,3)]:
        beam('Moyeu',(0,0,z-h),(0,0,z+h),r,c,n=24,bevel=.008)
    for i in range(16):
        a=i*pi/8
        arc('Balises',.201,.018,.468,.011,a-.136,a+.136,9,2)
elif name=='Relais':
    barrel('Passerelle',[(-1.806,.105),(-1.47,.36),(-1.189,.351),(-.965,.217),(.965,.217),(1.189,.351),(1.47,.36),(1.806,.105)],0,0,[7,3,4,0,4,3,7])
    for j in range(9):
        x=(j-4)*.231
        barrel('Module',[(x-.111,.25),(x-.079,.34),(x+.079,.34),(x+.111,.25)],0,0,[1,2 if j%3 else 3,1],12)
        beam('Hublot',(x-.053,0,.334),(x+.053,0,.334),.104,8,.014)
    for side in (-1,1):
        for end in (-1,1):
            x=end*1.299
            beam('Pivot',(x,0,0),(x,side*1.676,0),.039,7,n=10)
            for i in range(6):
                y=side*(.483+.202*i)
                beam('Panneau',(x-.393,y,0),(x+.393,y,0),.096,0,.027)
                for k in (-1,1):
                    beam('Cellules',(x-.369,y,k*.028),(x+.369,y,k*.028),.081,3,.006)
                for k in range(-2,3):
                    a=x+.154*k
                    beam('Bus',(a,y-.089,.038),(a,y+.089,.038),.006,5,.004)
            beam('Feu',(x-.408,side*1.648,0),(x+.408,side*1.648,0),.018,9)
        beam('Colonne',(0,0,0),(0,side*.723,0),.174,7,n=16)
        beam('Sas',(0,side*.631,0),(0,side*.789,0),.244,4,n=16)
        beam('Balise',(0,side*.734,.234),(0,side*.81,.234),.071,9,.014)
elif name in ('Convoi','Epave'):
    wreck=name=='Epave'
    beam('Épine',(-1.471,0,0),(.31 if wreck else 1.456,0,0),.143,0,.174)
    for s in (-1,1):
        beam('Rail',(-1.294,s*.154,-.184),(.41 if wreck else 1.347,s*.154,-.184),.043,5)
        beam('Support',(-1.36,0,0),(-1.242,s*.236,0),.15,7,.169)
        barrel('Réacteur',[(-1.441,.122),(-1.349,.187),(-1.089,.181),(-1.011,.095)],s*.211,0,[1,4,0])
        nozzle(-1.605,s*.211,0,.113)
        for j in range(5 if wreck else 8):
            x=-.893+j*.281
            if wreck and (j>2 or j==1 and s<0):
                beam('Renfort tordu',(x,0,0),(x+rng.uniform(-.13,.13),s*.39,rng.uniform(-.27,.25)),.022,1)
                continue
            y=s*.239
            beam('Caisse',(x-.129,y,0),(x+.129,y,0),.122,[4,2,3,1][(j+s)%4],.24,bevel=.009)
            for k in (-1,1):
                u=x+k*.094
                beam('Collier',(u-.012,y,0),(u+.012,y,0),.129,0,.246)
                beam('Marquage',(x-.061,y,k*.241),(x+.061,y,k*.241),.017,7,.003)
            beam('Verrou',(x-.053,y+s*.12,.104),(x+.053,y+s*.12,.104),.009,5,.014)
    if wreck:
        for j in range(13):
            a=j*2*pi/13
            p=(.19,.138*cos(a),.138*sin(a))
            q=(rng.uniform(.43,.98),.266*cos(a),.266*sin(a))
            beam('Lisse arrachée',p,q,.023,7 if j%2 else 1,.012)
            if j%3==0:beam('Câble',q,(q[0]+.31,q[1]*.83,q[2]-.16),.009,5)
        beam('Pont brisé',(.691,-.149,-.123),(1.302,-.336,.216),.195,0,.136)
        beam('Écran thermique',(1.011,-.286,.073),(1.449,-.371,.358),.223,4,.168)
    else:
        barrel('Poste de pilotage',[(1.187,.165),(1.271,.31),(1.517,.318),(1.651,.132)],0,0,[0,2,7],12)
        beam('Vigie',(1.244,0,.221),(1.481,0,.342),.209,3,.091)
        beam('Bandeau',(1.447,0,.356),(1.49,0,.365),.161,8,.031)
elif name=='Tuyere':
    nozzle(-.821,0,0,.468)
    for i in range(9):
        a=i*2*pi/9
        beam('Ailette',(-.34,.384*cos(a),.384*sin(a)),(.52+rng.uniform(-.16,.19),.31*cos(a),.31*sin(a)),.044,5 if i%3 else 0)
elif name=='Panneau':
    for j in range(4):
        y=j*.222-.34
        beam('Dalle',(-.81,y,0),(.657-.27*(j==2),y,.045*j),.107,3,.019)
        beam('Piste',(-.81,y,.023),(.657-.27*(j==2),y,.045*j+.024),.017,5,.004)
    beam('Cadre',(-.774,-.531,0),(-.774,.531,.128),.061,7)
elif name=='Breche':
    for j in range(7):
        a=-1.24+j*.36
        beam('Membrure',(-.72,.473*cos(a),.473*sin(a)),(rng.uniform(.17,.61),.476*cos(a),.472*sin(a)),.038,1,.053)
    barrel('Bague',[(-.716,.508),(-.57,.508)],0,0,[4],12)
else:
    # Sculpt each rock from a geodesic sphere. Crater rims and bedding share
    # a continuous height field so that edges remain watertight.
    from mathutils import noise
    noise.seed_set(17)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5,radius=1)
    o=bpy.context.object
    o.name=name
    for m in lib['mats']:o.data.materials.append(m)
    offset=Vector([rng.uniform(-12,12) for _ in range(3)])
    pits=[(Vector([rng.uniform(-1,1) for _ in range(3)]).normalized(),rng.uniform(.102,.321)) for i in range(15)]
    for v in o.data.vertices:
        p=v.co.copy().normalized()
        h=.971+noise.fractal(p*2.15+offset,1.1,2.1,5)*.212
        h+=.024*sin(25*p.z+6*p.y+sin(7*p.x))
        for center,r in pits:
            d=(p-center).length/r
            if d<1.38:h+=r*(.103*exp(-24*(d-.96)**2)-.392*max(0,1-d*d))
        if name=='Carbone':h*=.748+.423*abs(p.x)
        if name=='Fer':h=min(h,1.033-.18*abs(p.y))
        v.co=Vector((p.x,p.y*.901,p.z*(.732 if name=='Silice' else .947)))*h
    o.data.update()
    for f in o.data.polygons:
        f.material_index=max(0,min(7,int(4+(f.center.length-.876)*12+sin(20*f.center.z))))
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(base/(name+'.blend')),compress=True)
runpy.run_path(str(base/'export.py'))
