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
    if not name.startswith('ecarlate'):bell(t,p,axis,r)

def bell(t,p,axis,r):
    for m,profile in [(0,[(-1.64,.86),(-1.1,1.08),(-.98,.97),(-.29,1.02),(-.1,.94),(-.1,.82),(-1,.47)]),
                      (5,[(-.29,1.01),(-.21,1.09),(0,1.05),(0,.91),(-.27,.83)]),
                      (2,[(-.64,.99),(-.56,1.05),(-.49,1.04)]),
                      (0,[(-.93,.44),(-.47,.65),(-.04,.89),(-.05,.82),(-.85,.32)])]:
        lathe(t,m,p,axis,[(r*l,r*w) for l,w in profile],16,cap=False)
def drive(x,y,z,r):
    engines.append((x,y,z,r))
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

            for k in range(5):box(t,5,s*.963,1.84+.271*k,side*1.571,.45,.205,.08)
            for x in [.65,.89]:
                pipe(t,2,(s*x,-3.55,side*1.39),(s*x,1.28,side*1.368),.029)
        for j in range(5):
            y=-3.04+j*.823
            for k in range(9):
                pipe(t,2 if k%4 else 5,(s*1.207,y+.074*k,-.413),(s*1.207,y+.074*k+.19,.42),.023)
            pipe(t,5,(s*1.31,y-.08,-.53),(s*1.31,y+.23,.53),.063)
            box(t,3,s*1.34,y,.382,.031,.087,.022)
        label(t,4,s*1.614,2.988,1.064,.226,'ECARLATE',s)
        label(t,4,s*1.614,2.904,-1.02,.244,'448',s)
    frames('bridge',5,[(-3.45,0,1.43,.59,.429),(-2.119,0,1.71,.671,.386),(-1.53,0,1.6,.46,.274),(.391,0,1.28,.27,.12)])
    if name=='ecarlate-b':gantry()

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
    mast(-.54,-3.16,3.291,.752)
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
    frames('core',0,[(-3.11,0,0,.73,.752),(-1.45,0,0,.963,1.07),(1.65,0,0,.752,.926),(3.21,0,0,.543,1.39)])
    blade_bow()
    bridge(0,-.489,1.173,.527)
    for sign in [-1,1]:
        def blade(tag,m,*rows):frames(tag,m,[(y,0,sign*z,w,h) for y,z,w,h in rows],.43)
        blade('engine',5,(-5.09,1.614,.62,.48),(-3.27,1.402,.81,.56),(-1.35,1.106,.84,.414),(.87,.902,.67,.239))
        blade('engine',1,(-5.148,1.92,.67,.236),(-3.452,1.81,.898,.337),(-1.29,1.488,.76,.176))
        drive(0,-5.78,1.546*sign,.578)
        for s,t in [(-1,'port'),(1,'starboard')]:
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

def plating():
    # Clipped service plates, recessed locks and wear strips follow the actual loft.
    for s,t in [(-1,'port'),(1,'starboard')]:
        if name.startswith('salve'):
            if name=='salve':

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

def truss(t,a,b,c,d,r,n):
    # Two chords and alternating diagonal webs along a tapered frame.
    a,b,c,d=map(Vector,(a,b,c,d))
    pipe(t,5,a,b,r);pipe(t,5,c,d,r)
    for k in range(n):
        p,q=a.lerp(b,k/n),c.lerp(d,k/n)
        u,v=a.lerp(b,(k+1)/n),c.lerp(d,(k+1)/n)
        pipe(t,5,p if k%2 else q,v if k%2 else u,r*.72)
        if k%2==0:pipe(t,0,p,q,r*.7)

