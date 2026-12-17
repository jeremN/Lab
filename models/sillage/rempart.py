"""Rebuild Rempart with blender -b -t 2 -P models/sillage/rempart.py."""
import bpy, bmesh, runpy
from pathlib import Path

from mathutils import Vector

base = Path(__file__).resolve().parent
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

spine=[(-1.51,0,0,.172,.143),(-1.4,0,.01,.28,.215),(-1.18,0,.012,.34,.264),
       (-.89,0,0,.355,.282),(-.72,0,.012,.358,.268),(-.27,0,0,.31,.234),
       (.03,0,0,.325,.206),(.38,0,0,.298,.198),(.65,0,-.013,.253,.186),
       (.89,0,-.023,.245,.178),(1.04,0,-.022,.23,.17),(1.25,0,-.026,.196,.137),
       (1.32,0,-.03,.185,.126),(1.53,0,-.032,.117,.086)]
sweep('Quille pressurisée',axial(spine),
      lambda j,i: 6 if i==0 else (0 if j<9 else 2 if j in (9,10,12) else 7),
      lambda j,i: (.028,1) if i in (5,13,9) and j not in (0,11) else None)
for side,tag in [(1,'Bâbord'),(-1,'Tribord')]:
    # The shoulders curve inwards below the engine axis. Variable chord at the roots.
    ribs=[(.19,-.75,.65,.19),(.324,-.80,.603,.175),(.392,-.84,.555,.108),
          (.46,-.878,.498,.097),(.57,-.928,.462,.147),(.69,-.93,.394,.153)]
    section=[(-1,.5),(-.81,1),(-.24,1),(.17,.61),(.89,.46),(1,0),(.76,-.8),(-.61,-1),(-1,-.47)]
    sweep(tag+' • Pylône',[[Vector((x+a*w,side*y,b*h-.05)) for a,b in section] for y,x,w,h in ribs],
          lambda j,i: 0 if i==3 else 3 if j==2 else 1,bevel=.012)
    pod=[(-1.465,.69,0,.158,.175),(-1.355,.69,.018,.193,.227),(-1.293,.69,.033,.212,.253),
         (-1.18,.69,.049,.204,.259),(-.945,.684,.044,.201,.261),(-.896,.681,.046,.2,.26),
         (-.747,.674,.036,.191,.247),(-.624,.654,.018,.17,.205),(-.534,.64,-.004,.16,.173),
         (-.32,.596,-.032,.113,.135),(-.12,.546,-.044,.061,.071)]
    sweep(tag+' • Nacelle',axial([(x,side*y,z,w,h) for x,y,z,w,h in pod]),
          lambda j,i: 6 if i==0 else 0 if j in (1,4,7) else 3 if j==5 else 7 if i in (4,6,12,14) else 2,
          lambda j,i: (.026,6 if j!=6 else 5) if i in (5,13,2,16,9) and j in (2,3,5,6,8) else None)
    # Detachable solid shells wrap the flanks, leaving an exposed longitudinal channel.
    cross=[(.07,.82),(.18,1),(.59,.99),(.856,.775),(1,.44),(1,-.34),(.83,-.69),
           (.47,-.92),(.11,-.84),(.105,-.62),(.53,-.57),(.72,-.36),(.75,.32),(.53,.64),(.07,.62)]
    edges=[(-1.36,.34,.235),(-1.06,.464,.297),(-.68,.46,.318),(-.21,.406,.272),
           (.145,.447,.261),(.59,.372,.226),(1.016,.283,.177)]
    for j,((a,w,h),(b,v,k)) in enumerate(zip(edges,edges[1:])):
        sections=[]
        for f,r in [(.025,.92),(.137,1),(.79,1),(.961,.93)]:
            x=a+(b-a)*f
            sections.append([Vector((x-.186*(u-.5)+.054*t,
                    side*(w+(v-w)*f)*u*r,(h+(k-h)*f)*t*r)) for u,t in cross])
        sweep(tag+' • Bouclier '+str(j+1),sections,
              lambda row,i: 0 if i>=9 else 1 if row==0 else (3 if j==2 else 2 if j not in (0,4) else 7),
              lambda row,i: (.024,6 if i==4 else 1) if row==1 and (i==4 or i==1 and j in (1,3) or i==6 and j==2) else None,
              bevel=.004,plate=side*(j+1))
    # The upper and lower spars follow the load path from the engine rings
    # to the spine. A gap between them exposes the hydraulic tie rods.
    def fairing(label,stations,colors,cut=None):
        outline=[(-1,.35),(-.59,1),(.48,1),(.92,.56),(1,-.28),(.55,-.91),(-.68,-1),(-1,-.55)]
        sweep(tag+' • '+label,axial([(x,side*y,z,w,h) for x,y,z,w,h in stations],outline),
              lambda j,i: 0 if i in (5,6) else colors[j] if i!=2 else 7,
              cut,bevel=.004)
    fairing('Échine de poussée',[
        (-1.384,.537,.155,.069,.086),(-1.22,.478,.181,.118,.123),
        (-.96,.464,.207,.108,.107),(-.87,.461,.211,.101,.103),
        (-.49,.409,.158,.085,.092),(-.128,.33,.109,.066,.059),
        (.294,.27,.078,.052,.045)], [1,2,4,7,2,1],
        lambda j,i:(.019,6) if j==3 and i==1 else None)
    fairing('Sabot ventral',[
        (-1.38,.615,-.14,.064,.03),(-1.17,.54,-.174,.116,.087),
        (-.74,.499,-.18,.128,.09),(-.43,.433,-.163,.098,.074),
        (.178,.286,-.092,.078,.052)], [7,1,3,7])
    fairing('Déflecteur extérieur',[
        (-1.42,.84,.042,.032,.054),(-1.19,.87,.084,.057,.091),
        (-.841,.861,.069,.061,.092),(-.74,.851,.053,.054,.084),
        (-.317,.72,.01,.067,.067),(.012,.521,-.044,.043,.039)],
        [1,7,4,2,1],lambda j,i:(.012,0) if j==1 and i==3 else None)
    # Dorsal rails converge on the fork rather than ending at the last plate.
    fairing('Affût longitudinal',[
        (-.31,.368,-.017,.06,.073),(-.098,.431,.027,.093,.132),
        (.142,.447,.036,.092,.139),(.226,.436,.034,.096,.134),
        (.554,.388,.038,.076,.109),(.773,.356,.025,.068,.093),
        (1.052,.32,.003,.045,.054)], [1,2,0,3,7,1],
        lambda j,i:(.022,6) if j in (1,3) and i==3 else None)
    fairing('Carène de proue',[
        (.592,.304,.094,.084,.046),(.885,.255,.077,.098,.087),
        (1.23,.211,.056,.075,.09),(1.54,.145,.013,.047,.045),
        (1.708,.12,-.009,.029,.028)], [1,2,7,0])
    # Sculpt the housing around the moving cassette, leaving the hinge free.
    fairing('Bec du radiateur',[
        (-.716,.674,.273,.151,.078),(-.63,.66,.247,.155,.077),
        (-.411,.61,.112,.112,.041),(-.234,.56,.026,.069,.023)], [1,2,7])
    # Offset fork tips converge towards a recessed optical bench.
    sweep(tag+' • Fourche',axial([(x,y*side,z,w,h) for x,y,z,w,h in [
        (.86,.205,.026,.089,.125),(1.12,.199,.015,.083,.115),(1.21,.185,.01,.082,.107),
        (1.49,.136,-.012,.067,.079),(1.68,.105,-.024,.049,.055),(1.73,.1,-.025,.045,.045)]]),
        lambda j,i: 0 if j in (1,4) else 3 if j==2 else 2,
        lambda j,i: (.015,0) if j==2 and i in (5,13) else None,bevel=.003)
sweep('Observatoire',axial([(-1.215,0,.227,.1,.092),(-.982,0,.258,.146,.119),
      (-.74,0,.273,.13,.109),(-.65,0,.263,.102,.09),(-.29,0,.24,.079,.08),(.106,0,.206,.05,.058)]),
      lambda j,i: 0 if i==0 else 7 if j==2 else 2,
      lambda j,i: (.016,8) if j==1 and i in (5,13) else None)
bpy.context.view_layer.update()
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        area.spaces.active.region_3d.view_distance=4.2
        area.spaces.active.shading.color_type='MATERIAL'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(base/'Rempart.blend'),compress=True)

runpy.run_path(str(base/'export.py'))
