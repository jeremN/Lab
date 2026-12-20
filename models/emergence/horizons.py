"""From the repo root: blender -b --factory-startup -P models/emergence/horizons.py"""
import bpy, json
from pathlib import Path
from math import sin,cos,pi
bpy.ops.wm.read_factory_settings(use_empty=True)
# Cross-sections in Blender Z-up coordinates. Loft profiles allow overhangs,
# taper, swept spires and twisted atria with a single contiguous outer wall.
def loft(x,y,w,d,profile,material,n=8):
    start=len(verts)
    for z,scale,angle,dx,*offset in profile:
        dy=offset[0] if offset else 0
        for i in range(n):
            t=(2*i+1)*pi/n
            a=w*scale*cos(t)/2/cos(pi/n)
            b=d*scale*sin(t)/2/cos(pi/n)
            verts.append((x+dx+a*cos(angle)-b*sin(angle),y+dy+b*cos(angle)+a*sin(angle),z))
    for j in range(len(profile)-1):
        for i in range(n):
            a=start+j*n+i
            b=start+j*n+(i+1)%n
            faces.append((a,b,b+n,a+n))
            roles.append(material)
    faces.append(tuple(range(len(verts)-n,len(verts))))
    roles.append(material)
def deck(x,y,z,w,d,h,m,n=8,scale=1,angle=0):
    loft(x,y,w,d,[(z,1,angle,0),(z+h,scale,angle,0)],m,n)
