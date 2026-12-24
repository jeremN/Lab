"""blender -b -t 4 --python-exit-code 1 -P models/epreuves/portraits.py -- mica 400 1
Second portrait: rune. Local +Z up, front faces -Y.
"""
import sys,struct
from pathlib import Path
exec(Path('models/alcove/quartier.py').read_text().split('# The meadow')[0])
b.context.preferences.filepaths.save_version=0
name=sys.argv[-3]
rune=name=='rune'
outline='281e32';skin='ffe2c9';blush='fa988a';chalk='fff6df';night='303047';charcoal='212236';bronze='f6aa47'
tint='e74c36' if rune else 'd7c841'
shade='913149' if rune else '678339'
hair='502548' if rune else 'ffc36c'
hair2='8f3151' if rune else 'ed7952'
shine='ee6671' if rune else 'fff0a3'
jade='51e1d4'
def tube(pts,r,c):
    for p,q in zip(pts,pts[1:]):bar(p,q,r,c,1,7)
def loft(rows,c,n=32,fold=0):
    vs=[];fs=[]
    for i,(z,x,y,w,d) in enumerate(rows):
        for j in range(n):
            t=tau*j/n
            f=1+fold*(cos(8*t+i*.18)+.41*sin(11*t-i*.4))
            vs.append((x+w*sin(t)*f,y-d*cos(t)*f,z))
            k=i*n+j;l=i*n+(j+1)%n
            if i:fs.append([k-n,l-n,l,k])
    fs+=[list(reversed(range(n))),list(range(len(vs)-n,len(vs)))]
    return obj(mesh('Patron',vs,fs,c,True))
def band(z,x,y,w,d,h,c,n=32,fold=0):
    loft([(z-h/2,x,y,w,d),(z+h/2,x,y,w,d)],c,n,fold)
def strand(points,width,c,side=False):
    vs=[];fs=[]
    for i in range(13):
        t=i/12;u=1-t
        x,y,z=sum((Vector(p)*a for p,a in zip(points,[u**3,3*t*u*u,3*t*t*u,t**3])),Vector())
        f=width*(.03+(1-t**3)**.68*(.42+.58*sin(pi*t)**.48))
        for j in range(8):
            a=tau*j/8
            dx,dy=f*cos(a),f*.42*sin(a)
            if side:dx,dy=dy,dx
            vs.append((x+dx,y+dy,z));k=i*8+j;l=i*8+(j+1)%8
            if i:fs.append([k-8,l-8,l,k])
    obj(mesh('Mèche',vs,fs,c,True))
def gem(x,y,z,c,r):
    dot(x,y,z,r,.046,r,bronze)
    dot(x,y-.033,z,r*.72,.033,r*.72,c)
    dot(x-.019,y-.063,z+.021,.012,.008,.012,chalk)
headStart=set(sc.objects)
exec((base/'anatomie.py').read_text())
if rune:cyl(0,0,3.728,.139,.388,skin)
else:loft([(3.55,0,.03,.225,.184),(3.68,0,.01,.144,.144),(3.826,0,.008,.148,.154),(3.931,0,.014,.19,.181)],skin,24)
list(sc.collection.objects)[-1]['neck']=1
# Dessin sur la surface réelle du visage. Les couches sont très proches
# pour conserver une ligne continue en vue rasante.
def decal(name,c,points,faces,depth):
    vs=[]
    for x,z in points:
        p=head.ray_cast(Vector((x,-1,z)),Vector((0,1,0)))[0]
        if p is None:raise ValueError((x,z))
        vs.append((x,p.y-.00215*depth,z))
    o=obj(mesh(name,vs,faces,c,True))
    o['pose']=pose
    return o
def ribbon(c,lower,upper,depth,n=22):
    pts=[];fs=[]
    for j in range(n+1):
        t=j/n
        # Plusieurs rangées suivent le bombé des joues et du menton.
        a,b=lower(t),upper(t)
        rows=5 if c in ('fffaf4','62293c','ed807c') else 2
        for k in range(rows+1):
            pts.append(tuple(x+(y-x)*k/rows for x,y in zip(a,b)))
            q=len(pts)-1
            if j and k:fs.append((q-rows-2,q-1,q,q-rows-1))
    return decal('Trait',c,pts,fs,depth)
def ellipse(x,z,w,h,c,depth):
    ribbon(c,lambda t:(x+w*cos(pi*t),z-h*sin(pi*t)),lambda t:(x+w*cos(pi*t),z+h*sin(pi*t)),depth,18)