def mechanics():
    salve=name.startswith('salve')
    # Ribbed collars, external coolant feed and bolted radial clamps.
    for x,y,z,r in engines:
        for i in range(4):
            a=.28+i*.19
            lathe('engine',5 if i!=2 else 2,(x,y,z),(0,1,0),
                  [(r*a,.973*r),(r*(a+.028),1.043*r),(r*(a+.072),1.033*r),(r*(a+.095),.96*r)],24,False)
        for i in range(8):
            a=tau*(i+.5)/8
            def radial(k,l):return x+k*r*cos(a),y+l*r,z+k*r*sin(a)
            pipe('engine',5,radial(1.038,.16),radial(1.17,1.39),r*.071)
            pipe('engine',2,radial(1.09,.79),radial(1.22,1.63),r*.034)
            lathe('engine',0,radial(1.149,1.17),(0,1,0),[(0,.11*r),(.43*r,.11*r)],8)
    for s,t in [(-1,'port'),(1,'starboard')]:
        if salve:
            # Missile breeches with individual iris rims, sliding doors and runners.
            def track(y):
                if name=='salve':return 1.59-.083*(y+1)
                return (1.19-.043*y if name=='salve-c' else 1.046-.245*y)+.55-.049*y-.051
            for j in range(8):
                y=-1.52+.282*j
                x=track(y)
                lathe(t,5,(s*(x+.132),y,.045),(s,0,0),[(0,.121),(.028,.115),(.035,.087),(.006,.078)],12,False)
                for k in [-1,1]:
                    box(t,2,s*(x+.164),y+.097*k,.043,.039,.037,.057)
                box(t,5,s*(x+.148),y,-.18,.083,.192,.069)
                box(t,0,s*(x+.19),y,-.18,.014,.128,.03)
                if j%3==0:box(t,3,s*(x+.2),y,-.18,.017,.041,.013)
            for sign in (-1,1):
                for z in [.249,.308]:
                    pipe(t,5,(s*(track(-1.73)+.165),-1.73,z*sign),(s*(track(.81)+.165),.81,z*sign),.029)
                for k in range(4):
                    y=-1.74+.621*k
                    def door(q,h):return q,s*(track(q)+.137),sign*(.318+h),.064,.092+h
                    frames(t,4,[door(y,.013),door(y+.084,.038),door(y+.515,.021),door(y+.59,0)],.41)
                    for j in range(3):
                        q=y+.169+.084*j
                        box(t,0,s*(track(q)+.203),q,.341*sign,.016,.045,.089)
            if name=='salve':
                truss(t,(s*.644,-1.69,.45),(s*1.24,-3.39,.453),(s*1.29,-1.69,.453),(s*1.67,-3.39,.41),.039,6)
                for i in range(3):
                    x=s*(.88+.113*i)
                    pipe(t,2,(x,-1.57,.412),(x,-2.62,.45),.02)
                for j in range(3):
                    y=-3.694+j*.29
                    frames('engine',5,[(y,s*1.79,0,.094,.355),(y+.12,s*1.828,0,.099,.399),(y+.24,s*1.786,0,.095,.35)])
                    for k in range(6):box('engine',0,s*1.931,y+.12,-.227+.089*k,.027,.128,.042)
                for k in range(2):
                    y=2.58+.31*k
                    frames(t,1,[(y,s*.568,.212,.224,.153),(y+.119,s*.539,.198,.219,.156)],.57)
                    pipe(t,5,(s*.84,y,.209),(s*.738,y+.39,.177),.033)
            elif name=='salve-c':
                for z in [-.11,.11]:
                    truss(t,(s*.593,-1.47,z),(s*.816,2.4,z),(s*.21,-1.42,z),(s*.627,2.43,z),.028,9)
            else:
                truss(t,(s*.63,-3.91,.413),(s*.39,.3,.422),(s*1.52,-3.91,.49),(s*.739,.3,.429),.035,9)
            continue
        if name=='ecarlate-c':
            for sign in [-1,1]:
                truss(t,(s*.951,-4.95,sign*1.31),(s*.95,-1.63,sign*.969),
                      (s*.951,-4.95,sign*2.091),(s*.95,-1.63,sign*1.746),.05,6)
            continue
        for sign in [-1,1]:
            def skin(m,*rows):frames(t,m,[(y,s*x,z*sign,w,h) for y,x,z,w,h in rows],.37)
            # Stepped gallery with a recessed black channel, armored lip and inverted ventral mount.
            skin(0,(-2.87,1.366,1.13,.14,.268),(-1.32,1.325,1.088,.291,.298),(1.54,1.343,1.07,.277,.251))
            skin(5,(-3.71,.89,1.16,.22,.212),(-2.61,1.29,1.314,.32,.249),(-1.31,1.357,1.41,.335,.207),(.966,1.32,1.382,.309,.139),(1.711,1.124,1.474,.237,.207))
            skin(5,(-3.41,1.09,.616,.266,.24),(-2.58,1.394,.642,.274,.211),(-.83,1.426,.586,.287,.192),(.981,1.422,.58,.227,.157),(1.763,1.237,.548,.224,.189))
            skin(1,(.807,1.224,.761,.243,.177),(1.627,1.44,.933,.259,.471),(2.837,1.311,.881,.228,.329))
            for j in range(6):
                y=-3.18+j*.42
                skin(5,(y,1.452,.972,.224,.253),(y+.28,1.476,.998,.262,.312),(y+.39,1.47,.982,.239,.29))
                for k in range(3):
                    box(t,0,s*1.742,y+.11+.074*k,sign*.984,.035,.037,.327)
                box(t,3,s*1.751,y+.211,sign*.779,.04,.063,.021)
            for y in [-.451,.47]:
                # Two barrels, mantlet, recoil sleeves and inspection sight.
                skin(5,(y-.364,1.579,.897,.212,.089),(y+.296,1.589,.891,.246,.086))
                lathe(t,0,(s*1.688,y,sign*.956),(0,0,sign),[(0,.247),(.086,.237)],12)
                skin(4,(y-.282,1.649,1.091,.131,.118),(y-.104,1.689,1.126,.21,.173),(y+.186,1.716,1.105,.157,.114))
                for k in (-1,1):
                    lathe(t,0,(s*(1.723+.088*k),y,sign*1.109),(0,1,0),[(.11,.073),(.311,.068),(.34,.042),(.621,.041),(.636,.056),(.738,.056),(.739,.029),(.668,.028)],10,False)
                box(t,5,s*1.894,y-.079,sign*1.126,.059,.172,.12)
                box(t,3,s*1.927,y-.02,sign*1.147,.018,.036,.023)
            for k in range(4):
                y=-3.17+k
                truss(t,(s*1.398,y,.045*sign),(s*1.398,y+.318,.452*sign),
                      (s*1.398,y+.134,.045*sign),(s*1.398,y+.451,.452*sign),.036,3)
                for j in range(3):box(t,3,s*1.516,y+.41+j*.117,sign*.441,.027,.074,.022)
            for k in range(2):
                z=sign*(.477+.953*k)
                truss('engine',(s*.469,-4.991,z-.296),(s*1.273,-3.389,z-.312),
                      (s*.469,-4.991,z+.296),(s*1.273,-3.389,z+.312),.058,4)
                for j in range(2):
                    pipe('engine',2,(s*.483,-4.956,z+.101*j),(s*1.121,-3.282,z+.101*j),.031)
            for j in range(3):
                y=-2.56+j*.784
                skin(5,(y,.779,1.456,.393,.173),(y+.471,.809,1.529,.412,.194),(y+.727,.804,1.434,.376,.159))
                for k in range(4):box(t,0,s*.827,y+.193+k*.083,1.706*sign,.374,.043,.05)
            # Lips project past the six nozzles, leaving their mouths exposed.
            skin(1,(3.351,1.321,1.438,.318,.142),(4.537,1.283,1.389,.257,.117),(5.317,.95,1.252,.153,.079))
            skin(1,(3.294,1.319,.621,.293,.177),(4.493,1.317,.618,.244,.079),(5.345,.957,.591,.16,.089))
            for j in range(2):
                skin(4,(2.12+.157*j,1.634,1.05,.023,.174),(2.18+.157*j,1.63,1.05,.023,.174))
            for j in range(8):
                y=1.784+j*.286
                box(t,5,s*1.19,y,sign*.275,.074,.202,.191)
                box(t,2,s*1.237,y,sign*.271,.039,.148,.029)
    if name=='ecarlate':
        frames('bridge',5,[(-3.31,0,1.987,.468,.351),(-2.716,0,2.158,.514,.418),(-2.074,0,1.924,.363,.331)])
        mast(0,-2.785,2.896,.768)
        for s in [-1,1]:
            for k in range(6):
                box('bridge',0,s*.501,-3.059+.132*k,2.295,.113,.083,.256)
                box('bridge',3,s*.56,-3.059+.132*k,2.379,.019,.042,.023)

def insignia():
    for s,t in [(-1,'port'),(1,'starboard')]:
        if name.startswith('salve'):
            # Sloping identification plate follows the sweep of each shoulder.
            cat=name=='salve-c'
            def chine(y):
                if name=='salve':return 1.385-.248*(y-1.15)
                return (1.19-.043*y if cat else 1.046-.245*y)+.523-.097*(y-.674)
            def band(a,b,z,h,m):
                frames(t,m,[(q,s*(chine(q)+.028),z,.059,h) for q in [a,b]],.3,False)
            band(1.22,2.273,0,.129,4)
            for y in [1.226,2.223]:band(y,y+.046,-.158,.02,5)
            start=len(parts[(t,0,False)][0])
            label(t,0,0,1.746,.004,.191,name[-1].upper()+'-731' if '-' in name else 'A-731',s)
            verts=parts[(t,0,False)][0]
            for i in range(start,len(verts)):
                x,y,z=verts[i]
                verts[i]=(s*(chine(y)+.092),y,z)
            # Inspection rails, cable clips and a flush optical blister.
            for k in range(2):
                a=2.36+k*.163
                band(a,a+.096,0,.176,1)
            if name=='salve':
                for z in [-.143,.143]:
                    pipe(t,5,(s*1.013,2.61,z),(s*.738,3.456,z),.024)
                    pipe(t,0,(s*.738,3.456,z),(s*.676,4.063,z),.024)
                frames(t,0,[(2.82,s*.909,.021,.078,.115),(3.29,s*.778,.021,.081,.099),(3.71,s*.674,.02,.062,.047)])
                for j in range(4):
                    box(t,3 if j==0 else 5,s*(.973-.035*j),2.938+j*.115,.023,.064,.052,.095)
            continue
        if name=='ecarlate-c':
            for k in [-1,1]:
                for j in range(5):
                    y=-4.95+j*.661
                    box(t,5,s*.963,y,k*(1.194-.102*y),.142,.092,.843)
            continue
        for sign in (-1,1):
            # Layered brow, recessed rangefinders and a leading sacrificial shoe.
            for j in range(3):
                y=4.94+.242*j
                x=1.28-.398*(y-4.64)
                frames(t,1,[(y,s*x,sign*.877,.106,.315),(y+.214,s*(x-.087),sign*.858,.096,.292)],.32)
                for k in range(2):
                    box(t,0,s*(x+.074),y+.074,sign*(.758+k*.268),.086,.072,.077)
            for j in range(3):
                x=s*(.096+j*.182)
                box('gun',0,x,5.699,sign*.781,.159,.059,.685)
                box('gun',1,x,5.727,sign*.81,.147,.053,.545)
                box('gun',5,x,5.744,sign*.49,.134,.05,.063)
                box('gun',3,x,5.769,sign*.49,.044,.013,.021)
            for j in range(4):
                box(t,3,s*(1.536-.026*j),4.013+.089*j,sign*1.261,.047,.034,.019)
            for j in range(7):
                box('gun',5,s*.677,4.141+.223*j,.196*sign,.126,.162,.061)
            for j in range(9):
                y=-3.48+j*.439
                frames(t,5,[(y,s*1.343,sign*1.464,.196,.087),(y+.331,s*1.313,sign*1.472,.259,.126)],.37,False)
                box(t,2 if j==5 else 0,s*1.463,y+.204,sign*1.595,.092,.071,.019)
        for k in range(5):
            y=-3.371+k*.244
            box('bridge',5,s*.59,y,1.83,.237,.181,.336)
            box('bridge',3,s*.715,y,1.89,.019,.081,.022)

