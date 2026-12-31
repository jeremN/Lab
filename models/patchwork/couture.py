"""Shared Blender mesh tools. Y up and +Z towards the viewer."""
import bpy as b, bmesh, struct, random
from math import *
from mathutils import Vector
from pathlib import Path
b.ops.wm.read_factory_settings(use_empty=True)
rng=random.Random(44)
parts={}
mats={}
def part(name):
    global key
    key=name
    parts[key]=([],[],[])
def add(v,f,c):
    verts,faces,cols=parts[key]
    n=len(verts)
    verts.extend(v)
    faces.extend(tuple(n+i for i in p) for p in f)
    cols.extend([c]*len(f))
def orb(p,r,c,n=12,m=8,ang=0,tilt=0,warp=None):
    v=[];f=[]
    for j in range(m+1):
        a=pi*(j/m-.5)
        for i in range(n):
            t=tau*i/n
            x,y,z=r[0]*cos(a)*cos(t),r[1]*sin(a),r[2]*cos(a)*sin(t)
            if warp:x,y,z=warp(x,y,z)
            x,y=x*cos(ang)-y*sin(ang),x*sin(ang)+y*cos(ang)
            y,z=y*cos(tilt)-z*sin(tilt),y*sin(tilt)+z*cos(tilt)
            v.append((x+p[0],y+p[1],z+p[2]))
            if j:
                k=j*n+i;l=j*n+(i+1)%n
                f.append((k-n,k,l,l-n))
    add(v,f,c)
def tube(path,r,c,n=7):
    v=[];f=[];axis=Vector((0,0,1))
    path=list(map(Vector,path))
    for j,p in enumerate(path):
        d=(path[min(j+1,len(path)-1)]-path[max(0,j-1)]).normalized()
        if abs(axis.dot(d))>.98:axis=Vector((1,0,0))
        side=d.cross(axis).normalized()
        axis=side.cross(d).normalized()
        for i in range(n):
            a=tau*i/n
            v.append(p+(side*cos(a)+axis*sin(a))*(r[j] if isinstance(r,list) else r))
            if j:
                k=j*n+i;l=j*n+(i+1)%n
                f.append((k-n,l-n,l,k))
    f.extend([tuple(reversed(range(n))),tuple(range(len(v)-n,len(v)))])
    add(v,f,c)
def box(p,d,c,ang=0):
    v=[]
    for i in range(8):
        x,y,z=[d[k]*((i>>k&1)-.5) for k in range(3)]
        v.append((p[0]+x*cos(ang)-y*sin(ang),p[1]+x*sin(ang)+y*cos(ang),p[2]+z))
    add(v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],c)
def ring(p,r,w,c,n=20):
    tube([(p[0]+r*cos(i*tau/n),p[1]+r*sin(i*tau/n),p[2]) for i in range(n+1)],w,c)
cream='fff1cf';toast='c58250';dark='432639';rose='e88978';fur='fcdfae';red='bd3644';gold='fcb337'
def pack(path):
    out=Path(path).open("wb")
    for j,(name,(verts,faces,colors)) in enumerate(parts.items()):
        m=b.data.meshes.new(name)
        m.from_pydata([(x,-z,y) for x,y,z in verts],[],faces)
        ob=b.data.objects.new(name,m);b.context.collection.objects.link(ob)
        ob.location=(j*2,0,0)
        palette=list(dict.fromkeys(colors))
        for col in palette:
            if col not in mats:
                mat=b.data.materials.new(col);mat.diffuse_color=(*[(x/255)**2.2 for x in bytes.fromhex(col)],1)
                mats[col]=mat
            m.materials.append(mats[col])
        for p,col in zip(m.polygons,colors):p.material_index=palette.index(col);p.use_smooth=True
        bm=bmesh.new();bm.from_mesh(m)
        bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=.00001)
        if name=="terre":
            bmesh.ops.bevel(bm,geom=bm.edges[:],offset=.013,segments=2,affect="EDGES")
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
        bm.to_mesh(m);bm.free();m.calc_loop_triangles()
        ids={};idx=[]
        for tri in m.loop_triangles:
            for i in tri.vertices:
                pair=(i,tri.material_index)
                idx.append(ids.setdefault(pair,len(ids)))
        out.write(struct.pack('<12sII',name.encode(),len(ids),len(idx)))
        for i,k in ids:
            v=m.vertices[i];x,z,y=v.co;a,c,h=v.normal
            out.write(struct.pack('<hhhbbb3s',round(x*10000),round(y*10000),round(-z*10000),round(a*127),round(h*127),round(-c*127),bytes.fromhex(palette[k])))
        out.write(struct.pack('<%dH'%len(idx),*idx))
    out.close()