def look(s,pose):
    x=.215*s
    z=4.172
    fierce=pose==2
    wide=pose==3
    laugh=pose==4
    def X(t):return x+s*.244*(t-.5)
    def lid(t):
        return z+((.043 if fierce else .054) if not wide else .098)*sin(pi*t)**.74+(.094 if fierce else .024)*(t-.48)+(.016 if wide else 0)
    def low(t):return z-(.05 if fierce else .062)*sin(pi*t)**.8-.008+.026*t
    if not laugh:
        ribbon('fffaf4',lambda t:(X(t),min(lid(t),low(t))),lambda t:(X(t),lid(t)),2)
        # Disque de l'iris découpé par les deux paupières
        def iris(dx,dz,w,h,c,depth):
            def point(t,sign):
                u=dx+w*cos(t*pi)
                a=.5+u/.244
                return x+s*u,min(lid(a),max(low(a),z+dz+sign*h*sin(pi*t)))
            ribbon(c,lambda t:point(t,-1),lambda t:point(t,1),depth)
        if not rune:
            ribbon('a66155',lambda t:(X(.16+t*.75),lid(.16+t*.75)+.049),lambda t:(X(.16+t*.75),lid(.16+t*.75)+.049+.006*sin(pi*t)),3)
        k=.78 if wide else (.81 if rune else .79)
        off=-.019 if fierce else -.011+(.019*s if pose==1 else 0)
        iris(off,.007,.084*k,.108*k,outline,3)
        iris(off,.004,.073*k,.098*k,'177a89' if rune else '8455c1',4)
        iris(off,-.034,.066*k,.052*k,'5dfde4' if rune else 'cf9ffb',5)
        iris(off,.022,.038*k,.075*k,outline,6)
        iris(off,.064,.071*k,.043*k,'25344b' if rune else '453069',7)
        if not rune:
            for j in range(5):
                a=(j-2)*.49
                iris(off+.052*sin(a),-.051*cos(a),.004,.006,'ffe0ce',8)
        iris(off-s*.038,.042,.022,.024,'ffffff',8)
        iris(off+s*.028,-.034,.011,.012,'fffbd9',8)
        ribbon(outline,lambda t:(X(t),lid(t)-.006),lambda t:(X(t),lid(t)+.005+.021*sin(t*pi*.77)),9)
        ribbon('754156',lambda t:(X(t*.53+.46),low(t*.53+.46)-.008*t),lambda t:(X(t*.53+.46),low(t*.53+.46)),8)
        for j in range(2):
            a=.85+j*.094
            ribbon(outline,lambda t:(X(a)+s*.053*t,lid(a)+.045*t),lambda t:(X(a)+s*.053*t,lid(a)+.024+.021*t),10,6)
    else:
        def curve(t):return z+.048*sin(pi*t)+.019*t
        ribbon(outline,lambda t:(X(t),curve(t)),lambda t:(X(t),curve(t)+.026*sin(pi*t)**.4),7)
        for i in range(2):
            ribbon(outline,lambda t:(X(.96)+s*.034*t,curve(.96)+.026*(1-i*2)*t),lambda t:(X(.96)+s*.034*t,curve(.96)+.014*(1-t)+.026*(1-i*2)*t),8,5)
    def brow(t):
        return (.022*s if pose==2 else 0)+[0,4.327,4.31,4.384,4.309][pose]+.029*sin(pi*t)+[0,.01,.111,-.053,-.018][pose]*(t-.5)
    ribbon('593146' if rune else '985638',lambda t:(X(t),brow(t)),lambda t:(X(t),brow(t)+.022*(1-t)**.52),4)
    for i in range(4):
        u=.236+.023*i
        ribbon('f29786',lambda t:(s*(u+.013*t),4.043+.025*t),lambda t:(s*(u+.013*t+.005),4.043+.025*t),2,3)
def mouth(pose):
    width=([0,.076,.085,.061,.118] if rune else [0,.081,.107,.079,.122])[pose]
    def u(t):return width*(2*t-1)
    if pose==1:
        ellipse(0,3.936,.041,.009,'f9b196',1)
        ribbon('994554',lambda t:(u(t),3.955+.093*(t-.45)**2),lambda t:(u(t),3.955+.093*(t-.45)**2+.012*sin(pi*t)**.35),3)
        return
    if not rune and pose==2:
        def teeth(t):return 3.949+.032*t+.012*sin(pi*t)
        ribbon(outline,lambda t:(u(t),teeth(t)-.049*sin(pi*t)**.48),lambda t:(u(t),teeth(t)+.01*sin(pi*t)),3)
        ribbon(chalk,lambda t:(u(t),teeth(t)-.039*sin(pi*t)**.65),lambda t:(u(t),teeth(t)-.003),4)
        return
    def lip(t):return 3.998+[0,0,.033,.024,-.023][pose]*sin(pi*t)+(.022*t if rune and pose==2 else 0)
    def chin(t):return 3.998-[0,0,.129,.117,.146][pose]*sin(pi*t)**.68
    ribbon('62293c',lambda t:(u(t),chin(t)),lambda t:(u(t),lip(t)),2)
    ribbon('ed807c',lambda t:(u(t),chin(t)+.006*sin(pi*t)),lambda t:(u(t),chin(t)+.055*sin(pi*t)**2),3)
    if pose!=3:ribbon('fff9ec',lambda t:(u(t),lip(t)-.028*sin(pi*t)),lambda t:(u(t),lip(t)-.008*sin(pi*t)),4)
