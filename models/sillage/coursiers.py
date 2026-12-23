"""blender -b -t 4 -P models/sillage/coursiers.py -- Dard (or Orque)."""
import runpy,sys
from pathlib import Path
from math import sin,cos,tau
base=Path(__file__).resolve().parent
if sys.argv[-1] in ('Bastide','Cathedrale','Orque'):
    runpy.run_path(str(base/'arsenal.py'))
else:
    tools=runpy.run_path(str(base/'sections.py'))
    bpy,sweep,axial=(tools[k] for k in ('bpy','sweep','axial'))
    name=sys.argv[-1]
    assert name in ('Dard','Orque')
    wide=name=='Orque'
    span=.57 if wide else .39
    deck=[(-1,.35),(-.58,1),(.46,1),(1,.42),(1,-.38),(.65,-1),(-.61,-1),(-1,-.41)]
    def body(label,rows,colors,part=0,outline=deck,b=.004,inset=None):
        sweep(label,axial(rows,outline),lambda j,i:colors[j] if type(colors)==list else colors,inset,b,part)
    def pipe(x,end,y,z,r,col):
        body('Collecteur',[(x,y,z,r,r),(end,y,z,r,r)],col,outline=[(cos(i*tau/10),sin(i*tau/10)) for i in range(10)],b=0)
    body('Poutre de quille',[(-1.39,0,0,.13,.115),(-1.03,0,0,.32,.26),(-.53,0,0,.27,.25),(-.21,0,0,.16,.17),(.16,0,0,.096,.095),(.57,0,0,.058,.068)],[1,0,1,6,5])
    if wide:
        body('Citadelle',[(-.92,0,.14,.12,.08),(-.71,0,.21,.32,.26),(-.28,0,.23,.29,.28),(-.09,0,.21,.26,.19),(.17,0,.15,.09,.04)],[7,2,6,3],inset=lambda j,i:(.014,8) if j==2 and i%2 else None)
        body('Patin ventral',[(-1,0,-.1,.18,.1),(-.41,0,-.26,.27,.17),(1.24,0,-.2,.19,.12),(1.56,0,-.08,.12,.05)],[0,1,3])
    for s in [-1,1]:
        def offset(x):
            if wide:return s*(.48-.12*x)
            return s*(.33-.13*x)
        body('Cadre de poussée',[(-1.27,s*.31,0,.24,.14),(-1.12,s*.34,0,.36,.19),(-.67,s*.28,0,.24,.21),(-.35,s*.25,0,.2,.11)],[0,7,0])
        R=.253 if wide else .19
        for j in range(12):
            a=j*tau/12
            rings=[]
            for x,r in [(-1.51,.85),(-1.31,1),(-1.14,1.15),(-.84,.87)]:
                rings.append([(x,span*s+R*(r+.048*v)*cos(a+.23*u),R*(r+.048*v)*sin(a+.23*u)) for u,v in deck])
            sweep('Pétale de refroidissement',rings,lambda k,i:[1,3 if j%3 else 4,0][k],bevel=.001)
        for k in [-1,1]:
            pipe(-1.18,-.21,span*s,.095*k,.024,5)
        body('Rail interne',[(x,offset(x),-.02,w,h) for x,w,h in [(-1.14,.16,.17),(-.52,.154,.12),(.45,.106,.1),(1.42,.09,.09),(1.68,.056,.06)]],[0,1,6,7])
        for i,x in enumerate([-1.21,-.87,-.445,-.032,.367,.79]):
            left=[-1.355,-1.035,-.66,-.239,.16,.57][i]
            right=[-1.05,-.675,-.254,.145,.555,1.67 if wide or s>0 else 1.34][i]
            w=([.215,.32,.31,.285,.24,.221] if wide else [.154,.209,.204,.163,.141,.129])[i]
            h=w*(.94 if wide else .8)
            rows=[]
            for t,k in [(0,.75),(.15,1),(.8,.87 if i==5 else 1),(1,.33 if i==5 else .92)]:
                u=left+(right-left)*t
                rows.append((u,offset(u),.082+.034*sin(u*3) if wide else .04,w*k,h*k))
            body('Écaille %s'%((i+1)*s),rows,[7,2 if i%3 else 3,1],(i+1)*s,inset=lambda j,k:(.017,6) if j==1 and k in [1,3,7] else None)
            for k in range(3):
                u=left+.072+k*.048
                body('Ailette',[(v,offset(v),rows[1][2]+h*.96,.058,.012) for v in [u,u+.024]],4 if not k else 0,b=.001)
            pipe(left+.075,left+.16,offset(left)+s*w,.09,.017,8 if i%2 else 9)
        body('Mâchoire de proue',[(.71,offset(.71),-.06,.13,.1),(1.49,offset(1.49),-.03,.078,.09),(1.87 if not wide else 1.62,offset(1.6),-.01,.047,.045)],[1,0])
        for i in range(9):
            x=-.77+i*.108
            body('Traverse',[(x,s*.223,-.13,.205,.03),(x+.043,s*.23,-.13,.2,.03)],1 if i%3 else 5,b=.001)
    bpy.context.preferences.filepaths.save_version=0
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':area.spaces.active.region_3d.view_distance=4.5
    bpy.ops.wm.save_as_mainfile(filepath=str(base/(name+'.blend')),compress=True)
    runpy.run_path(str(base/'export.py'))
