"""Run blender -b -P artisan.py next to port.py."""
from pathlib import Path
exec(Path('port.py').read_text().split('# Modular pressure')[0])
# Suited technician at 1:1, visor facing +Z in the runtime scene.
part(0,0,1.08,.54,.39,.61,3,.109)
part(0,.24,1.12,.42,.19,.53,1)
part(0,-.21,1.18,.24,.05,.16,0)
for i in [-1,0,1]:part(i*.059,-.241,1.20,.029,.012,.029,6 if i else 4,0)
for z,d,h,k in [(1.37,.38,.09,0),(1.43,.44,.056,2),(1.61,.46,.353,2),(1.8,.29,.03,3)]:
    part(0,0,z,d,d,h,k,.05,12)
part(0,-.16,1.607,.405,.21,.23,0,.07)
part(.03,-.269,1.65,.226,.007,.023,4,0)
part(0,0,.84,.59,.409,.116,0)
for s in [-1,1]:
    part(s*.245,.19,1.12,.117,.117,.507,2,.026,10)
    part(s*.215,0,1.6,.096,.169,.169,1,.024,10,math.pi/2)
    part(s*.316,0,1.217,.187,.30,.23,2)
    part(s*.359,0,1.024,.162,.237,.27,3,tilt=-s*.18)
    part(s*.391,0,.767,.155,.209,.31,1,tilt=-s*.09)
    part(s*.385,0,.79,.169,.224,.043,6)
    part(s*.4,-.038,.57,.14,.21,.153,0)
bake('suit')
part(0,0,-.18,.224,.265,.37,1)
part(0,-.12,-.357,.193,.126,.19,3)
part(0,0,-.535,.218,.221,.337,2)
part(0,0,-.58,.238,.238,.062,3)
part(0,-.05,-.738,.25,.362,.165,0)
bake('boot')
# Armoured service launch
part(0,0,0,11,3.8,2.4,1,.73)
part(-4.3,0,.9,3.1,3.32,1.87,2,.6)
part(-5.46,0,1.19,.94,2.81,.61,0)
for i in range(5):
    part(-2.01+1.23*i,0,1.37,1.18,3.66,1.21,3 if i==1 else 2,.2)
for s in [-1,1]:
    part(1.34,s*2.15,0,6.8,1.34,1.5,0,.32)
    for x,k,d in [(4.76,1,1.52),(5.14,3,1.6),(5.36,0,1.41),(5.58,4,1.01)]:
        part(x,s*2.15,0,d,d,.36,k,0,12,math.pi/2)
bake('launch')
# Raked lattice support with conduit clamps
for j in [-1,1]:
    part(j*1.12,0,0,.21,.42,8,2)
    part(j*.88,.28,0,.14,.14,8,3,0,8)
for i in range(4):
    part(0,0,i*2-3,.22,.33,2.84,1,tilt=(-1)**i*.79)
    part(0,0,i*2-3.94,2.55,.48,.165,0)
bake('pier')
with open('artisan.json','w') as f:json.dump(out,f,separators=(',',':'))
