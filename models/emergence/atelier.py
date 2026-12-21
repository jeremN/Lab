"""From root: blender -b --factory-startup -P models/emergence/atelier.py
Generate close-up kits alongside the low-detail Horizons meshes.
Pass -- /path/to/atelier.blend to keep an editable Blender library.
"""
import sys
from pathlib import Path
src=Path(__file__).with_name('horizons.py')
exec(compile(src.read_text(),str(src),'exec'))
catalog={}
# 0 steel, 1 porcelain, 2 glazing, 3 light, 4 planting, 5 ochre,
# 6 aluminium, 7 copper, 8 PV, 9 limestone, 10 dark foliage.
def box(x,y,z,w,d,h,m):
    deck(x,y,z,w,d,h,m,4)

def plant(x,y,z,r):
    deck(x,y,z,r*.34,r*.34,r*.62,7,4)
    loft(x,y,r*1.6,r*1.5,[(z+r*.34,.55,0,0),(z+r,1,.1,0),(z+r*1.92,.38,.2,r*.18)],10,5)

def services(x,y,z,w,d):
    # Recessed equipment court with parapet, fan housings and PV strips.
    box(x,y,z,w,d,.012,0)
    for sign in (-1,1):
        box(x,y+sign*d*.48,z,w,.012,.029,6)
        box(x+sign*w*.48,y,z,.012,d,.029,6)
        a,b=x+sign*w*.20,y+d*.19
        box(a,b,z+.012,w*.35,d*.34,.032,6)
        radius=min(w*.24,d*.28)
        deck(a,b,z+.044,radius,radius,.009,0,8)
        deck(a,b,z+.053,radius*.45,radius*.45,.007,1,6)
    for i in range(-1,2):
        box(x+i*w*.28,y-d*.21,z+.012,w*.25,d*.31,.018,8)

def lobby(x,y,z,w):
    # Glass vestibule, cantilever canopy and stepped street entrance.
    box(x,y,z,w,.11,.08,2)
    box(x,y-.04,z+.08,w+.04,.17,.017,1)
    box(x,y-.124,z+.081,w,.008,.01,3)
    for s in (-1,1):
        box(x+s*w*.46,y-.096,z,.016,.018,.08,6)

def podium():
    for s in (-1,1):
        for j in range(3):
            box(s*.21,-.51+j*.027,.036+j*.026,.14,.073,.026,9)
        box(s*.377,.07,.114,.064,.37,.036,7)
        for k in range(3):
            plant(s*.377,k*.12-.05,.15,.046)
    lobby(0,-.309,.114,.21)

