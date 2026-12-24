"""Rebuild one ship at a time with Blender -P flottille.py -- Dard|Cabestan|Vigie|Vigie-A|Vigie-C|Atlas|Citadelle|Foudre|Epervier|Basalte|Etau|Elingue|Soute|Nourrice|Noria|Spectre|Prisme|Fleche|Essaim|Drone."""
import sys,runpy
from math import cos,sin,pi
from pathlib import Path
base=Path(__file__).resolve().parent
name=sys.argv[sys.argv.index('--')+1]
span,radius={'Dard':(.39,.212),'Spectre':(.36,.245),'Prisme':(.31,.206),'Fleche':(.31,.188),'Essaim':(.68,.291),'Drone':(0,0),'Soute':(.265,.223),'Nourrice':(.274,.215),'Noria':(.24,.195),'Basalte':(.59,.283),'Etau':(.454,.238),'Elingue':(.613,.247),'Citadelle':(.63,.306),'Foudre':(.43,.244),'Epervier':(.376,.191),'Cabestan':(.64,.277),'Vigie':(.267,.163),'Vigie-A':(.337,.1),'Vigie-C':(0,.202),'Atlas':(.54,.285)}[name]
tools=runpy.run_path(str(base/'sections.py'))
bpy,sweep,axial,Vector=(tools[k] for k in ('bpy','sweep','axial','Vector'))
deck=[(-1,.46),(-.64,1),(.64,1),(1,.46),(1,-.46),(.64,-1),(-.64,-1),(-1,-.46)]
def circle(n):
    return [(cos(2*pi*i/n),sin(2*pi*i/n)) for i in range(n)]
def beam(label,rows,c,outline=deck,slot=None,id=0,b=.003):
    rings=axial([(x,y*s,z,w,h) for x,y,z,w,h in rows],outline)
    obj=sweep(label,rings,lambda j,i:c if isinstance(c,int) else c[j],slot,b,id*s)
    if label=='Porte' and name=='Noria':
        for face in obj.data.polygons[:2]:face.material_index=c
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
    if name in ('Vigie','Atlas','Epervier'):
        # Sectional heat shield, open exhaust throat and individual cooling ribs.
        count={'Vigie':12,'Atlas':16,'Epervier':10}[name]
        for j in range(count):
            angle=2*pi*j/count
            rings=[]
            for x,scale,opening in [(-1.415,.81,.89),(-1.36,.77,.94),(-1.285,.91,.93),(-1.24,1.015,.82)]:
                rings.append([Vector((x,s*(span+r*(scale+.046*v)*cos(angle+u*opening*pi/count)),
                                      r*(scale+.046*v)*sin(angle+u*opening*pi/count))) for u,v in deck])
            sweep('Pétale réfractaire',rings,lambda k,i:[7,3 if j%3 else 4,0][k],bevel=.001)
            if j%2==0:
                a=angle+pi/count
                y,z=span+1.05*r*cos(a),1.05*r*sin(a)
                rod('Retour de fluide',-1.205,-.855,y,z,.009,5)
                for x in (-1.185,-.905):
                    rod('Manchon',x,x+.032,y,z,.016,7)
        for j in range(4):
            arc('Collier segmenté',-1.22,span*s,r*1.03,.024,.016,j*pi/2+.03,(j+1)*pi/2-.03,1,0)
    for k in [-1,1]:
        rod('Bypass',-1.28,-.73,span+r*.92,k*r*.41,.017,5)
        for x in [-1.22,-.91]:rod('Bride',x,x+.044,span+r*.92,k*r*.41,.026,1)

s=1
def arc(label,x,y,r,w,h,a,b,c,id,steps=6):
    rings=[]
    for j in range(steps+1):
        angle=a+(b-a)*j/steps
        rings.append([Vector((x+u*w,y+(r+v*h)*cos(angle),(r+v*h)*sin(angle))) for u,v in deck])
    sweep(label,rings,lambda j,i:c,bevel=.002,plate=id)

def shaft(tag,a,b,profile,mat,id=0,n=16):
    """Turn a radial profile along the line through the two bearing centres."""
    a,b=Vector(a),Vector(b)
    d=(b-a).normalized()
    u=d.orthogonal().normalized()
    v=d.cross(u)
    rings=[[a.lerp(b,k)+r*(u*x+v*y) for x,y in circle(n)] for k,r in profile]
    obj=sweep(tag,rings,lambda j,i:mat if type(mat)==int else mat[j],bevel=0,plate=s*id)
    for i in range(2):
        obj.data.polygons[i].material_index=mat if type(mat)==int else mat[0 if not i else -1]

def line(tag,a,b,r,m,id=0,n=8):
    shaft(tag,a,b,[(0,r),(1,r)],m,id,n)

def eye(x,y,r,z,id):
    for v in (-1,1):
        a=(x,s*y,0)
        b=(x,s*y,z*v)
        shaft('Palier étagé',a,b,[(0,r),(.69,r),(.75,r*1.04),(.89,r*1.04),
              (.89,r*.91),(.94,r*.91),(.94,r*.76),(.91,r*.71),(.91,r*.53),(1,r*.48)],
              [0,1,0,1,5,5,0,6,7],id,24)
        for u,w in circle(8):
            line('Boulon', (x+r*.62*u,s*(y+r*.62*w),z*v*.9),
                 (x+r*.62*u,s*(y+r*.62*w),z*v*.96),.009,7,id,6)

def plate(label,x,y,z,l,w,h,m,id=0):
    beam(label,[(a,y,z,w*.5,h*.5) for a in (x-l*.5,x+l*.5)],m,id=id,b=0)

def service_engine():
    # Short engine cans leave room for the aft tank and the arm bearings.
    r=radius
    beam('Groupe de poussée',[(x,span,0,r*k,r*k) for x,k in
          [(-1.368,.744),(-1.292,.94),(-1.248,1.015),(-1.093,1.015),(-1.038,.88)]],
          [0,7,0,1],circle(24),b=0)
    for i in range(12):
        a=i*pi/6
        arc('Bouclier thermique',-1.159,s*span,r,.093,.017,a-.244,a+.244,1 if i%3 else 4,0,3)
        if i%3==0:rod('Circuit de refroidissement',-1.305,-1.071,span+r*cos(a),r*sin(a),.012,5)
    for x in (-1.29,-1.075):
        shaft('Couronne moteur',(x,s*span,0),(x+.032,s*span,0),
              [(0,r*.962),(.18,r*1.082),(.82,r*1.082),(1,r*.97)],[0,7,0],n=24)

# Match the factory liveries used by capitalModel.
for slot,rgb in {'Vigie':{2:'dfd1bd',3:'64676c',4:'31515a',5:'c99449'},
                 'Vigie-A':{2:'dbd4c6',3:'38474b',4:'405657'},
                 'Vigie-C':{2:'d3c7b5',3:'535862',4:'e39d25',9:'238966'},
                 'Atlas':{2:'bbb7b0',3:'454849',4:'f5bb18',5:'b87947'},
                 'Citadelle':{2:'dbd0bc',3:'454956',4:'822836'},
                 'Epervier':{2:'e3ded2',3:'353d49',4:'e34921',5:'d49c51'},
                 'Noria':{2:'ded2bd',3:'607997',4:'ad4830',5:'edaa33'},
                 'Foudre':{3:'34486c',4:'ecac28',5:'c47442'}}.get(name,{}).items():
    tools['mats'][slot].diffuse_color=(*(pow(v/255,2.2) for v in bytes.fromhex(rgb)),1)
if name in ('Soute','Nourrice'):
    rgb=(174,48,31) if name=='Soute' else (23,112,123)
    tools['mats'][4].diffuse_color=(*(pow(v/255,2.2) for v in rgb),1)
if name in ('Fleche','Essaim'):
    rgb=(194,47,25) if name=='Fleche' else (233,135,31)
    tools['mats'][4].diffuse_color=(*(pow(v/255,2.2) for v in rgb),1)
if name in ('Spectre','Prisme'):
    rgb=(36,113,127) if name=='Spectre' else (42,62,109)
    tools['mats'][4].diffuse_color=(*(pow(v/255,2.2) for v in rgb),1)
if name in ('Basalte','Elingue'):
    rgb=(175,68,43) if name=='Basalte' else (22,142,146)
    tools['mats'][4].diffuse_color=(*(pow(v/255,2.2) for v in rgb),1)
if name in ("Cabestan","Etau"):
    rgb=(224,94,26) if name=="Cabestan" else (239,179,33)
    tools["mats"][4].diffuse_color=(*(pow(v/255,2.2) for v in rgb),1)

if name=='Cabestan':
    beam('Quille du treuil',[(-1.39,0,0,.248,.17),(-1.18,0,0,.6,.312),(-.74,0,0,.63,.314),
         (-.58,0,-.071,.573,.23),(.047,0,-.073,.54,.212),(.318,0,-.129,.347,.079)],
         [0,2,7,0,1],slot=lambda j,i:(.032,6) if j==1 and i in (3,7) else None)
    beam('Timonerie',[(-1.28,.234,.29,.151,.093),(-1.16,.234,.394,.212,.172),
         (-.854,.234,.406,.196,.16),(-.737,.234,.352,.144,.085)],[1,2,0])
    for h,w,c in [(.534,.236,1),(.591,.218,6),(.657,.256,2)]:
        beam('Vigie',[(x,.234,h,w*k,.035) for x,k in ((-1.23,.7),(-1.13,1),(-.81,1),(-.709,.67))],c)
    for i in range(6):plate('Baie frontale',-.706,.119+i*.046,.591,.015,.029,.035,8)
    for i in range(3):
        line('Antenne',(-1.18+.08*i,.234,.648),(-1.18+.08*i,.234,.817+.063*i),.008,1)
    for s in (-1,1):
        engine()
        beam('Bâti moteur',[(-1.185,.454,.041,.203,.219),(-1.04,.468,.056,.278,.244),
             (-.38,.471,0,.224,.266),(.072,.406,0,.187,.219)],[1,2,7],slot=lambda j,i:(.032,6) if j==1 and i==3 else None)
        for q in (-.98,-.7,-.45):
            plate('Accès',q,.731,.076,.207,.048,.193,2)
            for i in range(5):plate('Évent',q-.068+i*.034,.755,.09,.014,.017,.106,0)
        # Winch is split at the midplane. Both halves turn about the same Y axis.
        for v in (-1,1):
            plate('Feu de quart',-1+.122*v,s*.234+.218,.595,.079,.011,.029,8)
        plate('Pied de treuil',-.35,.328,.277,.298,.092,.464,1)
        shaft('Tambour',(-.35,0,.376),(-.35,s*.394,.376),
              [(0,.154),(.62,.154),(.62,.209),(.67,.221),(.78,.221),(.8,.082),(1,.082)],
              [0,1,5,5,0,7],6,28)
        for i in range(10):
            y=(i+.5)*.024
            shaft('Câble toronné',(-.35,s*(y-.012),.376),(-.35,s*(y+.012),.376),
                  [(0,.154),(.36,.165),(.64,.165),(1,.154)],[1,7,1],6,24)
        for u,w in circle(10):
            line('Goujon',(-.35+u*.181,s*.295,.376+w*.181),(-.35+u*.181,s*.316,.376+w*.181),.012,7,6)
        for x in (-.636,-.365,-.094):
            line('Chandelier',(x,s*.493,.244),(x,s*.493,.398),.009,5)
        rod('Garde-corps',-.636,-.094,.493,.398,.011,5)
        # 1 shoulder link, 2 hook, 3 pads. The ram joins fixed and moving pins.
        beam('Fourche de pied',[(-.21,.273,.048,.198,.136),(.02,.312,.04,.177,.176),
                                (.122,.327,.04,.126,.118)],[7,4])
        eye(.02,.32,.142,.264,1)
        eye(.77,.70,.147,.263,2)
        for v in (-1,1):
            beam('Bielle',[(.02,.32,.13*v,.127,.067),(.16,.308,.13*v,.107,.068),
                 (.622,.526,.13*v,.082,.058),(.78,.7,.13*v,.126,.061)],
                 [0,4,4],id=1,slot=lambda j,i:(.018,6) if j==1 and i in (1,5) else None)
            line('Retour hydraulique',(.085,s*.253,v*.177),(.673,s*.55,v*.178),.014,5,1)
        beam('Chape du vérin',[(-.176,.534,.046,.09,.112),(-.062,.61,.052,.11,.203),
             (.037,.617,.032,.066,.136)],[2,4])
        # Each half is rigid. The chrome rod slides into the rotating barrel.
        for z in (-.119,.119):
            a=(-.06,s*.61,z);b=(.77,s*.7,z)
            shaft('Corps de vérin',a,b,[(0,.068),(.09,.092),(.15,.092),(.18,.079),
                  (.48,.079),(.49,.094),(.56,.094),(.58,.066)],[1,5,0,1,0,4,6],4)
            shaft('Tige de vérin',a,b,[(.34,.048),(.79,.048),(.8,.073),(.89,.073),(1,.05)],[7,5,0,1],5)
        beam('Crochet forgé',[(.706,.712,0,.096,.142),(.931,.767,0,.164,.176),
             (1.25,.657,-.022,.146,.159),(1.462,.491,-.059,.124,.144),
             (1.613,.236,-.123,.091,.121),(1.658,.133,-.142,.068,.084)],
             [1,4,4,4,1],id=2,slot=lambda j,i:(.021,6) if j==1 and i in (3,7) else None)
        for v in (-1,1):
            beam('Demi-coquille',[(.857,.736,.136*v,.128,.043),(1.19,.686,-.016+.143*v,.138,.049),
                 (1.451,.5,-.052+.116*v,.118,.049),(1.6,.249,-.117+.103*v,.076,.029)],[4,4,4],id=2)
            for q in (1.037,1.128):
                beam('Chevron',[(q,.806,v*.175,.026,.008),(q+.094,.592,v*.177,.026,.008)],2,id=2,b=0)
        for j,(x,y,z) in enumerate(((1.345,.474,-.039),(1.469,.311,-.087),(1.553,.154,-.128))):
            beam('Patin de traction',[(x-.074,y+.086,z,.057,.127),(x+.012,y,z,.077,.143),
                 (x+.068,y-.055,z,.058,.118)],[0,6],id=3)
            for v in (-1,1):plate('Agrafe',x+.014,y,z+v*.143,.047,.061,.014,7,3)