def save(name):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    mesh.update()
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    for p,r in zip(mesh.polygons,roles):p.material_index=r
    mesh.calc_loop_triangles()
    xyz=[round(v*1000) for x,y,z in verts for v in (x,z,-y)]
    tris=[i for t in mesh.loop_triangles for i in (*t.vertices,t.material_index)]
    catalog[name]=[xyz,tris]
    obj.location=(len(catalog)%6*1.35,len(catalog)//6*1.5,0)
catalog={}
plans={
    0:[(0,0,.62,.56,4)],
    2:[(-.16,.06,.42,.49,5),(.22,-.08,.29,.34,3)],
    5:[(-.25,0,.21,.54,2),(0,.08,.23,.49,4),(.25,-.08,.21,.52,3)]
}
sail=[(.114,1,0,0),(.52,1.08,.19,.02),(1.05,.82,.41,.09),(1.56,.43,.64,.18)]
for family in ('spire','garden','energy','harbor','institute'):
    for v in range(6):
        verts,faces,roles=[],[],[]
        deck(0,0,0,.98,.92,.09,0,8,.95)
        deck(0,0,.09,.93,.87,.024,1)
        if family=='spire':
            # Setback civic tower, twin gate, hanging gardens, sail,
            # cantilevered twins and a stepped campus.
            if v in (0,2,5):
                n=12 if v==2 else 4
                for x,y,w,d,floors in plans[v]:
                    for k in range(floors):
                        h=1.32/max(p[-1] for p in plans[v])
                        z=.114+k*h
                        r=1-.12*k if v==0 else .94
                        deck(x,y,z,w*r,d*r,h-.024,2,n)
                        deck(x,y,z+h-.024,w*r+.053,d*r+.053,.024,1,n)
                        deck(x,y,z+h,w*r+.036,d*r+.036,.013,4 if v==2 else 0,n)
                        if n==4:
                            for sign in (-1,1):
                                for side in (-1,1):
                                    deck(x+sign*w*r*.46,y+side*d*r*.49,z,.029,.03,h,1 if v==0 else 5,4)
                    deck(x,y,z+h+.013,w*.42,d*.42,.065,0,n)
                    if floors==4:
                        deck(x,y,z+h+.078,.028,.028,.16,3,4,.28)
            elif v==3:
                profile=sail
                loft(0,0,.56,.52,profile,2)
                for i in range(8):
                    t=(2*i+1)*pi/8
                    a,b=.28*cos(t)/cos(pi/8),.26*sin(t)/cos(pi/8)
                    # Follow the swept corners with continuous structural fins.
                    line=[(z,r,angle,dx+r*(a*cos(angle)-b*sin(angle)),r*(b*cos(angle)+a*sin(angle))) for z,r,angle,dx in profile]
                    loft(0,0,.048,.045,line,1,4)
                deck(.18,0,1.56,.29,.27,.055,1,8,.75,.64)
                deck(.18,0,1.615,.18,.16,.017,3,8,1,.64)
            else:
                for s in (-1,1):
                    h=1.42 if s==1 else (1.24 if v==1 else .91)
                    drift=s*(-.075 if v==1 else .096)
                    x=s*.224
                    profile=[(.114,1,0,0),(h*.56,1,0,0),(h,.78,0,drift)]
                    loft(x,0,.267,.49,profile,2,4)
                    for side in (-1,1):
                        for rib in (-1,0,1):
                            loft(x,0,.043,.052,[(z,r,a,b+side*.13*r,rib*.231*r) for z,r,a,b in profile],1,4)
                    deck(x+drift,0,h,.26,.44,.048,5,4)
                    deck(x+drift,0,h+.048,.19,.32,.034,0,4)
                for z in ([.49,1.05] if v==1 else [.76]):
                    deck(0,0,z,.46,.185,.032,1,4)
                    deck(0,0,z+.032,.46,.166,.064,2,4)
                    deck(0,0,z+.096,.46,.185,.018,4,4)
                if v==1:
                    deck(.15,0,1.502,.119,.17,.104,0,4)
                    deck(.15,0,1.606,.028,.028,.169,3,6,.25)
        if family=='garden':
            for j in range(3+v%3):
                t=(j/(3+v%3))*pi*1.65+v*.45
                x,y=.303*cos(t),.303*sin(t)
                floors=2+(j+v)%4
                for l in range(floors):
                    z=.115+.092*l
                    deck(x,y,z,.265,.29,.085,2,6,.94,t)
                    deck(x,y,z+.085,.302,.327,.013,1,6,1,t)
                deck(x,y,z+.1,.24,.25,.012,4,6,1,t)
            deck(0,0,.115,.26,.26,.025,3,16)
        if family=='energy':
            for j in range(1+v%3):
                x=(j-(v%3)/2)*.28
                h=.53+.13*(v%2)
                loft(x,.12,.258,.258,[(.114,1,0,0),(.31,.6,0,0),(h,.84,0,0)],1,12)
                for s in (0,.04):deck(x,.12,h+s,.226,.226,.028,5 if not s else 0,12)
                deck(x,.12,h+.028,.24,.24,.012,3,12)
            for i in range(5):
                deck((i-2)*.15,-.235,.12,.14,.23,.036,2,4,1,.12*v)
            for i in range(v//3+1):deck(.34-.12*i,-.05,.11,.056,.056,.58+.17*i,5,8,.63)
        if family=='harbor':
            for i in range(2+v%3):
                x=(i-(1+v%3)*.5)*.19
                deck(x,.16,.11,.153,.37,.14+.048*(i%2),5 if i%2 else 2,4)
            for x in ([-.26,.26] if v>=3 else [0]):
                deck(x,-.18,.11,.135,.17,.48,0,6,.6)
                deck(x,-.25,.59,.09,.69,.05,5,4)
                deck(x,-.52,.38,.018,.018,.21,1,4)
                deck(x,-.52,.35,.095,.08,.04,3,4)
        if family=='institute':
            n=6+v*2
            loft(0,0,.61,.61,[(.11,1,0,0),(.32,.94,0,0),(.45,.7,0,0),(.54,.18,0,0)],2,n)
            for i in range(3+v):
                a=2*pi*i/(3+v)
                deck(.346*cos(a),.346*sin(a),.11,.16,.125,.23+.12*(i%2),1,6,.55,a)
            deck(0,0,.28,.81,.81,.031,3,n)
            deck(0,0,.54,.146,.146,.064,5,n)
        save(family+str(v))
Path('labs/emergence/horizons.js').write_text('// Generated by models/emergence/horizons.py\nexport const catalog='+json.dumps(catalog,separators=(',',':'))+'\n')
