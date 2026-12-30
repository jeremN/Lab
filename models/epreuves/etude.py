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
        r=w*((.035+.965*(sin(pi*t)**.62)) if taper else 1)
        return line(t)+r*(side*sin(tau*u)+flat*depth*cos(tau*u))
    surface(label,n,22,shape,c)
def gauss(x,y,w,h):return exp(-(x/w)**2-(y/h)**2)
def skull(u,v):
    y=v*2-1; a=(u-.5)*tau
    jaw=sqrt(max(0,1-y*y))*(1-.33*max(0,-y)**1.7)
    x=(.758 if rune else .787)*jaw*sin(a)
    z=.84*cos(a)*sqrt(1-y*y)+max(0,-y)**3*.488-.06
    if cos(a)>0:
        X=abs(x)
        z+=.085*gauss(X-.365,y+.32,.225,.23)-.067*gauss(X-.32,y+.135,.24,.14)+.058*gauss(X-.32,y+.15,.158,.085)
        z+=.09*gauss(x,y+.28,.08,.23)+.119*gauss(x,y+.412,.093,.076)
        z+=.061*gauss(x,y+.61,.19,.094)+.022*gauss(x,y+.842,.163,.08)
    return x,y,z
surface('Visage',144,110,skull,'ffe0cb')
hair='462435' if rune else 'df9957'
light='be7884' if rune else 'ffe8aa'
dark='1a1229' if rune else '753337'
def lock(u,v,p):
    # Reflet cassé en travers des mèches et racines plus froides.
    band=exp(-((p[1]-.38-.084*sin(7*p[0]+u))/.085)**2)
    return mix(mix(dark,hair,.56+.42*cos(6*pi*u)),light,(.27+.54*band+.18*sin(9*v))*(.5+.5*cos(u*tau)))

def wisps(label,curve,width):
    # Rubans fins qui suivent la courbe maîtresse sans se croiser à la racine.
    sweep(label,curve,width,lock,.41)
    for i,offset in enumerate([-.75,-.32,.56,1.08]):
        line=[(x+width*offset*sin(pi*k/3),y,z+width*(.43-.13*abs(offset))*sin(pi*k/3)*1.41) for k,(x,y,z) in enumerate(curve)]
        sweep(label,line,.0045 if i!=1 else .009,light if i in (1,2) else dark,.6,n=4)
