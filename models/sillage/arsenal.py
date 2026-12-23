"""Rebuild one ship with Blender -P models/sillage/arsenal.py -- Bastide."""
import runpy, sys
from math import sin,cos,tau
from pathlib import Path
from mathutils import Vector
base=Path(__file__).resolve().parent
tools=runpy.run_path(str(base/'sections.py'))
bpy,sweep,axial=(tools[k] for k in ('bpy','sweep','axial'))
name=sys.argv[-1]
octagon=[(-1,.58),(-.67,1),(.67,1),(1,.58),(1,-.58),(.67,-1),(-.67,-1),(-1,-.58)]
circle=[(cos(i*tau/10),sin(i*tau/10)) for i in range(10)]

def hull(tag,m,rows,id=0,b=.004,well=(),shape=octagon):
    sweep(tag,axial(rows,shape),lambda j,i:m[j] if type(m)==list else m,
          lambda j,i:(.014,6) if j==1 and i in well else None,b,id)

def rail(m,a,c,r,id=0,tag='Conduite'):
    v=(Vector(a)-Vector(c)).normalized()
    x=v.orthogonal().normalized()
    y=v.cross(x)
    sweep(tag,[[Vector(p)+r*(u*x+w*y) for u,w in circle] for p in (a,c)],lambda j,i:m,bevel=0,plate=id)

def strip(m,x,y,z,l,w,h,id=0,tag='Bandeau'):
    hull(tag,m,[(u,y,z,w/2,h/2) for u in (x-l/2,x+l/2)],id,0,shape=[(-1,1),(1,1),(1,-1),(-1,-1)])

def shell(tag,s,id,m,a,b,well=(1,3,7)):
    rows=[]
    for f,k in ((.01,.92),(.12,1),(.88,1),(.99,.93)):
        x,y,z,w,h=[u+(v-u)*f for u,v in zip(a,b)]
        rows.append((x,s*y,z,k*w,k*h))
    hull(tag,[0,m,1],rows,id,.003,well)

def passage(openwork=False):
    for v in (-1,1):
        if not openwork:strip(0,.1,0,v*.21,3.04,.5,.065)
        else:
            hull('Poutre de nef',1,[(-1.35,0,v*.195,.3,.046),(-.32,0,v*.18,.28,.036),
                (.773,0,v*.169,.196,.03),(1.54,0,v*.132,.129,.024)])
            for j in range(10):
                strip(8,-1.19+j*.253,0,v*.237,.168,.026,.008)
        for s in (-1,1):
            strip(1,.1,s*.213,v*.165,3.04,.055,.048)
            for i in range(14):
                x=-1.29+i*.214
                strip(8 if i%3 else 9,x,s*.18,v*.156,.122,.016,.018)
                if v==1:strip(7,x,s*.226,0,.033,.039,.32)
        for i in range(12):strip(5,-1.25+i*.249,0,v*.176,.03,.35,.012)

def collar(s,span,r):
    for i in range(16):
        a=tau*i/16
        sweep('Flasque du cardan',[[(x,s*span+(d+.012*v)*cos(a+.18*u),(d+.012*v)*sin(a+.18*u))
               for u,v in octagon] for x,d in ((-1.36,r),(-1.28,r+.038),(-1.07,r+.056))],
               lambda j,k:5 if i%4==0 else (1 if j else 7),bevel=.001)

def island(x,y,z):
    for j,(w,h) in enumerate(((.184,.111),(.226,.046),(.136,.04))):
        hull('Passerelle', [1,3,7],[(x+a,y,z+h,w*k,h*k) for a,k in
            ((-w,.66),(-w*.8,1),(w*.75,1),(w*1.14,.6))])
        for s in (-1,1):
            strip(6,x,y+s*w,z+h,.32,.021,.054)
            for i in range(8):strip(8,x-.134+i*.038,y+s*(w+.012),z+h,.026,.008,.016)
        z+=2*h
        strip(1,x,y,z,2*w,2*w+.035,.018)
    for j in range(3):
        q=x-.09+.068*j
        rail(1,(q,y,z),(q,y,z+.125+.085*(j==1)),.007)
        strip(8,q,y,z+.125+.085*(j==1),.012,.012,.011)