def command():
    if name.startswith('salve'):return
    if name=='ecarlate-c':
        for s,t in [(-1,'port'),(1,'starboard')]:
            for i in range(5):
                y=-2.87+i*.236
                frames(t,5,[(y,s*.814,0,.085,.761),(y+.183,s*.859,0,.117,.709)],.26,False)
                for k in range(5):box(t,0,s*.967,y+.11,-.48+.241*k,.037,.089,.148)
        return
    # Deep axial slot with an armoured breech and narrow rails. The gun stays
    # with the central module while the cheeks separate in section view.
    frames('gun',1,[(1.62,0,0,1.151,.491),(2.369,0,0,1.439,.583),(3.711,0,0,1.411,.522),(4.013,0,0,1.209,.394)])
    for s,t in [(-1,'port'),(1,'starboard')]:
        for k in range(4):
            y=2.197+.422*k
            frames('gun',1,[(y,s*1.362,0,.096,.441),(y+.381,s*1.384,0,.098,.438)],.18)
            for sign in (-1,1):
                box('gun',0,s*1.479,y+.22,.321*sign,.022,.253,.057)
                box('gun',2,s*1.495,y+.143,.321*sign,.019,.058,.021)
        for sign in (-1,1):
            frames(t,1,[(3.614,s*1.234,.379*sign,.266,.221),(4.306,s*1.162,.342*sign,.273,.197),(5.586,s*.774,.31*sign,.177,.152)],.3)
            for j in range(8):
                box('gun',2 if j==1 else 5,s*.963,3.983+.183*j,sign*.156,.154,.093,.092)
            box('gun',3,s*1.188,4.013,.061*sign,.053,.043,.071)
        for k in range(7):
            y=-3.178+.427*k
            frames(t,5,[(y,s*1.536,.612,.205,.117),(y+.36,s*1.531,.641,.186,.166)],.3,False)
            box(t,0,s*1.742,y+.161,.664,.033,.179,.046)
        # Bridge buttresses and cable trunks.
        frames('bridge',5,[(-3.64,s*.421,1.619,.243,.315),(-3.145,s*.53,1.962,.224,.426),(-2.486,s*.555,1.913,.207,.344),(-1.338,s*.471,1.588,.204,.195)])
        for k in range(3):
            y=-3.098+.232*k
            pipe('bridge',5,(s*.492,y,2.383),(s*.907,y+.203,1.521),.053)
            pipe('bridge',2,(s*.548,y,2.264),(s*.937,y+.271,1.515),.019)
    x,y,z=(-.54,-3.16,3.012) if name=='ecarlate-b' else (0,-2.785,2.559)
    frames('bridge',5,[(y-.642,x,z-.083,.447,.174),(y-.266,x,z+.044,.674,.207),(y+.392,x,z+.027,.662,.191),(y+.88,x,z-.238,.329,.127)])
    frames('bridge',0,[(y-.641,x,z+.17,.451,.084),(y-.318,x,z+.224,.682,.086),(y+.53,x,z+.218,.603,.078)])
    frames('bridge',5,[(y-.58,x,z+.286,.48,.07),(y-.207,x,z+.331,.71,.051),(y+.562,x,z+.306,.636,.062)])
    for s in [-1,1]:
        for k in range(8):
            box('bridge',3,x+s*(.683-k*.009),y-.279+.112*k,z+.232,.036,.058,.036)
        mast(x+s*.311,y-.12,z+.317,.427)
        for k in range(3):
            box('bridge',5,x+s*.691,y-.131+k*.198,z+.042,.122,.163,.173)

def corvette_deck():
    # The long access troughs follow each variant's sheer. Their exposed supply
    # lines disappear under segmented shields as they approach the bow.
    twin=name=='salve-c'
    wedge=name=='salve-b'
    for s,t in [(-1,'port'),(1,'starboard')]:
        def station(y):
            if twin or wedge:
                return (1.19-.043*y if twin else 1.046-.245*y),.493-.074*y
            return .939-.131*y,.534-.064*y
        def rail(y,dx,z,w,h):
            x,top=station(y)
            return y,s*(x+dx),top+z,w,h
        frames(t,0,[rail(.213,0,-.045,.189,.064),rail(1.42,0,-.013,.181,.052),rail(2.777,0,-.016,.134,.042),rail(3.233,0,-.022,.083,.061)])
        for k in (-1,1):
            for j in range(2):
                start=rail(.343,k*.069+j*.034,.026,.1,.1)
                end=rail(2.885,k*.056+j*.034,.045,.1,.1)
                pipe(t,2 if j else 5,(start[1],start[0],start[2]),(end[1],end[0],end[2]),.019)
            frames(t,4,[rail(.201,.194*k,-.039,.054,.096),rail(1.2,.174*k,.012,.057,.068),rail(2.762,.13*k,.029,.045,.051),rail(3.319,.072*k,-.046,.029,.052)],.39)
        for j in range(8):
            y=.347+j*.311
            w=.216-.019*y
            if j in [1,2,6]:
                frames(t,1 if j<3 else 4,[rail(y,0,.053,w,.044),rail(y+.247,0,.064,w-.008,.034)],.45)
            else:
                frames(t,5,[rail(y,0,.029,w,.04),rail(y+.053,0,.029,w,.043)],.28,False)
            if j==4:
                _,x,z,_,_=rail(y,0,.091,.1,.1)
                box(t,3,x,y,z,.097,.022,.017)
        for j in range(6):
            y=-1.582+.281*j
            x,top=station(y)
            if not (wedge or twin):
                x=1.159-.047*y;top=.494
            frames(t,4,[(y,s*x,top,.207,.04),(y+.217,s*x,top-.004,.195,.034)],.44,False)
            for k in range(3):
                box(t,0,s*x,y+.043+.061*k,top+.036,.272,.031,.011)
        if not (wedge or twin):
            for j in range(3):
                y=1.016+j*.558
                frames('core',4,[(y,s*.187,.595-.065*(y-1.42),.144,.046),(y+.497,s*.18,.556-.065*(y-1.42),.129,.042)],.37)
                for k in range(3):
                    box('core',5,s*.199,y+.118+.08*k,.624-.065*(y-1.42)-.006*k,.137,.041,.018)
        # Recessed belly fairings, radiator blades and ballast lines.
        for j in range(4):
            y=-1.69+j*.421
            x,top=station(y)
            if not (wedge or twin):
                x=1.159-.047*y;top=.47
            frames(t,5,[(y,s*x,-top+.013,.229,.072),(y+.366,s*x,-top+.029,.218,.074)],.34,False)
            for k in range(4):box(t,0,s*x,y+.058+.076*k,-top-.056,.303,.043,.039)
    y=-2.16 if wedge or twin else -.18
    for s in [-1,1]:
        frames('bridge',5,[(y-.427,s*.274,.566,.123,.068),(y-.19,s*.406,.581,.121,.112),(y+.24,s*.389,.573,.082,.061)])
        for j in range(3):
            box('bridge',3,s*.478,y-.211+.086*j,.642,.03,.046,.023)
    for k in range(3):
        box('bridge',5,0,y+.021+k*.084,.676,.46,.057,.032)