elif name=='Etau':
    beam('Longeron central',[(-1.32,0,0,.197,.16),(-1.07,0,0,.31,.225),
         (-.64,0,0,.367,.262),(-.24,0,0,.411,.298),(.24,0,0,.386,.301),
         (.46,0,0,.473,.258)],[0,1,0,1,4],slot=lambda j,i:(.024,6) if j in (2,3) else None)
    beam('Poste de cisaillement',[(-.71,0,.23,.17,.052),(-.59,0,.353,.206,.161),
         (-.357,0,.361,.215,.157),(-.167,0,.26,.237,.076)],[1,6,0])
    plate('Casquette',-.472,0,.524,.27,.39,.036,1)
    for s in (-1,1):
        engine()
        beam('Épaule',[(-1.17,.381,0,.166,.208),(-.784,.41,0,.251,.264),
             (-.458,.424,0,.222,.242),(-.191,.323,0,.104,.144)],[1,0,1])
        for i in range(5):plate('Ouïe',-.76+i*.047,.442,.257,.027,.221,.018,6)
        for k in (.055,.168):
            line('Montant',(-.372,s*k,.522),(-.164,s*k,.329),.014,1)
        plate('Feu',-.033,.313,.258,.108,.092,.03,8)
        # Closed box girder and outboard thrust blocks.
        plate('Sommier',.431,.742,0,.396,1.49,.586,4)
        plate('Contreplaque',.548,1.399,0,.484,.19,.704,4)
        plate('Assise de vérin',.488,1.284,0,.48,.13,.662,0)
        for v in (-1,1):
            plate('Chemin de roulement',.598,.636,v*.257,.259,1.232,.119,0)
            line('Guide rectifié',(.735,0,v*.251),(.735,s*1.347,v*.251),.043,7,n=16)
            for k in range(4):
                y=.464+.212*k
                a=(.287,s*y,v*.295)
                b=(.552,s*(y+.123),v*.295)
                line('Bande de danger',a,b,.041,6)
            for x in (.429,.673):
                line('Écrou',(x,s*1.399,v*.344),(x,s*1.399,v*.376),.044,0,n=6)
            plate('Gabarit',.792,1.395,.209*v,.027,.119,.052,8)
        # Axial pressure accumulator with return pipe and compression fittings.
        shaft('Accumulateur',(-.697,s*.857,0),(.259,s*.857,0),
              [(0,.106),(.052,.15),(.135,.15),(.135,.122),(.51,.122),(.51,.151),
               (.582,.151),(.583,.087),(.94,.087),(.94,.184),(1,.184)],
              [1,0,7,4,7,0,1,7,0,1],n=24)
        for i in range(3):rod('Collier',-.524+i*.108,-.511+i*.108,.857,0,.13,1)
        for z in (-.078,.078):
            path=[(-.827,.513),(-.827,.876),(-.741,1.035),(-.59,1.093),(.247,1.093)]
            for (x,y),(u,w) in zip(path,path[1:]):
                line('Retour HP',(x,s*y,z),(u,s*w,z),.029,0)
            for x in (-.46,.112):rod('Raccord',x,x+.051,1.093,z,.039,5)
        shaft('Corps de presse',(.81,s*1.439,0),(.81,s*1.026,0),
              [(0,.134),(.22,.157),(.32,.157),(.32,.124),(.85,.124),(.85,.131),(1,.131)],
              [0,1,7,4,1,0])
        line('Chemise télescopique',(.81,s*1.19,0),(.81,s*.741,0),.098,1,6,16)
        line('Joint racleur',(.81,s*.766,0),(.81,s*.73,0),.108,5,6,16)
        line('Plongeur',(.81,s*.937,0),(.81,s*.393,0),.067,7,5,16)
        plate('Coulisseau',.863,.274,0,.193,.374,.662,1,1)
        for v in (-1,1):
            line('Douille',(.735,s*.081,v*.251),(.735,s*.466,v*.251),.083,1,4,16)
            for y in (.092,.425):
                line('Bague',(.735,s*y,v*.251),(.735,s*(y+.035),v*.251),.09,5,4,16)
            plate('Bride',.819,.276,v*.305,.221,.203,.093,4,4)
        beam('Mors forgé',[(x,.266,0,w,h) for x,w,h in [(.938,.179,.256),
             (1.014,.182,.284),(1.593,.182,.284),(1.639,.158,.246)]],[0,4,1],
             slot=lambda j,i:(.026,0) if j==1 and i in (3,7) else None,id=2)
        plate('Porte-dents',1.318,.086,0,.638,.057,.408,1,3)
        for k in range(7):
            x=1.052+.089*k
            beam('Dent rapportée',[(x-.042,.062,0,.008,.193),(x,.042,0,.041,.19),
                 (x+.042,.062,0,.008,.193)],[7,0],id=3,b=0)
            for v in (-1,1):
                line('Vis de dent',(x,s*.142,v*.232),(x,s*.142,v*.279),.018,0,3,6)
        for x in (1.082,1.532):
            for v in (-1,1):
                line('Fixation',(x,s*.413,v*.073),(x,s*.458,v*.073),.033,7,2,6)
elif name=='Drone':
    beam('Éclaireur',[(-1.04,0,0,.16,.099),(-.49,0,0,.318,.24),(.22,0,0,.352,.211),
         (.938,0,0,.093,.092)],[0,4,2],b=0)
    beam('Œil',[(.051,0,.15,.189,.082),(.36,0,.16,.141,.094),(.51,0,.114,.091,.044)],[0,9],b=0)
    for s in [-1,1]:
        beam('Ailette',[(-.97,.64,0,.069,.087),(-.429,.416,0,.318,.134),
             (.322,.212,0,.098,.064)],[3,7],b=0)
        rod('Pousseur',-1.071,-.424,.585,0,.142,1)
        rod('Plasma',-1.101,-1.066,.585,0,.106,9)
elif name=='Spectre':
    # The pressure tunnel and the two axial thrust bearings stay stationary.
    beam('Tunnel axial',[(x,0,0,r,r) for x,r in [(-1.22,.177),(-.873,.204),
         (-.641,.16),(-.151,.155),(-.124,.124),(.31,.124),(.341,.151),
         (.797,.148),(.951,.185)]],[0,1,0,7,0,7,0,1],circle(24),b=0)
    for x in (-.68,-.182,.341,.741,.874):
        shaft('Bride fixe',(x-.035,0,0),(x+.035,0,0),[(0,.158),(.18,.18),(.68,.18),
              (.69,.171),(1,.171)],[1,7,5,0],n=24)
    for u,v in circle(8):
        for a,b in [(-.642,-.23),(.401,.703)]:
            rod('Faisceau',a,b,u*.158,v*.158,.014,5)
            rod('Gaine',a+.055,b-.078,u*.158,v*.158,.022,1)
    beam('Capsule de quart',[(x,0,0,r,r) for x,r in [(.861,.171),(.96,.248),
         (1.026,.256),(1.188,.244),(1.31,.203),(1.414,.122)]],[1,2,2,2,2],circle(24),b=0)
    for i in range(4):
        for j in range(3):
            a=pi*i/2+(j-1)*.178
            rings=[]
            for x,r in [(1.029,.259),(1.188,.249),(1.31,.208),(1.36,.17)]:
                rings.append([Vector((x,(r+dr)*cos(a+d),(r+dr)*sin(a+d)))
                              for dr,d in [(-.022,-.081),(.004,-.081),(.004,.081),(-.022,.081)]])
            sweep('Baie panoramique',rings,lambda j,i:6,bevel=0)
            for x,r in [(1.085,.259),(1.208,.249)]:
                line('Voyant de cabine',(x,r*cos(a),r*sin(a)),(x+.016,r*cos(a),r*sin(a)),.006,8)
    shaft('Sas axial',(1.388,0,0),(1.511,0,0),[(0,.129),(.28,.126),(.31,.098),
          (.63,.098),(.64,.118),(.99,.118),(1,.087),(.77,.081),(.77,.055),(.6,.055)],
          [1,7,0,5,1,7,6,1,6],n=24)
    for s in (-1,1):
        engine()
        beam('Nacelle de propulsion',[(-1.231,.326,0,.203,.224),(-1.12,.316,0,.25,.251),
             (-.862,.286,0,.241,.234),(-.771,.241,0,.203,.21),(-.539,.179,0,.091,.119)],
             [2,4,2,1],slot=lambda j,i:(.021,6) if j==1 and i in (3,7) else None)
        for z in (-.117,.117):
            rod('Longrine',-.819,-.297,.213,z,.016,1)
            for j in range(4):
                x=-.821+j*.129
                line('Contreventement',(x,s*.213,z*(-1)**j),(x+.129,s*.213,-z*(-1)**j),.011,1)
        plate('Cadre',-.298,.187,0,.039,.096,.288,7)
        plate('Feu',-.274,.187,0,.016,.045,.072,8)
    s=1
    # Segmented torus. Every module, window and spoke shares the same rotor axis.
    for j in range(12):
        tag=j+1 if j<6 else 5-j
        a=j*pi/6
        def polar(x,r,d=0):
            return Vector((x,r*cos(a+d),r*sin(a+d)))
        def torus(label,profile,colour):
            rings=[[polar(.08+u*h,.984+v*h,d) for u,v in circle(16)] for d,h in profile]
            sweep(label,rings,lambda k,i:colour[k],bevel=0,plate=tag)
        torus('Module pressurisé',[(-.263,.113),(-.231,.133),(-.207,.133),(-.105,.134),
              (0,.134),(.105,.134),(.207,.133),(.231,.133),(.263,.113)],[0,4,2,2,2,2,4,0])
        torus('Joint périphérique',[(.241,.129),(.251,.138),(.272,.138),(.283,.129)],[1,5,1])
        for sign in (-1,1):
            arc('Galerie',.08+sign*.129,0,.984,.008,.036,a-.181,a+.181,6,tag,6)
            for k in range(5):
                d=(k-2)*.069
                line('Fenêtre',polar(.08+sign*.139,.982,d-.011),
                     polar(.08+sign*.139,.982,d+.011),.008,8,tag,4)
            arc('Rail extérieur',.08+sign*.071,0,1.135,.011,.011,a-.262,a+.262,1,tag,6)
            for d in (-.157,.157):
                line('Support',polar(.08+sign*.071,1.072,d),polar(.08+sign*.071,1.143,d),.014,1,tag,6)
        arc('Conduite primaire',.08,0,1.121,.014,.012,a-.262,a+.262,5,tag,6)
        arc('Palier tournant',.08,0,.196,.134,.061,a-.261,a+.261,1,tag,4)
        arc('Piste de roulement',.194,0,.249,.013,.017,a-.261,a+.261,5,tag,4)
        if j%2==0:
            arc('Pied de rayon',.08,0,.267,.099,.051,a-.18,a+.18,0,tag,3)
            arc('Chape',.08,0,.832,.098,.048,a-.074,a+.074,1,tag,3)
            line('Tube de transfert',polar(.08,.27),polar(.08,.864),.031,0,tag)
            for sign in (-1,1):
                x=.08+sign*.058
                def girder(q,h):
                    return polar(x,q)+Vector((0,-sin(a),cos(a)))*h*.043
                for h in (-1,1):line('Longeron',girder(.292,h),girder(.821,h),.012,7,tag,6)
                for k in range(5):
                    r=.298+.103*k
                    line('Croisillon',girder(r,(-1)**k),girder(r+.103,-(-1)**k),.009,1,tag,4)
                line('Lampe de sas',polar(x,.805),polar(x+sign*.044,.805),.017,8,tag)
elif name=='Prisme':
    # Fixed optical bench, detector housing and thermal jacket.
    beam('Banc optique',[(x,0,0,r,r) for x,r in [(-1.26,.187),(-1.17,.264),(-.81,.272),
          (-.672,.216),(-.51,.218),(-.423,.321),(-.291,.349),(-.126,.396),
          (.036,.394),(.472,.493),(.544,.523),(.576,.52)]],
          [0,1,7,0,2,2,5,7,2,2,1],circle(36),b=0)
    for x,r in [(-.444,.327),(-.294,.362),(-.127,.402),(.035,.403),(.475,.503),(.55,.529)]:
        rod('Frette',x-.013,x+.013,0,0,r,1)
    for i in range(18):
        a=i*pi/9
        def at(x,r):return (x,r*cos(a),r*sin(a))
        line('Joint de panneau',at(.041,.398),at(.472,.494),.005,1,n=4)
        line('Attache',at(.351,.471),at(.404,.483),.014,7,n=6)
        for k in range(3):
            x=-.284+.052*k
            line('Pli isolant',at(x,.36+.014*k),at(x+.047,.37+.014*k),.01,5,n=5)
        arc('Barillet',.577,0,.487,.034,.036,a-.174,a+.174,0,0,4)
    for s in (-1,1):
        engine()
        beam('Calculateur',[(-1.215,.26,0,.134,.18),(-1.109,.25,0,.197,.208),
             (-.798,.235,0,.188,.181),(-.703,.172,0,.113,.132)],[1,2,1],
             slot=lambda j,i:(.021,6) if j==1 and i in (3,7) else None)
        transverse('Collecteur solaire',[(.275,.082),(.455,.083),(.48,.044),(.754,.037),(.794,.071)],
                   -.775,0,[1,5,7,0])
        for z in (-.148,.148):
            rod('Canal fluide',-1.11,-.333,.219,z,.016,5)
            plate('Feu',-1.187,.374,z,.037,.053,.041,8)
        for k in range(4):
            y=.892+.231*k
            plate('Cadre photovoltaïque',-.775,y,0,.308,.231,.023,7)
            for u in (-1,1):
                plate('Cellules',-.775,y,u*.012,.292,.217,.01,4)
                for q in range(5):
                    plate('Bus',-.887+.056*q,y,u*.018,.003,.218,.003,1)
                for q in (-.052,.052):
                    plate('Collecteur',-.775,y+q,u*.018,.293,.005,.003,1)
            plate('Charnière',-.775,y-.112,0,.072,.022,.044,5)
    s=1
    # Eighteen hexagons around the central detector. Tilt normals toward the focus.
    rod('Support alvéolaire',.566,.589,0,0,.485,6)
    for i in range(-2,3):
        for j in range(-2,3):
            if not 1<=max(abs(i),abs(j),abs(i+j))<=2:continue
            y,z=.184*(i+j*.5),.184*j*sin(pi/3)
            x=.609+.19*(y*y+z*z)
            rings=[]
            for h,r in [(.579,.104),(x-.005,.104),(x,.099)]:
                rings.append([Vector((h+(.38*r*(y*u+z*v) if h>.58 else 0),y+r*u,z+r*v))
                              for u,v in [(sin(k*pi/3),cos(k*pi/3)) for k in range(6)]])
            tile=sweep('Miroir primaire',rings,lambda j,i:0 if j==0 else 5,bevel=0)
            tile.data.polygons[1].material_index=5
    shaft('Puits focal',(.585,0,0),(.719,0,0),[(0,.092),(.87,.073),(1,.076),
          (1,.057),(.31,.057)],[0,7,1,6],n=24)
    # Six tangent hinges. The blade widths follow the base radius so the
    # longitudinal gaps increase on opening without stretching the material.
    for j in range(6):
        a=j*pi/3
        def local(x,r,d=0):
            return Vector((x,r*cos(a)-d*sin(a),r*sin(a)+d*cos(a)))
        for v in (-1,1):
            line('Chape',local(.536,.503,v*.085),local(.626,.539,v*.085),.036,1)
        shaft('Axe de volet',local(.626,.539,-.129),local(.626,.539,.129),
             [(0,.039),(.12,.039),(.12,.022),(.88,.022),(.88,.039),(1,.039)],[5,1,0,1,5])
        for k in range(3):
            x=.728+.177*k
            arc('Volet pare-lumière',x,0,.539,.088,.014,a-.474,a+.474,4,j+1,12)
            arc('Raidisseur',x-.087,0,.552,.005,.006,a-.465,a+.465,1,j+1,10)
        arc('Lèvre',1.173,0,.539,.009,.019,a-.475,a+.475,7,j+1,12)
        for d in (-.463,.463):
            rod('Liseré',.638,1.18,.55*cos(a+d),.55*sin(a+d),.008,1,j+1)
        plate('Tenon de volet',.649,.539*cos(a),.539*sin(a),.041,.051,.051,5,j+1)
    for j in range(3):
        a=pi/2+j*2*pi/3
        def mount(x,r):return (x,r*cos(a),r*sin(a))
        # Fixed sockets, middle sleeves and three moving struts.
        line('Douille',mount(.509,.487),mount(.661,.487),.029,1)
        line('Glissière',mount(.414,.487),mount(.69,.487),.021,7,-5)
        line('Bague de guidage',mount(.674,.487),mount(.702,.487),.026,5,-6)
        line('Tige',mount(.472,.487),mount(.733,.487),.014,1,-1-j)
        line('Support secondaire',mount(.724,.487),mount(1.337,.064),.011,0,-1-j)
        line('Embout',mount(.722,.487),mount(.763,.459),.019,5,-1-j)
    shaft('Miroir secondaire',(1.291,0,0),(1.398,0,0),[(0,.072),(.22,.094),
          (.68,.094),(.7,.087),(.94,.087),(1,.075)],[7,0,5,1,0],-4,24)
    for u,v in circle(6):rod('Vis de réglage',1.392,1.408,u*.059,v*.059,.008,7,-4)
