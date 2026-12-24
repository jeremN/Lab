"""blender -b -P models/alcove/quais.py"""
from pathlib import Path
import sys
sys.argv+=['400','1']
folder=Path(__file__).parent
exec((folder/'quartier.py').read_text().split('# The meadow')[0])
sc['quais']=1
box(0,0,-.55,55,55,.48,'389fba',B=0)
for i in range(72):
    x=(i-35.5)*.274
    box(x,-2,-.12,.265,3.8,.24,choice(['ac663d','c2854c','d99b58']),B=.03)
for i in range(150):
    x=U(-17,17);y=U(-9,12)
    dot(x,y,-.31,U(.08,.51),.045,.027,choice(['66d7cf','adede5']))
for x in [-6,0,6]:
    cyl(x,2,.021,2.4,.32,wood,n=48)
    cyl(x,2,.193,2.36,.1,'e8c489',n=48)
    for j in range(13):
        a=tau*j/13
        cyl(x+2.35*cos(a),2+2.35*sin(a),-.029,.12,.88,wood)
        cyl(x+2.35*cos(a),2+2.35*sin(a),.31,.13,.09,cream)
    for j in range(6):box(x,-.64+j*.174,.041+j*.038,1.3,.175,.1,'da9556')
for x in range(-9,10,3):
    lamp(x,-3.69)
    if x%6:lamp(x,-.36)
# Lighthouse and cutter
for j in range(5):cyl(-6,2,.58+j*.65,1.12-.103*j,.65,red if j%2 else chalk,.91)
for z in [3.58,4.52]:cyl(-6,2,z,.94,.13,ink)
cyl(-6,2,4.05,.64,.91,'ffce69')
for j in range(10):cyl(-6+.68*cos(j*tau/10),2+.68*sin(j*tau/10),4,.047,.92,ink)
cyl(-6,2,4.89,1,.68,red,.06)
dot(-6,2,5.27,.14,.14,.14,gold)
box(-6,.96,.89,.76,.17,1.3,wood)
for x in (-7.56,-4.54):
    dot(x,1.4,.49,.41,.88,.36,ink)
    cyl(x,1.4,1.34,.04,1.8,wood)
    obj(mesh('Voile',[(x,1,1),(x+.7,1,1),(x,1,2.25)],[(0,1,2)],cream))
# Steam-powered floating foundry
for i in range(3):
    x=i*.87-.87
    box(x,2,1.13,.91,2.3,1.72,sea)
    box(x,2,2,.94,2.38,.22,ink)
    for z in [.72,1.43]:box(x,.83,z,.66,.08,.28,'ffce69')
    for j in range(5):
        cyl(x,2.44,2.3+j*(.34+i*.033),.34,.35+i*.033,red if j%2 else cream)
    cyl(x,2.44,3.8+i*.14,.423,.21,ink)
for s in (-1,1):
    for i in range(12):
        a=i*pi/6
        bar((s*1.59,1.68,1.08),(s*1.59,1.68+cos(a),1.08+sin(a)),.067,gold)
        box(s*1.59,1.68+cos(a),1.08+sin(a),.54,.21,.21,wood)
# Orbital garden
for i in range(6):
    a=tau*i/6
    x=6+1.41*cos(a);y=2+1.41*sin(a)
    for j in range(4+i%3):
        cyl(x,y,.49+j*.36,.46,.32,cream if j%2 else ink)
    dot(x,y,.39+(4+i%3)*.36,.43,.43,.31,sea)
cyl(6,2,1.69,.67,2.9,cream,.49)
dot(6,2,3.63,1.14,1.14,1.14,'328bac',3)
for j in range(44):
    a=j*tau/44
    def orbit(a):return (6+1.64*cos(a),2+1.46*sin(a),3.62+.69*sin(a))
    bar(orbit(a),orbit(a+tau/44),.068,gold)
    if j%11==0:dot(*orbit(a),.19,.19,.19,'ffce69')
for j in range(17):
    x=U(-14,14);y=U(7,11)
    dot(x,y,-.4,2,1.89,U(1,4),'538e87')
b.context.view_layer.update()
b.context.preferences.filepaths.save_version=0
b.ops.wm.save_as_mainfile(filepath=str(folder/'Quais.blend'),compress=True)
exec((folder/'visite.py').read_text())