def blade_bow():
    # Plate lofts across X. The continuous leading edge sweeps back towards
    # the keel, independent of the width and rake of the propulsion spine.
    def cheek(t,m,x1,x2,outline):
        surface(t,m,[[(x,y,z) for y,z in outline] for x in (x1,x2)],bevel=True)
    cheek('gun',0,-.483,.483,[(5.39,3.46),(3.68,3.14),(2.93,2.38),(2.55,-1.69),(3.81,-3.18),(4.27,-3.41)])
    cheek('gun',5,-.51,.51,[(5.43,3.5),(5.15,3.34),(4.04,-3.38),(4.31,-3.53)])
    for s,t in [(-1,'port'),(1,'starboard')]:
        cheek(t,1,s*.45,s*.636,[(5.237,3.42),(3.88,3.13),(3.52,2.18),(3.21,-2.16),(4.112,-3.353)])
        cheek(t,1,s*.48,s*.719,[(3.84,3.109),(2.821,2.214),(2.939,-1.91),(3.62,-2.711)])
        cheek(t,5,s*.51,s*.818,[(2.916,2.31),(1.6,1.34),(1.69,-1.33),(3.19,-2.331)])
        for k in range(13):
            z=-3.11+k*.5
            y=4.637+.164*z
            cheek(t,1,s*.621,s*.686,[(y,z),(y+.075,z+.467),(y-.569,z+.437),(y-.581,z+.04)])
            box(t,0,s*.693,y-.146,z+.123,.019,.106,.051)
            box('gun',2,s*.498,y+.216,z+.093,.04,.12,.046)
        for k in range(2):
            y=4.41-.214*k
            cheek(t,4,s*.682,s*.707,[(y,2.12),(y+.122,2.12),(y-.127,2.687),(y-.249,2.687)])
        for sign in (-1,1):
            box(t,0,s*.822,2.622,sign*1.229,.128,.721,.94)
            for k in range(3):
                for j in range(2):
                    rcs(t,(s*(1.008-j*.081),2.564+j*.292,sign*(.923+k*.287)),(s*.91,1,sign*.096),.119)
            for j in range(6):
                z=sign*(1.374+j*.119)
                box(t,2,s*.829,2.17+j*.103,z,.054,.21,.044)
            pipe(t,5,(s*.842,1.63,sign*1.13),(s*.838,3.009,sign*2.274),.051)
        for k in range(5):
            y=1.491+.245*k
            frames(t,5,[(y,s*.814,0,.137,.661),(y+.204,s*.847,0,.131,.732)],.22,False)
            box(t,3,s*.983,y+.083,.561,.024,.052,.026)
        label(t,4,s*.754,3.606,.1,.154,'448',s)

def profile(x,y,z):
    # Loft stations for the two axial cruisers. Pinch the shoulders ahead
    # of the magazine and clip the tip at the upper and lower chines.
    if name=='ecarlate-c':
        if y<1.5:
            return Vector((x*.819,y-max(0,-y-1)*.137,z*.873))
        return Vector((x*.819,y,z*(.873+.127*min(1,(y-1.5)/1.2))))
    b=name=='ecarlate-b'
    shoulder=max(0,min(1,(y-.65)/3.2))
    nose=max(0,min(1,(y-4.68)/1.06))
    beam=.813-(.247 if b else .132)*shoulder-.19*nose
    depth=.793-(.331 if b else .073)*shoulder-(.071 if b else .042)*nose
    rake=(-.091 if b else .028)*max(y-1,0)
    cut=(.46 if b else .377)*abs(z-.16 if b else abs(z)-.63)
    return Vector((x*beam,y*1.107-cut*nose,rake+z*depth))

def form_cruiser():
    if name!='ecarlate-c':
        for s in (-1,1):
            # Solid bevel closing the two forward jaws.
            for k in (-1,1):
                frames('gun',1,[(5.254,s*.618,k*.792,.429,.601),
                               (5.616,s*.527,k*.769,.361,.572),
                               (5.788,s*.433,k*.721,.26,.289)],.27)
                for j in range(3):
                    z=k*(.491+.204*j)
                    box('gun',5,s*.691,5.719,z,.089,.08,.07)
    for vs,_ in parts.values():
        vs[:]=[profile(*p) for p in vs]
    for row in sockets[name]:
        p=Vector(row[1:4]);d=Vector(row[4:7])
        axis=(profile(*(p+d*.01))-profile(*p)).normalized()
        point=profile(*p)
        # Keep round bells, even where the support plate is swept or tapered.
        # The same final exit coordinates drive the exhaust shader.
        r=row[7]*{'ecarlate':.761,'ecarlate-b':.497,'ecarlate-c':.977}[name]
        point.x+=.028 if point.x>0 else -.028
        bell(row[0],point,axis,r)
        row[1:]=[round(c,5) for c in (*point,*axis,r)]

