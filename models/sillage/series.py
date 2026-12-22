"""From repository root: blender -b -t 3 -P models/sillage/series.py
Blender Z up, bow along +Y. Nozzle origins are the physical exit planes.
"""
import bpy,bmesh,json
from pathlib import Path
from mathutils import Vector
from math import sin,cos,tau
out=Path('labs/sillage')
parts={}
sockets={}
def surface(tag,m,loops,cap=True,bevel=False):
    vs,fs=parts.setdefault((tag,m,bevel),([],[]))
    n=len(loops[0]);i=len(vs)
    if cap:fs.append(list(range(i,i+n)))
    for j,row in enumerate(loops):
        vs.extend(row)
        if j:
            for k in range(n):
                a=i+(j-1)*n+k;b=i+(j-1)*n+(k+1)%n
                fs.append((a,a+n,b+n,b))
    if cap:fs.append(list(range(len(vs)-1,len(vs)-n-1,-1)))
def frames(tag,m,rows,cut=.32,bevel=True):
    loops=[]
    for y,x,z,w,h in rows:
        a=1-cut
        loops.append([(x+w*u,y,z+h*v) for u,v in [(-a,-1),(a,-1),(1,-a),(1,a),(a,1),(-a,1),(-1,a),(-1,-a)]])
    surface(tag,m,loops,True,bevel)
def box(t,m,x,y,z,w,l,h):
    surface(t,m,[[(x+u*w*.5,y+d*l,z+v*h*.5) for u,v in [(-1,-1),(1,-1),(1,1),(-1,1)]] for d in (-.5,.5)])
def lathe(t,m,p,d,profile,n=12,cap=True):
    d=Vector(d).normalized()
    u=d.orthogonal().normalized();v=d.cross(u)
    surface(t,m,[[Vector(p)+d*l+r*(cos(i*tau/n)*u+sin(i*tau/n)*v) for i in range(n)] for l,r in profile],cap)
def pipe(t,m,a,b,r):
    d=Vector(b)-Vector(a)
    lathe(t,m,a,d,[(0,r),(d.length,r)],6)
def rcs(t,p,d,r):
    axis=Vector(d).normalized()
    sockets[name].append([t,*p,*[round(x,5) for x in axis],r])
    for m,profile in [(0,[(-1.64,.86),(-1.1,1.08),(-.98,.97),(-.29,1.02),(-.1,.94),(-.1,.82),(-1,.47)]),
                      (5,[(-.29,1.01),(-.21,1.09),(0,1.05),(0,.91),(-.27,.83)]),
                      (2,[(-.64,.99),(-.56,1.05),(-.49,1.04)]),
                      (0,[(-.93,.44),(-.47,.65),(-.04,.89),(-.05,.82),(-.85,.32)])]:
        lathe(t,m,p,axis,[(r*l,r*w) for l,w in profile],16,cap=False)
def drive(x,y,z,r):
    p=x,y,z
    for m,shape in [(0,[(-2.2,.88),(-1.2,1.09),(-.99,.9),(-.32,1),(0,1),(0,.89),(-1.2,.43)]),
                    (5,[(-1.82,1.03),(-1.24,1.12),(-1.18,1.08)]),
                    (2,[(-.28,1.03),(-.21,1.04),(-.18,1.01)]),
                    (5,[(-.09,1.02),(0,1.03),(0,.91),(-.56,.74),(-1.1,.38)]),
                    (3,[(-1.09,.38),(-1.04,.34)])]:
        lathe('engine',m,p,(0,-1,0),[(r*a,r*b) for a,b in shape],24,cap=len(shape)==2)
    for i in range(16):
        a=tau*i/16
        pipe('engine',0,(x+cos(a)*r,y+.12*r,z+sin(a)*r),(x+.94*cos(a)*r,y+1.13*r,z+.94*sin(a)*r),.035*r)
