"""From Lab root: blender -b -t 4 -P models/patchwork/camp.py"""
import sys,os
sys.path.insert(0,os.path.dirname(__file__))
from couture import *
# Felt garden, fishing kit, picnic table and pantry.
part('terreau')
for i in range(6):
    orb((0,.042,(i-2.5)*.084),(.331,.073,.087),['ae664a','99503e'][i%2])
for s in [-1,1]:
    box((s*.337,.069,0),(.055,.162,.622),'d18b53')
    box((0,.069,s*.288),(.674,.16,.052),'eead61')
    for j in range(7):
        tube([(-.27+j*.09,.109,s*.323),(-.234+j*.09,.109,s*.323)],.009,cream,4)
part('pousse')
for i in range(5):
    a=tau*i/5
    orb((.065*cos(a),.053,.066*sin(a)),(.085,.124,.066),['479844','89b543'][i%2],12,7,-.85*cos(a),.95*sin(a))
for i,(name,col) in enumerate([('courge','f4982a'),('fraise','f45160'),('prune','8e62c0')]):
    part(name)
    if i==0:
        for j in range(7):
            a=tau*j/7
            orb((.081*cos(a),.101,.081*sin(a)),(.079,.111,.079),col)
    else:
        orb((0,.134,0),(.132,.157,.129),col,16,12,warp=lambda x,y,z:(x*(1+1.65*y*(2-i)),y,z*(1+1.65*y*(2-i))))
        if i==1:
            for k in range(23):
                a=k*2.4;h=(k%3)*.06-.05
                orb((.123*cos(a),.13+h,.123*sin(a)),(.009,.015,.009),cream,6,4)
    h=.209 if i==0 else .282
    tube([(0,h-.039,0),(.019,h+.067,0)],.017,'477a37')
    for s in [-1,1]:orb((.056*s,h+.01,0),(.083,.022,.041),'5dae52',10,7,.35*s)
part('ponton')
for i in range(6):
    box((0,.012,(i-2.5)*.165),(.88,.082,.158),['d39a67','e6ae73'][i%2])
    for s in [-1,1]:orb((.32*s,.061,(i-2.5)*.165),(.019,.011,.019),dark,6,4)
for s in [-1,1]:
    tube([(.38*s,-.22,.39),(.38*s,.227,.39)],.07,toast,10)
    for k in range(3):tube([(.38*s+.071*cos(a*tau/12),.11+.03*k,.39+.071*sin(a*tau/12)) for a in range(13)],.016,cream,5)
tube([(.31,.09,0),(.378,.74,.36),(.52,1.04,.65)],[.035,.02,.01],dark)
tube([(.52,1.04,.65),(.52,-.095,.65)],.006,cream)
part('flotteur')
orb((0,0,0),(.076,.124,.076),red)
orb((0,.04,0),(.08,.035,.08),cream)
part('camp')
for k in range(13):
    a=tau*k/13
    orb((.4*cos(a),.078,.4*sin(a)),(.113,.091,.114),['89737b','ba9979'][k%2])
for j in range(3):
    a=j*1.05
    tube([(-.34*cos(a),.103+j*.04,-.34*sin(a)),(.34*cos(a),.103+j*.04,.34*sin(a))],.072,toast)
part('noeud')
for s in [-1,1]:orb((s*.097,0,0),(.101,.104,.057),red,14,9,warp=lambda x,y,z:(x,y*(1+6*s*x),z))
orb((0,0,.03),(.056,.076,.064),'fc8569')
part('fleur')
for i in range(6):
    a=i*tau/6
    orb((.107*cos(a),.107*sin(a),0),(.076,.064,.043),'fff2d6')
orb((0,0,.047),(.078,.078,.045),gold)
part('couronne')
for i in range(5):
    a=tau*i/5
    tube([(.175*cos(a),0,.175*sin(a)),(.203*cos(a),.175,.203*sin(a))],[.122,.016],gold,6)
    orb((.203*cos(a),.175,.203*sin(a)),(.03,)*3,red)
part('etoile')
for i in range(5):
    a=i*tau/5
    tube([(0,.076,0),(.18*cos(a),.076,.18*sin(a))],[.097,.019],'ffb334',7)
orb((0,.078,0),(.08,.09,.08),'ffe58c')
for name,col in [('truite','67bcb1'),('grille','ce754c')]:
    part(name)
    orb((0,.084,0),(.168,.077,.081),col)
    orb((-.167,.085,0),(.05,.088,.024),col)
    for s in [-1,1]:orb((.096,.1,s*.062),(.017,)*3,dark)
part('roti')
orb((0,.057,0),(.145,.076,.09),'d37339')
for j in range(3):tube([(-.07+j*.052,.125,-.036),(-.054+j*.052,.125,.036)],.008,'7e402b')
part('biscuit')
orb((0,.059,0),(.148,.059,.148),'edaa60')
orb((0,.112,0),(.069,.025,.069),red)
pack('labs/patchwork/camp.bin')
b.ops.wm.save_as_mainfile(filepath=os.getenv('CAMP_BLEND','/workspace/Camp-2.9.blend'),compress=True)