elif name=='Fleche':
    # Oblique paint breaks follow the actual chine. Keep a distinct belly seam.
    shape=[(-1,0),(-.82,.49),(-.49,.89),(0,1),(.49,.89),(.82,.49),(1,0),
           (.76,-.55),(.39,-.91),(-.39,-.91),(-.76,-.55)]
    stations=[(-1.28,.071,.061),(-.911,.156,.101),(-.542,.192,.118),(-.171,.269,.148),
              (.136,.298,.157),(.398,.262,.135),(.568,.229,.123),(.68,.206,.11),
              (.841,.174,.098),(.936,.155,.087),(1.313,.079,.049),(1.674,.006,.007)]
    rings=[[Vector((x-(.077*abs(u) if 6<=i<=9 else 0),w*u,h*v))
            for u,v in shape] for i,(x,w,h) in enumerate(stations)]
    sweep('Carène monocoque',rings,lambda j,i:4 if j in (6,8) else 0 if i in (0,5) and j<5 else
          1 if j in (0,10) else 2,bevel=.002)
    glass=[(cos(a*pi/12),sin(a*pi/12)) for a in range(13)]
    canopy=[(-.279,.107,.041,.045),(-.137,.113,.132,.113),(.092,.132,.161,.146),
            (.287,.119,.133,.127),(.509,.103,.069,.073),(.636,.098,.019,.016)]
    beam('Verrière panoramique',[(x,0,z,w,h) for x,z,w,h in canopy],6,glass,b=0)
    for x,z,w,h in canopy[1:4]:
        beam('Arceau',[(x+dx,0,z,w+.004,h+.005) for dx in (-.009,.009)],1,glass,b=0)
    beam('Dérive dorsale',[(-1.254,0,.053,.022,.021),(-.723,0,.126,.041,.062),
          (-.341,0,.189,.067,.067),(-.131,0,.16,.098,.045)],[4,4,0])
    for s in (-1,1):
        engine()
        beam('Fuseau moteur',[(-1.131,.31,0,.188,.181),(-.899,.31,0,.203,.179),
             (-.768,.295,0,.181,.159),(-.617,.236,0,.121,.113),(-.37,.154,0,.076,.083)],
             [0,2,2,1],slot=lambda j,i:(.021,6) if j==1 and i in (3,7) else None)
        for k in range(10):
            a=pi*k/5
            rod('Longrine de tuyère',-1.22,-.91,.31+.19*cos(a),.19*sin(a),.01,1)
        for dx in (-.043,.043):
            plate('Capot moteur',-.81+dx,.31,.169,.074,.198,.017,2)
        for k in range(4):
            plate('Écope',-.83+.038*k,.306,.17,.018,.161,.013,0)
        plate('Navigation',-.884,.487,.018,.118,.016,.034,8)
        beam('Épaulement',[(-.344,.194,0,.062,.059),(-.219,.261,0,.121,.11),
             (-.112,.267,0,.117,.11),(.046,.211,0,.061,.071)],[1,2,2])
        for k in range(5):plate('Évent',.046+.044*k,.263,.071,.023,.024,.016,0)
        for k in range(3):plate('Instrument',.029+.042*k,.141,.182,.021,.01,.009,8)
        for x in (-.706,-.569,-.432):
            line('Tirant dorsal',(x,s*.066,.104),(x+.093,s*.066,.115),.012,1)
        for k in range(4):
            x=.337+.046*k
            rod('Longrine de cabine',x,x+.034,.183-.011*k,.095-.005*k,.006,1)
        for k in range(5):
            x=1.008+.063*k
            rod('Rail avant',x,x+.052,.103-.011*k,.054-.005*k,.005,1)
        # Stack six separate laminae about the common Z spindle.
        px,py=-.17,.355
        line('Axe thermique',(px,s*py,-.137),(px,s*py,.137),.051,0,n=20)
        for v in (-1,1):
            shaft('Molette',(px,s*py,v*.113),(px,s*py,v*.158),
                  [(0,.089),(.48,.089),(.52,.079),(.72,.079),(.76,.054),(.56,.05),(.58,.029),(1,.026)],
                  [0,1,5,5,1,6,5],n=24)
            for u,w in circle(8):
                line('Vis de pivot',(px+.066*u,s*(py+.066*w),v*.143),
                     (px+.066*u,s*(py+.066*w),v*.152),.007,7,n=6)
        for j in range(6):
            tag=j+1
            L=1.16-.045*j
            z=(j-2.5)*.037
            def vane(t,w=0,h=0):
                return Vector((px-L*t*cos(.23)+w*sin(.23),s*(py+L*t*sin(.23)+w*cos(.23)),z*(1+1.55*t)+h))
            line('Rondelle',vane(0,h=-.015),vane(0,h=.015),.069,1,tag,12)
            profile=[(.034,.013),(.206,.022),(.829,.052),(.989,.009)]
            strips=[[vane(t,w*u,.008*v) for u,v in deck] for t,w in profile]
            sweep('Lame graphite',strips,lambda k,i:6 if i in (1,5) else 5,bevel=0,plate=s*tag)
            for sign in (-1,1):
                for (a,w),(b,r) in zip(profile,profile[1:]):
                    line('Collecteur cuivre',vane(a,sign*w),vane(b,sign*r),.009,5,tag,6)
            for k in range(26):
                t=.213+k*.023
                w=.021+.047*(t-.206)
                line('Ailette',vane(t,-w),vane(t,w),.011,0 if k%4 else 1,tag,4)
            line('Embout',vane(.971),vane(1),.012,7,tag)
elif name=='Essaim':
    # The hangar volume is empty between the pressure bulkheads. Nothing
    # crosses the shuttle path from the rail bed to the outer sill.
    box=[(-1,.74),(-.83,1),(.83,1),(1,.74),(1,-.74),(.83,-1),(-.83,-1),(-1,-.74)]
    beam('Épine porteuse',[(-1.233,0,0,.285,.161),(-1.071,0,0,.519,.219),
         (-.683,0,0,.454,.236),(.863,0,0,.371,.21),(1.231,0,0,.299,.166)],[1,0,1,0],box)
    beam('Îlot de contrôle',[(-1.193,.116,.281,.111,.066),(-1.024,.116,.337,.206,.143),
         (-.711,.116,.328,.184,.146),(-.381,.116,.269,.121,.092)],[1,0,1],
         slot=lambda j,i:(.019,6) if j==1 and i in (3,7) else None)
    for z,w,m in [(.436,.174,4),(.497,.205,6),(.55,.213,4)]:
        beam('Passerelle',[(x,.116,z,w*t,.029) for x,t in
              [(-.914,.69),(-.821,1),(-.515,.966),(-.428,.515)]],m,box,b=.002)
    for k in range(5):plate('Baie frontale',-.426,.032+.042*k,.497,.012,.034,.033,8)
    plate('Plateforme radar',-.814,.116,.602,.192,.213,.063,0)
    for k in range(3):
        x=-1.047+.065*k
        line('Antenne',(x,.11,.426),(x,.11,.691+k*.067),.01,7)
        plate('Feu haut',x,.11,.703+k*.067,.014,.014,.023,8)
    for s in (-1,1):
        engine()
        beam('Culasse de poussée',[(-1.243,.538,0,.349,.212),(-1.168,.527,0,.429,.276),
             (-.957,.52,0,.448,.296),(-.757,.52,0,.444,.278)],[0,4,1],box,
             slot=lambda j,i:(.025,6) if j==1 and i in (3,7) else None)
        beam('Pontons blindés',[(x,.531,0,w,h) for x,w,h in [(.918,.44,.28),
             (1.024,.44,.28),(1.095,.44,.28),(1.146,.44,.279),(1.217,.44,.278),
             (1.382,.44,.266),(1.579,.326,.208),(1.612,.297,.183)]],
             [4,2,4,2,4,4,1],box)
        # Recessed foredeck panels and split collision shutters.
        for y in (.392,.67):
            plate('Joint de proue',1.609,y,0,.026,.267,.292,0)
            plate('Plaque de collision',1.624,y,0,.018,.253,.269,4)
            plate('Patin',1.635,y,-.089,.019,.138,.027,1)
            for z in (-.11,.11):
                for v in (-1,1):
                    rod('Boulon',1.63,1.644,y+v*.097,z,.009,7)
        for x in (.994,1.271):
            plate('Trappe latérale',x,.968,.022,.112,.022,.242,0)
            plate('Contreplaque',x,.984,.019,.098,.014,.195,4)
            for k in range(4):plate('Fente',x,.994,.012+k*.025,.067,.009,.011,1)
        for y in (.287,.735):
            plate('Accès de pont',1.3,y,.271,.119,.14,.012,1)
            plate('Accès de pont',1.3,y,.28,.098,.121,.011,4)
        for k in range(4):
            x=-.76+.57*k
            for y in (.291,.421,.551):
                plate('Agrafe de coque',x,y,.309,.062,.032,.014,7)
        for y in (.349,.697):
            plate('Phare',1.635,y,.058,.04,.131,.071,6)
            plate('Optique',1.657,y,.058,.013,.095,.031,8)
        for k in range(3):
            x=1.231+k*.061
            beam('Chevron',[(x,.854,.275,.024,.004),(x+.103,.676,.267,.024,.005)],0,b=0)
        beam('Paroi de fond',[(-.78,.326,0,.241,.269),(.963,.326,0,.241,.269)],0,box)
        for v in (-1,1):
            beam('Longeron blindé',[(-.811,.526,v*.226,.421,.066),(.952,.526,v*.226,.421,.066)],4,box)
            rod('Collecteur axial',-.527,1.228,.056,v*.244,.026,7)
            for x in (-.413,-.062,.422,.964):
                rod('Bride',x,x+.059,.056,v*.244,.034,0)
        for i in range(4):
            x=-.773+.57*i
            plate('Cloison',x,.733,0,.079,.423,.534,0)
            plate('Piliers',x,.953,0,.076,.064,.552,1)
            for v in (-1,1):
                line('Glissière',(x+.026*v,s*.974,-.24),(x+.026*v,s*.974,.24),.012,7)
                for k in range(3):
                    z=-.21+.141*k
                    line('Croix de Saint-André',(x-.026*v,s*.991,z),(x+.026*v,s*.991,z+.132),.009,0,n=4)
            plate('Gabarit',x,.992,-.212,.049,.015,.022,8)
        for j in range(3):
            x=-.488+.57*j
            plate('Seuil',x,.741,-.143,.493,.422,.049,1)
            plate('Tapis',x,.748,-.111,.298,.352,.028,6)
            plate('Plafond',x,.751,.146,.493,.40,.048,0)
            plate('Rampe de lumière',x,.857,.119,.286,.034,.015,8)
            plate('Paroi de service',x,.568,0,.328,.041,.199,1)
            for k in range(7):
                plate('Persienne',x-.116+.039*k,.593,0,.019,.019,.143,0)
            for v in (-1,1):
                transverse('Rail de catapulte',[(.602,.015),(.919,.015)],x+.128*v,-.083,[5])
                for y in (.636,.904):
                    plate('Sabot',x+.128*v,y,-.101,.049,.061,.041,5)
                for k in range(4):
                    plate('Balisage',x+.211*v,.643+k*.086,-.111,.036,.022,.021,8)
                tag=2*j+(1 if v>0 else 2)
                plate('Vantail blindé',x,.953,v*.071,.486,.039,.14,4,tag)
                plate('Joint de porte',x,.975,v*.009,.476,.018,.016,0,tag)
                plate('Panneau',x,.976,v*.079,.348,.016,.072,1,tag)
                for k in range(6):
                    plate('Nervure',x-.144+.057*k,.986,v*.082,.033,.014,.048,0,tag)
                plate('Couvre-rail',x,.909,v*.258,.466,.106,.056,4)
                plate('Renfort de pont',x,.489,v*.294,.541,.603,.019,4)
                plate('Trappe',x-.075,.32,v*.314,.17,.142,.023,1)
                plate('Verrou',x-.075,.32,v*.327,.057,.036,.012,5)
                for k in range(7):
                    plate('Grille de pont',x+.079+.021*k,.654,v*.309,.013,.184,.017,0)
        for x in (-.795,-.71,-.625,-.54):
            plate('Vitrage',x,.206+s*.116,.497,.061,.021,.036,8)
elif name=='Soute':
    # Latitude bands are part of the insulation, independent of atlas resolution.
    for i in range(3):
        x=.056+(i-1)*.706
        lat=sorted([k*pi/28 for k in range(-13,14) if abs(k)>1]+[-1.56,-.119,-.048,.048,.119,1.56])
        shell=[[Vector((x+.337*cos(a)*u,.337*cos(a)*v,.337*sin(a))) for u,v in circle(32)] for a in lat]
        sweep('Cryosphère',shell,lambda j,k:4 if .048<abs((lat[j]+lat[j+1])/2)<.119 else 2,bevel=0)
        for k in range(4):
            arc('Joint méridien',x,0,.337,.005,.004,k*pi/2,(k+1)*pi/2,1,0,10)
        for u,v in circle(18):
            rod('Agrafe',x-.016,x+.016,.339*u,.339*v,.006,1)
        shaft('Soupape',(x,0,.322),(x,0,.403),[(0,.069),(.34,.069),(.34,.044),(1,.044)],[1,5,0])
    plate('Coursive',.043,0,.412,2.288,.187,.041,1)
    for k in range(30):plate('Caillebotis',-.982+k*.071,0,.434,.036,.142,.006,0)
    beam('Quille',[(-1.217,0,-.268,.232,.085),(-1.014,0,-.357,.146,.069),
          (.991,0,-.357,.146,.069),(1.282,0,-.101,.15,.107)],[1,0,1])
    beam('Bloc arrière',[(-1.343,0,0,.103,.124),(-1.258,0,0,.384,.233),
          (-1.069,0,0,.412,.296),(-1.012,0,0,.391,.321)],[1,0,1])
    beam('Timonerie',[(1.102,0,0,.342,.318),(1.206,0,.016,.344,.296),
          (1.325,0,.012,.279,.237),(1.517,0,-.044,.216,.148),(1.694,0,-.107,.145,.076)],
          [1,2,4,2],slot=lambda j,i:(.017,6) if j==1 and i in (3,7) else None)
    for z,m in [(.157,0),(.214,6),(.27,4)]:
        beam('Passerelle',[(x,0,z,w,.031) for x,w in [(1.253,.269),(1.423,.256),(1.519-z*.2,.184)]],m)
    for k in range(7):plate('Vitre',1.479,.047*(k-3),.214,.016,.035,.038,6)
    plate('Sas supérieur',1.246,0,.316,.172,.143,.062,1)
    for s in (-1,1):
        service_engine()
        beam('Culasse', [(-1.241,.352,0,.094,.184),(-1.092,.361,0,.082,.289),
             (-.982,.351,0,.067,.287)],[0,1])
        for z in (-.137,.137):
            plate('Accès',-1.087,.443,z,.127,.031,.18,1)
            for k in range(4):plate('Évent',-1.129+.03*k,.462,z,.016,.018,.104,0)
        for x in (1.304,1.367,1.43):
            plate('Hublot',x,.242,.214,.052,.025,.04,6)
            plate('Instrument',x,.257,.206,.021,.012,.008,8)
        for x in (-.982,.056,1.12):
            line('Balise',(x,s*.077,.425),(x,s*.077,.525),.008,1)
            plate('Éclairage',x,.077,.527,.03,.021,.014,8)
        for k in range(3):
            x=.056+(k-1)*.706
            plate('Protection',x,.082,-.414,.478,.083,.027,1)
            for j in range(6):plate('Évent de cale',x-.152+.06*j,.083,-.431,.034,.064,.014,0)
        for z in (.454,.49):rod('Garde-corps',-1.071,1.133,.088,z,.008,4)
        for k in range(13):
            x=-1.047+.178*k
            line('Chandelier',(x,s*.088,.419),(x,s*.088,.498),.008,4)
        for k in range(4):
            x=-1.003+.706*k
            plate('Couple',x,.339,0,.042,.049,.671,1)
            for v in (-1,1):
                line('Arceau',(x,s*.34,v*.31),(x,s*.09,v*.402),.023,1,n=6)
                if k<3:
                    for dx in (.29,.416):
                        u=x if dx<.35 else x+.706
                        line('Diagonale',(u,s*.359,0),(x+dx,s*.359,v*.302),.014,7,n=4)
            plate('Noeud',x,.366,0,.082,.054,.096,0)
            plate('Repère',x,.397,0,.042,.014,.028,8)
        for z in (-.287,.31):rod('Longeron',-1.082,1.157,.35,z,.018,1)
        for i in range(3):
            x=.056+(i-1)*.706
            transverse('Vanne',[(.337,.028),(.446,.029),(.452,.015),(.472,.013)],x,-.232,[1,5,4])
            pts=[(x+.057*u,s*.466,-.232+.057*v) for u,v in circle(12)]
            for k,a in enumerate(pts):
                line('Volant',a,pts[(k+1)%12],.009,4,n=5)
                if k%4==0:line('Rayon',a,(x,s*.466,-.232),.007,4,n=5)
        for x in (1.17,1.24,1.31):
            plate('Trappe',x,.301,-.069,.059,.071,.122,0)
        plate('Feu de proue',1.692,.072,-.099,.02,.082,.025,8)
        # Supply and vapour return share a swivel, with an independent bolted flange.
        x0,y0,z0=-.814,.531,-.321
        transverse('Collecteur',[(.261,.109),(.45,.109),(.54,.075)],x0,z0,[0,1])
        shaft('Pivot',(x0,s*y0,z0-.114),(x0,s*y0,z0+.114),
              [(0,.106),(.09,.106),(.2,.07),(.8,.07),(.91,.106),(1,.106)],[1,4,0,4,7],1)
        for k in range(2):
            z=z0+.037*(1-2*k)
            shaft('Retour vapeur' if k else 'Départ liquide',(x0,s*y0,z),(.872,s*y0,z),
                  [(0,.032),(.08,.035),(.11,.031),(.87,.031),(.9,.037),(1,.037)],[0,7,5 if k else 7,1,0],2+k)
            for x in (-.522,-.151,.249,.673):rod('Collier',x,x+.042,y0,z,.037,1,2+k)
        for x in (-.49,.017,.577):plate('Entretoise',x,y0,z0,.037,.086,.164,0,4)
        shaft('Tête',(.812,s*y0,z0),(.944,s*y0,z0),[(0,.085),(.47,.092),(.51,.114),(1,.114)],[1,4,0],5)
        shaft('Bride',(.929,s*y0,z0),(1.003,s*y0,z0),[(0,.118),(.45,.118),(.54,.082),(1,.078),(1,.054),(.4,.052)],[7,1,1,5,6],6)
        for u,v in circle(10):rod('Goujon',.948,.981,y0+.096*u,z0+.096*v,.009,1,6)
