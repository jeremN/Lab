"""Alvéole • twin flight decks and twelve sliding blast shutters."""
from pathlib import Path
import runpy
base=Path(__file__).resolve().parent
tools=runpy.run_path(str(base/'sections.py'))
bpy,sweep,axial=(tools[k] for k in ('bpy','sweep','axial'))
deck=[(-1,.58),(-.7,1),(.72,1),(1,.54),(1,-.62),(.7,-1),(-.71,-1),(-1,-.58)]
sweep('Citadelle',axial([(-1.48,0,0,.24,.21),(-1.21,0,0,.445,.312),(-.82,0,0,.41,.319),
    (-.634,0,0,.395,.33),(.37,0,0,.36,.33),(.88,0,.01,.342,.285),(1.32,0,0,.298,.188),
    (1.69,0,-.025,.146,.119)]),lambda j,i:0 if i==0 else [1,3,4,2,7,3,1][j],
    lambda j,i:(.024,6) if j in (3,5) and i in (2,16) else None)
tools['bridge'](-.34,.309,.225)
for s in [-1,1]:
    def beam(name,rows,colors,pockets=None,plate=0,bevel=.004):
        sweep(name,axial([(x,y*s,z,w,h) for x,y,z,w,h in rows],deck),
              lambda j,i:colors[j],pockets,bevel=bevel,plate=plate)
    beam('Dorsale', [(-1.38,.43,0,.234,.155),(-1.16,.517,0,.34,.267),
        (-.68,.492,0,.284,.242),(.95,.487,0,.214,.193),(1.36,.349,0,.137,.085)],[1,7,0,1])
    beam('Fuseau moteur',[(-1.41,.76,0,.226,.237),(-1.32,.76,0,.306,.312),
        (-1.24,.76,0,.321,.329),(-.99,.76,0,.318,.315),(-.88,.76,0,.287,.288),
        (-.72,.728,0,.263,.235)],[1,4,3,7,1],lambda j,i:(.02,6) if j==2 and i%2 else None)
    beam('Étrave',[(1.035,.74,0,.29,.26),(1.2,.737,0,.311,.254),
        (1.28,.713,0,.284,.231),(1.535,.53,-.01,.192,.147),(1.59,.48,-.012,.161,.128)],
        [3,4,2,1],lambda j,i:(.025,6) if j==2 and i in (1,3,7) else None)
    for sign in (-1,1):
        beam('Pont de lancement',[(-.92,.76,sign*.204,.278,.068),(-.68,.765,sign*.218,.304,.085),
             (.98,.765,sign*.215,.304,.084),(1.19,.74,sign*.19,.28,.072)],[1,0,7])
        beam('Ligne de guidage',[(-.83,1.056,.191*sign,.011,.011),(1.115,1.056,.191*sign,.011,.011)],[9],bevel=0)
        beam('Collecteur',[(-.98,.42,.213*sign,.03,.038),(-.49,.407,.275*sign,.04,.039),
             (.78,.385,.24*sign,.04,.041),(1.25,.285,.113*sign,.028,.021)],[1,5,1])
    for j in range(6):
        x=-.695+j*.322
        def strip(label,y,z,w,h,l,c,plate=0):
            beam(label,[(x-l,y,z,w,h),(x+l,y,z,w,h)],[c],plate=plate,bevel=.002)
        strip('Sas',.735,0,.044,.182,.159,6)
        strip('Feu de piste',.789,-.087,.012,.008,.123,8)
        beam('Contrefort',[(x-.174,.83,0,.196,.206),(x-.142,.83,0,.196,.206)],[7])
        strip('Obturateur',.947,0,.021,.132,.14,3,s*(j+1))
        for sign in [-1,1]:
            z=sign*.305
            beam('Bouclier thermique',[(x-.153,.76,z,.218,.019),(x-.115,.76,z,.27,.046),
                (x+.115,.76,z,.27,.046),(x+.153,.76,z,.234,.023)],[1,4 if j in (0,4) else 2,7],
                lambda k,i:(.014,6) if k==1 and i==(1 if sign==1 else 5) and j%2 else None)
        strip('Numéro de travée',1.045,.244,.011,.022,.035,8 if j%2 else 9)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(base/'Alveole.blend'),compress=True)
runpy.run_path(str(base/'export.py'))
