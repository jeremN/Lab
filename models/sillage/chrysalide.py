"""Chrysalide • lofted carapace, gills and paired stingers. Nose +X."""
import bpy,bmesh,runpy,random
from pathlib import Path
from math import sin,cos,pi
base=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
rng=random.Random(301)
materials=[]
for name,color in zip(['Cartilage','Étain','Nacre','Écailles','Schiste','Ambre','Abîme','Argent','Luciole','Pollen'],
                      ['302b39','807888','dbd9cd','adaeb5','534e60','ae5d30','171320','babfc8','ff9538','ffe3a1']):
    mat=bpy.data.materials.new(name)
    mat.diffuse_color=[(v/255)**2.2 for v in bytes.fromhex(color)]+[1]
    materials.append(mat)
verts,faces,colors=[],[],[]
def finish(name,id=0):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    for m in materials:mesh.materials.append(m)
    for p,c in zip(mesh.polygons,colors):p.material_index=c
    bm=bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    for e in bm.edges:e.smooth=e.calc_face_angle(0)<.85
    bm.to_mesh(mesh)
    bm.free()
    obj=bpy.data.objects.new(name,mesh)
    obj['armor']=id
    bpy.context.collection.objects.link(obj)
    verts.clear();faces.clear();colors.clear()

# Sections specify spine position, half breadth, rise and cant.
def blade(rows,c,edge=1):
    ring=[(-1,0),(-.74,.65),(-.24,1),(.48,.78),(.94,.21),(1,0),(.46,-.62),(-.55,-.56)]
    first=len(verts)
    for x,y,z,w,h,*bank in rows:
        k=len(verts)
        for u,v in ring:
            verts.append((x,side*(y+u*w),z+v*h+u*(bank[0] if bank else 0)))
        if k==first:continue
        for i in range(8):
            a,b=k+i,k+(i+1)%8
            faces.append((a-8,b-8,b,a));colors.append(edge if i in (0,4,5,7) else c)
    faces.extend([tuple(range(first,first+8)),tuple(range(k,k+8))]);colors.extend([edge,c])

def pearl(x,y,z,r,c):
    k=len(verts)
    for dx,dy,dz in [(-1,0,0),(1,0,0),(0,1,0),(0,0,1),(0,-1,0),(0,0,-1)]:
        verts.append((x+dx*r,side*(y+dy*r*.68),z+dz*r*.56))
    for i in range(4):
        for j in [0,1]:
            faces.append((k+j,k+2+i,k+2+(i+1)%4));colors.append(c)

side=1
blade([(-1.43,0,0,.03,.04),(-1.16,0,0,.33,.13),(-.52,0,0,.59,.22),
       (.14,0,0,.48,.19),(.95,0,0,.25,.12),(1.63,0,.01,.012,.018)],0,6)
blade([(-1.49,0,.21,.003,.006),(-.84,0,.21,.09,.08),(-.38,0,.24,.14,.08),
       (.17,0,.21,.1,.047),(1.39,0,.07,.009,.009)],3,4)
