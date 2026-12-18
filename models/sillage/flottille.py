"""Rebuild one ship at a time with Blender -P flottille.py -- Cabestan|Vigie|Atlas."""
import sys,runpy
from math import cos,sin,pi
from pathlib import Path
base=Path(__file__).resolve().parent
name=sys.argv[sys.argv.index('--')+1]
span,radius={'Cabestan':(.64,.277),'Vigie':(.38,.224),'Atlas':(.54,.285)}[name]
tools=runpy.run_path(str(base/'sections.py'))
bpy,sweep,axial,Vector=(tools[k] for k in ('bpy','sweep','axial','Vector'))
deck=[(-1,.46),(-.64,1),(.64,1),(1,.46),(1,-.46),(.64,-1),(-.64,-1),(-1,-.46)]
def circle(n):
    return [(cos(2*pi*i/n),sin(2*pi*i/n)) for i in range(n)]
def beam(label,rows,c,outline=deck,slot=None,id=0,b=.003):
    rings=axial([(x,y*s,z,w,h) for x,y,z,w,h in rows],outline)
    obj=sweep(label,rings,lambda j,i:c if isinstance(c,int) else c[j],slot,b,id*s)
    if c in (8,9):
        obj.data.polygons[1].material_index=c
def rod(label,a,d,y,z,r,c,id=0):
    beam(label,[(a,y,z,r,r),(d,y,z,r,r)],c,circle(10),id=id,b=0)
def transverse(label,profile,x,z,c,id=0):
    rings=[[Vector((x+u*r,y*s,z+v*r)) for u,v in circle(16)] for y,r in profile]
    sweep(label,rings,lambda j,i:c[j],bevel=.001,plate=s*id)
def engine():
    r=radius
    beam('Groupe de poussée',[(x,span,0,r*f,r*f) for x,f in
         [(-1.36,.71),(-1.29,.87),(-1.24,1),(-1.15,1.04),(-.86,1.03),(-.72,.89),(-.57,.57)]],
         [0,7,4,3,7,0],circle(16),lambda j,i:(.017,6) if j==3 and i%4==1 else None)
    for k in [-1,1]:
        rod('Bypass',-1.28,-.73,span+r*.92,k*r*.41,.017,5)
        for x in [-1.22,-.91]:rod('Bride',x,x+.044,span+r*.92,k*r*.41,.026,1)

s=1
if name=='Cabestan':
    beam('Bloc treuil',[(-1.42,0,0,.26,.165),(-1.19,0,0,.48,.266),(-.67,0,0,.56,.303),
         (-.41,0,0,.517,.29),(-.22,0,0,.429,.227),(.017,0,-.058,.308,.134)],
         [1,3,4,7,0],slot=lambda j,i:(.04,6) if j==1 and i==1 else None)
    tools['bridge'](-.54,.278,.218)
    for s in [-1,1]:
        engine()
        beam('Épaule',[(-1.17,.39,0,.191,.195),(-.81,.49,0,.267,.249),
            (-.52,.535,0,.24,.235),(-.19,.601,-.01,.161,.158),(.29,.635,-.01,.108,.073)],
            [1,2,4,1],slot=lambda j,i:(.028,6) if j==1 and i==1 else None)
        beam('Longeron',[(-.52,.63,0,.138,.184),(.04,.64,0,.121,.155),
             (1.03,.64,0,.11,.129),(1.24,.64,0,.14,.164)],[7,0,4])
        for z in [-.106,.106]:
            rod('Glissière',-.25,1.22,.746,z,.035,7)
            rod('Vérin',-.21,.449,.76,z,.055,4)
        for j in range(5):
            x=-.22+.251*j
            beam('Selle ajourée',[(x,.634,0,.159,.17),(x+.043,.634,0,.171,.196),
                 (x+.167,.634,0,.162,.183)],[1,2 if j%2 else 4],
                 slot=lambda j,i:(.022,0) if j%2==0 and i in (1,3) else None)
        transverse('Tambour',[(.18,.164),(.315,.161),(.35,.188),(.446,.19)],-.083,.081,[1,5,0])
        for j in range(5):transverse('Câble',[(.192+.03*j,.171),(.211+.03*j,.171)],-.083,.081,[7])
        for j in range(4):
            x=-.09+j*.251
            rod('Distributeur',x-.026,x+.026,.623,.191,.027,0)
            rod('Témoin de pression',x+.026,x+.035,.623,.191,.019,8)
        rod('Axe de pince',1.064,1.255,.64,0,.158,0)
        beam('Mors forgé',[(1.109,.64,0,.143,.157),(1.275,.642,0,.164,.215),
            (1.44,.584,0,.137,.187),(1.655,.421,0,.089,.129),(1.7,.369,0,.057,.091)],
            [1,4,3,7],slot=lambda j,i:(.033,6) if j==2 and i==1 else None,id=1)
        for j,z in enumerate([-.092,0,.092]):
            beam('Patin',[(1.46,.46,z,.054,.041),(1.62,.327,z,.067,.039),
                 (1.704,.285,z,.044,.032)],[0,1],id=j+2)
        for j,z in enumerate([-.185,.185]):
            beam('Pivot',[(1.16,.64,z,.06,.025),(1.25,.64,z,.101,.052),
                 (1.342,.635,z,.064,.029)],[7,5],id=5+j)