for pose,label in enumerate(['Repos','Défi','Surprise','Rire'],1):
    head=sculpt(pose)
    for s in (-1,1):
        look(s,pose)
        ellipse(.035*s,4.049,.011,.004,'a35d57',1)
        if not rune:
            for j in range(5):ellipse(s*(.154+j*.032),4.085+.009*sin(j*4+s),.004,.003,'cd896f',1)
    mouth(pose)
    collection=b.data.collections.new(label)
    sc.collection.children.link(collection)
    for o in list(sc.objects):
        if o.get('pose')==pose:
            sc.collection.objects.unlink(o)
            collection.objects.link(o)
    collection.hide_render=collection.hide_viewport=pose!=1
for s in (-1,1):
    dot(.48*s,0,4.104,.082,.067,.115,skin)
    gem(.503*s,-.056,4.028,jade,.04)
    if rune:
        ring(s*.219,-.472,4.172,.191,.014,'542537',True)
        bar((s*.409,-.472,4.19),(s*.502,.021,4.192),.013,bronze)
        dot(s*.409,-.479,4.19,.023,.013,.022,bronze)
if rune:bar((-.03,-.472,4.19),(.03,-.472,4.19),.012,bronze)
# Bonnet de cheveux, mèches effilées et contre-jour coloré
if rune:
    dot(0,.154,4.329,.572,.466,.633,hair,3)
    dot(0,-.012,4.626,.547,.472,.367,hair,3)
    for j in range(17):
        a=pi*.46+j*pi*1.08/16
        x=.527*sin(a);y=-.482*cos(a)
        h=(3.31 if rune else 3.716)+U(-.19,.13)
        strand([(x*.39,y*.45,4.898),(1.3*x,y*1.37,4.53),(x*1.19,y*1.27,h+.21),(x*1.34+.084,y*1.44,h)],.16,hair2 if j%4==0 else hair,abs(x)>.4)
    for s in [-1,1]:
        for j in range(3):
            strand([(s*.314,-.313,4.772),(s*(.47+.034*j),-.41,4.531),(s*(.414+j*.07),-.324,4.02),(s*(.43+.076*j),-.26,3.754+.085*j)],.078,hair if j!=1 else hair2)
    for i in range(8):
        x=(i-3.5)*.117
        h=[4.153,4.381,4.409,4.288,4.378,4.451,4.349,4.137][i]
        if rune:h+=.042
        points=[(x*.42-.063,-.102,4.954),(x*.91-.055,-.5,4.743),(x-.039,-.503+x*x*.51,4.48),(x+.065,-.49+x*x*.553,h)]
        strand(points,.101,hair if i%3 else hair2)
        if i%2:
            strand([(x*.79-.072,-.457,4.768),(x-.109,-.54,4.64),(x-.047,-.534,4.55),(x+.018,-.507,4.51)],.024,shine)
    for s in (-1,1):
        for j in range(6):
            a=.036*j
            strand([(s*.14,-.28,4.78),(s*(.55+a),-.39,4.61),
                    (s*(.39+a),-.36,3.91),(s*(.36+a*2),-.306,3.71-.064*j)],
                   .011 if j%2 else .032,['c14d4d','83243e','b03446'][j%3])
    if rune:
        # Béret d'astronome et épingle en croissant
        loft([(4.628,0,0,.564,.526),(4.733,0,0,.593,.558),(4.884,-.096,0,.724,.652),(5.022,-.145,0,.677,.597),(5.142,-.152,0,.418,.374),(5.19,-.178,0,.081,.077)],night,48,.01)
        band(4.702,0,0,.631,.602,.075,tint)
        cyl(-.17,0,5.21,.06,.131,bronze)
        gem(-.327,-.554,4.882,jade,.102)
        tube([(.194*cos(t)-.327,-.581,4.87+.194*sin(t)) for t in [1.32+i*.183 for i in range(20)]],.018,bronze)
        for j in range(3):
            strand([(-.45,-.39,4.932),(-.73,-.367,5.022),(-.67,-.255,5.223),(-.704-j*.119,-.24,5.425-.131*j)],.075,[tint,chalk,bronze][j])
else:
    exec((base/'coiffure.py').read_text())