# Separate detail mesh shares the exact placement of its main tower.
for v in range(6):
    verts,faces,roles=[],[],[]
    podium()
    if v in (1,4):
        for side in (-1,1):
            x=.224*side
            h=1.42 if side==1 else (1.24 if v==1 else .91)
            drift=side*(-.075 if v==1 else .096)
            services(x+drift,0,h+.082,.183,.309)
            for k in range(1,6):
                z=.114+(h-.114)*k/6
                f=max(0,(z-.56*h)/(.44*h))
                r=1-.22*f
                deck(x+drift*f,0,z,.297*r,.522*r,.014,6 if k%3 else 1,4)
            for sign in (-1,1):
                # Alternating structural braces on the broad outside faces.
                for k in range(4):
                    line=[]
                    for t in (k,k+1):
                        z=.114+(h-.114)*t/4
                        f=max(0,(z-.56*h)/(.44*h))
                        r=1-.22*f
                        line.append((z,1,0,drift*f+sign*.146*r,(-1)**t*.211*r))
                    loft(x,0,.022,.031,line,1 if v==1 else 7,4)
            for s in (-1,1):
                box(x+drift+s*.095,.13,h+.048,.013,.024,.15,6)
                box(x+drift+s*.095,.13,h+.198,.015,.025,.013,3)
        if v==1:
            # Faceted observation gallery spanning the twin roofs.
            loft(0,0,.108,.27,[(1.31,1,0,-.15),(1.39,1,0,-.08),(1.42,.92,0,.15)],2,4)
            for sign in (-1,1):
                loft(0,sign*.15,.12,.028,[(1.31,1,0,-.15),(1.418,1,0,-.08),(1.448,1,0,.15)],1,4)
    elif v==3:
        for i in range(1,len(sail)):
            a,b=sail[i-1:i+1]
            for t in (.25,.5,.75):
                z,r,angle,x=[u+(w-u)*t for u,w in zip(a,b)]
                deck(x,0,z,.60*r,.56*r,.014,6,8,1,angle)
        for sign in (-1,1):
            loft(.18,0,.019,.027,[(1.56,1,0,sign*.109),(1.72,.6,0,sign*.07)],1,4)
        deck(.18,0,1.71,.16,.12,.018,3,8)
    elif v==2:
        for x,y,w,d,n in plans[v]:
            for k in range(n):
                z=.114+.264*(k+1)
                for i in range(5):
                    a=i*2*pi/5+.47*k
                    plant(x+w*.49*cos(a),y+d*.49*sin(a),z+.013,.031)
                deck(x,y,z-.131,w*.97,d*.97,.014,6,12)
            services(x,y,z+.078,w*.36,d*.36)
    else:
        for x,y,w,d,n in plans[v]:
            for k in range(n):
                z=.114+.33*k
                r=1-.12*k if v==0 else .94
                for sign in (-1,1):
                    box(x,y+sign*d*r*.51,z+.145,w*r,.025,.018,6)
                    for j in (-1,0,1):
                        box(x+j*w*r*.23,y+sign*d*r*.51,z,.015,.026,.316,1 if v==0 else 6)
            services(x,y,.114+.33*n+.078,w*.4,d*.4)
    save('crown'+str(v))

def residence(x,y,w,d,floors,style):
    # Double-height glazed arcade, recessed storeys and planted terraces.
    z=.056
    box(x,y,z,w*.88,d*.86,.087,2)
    for side in (-1,1):
        for j in (-1,0,1):
            box(x+w*.45*j,y+side*d*.44,z,.026,.033,.09,9)
    z+=.087
    accent=[7,1,9,6,5,1][style]
    for k in range(floors):
        r=1-.11*k if style in (0,4) else 1
        dx=x+(1-r)*w*.46
        width=w*r
        depth=d*r
        deck(dx,y,z,width,depth,.021,1 if k%2==0 else 9,4)
        box(dx,y,z+.021,width*.89,depth*.9,.09,2)
        for sign in (-1,1):
            for end in (-1,1):
                box(dx+sign*width*.44,y+end*depth*.38,z+.021,.026,depth*.11,.092,accent)
            box(dx+sign*width*.46,y,z+.021,.019,depth*.72,.019,6)
            box(dx,y+sign*depth*.49,z+.021,width*.82,.013,.023,6)
            if (k+style)%2==0:
                box(dx+sign*width*.22,y+sign*depth*.48,z+.044,width*.32,.043,.019,4)
        z+=.111
    box(dx,y,z,width,depth,.019,1)
    box(dx,y,z+.019,width*.93,depth*.91,.012,4 if style%2 else 9)
    if style in (0,2,3):
        services(dx+width*.12,y,z+.031,width*.51,depth*.68)
    elif style==1:
        for i in (-1,0,1):
            plant(dx+i*width*.23,y,z+.031,.044)
        box(dx,y-depth*.27,z+.031,width*.75,.04,.018,7)
    else:
        for i in (-1,0,1):
            box(dx+i*width*.25,y,z+.031,width*.22,depth*.68,.019,8)
        box(dx,y+depth*.39,z+.031,width*.79,.018,.028,6)
    box(x+w*.43,y,z-.111*floors,.058,d*.32,.111*floors+.069,accent)
    box(x+w*.43,y,z+.069,.059,d*.33,.018,0)