def bastide():
    passage()
    for v in (-1,1):
        hull('Fronton',2,[(.62,0,v*.267,.51,.093),(1.4,0,v*.267,.55,.093),
                          (1.62,0,v*.235,.401,.06)],well=(1,5))
        strip(0,1.58,0,v*.229,.094,.36,.069)
        strip(8,1.628,0,v*.23,.007,.13,.01)
        strip(1,-.9,0,v*.265,.71,.83,.145)
    for s in (-1,1):
        collar(s,.61,.215)
        hull('Traverse',0,[(-1.24,s*.56,0,.31,.282),(-.58,s*.39,0,.23,.27),
                           (.57,s*.39,0,.23,.24),(1.59,s*.408,0,.204,.248)])
        stations=[(-1.22,.55,0,.34,.31),(-.94,.53,0,.36,.36),(-.53,.48,0,.32,.33),
                  (-.04,.36,0,.18,.18),(.55,.38,0,.19,.19),(1.04,.5,0,.33,.365),(1.62,.45,0,.264,.296)]
        for j in range(6):
            a,c=stations[j:j+2]
            id=s*(j+1)
            if j in (2,3):
                x,y=(-.55,-.02) if j==2 else (-.02,.58)
                strip(6,(x+y)/2,s*.607,0,y-x,.074,.116,id)
                for n in range(7):
                    strip(8,x+.041+n*.074,s*.646,0,.053,.012,.029,id)
                for v in (-1,1):
                    strip(1,(x+y)/2,s*.65,v*.062,y-x,.026,.022,id)
                    for n in range(2):
                        rail(7,(x+.27*n,s*.645,v*.061),(x+.27*(n+1),s*.645,v*.232),.017,id,'Treillis')
                    rail(5,(x,s*.58,v*.232),(y,s*.58,v*.232),.038,id)
                    rail(5,(x,s*.24,v*.268),(y,s*.24,v*.268),.027,id)
                    for n in (0,.26):
                        strip(7,x+n,s*.58,v*.23,.035,.126,.092,id)
                continue
            shell('Bastion',s,id,3 if j<2 else 2,a,c)
            if j==5:
                for q in (1.207,1.372):
                    hull('Chevron',4,[(q-.106,s*.496,.341,.231,.009),(q+.025,s*.512,.34,.226,.009)],id,0)
                    rail(4,(q-.11,s*.827,.18),(q+.056,s*.77,-.172),.043,id)
            if j==4:
                strip(3,.83,s*.764,0,.35,.128,.21,id)
                for n in range(7):strip(5,.702+n*.041,s*.83,0,.014,.017,.127,id)
        for q in (-.55,.55):
            for v in (-1,1):
                rail(5,(q,s*.58,v*.23),(q*1.46,s*.59,v*.31),.038)
        for v in (-1,1):
            strip(7,1.601,s*.328,v*.186,.05,.193,.055)
            strip(8,1.629,s*.334,v*.186,.009,.057,.021)
        hull('Encadrement',2,[(1.36,s*.4,0,.18,.24),(1.6,s*.38,0,.17,.22)])
    # Split the upper shield around the recessed transponder.
    strip(0,1.027,0,.365,.688,.472,.026)
    strip(3,1.018,0,.381,.597,.361,.013)
    for s in (-1,1):
        for j in range(6):
            rail(1,(-.53+j*.185,s*.17,.26),(-.345+j*.185,s*.373,.26),.018)
            rail(1,(-.53+j*.185,s*.373,.26),(-.345+j*.185,s*.17,.26),.018)
        for j in range(8):
            strip(8,-.443+j*.136,s*.079,.246,.083,.012,.014)
        for x in (.732,1.328):
            strip(1,x,s*.311,.366,.132,.131,.029)
            strip(6,x,s*.311,.382,.089,.092,.012)
            for i in range(4):strip(5,x-.033+i*.022,s*.311,.391,.009,.071,.008)
        strip(7,1.558,s*.458,.134,.137,.089,.068)
        strip(8,1.629,s*.458,.134,.006,.029,.017)
    for digit,cy in zip(('abcdg','bc','abdeg'),(-.107,0,.107)):
        for char,x,y,dx,dy in (('a',-.097,0,.023,.079),('d',.097,0,.023,.079),
                                ('g',0,0,.023,.079),('b',-.048,.033,.081,.017),
                                ('c',.048,.033,.081,.017),('e',.048,-.033,.081,.017),
                                ('f',-.048,-.033,.081,.017)):
            if char in digit:strip(2,1.02+x,cy+y,.391,dx,dy,.007,tag='Indicatif')
    island(-.852,-.345,.358)