def machinery():
    for x,y,z,r in engines:
        if name in ('ecarlate','ecarlate-b'):
            # Projecting, stepped skirt with exposed bolted seams.
            for k in range(3):
                q=y-.378+.134*k
                lathe('engine',5 if k!=1 else 0,(x,q,z),(0,1,0),
                      [(0,r*.976),(.031,r*1.004),(.124,r*.967),(.159,r*.945),(.159,r*.862),(0,r*.878)],24,False)
            for k in range(12):
                a=tau*k/12
                pipe('engine',5,(x+r*cos(a),y-.345,z+r*sin(a)),(x+r*.98*cos(a),y+.081,z+r*.98*sin(a)),.015)
        # Segmented inner heat shield, fuel manifolds and injector ring.
        for j in range(12):
            a=tau*j/12
            loops=[]
            for l,w in [(.03,.89),(.34,.779),(.91,.462)]:
                loops.append([(x+r*(w+dw)*cos(a+da),y+l*r,z+r*(w+dw)*sin(a+da))
                    for dw,da in [(0,-.239),(0,.239),(-.048,.239),(-.048,-.239)]])
            surface('engine',2 if j%4==0 else 5,loops)
        for k in range(2):
            lathe('engine',2 if k else 0,(x,y+.933*r,z),(0,1,0),
                [(0,r*(.492-.094*k)),(.04*r,r*(.418-.091*k))],24,False)
    for s,t in [(-1,'port'),(1,'starboard')]:
        if name.startswith('salve'):
            # Slide actuators, locks and outer covers in different positions.
            def track(y):
                if name=='salve':return 1.59-.083*(y+1)
                return (1.19-.043*y if name=='salve-c' else 1.046-.245*y)+.55-.049*y-.051
            for k in range(8):
                y=-1.52+k*.282
                x=s*(track(y)+.184)
                for j in (-1,1):
                    pipe(t,2,(x,y+j*.104,.097),(x,y+j*.104,.288),.013)
                    pipe(t,5,(x,y+j*.104,.171),(x,y+j*.104,.256),.024)
                if k in ([0,1,7] if name=='salve' else [0,5,6]):
                    frames(t,4,[(q,s*(track(q)+.197),.024,.033,.243) for q in (y-.13,y+.13)],.36,False)
                    box(t,0,s*(track(y)+.232),y,-.112,.034,.153,.037)
                    for j in range(3):box(t,1,s*(track(y)+.234),y-.064+j*.058,.168,.026,.031,.062)
                else:
                    for j in (-1,1):
                        box(t,5,x,y+j*.118,-.056,.036,.027,.093)
            for j in range(2):
                start,end=(-2.61,-3.76) if name=='salve' else (-2.77,-3.76)
                x=1.28 if name=='salve' else 1.33 if name=='salve-c' else 1.86
                pipe('engine',2,(s*(x+.224+j*.071),start,.531),(s*(x+.224+j*.071),end,.473),.024)
            for k in range(7):
                x=1.28 if name=='salve' else 1.33 if name=='salve-c' else 1.86
                y=-3.721+k*.136
                box('engine',5,s*x,y,.555,.33,.083,.073)
                box('engine',0,s*x,y,.591,.208,.043,.018)
            continue
        if name=='ecarlate-c':continue
        # Service lighting behind the armor lips and radiator crossbeams.
        for k in range(4):
            y=-3.091+k*.99
            box(t,0,s*1.368,y+.39,0,.134,.627,.767)
            for j in range(9):
                pipe(t,2,(s*1.446,y+.064*j,-.362),(s*1.446,y+.141+.064*j,.361),.016)
            for sign in [-1,1]:
                for j in range(3):box(t,3,s*1.539,y+.089+j*.106,sign*.428,.056,.046,.026)
            pipe(t,5,(s*1.515,y-.068,-.421),(s*1.515,y+.21,.421),.048)
        for sign in (-1,1):
            for y in (-.451,.47):
                for k in (-1,1):
                    lathe(t,5,(s*(1.723+.088*k),y,sign*1.109),(0,1,0),
                        [(.29,.081),(.38,.083),(.41,.058),(.53,.053)],10,False)
                box(t,0,s*1.872,y-.081,sign*1.224,.052,.12,.042)
                pipe(t,2,(s*1.894,y-.136,sign*1.046),(s*1.894,y+.127,sign*1.046),.014)
            for k in range(3):
                y=-3.736+.51*k
                frames(t,5,[(y,s*1.367,sign*.912,.226,.504),(y+.397,s*1.523,sign*.955,.302,.493)],.34,False)
                for j in range(4):box(t,0,s*1.818,y+.356,sign*(.783+j*.106),.048,.085,.044)
                box(t,3,s*1.835,y+.381,sign*1.246,.027,.07,.029)
            for k in range(4):
                y=1.49+.379*k
                box(t,0,s*1.255,y,sign*1.572,.283,.316,.083)
                for j in range(5):box(t,5,s*1.255,y-.103+j*.051,sign*1.632,.276,.029,.064)
    if name=='ecarlate-b':
        # A service launch cradled between the dock spars.
        t='starboard'
        frames(t,4,[(-2.51,2.379,-.414,.204,.167),(-2.11,2.44,-.346,.307,.214),(-1.184,2.464,-.329,.328,.237),(-.523,2.418,-.394,.138,.102)])
        frames(t,5,[(-1.786,2.487,-.201,.198,.107),(-1.37,2.484,-.118,.187,.134),(-.831,2.455,-.29,.156,.095)])
        for k in range(4):
            box(t,3,2.691,-1.584+k*.131,-.126,.051,.056,.029)
        for y in (-2.294,-.986):
            box(t,2,2.415,y,-.663,.692,.096,.244)
            pipe(t,2,(2.745,y,-.71),(2.86,y,-.164),.039)
        for j in range(10):
            y=-2.66+.23*j
            box(t,2,2.834,y,.864,.114,.131,.098)
            pipe(t,5,(2.82,y,.99),(2.82,y+.106,1.26),.023)


def service_port(t,p,d,r):
    # Recessed docking hatch with keyways, annular seals and a locking bar.
    for m,shape in [(0,[(0,1.08),(.09,1.13),(.16,1.04),(.16,.76)]),
                    (5,[(.13,1.04),(.24,.98),(.25,.83),(.11,.76)]),
                    (2,[(.129,.801),(.168,.793),(.167,.706)]),
                    (5,[(.12,.695),(.17,.61)])]:
        lathe(t,m,p,d,[(u*r,v*r) for u,v in shape],16,cap=m==5 and len(shape)==2)
    a=Vector(d).orthogonal().normalized()
    b=a.cross(Vector(d))
    for j in range(8):
        v=tau*j/8
        pos=Vector(p)+r*(Vector(d)*.22+.902*(a*cos(v)+b*sin(v)))
        lathe(t,3 if j==0 else 0,pos,d,[(0,.068*r),(.052*r,.068*r)],6)
    c=Vector(p)+Vector(d)*(.182*r)
    pipe(t,0,c-a*r*.48,c+a*r*.48,r*.069)