def turret(t,x,y,z,r):
    for m,h,w in [(0,0,1),(2,.21,.92),(5,.29,.86)]:
        lathe(t,m,(x,y,z),(0,0,1),[(r*h,r*w),(r*(h+.12),r*w)],12)
    frames(t,5,[(y+r*a,x,z+r*.74,r*b,r*c) for a,b,c in [(-.86,.52,.33),(-.26,.92,.53),(.62,.67,.39)]],.43,False)
    for s in (-1,1):
        lathe(t,0,(x+s*r*.38,y,z+.7*r),(0,1,0),[(r*l,r*w) for l,w in [(.42,.18),(1,.18),(1.2,.1),(2.6,.1),(2.65,.14),(3,.14)]],8)
def mast(x,y,z,h):
    for i in range(3):
        lathe('bridge',5,(x+.087*(i-1),y,z),(0,0,1),[(0,.043),(.32*h,.038),(.35*h,.017),(h*(1-i*.22),.012)],6)
    for j in range(3):box('bridge',0,x,y,z+h*(.33+j*.14),.44-.073*j,.042,.029)
def bridge(x,y,z,w):
    for i,(m,h,l) in enumerate([(5,.03,1),(0,.14,.88),(3,.19,.77),(0,.217,.85),(5,.26,.88)]):
        frames('bridge',m,[(y+a*w,x,z+h*w,b*l*w,c*w) for a,b,c in [(-1.32,.52,.055),(-.53,1,.077),(.67,.91,.06),(1.21,.37,.036)]],.25,False)
    mast(x,y-.58*w,z+.26*w,w*1.1)