for o in set(sc.objects)-headStart:o['head']=1
if not rune:exec((base/'mica_patron.py').read_text())
def drape(rows,c,s,phase=0):
    # Anneaux de tissu inclinés et déphasés aux articulations.
    # Lissage périodique transversal, puis courbe quadratique entre les
    # rangées. Le biais des nervures suit le point de tension du patron.
    n=32
    rings=[]
    for i,(z,x,y,w,d,slope,slack) in enumerate(rows):
        q=i/(len(rows)-1)
        ring=[]
        for j in range(n):
            t=tau*j/n
            a=t+phase+s*.28
            crease=.60*cos(5*a+3.1*q)+.28*sin(9*a-2*q)+.12*sin(12*a+q)
            fold=sin(3*a+q*7+s*.4)
            gathers=sin(2*a+.63*i)+.28*sin(6*a-.74*i)
            r=1+slack*(crease+fold*.36)+.037*crease
            r*=1+.105*sin(pi*q)**.6
            pressure=.5+.5*cos(t+.43*s+1.65*q)
            ridge=sin(2.4*i+1.88*sin(t+s*.71)+.6*s)
            r+=slack*(.71*pressure*ridge+.19*sin(11*a+q*7))
            bias=.062*sin(pi*q)*sin(t+.91*s)
            ring.append(Vector((s*(x+w*r*sin(t)),y-d*r*cos(t),
                               z+slope*sin(a+.45)+slack*.146*gathers+bias)))
        rings.append([.72*p+.14*(ring[j-1]+ring[(j+1)%n]) for j,p in enumerate(ring)])
    vs=[];fs=[]
    def add(row):
        for j,v in enumerate(row):
            k=len(vs);l=k+1 if j<n-1 else k-n+1
            if k>=n:fs.append([k-n,l-n,l,k])
            vs.append(v)
    add(rings[0])
    for i in range(1,len(rows)-1):
        for t in (0,.5):
            add([.5*(1-t)**2*a+(.5+t-t*t)*v+.5*t*t*d
                 for a,v,d in zip(rings[i-1],rings[i],rings[i+1])])
    add([(a+d)*.5 for a,d in zip(*rings[-2:])])
    add(rings[-1])
    fs+=[list(reversed(range(n))),list(range(len(vs)-n,len(vs)))]
    if s<0:fs=[list(reversed(f)) for f in fs]
    if not rune:vs=settle(vs,n)
    cloth=obj(mesh('Plis en tension',vs,fs,c,True))
    cloth['fabric']=1
    return cloth
def pleats():
    # Ourlet en biais, creux des plis resserrés sur la ceinture.
    n=108
    def vertex(j,v,hem):
        a=tau*j/n
        a+=.13*v*v
        wave=cos(9*a+.71*v)+.38*cos(18*a+v)+.12*sin(27*a+.3)
        wave*=.87+.28*sin(3*a+v)
        r=.41+.395*v+.087*v*wave+hem
        return (r*sin(a)-.16*v*v,-.768*r*cos(a)+.082*v*v,2.507-v*(1.06-.219*cos(a)+.095*sin(3*a)+.052*wave))
    for start,end,c,margin in [(0,1,'4c485c',0),(.929,.975,bronze,.003),(.863,.894,tint,.004)]:
        vs=[];fs=[]
        for i in range(7):
            for j in range(n):
                vs.append(vertex(j,start+(end-start)*i/6,margin))
                k=i*n+j;l=i*n+(j+1)%n
                if i:fs.append([k-n,k,l,l-n])
        obj(mesh('Plissé',vs,fs,c,True))
    for i in range(9):
        tube([vertex(i*12+4,v/6,.004) for v in range(1,6)],.006,night)

# Gilet, col, ceinture
loft([(2.502,0,0,.402,.247),(2.661,0,0,.343,.215),(3.204,0,0,.44,.258),(3.435,0,0,.46,.205),(3.567,0,0,.203,.154)],chalk,36,.028)
band(2.559,0,0,.416,.268,.154,charcoal)
box(0,-.274,2.553,.206,.067,.147,bronze)
box(0,-.311,2.553,.125,.02,.076,charcoal)
for i in range(3):dot(0,-.27,2.797+.172*i,.03,.021,.03,bronze)
for s in [-1,1]:
    bar((s*.372,-.176,3.441),(s*.246,-.231,2.608),.061,night)
    box(s*.329,-.25,3.248,.128,.06,.131,bronze)
    box(s*.329,-.29,3.248,.072,.036,.073,night)
    for i in range(2):box(s*(.154+i*.122),-.252+i*.043,2.557,.041,.049,.186,shade)