elif name=='Nourrice':
    beam('Châssis de distribution',[(x,0,0,w,h) for x,w,h in [(-1.301,.225,.161),
         (-1.132,.359,.231),(-.778,.341,.247),(-.619,.277,.189),(.423,.272,.191),
         (.673,.324,.231),(.957,.296,.211),(1.237,.231,.196),(1.349,.214,.178),
         (1.551,.123,.117),(1.609,.077,.081)]],[1,4,1,4,0,4,4,2,4,1],
         slot=lambda j,i:(.021,6) if j==3 and i in (3,7) else None)
    beam('Timonerie',[(.488,0,.225,.129,.048),(.625,0,.267,.218,.14),
          (.951,0,.26,.234,.127),(1.124,0,.196,.134,.067)],[1,0,4])
    for z,c,w in [(.29,1,.287),(.355,6,.276),(.417,4,.27)]:
        beam('Vigie',[(x,0,z,w*q,.034) for x,q in [(.552,.62),(.641,1),(.913,1),(1.049,.628)]],c)
    for k in range(7):plate('Baie frontale',1.052,.044*(k-3),.354,.018,.034,.039,0)
    for k in range(3):
        line('Antenne',(.591+.044*k,.112,.431),(.591+.044*k,.112,.578+.047*k),.009,1)
    plate('Toiture',.809,0,.456,.218,.172,.028,1)
    for s in (-1,1):
        service_engine()
        beam('Épaule de poussée',[(-1.171,.292,0,.186,.19),(-1.036,.281,0,.205,.226),
             (-.952,.28,0,.207,.22),(-.83,.267,0,.177,.196),(-.712,.179,0,.108,.122)],[4,2,4,1])
        for k in range(4):
            plate('Persienne',-.922+.039*k,.361,.164,.023,.104,.016,0)
        for x in (.574,.931,1.141):
            plate('Plaque de maintenance',x,.279,.013,.124,.061,.163,1)
            for h in (-1,1):
                line('Boulon',(x,s*.304,.049*h),(x,s*.32,.049*h),.014,7,n=6)
        for x in (.737,.804,.871):
            plate('Trappe de toit',x,.159,.456,.057,.089,.019,1)
        for z in (-.203,.203):
            rod('Canalisation',-.945,.564,.092,z,.029,7)
            for x in (-.629,-.343,.094,.422):
                rod('Bride',x,x+.044,.092,z,.043,5)
        for k in range(5):
            x=.652+.058*k
            plate('Vitrage',x,.264,.353,.042,.024,.044,0)
            plate('Témoin de bord',x,.277,.341,.016,.009,.009,8)
            plate('Trappe',-.29+.145*k,.268,0,.122,.042,.197,1)
            plate('Isolation',-.29+.145*k,.294,0,.095,.019,.142,4)
        plate('Projecteur',1.557,.104,0,.055,.052,.061,8)
        for j,d in enumerate((-1,1)):
            tag=1+j*3
            # Work in the folded pose. Both elbows move about their own shoulder.
            A=Vector((d*.53,s*.52,0))
            B=Vector((d*.088,s*.78,0))
            C=Vector((d*.59,s*1.07,0))
            transverse('Embase',[(.207,.128),(.341,.127),(.375,.094),(.51,.083)],A.x,0,[4,1,0])
            for pivot,r,t in [(A,.099,tag),(B,.083,tag+1)]:
                for v in (-1,1):
                    shaft('Pivot de bras',pivot,pivot+Vector((0,0,v*.112)),
                          [(0,r),(.63,r),(.69,r*1.104),(.82,r*1.104),(.82,r*.845),(.94,r*.845),
                           (.94,r*.644),(.83,r*.604),(.83,r*.428),(1,r*.371)],[0,1,5,1,5,5,0,1,5],t,20)
                    for u,w in circle(6):
                        a=pivot+Vector((r*.731*u,r*.731*w,.104*v))
                        line('Vis',a,a+Vector((0,0,.007*v)),.008,7,t,6)
            for start,end,t in [(A,B,tag),(B,C,tag+1)]:
                axis=(end-start).normalized()
                normal=Vector((-axis.y,axis.x,0))
                def truss(q,w,z):
                    return start.lerp(end,q)+normal*w+Vector((0,0,z))
                limit=.876 if t==tag else .763
                shaft('Conduite flexible',start,end,[(0,.033),(.15,.037),(limit,.037),(limit+.005,.029)],0,t)
                for v in (-1,1):
                    for h in (-1,1):
                        line('Longeron',truss(.105,.047*v,.053*h),truss(limit,.047*v,.053*h),.014,1,t,4)
                    for k in range(4):
                        lo=.116+(limit-.116)*k/4
                        hi=.116+(limit-.116)*(k+1)/4
                        a=.051*(-1)**k
                        line('Diagonale latérale',truss(lo,.047*v,a),truss(hi,.047*v,-a),.012,4,t,4)
                        line('Treillis',truss(lo,a,.053*v),truss(hi,-a,.053*v),.012,4,t,4)
                for q in (.14,limit-.04):
                    shaft('Manchon',truss(q,0,0),truss(q+.05,0,0),[(0,.079),(1,.079)],5,t,8)
                if t==tag:
                    pts=[truss(q,w,.015) for q,w in [(.094,.057),(.264,.108),(.519,.128),(.816,.089),(.924,.045)]]
                    for a,b in zip(pts,pts[1:]):line('Retour hydraulique',a,b,.015,7,t)
            # Annular socket, with a clear bore and eight independent catches.
            for k in range(8):
                a=k*pi/4
                rings=[]
                for l in range(6):
                    angle=a+(l/5-.5)*pi/4
                    rings.append([C+Vector(((.124+.029*u)*cos(angle),(.124+.029*u)*sin(angle),v*.043))
                                  for u,v in deck])
                sweep('Couronne d’amarrage',rings,lambda j,i:5 if i in (0,2,4,6) else 0,bevel=0,plate=s*(tag+2))
                for v in (-1,1):
                    def rim(delta,z):return C+Vector((.124*cos(a+delta),.124*sin(a+delta),z*v))
                    line('Guide lumineux',rim(-.146,.044),rim(.146,.044),.008,9,tag+2,6)
                    line('Verrou',rim(.278,.041),rim(.452,.041),.016,7,tag+2,6)
elif name=='Noria':
    # The upper truss is open all the way from the tug to the engine bulkhead.
    beam('Quille pressurisée',[(-1.22,0,0,.19,.205),(-1.02,0,-.045,.116,.172),
         (.86,0,-.045,.116,.172),(1.05,0,0,.223,.201)],[1,0,7])
    beam('Remorqueur',[ (.827,0,0,.225,.178),(.939,0,0,.254,.196),
         (1.189,0,0,.245,.178),(1.474,0,-.009,.159,.124),(1.57,0,-.012,.084,.085)],
         [0,2,2,2],slot=lambda j,i:(.019,6) if j==1 and i in (3,7) else None)
    plate('Radar de nez',1.573,0,-.012,.012,.124,.101,6)
    beam('Verrière panoramique',[(.899,0,.197,.16,.05),(.989,0,.215,.174,.098),
         (1.214,0,.215,.163,.093),(1.36,0,.151,.117,.009)],[1,6,6])
    beam('Casquette de cabine',[(.909,0,.285,.124,.019),(.982,0,.304,.167,.041),
         (1.195,0,.304,.155,.037),(1.246,0,.294,.15,.014)],[4,4,2])
    line('Mât radio',(.964,0,.319),(.964,0,.486),.006,7)
    line('Feu haut',(.964,0,.484),(.964,0,.501),.009,8)
    for j in range(6):
        x=-.895+j*.315
        plate('Blindage de quille',x,0,-.225,.302,.232,.033,2)
        plate('Regard',x,0,-.245,.109,.088,.015,1)
    for s in (-1,1):
        service_engine()
        line('Montant de vitrage',(1.324,.135*s,.156),(1.211,.117*s,.297),.009,2)
        line('Montant de porte',(1.11,.171*s,.173),(1.103,.17*s,.289),.008,1)
        # Break the two long cheeks into service hatches and recessed vents.
        beam('Joue démontable',[(1.197,.242,-.008,.009,.078),
             (1.382,.186,-.014,.011,.065),(1.426,.17,-.017,.009,.059)],2,b=.001)
        for x in (1.218,1.346,1.402):
            for z in (-.053,.021):
                transverse('Grenouillère',[(.247-.31*(x-1.2),.009),(.266-.31*(x-1.2),.009)],x,z,[1])
        plate('Optique verticale',1.476,.153,-.009,.034,.022,.091,6)
        plate('Lanterne',1.476,.166,-.009,.011,.007,.042,8)
        beam('Semelle',[(.939,.113,-.157,.081,.039),(1.227,.113,-.167,.088,.062),
             (1.428,.084,-.116,.053,.029)],[0,1])
        plate('Phare',1.368,.173,-.078,.074,.029,.023,8)
        for z in (.141,.309):
            plate('Lisse',-.086,.099,z,2.117,.035,.034,1)
        for z in (.191,.234):
            rod('Collecteur',-1.11,.967,.062,z,.014,4)
        rod('Main courante',-1.079,.934,.099,.36,.004,5)
        for j in range(12):
            x=-1.071+.166*j
            line('Treillis',(x,s*.099,.146 if j%2 else .304),
                 (x+.166,s*.099,.304 if j%2 else .146),.013,1,n=6)
            if j%2==0:line('Garde-corps',(x,s*.099,.317),(x,s*.099,.36),.005,5)
        for j,m in enumerate((3,4,5)):
            x=-.713+.626*j
            body=2*j+1
            # Forks slide underneath the cargo rather than through its walls.
            for u in (x-.19,x+.19):
                transverse('Fourreau',[(.062,.039),(.447,.039)],u,-.272,[0])
                transverse('Fourche télescopique',[(.175,.026),(.558,.026)],u,-.272,[7],body)
                plate('Patin',u,.506,-.249,.097,.116,.054,1,body)
            y=.358
            beam('Caisse nervurée',[(x+d,y,0,w,h) for d,w,h in [
                 (-.288,.169,.183),(-.249,.203,.22),(.249,.203,.22),(.288,.169,.183)]],
                 m,id=body,b=.004)
            for d in (-1,1):
                # Full-height twin door, centre seal and two vertical locking bars.
                face=x+d*.29
                plate('Porte',face,y,0,.009,.319,.347,m,body)
                plate('Joint central',face+d*.007,y,0,.007,.012,.33,6,body)
                for r in (-1,1):
                    v=s*(y+r*.102)
                    line('Crémone',(face+d*.01,v,-.143),(face+d*.01,v,.143),.008,7,body,n=6)
                    plate('Poignée',face+d*.014,abs(v)-r*.024,-.031,.009,.059,.014,5,body)
            for k in range(9):
                u=x+(k-4)*.053
                plate('Nervure de flanc',u,.565,0,.013,.012,.202,m,body)
                plate('Nervure de toit',u,y,.224,.013,.249,.012,m,body)
            plate('Plaque de suivi',x,.574,-.061,.075,.011,.048,0,body)
            plate('Identifiant',x,.582,-.061,.051,.007,.024,2,body)
            for h in (-1,1):
                u=x+h*.253
                beam('Cadre de levage',[(u+d,y,0,w,w+.018) for d,w in
                     [(-.036,.203),(-.024,.222),(.024,.222),(.036,.203)]],[1,2,1],id=body+1,b=0)
                for v in (-1,1):
                    plate('Coin de prise',u,.53,v*.171,.075,.068,.071,2,body+1)
                    plate('Verrou',u,.544,v*.205,.036,.044,.036,5,body+1)
                    transverse('Tourillon',[(.559,.013),(.571,.013)],u,v*.168,[0],body+1)