def fittings():
    # Thermal expansion gaps in the ceramic stator, with offset inner seams.
    for x,y,z,r in engines:
        for j in range(12):
            a=tau*(j+.5)/12
            def wall(angle,q,h):return x+r*q*cos(angle),y+r*h,z+r*q*sin(angle)
            pipe('engine',0,wall(a,.842,.061),wall(a,.411,.928),r*.026)
            pipe('engine',2,wall(a+.07,.845,.084),wall(a+.07,.709,.325),r*.013)
            lathe('engine',5,wall(a,.962,-.015),(0,1,0),[(0,r*.036),(.077*r,r*.037)],6)
    for s,t in [(-1,'port'),(1,'starboard')]:
        if name.startswith('salve'):
            # Magazine spine with dual bus lines, saddles and a ventral actuator.
            def track(y):
                if name=='salve':return 1.59-.083*(y+1)
                return (1.19-.043*y if name=='salve-c' else 1.046-.245*y)+.55-.049*y-.051
            for z in (-.287,-.257):
                pipe(t,2,(s*(track(-1.688)+.214),-1.688,z),(s*(track(.69)+.214),.69,z),.012)
            for k in range(9):
                y=-1.659+.282*k
                x=s*(track(y)+.21)
                box(t,5,x,y,-.273,.069,.038,.09)
                box(t,0,x+s*.041,y,-.268,.021,.022,.042)
                if k%2==0:
                    box(t,3,x,y,.253,.061,.041,.013)
            y=-3.137
            x=1.28 if name=='salve' else 1.325 if name=='salve-c' else 1.81
            service_port('engine',(s*x,y,.574),(0,0,1),.213)
            for j in range(4):
                y=-3.624+.294*j
                for direction in [-1,1]:
                    box('engine',5,s*x+direction*.3,y,.509,.071,.148,.073)
            if name=='salve':
                # Continuous diagonal paint and chamfered shoulder, above the exposed struts.
                for k in range(2):
                    y=-2.056+.237*k
                    surface(t,1,[[(s*u,q,z) for u,q in [(.764,y),(1.386,y+.516),(1.386,y+.664),(.764,y+.148)]] for z in [.37,.503]])
                for i in range(4):
                    y=-2.918+i*.21
                    pipe(t,5,(s*.968,y,.247),(s*1.29,y+.12,.452),.029)
            elif name=='salve-c':
                # Interrupted bridge over the open slot between the tapered bows.
                truss(t,(s*.55,-1.286,.282),(s*.984,-.67,.323),(s*.75,-1.529,.29),(s*1.089,-.99,.332),.026,5)
            else:
                frames(t,5,[(-3.78,s*1.16,.411,.141,.104),(-3.33,s*1.077,.476,.16,.115),(-1.366,s*.67,.444,.074,.065)])
            continue
        if name=='ecarlate-c':
            for j in range(3):
                service_port(t,(s*.959,-2.61+.366*j,0),(s,0,0),.142)
            for sign in (-1,1):
                for j in range(8):
                    y=-4.913+.399*j
                    z=sign*(1.569-.11*y)
                    box(t,0,s*.899,y,z,.152,.261,.071)
                    box(t,3,s*.983,y,z,.034,.057,.024)
            continue
        # The upper and lower housings have visible bearing caps, hydraulic
        # hoses and cable bridges across the two return ducts.
        for sign in [-1,1]:
            for y in (-.451,.47):
                service_port(t,(s*1.907,y-.056,sign*1.102),(s,0,0),.093)
                for k in range(2):
                    z=sign*(1.003+.138*k)
                    pipe(t,2,(s*1.567,y-.364,z),(s*1.834,y-.264,z),.018)
                    pipe(t,2,(s*1.834,y-.264,z),(s*1.864,y-.114,z),.018)
            for y in [-3.34,-2.856,-2.371]:
                service_port(t,(s*1.813,y,sign*.948),(s,0,0),.128)
            for j in range(6):
                y=.986+j*.399
                box(t,5,s*.682,y,sign*1.724,.191,.262,.074)
                box(t,0,s*.69,y,sign*1.765,.114,.179,.037)
                for k in range(2):
                    box(t,2,s*.695,y-.042+.084*k,sign*1.784,.094,.027,.014)
            for j in range(5):
                y=1.84+j*.379
                box(t,0,s*1.584,y,sign*.585,.042,.237,.066)
                box(t,2,s*1.612,y,sign*.588,.017,.103,.015)

