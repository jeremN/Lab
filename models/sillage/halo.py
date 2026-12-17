"""Halo, rotating habitat on a reinforced axial carrier."""
import runpy
from pathlib import Path
from math import cos,sin,pi
base=Path(__file__).resolve().parent
tools=runpy.run_path(str(base/'sections.py'))
bpy,Vector,sweep,axial=(tools[k] for k in ('bpy','Vector','sweep','axial'))
octagon=[(-1,.46),(-.6,1),(.6,1),(1,.46),(1,-.46),(.6,-1),(-.6,-1),(-1,-.46)]
def circular(x,w,r,h,a,b,n):
    return [[Vector((x+u*w,(r+v*h)*cos(t),(r+v*h)*sin(t))) for u,v in octagon]
            for t in [a+(b-a)*k/n for k in range(n+1)]]
sweep('Épine dorsale',axial([(-1.52,0,0,.26,.23),(-1.22,0,0,.377,.32),
    (-.63,0,0,.32,.27),(-.41,0,0,.225,.21),(.39,0,0,.21,.21),
    (.63,0,0,.35,.31),(.98,0,0,.32,.26),(1.48,0,0,.205,.152),(1.66,0,0,.16,.12)]),
    lambda j,i:[0,3,4,0,7,3,2,0][j],lambda j,i:(.04,6) if j in (1,6) and i in (5,13) else None)
for side in [-1,1]:
    sweep('Poutre de poussée',axial([(-1.38,.29*side,0,.12,.19),(-1.12,.52*side,0,.24,.237),
          (-.86,.57*side,0,.29,.21),(-.51,.3*side,0,.11,.08)],octagon),lambda j,i:3 if j==1 else 1)
    for z in [-.158,.158]:
        sweep('Chambre de poussée',axial([(x,side*.63,z,r,r) for x,r in
            [(-1.68,.145),(-1.62,.149),(-1.44,.102),(-1.37,.155),(-1.05,.166),(-.81,.16),(-.65,.083)]],octagon),
            lambda j,i:[7,0,5,3,4,1][j],lambda j,i:(.016,6) if j==3 and i%2 else None)
    sweep('Bastingage',axial([(.48,.27*side,0,.104,.15),(.76,.352*side,0,.153,.185),
        (1.04,.34*side,0,.14,.167),(1.62,.233*side,0,.092,.074)],octagon),
        lambda j,i:[1,4,3][j],lambda j,i:(.028,6) if j==2 and i%2 else None)
    for j in range(6):
        a=j*pi/3
        sweep('Rail magnétique',circular(.156*side,.047,.755,.046,a,a+pi/3,8),lambda j,i:5 if i==1 else 0,bevel=.002)
        sweep('Rayon',[[Vector((side*(.35-.21*t)+u*.053,r*cos(a)-v*.041*sin(a),r*sin(a)+v*.041*cos(a)))
             for u,v in octagon] for t,r in [(0,.18),(.35,.34),(1,.75)]],lambda j,i:1 if j else 7,bevel=.003)
for k in range(12):
    a=k*pi/6
    sweep('Habitat %02d'%k,circular(0,.255,.96,.145,a+.012,a+pi/6-.012,7),
        lambda j,i:0 if i==5 else 4 if j==1 else 3 if k%3 else 2,
        lambda j,i:(.028,8 if j in (2,4) else 6) if i in (1,3,7) and j in (2,3,4) else None,
        bevel=.003,plate=k-6 if k<6 else k-5)
tools['bridge'](.96,.224,.19)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(base/'Halo.blend'),compress=True)
runpy.run_path(str(base/'export.py'))
