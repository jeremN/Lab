"""Generate reusable ship sections in metres. Run from this directory."""
from pathlib import Path
exec(Path('port.py').read_text().split('# Modular pressure')[0])
def shell(sections,k):
    verts=[];faces=[]
    for x,w,h,z in sections:
        for y,t in [(-.68,-1),(.68,-1),(1,-.51),(1,.49),(.69,1),(-.69,1),(-1,.49),(-1,-.51)]:
            verts.append((x,w*y,z+h*t))
    for j in range(len(sections)-1):
        for i in range(8):
            a=8*j+i;b=8*j+(i+1)%8
            faces.append((a,b,b+8,a+8))
    n=len(verts)
    faces.extend([list(range(7,-1,-1)),list(range(n-8,n))])
    m=bpy.data.meshes.new('Pressure shell');m.from_pydata(verts,[],faces)
    o=bpy.data.objects.new('Shell',m);bpy.context.collection.objects.link(o);o['k']=k
    edge=o.modifiers.new('Edges','BEVEL');edge.width=.052;edge.segments=2
for i,(w,h,paint) in enumerate([(4.7,3.8,3),(4,3.2,2),(3.8,2.65,5),(3,2,2),(5,4,1)]):
    shell([(-4,w*.91,h*.86,0),(-3.55,w,h,0),(3.6,w,h,0),(4,w*.91,h*.86,0)],0)
    for x in [-2.5,0,2.5]:
        shell([(x-1.19,w+.12,h+.12,0),(x+1.19,w+.12,h+.12,0)],paint if x!=0 else 1)
    for s in [-1,1]:
        part(0,s*(w+.15),0,6.6,.18,1.3,0)
        for j in range(9):part(j*.72-3,s*(w+.26),0,.41,.13,1.07,1,.02,tilt=.23)
        part(0,s*(w+.24),.83,6.9,.13,.09,6,0)
        part(0,s*w*.42,h+.19,7.85,.29,.26,0)
        for j in [-3,3]:part(j,s*w*.42,h+.34,.38,.55,.09,3)
    if i in (2,4):
        part(0,0,h+.5,2.95,2.95,.76,0,.13,12)
        part(0,0,h+1,2.6,2.1,1,1,.32)
        for s in [-1,1]:part(-1.9,s*.55,h+1,.32,.32,3.4,0,0,8,math.pi/2)
    bake('hold'+str(i))
    shell([(-7,w*.43,h*.39,-.25),(-4,w*.79,h*.8,0),(0,w*.94,h*.9,0)],paint)
    shell([(-5,w*.51,.42,h*.68),(-1,w*.6,.61,h*.8)],0)
    for s in [-1,1]:
        for j in range(7):part(-4.64+j*.5,s*w*(.526+j*.011),h*(.69+j*.018),.32,.19,.25,4,0)
        part(-2.2,s*w*.37,h*.92,.29,.29,1.8,1,0,8)
    bake('bow'+str(i))
    for s in [-1,1]:
        for x,d,k in [(0,3.1,0),(.72,3.36,1),(1.44,2.8,0),(2.16,3,paint),(2.88,3.2,0),(3.31,2.44,4)]:
            part(x,s*w*.54,0,d,d,.69 if x<3 else .22,k,.04,12,math.pi/2)
    bake('jet'+str(i))
# Telescopic hydraulic links along X, with a pivot on each end
part(2,0,0,4,.83,.94,3,.18)
for x in [0,4]:
    part(x,0,0,1.36,1.36,1.02,0,.04,12)
    part(x,0,0,.78,.78,1.16,2,.05,12)
for s in [-1,1]:
    part(2,s*.47,0,.21,.21,3.6,1,0,8,math.pi/2)
    part(1.43,s*.47,0,.31,.31,1.85,0,0,8,math.pi/2)
bake('arm')
for x in [-.84,.84]:
    part(x,0,0,.48,1.5,9,1,.12)
    for z in [-4,0,4]:part(x,0,z,.69,1.77,.54,0)
for i in range(4):
    part(0,0,2*i-3,.29,.77,2.58,2,.04,tilt=(-1)**i*.69)
    part(0,0,2*i-4,1.62,1.2,.19,1)
part(0,-.8,0,.15,.13,7.5,6,0)
bake('rib')
import gzip
# Ribbed inspection vault. Keystones, gold mullions and recessed lancets.
for s in [-1,1]:
    part(s*4.25,0,9,.98,1.56,18,0,.19)
    for j in range(3):
        part(s*(3.65+j*.37),-.86,9,.21,.53,18,1,.09,8)
    for j in range(6):
        part(s*4.2,0,j*3+.4,1.74,2,.47,1,.065)
        part(s*4.2,-1,j*3+.4,.83,.11,.14,6,0)
    part(s*2.15,0,21,1.25,1.88,8.2,1,.12,tilt=-s*.56)
    part(s*2.15,-1,21,.11,.21,7.88,6,0,tilt=-s*.56)
    part(s*3.13,0,18,.66,1.01,5.63,2,.06,tilt=-s*.35)
    part(s*1.16,.5,14,.18,.19,14,3,0)
    for i in range(3):
        part(s*1.9,.55,10+i*3,.65,.14,2.38,6,0)
part(0,0,23.91,1.69,2.32,2.08,3,.32)
bake('vault')
# Containment columns with braided conduits, bus bars and service lamps.
for i in range(12):
    a=math.tau*i/12
    x,y=1.73*math.sin(a),1.73*math.cos(a)
    part(x,y,0,.155,.155,8,3 if i%2 else 1,.02,8)
    for z in [-3.6,-.4,3.55]:
        part(x,y,z,.32,.32,.46,0,.04,8)
        part(x,y,z+.25,.25,.25,.06,6,0,8)
bake('core')
Path('foundry.bin').write_bytes(gzip.compress(json.dumps(out,separators=(',',':')).encode(),mtime=0))
