"""blender -b -t 4 --python-exit-code 1 -P models/epreuves/etude.py -- mica"""
import bpy as b, sys, struct, random
from math import *
from mathutils import Vector as V
from pathlib import Path
name=sys.argv[-1]
rune=name=='rune'
random.seed(123)
b.ops.wm.read_factory_settings(use_empty=True)
data=[]
# Coordinates in head half-heights, y up, z forward. Convert to Blender at import.
def surface(label,cols,rows,point,c,loop=True):
    points=[];faces=[]
    span=cols if loop else cols+1
    for j in range(rows+1):
        for i in range(span):
            u,v=i/cols,j/rows
            p=point(u,v)
            color=c(u,v,p) if callable(c) else c
            points.append((*p,*bytes.fromhex(color)))
            if j and (loop or i<cols):
                a=j*span+i;d=j*span+(i+1)%span
                faces.append((a-span,d-span,d,a))
    mesh=b.data.meshes.new(label)
    mesh.from_pydata([(x,-z,y) for x,y,z,*_ in points],[],faces)
    attr=mesh.color_attributes.new(name='Encre',type='BYTE_COLOR',domain='POINT')
    for el,p in zip(attr.data,points):el.color_srgb=(*[x/255 for x in p[3:]],1)
    ob=b.data.objects.new(label,mesh)
    b.context.collection.objects.link(ob)
    for f in mesh.polygons:f.use_smooth=True
    data.append((label,points,[t.vertices[:] for t in mesh.loop_triangles]))
def mix(a,c,t):
    return bytes(round(x+(y-x)*max(0,min(1,t))) for x,y in zip(bytes.fromhex(a),bytes.fromhex(c))).hex()