if rune:
    # Étui de cartes célestes en bandoulière.
    def axis(t):return (-.81+1.57*t,.523+.066*sin(t*3),2.05+1.78*t)
    bar(axis(0),axis(1),.167,'256565',1,32)
    for t in [.015,.071,.32,.78,.926,.986]:
        bar(axis(t-.014),axis(t+.014),.184,bronze if t<.05 or t>.96 else night,1,32)
    for t in [.18,.52,.71]:
        x,y,z=axis(t)
        gem(x,y+.159,z,bronze,.058)
    tube([(.42,.42,3.42),(.47,.055,3.482),(.335,-.29,3.13),(-.42,-.33,2.565),(-.57,.414,2.316)],.037,'6c4033')
    before=set(sc.objects)
    pleats()
    for o in set(sc.objects)-before:o["skirt"]=1
    # Pèlerine festonnée, plus longue dans le dos. Bordure sur le même patron.
    def cape(a,t,pad=0):
        v=t**.61
        fold=(.05*cos(7*a+t)+.021*sin(13*a-1.6*t))*t
        w=.219+.84*v+fold+pad
        d=.21+.341*v+fold+pad
        return (w*sin(a),-d*cos(a),3.657-t*(.75-.24*cos(a)+.085*sin(3*a)-.106*sin(a))+.49*fold)
    for start,end,c,pad in [(0,1,tint,0),(.88,.961,bronze,.005),(.765,.79,'932737',.004)]:
        vs=[];fs=[]
        for i in range(10):
            for j in range(88):
                vs.append(cape(tau*j/88,start+(end-start)*i/9,pad))
                k=i*88+j;l=i*88+(j+1)%88
                if i:fs.append([k-88,k,l,l-88])
        obj(mesh('Pèlerine',vs,fs,c,True))['cape']=1
    band(3.654,0,0,.235,.234,.112,night)
    # Chaînette et talismans de l'almanach
    for j in range(25):
        a=j/24
        x=-.465+.531*a;z=2.482-.221*sin(pi*a)
        y=-.312*sqrt(max(0,1-(x/.53)**2))-.041
        dot(x,y,z,.02,.02,.02,bronze,1)
    gem(-.201,-.367,2.218,jade,.061)


    for s in [-1,1]:
        strand([(0,-.254,3.524),(s*.334,-.32,3.338),(s*.324,-.34,3.031),(s*.395,-.32,2.882)],.124,tint)
    gem(0,-.49,3.35,jade,.119)