elif name=='Basalte':
    beam('Berceau de forage',[(-1.28,0,0,.171,.156),(-.98,0,0,.424,.255),
          (-.45,0,0,.473,.322),(.284,0,0,.424,.279),(.547,0,0,.199,.161)],
          [1,0,2,1],slot=lambda j,i:(.021,6) if j==2 and i==5 else None)
    beam('Cabine pressurisée',[(-.638,0,.248,.18,.074),(-.454,0,.383,.271,.236),
         (-.013,0,.387,.284,.227),(.289,0,.266,.224,.103),(.39,0,.21,.198,.066)],[1,2,6,1])
    plate('Toit pare-éclats',-.244,0,.63,.536,.564,.052,2)
    shaft('Sas',(-.351,0,.653),(-.351,0,.737),[(0,.124),(.26,.124),(.4,.1),(.85,.1),(1,.074)],[0,1,2,7])
    for s in (-1,1):
        for y in (.072,.181,.234):
            line('Barreau',(-.013,s*y,.62),(.295,s*y*.86,.367),.013,1)
        plate('Projecteur',.026,.251,.613,.107,.166,.113,0)
        for y in (.218,.284):plate('Optique',.081,y,.613,.022,.053,.065,9)
        line('Antenne',(-.455,s*.211,.638),(-.455,s*.211,.788+.064*s),.009,1)
        plate('Hublot',-.138,.264,.516,.138,.047,.124,6)
        for i in range(6):plate('Ventilation',-.425+.026*i,.27,.514,.016,.033,.091,0)
        engine()
        y=span
        beam('Selle du radiateur',[(-1.32,y,.235,.093,.027),(-1.18,y,.331,.143,.126),
             (-.921,y,.389,.136,.092),(-.761,y,.428,.121,.053)],[1,0,4])
        for x in (-1.142,-.979,-.842):
            plate('Bride de selle',x,y,.468,.056,.321,.04,1)
        for i in range(4):
            plate('Écope',.335,.032+i*.038,.319,.051,.022,.021,0)
        beam('Carter de transmission',[(x,y,0,r,r) for x,r in
            [(-1.19,.295),(-1.079,.407),(-.963,.439),(-.466,.437),(-.42,.368),
             (-.164,.368),(-.121,.437),(.39,.437),(.532,.397),(.576,.324)]],
             [1,4,0,1,6,1,0,4,0],circle(32),b=0)
        for j in range(10):
            a=j*pi/5
            for x,w in [(-.831,.127),(-.585,.115),(-.024,.091),(.21,.135),(.366,.016)]:
                arc('Tuile anti-abrasion',x,s*y,.438,w,.024,a-.303,a+.303,4,0,4)
        for j in range(9):rod('Ailette',-.409+j*.027,-.394+j*.027,y,0,.411,1 if j in (0,8) else 0)
        for x in (-.595,.174):
            d=0 if x>0 else pi/2
            def radial(r):return (x,s*(y+r*cos(d)),r*sin(d))
            shaft('Trappe de visite',radial(.418),radial(.498),[(0,.118),(.6,.118),(.68,.094),
                 (.84,.094),(.84,.079),(1,.079)],[0,7,5,0,1])
            for u,v in circle(6):
                a=Vector(radial(.482))+Vector((u,-s*v*sin(d),v*cos(d)))*.098
                line('Vis',a,a+Vector((0,s*cos(d),sin(d)))*.016,.011,7,n=6)
        path=[(-.856,.39,-.051),(-.856,.49,-.051),(-.856,.49,.179),(-.779,.49,.248),
              (-.353,.49,.248),(-.273,.412,.322),(.067,.412,.322),(.145,.316,.329)]
        for k,(x,r,z) in enumerate(path[:-1]):
            u,q,h=path[k+1]
            a=Vector((x,s*(y+r),z));b=Vector((u,s*(y+q),h))
            line('Conduite de refroidissement',a,b,.034,5,0,12)
            line('Raccord de conduite',a,a.lerp(b,min(.52,.043/(b-a).length)),.044,1)
        for x in (-.945,-.705,-.51,-.079,.066,.328):
            for d in (.31,1.093,1.97,-.322):
                line('Rivet de blindage',(x,s*(y+.448*cos(d)),.448*sin(d)),
                     (x,s*(y+.478*cos(d)),.478*sin(d)),.012,1,n=6)
        for x in (-.736,-.246,.307):
            plate('Coffret',x,y+.425,-.174,.201,.107,.12,0)
            plate('Capot',x,y+.481,-.174,.154,.019,.084,1)
            plate('Témoin',x,y+.494,-.172,.071,.009,.023,8)
        # A continuous spiral with decreasing pitch and mirrored handedness.
        shaft('Mandrin',(.512,s*y,0),(.788,s*y,0),[(0,.308),(.18,.323),(.21,.392),
              (.34,.392),(.36,.371),(.72,.371),(.74,.391),(.82,.391),(1,.308)],
              [0,1,7,0,1,7,1,0],n=32)
        rod('Broche coulissante',.469,.871,y,0,.235,7,1)
        for u,v in circle(12):
            rod('Écrou de mandrin',.72,.764,y+.344*u,.344*v,.026,7)
            rod('Entraîneur',.788,.884,y+.264*u,.264*v,.035,1,1)
        beam('Cône de coupe',[(x,y,0,r,r) for x,r in [(.763,.263),(.86,.318),
             (1.406,.114),(1.552,.063),(1.64,.006)]],[1,0,1,7],circle(32),id=2,b=0)
        for j in range(4):
            rings=[]
            for k in range(41):
                t=(j+k/40)/4
                a=2*pi*6.4*t
                x=.85+.724*(1.34*t-.34*t*t)
                r=.321-.364*(x-.85)
                rings.append([Vector((x+dx,s*(y+(r+dr)*cos(a)),(r+dr)*sin(a)))
                              for dx,dr in [(-.028,-.024),(-.012,.052),(.008,.049),(.023,-.026)]])
                if k%4==2:
                    line('Plaquette carbure',(x,s*(y+(r+.038)*cos(a)),(r+.038)*sin(a)),
                         (x,s*(y+(r+.072)*cos(a)),(r+.072)*sin(a)),.021,5,j+3,6)
            sweep('Filet continu',rings,lambda k,i:7 if i==1 else 1,bevel=0,plate=s*(j+3))
elif name=='Elingue':
    beam('Traverse de charge',[(-1.082,0,0,.446,.113),(-.98,0,0,.581,.189),
          (-.549,0,0,.579,.184),(-.442,0,0,.504,.122)],[0,2,1],
          slot=lambda j,i:(.021,1) if j==1 and i in (1,5) else None)
    # Offset operator station. Keep the payload sightline open on the opposite side.
    beam('Nacelle de grutier',[(-.74,.382,.312,.107,.116),(-.671,.382,.331,.156,.132),
          (-.445,.382,.333,.155,.134),(-.306,.382,.24,.14,.048)],[2,6,6])
    plate('Pavillon',-.564,.382,.477,.264,.321,.036,2)
    for v in (-1,1):
        for x in (-.675,-.558,-.452):
            line('Montant',(x,.382+v*.148,.268),(x,.382+v*.148,.47),.013,1)
        line('Renfort de pare-brise',(-.449,.382+v*.122,.466),(-.304,.382+v*.113,.285),.014,1)
    line('Antenne',(-.636,.493,.47),(-.636,.493,.637),.007,1)
    for s in (-1,1):
        y=span
        engine()
        beam('Bloc propulseur isolé',[(x,y,0,w,h) for x,w,h in [(-1.317,.206,.209),
             (-1.229,.254,.258),(-1.137,.254,.258),(-1.064,.254,.258),
             (-.798,.254,.258),(-.733,.217,.198),(-.531,.199,.172)]],
             [2,2,4,2,7,0],slot=lambda j,i:(.029,6) if j==3 and i in (3,7) else None)
        for x in (-1.19,-.986,-.845):
            plate('Capot',x,y+.249,.01,.084,.026,.148,2)
            for z in (-.047,.063):line('Vis',(x,s*(y+.259),z),(x,s*(y+.27),z),.012,1,n=6)
        # Double frame with diagonals in the top, front and rear faces.
        plate('Selle de refroidissement',-1.071,y,.252,.499,.276,.066,1)
        plate('Pied de portique',-.682,y,.268,.221,.203,.096,1)
        outer=[(.688,.318),(.688,.563),(.431,.775),(.217,.775),(0,.775)]
        inner=[(.556,.318),(.556,.509),(.405,.681),(.217,.681),(0,.681)]
        for x in (-.752,-.612):
            def node(row,i):return (x,s*row[i][0],row[i][1])
            for i in range(4):
                for row in (outer,inner):
                    line('Membrure',node(row,i),node(row,i+1),.019,4,n=4)
                line('Entretoise',node(outer,i),node(inner,i),.015,4,n=4)
                a,b=(inner,outer) if i%2 else (outer,inner)
                line('Diagonale',node(a,i),node(b,i+1),.014,4,n=4)
                if x<-.7:
                    p=node(outer,i);q=node(outer,i+1)
                    line('Liaison',p,(x+.14,*p[1:]),.015,4,n=4)
                    line('Croisillon',p,(x+.14,*q[1:]),.012,4,n=4)
        plate('Phare',-.596,.217,.728,.068,.107,.077,0)
        plate('Lentille',-.559,.217,.728,.015,.069,.042,8)
        for x in (-.684,-.503,-.322):
            line('Montant de garde',(x,s*.756,.166),(x,s*.756,.341),.007,5)
        for z in (.274,.341):rod('Lisse',-.689,-.317,.756,z,.007,5)
        beam('Embase de levage',[(-.783,y,0,.167,.185),(-.57,y,.009,.182,.197),
             (-.349,y,.035,.149,.169),(-.166,y,-.021,.116,.097),(-.062,y,-.023,.113,.085)],
             [1,2,2,0],slot=lambda j,i:(.024,6) if j==1 and i in (3,7) else None)
        shaft('Vérin de poussée',(-.622,s*(y+.153),-.064),(.076,s*(y+.153),-.064),
             [(0,.048),(.21,.048),(.22,.038),(.64,.038),(.65,.044),(.72,.044),(.73,.022),(1,.022)],
             [0,1,5,7,0,1,7],1)
        plate('Console',.057,y+.116,-.064,.05,.101,.092,1,1)
        # Nested rails retain overlap at full stroke. Rollers sit proud of the lips.
        for part,x,l,w,h in [(1,.126,.722,.111,.084),(3,.826,1.055,.091,.063)]:
            plate('Semelle',x,y,-.076,l,w*1.77,h*.69,1,part)
            for v in (-1,1):
                plate('Rail caissonné',x,y+v*w,-.03,l,.032,h*1.82,2,part)
                plate('Bande de friction',x,y+v*w,h*.91-.026,l,.019,.012,7,part)
            for j in range(2 if part==3 else 1):
                xc=x+.139-(.383*j)
                plate('Cassette de rouleaux',xc,y,-.033,.318,.156,.049,6,part+1)
                for k in range(7):
                    q=xc-.129+.043*k
                    line('Galet porteur',(q,s*(y-w),.005),(q,s*(y+w),.005),.019,7,part+1,12)
                plate('Patin',xc-.183,y,-.008,.056,w*1.77,.06,0,part+1)
                plate('Repère',xc-.183,y,.026,.024,w*1.45,.012,5,part+1)
                plate('Feu de guidage',xc+.127,y+w,.047,.052,.034,.028,9,part+1)
        beam('Bec effilé',[(1.237,y,-.024,.103,.069),(1.349,y,-.024,.104,.069),
              (1.612,y,-.059,.063,.029),(1.646,y,-.063,.055,.022)],[2,2,1],id=5)
        for k in range(3):
            x=1.36+k*.063
            beam('Balise oblique',[(x,y-.053,.046-.284*(x-1.349),.016,.005),
                 (x+.052,y+.056,.046-.284*(x+.052-1.349),.016,.005)],0,id=5,b=0)
        for x in (.12,.673,.97):
            plate('Accès de maintenance',x,y+(.124 if x<.3 else .105),-.03,.211,.015,.062,0,1 if x<.3 else 3)
            for dx in (-.08,.08):
                line('Fixation',(x+dx,s*(y+.105),-.03),(x+dx,s*(y+.14),-.03),.012,7,1 if x<.3 else 3,6)
        plate('Lampe de pointe',1.646,y,-.064,.015,.053,.019,9,6)
elif name=='Citadelle':
    # The hangar deck occupies the gap between the central keel and the shutters.
    beam('Quille de citadelle',[(-1.36,0,0,.191,.183),(-1.246,0,0,.37,.269),
        (-.92,0,0,.544,.296),(.54,0,0,.529,.273),(.947,0,.011,.429,.229)],
        [1,0,0,1],slot=lambda j,i:(.029,6) if j==2 and i==5 else None)
    # Continuous cross on the upper and lower glacis. The bow rakes back below the chine.
    rings=[]
    for x,w,h in [(.536,.755,.255),(.843,.708,.266),(1.028,.621,.242),
                  (1.304,.427,.207),(1.429,.361,.182),(1.642,.215,.126)]:
        rings.append([Vector((x-(max(0,x-1.28)*(.39 if z<0 else .058))*abs(z),
            y if abs(y)<.1 else w*y,.026+z*h)) for y,z in
            [(-1,.11),(-.78,.78),(-.62,1),(-.062,1),(.062,1),(.62,1),(.78,.78),
             (1,.11),(.81,-.83),(.58,-1),(.062,-1),(-.062,-1),(-.58,-1),(-.81,-.83)]])
    glacis=sweep('Glacis cruciforme',rings,lambda j,i:4 if j==3 or i in (3,10) else 2,
          lambda j,i:(.021,6) if j==1 and i in (0,6) else None,.003)
    glacis.data.polygons[1].material_index=2
    # Three rows follow the rake of the bow without spanning the chine
    # with a non-planar end cap. Carry the dorsal band down the centre.
    for side in (-1,1):
        for lo,hi,c in [(0,.062,4),(.062,.126,2)]:
            nose=[]
            for z,x in [(-.126,1.497),(-.097,1.533),(.014,1.642),(.126,1.621)]:
                nose.append([Vector((x+d,side*y,.026+z)) for y,d in
                             [(lo,-.022),(lo,.011),(hi,.011),(hi,-.022)]])
            sweep('Étrave',nose,lambda j,i:c,bevel=.001)
    for s in (-1,1):
        for x,y,z in [(1.116,.272,.261),(1.205,.265,.25),(1.481,.144,.195)]:
            plate('Attache de blindage',x,y,z,.045,.02,.01,1)
        for k in range(4):
            x=.802+.083*k
            plate('Feu de pont',x,.661-.46*(x-.8),-.122,.035,.02,.011,8)
    s=1
    for j in range(5):
        x=-1.118+j*.364
        plate('Caisson de quille',x,0,-.292,.348,.458,.062,0)
        plate('Trappe ventrale',x,0,-.329,.219,.236,.024,1)
        if j>=2:
            plate('Chemin technique',x,0,.291,.35,.226,.049,0)
            plate('Plaque de visite',x,0,.321,.192,.147,.018,1)
    # Layered observation decks with inset glass and independently framed lights.
    for j,(x,z,l,w) in enumerate([(-.726,.332,.897,.329),(-.783,.435,.693,.256),(-.825,.536,.448,.17)]):
        beam('Pont de commandement',[(x+l*u,0,z,w*q,h) for u,q,h in
             [(-.5,.65,.041),(-.39,1,.057),(.29,1,.057),(.5,.53,.039)]],[1,0,1])
        plate('Bandeau vitré',x,0,z+.049,l*.84,w*1.94,.054,6)
        beam('Débord blindé',[(x+u*l,0,z+.083,r*w,.017) for u,r in
             [(-.49,.73),(-.385,1.052),(.324,1.052),(.483,.71)]],2,b=.002)
        for s in (-1,1):
            plate('Garde de passerelle',x,w*1.019,z+.104,.626*l,.012,.014,7)
            for u in (-.284,.284):
                plate('Feu de passerelle',x+u*l,w*1.019,z+.117,.018,.012,.011,8)
        for k in range(-4,5):
            plate('Baie frontale',x+l*.423,k*w*.15,z+.056,.01,w*.089,.015,8)
        for s in (-1,1):
            for k in range(10):
                plate('Hublot',x+l*(k-4.5)*.069,w*.979,z+.056,.024,.009,.014,8 if k%4 else 1)
    s=1
    for x,y,z in [(-.882,0,.79),(-.953,.086,.719),(-.72,.065,.692)]:
        shaft('Mât étagé',(x,y,.61),(x,y,z),[(0,.023),(.34,.021),(.39,.009),(1,.004)],[0,1,7],n=8)
        line('Balise',(x,y,z),(x,y,z+.014),.006,8)
    line('Antenne transversale',(-.882,-.121,.741),(-.882,.121,.741),.007,7)
    for s in (-1,1):
        engine()
        beam('Fort de poupe',[(-1.275,.676,.023,.228,.22),(-1.151,.683,.032,.296,.243),
             (-.768,.701,.033,.257,.254),(-.691,.704,.023,.238,.195)],[1,2,0],
             slot=lambda j,i:(.025,6) if j==1 and i in (3,7) else None)
        beam('Éperon',[ (.61,.707,.046,.262,.225),(.739,.695,.051,.269,.237),
             (1.014,.547,.063,.223,.181),(1.17,.423,.059,.139,.132)],[0,2,2],
             slot=lambda j,i:(.021,6) if j==1 and i in (3,7) else None)
        for z in (-.216,.223):
            plate('Caisson intérieur',-.035,.667,z,1.428,.295,.118,0)
            plate('Linteau',-.035,.941,z,1.441,.072,.149,2 if z>0 else 0)
        for j in range(3):
            x=-.493+.456*j
            # Each door backs into the channel between the lintel and the inner box.
            plate('Cloison',x,.535,0,.43,.042,.298,6)
            plate('Fond de sas',x,.575,0,.313,.021,.229,1)
            plate('Écran pare-flamme',x,.594,-.02,.224,.022,.172,3)
            for u in (-.126,-.042,.042,.126):
                plate('Projecteur de fond',x+u,.611,.079,.049,.016,.018,8)
            for k in (-1,1):
                plate('Balise de rentrée',x+k*.142,.607,-.056,.011,.014,.078,8)
                for q in range(3):
                    plate('Feu de rive',x+k*.171,.647+q*.079,-.067,.012,.028,.012,8)
            plate('Seuil',x,.697,-.142,.418,.289,.039,1)
            plate('Plafond',x,.697,.141,.418,.289,.039,0)
            for k in (-1,1):
                u=x+k*.198
                plate('Couple de travée',u,.712,0,.039,.334,.322,0)
                plate('Guide extérieur',u,.938,0,.041,.067,.335,4)
                for q in range(5):
                    plate('Dent de crémaillère',u,.973,.054*(q-2),.033,.009,.008,1)
                plate('Balisage au sol',x+.123*k,.693,-.12,.008,.28,.006,8)
                for q in range(3):
                    plate('Plafonnier',x+.1*k,.601+.091*q,.115,.048,.024,.014,8)
                body=2*j+(1 if k>0 else 2)
                plate('Vantail',x,.906,k*.072,.35,.024,.142,3,body)
                plate('Nervure de fermeture',x,.921,k*.015,.346,.012,.02,4,body)
                for q in (-1,0,1):
                    plate('Écaille de porte',x+q*.111,.921,k*.084,.103,.015,.09,1,body)
                plate('Voyant de sas',x,.931,k*.084,.046,.009,.012,8,body)
                plate('Dalle de pont',x,.571,k*.293,.439,.534,.057,2 if k>0 else 0)
            for q in range(3):
                plate('Axe de piste',x,.601+q*.088,-.12,.011,.049,.008,8)
            beam('Contrefort',[(x+d,.411,.304,w,h) for d,w,h in
                 [(-.213,.135,.041),(-.138,.158,.066),(.138,.158,.066),(.213,.135,.041)]],
                 [2,2,2],slot=lambda j,i:(.016,6) if j==1 and i==1 else None)
            plate('Accès de maintenance',x,.703,.325,.227,.156,.015,1)
            for q in (-1,1):
                plate('Verrou',x+q*.08,.703,.336,.021,.096,.011,7)
        rod('Collecteur longitudinal',-.604,.795,.219,.312,.019,5)
        for x in (-.311,-.06,.213,.459,.698):
            rod('Manchon',x,x+.042,.219,.312,.026,1)