def label(t,m,x,y,z,size,word,s):
    font=bpy.data.curves.new('Stencil','FONT')
    font.body=word;font.size=size;font.align_x='CENTER';font.align_y='CENTER';font.resolution_u=2
    obj=bpy.data.objects.new('Mark',font);bpy.context.collection.objects.link(obj)
    mesh=bpy.data.meshes.new_from_object(obj.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    vs,fs=parts.setdefault((t,m,False),([],[]));start=len(vs)
    vs.extend((x,y+s*v.co.x,z+v.co.y) for v in mesh.vertices)
    fs.extend([[start+i for i in poly.vertices] for poly in mesh.polygons])
    bpy.data.objects.remove(obj,do_unlink=True)
def corvette():
    # Clipped prow, swept shoulders and a load-bearing keel terminating before the drives.
    frames('core',0,[(-2.36,0,-.03,.82,.39),(-.95,0,0,1.18,.52),(.49,0,0,1.13,.53),(3.48,0,0,.68,.39),(4.34,0,0,.38,.28)],.46)
    frames('core',4,[(-2.24,0,.21,.58,.21),(-.83,0,.33,.79,.27),(1.42,0,.38,.56,.18),(3.56,0,.26,.38,.13),(4.41,0,.14,.29,.09)],.5)
    bridge(0,-.18,.55,.44)
    for s,t in [(-1,'port'),(1,'starboard')]:
        # Paired blade spars and triangular struts leave a real gap between the engines.
        for z in (-.19,.19):
            frames(t,5,[(-3.52,s*1.18,z,.23,.118),(-2.62,s*1.1,z,.21,.12),(-1.77,s*.74,z,.36,.15)])
            pipe(t,2,(s*.96,-3.18,z),(s*.62,-1.84,z),.041)
        for i in range(6):
            box(t,0,s*1.091,-2.67+i*.13,.305,.36,.058,.052)
        x=s*1.28
        frames('engine',0,[(-3.98,x,0,.451,.439),(-3.55,x,0,.55,.58),(-2.63,x,0,.5,.5),(-2.31,x,.01,.284,.28)])
        for i,(a,b) in enumerate([(-3.95,-3.7),(-3.67,-2.81),(-2.78,-2.54)]):
            frames('engine',5 if i==0 else 4,[(a,x,0,.568,.58),(b,x,0,.53,.532)],.49)
        drive(x,-4.55,0,.448)
        label('engine',0,s*1.829,-3.32,0,.117,'731',s)
        # Recessed missile banks. Eight individual cells per shoulder.
        frames(t,0,[(-2.26,s*1.167,-.04,.23,.24),(-1.58,s*1.18,0,.504,.424),(.86,s*1.11,0,.354,.39),(2.47,s*.78,0,.24,.31)])
        for i in range(8):
            y=-1.52+i*.282
            x=s*(1.59-.083*(y+1))
            box(t,0,x,y,.08,.19,.249,.368)
            box(t,5,x+s*.101,y,.076,.032,.205,.251)
            box(t,2,x+s*.121,y,.167,.021,.146,.018)
        def wing(y,x,w,h,z=.009):return y,s*x,z,w,h
        frames(t,4,[wing(-2.29,1.21,.234,.27),wing(-1.76,1.221,.482,.47),wing(-.45,1.14,.457,.465)])
        frames(t,4,[wing(-.46,1.14,.464,.134,.351),wing(.84,1.06,.388,.132,.344),wing(2.5,.74,.29,.105,.29)])
        frames(t,4,[wing(-.46,1.14,.457,.109,-.34),wing(.84,1.06,.389,.132,-.313),wing(2.5,.74,.29,.081,-.25)])
        frames(t,1,[wing(.84,1.06,.398,.477),wing(1.13,1.01,.389,.465)],.39)
        frames(t,4,[wing(1.15,1.005,.38,.45),wing(2.53,.74,.304,.38),wing(3.43,.524,.203,.32)])
        frames(t,4,[wing(3.42,.51,.23,.336),wing(4.09,.421,.218,.314),wing(4.46,.236,.127,.21)])
        frames(t,0,[wing(3.91,.54,.11,.14),wing(4.281,.403,.147,.147)])
        for z in [-.087,.087]:rcs(t,(s*.528,4.322,z),(s*.43,1,0),.078)
        for i in range(4):
            box(t,0,s*(1.52+i*.017),-1.42+i*.153,.43,.152,.093,.027)
        for j in range(9):
            y=.84+j*.29
            box(t,0,s*(.528-.059*y),y,.551-.051*y,.063,.17,.029)
        turret('gun',s*.64,-1.28,.486,.176)
    frames('gun',5,[(2.82,0,.426,.15,.046),(4.21,0,.303,.108,.053)])
    for i in range(12):box('core',5,0,-2.19+.078*i,.51+i*.007,.57,.047,.062)
def cruiser():
    frames('core',0,[(-4.22,0,0,.89,1.48),(-3.42,0,0,1.19,1.71),(-.17,0,0,1.05,1.43),(2.93,0,0,1.32,1.43),(4.81,0,0,.92,1.25)],.43)
    # Twin armoured lips, divided by a deep recessed axial weapon.
    frames('gun',0,[(3.12,0,0,.98,.423),(5.34,0,0,.719,.265)])
    for sign in (-1,1):
        frames('gun',1,[(1.18,0,sign*.84,1.24,.81),(3.18,0,sign*.875,1.42,.9),(4.64,0,sign*.86,1.26,.73),(5.71,0,sign*.79,.846,.583)],.48)
        box('gun',5,0,5.36,sign*.139,1.15,.095,.044)
        for j in range(4):
            x=(j-1.5)*.291
            box('gun',2,x,5.416,sign*.141,.126,.024,.021)
    for i in range(4):
        z=(i-1.5)*.953
        drive(0,-5.61,z,.464)
        frames('engine',5,[(-4.99,0,z,.438,.453),(-4.42,0,z,.62,.47),(-3.62,0,z,.58,.376)])
        for s in (-1,1):
            for dz in (-.26,.26):
                pipe('engine',5,(s*.42,-4.82,z+dz),(s*1.085,-3.41,z-dz),.069)
            pipe('engine',2,(s*.47,-4.92,z),(s*.76,-3.5,z),.042)
    for s,t in [(-1,'port'),(1,'starboard')]:
        for side in (-1,1):
            def flank(rows,mat,tag=t):
                frames(tag,mat,[(y,x*s,z*side,w,h) for y,x,z,w,h in rows])
            # Recessed fin bank, bounded by two gun galleries.
            flank([(-3.83,.77,.91,.381,.46),(-2.52,.88,.95,.53,.62),(-1.73,.92,.911,.453,.53),(.95,.94,.883,.436,.49),(1.95,1,.86,.54,.69)],5)
            flank([(-2.96,1.22,.93,.191,.39),(-2.51,1.31,1.01,.15,.449),(-1.21,1.29,.89,.16,.31),(.28,1.264,.861,.151,.277)],0)
            flank([(-1.99,1.211,.608,.345,.115),(.91,1.26,.61,.387,.179),(1.72,1.14,.634,.24,.213)],5)
            flank([(.75,1.06,.99,.345,.32),(1.84,1.132,1.05,.47,.534),(3.69,1.114,1.063,.44,.51),(4.037,1.09,1,.333,.364)],1)
            # Rim over and under an actual pocket. Tubes face forwards and outwards.
            flank([(3.61,1.188,1.371,.358,.18),(4.46,1.169,1.33,.266,.144),(5.34,.874,1.22,.194,.113)],1)
            flank([(3.59,1.188,.7,.398,.145),(4.46,1.169,.683,.293,.154),(5.34,.874,.632,.191,.126)],1)
            flank([(3.78,1.291,1.01,.224,.299),(4.56,1.16,.98,.143,.258),(5.01,.98,.96,.154,.242)],0)
            flank([(4.9,1.022,.911,.21,.396),(5.51,.817,.848,.198,.427)],1)
            for k in range(3):
                for l in (-1,1):
                    rcs(t,(s*(1.573-.127*k),4.12+k*.269,side*(1.023+l*.13)),(s*.84,1,side*.098),.113)
            for j in range(4):
                y=-2.76+j*.912
                flank([(y,1.19,.923,.197,.238),(y+.186,1.31,.91,.166,.25),(y+.74,1.29,.91,.183,.245)],5 if j!=1 else 0)
                for k in range(4):
                    box(t,0,s*1.473,y+.22+.112*k,side*.93,.04,.067,.32)
                box(t,3,s*1.481,y+.136,side*.79,.034,.075,.025)
            for y in [-.386,.586]:
                if side==1:turret(t,s*1.481,y,.752,.192)
            for k in range(5):box(t,5,s*.963,1.84+.271*k,side*1.571,.45,.205,.08)
            for x in [.65,.89]:
                pipe(t,2,(s*x,-3.55,side*1.39),(s*x,1.28,side*1.368),.029)
        for j in range(5):
            y=-3.04+j*.823
            for k in range(9):
                pipe(t,2 if k%4 else 5,(s*1.207,y+.074*k,-.413),(s*1.207,y+.074*k+.19,.42),.023)
            pipe(t,5,(s*1.31,y-.08,-.53),(s*1.31,y+.23,.53),.063)
            box(t,3,s*1.34,y,.382,.031,.087,.022)
        label(t,4,s*1.59,2.77,1.064,.217,'ECARLATE',s)
        label(t,4,s*1.59,2.77,-1.02,.216,'448',s)
    frames('bridge',5,[(-3.45,0,1.43,.59,.429),(-2.119,0,1.71,.671,.386),(-1.53,0,1.6,.46,.274),(.391,0,1.28,.27,.12)])
    if name=='ecarlate-b':gantry()
    else:bridge(0,-2.36,2.055,.592)
def delta(cat):
    # A continuous delta wing or two long independent bows and a short armoured saddle.
    if cat:
        frames('core',0,[(-3.5,0,0,1.43,.26),(-2.87,0,0,1.6,.42),(-1.5,0,0,1.42,.4),(-.83,0,0,1.16,.19)])
        frames('core',4,[(-3.37,0,.24,.68,.21),(-2.67,0,.36,1.22,.22),(-1.77,0,.35,1.19,.15),(-1.04,0,.23,.69,.07)])
        for k in range(10):
            box('core',5,0,-3.39+.083*k,.49+k*.014,.63,.054,.048)
    else:
        frames('core',0,[(-3.91,0,0,1.73,.39),(-2.88,0,0,2.1,.52),(-.25,0,0,1.21,.39),(4.73,0,0,.074,.061)])
        frames('core',4,[(-3.84,0,.19,.91,.26),(-2.4,0,.29,1.33,.33),(.78,0,.22,.68,.21),(4.77,0,.04,.058,.047)],.61)
        frames('gun',5,[(-1.5,0,.51,.188,.064),(4.35,0,.102,.049,.038)])
    bridge(0,-2.16,.548,.423)
    for s,t in [(-1,'port'),(1,'starboard')]:
        def row(y,w,h,z=0):
            x=(1.19-.043*y if cat else 1.046-.245*y)
            return (y,s*x,z,w,h)
        def hull(m,*rows):frames(t,m,[row(*r) for r in rows],.48)
        end=4.51 if cat else 3.78
        hull(0,(-3.88,.41,.42),(-2.51,.64,.553),(-.46,.56,.45),(2.72,.298,.25),(end,.072,.097))
        hull(4,(-3.93,.464,.463),(-2.78,.65,.585),(-2.53,.67,.577))
        hull(1,(-2.504,.665,.575),(-2.166,.651,.565))
        hull(4,(-2.14,.656,.573),(-1.8,.631,.533))
        for sign in (-1,1):
            hull(4,(-1.81,.636,.128,.417*sign),(.46,.51,.113,.344*sign),(1.2,.435,.081,.303*sign))
        for k in range(8):
            y=-1.63+.283*k
            x=row(y,0,0)[1]+s*(.55-.049*y)
            box(t,5,x,y,0,.101,.239,.386)
            box(t,0,x+s*.049,y,0,.038,.181,.277)
            box(t,2,x+s*.072,y,.109,.017,.106,.019)
        hull(4,(.674,.523,.446),(2.89,.307,.277),(end,.087,.108))
        for k in range(8):
            y=-1.65+.223*k
            box(t,5,row(y,0,0)[1],y,.485-y*.038,.394,.153,.052)
        x=row(-3.83,0,0)[1]
        drive(x,-4.47,0,.409)
        if not cat:
            drive(.63*s,-4.37,0,.358)
            hull(5,(-3.67,.074,.125,.436),(-3.32,.06,.33,.741),(-1.91,.039,.127,.464))
        turret('gun',s*(.688 if cat else .809),-2.86,.505,.178)
        y=2.78
        x=row(y,0,0)[1]+s*.312
        frames(t,0,[(y-.5,x+s*.017,0,.169,.133),(y,x,0,.13,.121)])
        for z in (-.084,.084):rcs(t,(x+s*.078,y+.069,z),(s*.47,1,0),.076)
        for k in range(4):
            y=1+.36*k
            box(t,5,row(y,0,0)[1],y,.439-y*.059,.153,.289,.033)

def gantry():
    # A starboard repair berth with a cantilevered crane and offset port citadel.
    frames('bridge',5,[(-4.22,-.43,1.51,.45,.34),(-3.56,-.52,1.86,.704,.741),(-2.68,-.49,1.87,.69,.684),(-1.23,-.32,1.56,.53,.26)])
    frames('bridge',1,[(-3.85,-.54,2.42,.671,.289),(-3.13,-.54,2.61,.704,.436),(-2.29,-.54,2.35,.518,.26)])
    bridge(-.54,-3.16,3.012,.62)
    for k in range(9):
        box('bridge',0,-1.21,-3.65+.141*k,2.397,.092,.057,.549)
    t='starboard'
    for sign in [-1,1]:
        frames(t,5,[(-3.64,1.34,.83*sign,.56,.314),(-2.77,1.738,.93*sign,.914,.19),(.114,1.74,.94*sign,.86,.216),(1.015,1.278,.823*sign,.45,.24)])
        frames(t,1,[(-3.19,2.189,.967*sign,.302,.232),(-2.759,2.57,.96*sign,.23,.242),(-.024,2.48,.96*sign,.228,.201),(.478,2.08,.88*sign,.209,.198)])
        for k in range(11):
            y=-2.64+.247*k
            box(t,5,2.18,y,sign*1.164,.803,.167,.046)
            box(t,3,2.51,y,sign*.721,.109,.093,.027)
    for k in range(6):
        y=-2.87+.51*k
        for sign in (-1,1):
            pipe(t,5,(1.59,y,-.71*sign),(1.59,y+.51,.71*sign),.04)
    for y in [-2.782,-.174]:
        for z in [1.32,1.67]:
            pipe(t,2,(1.087,y,z),(3.36,y,z),.066)
        for k in range(8):
            x=1.09+.282*k
            pipe(t,2,(x,y,1.32+.35*(k%2)),(x+.282,y,1.67-.35*(k%2)),.039)
        box(t,5,3.178,y,1.26,.246,.263,.69)
        pipe(t,0,(3.18,y,.97),(3.18,y,.22),.023)
        box(t,2,3.18,y,.215,.126,.163,.18)
    pipe(t,5,(3.18,-2.78,1.62),(3.18,-.17,1.62),.068)

def axe():
    frames('core',0,[(-3.11,0,0,.73,.752),(-1.45,0,0,.963,1.07),(1.65,0,0,.752,.926),(3.96,0,0,1.096,1.73)])
    frames('gun',5,[(2.292,0,0,1.114,1.78),(3.463,0,0,1.092,2.65),(4.912,0,0,.673,2.186)])
    bridge(0,-.489,1.173,.527)
    for sign in [-1,1]:
        def blade(tag,m,*rows):frames(tag,m,[(y,0,sign*z,w,h) for y,z,w,h in rows],.43)
        blade('engine',5,(-5.09,1.614,.62,.48),(-3.27,1.402,.81,.56),(-1.35,1.106,.84,.414),(.87,.902,.67,.239))
        blade('engine',1,(-5.148,1.92,.67,.236),(-3.452,1.81,.898,.337),(-1.29,1.488,.76,.176))
        drive(0,-5.78,1.546*sign,.578)
        blade('gun',1,(1.301,1.379,.761,.483),(2.766,1.617,1.093,1.297),(4.35,1.619,1.023,1.622),(5.671,2.416,.416,.977))
        blade('gun',0,(4.871,.417,.541,.515),(5.324,.352,.403,.296))
        for s,t in [(-1,'port'),(1,'starboard')]:
            frames(t,1,[(1.84,.878*s,1.41*sign,.319,.775),(2.91,1.07*s,1.612*sign,.297,1.178),(4.035,.989*s,1.718*sign,.277,1.124)])
            frames(t,0,[(3.806,1.072*s,1.443*sign,.202,.493),(4.62,.935*s,1.449*sign,.153,.492)])
            for j in range(4):
                z=sign*(1.053+.26*j)
                for k in range(2):rcs(t,(s*(1.29-.123*k),4.161+.299*k,z),(s*.89,1,sign*.031),.112)
            for k in range(11):
                y=-4.707+k*.287
                z=sign*(1.22-.102*y)
                box(t,0,.819*s,y,z,.139,.243,.74)
                for j in range(3):box(t,2,.899*s,y+.062*j,z,.037,.029,.637)
            for k in range(5):
                y=-1.59+k*.584
                frames(t,5,[(y,.886*s,.578*sign,.262,.527),(y+.41,.916*s,.607*sign,.293,.578),(y+.545,.853*s,.607*sign,.222,.474)])
                for j in range(4):box(t,0,1.214*s,y+.089*j,.638*sign,.047,.046,.591)
                box(t,3,1.224*s,y+.33,.258*sign,.041,.09,.028)
            if sign>0:
                for y in [-1.141,.51]:turret(t,s*1.013,y,1.17,.213)
            label(t,4,1.374*s,3.061,sign*1.812,.229,'448',s)

def plating():
    # Clipped service plates, recessed locks and wear strips follow the actual loft.
    for s,t in [(-1,'port'),(1,'starboard')]:
        if name.startswith('salve'):
            if name=='salve':
                label(t,0,s*1.704,-1.272,.047,.165,'A-731',s)
                for i in range(5):
                    y=1.178+.252*i
                    x=1.385-.248*(y-1.15)
                    frames(t,4,[(y,s*x,0,.027,.257),(y+.221,s*(x-.055),0,.024,.241)],.27,False)
                    box(t,0,s*(x+.013),y+.091,.178,.026,.076,.032)
                    box(t,5,s*(x+.013),y+.091,-.184,.026,.097,.022)
                for k in range(6):
                    y=-3.613+.122*k
                    box('engine',0,s*1.28,y,.578-.039*(y+3.67),.482,.071,.028)
                for z in (-.208,.208):
                    pipe('engine',2,(s*1.822,-3.69,z),(s*1.804,-2.81,z),.022)
            for k in range(8):
                y=-1.52+k*.282
                if name=='salve':x=1.59-.083*(y+1)
                else:x=(1.19-.043*y if name=='salve-c' else 1.046-.245*y)+.55-.049*y-.051
                lathe(t,0,(s*(x+.121),y,.045),(s,0,0),[(0,.077),(.019,.084),(.035,.058)],10)
                box(t,3 if k==0 else 5,s*(x+.16),y,.045,.009,.043,.017)
        else:
            for side in (-1,1):
                if name=='ecarlate-c':
                    for k in range(9):
                        z=side*(.759+.234*k)
                        frames(t,1,[(4.87,s*.62,z,.174,.106),(5.09,s*.591,z,.149,.095)],.31,False)
                    continue
                for j in range(6):
                    y=1.95+j*.281
                    x=1.606-.023*(y-1.84)
                    for sign in (-1,1):
                        z=side*(1.058+sign*.255)
                        frames(t,1,[(y,s*x,z,.028,.096),(y+.247,s*(x-.006),z,.024,.093)],.31,False)
                        box(t,0,s*(x+.026),y+.069,z,.017,.084,.024)
                for k in range(6):
                    y=3.22+.224*k
                    z=side*(1.775-.126*(y-3.18))
                    frames(t,1,[(y,.468*s,z,.231,.044),(y+.204,.468*s,z-.026*side,.226,.041)],.29,False)
                    box(t,0,.45*s,y+.045,z+.041*side,.23,.04,.021)
                for j in range(7):
                    y=-3.18+j*.309
                    z=side*(1.71-.086*(y+3.42))
                    frames(t,5,[(y,s*.528,z,.176,.057),(y+.264,s*.528,z-.023*side,.176,.048)],.28,False)
                    box(t,0,.53*s,y+.133,z+.041*side,.205,.12,.02)

def export(name):
    batch={}
    for (tag,m,bevel),(vs,fs) in parts.items():
        mesh=bpy.data.meshes.new(tag);mesh.from_pydata(vs,[],fs)
        bm=bmesh.new();bm.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        if bevel:
            edges=[e for e in bm.edges if e.is_manifold and e.calc_face_angle()>.38]
            bmesh.ops.bevel(bm,geom=edges,offset=.014,segments=2,affect='EDGES',clamp_overlap=True)
        bm.to_mesh(mesh);bm.free()
        mesh.update();mesh.calc_loop_triangles()
        obj=bpy.data.objects.new(tag,mesh);bpy.context.collection.objects.link(obj)
        _,_,v,f=batch.setdefault((tag,m),[tag,m,[],[]])
        offset=len(v)//3
        v.extend(round(c,5) for p in mesh.vertices for c in p.co)
        f.extend(offset+i for tri in mesh.loop_triangles for i in tri.vertices)
    (out/(name+'.json')).write_text(json.dumps(list(batch.values()),separators=(',',':')))
    print(name,len(batch),sum(len(f)//3 for t,m,v,f in batch.values()),'triangles')
for name in ['salve','ecarlate','salve-b','salve-c','ecarlate-b','ecarlate-c']:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sockets[name]=[];parts.clear()
    if name=='salve':corvette()
    elif name.startswith('salve'):delta(name.endswith('-c'))
    elif name=='ecarlate-c':axe()
    else:cruiser()
    plating()
    export(name)
(out/'nozzles.js').write_text('// Generated by models/sillage/series.py. Local exit points, directions and radii.\nexport const nozzles='+json.dumps(sockets,indent=1)+'\n')