else:
    loft([(2.154,0,0,.327,.244),(2.329,0,0,.47,.309),(2.477,0,0,.392,.262)],night)
    for i in range(7):
        x=.106+.012*i
        dot(x,-.334,2.44-i*.039,.028,.021,.028,bronze)
    box(.212,-.341,2.092,.078,.045,.244,'e28437')
    box(.212,-.367,2.025,.081,.017,.041,night)
    # Pattes d’épaule, surpiqûres, écusson et tire-zip
    for side in (-1,1):
        for i in range(14):
            z=2.31+i*.073
            box(side*.311,-.322+.05*(z-2.31),z,.024,.021,.027,gold)
        bar((side*.43,-.201,3.438),(side*.582,-.237,3.168),.051,shade)
        box(side*.667,-.245,3.079,.246,.035,.186,chalk).rotation_euler.y=side*.29
        box(side*.667,-.268,3.079,.168,.02,.078,'346079').rotation_euler.y=side*.29
        for j in range(2):
            box(side*.462,-.341,1.937-j*.092,.149,.046,.057,bronze)['leg']=side
        bar((side*.21,-.343,3.62),(side*.25,-.339,3.222),.014,'324469')
        bar((side*.25,-.339,3.222),(side*.251,-.341,3.143),.022,bronze)
    ring(0,-.407,3.535,.081,.017,bronze,True)
    dot(0,.214,3.528,.6,.388,.312,tint)
    loft([(3.463,0,0,.329,.312),(3.548,0,0,.401,.374),(3.682,0,0,.429,.355),(3.793,0,0,.392,.264),(3.823,0,0,.287,.235)],charcoal,32,.048)
    for i in range(3):
        tube([(.33*sin(a),-.364*cos(a),3.536+.059*i+.044*sin(2*a+i)) for a in [j*.13 for j in range(-9,10)]],.017,night)
    for side in (-1,1):
        wing=box(side*.421,-.024,3.588,.129,.476,.442,tint,B=.072)
        wing.rotation_euler.y=side*.37
        dot(side*.462,-.27,3.697,.036,.025,.036,bronze)
    for s in [-1,1]:
        pts=[(s*.369,-.113,3.525),(s*.509,-.251,3.373),(s*.426,-.207,2.828),(s*.518,-.192,2.275)]
        bar(pts[0],pts[1],.117,tint)
        drape([(2.173,.462,0,.219,.312,.006,.01),
               (2.261,.461,0,.248,.322,.032,.074),
               (2.331,.448,0,.202,.298,.061,.071),
               (2.403,.448,0,.216,.297,.051,.079),
               (2.57,.428,0,.174,.275,-.059,.063),
               (2.89,.414,0,.158,.259,-.043,.061),
               (3.28,.399,0,.133,.252,-.017,.04),
               (3.426,.399,0,.131,.243,.012,.011)],tint,s,1.31)
        bar((s*.299,-.257,3.395),(s*.296,-.312,2.221),.018,shade)
        box(s*.487,-.292,2.427,.294,.091,.229,shade)
        box(s*.487,-.353,2.496,.301,.056,.084,tint)
    # Dos de veste ouvert sur les côtés, ourlet et couture centrale
    vs=[];fs=[]
    for i,(z,w,d) in enumerate([(2.18,.56,.303),(2.25,.573,.32),(2.31,.61,.346),(2.68,.52,.288),(3.25,.49,.304),(3.45,.42,.242)]):
        for j in range(25):
            a=(j-12)*.071
            vs.append((w*sin(a),d*cos(a)+.018*cos(12*a+i*.51),z+.025*sin(8*a+i)))
            k=len(vs)-1
            if i and j:fs.append([k-26,k-1,k,k-25])
    obj(mesh('Dos du blouson',vs,fs,tint,False))
    tube(vs[25:50],.009,shade)
    tube(vs[12::25],.006,shade)
    # Bandoulière et capuche rabattue
    for a,c,r in [(0,charcoal,.058),(.03,bronze,.008)]:
        tube([(-.38+a,.19,3.46),(-.21+a,.29,3.16),(.23+a,.39,2.64),(.55+a,.24,2.32)],r,c)
    loft([(2.95,0,.33,.06,.045),(3.16,0,.34,.35,.117),(3.51,0,.29,.525,.264),(3.63,0,.266,.444,.211)],tint,32,.08)
    # Patte d'attache et boucle sur le pli central de la capuche.
    for sign in (-1,1):
        tube([(sign*.43,.373,3.52),(sign*.19,.539,3.46),(0,.514,3.29)],.019,shade)
        bar((sign*.08,.577,3.51),(sign*.08,.562,3.392),.013,bronze)
    bar((0,.574,3.55),(0,.521,3.232),.046,night,1,7)
    for z in (3.4,3.5):bar((-.09,.586,z),(.09,.586,z),.014,bronze)
    for s in (-1,1):
        for j in range(3):
            strand([(s*.046,-.25,2.62+j*.17),(s*.11,-.26,2.67+j*.17),
                    (s*.19,-.239,2.76+j*.17),(s*.253,-.21,2.795+j*.17)],.012,'cdab91')