elif name=='Foudre':
    # Short, broad citadel. The gap between the booms stays open to the keel.
    beam('Citadelle',[(-1.272,0,0,.146,.119),(-1.051,0,0,.278,.168),
         (-.729,0,0,.427,.186),(-.521,0,0,.393,.154),(-.397,0,0,.322,.082)],
         [0,1,3,3],slot=lambda j,i:(.028,6) if j==1 and i==5 else None)
    beam('Passerelle',[(-1.084,0,.147,.124,.065),(-.956,0,.19,.169,.091),
         (-.755,0,.201,.163,.114),(-.632,0,.193,.108,.073),(-.537,0,.149,.061,.019)],
         [0,3,6,6])
    beam('Toit radar',[(-.956,0,.28,.099,.022),(-.827,0,.31,.127,.032),
         (-.733,0,.302,.109,.019)],[1,3])
    for s in (-1,1):
        engine()
        line('Nervure de verrière',(-.74,s*.102,.309),(-.569,s*.055,.159),.008,1)
        plate('Feu de navigation',-.409,.165,0,.029,.068,.015,8)
        # Oblique identification band follows the swept-back facet on both sides.
        shoulder=[(-1.293,.466,.016,.133,.119),(-1.163,.483,.019,.172,.18),
            (-.984,.503,.023,.222,.236),(-.88,.509,.025,.225,.244),
            (-.783,.512,.027,.221,.244),(-.664,.505,.027,.215,.23),
            (-.392,.417,.043,.202,.165),(-.09,.333,.053,.141,.116),
            (.068,.298,.065,.096,.073)]
        rings=axial([(x,y*s,z,w,h) for x,y,z,w,h in shoulder],deck)
        for row in rings[3:6]:
            for v in row:v.x+=.43*(abs(v.y)-.51)
        sweep('Épaulière en flèche',rings,lambda j,i:4 if j==3 else 3 if i not in (4,5,6) else 0,
              lambda j,i:(.028,6) if (j==1 and i in (1,2,3,7)) or (j==5 and i in (2,3,7)) else None,.003)
        # Lay individual service panels directly on the sloping top facets.
        # The four corners of each patch follow the loft, including the swept stripe.
        for j in (1,4,5,6,7):
            a,b=rings[j:j+2]
            for k,(lo,hi) in enumerate(((.04,.36),(.39,.96))):
                panel=[]
                for u,v in ((.035,lo),(.965,lo),(.965,hi),(.035,hi)):
                    p=a[1].lerp(b[1],u).lerp(a[2].lerp(b[2],u),v)
                    panel.append(p)
                def raised(d):
                    return [v+Vector((0,0,d)) for v in panel]
                sweep('Plastron démontable',[raised(-.004),raised(.007),raised(.014)],
                      lambda n,i:0 if n==0 else 1,bevel=.001).data.polygons[1].material_index=3
                if k==1 and j in (1,5,6):
                    for u in (.12,.88):
                        for v in (.11,.89):
                            p=panel[0].lerp(panel[1],u).lerp(panel[3].lerp(panel[2],u),v)
                            line('Attache affleurante',p+Vector((0,0,.013)),p+Vector((0,0,.019)),.006,7,n=6)
        for j in (5,6):
            a,b=rings[j:j+2]
            line('Conduit blindé',a[1]+Vector((0,0,.016)),b[1]+Vector((0,0,.016)),.009,1)
        for j in range(4):
            plate('Feu de coursive',-.62+j*.049,.272,.139,.024,.021,.011,8)
        for i in range(3):
            x=-.6+i*.093
            plate('Écope',x,.569-.03*i,.213-.021*i,.061,.063,.023,0)
        for j in range(3):
            plate('Accès dorsal',-.981+.108*j,.207,.158,.094,.069,.032,1)
        for z in (-.086,.086):
            rod('Amortisseur',-.543,-.071,.341,z,.032,0)
            rod('Piston chromé',-.13,.109,.341,z,.019,7)
        # Only the sliding assembly moves. Its rear tenon remains in the breech at rest.
        y=.259
        beam('Culasse',[(-.526,y,0,.138,.101),(-.242,y,0,.133,.139),
             (.024,y,0,.113,.121),(.126,y,0,.095,.105)],[0,1,0],
             slot=lambda j,i:(.018,6) if j==1 and i in (3,7) else None)
        rod('Âme mobile',-.187,1.622,y,0,.048,0,1)
        for a in (.204,.861):
            for i in range(16):
                u=a+.02*i
                shaft('Spire isolée',(u,y*s,0),(u+.018,y*s,0),
                      [(0,.05),(.14,.062),(.83,.062),(1,.05)],[0,5,5],1,12)
            for u in (a-.028,a+.32):
                rod('Bague diélectrique',u,u+.026,y,0,.068,0,1)
        for v in (-1,1):
            guide=2 if v>0 else 3
            # Interrupted upper shoes expose both copper windings.
            for a,b,w in [(-.124,.176,.091),(.55,.831,.081),(1.205,1.462,.069)]:
                beam('Sabot de glissière',[(a,y,.057*v,w,.024),(a+.039,y,.063*v,w,.039),
                     (b-.022,y,.06*v,w-.006,.034),(b,y,.053*v,w-.009,.027)],
                     [1,7,1],id=guide,b=.001)
                plate('Trappe de calibrage',(a+b)/2,y,.099*v,.101,.064,.009,1,guide)
            u=y+.073*v
            beam('Longeron latéral',[(-.141,u,-.032,.023,.041),(.656,u,-.034,.019,.032),
                 (1.221,u,-.029,.015,.029),(1.669,u,-.018,.011,.021)],[1,1,7],id=4+(v>0),b=.001)
            for a in (.09,.68,1.291):
                plate('Indicateur',a,u+.019*v,-.034,.044,.009,.012,8,4+(v>0))
            beam('Lèvre de guidage',[(1.39,y,.063*v,.063,.017),
                 (1.477,y,.068*v,.071,.019),(1.682,y,.052*v,.051,.007)],[1,7],id=guide,b=.001)
        # Open rectangular bore, with a returned lip and a dark recessed throat.
        lip=[(-1,-1),(-1,1),(1,1),(1,-1)]
        beam('Frein de bouche',[(x,y,0,r,r) for x,r in [(1.409,.069),(1.681,.053),
             (1.693,.052),(1.693,.043),(1.627,.04),(1.615,.032)]],[1,7,7,0,6],lip,id=6,b=.001)
        plate('Fond de bouche',1.617,y,0,.004,.064,.065,6,6)
elif name=='Epervier':
    # Narrow lifting body with separate dorsal ceramic and graphite belly.
    glass=bpy.data.materials.new('Verrière')
    glass.diffuse_color=(.012,.059,.093,1)
    glass.metallic=.55
    glass.roughness=.12
    tools['mats'].append(glass)
    spine=[(-1.325,.091,.099),(-1.171,.144,.139),(-.643,.169,.149),(-.314,.217,.151),
           (.074,.224,.168),(.351,.191,.157),(.754,.139,.109),(1.113,.09,.072),
           (1.566,.029,.026),(1.759,.005,.006)]
    rings=axial([(x,0,-.013,w,h) for x,w,h in spine],deck)
    sweep('Carène bicolore',rings,lambda j,i:0 if i in (4,5,6) or j==0 else 2,
          lambda j,i:(.016,6) if (j==1 and i in (1,5)) or (j in (2,4) and i in (3,7)) else None,.002)
    for i in range(1,6):
        x,w,h=spine[i]
        plate('Trappe de quille',x,0,-h-.018,.153,.104,.018,3)
        plate('Fermoir',x,0,-h-.029,.065,.028,.009,1)
    beam('Dos technique',[(-1.153,0,.127,.097,.022),(-.592,0,.141,.111,.032),
         (-.243,0,.149,.106,.027),(.053,0,.158,.09,.019)],[2,2,1],
         slot=lambda j,i:(.021,6) if j==0 and i==1 else None)
    # Continuous elliptical glass with hoops tapered to the varying cross section.
    canopy=[(-.073,.143,.044,.024),(.087,.156,.104,.082),(.217,.158,.123,.119),
            (.419,.14,.123,.141),(.573,.125,.11,.128),(.738,.099,.085,.081),(.879,.083,.039,.015)]
    beam('Verrière panoramique',[(x,0,z,w,h) for x,z,w,h in canopy],
         [0,10,10,10,10,10],circle(24),b=0)
    for i in (1,3,5):
        x,z,w,h=canopy[i]
        beam('Arceau',[(x+d,0,z,w+.005,h+.005) for d in (-.007,.007)],1,circle(24),b=0)
    for s in (-1,1):
        # The cylindrical pods carry the fins. Their forward ends taper away
        # from the sweep of the red wing spars.
        shaft('Nacelle',(-1.371,s*span,0),(-.404,s*span,0),
              [(0,.143),(.103,.187),(.18,.19),(.204,.191),(.23,.18),(.668,.175),
               (.709,.169),(.758,.161),(.83,.132),(.844,.114),(.938,.098),(1,.061)],
              [0,1,7,0,2,7,1,0,1,0,7],n=24)
        for x,r in [(-1.162,.184),(-.919,.177),(-.729,.174),(-.613,.151)]:
            rod('Frette',x-.009,x+.009,span,0,r,1)
        for j in range(12):
            a=j*pi/6
            arc('Volet de tuyère',-1.269,s*span,.18,.065,.011,a-.238,a+.238,0 if j%3 else 1,0,3)
        plate('Accès de nacelle',-.914,.544,0,.226,.025,.084,1)
        plate('Ouïe',-.914,.561,0,.133,.012,.049,6)
        for j in range(6):
            plate('Ailette',-.968+j*.021,.568,0,.006,.008,.044,7)
        # Cant and rake are defined by the leading and trailing edges of the fin.
        fin=[]
        for z,lo,hi in [(.123,-1.29,-.883),(.183,-1.313,-.914),
                        (.362,-1.417,-1.125),(.409,-1.442,-1.182),(.466,-1.469,-1.253)]:
            fin.append([Vector(((lo+hi)/2+u*(hi-lo)/2,s*(.363+.329*z+v*.019),z)) for u,v in deck])
        sweep('Dérive inclinée',fin,lambda j,i:[0,2,4,2][j],bevel=.002)
        beam('Traverse de poussée',[(-1.203,.251,0,.128,.05),(-.888,.281,0,.194,.081),
             (-.518,.287,0,.168,.093),(-.201,.324,0,.201,.088),(.197,.2,0,.071,.056)],
             [1,3,0,2],slot=lambda j,i:(.017,6) if j==1 and i==1 else None)
        beam('Prise de manœuvre',[(.053,.183,0,.079,.089),(.293,.172,0,.074,.081),
             (.46,.147,.002,.039,.048)],[2,1],slot=lambda j,i:(.024,6) if j==0 and i in (1,3,7) else None)
        # Index marks and tiny flush access catches down the tapering nose.
        line('Marque de sauvetage',(1.009,.033*s,.069),(1.112,.028*s,.06),.007,4)
        for u in (.811,.943,1.173,1.326):
            y=(.139-.133*(u-.754))*s
            line('Loquet',(u,y,-.002),(u+.018,y,-.002),.005,1)
        for u in (-.579,-.391,-.231):
            plate('Attache dorsale',u,.086,.173,.041,.018,.009,1)
        rod('Ligne de feu',.072,.218,.193,-.082,.009,8)
        line('Longeron de verrière',(.087,.106*s,.163),(.425,.125*s,.142),.009,0)
        line('Longeron de verrière',(.425,.125*s,.142),(.789,.071*s,.105),.008,0)
        beam('Chape fixe',[(-.354,.398,0,.077,.059),(-.189,.416,0,.159,.094),
             (-.092,.365,0,.146,.069),(.113,.205,0,.063,.045)],[1,0,2])
        # Spar stations share a dihedral plane; the empty triangle stays open.
        def spar(tag,rows,colors,id):
            beam(tag,[(x,y,-.29*(y-.54),w,h) for x,y,w,h in rows],colors,id=id,b=.0015)
        spar('Bord d’attaque',[(x,y,w,h) for x,y,w,h in [
            (-1.315,1.235,.014,.009),(-1.196,1.172,.044,.021),(-1.078,1.104,.052,.026),
            (-.958,1.037,.045,.028),(-.425,.765,.046,.039),(-.179,.588,.087,.054),
            (.036,.521,.008,.009)]],[4,2,4,4,4,4],1)
        spar('Longeron de fuite',[(-1.302,1.23,.019,.011),(-1.21,1.127,.059,.023),
             (-1.105,1.011,.061,.027),(-.841,.746,.061,.039),(-.751,.689,.067,.041),
             (-.315,.602,.068,.052),(-.177,.54,.092,.057)],[4,2,4,4,4,4],2)
        line('Feu de saumon',(-1.34,s*1.25,-.205),(-1.301,s*1.227,-.199),.014,8,3)
        shaft('Vérin de torsion',(-.515,.642*s,-.03),(-.868,.99*s,-.131),
              [(0,.029),(.084,.029),(.118,.021),(.624,.021),(.661,.024),(.715,.024),
               (.72,.014),(.938,.014),(.948,.023),(1,.023)],[0,5,1,0,5,0,7,5,0],4,12)
        for x,y in [(-.515,.642),(-.868,.99)]:
            z=-.29*(y-.54)
            line('Axe de vérin',(x,s*y,z-.044),(x,s*y,z+.044),.024,1,4,12)
        for k in (-1,1):
            body=5 if k>0 else 6
            shaft('Pivot de flèche',(-.18,s*.54,0),(-.18,s*.54,k*.123),
                  [(0,.102),(.68,.102),(.74,.096),(.78,.088),(.85,.088),(.86,.074),
                   (.92,.071),(.922,.047),(.963,.046),(.982,.031),(1,.028)],
                  [0,1,0,5,0,5,5,0,1,5],body,32)
            for u,v in circle(10):
                x,y=-.18+.059*u,s*(.54+.059*v)
                line('Vis de couronne',(x,y,k*.112),(x,y,k*.12),.006,0,body,n=6)
