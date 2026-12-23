"""blender -b -t 4 -P models/sillage/nefs.py -- Bastide (Mante, Cathedrale)"""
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
    index=['Bastide','Mante','Cathedrale'].index(name)
    span=[.61,.48,.73][index]
    height=[.325,.17,.42][index]
    outline=[(-1,.52),(-.58,1),(.48,1),(1,.38),(1,-.44),(.56,-1),(-.61,-1),(-1,-.47)]
    tube=[(cos(i*tau/10),sin(i*tau/10)) for i in range(10)]
    def hull(label,rows,color,part=0,section=outline,bevel=.003,well=None):
        sweep(label,axial(rows,section),lambda j,i:color[j] if isinstance(color,list) else color,well,bevel,part)
    def pipe(rows,r,mat):
        hull('Conduite isolée',[(x,y,z,r,r) for x,y,z in rows],mat,section=tube,bevel=0)
    # Unobstructed central hangar. Frames and longitudinal landing lights flank the lane.
    for sign in [-1,1]:
        for z in [-.154,.154]:
            if z>0 and index==1:continue
            hull('Longeron du sas',[(-1.22,sign*.204,z,.042,.032),(.98,sign*.204,z,.045,.032),(1.39,sign*.19,z,.023,.02)],1)
            for j in range(9):
                x=-1.08+j*.27
                pipe([(x,sign*.166,z),(x+.11,sign*.166,z)],.011,9 if j%3 else 8)
        hull('Nacelle de compression',[(-1.25,sign*span,0,.24,height*.72),(-1.04,sign*span,0,.29,height),(-.7,sign*.44,0,.19,height*.85),(.91,sign*.325,0,.105,height*.45),(1.52,sign*.29,0,.07,.07)],[0,1,6,7])
        for side in [-1,1]:
            pipe([(-1.24,sign*span,side*height*.7),(-.87,sign*.44,side*height*.86),(.64,sign*.34,side*height*.66),(1.28,sign*.27,side*.09)],.028,5)
        for j in range(7):
            x=-1.13+j*.36
            hull('Couple de pression',[(t,sign*.27,0,.08,height*.96) for t in (x,x+.044)],7 if j%2 else 1)
            pipe([(x,sign*.18,-.114),(x+.18,sign*.18,.114),(x+.36,sign*.18,-.114)],.018,5)
        # Different structural stations and armor profiles, not scaled copies.
        edges=[-1.21,-.97,-.66,-.24,.16,.59,1.63]
        centers=[[.61,.57,.53,.52,.5,.5,.38],[.48,.67,.91,.72,.49,.38,.27],[.73,.65,.62,.56,.52,.47,.38]][index]
        widths=[[.24,.36,.38,.39,.33,.31,.16],[.21,.31,.35,.29,.27,.15,.056],[.24,.33,.37,.31,.29,.26,.12]][index]
        for j in range(6):
            rows=[]
            for t,k in [(0,.86),(.17,1),(.8,1),(1,.85)]:
                x=edges[j]+.007+t*(edges[j+1]-edges[j]-.014)
                y=centers[j]*(1-t)+centers[j+1]*t
                w=widths[j]*(1-t)+widths[j+1]*t
                z=(.048 if index==0 else .024 if index==1 else .126)+.044*sin(3*x)
                rows.append((x,sign*y,z,k*w,k*height*(1-.48*max(x,0))))
            part=sign*(j+1)
            hull('Pavois %d'%part,rows,[1,[3,2,3,7,3,2][j],0],part,well=lambda k,i:(.021,6) if k==1 and i in (1,3,7) else None)
            for k in range(3):
                ledge=[(x,cy+sign*(k-1)*w*.19,z+h+.004,.014,.008) for x,cy,z,w,h in rows[1:3]]
                hull('Nervure',ledge,4 if k==0 else 0,part,bevel=0)
            hull('Feu de position',[(x,cy+sign*w,z,.012,.013) for x,cy,z,w,h in rows[1:3]],8 if j%2 else 9,part,bevel=0)
        if index==1:
            for h in [-.08,.08]:
                hull('Lame en flèche',[(-1.39,sign*1.22,h,.04,.025),(-.87,sign*.93,h,.21,.062),(-.42,sign*.64,h,.24,.082),(.32,sign*.34,h,.066,.03)],[4,2,1])
        if index==2:
            for n in range(4):
                x=-.93+n*.38
                hull('Contrefort',[(x,sign*.58,.32,.115,.18),(x+.1,sign*.52,.49,.12,.25),(x+.24,sign*.45,.45,.08,.14)],[3,4 if n==0 else 7])
                pipe([(x+.08,sign*.52,.735),(x+.105,sign*.52,.735)],.018,9)
        for j in range(10):
            a=j*tau/10
            rings=[[(x,sign*span+(r+v*.013)*cos(a+u*.242),(r+v*.013)*sin(a+u*.242)) for u,v in outline] for x,r in [(-1.35,.206),(-1.22,.246),(-1.03,.256)]]
            sweep('Segments du cardan',rings,lambda k,i:4 if j%4==0 else 1,bevel=.001)
    hull('Piste de transfert',[(-1.24,0,-.196,.41,.035),(-.88,0,-.219,.49,.067),(.9,0,-.213,.35,.05),(1.4,0,-.182,.23,.022)],[7,0,1])
    if index!=1:
        for x in [-.99,-.48,.03,.54,1.05]:
            hull('Voûte',[ (x,0,.205,.44,.037),(x+.064,0,.205,.44,.037)],5)
    if index==0:
        hull('Blockhaus',[(-.92,0,.32,.26,.12),(-.59,0,.42,.42,.2),(-.17,0,.41,.36,.19),(.17,0,.32,.24,.08)],[7,3,0],well=lambda k,i:(.019,8) if k==1 else None)
    elif index==2:
        hull('Pont de commandement',[(-1.24,0,.22,.21,.047),(-.71,0,.54,.31,.19),(-.33,0,.64,.27,.22),(.17,0,.46,.23,.21),(1.39,0,.24,.12,.062)],[0,3,2,1],well=lambda k,i:(.026,8) if i in (1,3,7) else None)
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(base/(name+'.blend')),compress=True)
    runpy.run_path(str(base/'export.py'))