def orque():
    # Elliptical sections meeting a single blunt cap. All dorsal tiles follow
    # the same curvature as the pressure vessel, including the ivory flashes.
    stations=[(-1.26,.27,.15,0),(-1.06,.5,.21,0),(-.74,.61,.255,.014),
              (-.32,.668,.286,.024),(.14,.66,.295,.018),(.54,.569,.266,.01),
              (.83,.478,.227,.006),(1.04,.384,.19,-.008),(1.28,.306,.16,-.024),
              (1.45,.235,.127,-.04),(1.57,.14,.088,-.051),(1.637,.059,.046,-.06),
              (1.65,.016,.018,-.064)]
    profile=[(cos(tau*i/32),sin(tau*i/32)) for i in range(32)]
    sweep('Carène monocoque',axial([(x,0,z,w,h) for x,w,h,z in stations],profile),
          lambda j,i:2 if 17<=i<=30 else 0 if i>15 or j<4 else 6,bevel=0)
    def station(x):
        for a,b in zip(stations,stations[1:]):
            if x<=b[0]:break
        return [v+(w-v)*(x-a[0])/(b[0]-a[0]) for v,w in zip(a,b)]
    for s in (-1,1):
        collar(s,.57,.239)
        hull('Selle du propulseur',0,[(-1.18,.56*s,0,.24,.23),(-.79,.43*s,0,.31,.248),(-.21,.35*s,0,.23,.197)])
        def tile(label,mat,id,steps,d):
            rings=[]
            for x,a,b in steps:
                _,w,h,z=station(x)
                rings.append([(x,s*(w+e)*cos(t),z+(h+e)*sin(t)) for e,order in
                   ((d,range(7)),(d-.022,range(6,-1,-1))) for t in (a+(b-a)*i/6 for i in order)])
            sweep(label,rings,lambda j,i:mat,bevel=.0015,plate=id)
        edges=[-1.11,-.832,-.511,-.109,.378,.791,1.467]
        for j in range(6):
            a,b=edges[j]+.006,edges[j+1]-.006
            xs=[a]+[r[0] for r in stations if a+.014<r[0]<b-.014]+[b]
            tile('Écaille dorsale',0 if j%2 else 6,s*(j+1),[(x,.076,1.536) for x in xs],.018)
            tile('Ventre ivoire',2,s*(j+1),[(x,-1.545,-.175) for x in xs],.012)
        tile('Virgule',2,6*s,[(.817,.62,.65),(.93,.39,.82),(1.04,.33,.84),(1.166,.35,.72),
                              (1.28,.336,.493),(1.362,.36,.38)],.026)
        for a in (-.98,-.49,-.13,.263):
            _,w,h,z=station(a)
            strip(6,a,s*w,.015,.182,.056,.073)
            for i in range(5):strip(9 if i==0 else 5,a-.064+i*.031,s*(w+.03),.02,.011,.014,.042)
        # Airfoil sections across the span, tapered with a drooping outer tip.
        rows=[(.42,.36,-.573,.026,.092),(.69,.195,-.66,0,.076),(.79,.051,-.74,-.034,.061),
              (.99,-.288,-.91,-.085,.045),(1.137,-.62,-1.14,-.138,.032),
              (1.245,-.96,-1.25,-.17,.022),(1.28,-1.222,-1.29,-.181,.009)]
        for a,b in zip(rows,rows[1:]):
            sweep('Hydrofoil', [[(l+(r-l)*u,s*y,z+v*h) for u,v in
                 ((0,0),(.09,.6),(.36,1),(.72,.63),(1,0),(.62,-.48),(.26,-.64))]
                 for y,l,r,z,h in (a,b)],lambda j,i:1 if i==0 else 0,bevel=.002)
        strip(8,-1.244,1.276*s,-.18,.053,.019,.016)
        rail(7,(.2,.65*s,.03),(-.35,.96*s,-.06),.019)
        for i in range(7):
            x=-.994+.043*i
            rail(1,(x,s*.49,.193),(x+.025,s*.67,.131),.016)
        strip(9,-.85,s*.708,.11,.14,.017,.013)
        for x in (-.35,-.1,.15,.4):
            _,w,h,z=station(x)
            for j in range(5):
                rail(1,(x+j*.029,s*w*.42,z+h*.97),(x-.041+j*.029,s*w*.75,z+h*.707),.011)
            strip(9,x+.051,s*w*.405,z+h*.981,.061,.013,.008)
    # Swept dorsal fin.
    for a,b in zip([(.195,.161,-.963,.082),(.37,-.389,-.997,.059),(.568,-.789,-1.12,.036)],
                   [(.37,-.389,-.997,.059),(.568,-.789,-1.12,.036),(.701,-1.205,-1.27,.011)]):
        sweep('Dérive',[[(l+(r-l)*u,v*w,z) for u,v in
              ((0,0),(.16,1),(.7,.61),(1,0),(.7,-.61),(.16,-1))] for z,l,r,w in (a,b)],
              lambda j,i:1 if i in (0,5) else 0,bevel=.002)
    strip(8,-1.243,0,.7,.073,.021,.012)
    hull('Épine',1,[(-1.184,0,.138,.051,.035),(-.863,0,.249,.082,.061),(.324,0,.275,.055,.048),(.683,0,.245,.023,.02)])