def oval(label,p,r,c,n=28):
    def f(u,v):
        a=u*tau;h=pi*(v-.5)
        return p[0]+r[0]*sin(a)*cos(h),p[1]+r[1]*sin(h),p[2]+r[2]*cos(a)*cos(h)
    surface(label,n,n//2,f,c)
def sweep(label,pts,w,c,flat=.48,taper=True,n=9):
    a,d,e,f=map(V,pts)
    def line(t):return a*(1-t)**3+d*(3*t*(1-t)**2)+e*(3*t*t*(1-t))+f*t**3
    def shape(u,t):
        axis=(line(t+.001)-line(t-.001)).normalized()
        side=axis.cross(V((0,0,1))).normalized()
        depth=side.cross(axis)
        r=w*((.009+.991*(sin(pi*t)**.83)*(1.32-.64*t)) if taper else 1)
        return line(t)+r*(side*sin(tau*u)+flat*depth*cos(tau*u))
    surface(label,n,22,shape,c)
def gauss(x,y,w,h):return exp(-(x/w)**2-(y/h)**2)
# Surface ajustée par Face Lab (toyxyz, CC BY 4.0), raccordée aux tempes
# et à la calotte du studio. Le bord de l'œil reste fermé pour le clignement peint.
scan=Path(__file__).with_name('face-lab')/(name+'.f32')
fit=struct.unpack('<11890f',scan.read_bytes())
def smooth(x):
    t=min(1,max(0,x))
    return t*t*(3-2*t)
def skull(u,v):
    y=v*2-1; a=(u-.5)*tau
    jaw=sqrt(max(0,1-y*y))*(1-.30*max(0,-y)**1.95)
    x=(.731 if rune else .762)*jaw*sin(a)
    z=.84*cos(a)*sqrt(1-y*y)+max(0,-y)**3*.488-.06
    t=round(v*144)
    temple=fit[2*(t*41+40)]*(.684 if rune else .708)
    join=smooth((.42-y)/.38)*smooth((y+1)/.088)
    x+=.77*join*(copysign(temple*abs(sin(a)),a)-x)*smooth((cos(a)+.72)/.66)
    if cos(a)>0:
        k=2*(round(v*144)*41+round(abs(u-.5)*160))
        X,Z=fit[k:k+2]
        width=.684 if rune else .708
        # Le front se fond sous la frange. Garder un seul sommet au menton.
        weight=smooth((.42-y)/.38)*smooth((y+1)/.088)
        side=smooth(cos(a)/.57)
        x+=weight*.72*side*(copysign(width*X,a)-x)
        # Atténuer le relief nasal estimé, conserver la projection du menton.
        tip=gauss(x,y+(.426 if rune else .46),.125,.132)
        z+=weight*side*(.79+width*Z-(.031 if rune else .054)*tip-z)
    z+=.115*gauss(x,y+1,.236,.099)
    return x,y,z
surface('Visage',160,144,skull,'ffe0cb')
hair='462435' if rune else 'df9957'
light='be7884' if rune else 'ffe8aa'
dark='1a1229' if rune else '753337'
def lock(u,v,p):
    # Reflet cassé en travers des mèches et racines plus froides.
    band=exp(-((p[1]-.38-.084*sin(7*p[0]+u))/.085)**2)
    return mix(mix(dark,hair,.56+.42*cos(6*pi*u)),light,(.39+.62*band+.17*sin(9*v))*(.5+.5*cos(u*tau)))

def wisps(label,curve,width):
    # Rubans fins qui suivent la courbe maîtresse sans se croiser à la racine.
    sweep(label,curve,width,lock,.225)
    for i,offset in enumerate([-.85,.91]):
        line=[(x+width*offset*sin(pi*k/3),y,z+width*.39*sin(pi*k/3)) for k,(x,y,z) in enumerate(curve)]
        x,y,z=line[-1]
        line[-1]=(x+.042*offset,y-.061,z)
        sweep(label,line,.0038,mix(dark,hair,.31),.6,n=4)
# Calotte continue, ligne d'implantation haute sur le front et basse sur la nuque.
def scalp(u,v):
    a=tau*u
    start=-1.24+1.79*(.5+.5*cos(a))**2.12
    if not rune:
        start+=.69*exp(-((cos(a)-.17)/.43)**2)+.012*sin(27*a)+.17*exp(-((cos(a)-1)/.027)**2)
    h=start+(pi*.5-start)*v
    angle=a+.195*sin(2*a)*v
    r=cos(h)*(1+.014*sin(39*a+6*v))
    return (.837*r*sin(angle),1.061*sin(h)+.02,.939*r*cos(angle)-.093)
surface('Cheveux',132,27,scalp,lambda u,v,p:mix(dark,hair,.56+.23*sin(39*tau*u+6*v)))

def gathered(sign,j,fine):
    # De la nuque vers l'attache, le long de l'ellipsoïde du crâne.
    q=j/22
    phase=j*2.39+sign
    start=1.74+1.47*q+.052*sin(phase)
    low=-.34-.72*sin(q*pi*.64)+.09*cos(phase)
    def strand(u,t):
        bell=sin(pi*t)**.7
        a=start+(1.71-start)*t**1.48+.17*bell*sin(phase*.27+3*t)
        h=low+(.88-low)*t+.046*sin(phase+6*t)*bell
        width=(.007 if fine else .119+.033*cos(phase))*bell*sin(tau*u)
        a+=width
        loose=(.20 if fine else .039)*sin(phase+3*t)
        r=1.012+bell*(.062+loose+(.005 if fine else .029)*cos(tau*u))
        return (sign*.837*r*cos(h)*sin(a),1.061*r*sin(h)+.02,.939*r*cos(h)*cos(a)-.093)
    surface('Boucle' if fine else 'Mèche',4 if fine else 8,25,strand,lock)

def cascade(sign,j,fine):
    # Drapé continu autour du crâne, puis ondulations libres sous l'oreille.
    q=j/32
    phase=j*2.4+sign
    a=1.25+1.98*q+.043*sin(phase)
    length=3.99+.38*sin(phase)+.17*sign*cos(j)
    def strand(u,t):
        bell=sin(pi*t)**.68
        y=.84-length*t
        drop=max(0,-y)
        turn=a+.13*sin(6*t+q*5+sign)*bell+.096*sin(phase+8*t)*t
        w=(.006 if fine else .112+.035*sin(phase))*bell
        angle=turn+w*sin(tau*u)
        depth=(.005 if fine else .037)*bell*cos(tau*u)
        swell=.074*sin(phase+7*t)+.079*sin(9*t+q*6+sign)
        r=sqrt(1-.84*max(y,0)**2)+depth+bell*(.062+swell+(.145 if fine else 0))
        x=.856*r*sin(angle)*(1+.18*drop)+.145*drop*sin(a)+.11*t*sin(phase+t*8)
        z=.947*r*cos(angle)-.093-drop*(.17+.28*(1-q)**3)+.135*t*cos(phase+7*t)
        return sign*x,y,z
    surface('Encre' if fine else 'Mèche',4 if fine else 8,30,strand,lock)

for s in [-1,1]:
    oval('Oreille',(s*.719,-.248,.064),(.11,.194,.113),'efac92')
    oval('Conque',(s*.771,-.23,.135),(.048,.116,.05),'b85d52')
    sweep('Oreille',[(s*.745,-.315,.17),(s*.82,-.149,.182),(s*.759,-.136,.174),(s*.704,-.204,.172)],.019,'f8bd99')
    oval('Oreille',(s*.752,-.307,.181),(.026,.043,.018),'ec9e81')
    if not rune:
        for i in range(2):
            def earring(u,v):
                r=.054+.009*cos(tau*v)
                return (s*(.75+.042*i+r*.74*cos(tau*u)),-.408+.069*i+r*sin(tau*u),.16+r*.67*cos(tau*u)+.009*sin(tau*v))
            surface('Anneau',32,7,earring,'a96a2e')
    if rune:
        # Pointes du dégradé latéral derrière la monture.
        for j in range(7):
            q=j/6
            sweep('Mèche',[(s*.37,.84,.48),(s*(.79+.2*q),.43,.68),
                 (s*(.73+.05*cos(j)),-.62,.39+.14*q),(s*(.91+.1*sin(j)),-2.27+.65*q,.73+.27*q)],
                 .022+.018*cos(j),lock,.27,n=6)
        # Frange en deux couches, fines pointes devant les branches des lunettes.
        for j in range(12):
            q=j/11
            x=.04+.67*q
            sweep('Frange',[(s*.06,.84,.42),(s*x*.77,1.07,1.01),
                (s*(x+.085),.32,1.-.24*q*q),(s*(x+.063*cos(j)),.002+.079*q+.039*cos(j+s),.876-.23*q*q)],.016+.015*sin(pi*q),lock,.22,n=6)
        for j in range(10):
            t=j/9
            x=.035+.736*t+.032*sin(3*j+s)
            z=.847-.34*t**3
            end=.006+.088*t**2+.016*sin(j*2.7+s)+.029*sin(6*t+s)
            wisps('Frange',[(s*.025,.915,.28),(s*x*.69,1.12,.88),(s*(x+.064*sin(j)),.36,z+.115),(s*(x-.027*sin(j)+.028*s),end,z)],.09+.023*cos(j))
        for j in range(6):
            t=j/5
            wisps('Mèche',[(s*.32,.88,.34),(s*(.94+.14*t),.41,.57+.08*sin(j)),(s*(.81+.22*t+.14*cos(j+s)),-1.61,.21+.23*sin(j+s)),(s*(1.34+.42*sin(j)),-3.04-.62*t,1.64-.24*t)],.073)
    else:
        # Les fibres intérieures dessinent une raie irrégulière sur le front.
        for j in range(7):
            t=j/6
            sweep('Frange',[(.06,.998,.19),(s*(.092+.18*t),1.23,.81),
                (s*(.11+.17*t),.55,.92),(s*(.178+.24*t),.181+.105*t+.084*sin(j),.852-.076*t)],
                .023+.036*t,lock,.21,n=7)
        for j in range(5):
            sweep('Encre',[(.04,.94,.37),(s*.145,1.31,.86),(s*(.35+.068*j),.49,1.04),
                (s*(.105+.071*j),.042+.073*sin(j+s),.9-.032*j)],.005+.002*j,lock,.33,n=5)
        # Duvet le long de la raie, au-dessus du front.
        for j in range(6):
            q=j/5
            sweep('Frange',[(.034,.94,.33),(s*(.035+.14*q),1.09,.815),
                (s*(.027+.155*q),.43,.929),(s*(.135+.13*q),.316-.129*sin(j+s),.836)],
                .015+.016*q,lock,.2,n=6)
        # Raie décalée, deux masses rabattues vers la nuque, tempes dégagées.
        for j in range(9):
            t=j/8
            wisps('Frange',[(.024,.99,.22),(s*(.30+.39*t),1.27,.78),(s*(.49+.42*t),.14+.57*t,.83-.21*t),(s*(.92+.1*t),.12+.64*t,.04-.38*t)],.075+.058*t)
        for j in range(8):
            t=j/7
            wisps('Frange',[(.024,1.016,.26),(s*(.24+.32*t),1.19,.86),(s*(.35+.48*t),.37,.91-.12*t),(s*(.54+.42*t),.035+.15*sin(t*pi)-.17*t+.072*cos(j+s),.73-.43*t)],.061+.054*t)
        # Deux boucles larges se détachent devant la tempe.
        for j in range(3):
            def ringlet(u,v):
                w=(.047-.015*j)*sin(pi*v)**.8
                a=6.9*v+.31*j+.32*s
                return (s*(.68+.107*sin(a)+w*sin(tau*u)),.49-1.86*v+.16*j*v,
                        .54+.19*cos(a)+.045*j+w*.4*cos(tau*u))
            surface('Boucle',8,32,ringlet,lock)
        for j in range(5):
            t=j/4
            wisps('Boucle',[(s*.63,.68,.54),(s*(1.02-.23*t),-.12,.64),(s*(.42+.21*t),-.83,.65),(s*(.75+.31*sin(j)),-1.53+.47*t,.42)],.008+.012*t)
        # Boucles en S devant les oreilles, largeur décroissante vers la pointe.
        for j in range(6):
            def curl(u,v):
                a=tau*u
                w=(.004 if j%2 else .013)*sin(pi*v)**.73
                x=.76+.13*sin(7.31*v+.33*j)+.031*sin(v*13+j)
                return (s*(x+w*cos(a)),.52-(2.02-.071*j)*v,.42+.199*sin(pi*v)+w*sin(a))
            surface('Boucle',5,33,curl,hair if j%2 else light)
        def hoop(u,v):
            a=tau*u
            return s*(.733+.055*cos(a)+.008*cos(v*tau)),-.439+.085*sin(a),.145+.011*sin(v*tau)
        surface('Anneau',32,6,hoop,'ebaf55')
    if rune:
        for j in range(33):
            cascade(s,j,False)
            if j%3==0: cascade(s,j,True)
    else:
        # Séparation souple au sommet, balayée en diagonale vers les rubans.
        for j in range(13):
            def crown(u,t):
                q=j/12
                root=.04+1.47*q+.049*sin(2*j+s)
                h=root+(.91-root)*t+.12*sin(pi*t+.28*q)*sin(pi*t)
                a=pi-1.42*t+.052*sin(5*q+3*t)+s*(.12*sin(7*q+.3)+.043*cos(15*q))+.12*(1-t)
                bell=sin(pi*t)**.61
                h+=.109*bell*sin(tau*u)+.094*bell*cos(4*q+s)
                r=1.008+bell*(.055+.018*cos(tau*u)+.027*sin(j*2.33+t*5))
                return (s*.837*r*cos(h)*sin(a),1.061*r*sin(h)+.02,.939*r*cos(h)*cos(a)-.093)
            surface('Mèche',8,20,crown,lock)
        for j in range(23):
            gathered(s,j,False)
            if j%2==0: gathered(s,j,True)
        for j in range(8):
            t=j/7
            sweep('Boucle',[(s*.83,.39,-.35),(s*(1.15-.33*t),-.47,-.58),(s*.48,-1.06,-.8+t*.46),(s*(.23+.6*t),-.89+.22*sin(j),-.45+.19*t)],.007+.009*sin(pi*t),lock,n=5)
    # Des traits calligraphiques détachés de la masse principale.
    for j in range(8):
        t=j/7
        if rune:
            arc=[(.25*s,.91,.35),(s*(1.06+.31*t),.37,.4),(s*(.59+.66*t),-1.42,.36-.84*t),(s*(1.84+.25*sin(2*j)),-2.45+.56*cos(j),.02)]
        else:
            arc=[(.08,1.01,.22),(s*(.56+.21*t),1.39,.92),(s*(.91+.32*t),.06+.85*t,.89),(s*(.95+.37*sin(2*j)),.21+.31*cos(j),.7)]
        sweep('Encre',arc,.003+.004*(j%3),dark if j%3 else hair,n=4)
    if not rune:
        for j in range(4):
            def flick(u,v):
                a=tau*u
                phase=j*.39+s
                w=(.005+.008*(j%3))*sin(pi*v)**.87
                x=.775+.088*sin(8.7*v+phase)+.142*v*sin(2.5*v+phase)
                return s*(x+w*cos(a)),.28-1.81*v+.23*v*sin(phase),.56+.14*cos(6*v+phase)+w*sin(a)
            surface('Boucle',6,32,flick,lock)
    # Duvet libre, arcs qui dépassent la silhouette principale.
    for j in range(12):
        t=j/11
        sweep('Boucle',[(s*.49,.81,.47),(s*(1.29+.27*sin(j)),.32+.34*cos(j),.65),(s*(.57+.34*t),-.43,.45),(s*(1.09+.346*sin(j)),-1.16+.58*cos(j)-1.16*int(rune),.36)],.0035+.003*t,light if j%3==0 else hair,n=4)
    if not rune:
        oval('Chignon',(.74*s,.811,-.176),(.348,.326,.34),hair)
        # Larges mèches croisées qui épousent la sphère, de la nuque au sommet.
        for j in range(14):
            angle=tau*j/14
            def braid(u,v):
                t=pi*(v-.5)
                a=angle+1.64*t+.47*sin(3*t+j+s)+.21*cos(j)
                r=.367+.038*cos(3*a+j)+.026*cos(tau*u)+.021*sin(4*t+s+j)
                w=.114*sin(tau*u)*cos(t)
                x=r*cos(t)*cos(a)-w*sin(a)
                z=r*cos(t)*sin(a)+w*cos(a)
                y=r*sin(t)
                return (s*(.778+.91*x+.51*y),.814+.88*y-.54*x+.046*s,-.062+z+.072*sin(3*a)*cos(t))
            surface('Torsade',9,36,braid,lock)
        for j in range(7):
            phase=2.4*j+s
            def halo(u,v):
                a=tau*v+phase
                r=.37+.12*sin(pi*v)+.023*sin(3*a)+.005*cos(tau*u)
                return (s*(.788+r*cos(a)),.816+.046*s+.82*r*sin(a),-.02+.21*sin(a+phase)+.005*sin(tau*u))
            surface('Torsade',4,38,halo,lock)
        for j in range(4):
            t=j/3
            sweep('Boucle',[(.048,.989,.303),(s*(.13+.14*t),1.23,.83),(s*(.26+.27*t),.58,.98),(s*(.49+.12*sin(j)),.085+.123*cos(j),.77)],.012+.009*t,lock)
            sweep('Torsade',[(s*.72,.51,-.21),(s*(1.46+.12*sin(j)),.75,.41-.56*t),(s*(1.1-.18*t),1.52,-.72+.74*t),(s*.68,.82,-.45)],.013+.033*t,lock)
        for j in range(10):
            t=j/9
            sweep('Torsade',[(s*.69,.51,-.18),(s*(1.68-.094*j),.51,.25),(s*(.82+.24*sin(j)),1.71-.08*j,.45),(s*.48,1.03,-.05)],.005+.004*sin(j),light if j%2 else dark,n=4)
        for j in range(7):
            t=j/6
            sweep('Frange',[(s*.01,.703,.536),(s*(.09+.18*t),1.08,.691),(s*(.53+.22*t),.79,.696),(s*(.78+.16*t),.26+.26*t,.24)],.068+.038*t,lock)
        for j in range(4):
            sweep('Torsade',[(s*.64,.54,.07),(s*(1.68-.094*j),.51,.34),(s*(.82+.24*sin(j)),1.71-.08*j,.45),(s*.48,1.03,-.05)],.012,light if j%2 else dark,n=4)
        for j in range(9):
            t=j/8
            sweep('Boucle',[(.054,.97,.32),(s*(.17+.54*t),1.11,.88),(s*(.33+.52*t),.21+.46*t,.98),(s*(.33+.66*t),.082+.14*sin(6*t+s),.86-.43*t)],.006 if j%2 else .009,light if j%3 else dark,n=4)
        for j in range(2):
            sweep('Ruban',[(s*.81,.82,-.48),(s*1.41,.63,-.69),(s*1.03,-.078,-.58),(s*(1.59-.31*j),-.48-j*.37,-.67)],.063,'302338',.23,False)
        sweep('Épi',[(0,.87,.49),(.61*s,1.62,.35),(.89*s,.8,.44),(.33*s,.566,.51)],.017,light)
    else:
        def rim(u,v):
            a=u*tau
            return .327*s+(.267+.008*cos(v*tau))*sin(a),-.166+(.211+.008*cos(v*tau))*cos(a),.852+.011*sin(v*tau)-s*.079*sin(a)
        surface('Lunettes',52,8,rim,'8f542f')
        sweep('Branche',[(.588*s,-.13,.774),(.77*s,-.12,.7),(.81*s,-.13,.33),(.78*s,-.1,.03)],.015,'ce9654',1,False)
if rune:
    for s in [-1,1]:
        for j in range(6):
            t=j/5
            sweep('Mèche',[(s*.66,.63,.54),(s*(.923+.12*t),-.19,.49),(s*(.77+.042*j),-1.6,.21+.14*sin(j)),(s*(1.69-.46*t),-2.89-.62*t,1.57-.4*t)],.035,lock)
    sweep('Pont',[(-.062,-.145,.928),(-.029,-.081,.95),(.029,-.081,.95),(.062,-.145,.928)],.014,'cf984d',1,False)
    def beret(u,v):
        a=u*tau;h=pi*(v-.5)
        r=cos(h)*(1+.036*sin(9*a+2*h)+.025*cos(6*a-h))
        return 1.05*sin(a)*r-.17,.785+.518*sin(h)+.225*sin(a)*r,1.08*cos(a)*r-.11
    surface('Béret',74,29,beret,lambda u,v,p:mix('251c32','594565',.43+.21*sin(9*tau*u)+.2*v))
    for j in range(3):
        def welt(u,v):
            a=u*tau
            return .95*sin(a),.592+.19*sin(a)+.045*j+.018*cos(v*tau),.934*cos(a)+.018*sin(v*tau)
        surface('Béret',78,6,welt,'211729' if j!=1 else '795055')
    for j in range(14):
        t=j/15
        sweep('Plume',[(.736+.51*t,.85+.55*t,.55-.35*t),(.78+.51*t,.86+.55*t,.54-.35*t),(.87+.43*t,.86+.55*t,.52-.35*t),(.96+.35*t,.88+.55*t,.46-.35*t)],.019,'d55335',n=4)
    sweep('Plume',[(.69,.75,.53),(.812,1.22,.42),(1.16,1.35,.31),(1.29,1.43,.2)],.098,'b53a32')
    oval('Insigne',(.71,.81,.65),(.11,.116,.061),'efb670')
    oval('Insigne',(.71,.81,.697),(.079,.081,.035),'644029')
    for j in range(8):
        a=j*tau/8
        oval('Insigne',(.71+.056*sin(a),.81+.056*cos(a),.728),(.011,.013,.008),'ffda85',10)
# Couches optionnelles, col brodé et coiffure courte.
for j in range(31):
    t=j*tau/31
    x=sin(t);z=cos(t)
    if z>.49:continue
    sweep('Carré',[(0,1,0),(x*1.09,.93,z*1.22),(x*1.04,-.31,z*1.08),(.81*x,-.76+.15*sin(t*4),z*.89)],.18,lock,.83)
for s in [-1,1]:
    sweep('Carré',[(.43*s,.78,.45),(.85*s,.48,.76),(.91*s,-.54,.46),(.65*s,-.87,.55)],.142,lock)
def collar(u,v):
    a=tau*u
    r=.376+.156*v+.033*sin(6*a+v*5)
    return r*sin(a),-1.09-.53*v+.11*sin(a+.5)*v,r*cos(a)
surface('Col',56,12,collar,'eee0c2' if rune else '2b2332')
for s in [-1,1]:
    if rune:
        def lapel(u,v):
            x=.028+.46*u
            return s*(x+.035*v),-1.42+v*(.254+.236*u)+.014*cos(21*u),.537-.32*u*u+.021*sin(u*24)*v
        surface('Col',34,7,lapel,lambda u,v,p:mix('bd895b','ffead3',.69+.26*cos(24*u)),False)
        surface('Galon',34,2,lambda u,v:tuple(x+.008*(k==2) for k,x in enumerate(lapel(u,.84+.037*v))),'a07449',False)
    else:
        for j in range(4):
            sweep('Col',[(0,-1.45+j*.084,.52),(s*.33,-1.31+j*.087,.53),(s*.49,-1.35+j*.055,.22),(s*.52,-1.27+j*.055,-.33)],.079,'302739' if j%2 else '241c2a')

for j in (0,1):
    surface('Galon',56,3,lambda u,v:tuple(k*(1.015 if i!=1 else 1) for i,k in enumerate(collar(u,.12+.065*j+v*.025))),'da9d4b')
if rune:oval('Broche',(0,-1.38,.543),(.137,.173,.06),'dfaa54')
if rune:oval('Pierre',(0,-1.38,.586),(.097,.132,.041),'137773' if rune else 'ad5132')
if not rune:
    # Tours de laine superposés. Rapprocher les bords sous la mandibule.
    for j in range(5):
        def wool(u,v):
            a=u*tau
            r=.649+.075*sin(v*pi)+.031*sin(4*a+v*2+j)+.046*j
            return r*sin(a),-1.11-.105*j+.07*sin(2*a+.94*j)-.174*v,.94*r*cos(a)+.195
        surface('Col',64,7,wool,lambda u,v,p:mix('171626','494055',.14+.67*sin(v*pi)**2))
        surface('Galon',64,2,lambda u,v:tuple(x*1.013 if k!=1 else x for k,x in enumerate(wool(u,.63+.037*v))),'685062')
    for s in (-1,1):
        for j in range(2):
            def hood(u,v):
                a=u*1.97
                r=.84+.18*v+.064*sin(4*a+v*4+j)
                return s*(r*cos(a*.46)+.068*j),-1.06-.77*v+.13*sin(3*a+v*4)-.14*j,.74-1.13*a+.18*v
            surface('Col',35,14,hood,lambda u,v,p:mix('95552f','ffcf4c',.48+.38*sin(4*u+v*6)),False)
            surface('Galon',35,2,lambda u,v:tuple(x*1.014 if k==0 else x for k,x in enumerate(hood(u,.079+.017*v))),'593d2e',False)
b.ops.wm.save_as_mainfile(filepath='/tmp/'+name+'-etude.blend')
with open(Path('labs/epreuves')/(name+'.tete'),'wb') as out:
    for label,vs,fs in data:
        out.write(struct.pack('<16sII',label.encode(),len(vs),len(fs)))
        for v in vs:out.write(struct.pack('<3h3B',*[round(x*8000) for x in v[:3]],*v[3:]))
        for tri in fs:out.write(struct.pack('<3H',*tri))