finish('Ganglion')
for side in [-1,1]:
    # Recessed breeding galleries curve inwards towards the rostrum.
    def flank(x):return .54-.14*x-.247*x*x
    for i in range(38):
        x=-1.05+i*.059
        y=flank(x)
        h=.115*(1-.44*x*x)
        blade([(x-.12,y-.08,.018,.009,.012),(x,y-.052,0,.08,h),(x+.11,y-.115,0,.01,.01)],4 if i%4==0 else 0,6)
        for j in range(rng.randrange(4,12)):
            t=x+rng.uniform(-.028,.028)
            pearl(t,flank(t)+.031+rng.uniform(0,.016),rng.uniform(-.6,.64)*h,
                  rng.uniform(.004,.016),rng.choice([5,8,8,9]))
        if i%3==0:
            blade([(x-.18,y+.068,-.09,.004,.005),(x-.08,y+.065,-.044,.023,.024),
                   (x,y+.05,.028,.021,.036),(x+.043,y-.009,.13,.025,.02)],1,4)
    # Tapered bow keel and two inset dorsal brood chambers.
    blade([(-.47,.31,.015,.15,.13),(.36,.29,.012,.162,.169),
           (.88,.188,.012,.129,.124),(1.39,.082,.01,.084,.075),
           (1.71,.015,0,.012,.015)],1,4)
    for upper in [-1,1]:
        blade([(.12,.383,.12*upper,.008,.01),(.65,.296,.111*upper,.076,.057),
               (1.18,.16,.089*upper,.074,.04),(1.61,.045,.02*upper,.022,.018)],3,1)
        for i in range(52):
            x=-1.05+i*.039
            y=.212-.086*x-.036*x*x
            z=(.251-.063*x-.104*x*x)*upper
            blade([(x-.043,y,z,.009,.006),(x,y,z,.047,.025),
                   (x+.046,y-.009,z,.012,.006)],0,4)
            for k in range(rng.randrange(1,5)):
                pearl(x+rng.uniform(-.021,.021),y+rng.uniform(-.02,.022),
                      z+.022*upper,rng.uniform(.004,.012),rng.choice([5,8,9]))
    for i in range(49):
        x=-1.12+i*.045
        y=flank(x)+.128
        blade([(x-.082,y-.13,0,.018,.02),(x,y,0,.048,.067),
               (x+.06,y-.126,0,.018,.024)],0,6)
        for k in range(7):
            pearl(x+rng.uniform(-.023,.023),y+.042,rng.uniform(-.029,.03),
                  rng.uniform(.006,.017),rng.choice([5,8,8,9]))
    finish('Alvéoles')
    for upper in [-1,1]:
        for i in range(3):
            a=.104+i*.126
            z=upper*(.22-.027*i)
            blade([(-1.57+i*.12,a*1.65,z*.78,.003,.005),(-1.07,a*1.28,z,.055,.047),
                   (-.48,a*1.22,z*1.21,.084,.057),(.23,a,z,.061,.041),
                   (1.12-.13*i,a*.5,z*.52,.016,.018),(1.71-i*.26,.018+i*.08,.012,.004,.006)],7 if i!=1 else 4,0)
            for j in range(10):
                x=-1.15+j*.189
                y=a*(1.15-.38*x-.19*x*x)
                p=z*(1.08-.26*x-.33*x*x)+upper*.045
                blade([(x-.28,y+.056,p+upper*.034,.002,.003),(x-.05,y,p,.043,.023),
                       (x+.13,y-.045,p-upper*.024,.012,.009)],rng.choice([3,1,7]),4)
    # Forked stern vanes and downturned sensory blades.
    for i in range(7):
        a=i/6
        blade([(-1.82+.59*a+.12*sin(12*a),.38+.66*a,.13*cos(i)-.12*a,.004,.004),
               (-1.24+.36*a,.33+.5*a,.08*cos(i),.053,.038),
               (-.89+.31*a,.26+.36*a,.04*cos(i),.094,.069),(-.36,.21,.02,.026,.021)],3 if i%2 else 1,4)
    finish('Rachis et nageoires')
    # Four independently opening leaves per flank.
    for i,(x,y) in enumerate([(-.74,.54),(-.26,.59),(.22,.51),(.7,.335)]):
        for upper in [-1,1]:
            z=upper*(.14-.035*x)
            span=[.89,.8,.69,.49][i]
            for j in range(6):
                a=j/5
                t=x-.08*a
                b=y-.19+a*.275
                h=z+upper*(.052-.067*a)
                length=span*(.71+.28*sin(a*pi)+rng.uniform(-.11,.11))
                blade([(t-length,b+.27+.1*a,h+upper*(.07-.082*a),.002,.003),
                       (t-length*.48,b+.19,h+upper*.046,.034,.027,-upper*.013),
                       (t-.09,b+.048,h,.066,.049,-upper*.023),
                       (t+.16,b-.093,h-upper*.021,.053,.035,-upper*.015),
                       (t+.5,b-.264,h-upper*.08,.003,.004)], [1,7,3,2,3,7][j],4 if j%2 else 1)
        finish('Opercule',side*(i+1))
    for j in range(2):
        x,y,z=[(-.54,.72,.098),(.27,.53,-.077)][j]
        for k in [-1,1]:
            blade([(x-.21,y+.048,z+.051*k,.002,.003),(x,y,z+.03*k,.067,.039),
                   (x+.29,y-.047,z+.024*k,.056,.031),(x+.64,y-.13,z+.016*k,.032,.02),
                   (x+1.02,y-.224,z,.003,.003)],2 if k==1 else 3,1)
        blade([(x,y,z,.029,.026),(x+.43,y-.069,z,.028,.015),(x+.87,y-.185,z,.006,.008)],8,5)
        finish('Aiguillon',side*(5+j))
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(base/'Chrysalide.blend'),compress=True)
runpy.run_path(str(base/'export.py'))