elif name=='Dard':
    # Axial spine, saddle and canopy. The slot stays open beyond the sight rail.
    beam('Selle', [(-1.43,0,0,.135,.102),(-1.22,0,0,.23,.157),
        (-.64,0,0,.286,.179),(-.28,0,0,.247,.155),(.11,0,0,.114,.092)],
        [0,2,3,6],slot=lambda j,i:(.018,6) if j==1 and i in (1,5) else None)
    beam('Coaming',[(-1.04,0,.128,.145,.035),(-.745,0,.169,.159,.059),
         (-.347,0,.138,.136,.049),(-.173,0,.098,.068,.025)],[2,1,0])
    canopy=[(-.834,0,.202,.084,.013),(-.738,0,.212,.118,.049),
            (-.603,0,.212,.124,.066),(-.515,0,.204,.121,.065),
            (-.385,0,.183,.105,.05),(-.258,0,.144,.069,.018)]
    beam('Verrière',canopy,6,circle(20),b=.001)
    for k in (1,3):
        x,y,z,w,h=canopy[k]
        beam('Arceau',[(x+d,0,z,w+.005,h+.005) for d in (-.009,.009)],1,circle(20),b=.001)
    beam('Rail de visée',[(-.29,0,0,.11,.094),(.069,0,0,.065,.063),
          (.552,0,0,.044,.036),(.791,0,0,.034,.027)],[0,1,6])
    for j in range(24):
        x=.106+j*.027
        plate('Cran de mire',x,0,.065-.052*x,.012,.062,.007,8 if j==9 else 7)
    for s in (-1,1):
        engine()
        beam('Capot moteur',[(-1.32,.619,0,.069,.106),(-1.176,.621,0,.094,.152),
            (-.94,.608,0,.11,.149),(-.773,.571,0,.061,.072)],[0,2,2],
            slot=lambda j,i:(.026,6) if j==1 and i in (1,3,7) else None)
        for j in range(7):
            plate('Grille de turbine',-1.25+.031*j,.712,0,.011,.013,.087,1)
        for x,h in [(-1.35,.122),(-1.428,.115)]:
            plate('Barrette de poupe',x,0,h-.05,.028,.17,.041,6)
            for k in range(3):
                plate('Feu de poupe',x-.016,.021+k*.042,h-.05,.013,.024,.022,8)
        for y in (.264,.48):
            beam('Conduite cuivre',[(x,y,z,.019,.019) for x,z in
                 [(-1.31,.119),(-1.218,.203),(-.79,.215),(-.678,.12)]],5,circle(10),b=0)
            for x in (-1.18,-.852):
                rod('Bride',x,x+.034,y,.21,.028,7)
        beam('Traverse de poussée',[(-1.211,.162,.133,.154,.038),(-1.142,.158,.157,.157,.062),
             (-1.052,.124,.15,.123,.039)],[2,2])
        for j in range(5):
            plate('Voyant',-.777+.026*j,.552,.018,.014,.025,.023,8)
        # Interpolate the six shells on a common tapered spar. Shear the section
        # at each seam, leaving a cutaway around the dark lateral understructure.
        def axis(x):return .416-.125*x
        core=[(-1.15,.122,.121),(-.79,.201,.128),(-.534,.213,.143),
              (.12,.167,.122),(.89,.095,.071),(1.816,.002,.003)]
        beam('Longeron',[(x,axis(x),0,w,h) for x,w,h in core],[0,1,3,3,0])
        seams=[(-.819,.229,.161),(-.213,.246,.176),(.235,.212,.149),
               (.563,.175,.119),(.874,.135,.091),(1.211,.092,.063),(1.828,.002,.003)]
        for k,((x,w,h),(u,r,q)) in enumerate(zip(seams,seams[1:]),1):
            def section(t,scale):
                a=x+(u-x)*t
                b=(w+(r-w)*t)*scale
                c=(h+(q-h)*t)*scale
                return [Vector((a+b*(.57*v-.45*abs(l)),s*(axis(a)+l*b),v*c))
                        for l,v in deck]
            rings=[section(.014,.95),section(.065,1),section(.94,1),section(.988,.976)]
            shell=sweep('Écaille %02d'%k,rings,
                lambda j,i: (3 if 2<=k<=5 and i in (3,7) else 2) if j==1 else 7,
                lambda j,i:(.014,6) if j==1 and i in (3,7) and k in (1,5) else None,
                bevel=.002,plate=s*k)
            if k==2:
                for t in (.19,.446):
                    bands=[]
                    for v in (t,t+.185):
                        ring=section(v,1.012)
                        bands.append(ring)
                    sweep('Galon vermillon',bands,lambda j,i:4,bevel=0,plate=s*k)
            if k<6:
                for v in (.18,.82):
                    p=section(v,1)[2]
                    plate('Verrou',p.x,abs(p.y)-.018,p.z+.001,.021,.013,.004,1,k)
                # Recessed gold runners are exposed when the shell lifts.
                rod('Vérin',x+.034,u-.025,axis((x+u)/2),min(h,q)*.62,.011,5)
                for a in (x+.09,u-.08):
                    plate('Coulisse',a,axis(a),min(h,q)*.48,.043,w*.57,min(h,q)*.64,0)
                    plate('Piston',a,axis(a),min(h,q)*.6,.021,w*.39,min(h,q)*.59,7,k)
            if k==6:
                plate('Feu de pointe',1.375,axis(1.375),.046,.048,.025,.01,8,k)
        for j in range(8):
            x=-.602+j*.029
            plate('Prise dorsale',x,axis(x)+.051,.169+.024*(x+.6),.013,.079,.006,6,1)
        for j in range(6):
            plate('Ailette ventrale',-.812+.078*j,.116,-.167,.044,.143,.021,1)
elif name=='Vigie':
    # B-731. The two antenna blades turn about longitudinal hinge pins.
    beam('Quille de renseignement',[(-1.43,0,0,.139,.102),(-1.285,0,0,.173,.147),
         (-.92,0,0,.247,.171),(.196,0,0,.253,.164),(.533,0,0,.27,.15),
         (.997,0,0,.228,.134),(1.282,0,0,.193,.128),(1.536,0,.002,.146,.11),
         (1.681,0,.011,.072,.054)],[0,1,0,3,4,2,2,7],
         slot=lambda j,i:(.021,6) if (j==2 and i==5) or (j in (4,6,7) and i==1) else None)
    tools['bridge'](.281,.161,.191)
    plate('Blindage de poupe',-1.272,0,.142,.246,.197,.082,3)
    for i in range(6):
        x=-1.071+.411*i
        plate('Section de quille',x,0,-.153,.392,.275,.047,3 if i%2 else 1)
        plate('Passage technique',x,0,-.182,.247,.139,.016,0)
    # Aft open lattice mast and two tiers of dipoles.
    plate('Socle de veille',-1.044,0,.191,.287,.226,.113,0)
    for s in (-1,1):
        for v in (-1,1):
            line('Pied de mât',(-1.044+.104*v,.082*s,.227),(-1.044+.024*v,.021*s,.526),.012,7)
            line('Diagonale',(-1.044+.083*v,.067*s,.284),(-1.044-.04*v,.039*s,.429),.006,1)
    for i,(z,w) in enumerate(((.412,.231),(.504,.306))):
        line('Râteau',(-1.044,-w,z),(-1.044,w,z),.008,1)
        for k in (-1,-.64,.64,1):
            line('Dipôle',(-1.044,k*w,z-.053),(-1.044,k*w,z+.059),.004,7)
            line('Connecteur',(-1.044,k*w,z-.012),(-1.044,k*w,z+.012),.009,5)
    plate('Radôme',-1.044,0,.531,.117,.086,.041,1)
    for s in (-1,1):
        service_engine()
        beam('Épaule motrice',[(-1.281,.267,0,.156,.148),(-1.13,.263,0,.171,.172),
             (-.905,.257,0,.178,.169),(-.773,.232,0,.135,.134)],[1,2,0],
             slot=lambda j,i:(.019,6) if j==1 and i==3 else None)
        beam('Flanc en gradins',[(-.908,.247,-.021,.151,.117),(-.793,.261,-.02,.16,.149),
             (.497,.258,-.016,.156,.132),(.742,.186,-.017,.148,.116),(.831,.181,0,.086,.068)],
             [1,0,2,1],slot=lambda j,i:(.022,6) if j==2 and i==3 else None)
        beam('Joue de proue',[(.52,.185,0,.068,.134),(.825,.184,.01,.081,.127),
             (1.076,.164,.015,.077,.122),(1.382,.143,.011,.065,.114),
             (1.576,.087,.009,.038,.08)],[4,4,2,2],
             slot=lambda j,i:(.016,6) if j==1 and i==3 else None)
        for j in range(5):
            x=-.74+j*.275
            plate('Blindage démontable',x,.413,-.062,.256,.038,.131,2 if j!=3 else 3)
            for k in (-1,1):
                plate('Verrou',x+.094*k,.435,-.081,.019,.01,.025,1)
            if j%2==0:
                plate('Évent',x,.436,-.062,.095,.013,.087,6)
                for k in range(4):plate('Aube',x+.021*(k-1.5),.445,-.062,.006,.008,.077,1)
            plate('Caisson de calcul',x,.171,.167,.204,.124,.091,1 if j%2 else 2)
            plate('Capot',x,.171,.218,.14,.088,.016,3)
            if j<3:plate('Voyant',x,.237,.17,.059,.009,.011,8)
        for y in (.057,.293):
            rod('Collecteur',-.99,.216,y,.15,.014,5)
        for x in (-.878,.582):
            line('Bras de reprise',(x,s*.292,-.087),(x,s*.548,.167),.031,1)
            line('Vérin',(x-.037,s*.415,-.102),(x-.037,s*.54,.152),.016,5)
            rod('Axe de panneau',x-.065,x+.065,.55,.177,.04,0)
            rod('Bague',x-.036,x+.036,.55,.177,.046,7)
        for x in (.799,.987,1.099,1.357):
            y=.263 if x<.85 else .243 if x<1.09 else .239 if x<1.2 else .21
            for z in (-.039,.073):
                transverse('Fermoir',[(y-.023,.008),(y+.005,.008)],x,z,[7])
        plate('Feu de proue',1.488,.158,-.016,.047,.021,.011,8)
        plate('Feu de liaison',.764,.267,.053,.085,.014,.013,8)
        for k in range(5):
            plate('Grille de proue',1.084+.012*k,.239-.001*k,-.004,.006,.008,.047,6)
        for x in (.58,-.874):
            shaft('Articulation', (x-.046,s*.55,.177),(x+.046,s*.55,.177),
                  [(0,.035),(.13,.046),(.87,.046),(1,.035)],[7,1,7])
        # Slanted antenna in its deployed position. Each rail shares the hinge.
        def tile(tag,lo,hi,a,b,d,r,m,id):
            rows=[]
            for h in (a,b):
                rows.append([Vector((x-.097*h,s*(.55-.112*h+off),.177+.331*h+.338*off))
                             for x,off in ((lo,d-r),(hi,d-r),(hi,d+r),(lo,d+r))])
            obj=sweep(tag,rows,lambda j,i:m,bevel=0,plate=s*id)
            for f in obj.data.polygons[:2]:f.material_index=m
        tile('Dos de panneau',-.889,.594,0,1,0,.017,6,1)
        for i in range(6):
            x=-.881+i*.244
            tile('Module radar',x,x+.237,.042,.958,.02,.004,0,i+1)
            tile('Renfort arrière',x,x+.018,.025,.975,-.023,.008,1,i+1)
            for j in range(4):
                for k in range(4):
                    u=x+.029+.059*j
                    h=.156+.224*k
                    tile('Élément rayonnant',u-.006,u+.006,h-.017,h+.017,.026,.003,5,i+1)
        for v in (0,1):
            tile('Longeron',-.914,.619,v-.028,v+.028,0,.033,7,2+v)
            x=-.903 if not v else .608
            tile('Montant',x-.018,x+.018,0,1,0,.033,2,4+v)
elif name=='Vigie-A':
    # Low, continuous chine. Individual plates are interpolated on the same ruled faces.
    stations=[(-1.549,0,0,.131,.073),(-1.283,0,0,.174,.134),(-.673,0,0,.208,.165),
         (-.288,0,.008,.288,.179),(.213,0,.011,.352,.164),(.69,0,0,.285,.134),
         (1.026,0,-.013,.191,.105),(1.563,0,-.027,.049,.033),(1.726,0,-.038,.004,.004)]
    rings=axial(stations,deck)
    sweep('Corps porteur',rings,lambda j,i:0 if i in (4,5,6) or j<2 else 3,
          lambda j,i:(.017,6) if (j==6 and i in (3,7)) or (j in (1,3) and i in (1,5)) else None,.002)
    def skin(tag,a,b,i,lo,hi,left,right,mat):
        pts=[a[i].lerp(b[i],u).lerp(a[(i+1)%8].lerp(b[(i+1)%8],u),v)
             for u,v in ((lo,left),(hi,left),(hi,right),(lo,right))]
        p=sweep(tag,[[v+Vector((0,0,d)) for v in pts] for d in (-.003,.009)],
                lambda j,i:0,bevel=.001)
        p.data.polygons[1].material_index=mat
    for j in range(2,7):
        a,b=rings[j:j+2]
        for i in (0,1,2):
            for u,v in ((.013,.424),(.441,.984)):
                if j==3 and i==1:continue
                skin('Panneau affleurant',a,b,i,u,v,.013,.987,4 if i==1 else 3)
    beam('Poste intégré',[(.262,0,.16,.128,.02),(.448,0,.19,.107,.041),
         (.588,0,.168,.088,.028),(.67,0,.14,.026,.008)],[3,6,0],b=.002)
    plate('Bandeau de veille',.566,0,.185,.023,.111,.011,8)
    for s in (-1,1):
        wing=axial([(x,y*s,z,w,h) for x,y,z,w,h in [
            (-1.432,.328,0,.153,.102),(-.868,.342,0,.171,.124),
            (-.496,.413,-.019,.252,.088),(-.396,.413,-.019,.251,.087),
            (.238,.255,-.005,.111,.056),(.542,.201,0,.098,.054)]],deck)
        for row in wing:
            for v in row:v.z-=.16*(abs(v.y)-.345)
        sweep('Delta à double flèche',wing,lambda j,i:4 if i<4 else 0,
              lambda j,i:(.021,6) if j==1 and i in (1,3,7) else None,.002)
        for j in (0,1,3):
            for i in (0,2):
                skin('Bord à facettes',wing[j],wing[j+1],i,.025,.966,.043,.953,3)
        skin('Voilure',wing[3],wing[4],1,.035,.966,.022,.963,4)
        beam('Canal noyé',[(-1.524,.337,0,.147,.097),(-1.148,.337,0,.157,.128),
             (-.667,.337,.018,.136,.096),(-.322,.337,0,.069,.061)],
             [4,3,0],slot=lambda j,i:(.027,6) if j==1 and i==1 else None)
        # Re-entrant nozzle section, vanes inside the lip rather than a round game bell.
        rect=[(-1,.74),(-.85,1),(.85,1),(1,.74),(1,-.74),(.85,-1),(-.85,-1),(-1,-.74)]
        beam('Tuyère plate',[(x,.337,0,w,h) for x,w,h in [(-1.394,.167,.112),
             (-1.473,.169,.115),(-1.616,.159,.107),(-1.668,.144,.095),
             (-1.668,.123,.074),(-1.63,.118,.068),(-1.531,.106,.064)]],
             [4,2,1,0,1,6],rect,b=.001)
        plate('Gorge',-1.548,.337,0,.016,.217,.132,6)
        for k in range(13):
            y=.337+(k-6)*.016
            plate('Aube chaude',-1.564,y,0,.037,.005,.111,5)
            plate('Émission',-1.585,y,0,.007,.004,.084,8)
        # A flush six-blade vent rises along the aft deck.
        plate('Puits de décharge',-.872,.336,.135,.359,.176,.027,6)
        for k in range(6):
            x=-1.016+k*.058
            plate('Lame thermique',x,.336,.155,.052,.167,.016,3,k+1)
            plate('Rappel de lame',x,.336,.131,.021,.097,.046,0,k+1)
            plate('Indicateur',x,.422,.155,.024,.007,.008,5,k+1)
        for x in (-1.22,-.628,-.389,.012):
            plate('Accès de quille',x,.101,-.126,.169,.127,.028,0)
        for k in range(2):
            x=.739+.095*k
            beam('Double chevron',[(x+d,y,z,.014,.039) for d,y,z in
                 [(0,.269-.026*k,.011),(.043,.257-.026*k,.011)]],2,b=.001)
        for k in range(4):
            x=1.074+.042*k
            plate('Témoin de veille',x,.175-.011*k,-.015,.018,.014,.009,8)
        plate('Feu de bout',-.439,.655,-.073,.043,.021,.012,8)