elif name=='Vigie':
    beam('Fuselage',[(-1.37,0,0,.116,.176),(-1.04,0,0,.25,.246),
         (-.51,0,0,.398,.303),(.084,0,0,.361,.256),(.58,0,-.006,.296,.22),
         (1.23,0,-.03,.185,.157),(1.72,0,-.047,.048,.047)],[1,0,3,7,1,0],tools['profile'],
         lambda j,i:(.024,6) if j in (2,4) and i in (2,16) else None)
    tools['bridge'](-.136,.235,.169)
    for s in [-1,1]:
        engine()
        beam('Dérive',[(-1.47,.578,-.036,.016,.045),(-1.023,.565,.025,.059,.139),
            (-.696,.547,.067,.112,.166),(-.318,.456,.034,.147,.147),(.079,.311,0,.095,.082)],
            [1,4,2,7],slot=lambda j,i:(.019,6) if j==2 and i==3 else None)
        beam('Écaille longitudinale',[(-.71,.258,-.074,.136,.14),(-.38,.329,-.039,.177,.196),
             (.127,.329,-.064,.133,.16),(.32,.288,-.063,.132,.179),
             (.865,.218,-.044,.091,.131),(1.182,.154,-.035,.053,.077)],
             [7,3,4,2,1],slot=lambda j,i:(.019,6) if j in (1,3) and i==3 else None)
        beam('Bec',[(.077,.144,.146,.094,.069),(.358,.153,.127,.144,.155),
             (.554,.151,.124,.139,.129),(.643,.145,.12,.134,.122),
             (1.291,.097,.058,.086,.102),(1.637,.044,.021,.047,.044)],
             [1,2,4,2,7],slot=lambda j,i:(.017,0) if j==3 and i==1 else None)
        beam('Déflecteur latéral',[(-.92,.574,.042,.034,.059),(-.58,.609,.043,.062,.105),
            (-.423,.582,.042,.051,.094),(-.031,.422,.034,.032,.06)], [7,4,0],
            slot=lambda j,i:(.014,6) if j==0 and i==3 else None)
        beam('Lame de proue',[(.525,.246,.024,.044,.061),(.707,.279,.013,.047,.084),
             (1.094,.203,.002,.033,.059),(1.527,.098,-.021,.009,.023)], [1,3,7])
        rod('Feu de navigation',.845,.961,.261,.069,.012,8 if s==1 else 9)
        rod('Guide de nez',.46,1.51,.026,.153,.012,5)
        beam('Socle optique',[(-.646,.353,.152,.073,.054),(-.432,.387,.179,.137,.065),
             (-.211,.361,.105,.074,.061)],[1,0])
        beam('Tourelle de veille',[(-.572,.39,.244,.068,.043),(-.475,.39,.269,.116,.087),
             (-.337,.39,.275,.109,.079),(-.277,.39,.264,.094,.063)],[7,3,0],id=1)
        for j,(y,z) in enumerate([(.353,.285),(.434,.285)]):
            rod('Objectif',-.372,-.246,y,z,.037,0,2+j)
            rod('Lentille',-.248,-.237,y,z,.029,9,4+j)
        rod('Télémètre',-.512,-.232,.39,.34,.014,5,6)