def second_series(variant):
    """Numbered rail cruisers. Hull stations in Y, half-beam, top and bottom."""
    low=variant=='b'
    fan=variant=='c'
    stations={
        'a':[(-4.75,.618,.974,-.977),(-3.39,.908,1.119,-1.03),(-1.88,.89,1.039,-1.009),
             (1.34,.813,1.13,-1.188),(3.13,.782,1.376,-1.51),(5.96,.586,1.795,-1.91)],
        'b':[(-4.81,.61,.898,-.822),(-3.17,.943,1.051,-1.022),(-.89,.927,1.034,-1.041),
             (1.69,.874,.946,-.965),(3.12,.776,.819,-.996),(5.97,.514,.571,-1.264)],
        'c':[(-3.94,.449,.601,-.578),(-2.817,.617,.718,-.655),(-.126,.767,1.195,-1.04),
             (1.27,.862,1.681,-1.237),(3.71,.78,2.273,-1.918),(5.864,.541,2.769,-2.61)]
    }[variant]
    def at(y):
        for a,b in zip(stations,stations[1:]):
            if y<=b[0]:break
        u=(y-a[0])/(b[0]-a[0])
        return [v+u*(w-v) for v,w in zip(a[1:],b[1:])]
    def point(y,side,h,over=0):
        w,top,bottom=at(y)
        return (side*(w+over),y,h*(top if h>=0 else -bottom))
    # Recessed load-bearing core and layered vertical launch rail.
    frames('core',0,[(y,0,(a+b)*.5,w,(a-b)*.5) for y,w,a,b in stations],.372)
    tip=stations[-1][0]
    for s,t in [(-1,'port'),(1,'starboard')]:
        def armour(m,y,q,a,b,depth,thick=.093,slant=0):
            outline=[(y,a),(q,a),(q+slant,b),(y+slant,b)]
            surface(t,m,[[point(v,s,h,d) for v,h in outline] for d in (depth-thick,depth)],bevel=True)
        for k in (-1,1):
            # Faceted sloped glacis between the flat flank and the spine.
            for j,(a,b) in enumerate(zip(stations,stations[1:])):
                start,end=a[0]+.018,b[0]-.018
                paint=1 if (fan and j==4 or not fan and j>=3 and (not low or k>0)) else 5
                rolls=[]
                for y in (start,end):
                    rolls.append([point(y,s*x,k*z,d) for x,z,d in
                                [(1,.597,.028),(1,.631,.129),(.54,1.021,.029),(.08,1.038,.017),(.08,.897,0),(.501,.873,0)]])
                surface(t,paint,rolls,bevel=True)
        if fan:
            # Splayed bow with a long dorsal pick. Deep vertical machinery wells.
            for j in range(10):
                y=-3.43+j*.873
                for sign in (-1,1):
                    armour(1 if j in [7,9] else 5,y,y+.837,.17*sign,.68*sign,.167,.216,.041)
                armour(0,y,y+.84,-.169,.169,.072,.126)
                for k in range(6):
                    q=y+.081+k*.129
                    pipe(t,5,point(q,s,-.21,.13),point(q+.029,s,.21,.13),.028)
                if j in [2,3,5,6]:
                    armour(0,y+.112,y+.677,-.68,.185,.217,.092)
                    for k in range(5):
                        q=y+.178+k*.101
                        pipe(t,5,point(q,s,-.661,.246),point(q,s,.14,.246),.029)
                    for k in range(3):
                        box(t,3,*point(y+.238+.108*k,s,-.557,.286),.027,.049,.026)
            armour(5,2.94,4.353,.117,.752,.267,.147)
            armour(1,4.379,5.723,-.77,.779,.226,.229)
            armour(4,.97,1.382,.215,.732,.244,.124)
            armour(4,-.876,-.524,.288,.659,.202,.111)
        else:
            # Ventilation slots between the stepped sheer strakes.
            for j in range(8):
                y=-4.321+j*.833
                armour(0,y,y+.807,-.461,.167,.112,.166)
                for k in range(9):
                    q=y+.049+k*.083
                    pipe(t,5,point(q,s,-.398,.139),point(q+.126,s,.091,.139),.027)
                armour(5,y,y+.773,-.713,-.347,.243,.239,.138)
                armour(5,y,y+.792,.083,.664,.236,.241,.108)
                armour(0,y+.071,y+.633,.549,.61,.251,.04)
                for k in range(3):
                    box(t,3,*point(y+.122+k*.105,s,.511,.254),.037,.04,.019)
                    box(t,2,*point(y+.181+k*.082,s,-.494,.251),.026,.028,.064)
                if j in (0,1,4,5):
                    armour(5,y+.168,y+.79,-.025,.298,.301,.154,.086)
                    service_port(t,point(y+.542,s,.106,.302),(s,0,0),.089)
            for j in range(4):
                y=2.291+.852*j
                armour(1,y,y+.827,.082,.703,.209,.242,.11)
                armour(1 if not low else 5,y,y+.827,-.691,.066,.15,.187,.116)
                for k in range(3):
                    box(t,0,*point(y+.636,s,.191+k*.147,.226),.038,.089,.057)
                for k in range(2):
                    box(t,2,*point(y+.227+k*.128,s,-.47,.172),.056,.05,.043)
            armour(1,2.693,4.79,.069,.655,.276,.157,.087)
            armour(4,2.486,3.54,-.857,-.603,.192,.25,.338)
        # Overlapping strip armour, fairleads and illuminated maintenance
        # channels. Two different stations carry the ivory identification band.
        if not fan:
            for j in range(7):
                y=-4.164+j*.913
                level=.457 if j%3==0 else .599
                armour(0,y,y+.836,level-.113,level+.031,.274,.111,.023)
                armour(5,y+.084,y+.927,level,level+.234,.312,.219,.152)
                armour(5,y+.137,y+.812,-.714,-.526,.316,.242,.11)
                for k in range(4):
                    q=y+.197+k*.151
                    box(t,3 if k!=1 else 2,*point(q,s,level-.043,.292),.037,.033,.014)
                    box(t,0,*point(q,s,-.615,.322),.02,.079,.053)
                if j%2==0:
                    armour(5,y-.163,y+.231,-.366,.169,.357,.236,.13)
                    for k in range(4):
                        box(t,0,*point(y+.101,s,-.277+.097*k,.361),.032,.137,.029)
            for k in range(2):
                start=(1.571 if low else -2.184)+k*.373
                armour(4,start,start+.35,-.181 if low else .13,.733,.36,.158,.138)
            for j in range(4):
                y=2.258+j*.856
                armour(1,y,y+.792,.706,.833,-.014,.158,.071)
                for k in range(2):
                    q=y+.244+.197*k
                    box(t,0,*point(q,s,.624,.235),.018,.126,.038)
                    box(t,2,*point(q,s,.624,.249),.017,.046,.017)
            if low:
                armour(5,2.351,5.641,-.656,-.118,.215,.247,.28)
                armour(0,2.394,4.677,-.101,.065,.258,.169,.112)
                for k in range(13):
                    q=2.544+.154*k
                    box(t,2,*point(q,s,-.041,.272),.024,.029,.063)
                frames(t,5,[(-2.51,.839*s,-.6,.274,.298),(-1.716,.896*s,-.904,.29,.514),
                             (.071,.821*s,-.867,.328,.408),(.831,.723*s,-.696,.223,.201)])
            else:
                for k in range(3):
                    y=-1.173+k*.955
                    frames(t,5,[(y,.513*s,-.853,.269,.211),(y+.654,.561*s,-.965,.324,.22),
                                (y+.904,.573*s,-.872,.237,.147)],.34,False)
            for j in range(3):
                z=(j-1)*.716
                for k in range(4):
                    y=-5.764+.31*k
                    lathe('engine',5,(s*.452,y,z),(0,1,0),[(0,.342),(.032,.372),(.072,.372),(.085,.336)],16,False)
                pipe('engine',2,(s*.794,-5.549,z+.061),(s*.961,-4.143,z+.161),.021)
                for u in (-1,1):
                    pipe('engine',5,(s*.789,-5.623,z+.161*u),(s*.93,-4.493,z+.199*u),.029)
        else:
            for k in range(6):
                y=-2.119+.764*k
                armour(5,y,y+.612,.61,.774,.206,.239,.133)
                armour(5,y+.078,y+.687,-.727,-.589,.189,.231,.093)
                for j in range(4):
                    box(t,0,*point(y+.152+j*.11,s,.681,.216),.024,.041,.086)
                box(t,3,*point(y+.213,s,-.602,.199),.021,.067,.017)
            for k in range(3):
                y=2.616+.414*k
                armour(5,y,y+.287,-.428,.084,.269,.188,.021)
                for j in range(5):box(t,0,*point(y+.154,s,-.371+j*.069,.277),.026,.167,.051)
        # Painted hull number follows the local panel taper.
        start=len(parts.setdefault((t,4,False),([],[]))[0])
        label(t,4,0,3.681,.858 if fan else .288 if low else .49,
              .536 if fan else .52 if low else .649,'0'+str('abc'.index(variant)+1),s)
        vertices=parts[(t,4,False)][0]
        for j in range(start,len(vertices)):
            _,y,z=vertices[j]
            vertices[j]=(s*(at(y)[0]+(.282 if fan else .292)),y,z)
        for k in [-1,1]:
            # Twin vertical pockets with a recessed reaction bell and brass lock.
            z=.187*k
            armour(0,4.963,5.619,z-.094,z+.094,.251,.148)
            for j in range(2):
                y=5.164+j*.274
                p=point(y,s,z,.314)
                r=.132 if fan else .101 if low else .124
                rcs(t,p,(s*.979,.611,.029*k),r)
                box(t,3,*point(y,s,z+.078,.267),.021,.046,.023)
            for j in range(4):
                q=1.097+j*.836
                pipe(t,5,point(q,s,.616*k,.221),point(q+.823,s,.616*k,.221),.036)
        # Inner and outer rail lips, with clear muzzle gap visible head on.
        frames('gun',5,[(tip-.327,s*.502,0,.209,at(tip)[1]*.792),
                        (tip-.058,s*.391,0,.176,at(tip)[1]*.987),
                        (tip+.069,s*.257,0,.152,at(tip)[1]*.96)],.118)
        for j in range(12):
            q=-.863+j*.149
            box('gun',2,s*.128,tip+.079,at(tip)[1]*q,.031,.045,.147)
            box('gun',0,s*.269,tip+.076,at(tip)[1]*q,.162,.042,.084)
        # Engine banks and dorsal guns.
        for j in ([-1,1] if fan else [-1,0,1]):
            z=j*(.804 if fan else .716)
            x=.452*s
            if fan:
                frames('engine',5,[(-5.952,x,z,.388,.385),(-5.243,x,z,.437,.472),
                   (-4.213,x,z*.784,.368,.343),(-2.957,x,z*.597,.365,.325)])
                frames('engine',1,[(-5.968,x,z,.383,.405),(-5.674,x,z,.419,.43)])
                drive(x,-6.29,z,.329)
            else:
                drive(x,-6.12,z,.332)
                for y,m,r in [(-5.731,0,.332),(-5.432,5,.351),(-5.111,1,.364),(-4.791,5,.377)]:
                    lathe('engine',m,(x,y,z),(0,1,0),[(0,r),(.028,r*1.04),(.249,r*1.04),(.318,r)],16)
                frames('engine',5,[(-4.677,x,z,.37,.391),(-4.28,x,z,.482,.448),(-3.529,x,z,.388,.341)])
            for k in range(5):
                y=-5.533+.241*k
                box('engine',0,s*.839,y,z,.096,.121,.422)
                box('engine',2,s*.891,y,z,.031,.027,.341)
            truss(t,(s*.81,-4.779,z-.17),(s*1.027,-3.35,z*.801-.18),
                  (s*.81,-4.779,z+.17),(s*1.027,-3.35,z*.801+.18),.027,5)
        for y in ([.812,1.937] if not fan else [-1.814,-.899]):
            turret('gun',s*.436,y,at(y)[1]*.943,.207)
    y=-3.074 if not fan else -2.937
    h=1.169 if fan else 2.147 if low else 1.854
    frames('bridge',5,[(y-1.144,0,h*.591,.584,h*.211),(y-.432,0,h*.758,.636,h*.283),
          (y+.179,0,h*.756,.562,h*.256),(y+1.037,0,h*.627,.474,h*.153),(y+1.942,0,h*.55,.316,.111)])
    for k in range(3):
        bridge(0,y+.412*k,h-.213*k,.593-.055*k)
    for s in [-1,1]:
        mast(s*.334,y-.064,h+.098,.39 if fan else .67)
        for k in range(3):
            q=y-.971+k*.359
            frames('bridge',5,[(q,.522*s,h*.693,.115,.208),(q+.176,.574*s,h*.778,.171,.218),
                               (q+.305,.539*s,h*.751,.122,.179)],.37,False)
            box('bridge',0,s*.735,q+.163,h*.782,.057,.142,.112)
            box('bridge',3,s*.77,q+.163,h*.795,.023,.064,.023)
        for j in range(6):
            box('bridge',0,s*.604,y-.637+.14*j,h*.816,.097,.113,.296)
            box('bridge',3,s*.654,y-.637+.14*j,h*.861,.021,.061,.033)
    # Shear is applied to every plate and nozzle location together. Rebuild
    # circular bells in that final frame instead of flattening their throats.
    def sweep(x,y,z):
        f=max(0,min(1,(y-1.139)/4.716))
        return Vector((x,y+f*z*(.431 if low else .279 if fan else -.041),z))
    for vs,_ in parts.values():vs[:]=[sweep(*p) for p in vs]
    for row in sockets[name]:
        p=Vector(row[1:4]);axis=Vector(row[4:7])
        q=sweep(*p);d=(sweep(*(p+axis*.01))-q).normalized()
        row[1:7]=[round(c,6) for c in (*q,*d)]
        bell(row[0],q,d,row[7])