def cathedrale():
    passage(True)
    def spire(x,y,z,h):
        for r,l in ((.021,.45),(.012,.76),(.005,1)):
            rail(5,(x,y,z),(x,y,z+h*l),r,tag='Antenne')
        strip(8,x,y,z+h,.015,.013,.012)
    for s in (-1,1):
        collar(s,.73,.236)
        hull('Propulseur',0,[(-1.25,s*.73,0,.29,.28),(-.83,s*.69,0,.27,.325),(-.47,s*.47,0,.2,.238)])
        hull('Flanc de nef',0,[(-1.19,s*.328,0,.176,.281),(-.62,s*.397,0,.213,.292),(.54,s*.343,0,.16,.239),(1.6,s*.19,0,.065,.083)])
        stations=[(-1.26,.956,.045,.147,.207),(-.93,.918,.035,.206,.283),(-.52,.83,.05,.195,.242),
                  (-.24,.586,.014,.108,.122),(.37,.505,.005,.092,.093),(.966,.36,0,.089,.147),(1.78,.139,0,.016,.018)]
        for j in range(6):
            shell('Bouclier latéral',s,(j+1)*s,2,stations[j],stations[j+1],(1,) if j<5 else ())
        for t in (1,-1):
            rail(5,(-1.17,.399*s,.2*t),(-.35,.67*s,.139*t),.046)
            rail(1,(-1.16,.386*s,.163*t),(-1.16,.92*s,.137*t),.044)
        for q in (-.96,-.75,-.53):
            strip(1,q,s*.755,.33,.13,.115,.214)
        spire(-.894,.941*s,.29,.382)
        for j in range(15):
            strip(8,.63+j*.059,s*.206,.125,.032,.018,.021)
    # Rib sections are closed polygonal sweeps through a sequence of arches.
    # The clerestory lights sit behind the curved bronze framing.
    stations=[(.994,.294,.237),(.644,.337,.326),(.29,.384,.406),
              (-.038,.422,.501),(-.411,.495,.636),(-.805,.52,.814)]
    for j,((a,w,h),(b,W,H)) in enumerate(zip(stations,stations[1:])):
        hull('Galerie haute',0,[(b,0,.303,W*.65,.103),(a,0,.268,w*.63,.058)])
        for s in (-1,1):
            for m in range(6):
                f=(m+.5)/6
                q=a+(b-a)*f
                y=s*(w+(W-w)*f)*.675
                top=h+(H-h)*f
                strip(6,q,y,(top+.167)/2,.049,.051,top-.167)
                strip(8,q,y+s*.028,.23,.019,.012,.077)
                strip(5,q-.021,y+s*.029,(top+.175)/2,.008,.017,top-.175)
            rail(5,(a,s*w*.7,.172),(b,s*W*.7,.172),.014)
            # Swept outer rib and narrower inner return.
            for scale,mat in ((1,5),(.86,1)):
                rings=[]
                for i in range(13):
                    f=i/12
                    x=a+(b-a)*f
                    y=s*scale*(w*(1-f)+W*f)*(.95-.64*f**2)
                    z=.18+(H-.18)*sin(f*tau/4)**.77
                    rings.append([(x,y+.026*u,z+.025*v) for u,v in octagon])
                sweep('Arc rampant',rings,lambda k,i:mat,bevel=.002)
        for scale,m in ((1,5),(.88,1)):
            rings=[]
            for i in range(21):
                f=i*tau/40
                y=W*scale*cos(f)
                z=.117+(H-.117)*scale*sin(f)
                rings.append([(b+.023*u,y+.024*v*cos(f),z+.024*v*sin(f)) for u,v in octagon])
            sweep('Arc doubleau',rings,lambda k,i:m,bevel=.002)
        for s in (-1,1):
            # Lower arcade with a recessed luminous slit between each pair of piers.
            for i in range(4):
                x=a+(b-a)*(i+.5)/4
                y=s*((w+W)*.5+.01)
                strip(0,x,y,.223,.086,.051,.172)
                strip(8,x,y+s*.028,.196,.024,.009,.055)
                for side in (-1,1):
                    rail(5,(x+.034*side,y+s*.029,.165),(x+.034*side,y+s*.029,.242),.005)
                    rail(5,(x+.034*side,y+s*.029,.242),(x,y+s*.029,.275),.005)
            rail(7,(b,s*W,.144),(a,s*w,.144),.022)
            rail(5,(b,s*W,.314),(a,s*w,.314),.013)
        spire(b,0,H,.075+.017*j)
        strip(1,b,0,-.263,.084,.624,.086)
        strip(8,b,0,-.31,.038,.15,.014)
    hull('Tour de veille',[1,0,3],[(-1.24,0,.294,.084,.101),(-.949,0,.53,.224,.348),
                                 (-.824,0,.613,.177,.434),(-.467,0,.375,.104,.158)],well=(3,7))
    for s in (-1,1):
        for i in range(3):
            y=(.11+.094*i)*s
            rail(5,(-.85,y,.251),(-.85,y*.39,1.016-.119*i),.024)
            spire(-.85,y*.39,.944-.119*i,.227)
            rail(5,(-.47,y*1.94,.163),(-.824,y*.4,.974-.13*i),.024)
    for s in (-1,1):
        for i in range(5):
            x=-1.118+i*.121
            strip(1,x,s*.981,.28,.085,.157,.046)
            strip(6,x,s*.981,.307,.054,.107,.013)
            strip(8,x,s*.981,.317,.011,.078,.009)
        for i in range(6):
            z=.397+i*.085
            strip(5,-.836,s*(.226-.014*i),z,.139,.041,.016)
            strip(8,-.826,s*(.226-.014*i),z+.019,.084,.036,.011)
    spire(-.857,0,.975,.356)

{'Bastide':bastide,'Orque':orque,'Cathedrale':cathedrale}[name]()
concept=bpy.data.images.load(str(base.parents[1]/'labs/sillage/concepts'/(name.lower()+'.png')))
concept.use_fake_user=True
concept.pack()
concept.filepath='//../../labs/sillage/concepts/'+name.lower()+'.png'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(base/(name+'.blend')),compress=True)
runpy.run_path(str(base/'export.py'))