elif name=='Vigie-C':
    # Asymmetric interceptor. In the dock the near side is negative Y.
    beam('Cellule',[(-1.188,0,0,.194,.176),(-.773,0,0,.229,.196),(-.53,0,0,.251,.211),
         (-.162,0,.005,.268,.214),(.177,0,.009,.256,.203),(.473,0,0,.232,.181),
         (.978,0,-.021,.17,.126),(1.392,0,-.048,.108,.089),(1.664,0,-.074,.042,.032)],
         [0,3,3,2,2,3,3,2],slot=lambda j,i:(.019,6) if j in (1,5,6) and i in (3,7) else None)
    tools['bridge'](.507,.171,.249)
    beam('Dos de cockpit',[(-.573,0,.166,.142,.06),(-.18,0,.193,.157,.058),
         (.107,0,.192,.141,.064),(.302,0,.168,.104,.032)],[3,2,1],
         slot=lambda j,i:(.021,6) if j==0 and i==1 else None)
    # A single drive with ribbed thermal casing and separate coolant runs.
    shaft('Chambre de poussée',(-1.485,0,0),(-.482,0,0),
          [(0,.154),(.087,.211),(.119,.221),(.338,.228),(.38,.206),(.41,.208),(.434,.231),
           (.519,.231),(.557,.197),(.674,.195),(.77,.206),(1,.215)],
          [0,7,0,1,6,7,0,1,6,7,0],n=32)
    for i in range(16):
        a=i*pi/8
        arc('Pétale',-1.252,0,.228,.105,.018,a-.183,a+.183,3 if i%4 else 1,0,3)
        arc('Couronne',-1.006,0,.235,.034,.011,a-.168,a+.168,1,0,3)
        u,v=.206*cos(a),.206*sin(a)
        line('Refroidissement',(-.973,u,v),(-.521,u,v),.014,5 if i%3==0 else 7)
    for s in (-1,1):
        for j in range(4):
            x=-.821+j*.277
            plate('Carénage de service',x,.214,-.054,.253,.107,.194,3 if j<2 else 1)
            plate('Regard',x,.276,-.054,.168,.025,.113,0)
            for k in (-1,1):
                plate('Bride de visite',x+.068*k,.292,-.043,.018,.012,.075,1)
        for k in range(5):
            beam('Marque de danger',[(-1.331+k*.034,.246,-.027,.007,.006),
                 (-1.295+k*.034,.246,.027,.007,.006)],4,b=0)
        beam('Sabot',[(.172,.191,-.056,.081,.099),(.619,.174,-.055,.052,.086),
             (1.176,.109,-.056,.034,.067)],[2,3],slot=lambda j,i:(.013,6) if j==1 and i in (3,7) else None)
        for j in range(2):
            x=.717+.081*j
            # Sloping twin stripes on the shoulder.
            sweep('Identifiant',[[Vector((x+d,s*y,z)) for d,z in ((0,-.026),(.046,-.026),(.107,.061),(.061,.061))]
                                   for y in (.19-j*.008,.205-j*.008)],lambda j,i:2,bevel=0).data.polygons[1].material_index=2
        plate('Feu de nez',1.25,.126,-.045,.076,.013,.012,8)
    s=1
    fin=[]
    for z,lo,hi in [(.106,-1.152,-.689),(.176,-1.201,-.763),(.307,-1.308,-1.04),(.35,-1.326,-1.109)]:
        fin.append([Vector(((lo+hi)/2+u*(hi-lo)/2,.136+.24*z+v*.019,z)) for u,v in deck])
    sweep('Dérive unique',fin,lambda j,i:[0,2,2][j],bevel=.002)
    s=-1
    # Open triangular outrigger. Two rigid sockets and flexible return lines.
    for z in (-.084,.044):
        for a,b in [((.256,-.244),(.053,-.544)),((-.216,-.255),(.053,-.544)),
                    ((-.533,-.223),(-.603,-.491))]:
            line('Tirant',(a[0],a[1],z),(b[0],b[1],z),.016,7,n=8)
    for a,b in [((.256,-.244,.044),(.053,-.544,-.084)),((-.533,-.223,-.084),(-.603,-.491,.044))]:
        line('Diagonale',a,b,.012,1)
    for x,y in ((.256,.254),(-.516,.25),(.053,.514),(-.603,.498)):
        plate('Sabot de fixation',x,y,-.021,.092,.097,.192,0)
        line('Axe de verrouillage',(x,-y,-.131),(x,-y,.089),.027,5)
    for j in range(2):
        pts=[(-.429,-.222,.099),(-.389,-.313,.118),(-.166,-.362,.136),
             (-.093,-.438,.122),(-.093,-.548,.067)]
        pts=[(x-j*.069,y,z+j*.023) for x,y,z in pts]
        for a,b in zip(pts,pts[1:]):
            shaft('Flexible',a,b,[(-.095,.019),(.09,.021),(.143,.024),(.213,.024),
                  (.275,.021),(.893,.021),(1.1,.02)],[0,1,5,1,0,0],n=10)
    profile=[(-1,.655),(-.801,1),(.801,1),(1,.655),(1,-.655),(.801,-1),(-.801,-1),(-1,-.655)]
    beam('Nacelle optique',[(x,.594,-.021,w,h) for x,w,h in [(-.802,.097,.094),
         (-.723,.129,.114),(-.571,.133,.119),(-.513,.119,.108),(-.456,.14,.132),
         (-.183,.147,.134),(-.157,.143,.126),(.074,.159,.138),(.137,.151,.133)]],
         [1,2,0,1,2,0,2,1],profile,slot=lambda j,i:(.014,6) if j in (1,4) and i in (3,7) else None)
    for x in (-.647,-.361,-.258):
        plate('Électronique',x,.594,.115,.092,.211,.047,1)
        plate('Couvercle',x,.594,.143,.083,.194,.015,2)
    beam('Visière',[(x,.594,-.021,w,h) for x,w,h in [(.067,.162,.139),(.202,.166,.143),
        (.234,.173,.147),(.234,.145,.116),(.173,.135,.108),(.132,.126,.101)]],[2,1,0,6,0],profile,b=.001)
    plate('Verre vert',.146,.594,-.021,.021,.247,.189,9)
    # The two banks of overlapping shutter strips meet on the optical axis.
    for s in (-1,1):
        for j in range(6):
            z=-.021+s*(.0845+.016*j)
            plate('Lame de protection',.18-.003*j,-s*.594,z,.006,.243,.017,3 if j else 5,j+1)
elif name=='Atlas':
    # The transfer spine is open above and below, between the two pressure vessels.
    beam('Collecteur axial',[(-1.32,0,0,.129,.135),(-1.125,0,0,.192,.163),
         (-.834,0,0,.124,.104),(.945,0,0,.124,.104),(1.162,0,0,.181,.159)],[1,0,0,1])
    beam('Remorqueur',[ (.992,0,0,.158,.154),(1.117,0,0,.221,.192),
         (1.304,0,.013,.234,.204),(1.526,0,-.013,.16,.115),(1.647,0,-.026,.082,.062)],
         [0,3,3,1],slot=lambda j,i:(.021,6) if j==1 and i in (3,7) else None)
    beam('Passerelle',[(1.031,0,.183,.124,.05),(1.187,0,.213,.186,.069),
         (1.316,0,.19,.175,.064),(1.47,0,.109,.116,.03)],[1,3,3])
    # Angled windshield and its vertical mullions.
    for j in range(-2,3):
        plate('Baie ambrée',1.437,.045*j,.154,.034,.037,.044,8)
    for x,y,z in [(1.112,0,.386),(1.178,.083,.324)]:
        line('Antenne',(x,y,.216),(x,y,z),.008,1)
        line('Feu haut',(x,y,z),(x,y,z+.013),.008,8)
    for s in (-1,1):
        for j in range(3):
            plate('Feu de passerelle',1.296+j*.044,.173-j*.013,.195-j*.013,.034,.019,.022,8)
        plate('Coursive',1.189,.246,-.087,.334,.114,.036,0)
        for z in (-.033,.014):
            rod('Main courante',1.032,1.35,.297,z,.005,4)
        for x in (1.044,1.198,1.343):
            line('Garde-corps',(x,.297*s,-.073),(x,.297*s,.016),.005,4)
        for k in (-1,1):
            z=k*.21
            plate('Longeron',-.06,.161,z,2.301,.043,.046,1)
            rod('Conduite',-1.189,1.092,.081,k*.123,.024,5)
            for i in range(6):
                x=-1.173+i*.444
                line('Montant',(x,s*.16,.21*k),(x,s*.16,.079*k),.018,0,n=6)
                plate('Platine',x,.154,z,.061,.084,.063,0)
                plate('Voyant',x,.151,z+k*.036,.024,.044,.009,8)
                if i<5:
                    line('Croisillon',(x,s*.156,z),(x+.444,-s*.156,z+.016*s),.016,1,n=6)
        for x in (-1.154,1.044):
            beam('Traverse de reprise',[(x-.051,.344,0,.264,.098),(x+.051,.344,0,.256,.124)],1,
                 slot=lambda j,i:(.018,6) if i==1 else None)
            plate('Chape',x,.514,0,.128,.16,.287,0)
            plate('Flasque',x,.524,.014,.14,.123,.155,1)
        # One elongated shell per side, with a formed dome at each end.
        service_engine()
        profile=[(-1.193,.173),(-1.128,.223),(-1.067,.268),(-.98,.303),(-.881,.322),
                 (-.692,.325),(-.681,.325),(-.585,.325),(.676,.325),(.76,.317),
                 (.853,.29),(.943,.235),(1.011,.166),(1.053,.091),(1.066,.028)]
        beam('Réservoir longitudinal',[(x,span,0,r,r) for x,r in profile],
             [1,2,2,2,2,1,4,2,2,2,2,2,2,1],circle(40),b=0)
        for x in (-.579,-.335,.035,.396,.672):
            rod('Soudure circulaire',x-.004,x+.004,span,0,.326,1)
        for x in (-.443,.442):
            plate('Patin de charge',x,.337,-.241,.171,.338,.081,0)
            plate('Pied de cuve',x,.518,-.319,.153,.151,.078,3)
            plate('Accès de purge',x,.518,-.364,.086,.091,.022,1)
            for k in (-1,1):
                line('Raidisseur',(x+.061*k,s*.166,-.218),(x,s*.479,-.332),.017,1)
        # Pipe is deliberately offset so the fill port stays free over its entire stroke.
        y=s*.636
        rod('Retour de vapeur',-.652,.768,.636,.351,.019,5)
        for x in (-.642,-.371,-.105,.223,.521,.745):
            line('Support',(x,y,.294),(x,y,.353),.023,1)
            rod('Bride',x-.017,x+.017,.636,.351,.03,7)
            rod('Joint',x-.007,x+.007,.636,.351,.032,0)
        for x in (-.648,.762):
            line('Coude',(x,y,.35),(x+.026*(1 if x>0 else -1),y,.292),.019,5)
        for x in (-.534,-.201,.288,.589):
            for k in (-1,1):
                plate('Trappe de contrôle',x,.823,k*.161,.085,.023,.052,1)
                plate('Loquet',x,.837,k*.161,.043,.009,.019,7)
        # Curved markings follow the shell, so both flanks read 146 from outside.
        for j,segments in enumerate(('bc','bfgc','afgecd')):
            for seg in segments:
                dx,dz={'a':(0,1),'b':(1,.5),'c':(1,-.5),'d':(0,-1),
                       'e':(-1,-.5),'f':(-1,.5),'g':(0,0)}[seg]
                x=-.84+s*((1-j)*.079-dx*.022)
                z=dz*.05
                r=.322+min(.003,max(0,x+.88)*.016)
                w,h=(.051,.012) if not dx else (.012,.049)
                plate('Matricule',x,span+(r*r-z*z)**.5,z,w,.02,h,6)
        # Saddle bolts and inspection covers at both ends of each pressure vessel.
        for x in (-.99,.793):
            for u,v in circle(8):
                r=.306 if x<0 else .312
                line('Bouchon de visite',(x,s*(span+u*(r-.023)),v*(r-.023)),
                     (x,s*(span+u*(r+.007)),v*(r+.007)),.027,1,n=10)
        for k in (-1,1):
            line('Tirant',(1.062,s*.474,k*.084),(1.151,s*.25,k*.057),.013,7)
            plate('Attache',1.125,.495,k*.06,.017,.081,.024,7)
            plate('Feu de quai',1.136,.495,k*.06,.013,.046,.009,8)
        for x in (.466,-.411):
            plate('Garde de conduite',x,.636,.351,.022,.09,.062,1)
            line('Étrier',(x,s*.597,.307),(x,s*.597,.368),.009,0)
        # Three nested sleeves, the end face and its retaining dogs travel together.
        x=.026
        def sleeve(label,profile,materials,body=0,n=24):
            shaft(label,(x,0,0),(x,s,0),profile,materials,body,n)
        sleeve('Embase de transfert',[(.811,.153),(.853,.153),(.871,.143),(.888,.144),
              (.899,.133),(.899,.111),(.869,.111)],[0,1,0,5,0,6])
        sleeve('Chemise',[(.766,.108),(.907,.108),(.913,.109),(.919,.106)],[1,0,7],1)
        sleeve('Coulisse',[(.841,.092),(.932,.092),(.939,.094),(.944,.089)],[7,0,5],2)
        sleeve('Tube',[(.886,.078),(.962,.078)],[5],3)
        sleeve('Bride mobile',[(.944,.086),(.958,.112),(.976,.112),(.985,.101),
              (.985,.077),(.965,.068)],[0,5,1,5,6],4)
        sleeve('Clapet',[(.962,.069),(.978,.067),(.982,.054),(.972,.05)],[0,5,6],5)
        for u,v in circle(12):
            line('Écrou',(x+.13*u,.885*s,.13*v),(x+.13*u,.902*s,.13*v),.009,7,n=6)
        for u,v in circle(4):
            plate('Griffe de fermeture',x+.108*u,.969,.108*v,.033,.052,.033,1,6)
            plate('Témoin de verrouillage',x+.108*u,.999,.108*v,.016,.009,.016,8,6)
if name not in ('Drone','Elingue','Spectre','Prisme','Fleche','Essaim','Soute','Nourrice','Noria','Foudre','Citadelle','Epervier','Vigie','Vigie-A','Vigie-C','Atlas','Dard'):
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
if name in ('Cabestan','Etau','Basalte','Elingue','Spectre','Prisme','Fleche','Essaim','Soute','Nourrice','Noria','Foudre','Citadelle','Epervier','Vigie','Vigie-A','Vigie-C','Atlas','Dard'):
    concept=bpy.data.images.load(str(base.parents[1]/'labs/sillage/concepts'/(name.lower()+'.png')))
    concept.use_fake_user=True
    concept.pack()
    concept.filepath='//../../labs/sillage/concepts/'+name.lower()+'.png'
bpy.context.preferences.filepaths.save_version=0
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        area.spaces.active.region_3d.view_distance=4.2
        area.spaces.active.shading.color_type='MATERIAL'
bpy.ops.wm.save_as_mainfile(filepath=str(base/(name+'.blend')),compress=True)
runpy.run_path(str(base/'export.py'))