else:
    beam('Quille technique',[(-1.35,0,0,.247,.199),(-1.12,0,0,.41,.279),
        (-.74,0,0,.368,.221),(-.44,0,0,.164,.183),(.78,0,0,.174,.188),
        (1.049,0,0,.468,.282),(1.322,0,.032,.42,.252),(1.649,0,.019,.167,.118)],
        [1,3,4,0,7,2,1],slot=lambda j,i:(.03,6) if j==6 and i==1 else None)
    tools['bridge'](1.194,.249,.208)
    for s in [-1,1]:
        engine()
        for z in [-.15,.15]:
            rod('Conduite primaire',-.91,1.16,.135,z,.053,5)
            for x in [-.609,-.148,.315,.801]:rod('Collier',x,x+.055,.135,z,.073,7)
        for j,x in enumerate([-.35,.461]):
            beam('Cuve cryogénique',[(x+dx,.549,0,r,r) for dx,r in
                [(-.429,.097),(-.393,.198),(-.308,.29),(-.19,.341),(.18,.341),
                 (.297,.289),(.383,.193),(.421,.098)]],[1,7,2,3 if j else 2,2,7,1],circle(24),b=.002)
            for k in [-1,1]:
                a=x+k*.162
                beam('Reprise de charge',[(a-.042,.206,0,.108,.103),(a+.042,.206,0,.108,.103)],7)
                for z in [-.225,.225]:
                    beam('Jambe de force',[(a-.079,.138,z*.63,.033,.041),
                        (a+.029,.28,z,.049,.043),(a+.051,.35,z*1.14,.043,.031)], [1,0])
                beam('Sangle',[(a+dx,.549,0,r,r) for dx,r in
                    [(-.046,.34),(-.034,.362),(.034,.362),(.046,.34)]],[1,4,1],circle(24))
            for z in [-.179,.179]:
                rod('Drain',x-.321,x+.317,.849,z,.019,1)
                rod('Indicateur',x-.096,x+.096,.855,z,.021,9)
            transverse('Vanne',[(.852,.101),(.896,.103),(.917,.087),(.934,.081)],x,0,[1,0,5])
            # Upper manifolds run back into the service spine.
            transverse('Collecteur de purge',[(.106,.033),(.174,.041),(.245,.035),(.42,.03)],x,.242,[0,5,7])
            rod('Soupape',x-.058,x+.058,.398,.303,.041,1)
            rod('Bague de soupape',x-.021,x+.021,.398,.303,.048,4)
        beam('Berceau',[(-.083,.413,0,.26,.107),(.054,.493,0,.296,.181),(.166,.464,0,.255,.116)],[1,7])
        transverse('Récepteur',[(.656,.104),(.856,.124),(.895,.134)],.054,0,[0,4])
        for j,(lo,hi,r,c) in enumerate([(.69,.904,.102,1),(.82,.923,.087,7),(.857,.94,.068,5),
                  (.915,.961,.084,0),(.956,.99,.103,4),(.988,1.003,.074,9)]):
            transverse('Coupleur',[(lo,r),(hi,r)],.054,0,[c],j+1)
# Dock radiator hinges lie at X=-.65, Y=±.083, Z=-.405.
s=1
beam('Caisson de dissipation',[(-1.052,0,-.196,.07,.057),(-.983,0,-.269,.125,.095),
    (-.837,0,-.28,.157,.098),(-.402,0,-.239,.156,.123),(-.216,0,-.155,.076,.056)],
    [1,4,0,1],slot=lambda j,i:(.023,6) if j==2 and i==5 else None)
for s in [-1,1]:
    for x in [-.929,-.43]:
        beam('Chape ventrale',[(x-.051,.083,-.341,.055,.061),(x,.083,-.362,.057,.071),
             (x+.051,.083,-.341,.055,.061)],[7,1])
        rod('Axe de radiateur',x-.089,x+.089,.083,-.405,.026,5)
bpy.context.preferences.filepaths.save_version=0
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        area.spaces.active.region_3d.view_distance=4.2
        area.spaces.active.shading.color_type='MATERIAL'
bpy.ops.wm.save_as_mainfile(filepath=str(base/(name+'.blend')),compress=True)
runpy.run_path(str(base/'export.py'))