oval('Cheveux',(0,.32,-.205),(.837,.81,.82),dark if rune else hair)
for s in [-1,1]:
    oval('Oreille',(s*.719,-.248,.064),(.11,.194,.113),'efac92')
    oval('Conque',(s*.771,-.23,.135),(.048,.116,.05),'b85d52')
    if rune:
        for j in range(10):
            t=j/9
            x=.039+.758*t
            z=.847-.34*t**3
            end=.036+.082*t+.033*sin(j*2.7+s)
            wisps('Frange',[(s*.055,.99,.33),(s*x*.69,1.12,.88),(s*(x+.04),.41,z+.115),(s*(x-.042*sin(j)),end,z)],.089)
        for j in range(6):
            t=j/5
            wisps('Mèche',[(s*.32,.88,.34),(s*(.95+.13*t),.41,.63),(s*(.68+.21*t),-.75,.45),(s*(1.12+.22*sin(j)),-1.85-.84*t,.35-.87*t)],.073)
    else:
        for j in range(8):
            t=j/7
            x=.29+.58*t
            wisps('Frange',[(.113,1.012,.21),(s*.27,1.27,.85),(s*(x+.14),.54,.89-.17*t),(s*(x-.13*sin(j+s)),.18-.7*t+.12*sin(j*1.6),.84-.35*t)],.095)
        for j in range(5):
            t=j/4
            wisps('Boucle',[(s*.63,.68,.54),(s*(1.05-.25*t),-.12,.64),(s*(.35+.32*t),-.65,.51),(s*(.81+.21*sin(j)),-1.31+.52*t,.43)],.032)
    for j in range(18):
        t=j/17
        z=.48-1.42*t
        end=-2.9+.38*sin(11*t) if rune else -.88+.51*t+.28*sin(j*1.72+s)
        sweep('Mèche',[(0,1.01,-.14),(s*.91,1.25,z),(s*(.87+.28*t+.11*sin(j)),-.69,z),(s*(.77+.22*sin(j)),end,z-.21-.46*int(rune))],.165 if rune else .078,lock,.74)
    for j in range(6):
        sweep('Boucle',[(s*.57,.66,.54),(s*(.79+.14*sin(j)),.04,.8),(s*(.52+.1*cos(j)),-.34,.38),(s*(.9+.23*sin(j)),-1.15+.18*j,.29)],.042 if j<3 else .011,lock)
    if not rune:
        for j in range(7):
            t=j/6
            sweep('Boucle',[(.11,1,.41),(s*(.2+.22*t),1.31,.91),(s*(.33+.79*t),.19+.38*t,.95),(s*(.31+.94*t),.09+.17*sin(j),.87-.51*t)],.011+.017*(j%3),light if j%2 else hair)
        oval('Chignon',(.74*s,.811,-.176),(.348,.326,.34),hair)
        for j in range(17):
            phase=j*2.4
            def coil(u,v):
                a=(v-.5)*3.49
                t=phase+a*.57
                radius=.379+.043*cos(phase)+(.065+.016*sin(phase))*cos(u*tau)
                return (s*(.746+radius*(.79*cos(a)*sin(t)+.61*sin(a))),.81+radius*(.79*sin(a)-.61*cos(a)*sin(t)),-.012+radius*cos(a)*cos(t)+.047*sin(u*tau))
            surface('Torsade',8,25,coil,lock)
        for j in range(8):
            t=j/7
            sweep('Torsade',[(s*.52,.632,.07),(s*(.55+.49*t),.75,.65-.11*t),(s*(1.3-.59*t),1.33,.16+.15*t),(s*.9,.83,-.44)],.048+.025*cos(4*j),lock,.72)
        for j in range(9):
            sweep('Torsade',[(s*.64,.54,.07),(s*(1.68-.094*j),.51,.34),(s*(.82+.24*sin(j)),1.71-.08*j,.45),(s*.48,1.03,-.05)],.012,light if j%2 else dark,n=4)
        for j in range(4):
            t=j/3
            wisps('Frange',[(.08,1.05,.11),(s*.21,1.18,.88),(s*(.19+.23*t),.55,.97),(s*(.052+.47*t),.073+.25*t,.819)],.038+t*.041)
        for j in range(2):
            sweep('Ruban',[(s*.81,.82,-.48),(s*1.41,.63,-.69),(s*1.03,-.078,-.58),(s*(1.59-.31*j),-.48-j*.37,-.67)],.063,'302338',.23,False)
        sweep('Épi',[(0,.87,.49),(.61*s,1.62,.35),(.89*s,.8,.44),(.33*s,.566,.51)],.017,light)
    else:
        def rim(u,v):
            a=u*tau
            return .327*s+(.288+.012*cos(v*tau))*sin(a),-.166+(.244+.012*cos(v*tau))*cos(a),.925+.014*sin(v*tau)-s*.052*sin(a)
        surface('Lunettes',52,8,rim,'be8342')
        sweep('Branche',[(.61*s,-.13,.87),(.77*s,-.12,.7),(.81*s,-.13,.33),(.78*s,-.1,.03)],.015,'ce9654',1,False)
if rune:
    for s in [-1,1]:
        for j in range(6):
            t=j/5
            sweep('Mèche',[(s*.66,.63,.54),(s*(.923+.12*t),-.19,.49),(s*(.814+.035*j),-1.6,.71),(s*(1.65-.36*t),-2.21-.48*t,.33+.38*t)],.045,lock)
    sweep('Pont',[(-.045,-.145,.981),(-.029,-.081,.983),(.029,-.081,.983),(.045,-.145,.981)],.014,'cf984d',1,False)
    for j in range(28):
        x=j/27*1.5-.75
        sweep('Mèche',[(0,1.04,-.33),(x*1.1,.72,-1.23),(x*1.13,-1.36,-.92),(x+.18*sin(j),-2.95+.33*cos(j*2.7),-.58)],.137,lock)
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
