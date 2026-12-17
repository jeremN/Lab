"""Shared Blender section, pocket and bevel construction."""
import bpy, bmesh

from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
mats=[]
for name, rgb in [('Basalte','232a33'),('Titane','787c80'),('Céramique','c9c6bd'),
                  ('Chantier','82958b'),('Marquage','ad4e29'),('Laiton','bc8555'),
                  ('Joint','111820'),('Acier','a0a5a9'),('Hublot','fdb865'),('Balise','aeebff')]:
    mat=bpy.data.materials.new(name)
    mat.diffuse_color=(*(pow(v/255,2.2) for v in bytes.fromhex(rgb)),1)
    mat.metallic=.65 if len(mats) in (1,5,7) else .25
    mat.roughness=.38
    mats.append(mat)

# Sweep a closed section, then inset selected quads along their own normal.
# Four rings form the bevel, retaining wall, shadow gap and bottom of each well.
def sweep(name, rings, finish, pockets=None, bevel=.006, plate=0):
    width=len(rings[0])
    verts=[Vector(p) for ring in rings for p in ring]
    faces=[list(range(width)),list(range(len(verts)-1,len(verts)-width-1,-1))]
    colors=[1,1]
    def join(a,b,c):
        for i in range(4):
            faces.append([a[i-1],a[i],b[i],b[i-1]])
            colors.append(c)
    for j in range(len(rings)-1):
        for i in range(width):
            p=j*width+i
            n=j*width+(i+1)%width
            f=[p,p+width,n+width,n]
            color=finish(j,i)
            inset=pockets and pockets(j,i)
            if inset:
                depth,material=inset
                a,b,c,d=[verts[v] for v in f]
                normal=(b-a).cross(d-a).normalized()
                center=sum(rings[j],Vector())/width
                if normal.dot(a-center)<0: normal.negate()
                for u,v,h,tint in [(.05,.13,0,color),(.075,.21,-.006,7),
                                    (.075,.21,-depth,0),(.11,.29,-depth,6)]:
                    ids=[]
                    for x,y in [(u,v),(1-u,v),(1-u,1-v),(u,1-v)]:
                        ids.append(len(verts))
                        verts.append(a.lerp(b,x).lerp(d.lerp(c,x),y)+normal*h)
                    join(f,ids,tint)
                    f=ids
                # Corrugate the floor of a machined opening, keeping the
                # perimeter welded to the side wall (no floating slats).
                if material in (1,6) and (b-a).length>.16:
                    last=f
                    for u,v,h,tint in [(.09,.08,.002,material),(.12,.12,.006,1)]:
                        ids=[]
                        p0,p1,p2,p3=[verts[k] for k in f]
                        for x,y in [(u,v),(1-u,v),(1-u,1-v),(u,1-v)]:
                            ids.append(len(verts))
                            verts.append(p0.lerp(p1,x).lerp(p3.lerp(p2,x),y)+normal*h)
                        join(last,ids,tint)
                        last=ids
                    # Keep end vertices at the rim, inset each rib between them.
                    row=[last[0],last[3]]
                    count=13 if plate else 9
                    for k in range(1,count+1):
                        pair=[]
                        if k==count:
                            pair=[last[1],last[2]]
                        else:
                            for m,n in ((0,1),(3,2)):
                                pair.append(len(verts))
                                verts.append(verts[last[m]].lerp(verts[last[n]],k/count)+normal*(.004 if k%2 else -.003))
                        faces.append([row[0],pair[0],pair[1],row[1]])
                        colors.append(1 if k%2 else 6)
                        row=pair
                    # Split the long edges of the bevel to match the corrugation.
                    start=len(verts)-(count-1)*2
                    for m,idx in enumerate((1,3)):
                        edge=faces[-count-4+idx]
                        cut=list(range(start+m,len(verts),2))
                        edge[3:3]=cut[::-1] if m==0 else cut
                    continue
                color=material
            faces.append(f)
            colors.append(color)
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    for m in mats:mesh.materials.append(m)
    for face,c in zip(mesh.polygons,colors):face.material_index=c
    bm=bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    assert all(e.is_manifold for e in bm.edges)
    bm.to_mesh(mesh)
    bm.free()
    obj=bpy.data.objects.new(name,mesh)
    obj['armor']=plate
    bpy.context.collection.objects.link(obj)
    if bevel:
        mod=obj.modifiers.new('Congés','BEVEL')
        mod.width=bevel
        mod.segments=1
        mod.angle_limit=.46
        mod.use_clamp_overlap=True
    return obj

# Asymmetric deck and belly, with a lowered central dorsal channel.
profile=[(-.24,.81),(.24,.81),(.32,1),(.67,1),(.92,.66),(1,.39),(1,-.28),
         (.86,-.59),(.56,-.92),(.21,-1),(-.21,-1),(-.56,-.92),(-.86,-.59),
         (-1,-.28),(-1,.39),(-.92,.66),(-.67,1),(-.32,1)]
def axial(stations,section=profile):
    return [[Vector((x,y+u*w,z+v*h)) for u,v in section] for x,y,z,w,h in stations]