layouts=[
    [(-.24,.02,.34,.63,6),(.18,.18,.39,.29,4),(.22,-.23,.31,.26,2)],
    [(0,.25,.78,.26,4),(-.28,-.125,.22,.46,3),(.28,-.125,.22,.46,3)],
    [(-.24,-.19,.33,.31,3),(.18,-.21,.38,.25,5),(-.17,.205,.48,.27,4),(.265,.2,.22,.3,2)],
    [(-.25,0,.25,.73,5),(.215,0,.28,.66,4)],
    [(0,.19,.76,.34,5),(.14,-.22,.47,.25,2)],
    [(-.19,.21,.45,.26,3),(.255,.12,.22,.44,5),(-.17,-.19,.35,.33,4)]
]
for v,planset in enumerate(layouts):
    verts,faces,roles=[],[],[]
    deck(0,0,0,.99,.96,.04,0,8)
    deck(0,0,.04,.985,.955,.016,9,8)
    for plan in planset:
        residence(*plan,v)
    if v==3:
        for z in (.27,.48):
            box(0,0,z,.34,.165,.065,2)
            box(0,0,z+.065,.34,.18,.015,1)
    for j in range(6):
        x,y=(j-2.5)*.117,-.405
        if j in (2,3):continue
        box(x,y,.056,.104,.075,.028,6)
        plant(x,y,.084,.049)
    save('court'+str(v))
# Retain the same footprint and silhouette between the two zoom levels.
for v,planset in enumerate(layouts):
    verts,faces,roles=[],[],[]
    deck(0,0,0,.98,.95,.056,9,8)
    for x,y,w,d,n in planset:
        top=.143+.111*n
        r=1-.11*(n-1) if v in (0,4) else 1
        loft(x,y,w,d,[(.056,1,0,0),(top,r,0,(1-r)*w*.46)],2,4)
        box(x+(1-r)*w*.46,y,top,w*r,d*r,.035,4 if v%2 else 9)
    save('district'+str(v))
Path('labs/emergence/atelier.js').write_text('// Generated by models/emergence/atelier.py\nexport const atelier='+json.dumps(catalog,separators=(',',':'))+'\n')

infra=Path(__file__).with_name('infrastructure.py')
exec(compile(infra.read_text(),str(infra),'exec'))
regions=Path(__file__).with_name("regions.py")
exec(compile(regions.read_text(),str(regions),"exec"))
charter=Path(__file__).with_name("charter.py")
exec(compile(charter.read_text(),str(charter),"exec"))
boulevards=Path(__file__).with_name("boulevards.py")
exec(compile(boulevards.read_text(),str(boulevards),"exec"))
if '--' in sys.argv:
    palette=[0x213847,0xe3e6dc,0x32728b,0x83eaff,0x659746,0xf08b32,0x82969c,0xb9673c,0x214c71,0xd7c7aa,0x497638]
    materials=[]
    for name,color in zip(('Steel','Porcelain','Glass','Beacon','Garden','Ochre','Aluminium','Copper','Solar','Stone','Leaves'),palette):
        mat=bpy.data.materials.new(name)
        mat.diffuse_color=tuple(((color>>shift&255)/255)**2.2 for shift in (16,8,0))+(1.,)
        mat.roughness=.21 if name=='Glass' else .58
        materials.append(mat)
    for obj in bpy.context.scene.objects:
        slots=[p.material_index for p in obj.data.polygons]
        for mat in materials:obj.data.materials.append(mat)
        for p,index in zip(obj.data.polygons,slots):p.material_index=index
        if obj.name in catalog:
            obj.location.y+=10.5
        elif obj.name.startswith('district'):
            obj.location.y=9
        elif obj.name.startswith('crown'):
            obj.location=bpy.data.objects['spire'+obj.name[-1]].location
        elif obj.name.startswith('court'):
            obj.location.y=7.5
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            view=area.spaces.active
            view.shading.color_type='MATERIAL'
            view.region_3d.view_location=(3.4,3.8,.5)
            view.region_3d.view_distance=12
    bpy.ops.wm.save_as_mainfile(filepath=sys.argv[sys.argv.index('--')+1],compress=True)