for s in [-1,1]:
    armStart=set(sc.objects)
    # Manches ballon resserrées, mitaines
    drape([(2.319,.741,-.123,.161,.164,0,.025),
           (2.43,.754,-.134,.20,.205,.017,.041),
           (2.494,.764,-.146,.294,.286,.043,.144),
           (2.587,.763,-.122,.268,.281,-.032,.149),
           (2.701,.742,-.046,.283,.261,-.075,.114),
           (2.747,.734,-.029,.184,.174,-.049,.135),
           (2.83,.721,-.01,.229,.226,.025,.157),
           (2.918,.689,.005,.214,.225,.052,.092),
           (2.975,.664,.006,.246,.235,.047,.10),
           (3.034,.631,.008,.201,.2,.04,.052),
           (3.124,.591,.01,.234,.222,.017,.063),
           (3.219,.553,.01,.208,.204,-.023,.083),
           (3.418,.462,.009,.149,.143,-.06,.062)],chalk if rune else tint,s,.6*s)
    for z,col,r in [(2.318,charcoal,.162),(2.382,shade,.169),(2.451,bronze,.194)]:
        band(z,s*.754,-.123,r,r,.078,col)
    glove(s)
    for o in set(sc.objects)-armStart:o['arm']=s
    legs=set(sc.objects)
    x=s*.307
    loft([(.371,x,0,.118,.15),(.873,x,0,.152,.172),(1.312,s*.241,0,.128,.147),(1.766,s*.218,0,.199,.204),(2.367,s*.204,0,.217,.211)],charcoal)
    if not rune:
        drape([(.902,.309,-.009,.156,.174,.006,.055),
               (.943,.316,.003,.17,.182,-.025,.082),
               (1.007,.298,-.012,.258,.261,-.048,.119),
               (1.051,.339,.004,.279,.232,-.079,.184),
               (1.126,.31,0,.225,.264,.063,.133),
               (1.193,.324,0,.271,.283,.063,.116),
               (1.322,.316,-.035,.316,.311,-.057,.115),
               (1.491,.317,-.005,.264,.307,-.059,.097),
               (1.629,.302,0,.303,.328,.017,.134),
               (1.794,.275,0,.316,.366,.051,.056),
               (2.197,.248,0,.267,.317,.011,.078),
               (2.396,.241,0,.273,.295,0,.042),
               (2.481,.207,0,.213,.226,0,.055)],'303544',s,.46)
        box(s*.479,-.157,1.874,.236,.234,.411,charcoal)
        box(s*.479,-.288,2.025,.251,.075,.129,'4b5360')
        band(.925,s*.307,0,.164,.182,.087,charcoal)
        band(.653,x,0,.143,.171,.318,night)
        for i in range(2):band(.578+i*.13,x,0,.146,.173,.041,tint)
    else:
        for i in range(3):band(.69+i*.087,x,0,.158,.18,.042,tint if i==1 else chalk)
    shoes=set(sc.objects)
    # Semelle crantée, renfort de cheville et laçage croisé
    boot=night if rune else '416360'
    box(x,-.073,.131,.412,.666,.186,charcoal,B=.146)
    box(x,-.084,.205,.41,.682,.106,tint,B=.163)
    for j in range(6):box(x,-.349+j*.109,.046,.404,.084,.085,outline)
    dot(x,-.153,.304,.211,.291,.15,boot)
    band(.414,x,.01,.202,.216,.318,boot)
    band(.553,x,.01,.216,.235,.102,charcoal)
    # Renfort de cuir autour du talon
    for side in (-1,1):
        for j in range(2):
            bar((x+side*.191,.056,.486-j*.092),(x+side*.163,-.194,.328-j*.055),.023,boot if j else bronze)
    for i in range(3):
        for d in [-1,1]:bar((x+d*.108,-.244,.337+i*.066),(x-d*.108,-.214,.398+i*.066),.014,bronze if not rune else chalk)
    box(x,-.205,.604,.19,.076,.084,tint)
    for j in range(3):
        for d in (-1,1):
            dot(x+d*.115,-.217,.334+j*.07,.026,.023,.024,bronze)
    for d in (-1,1):
        bar((x+d*.147,-.092,.516),(x+d*.222,-.023,.688),.074,boot,1.17)
        dot(x+d*.188,-.055,.563,.036,.042,.044,bronze)
    for z in [.585,.606]:
        tube([(x-.041,-.279,z),(x-.142,-.281,z+.047),(x-.159,-.281,z+.016),(x,-.278,z)],.013,chalk)
    dot(x,-.26,.596,.039,.037,.036,bronze)
    for o in set(sc.objects)-shoes:o['boot']=s
    for o in set(sc.objects)-legs:o["leg"]=s
# Pochette fermée par deux pressions
box(.491,-.383,2.144,.373,.216,.438,tint if rune else '23626a',B=.14)
box(.491,-.486,2.227,.393,.084,.167,shade)
for i in [-1,1]:dot(.49+i*.112,-.539,2.185,.033,.02,.033,bronze)
bar((.344,-.286,2.545),(.47,-.412,2.336),.034,wood)
# Mise en appui différenciée et pointes de chaussures ouvertes.
# Appliquer avant export pour garder les sources Blender identiques au WebGL.
b.context.view_layer.update()
for o in sc.objects:
    o.data=o.data.copy()
    o.data.transform(o.matrix_world)
    o.location=(0,0,0);o.scale=(1,1,1);o.rotation_euler=(0,0,0)
    side=1 if sum(v.co.x for v in o.data.vertices)>0 else -1
    if not rune and not o.get('head') and not o.get('leg'):
        x,y,z=o.data.vertices[0].co
        if abs(x)>.54 and 2.98<z<3.25 and y<-.18:o['arm']=side
    for v in o.data.vertices:
        x,y,z=v.co
        if o.get('boot'):
            # Pointe allongée, semelle moins massive.
            # Semelle incurvée et pointe remontée
            toe=max(0,(-y-.14)/.28)
            x=side*.307+(x-side*.307)*(1-.18*toe*toe)
            z=z*.68+.055*toe*toe
            y*=1.3 if rune else 1.28
            x=side*.307+(x-side*.307)*.91
        if o.get('neck'):v.co=(x*.72,y*.75,z*1.21-.065)
        elif o.get('head') or o.get('pose'):
            v.co=(x*.506,y*.536,4.535+(z-3.78)*.567)
        else:
            if o.get('leg') and not o.get('boot'):
                # Décaler la cassure au genou et ouvrir les bas de pantalon.
                x+=side*.056*exp(-((z-1.42)/.38)**2)
                y-=.051*exp(-((z-1.37)/.34)**2)
                if not rune and o.get('fabric'):
                    # Volume au genou et cheville resserrée au-dessus des guêtres.
                    flare=max(0,min(1,(1.98-z)/1.44))
                    x+=(x-side*.29)*.17*flare
                    y*=1+.14*flare
                    z-=.044*flare**3
            if o.get('arm'):
                # Ampleur au-dessus du poignet, décalée vers l’extérieur.
                fullness=exp(-((z-2.67)/.222)**2)*(.21 if rune else .135)
                x+=(x-side*.59)*fullness
                y+=(y+.09)*fullness
                z-=.225*min(1,max(0,(3.18-z)/.86))
            v.co=(x*.785,y*.839,z*1.21-.115*max(0,min(1,(z-3.39)/.37)))
    o.data.update()