def occlusion(batch):
    # Bake short-range ambient visibility once. A byte per vertex travels with each detachable module.
    from mathutils.bvhtree import BVHTree
    from base64 import b64encode
    points=[];triangles=[]
    for _,_,v,f in batch.values():
        start=len(points)
        points.extend(Vector(v[i:i+3]) for i in range(0,len(v),3))
        triangles.extend(tuple(start+j for j in f[i:i+3]) for i in range(0,len(f),3))
    tree=BVHTree.FromPolygons(points,triangles,all_triangles=True)
    directions=[]
    for i in range(26):
        z=(i+.5)/13-1
        radius=(1-z*z)**.5
        directions.append(Vector((radius*cos(i*2.39996),radius*sin(i*2.39996),z)))
    normals=[Vector((0,0,0)) for p in points]
    for i,j,k in triangles:
        n=(points[j]-points[i]).cross(points[k]-points[i]).normalized()
        for a in (i,j,k):normals[a]+=n
    values=bytearray()
    for p,n in zip(points,normals):
        n.normalize()
        origin=p+.008*n
        blocked=0
        for d in directions:
            weight=n.dot(d)
            if weight<=0:continue
            depth=tree.ray_cast(origin,d,.48)[3]
            if depth!=None:blocked+=weight*(1-depth/.48)
        values.append(round(255*max(.17,1-blocked/6.5)))
    start=0
    for row in batch.values():
        end=start+len(row[2])//3
        row.append(b64encode(values[start:end]).decode())
        start=end

def export(name):
    batch={}
    edges_by_part={}
    for (tag,m,bevel),(vs,fs) in parts.items():
        mesh=bpy.data.meshes.new(tag);mesh.from_pydata(vs,[],fs)
        bm=bmesh.new();bm.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        worn=set()
        if bevel:
            edges=[e for e in bm.edges if e.is_manifold and e.calc_face_angle()>.38]
            result=bmesh.ops.bevel(bm,geom=edges,offset=.018,segments=2,affect='EDGES',clamp_overlap=True)
            bevel_faces=set(result['faces'])
            bm.verts.index_update()
            worn={v.index for v in result['verts'] if v.is_valid and all(f in bevel_faces for f in v.link_faces)}
        bm.to_mesh(mesh);bm.free()
        mesh.update();mesh.calc_loop_triangles()
        obj=bpy.data.objects.new(tag,mesh);bpy.context.collection.objects.link(obj)
        _,_,v,f=batch.setdefault((tag,m),[tag,m,[],[]])
        edges_by_part.setdefault((tag,m),bytearray()).extend(255 if p.index in worn else 0 for p in mesh.vertices)
        offset=len(v)//3
        v.extend(round(c,5) for p in mesh.vertices for c in p.co)
        f.extend(offset+i for tri in mesh.loop_triangles for i in tri.vertices)
    occlusion(batch)
    from base64 import b64encode
    for key,row in batch.items():row.append(b64encode(edges_by_part[key]).decode())
    (out/(name+'.json')).write_text(json.dumps(list(batch.values()),separators=(',',':')))
    print(name,len(batch),sum(len(f)//3 for t,m,v,f,ao,edge in batch.values()),'triangles')
for name in ['salve','salve-b','salve-c','ecarlate','ecarlate-b','ecarlate-c','ecarlate-ii-a','ecarlate-ii-b','ecarlate-ii-c']:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    engines=[]
    sockets[name]=[];parts.clear()
    if name.startswith('ecarlate-ii-'):
        second_series(name[-1])
    else:
        if name=='salve':corvette()
        elif name.startswith('salve'):delta(name.endswith('-c'))
        elif name=='ecarlate-c':axe()
        else:cruiser()
        plating()
        mechanics()
        insignia()
        command()
        if name.startswith('salve'):corvette_deck()
        machinery()
        fittings()
        if name.startswith('ecarlate'):form_cruiser()
    export(name)
(out/'nozzles.js').write_text('// Generated by models/sillage/series.py. Local exit points, directions and radii.\nexport const nozzles='+json.dumps(sockets,indent=1)+'\n')