# Portable quantised triangles with painted sRGB vertex colours
b.context.view_layer.update()
meshes=list(sc.objects)
def export(file):
    b.context.view_layer.update()
    graph=b.context.evaluated_depsgraph_get()
    points=bytearray();faces=bytearray();counts=[0]*5
    for o in sorted(meshes,key=lambda o:o.get('pose',0)):
        m=o.evaluated_get(graph).data;offset=len(points)//12
        rgb=bytes.fromhex(m.materials[0].name[:6])
        rot=o.matrix_world.to_3x3().inverted().transposed()
        for v in m.vertices:
            p=o.matrix_world@v.co;normal=(rot@v.normal).normalized()
            points+=struct.pack('<hhhbbb',*[round(t*5000) for t in p],*[round(t*127) for t in normal])+rgb
        counts[o.get("pose",0)]+=3*len(m.loop_triangles)
        for tri in m.loop_triangles:faces+=struct.pack('<HHH',*[offset+i for i in tri.vertices])
    # Les poses partagent les couleurs et la triangulation de référence.
    header=struct.pack('<6I',len(points)//12,*counts)
    if file==name:
        payload=points+faces
    else:
        payload=b''.join(points[i:i+9] for i in range(0,len(points),12))
    # Pivots des gestes secondaires, dans le repère du modèle posé.
    if file==name:
        joints=[(0,0,4.51),(-.605,-.04,3.17),(.605,-.04,3.17)]
    else:
        joints=[rig.pose.bones[k].head for k in ('Tête','Coude-1','Coude1')]
    payload+=struct.pack('<9f',*(x for point in joints for x in point))
    Path('labs/epreuves',file+'.bin').write_bytes(header+payload)
    print(name,len(points)//12,len(faces)//6)
# Occlusion précalculée dans la pose de référence, hors décalques.

vs=[];faces=[]
for o in meshes:
    if o.get('pose') and not (o.get('face') and o['pose']==1):continue
    off=len(vs)
    vs.extend(v.co.copy() for v in o.data.vertices)
    faces.extend(tuple(off+k for k in t.vertices) for t in o.data.loop_triangles)
tree=BVHTree.FromPolygons(vs,faces,all_triangles=True)
rays=[]
for j in range(24):
    z=(j+.5)/12-1
    r=sqrt(1-z*z)
    rays.append(Vector((r*cos(j*2.39996),r*sin(j*2.39996),z)))
ao=bytearray()
weights=bytearray()
for o in sorted(meshes,key=lambda obj:obj.get('pose',0)):
    for v in o.data.vertices:
        val=total=0
        if not o.get('pose') or o.get('face'):
            start=v.co+.009*v.normal
            for ray in rays:
                w=v.normal.dot(ray)
                if w<.045:continue
                total+=w
                dist=tree.ray_cast(start,ray,.35)[3]
                if dist is not None:val+=w*(1-dist/.35)
        ao.append(round(255*val/max(.01,total)))
        # Masques partagés par les poses. Un même poids sur tous les
        # calques du visage évite de décaler yeux et lunettes.
        x,y,z=v.co
        def sat(x):return min(1,max(0,x))
        headPart=o.get('head') and not o.get('neck')
        body=1 if headPart or o.get('arm') else sat((z-2.75)/.85)
        elbow=sat((3.37-z)/.41) if o.get('arm') else 0
        wind=0
        if o.get('skirt'):wind=sat((2.77-z)/1.21)**2*.81
        elif o.get('cape'):wind=sat((4.19-z)/.68)**2*.35
        elif headPart and o.name.startswith(('Mèche','Encrage')):
            wind=sat((5.06-z)/.69)**2*sat((abs(x)+y*.3-.115)*3)
        elif o.get('fabric') and o.get('arm'):
            wind=.15*sat((3.42-z)/.52)*sat((z-2.57)/.25)
        weights.extend([round(255*body),255 if headPart else 0,round(255*elbow),round(255*wind)])
assert len(ao)<65536
Path('labs/epreuves',name+'.ao').write_bytes(ao+weights+(bytearray() if rune else unwrap(meshes)))
export(name)
exec((base/'course.py').read_text())
b.ops.wm.save_as_mainfile(filepath=str(base/(name+'.blend')),compress=True)
