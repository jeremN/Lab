"""From Lab root: blender -b --factory-startup -P models/flottaison/shipyard.py -- /tmp/Flottaison.blend
Coordinates use Blender Z up, with south (-Y) facing the player. One mesh per
rigid assembly. Runtime positions are in metres, quantized to millimetres.
"""
import bpy,sys
from math import sin,cos,pi,hypot,atan2
from mathutils import Vector
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'shared'))
from mesh_export import quantize,vertices_xyz,triangles,write_catalog
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
palette={
    'iron':0x26343e,'slate':0x456373,'bronze':0x955432,'oak':0xd39252,
    'pine':0xffcd86,'ivory':0xffecc4,'rust':0xb54223,'verm':0xe85a2c,
    'teal':0x2a8585,'jade':0x4ab7a0,'mustard':0xffb33e,'glass':0x17516c,
    'warm':0xffda73,'aqua':0x89ecff,'red':0xff5040,'rubber':0x141f28,
    'copper':0xc66a34,'linen':0xebc385,'moss':0x8cad56
}
def linear(code):
    return [((code>>s&255)/255)**2.2 for s in (16,8,0)]+[1]
# Separate paintable surfaces even when they have the same default colour.
paint_start=len(palette)
for coat in ('rust','teal','slate','verm','ivory','mustard','bronze','jade','copper'):
    palette['paint_'+coat]=palette[coat]
materials=[]
for k,c in palette.items():
    material=bpy.data.materials.new(k)
    material.diffuse_color=linear(c)
    material.roughness=.32 if k in ['iron','glass','teal','copper'] else .61
    material.metallic=.42 if k in ['iron','copper','slate'] else .06
    if k in ['warm','red','aqua']:
        material.use_nodes=True
        bsdf=material.node_tree.nodes.get('Principled BSDF')
        bsdf.inputs['Emission Color'].default_value=linear(c)
        bsdf.inputs['Emission Strength'].default_value=.96
    materials.append(material)
slot={k:i for i,k in enumerate(palette)}
asset={}
def start(name):
    global models,objs,origin
    models=asset[name]={}
    objs={}
    idx=len(asset)-1
    origin=((idx%4)*3.35,(idx//4)*3.35,0)
    part('root')
def part(name,pivot=(0,0,0),parent='root'):
    global verts,faces,colors,joint,center,base
    verts,faces,colors=[],[],[]
    joint,center,base=name,Vector(pivot),parent
def finish():
    if joint=='root':detail(next(reversed(asset)))
    name=next(reversed(asset))+'.'+joint
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata([Vector(v)-center for v in verts],[],faces)
    mesh.update()
    assert not mesh.validate(),name
    obj=objs[joint]=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    for material in materials:mesh.materials.append(material)
    for poly,i in zip(mesh.polygons,colors):poly.material_index=i
    offset=center
    if joint=='root':
        obj.location=origin
    else:
        obj.parent=objs[base]
        if base!='root':offset-=objs[base].location
        obj.location=offset
    models[joint]=[base,quantize(offset),vertices_xyz(mesh.vertices),triangles(mesh)]
def sweep(rings,color):
    n=len(rings[0]);i=len(verts)
    for ring in rings:verts.extend(ring)
    faces.append(tuple(reversed(range(i,i+n))))
    for j in range(len(rings)-1):
        for k in range(n):
            a=i+k;b=i+(k+1)%n
            faces.append((a,b,b+n,a+n))
        i+=n
    faces.append(tuple(range(i,i+n)))
    colors.extend([slot[color]]*(2+n*(len(rings)-1)))
def prism(x,y,w,d,levels,color,bevel=.06):
    a=w/2;b=d/2;c=min(bevel,a*.8,b*.8)
    path=[(-a,-b),(a,-b),(a,b),(-a,b)] if not c else [(-a,-b+c),(-a+c,-b),(a-c,-b),(a,-b+c),(a,b-c),(a-c,b),(-a+c,b),(-a,b-c)]
    sweep([[(x+i*r,y+j*r,z) for i,j in path] for z,r in levels],color)
def box(x,y,z,w,d,h,c,cut=0):
    prism(x,y,w,d,[(z,1),(z+h,1)],c,cut)
def lathe(x,y,profile,c,n=16):
    sweep([[(x+r*cos((2*j+1)*pi/n),y+r*sin((2*j+1)*pi/n),z) for j in range(n)] for z,r in profile],c)
def pipe(x,y,z,r,h,c,n=12):
    lathe(x,y,[(z,r),(z+h,r)],c,n)
def beam(p,q,r,c,n=4):
    a,b=Vector(p),Vector(q)
    axis=(b-a).normalized()
    u=axis.orthogonal().normalized()*r;v=axis.cross(u)
    sweep([[tuple(t+u*cos((2*j+1)*pi/n)+v*sin((2*j+1)*pi/n)) for j in range(n)] for t in (a,b)],c)
def path(points,r,c,n=6):
    for a,b in zip(points,points[1:]):beam(a,b,r,c,n)
def collar(x,y,z,r,c,n=16):
    for j in range(n):
        a,b=j*2*pi/n,(j+1)*2*pi/n
        beam((x+r*cos(a),y+r*sin(a),z),(x+r*cos(b),y+r*sin(b),z),.017,c,4)
def rail(x,y,z,w):
    for a in range(5):box(x+w*(a/4-.5),y,z,.025,.025,.25,'iron')
    for h in (.12,.24):box(x,y,z+h,w+.05,.028,.022,'pine')
def wire(start,end,sag=.17,r=.011,bulbs=0):
    # Parabolic span under its own weight with optional pendant lamps.
    def pos(t):
        p=Vector(start).lerp(Vector(end),t)
        p.z-=4*sag*t*(1-t)
        return p
    path([pos(i/8) for i in range(9)],r,'rubber',4)
    for t in (j/(bulbs+1) for j in range(1,bulbs+1)):
        x,y,z=pos(t)
        pipe(x,y,z-.069,.026,.069,'bronze',5)
        pipe(x,y,z-.119,.045,.054,'warm',6)
def conduct(points,r=.032,c='copper'):
    path(points,r,c,6)
    for a,b in zip(points,points[1:]):
        p,q=Vector(a),Vector(b)
        collar=(q-p).normalized()*r*.62
        beam(p-collar,p+collar,r*1.35,'iron',8)
def steps(x,y,z,width=.37,count=3):
    for k in range(count):
        box(x,y-.092*(count-k),z*k/count,width,.109,z/count,'oak')
def ladder(x,y,z,h,n):
    for s in (-1,1):
        box(x+s*.087,y,z,.027,.039,h,'iron')
    for k in range(n):
        box(x,y-.016,z+(.5+k)*h/n,.197,.026,.022,'mustard')
def roof_vent(x,y,z,w=.31,d=.24):
    box(x,y,z,w,d,.104,'iron',.026)
    for j in range(5):box(x+w*(j-2)*.18,y,z+.101,.024,.83*d,.032,'slate')
def awning(x,y,z,w):
    for side in (-1,1):
        box(x+side*w*.427,y-.096,z-.37,.036,.042,.37,'iron')
        beam((x+side*w*.426,y+.035,z-.225),(x+side*w*.426,y-.136,z),.026,'bronze')
    box(x,y,z,w,.314,.048,'paint_teal')
    box(x,y-.161,z,.984*w,.034,.036,'pine')
def panel(x,y,z,w,h,color='slate',face=-1):
    # Recessed plate seams, rust patches and square-head fasteners.
    box(x,y,z,w,.024,h,color,.019)
    for k in (-1,1):
        for j in (.18,.82):
            beam((x+k*w*.408,y,z+h*j),(x+k*w*.408,y+face*.029,z+h*j),min(.022,h*.127),'pine',4)
    box(x-w*.239,y+face*.014,z+.009,w*.228,.007,h*.143,'bronze')

def deck(x,y,w,d,z=.0):
    prism(x,y,w,d,[(z,.97),(z+.083,1),(z+.126,1)],'iron',.105)
    box(x,y,z+.126,w-.08,d-.08,.048,'oak',.11)
    for side in (-1,1):
        # Paired bollards on the deck edge for mooring ropes.
        for aft in (-1,1):
            px,py=x+side*(w*.5-.115),y+aft*(d*.5-.074)
            pipe(px,py,z+.157,.052,.093,'iron',6)
            pipe(px,py,z+.25,.065,.028,'mustard',6)
    for s in (-1,1):
        for j in range(4):
            panel(x+(j-1.5)*w*.222,y+s*d*.5,z+.019,w*.214,.101,
                  'slate' if j%2 else 'bronze',s)
        for j in range(3):
            u=x+s*w*.497
            box(u,y+(j-1)*.39,z+.019,.037,.359,.099,'iron')
            for k in (-1,1):
                box(u+s*.017,y+(j-1)*.39+k*.114,z+.037,.026,.067,.056,'mustard')
def window(x,y,z,w=.23,h=.28,c='warm'):
    box(x,y,z,w+.07,.05,h+.07,'iron')
    box(x,y-.028,z+.035,w,.025,h,c)
    box(x,y-.05,z+.03,.022,.03,h+.01,'bronze')
    box(x,y-.05,z+h*.61,w,.03,.021,'bronze')
    box(x,y-.058,z-.015,w+.1,.105,.04,'pine')
def flag(x,y,z,scale=1):
    pipe(x,y,z,.021,.69*scale,'iron',6)
    box(x+.174*scale,y,z+.456*scale,.35*scale,.028,.194*scale,'verm')
    box(x+.085*scale,y,z+.452*scale,.038*scale,.032,.2*scale,'ivory')
def chimney(x,y,z,h,r=.09):
    pipe(x,y,z,r,h,'iron')
    for t,col in [(.45,'verm'),(.8,'verm'),(.93,'ivory')]:
        pipe(x,y,z+t*h,r*1.14,.043,col)
    pipe(x,y,z+h,r*.76,.004,'rubber')
def shed(x,y,z,w,d,h,shell='teal',roof='rust'):
    box(x,y,z,w,d,h,shell,.04)
    for s in (-1,1):
        for t in (-1,1):box(x+s*(w/2-.024),y+t*(d/2-.02),z,.084,.085,h,'bronze')
        for k in (-.26,0,.26):
            box(x+w*.496*s,y+k*d,z+h*.27,.043,d*.196,h*.48,'iron')
            box(x+(w*.496+.027)*s,y+k*d,z+h*.30,.024,d*.15,h*.41,'warm')
        box(x+w*.5*s,y,z+h*.81,.095,d+.085,.042,'pine')
        box(x,y+s*d*.5,z+h-.1,w+.04,.066,.081,'pine')
    # Gable with standing seams and stepped fascia.
    e=z+h;rise=w*.276;ridge=e+rise
    for s in (-1,1):
        for i in range(5):
            box(x,y+s*(d/2-.016),e+i*rise/5,w*(1-i*.20),.052,rise/5,'oak')
        a=x+s*(w*.5+.09);b=e-.028
        sweep([[(x,yf,ridge),(a,yf,b),(a,yf,b+.085),(x,yf,ridge+.085)][::(-s)] for yf in (y-d/2-.128,y+d/2+.128)],'paint_'+roof)
        for k in range(8):
            yf=y+(k/7-.5)*(d+.24)
            beam((a,yf,b+.087),(x,yf,ridge+.087),.019,'copper')
        for t in (-1,1):
            yf=y+(d*.5+.13)*t
            beam((a,yf,b+.025),(x,yf,ridge+.025),.046,'pine')
    box(x,y,ridge+.059,.071,d+.31,.058,'iron')
    return ridge
def door(x,y,z):
    box(x,y,z,.34,.067,.638,'iron')
    box(x,y-.035,z,.277,.034,.588,'bronze')
    box(x,y-.055,z+.363,.202,.028,.165,'warm')
    box(x+.097,y-.072,z+.266,.032,.043,.036,'mustard')
    box(x,y-.085,z+.647,.42,.242,.051,'pine')
def barrel(x,y,z,r=.14,c='teal'):
    lathe(x,y,[(z,r*.87),(z+.055,r),(z+.326,r),(z+.386,r*.86)],c,10)
    for h in (.058,.29):pipe(x,y,z+h,r*1.05,.031,'iron',10)
    pipe(x+r*.34,y,z+.386,.029,.018,'mustard',6)
def tank(x,y,z,r,h):
    lathe(x,y,[(z,.79*r),(z+.112,r),(z+h-.11,r),(z+h,.74*r)],'teal',14)
    for k in range(3):pipe(x,y,z+.108+(h-.24)*k/2,r*1.052,.033,'pine',14)
    pipe(x,y,z+h,r*.32,.065,'iron',10)

extra=Path(__file__).with_name('naval.py')
exec(compile(extra.read_text(),str(extra),'exec'))
start('beacon')
lathe(0,0,[(0,1.023),(.13,1.023),(.21,.89),(.49,.865),(.61,.742)],'slate',20)
for j in range(16):
    a=pi*j/8
    pipe(.859*cos(a),.859*sin(a),.1,.063,.389,'iron',6)
for i in range(6):
    z=.56+i*.46;r=.754-.055*i
    lathe(0,0,[(z,r),(z+.46,r-.055)],'ivory' if i%2==0 else 'rust',24)
    if i:pipe(0,0,z,r+.016,.031,'bronze',24)
    for j in range(3):
        a=j*2*pi/3+i*.432
        x=(r-.02)*cos(a);y=(r-.02)*sin(a)
        pipe(x,y,z+.075,.054,.271,'iron',6)
        pipe(x*1.045,y*1.045,z+.11,.039,.19,'warm',6)
# Exterior maintenance ladder, painted step markers and insulated doorway.
for side in (-1,1):
    beam((.858,side*.091,.275),(.528,side*.091,3.349),.024,'iron')
    pipe(.245*side,-.977,0,.026,.419,'bronze')
for j in range(18):
    box(.856-.019*j,0,.368+.169*j,.037,.239,.025,'mustard')
box(0,-.738,.163,.405,.159,.651,'bronze',.046)
door(0,-.821,.16)
for j in range(3):box(0,-1.052+j*.094,j*.054,.49,.18,.054,'oak')
lathe(0,0,[(3.29,.49),(3.525,.843),(3.604,.843)],'iron',24)
pipe(0,0,3.588,.854,.061,'copper',24)
for i in range(12):
    a=i*pi/6
    def rad(r,z):return r*cos(a),r*sin(a),z
    beam(rad(.462,3.075),rad(.796,3.52),.044,'iron')
    beam(rad(.799,3.62),rad(.799,3.94),.021,'iron')
    beam(rad(.512,3.65),rad(.512,4.36),.033,'iron')
for z in [3.777,3.94]:collar(0,0,z,.805,'mustard',20)
pipe(0,0,3.65,.477,.68,'warm',24)
for z in [3.71,4.256,4.333]:pipe(0,0,z,.54,.041,'bronze',24)
lathe(0,0,[(4.358,.697),(4.415,.692),(4.611,.531),(4.802,.112)],'paint_rust',24)
for i in range(8):
    a=i*pi/4
    path([(.693*cos(a),.693*sin(a),4.426),(.542*cos(a),.542*sin(a),4.624),(.108*cos(a),.108*sin(a),4.81)],.018,'copper',4)
flag(0,0,4.76,.81)
# Lower observation catwalk and electrical trunking.
lathe(0,0,[(1.36,.703),(1.48,.852),(1.517,.853)],'iron',20)
for j in range(14):
    a=j*pi/7
    beam((.81*cos(a),.81*sin(a),1.515),(.81*cos(a),.81*sin(a),1.764),.022,'copper')
collar(0,0,1.758,.814,'pine',14)
for side in (-1,1):
    conduct([(.11*side,.842,.347),(.11*side,.854,1.457),(.11*side,.703,1.596),(.11*side,.538,3.376)],.034)
    wire((side*.772,.0,1.72),(side*.431,.0,3.354),.147,.013)

finish()

start('home')
deck(0,0,2.1,1.516)
shed(-.22,.094,.174,1.316,1.086,1.528,'teal','rust')
door(-.22,-.464,.174)
for x in (-.625,.185):
    window(x,-.463,.472,.221,.243)
    window(x,-.463,1.079,.315,.346)
box(-.224,-.58,1.001,1.45,.41,.068,'oak')
rail(-.224,-.778,1.066,1.386)
shed(.665,-.116,.174,.716,.818,.806,'ivory','slate')
window(.682,-.54,.455)
chimney(-.613,.415,1.899,.539)
flag(.014,.04,1.983,.85)
steps(-.22,-.577,.174,.443)
wire((-.896,-.53,1.739),(.429,-.538,1.739),.113,.011,4)
for x in (-.717,.27):
    box(x,-.771,1.117,.277,.121,.133,'bronze')
    for i in range(3):pipe(x+(i-1)*.075,-.767,1.231,.054,.091+.032*(i%2),'moss',5)
for y in (-.485,.637):
    conduct([(-.946,y,.193),(-.946,y,1.545),(-.877,y,1.638)],.024)
box(.269,.707,.178,.254,.16,.492,'iron')

finish()

start('kitchen')
deck(0,0,2.021,1.542)
shed(-.217,.105,.174,1.376,.996,.993,'ivory','teal')
box(-.21,-.415,.569,1.025,.054,.436,'iron')
for i in range(4):box(-.582+.248*i,-.447,.609,.224,.036,.357,'warm')
box(-.21,-.579,.514,1.192,.386,.073,'oak')
for i in range(9):box(-.757+i*.136,-.565,1.028,.137,.537,.073,'verm' if i%2==0 else 'ivory')
for i in range(4):pipe(-.615+i*.25,-.651,.593,.069,.083,['pine','teal','rust','mustard'][i])
for sign in (-1,1):pipe(-.21+.53*sign,-.771,.167,.031,.87,'bronze',6)
tank(.721,.078,.176,.303,1.223)
path([(.721,.078,1.444),(.721,.078,1.621),(.631,.078,1.71),(.113,.078,1.71),(.07,.078,1.404)],.055,'copper')
chimney(-.652,.377,1.256,.873,.13)
barrel(.794,-.554,.174,.172,'rust')
wire((-.794,-.815,1.085),(.359,-.815,1.085),.132,.013,4)
conduct([(.727,.401,.193),(.727,.401,.88),(.488,.579,1.004),(.315,.579,1.012)],.039)
for sign in (-1,1):
    beam((-.21+sign*.602,-.234,.819),(-.21+sign*.602,-.747,.954),.036,'iron')
for x in (-.68,-.236,.193):
    pipe(x,-.866,.0,.108,.179,'bronze',8)
    pipe(x,-.866,.179,.124,.031,'mustard',8)

finish()

start('clinic')
deck(0,0,2.168,1.488)
prism(0,.026,1.81,1.22,[(.174,.983),(.875,1),(.98,.916)],'ivory',.168)
for x in (-.576,.576):window(x,-.582,.425,.322,.281,'aqua')
door(0,-.588,.174)
for side in (-1,1):
    for k in range(4):
        box(side*.893,(k-1.5)*.212,.431,.058,.176,.35,'teal')
        box(side*.923,(k-1.5)*.212,.486,.034,.139,.25,'aqua')
    box(side*.291,-.709,.177,.052,.054,.715,'rust')
prism(0,.026,1.97,1.334,[(.921,1),(1.016,1),(1.056,.931)],'paint_teal',.171)
box(0,-.746,.922,.795,.352,.057,'teal')
box(0,.082,1.044,1.062,.902,.537,'ivory',.099)
for y in (-.379,.543):
    box(0,y,1.254,.4,.042,.113,'verm')
    box(0,y,1.108,.115,.044,.404,'verm')
box(0,.08,1.58,1.177,.99,.094,'paint_teal',.119)
for w,d in ((.602,.161),(.161,.602)):box(0,.08,1.675,w,d,.031,'verm')
pipe(-.681,.262,1,.024,1.045,'iron')
pipe(-.681,.262,2.017,.06,.098,'red')
tank(.738,.208,1.055,.122,.511)
for side in (-1,1):
    for j in range(4):
        box(.528*side,-.183+j*.119,1.201,.055,.083,.231,'slate')
    box(.669*side,-.418,1.062,.282,.187,.134,'iron')
    for j in range(4):
        box(.669*side+(j-1.5)*.064,-.417,1.197,.038,.16,.026,'slate')
    rail(.716*side,-.584,1.046,.347)
steps(0,-.704,.174,.46)
wire((-.681,.262,1.955),(.735,.214,1.519),.188)
conduct([(-.465,.644,.196),(-.465,.644,1.093),(-.221,.637,1.274),(-.221,.496,1.274)],.039)
ladder(.43,.673,.163,.978,6)

finish()

start('yard')
deck(0,0,2.117,1.49)
# Hollow workshop with a slipway and an unfinished hull inside.
for s in (-1,1):
    box(-.337+.567*s,.054,.174,.109,1.113,1.129,'slate',.035)
box(-.337,.572,.174,1.104,.075,1.129,'iron')
box(-.337,-.449,.923,1.115,.11,.38,'slate')
for i in range(5):
    box(-.337,.51,.504+.114*i,.79,.06,.062,'bronze' if i%2 else 'oak')
for side in (-1,1):
    x=-.337+.397*side
    box(x,.039,.174,.18,.881,.302,'bronze')
    box(x,.039,.476,.201,.917,.032,'pine')
    for j in range(4):pipe(x,-.265+j*.177,.51,.063,.151,'copper' if j%2 else 'teal',8)
    box(x,.014,.813,.066,.857,.047,'warm')
    box(-.337+.161*side,-.036,.173,.051,1.121,.122,'iron')
for j in range(6):
    y=-.532+.174*j
    r=.12+.14*sin((j+1)*pi/7)
    path([(-.337-r,y,.524),(-.337,y,.284),(-.337+r,y,.524)],.038,'pine',4)
box(-.337,-.091,.262,.074,1.077,.058,'oak')
# Three individual glazed sawteeth over the shipwright's hall.
for j in range(3):
    x=-.757+j*.417
    box(x,.054,1.299,.401,1.124,.134,'teal')
    sweep([[(x-.208,y,1.416),(x-.208,y,1.456),(x+.208,y,1.702),(x+.208,y,1.416)] for y in (-.504,.611)],'oak')
    for y in (-.554,.644):
        beam((x-.222,y,1.449),(x+.218,y,1.707),.043,'mustard')
    sweep([[(x-.231,y,1.441),(x-.231,y,1.491),(x+.214,y,1.753),(x+.214,y,1.703)] for y in (-.567,.668)],'paint_rust')
    for k in range(5):
        y=-.388+k*.218
        box(x+.21,y,1.458,.038,.173,.172,'aqua')
        beam((x-.196,y,1.508),(x+.217,y,1.752),.021,'copper')
for side in (-1,1):
    box(-.337+side*.593,-.504,.173,.096,.112,1.267,'bronze')
    for k in range(6):
        box(-.337+.616*side,-.406+k*.18,.24,.047,.107,.812,'iron')
        box(-.337+.642*side,-.406+k*.18,.852,.026,.084,.173,'aqua')

for side in (-1,1):
    box(-.34+.481*side,-.535,.179,.102,.075,.766,'iron')
    for z in (.257,.745):box(-.34+.481*side,-.583,z,.118,.035,.073,'mustard')
for j in range(3):window(-.69+.35*j,-.531,1.02,.216,.121)
for j in range(4):box(-.64+.205*j,-.602,.893,.194,.082,.071,'mustard' if j%2 else 'iron')
tank(.698,.243,.18,.285,1.127)
chimney(-.792,.461,1.354,1.075,.111)
chimney(-.413,.453,1.354,.779,.081)
path([(.746,-.462,.197),(.746,-.462,.943),(.669,-.462,1.07),(.193,-.462,1.07)],.052,'copper')
for j in range(3):
    beam((.283,-.456,.293+j*.176),(.963,-.456,.293+j*.176),.095,'slate',10)
    for x in (.304,.93):beam((x-.023,-.456,.293+j*.176),(x+.023,-.456,.293+j*.176),.112,'iron',10)
wire((-.79,.473,2.332),(-.414,.455,2.048),.06)
wire((-.415,.451,2.044),(.698,.241,1.386),.163)
ladder(.779,-.066,.341,1.036,7)
conduct([(.699,.263,1.342),(.691,.256,1.603),(.513,.256,1.694),(.212,.256,1.695)],.041)
box(-.344,-.667,.96,.985,.319,.035,'slate')
for s in (-1,1):beam((-.34+s*.377,-.58,.78),(-.34+s*.377,-.789,.942),.021,'iron')
finish()

part('shutter',(-.34,-.581,.881))
for k in range(7):
    box(-.34,-.581,.198+k*.099,.856,.033,.095,'bronze' if k%2 else 'oak')
box(-.34,-.588,.182,.869,.046,.039,'mustard')
finish()

start('store')
deck(0,0,2.118,1.521)
shed(-.25,.236,.174,1.428,.842,1.013,'oak','teal')
for x in (-.542,.061):window(x,-.195,.634,.265,.279)
for j in range(4):
    x=.691;y=.422-.298*j
    barrel(x,y,.173,.148,'rust' if j%2 else 'teal')
for j in range(4):
    x=-.707+.329*j
    for k in range(1+int(j in (1,2))):
        z=.173+.28*k
        box(x,-.47,z,.315,.342,.27,'bronze')
        for s in (-1,1):
            box(x+s*.129,-.47,z,.036,.363,.276,'pine')
            beam((x-.141,-.652,z+.134-.104*s),(x+.141,-.652,z+.134+.104*s),.022,'oak')
for s in (-1,1):
    for j in range(3):
        box(-.25+.702*s,.179,.257+j*.24,.086,.854,.072,'iron')
flag(-.25,.442,1.611,.855)
pipe(.866,.514,.165,.035,1.34,'iron')
wire((-.25,.442,2.088),(.866,.514,1.498),.195,.012,3)
for i in range(3):
    beam((-.843,.195,.935+i*.195),(.406,.195,.935+i*.195),.022,'bronze')
box(-.237,-.457,.81,1.463,.577,.069,'paint_teal')
for x in (-.868,.402):
    beam((x,-.177,.4),(x,-.681,.801),.034,'iron')

finish()

start('engine')
deck(0,0,2.044,1.616)
for s in (-1,1):
    x=s*.581
    tank(x,.167,.174,.322,1.101)
    chimney(x,.167,1.31,.796-.22*s,.141)
    for k in range(2):
        u=x+s*(k-.5)*.167
        path([(u,-.577,.194),(u,-.577,.766),(u,-.482,.847),(u,-.116,.847)],.061,'copper')
        pipe(u,-.577,.337,.081,.067,'slate',8)
    path([(x,.316,1.19),(x,.506,1.329),(x*.644,.494,1.4),(.143*s,.494,1.4),(.143*s,.494,.825)],.077,'bronze')
box(0,.086,.18,.731,1.21,.831,'iron',.118)
for j in range(7):box(0,.114+(j-3)*.127,.998,.658,.067,.067,'slate')
for y,r,c in [(-.421,.419,'copper'),(-.582,.372,'iron'),(-.635,.315,'aqua')]:
    beam((0,y,.622),(0,y-.123,.622),r,c,16)
box(0,.034,1.083,.836,.858,.045,'paint_teal',.063)
wire((-.58,.167,2.12),(.58,.167,1.821),.109,.011,3)
for x in (-.58,.58):
    pipe(x,.166,1.21,.271,.069,'paint_mustard',14)
    box(x,-.219,.944,.319,.181,.166,'iron')
    for j in range(3):box(x+(j-1)*.09,-.313,.989,.054,.021,.063,'aqua')
finish()
part('turbine',(0,-.766,.622))
for j in range(16):
    a=j*pi/8;b=(j+1)*pi/8
    beam((.272*cos(a),-.766,.622+.272*sin(a)),(.272*cos(b),-.766,.622+.272*sin(b)),.024,'copper')
for j in range(6):
    a=j*pi/3
    beam((0,-.766,.622),(.268*cos(a),-.766,.622+.268*sin(a)),.067,'teal')
beam((0,-.714,.622),(0,-.848,.622),.106,'mustard',10)
finish()

start('lab')
deck(0,0,2.011,1.578)
lathe(0,0,[(.174,.79),(.414,.746),(.57,.823),(.612,.835)],'teal',20)
pipe(0,0,.613,.739,.522,'glass',20)
for j in range(16):
    x=.731*cos(j*pi/8);y=.731*sin(j*pi/8)
    pipe(x,y,.64,.047,.49,'pine',6)
    pipe(x,y,.75,.054,.227,'aqua',6)
lathe(0,0,[(1.127,.833),(1.174,.841),(1.214,.689),(1.432,.636),(1.639,.484),(1.76,.268)],'paint_ivory',20)
pipe(0,0,1.731,.308,.187,'iron')
for j in range(10):
    a=pi*j/5
    def rad(r,z):return r*cos(a),r*sin(a),z
    path([rad(.713,1.228),rad(.657,1.444),rad(.493,1.659),rad(.292,1.771)],.024,'bronze')
for x in (-.805,.805):
    pipe(x,.09,.13,.025,1.707,'slate',6)
    pipe(x,.09,1.835,.05,.083,'red')
for s in (-1,1):
    wire((s*.805,.09,1.796),(s*.338,.049,1.723),.091)
    conduct([(s*.871,-.049,.116),(s*.871,-.049,.559),(s*.731,-.049,.658)],.043)
    box(s*.629,-.565,.163,.307,.277,.206,'iron')
    roof_vent(s*.63,-.565,.378,.308,.21)
box(0,-.817,.174,.488,.193,.441,'teal')
window(0,-.917,.228,.225,.241,'aqua')
steps(0,-.848,.174,.48)

finish()
part('radar',(0,0,1.906))
pipe(0,0,1.897,.067,.186,'oak')
# Concave dish swept around a slightly inclined axis.
for j in range(10):
    a=pi*j/5
    def spoke(r):
        return r*cos(a),-.119-r*.34*sin(a)-r*r,2.303+r*.907*sin(a)
    path([spoke(0),spoke(.237),spoke(.455)],.027,'teal')
    b=pi*(j+1)/5
    for r in (.237,.45):
        beam(spoke(r),(r*cos(b),-.119-r*.34*sin(b)-r*r,2.303+r*.907*sin(b)),.024,'pine')
beam((0,-.114,2.301),(0,-.544,2.459),.028,'iron')
beam((0,-.538,2.451),(0,-.59,2.471),.063,'red',8)
finish()

start('dock')
deck(0,0,2.029,1.568)
shed(-.239,.199,.174,1.376,.842,.821,'teal','slate')
for x in (-.688,-.23,.222):window(x,-.233,.436,.222,.267)
box(-.248,-.355,.89,1.523,.433,.061,'paint_verm')
for s in (-1,1):
    x=-.244+s*.674
    box(x,-.489,.174,.057,.058,.778,'pine')
    barrel(x,-.53,.174,.116,'mustard')
pipe(.737,.226,.173,.066,1.935,'bronze')
beam((-.738,.252,1.561),(.896,.252,1.561),.046,'oak')
path([(-.738,.252,1.561),(.737,.252,2.078),(.905,.252,1.56)],.021,'iron')
flag(.737,.227,1.99,.811)
for i in range(5):
    x=-.557+i*.216
    y=.254+.024*(i%2)
    box(x,y,1.403,.153,.028,.141,['red','ivory','mustard','aqua','rust'][i])
    box(x,y,1.473,.012,.014,.091,'iron')
box(-.409,.086,1.2,.56,.451,.259,'teal')
window(-.409,-.149,1.271,.416,.119,'aqua')
box(-.409,.086,1.46,.651,.538,.065,'paint_ivory')
for x in (-.638,-.153):pipe(x,.303,1.118,.029,.447,'iron')

for i in range(3):
    box(.697,-.227,.174+.147*i,.421,.252,.139,['slate','bronze','mustard'][i])
rail(-.211,-.737,.17,.881)
wire((-.706,.257,1.593),(.731,.235,2.38),.254,.011,3)
for s in (-1,1):
    path([(.714,-.203,.612),(.701+s*.183,-.31,.631),(.701+s*.183,-.37,.139)],.016,'iron',4)
steps(-.209,-.718,.174,.47)

finish()

start('crane')
deck(0,0,1.918,1.444)
for s in (-1,1):
    for t in (-1,1):
        x=s*.588;y=t*.478
        box(x,y,.152,.245,.232,.202,'iron',.034)
        beam((x,y,.352),(x*.464,y*.49,1.306),.128,'mustard')
        beam((x,y,.386),(-x*.49,y*.49,1.184),.043,'iron')
    barrel(s*.694,.014,.171,.145,'teal')
pipe(0,0,1.235,.523,.188,'iron',16)
pipe(0,0,1.374,.536,.063,'verm',16)
ladder(-.611,-.499,.32,1.045,7)
for x in (-.618,.618):beam((x,-.478,.313),(x,-.478,1.344),.033,'slate')
box(0,-.478,1.288,1.377,.229,.077,'paint_mustard')
rail(0,-.576,1.361,1.22)

finish()
part('boom',(0,0,1.438))
box(-.04,0,1.438,1.475,.472,.119,'paint_mustard')
box(-.472,0,1.519,.466,.611,.505,'teal',.061)
for i in range(3):box(-.472,0,1.561+i*.139,.493,.65,.053,'iron')
box(.204,-.227,1.558,.423,.423,.395,'iron')
window(.204,-.449,1.6,.295,.206,'aqua')
box(.204,-.225,1.954,.488,.503,.072,'paint_mustard')
for s in (-1,1):
    y=.174*s
    path([(-.531,y,1.964),(-.172,y,2.703),(.331,y,1.515)],.055,'mustard')
    path([(-.541,y,1.889),(-.166,y,2.708),(1.275,y,2.202)],.022,'iron')
    for h in (0,.149):beam((.141,y,1.575+h),(1.284,y,2.047+h),.047,'paint_mustard')
    for j in range(8):
        def diag(k):return .141+.143*k,y,1.575+.059*k+.149*(k%2)
        beam(diag(j),diag(j+1),.033,'pine')
beam((1.242,-.222,2.1),(1.242,.222,2.1),.119,'slate',10)
pipe(-.163,0,2.622,.076,.183,'red',8)
wire((-.509,.157,1.96),(.769,.162,1.87),.177,.012)
box(-.493,0,2.027,.426,.634,.044,'paint_mustard')
for j in range(6):
    x=.36+.14*j
    beam((x,-.174,1.66+.059*j),(x,.174,1.66+.059*j),.027,'slate')
for s in (-1,1):
    y=.249*s
    path([(-.588,y,1.936),(-.444,y,2.194),(-.159,y,2.715),(1.235,y,2.153)],.013,'rubber')
    for i in range(5):box(-.65+.083*i,.307*s,1.653,.022,.038,.279,'copper')
    beam((-.571,y,2.072),(-.466,y,2.199),.043,'iron')
    pipe(-.512,y,2.069,.029,.155,'slate',6)
beam((-.533,-.34,2.211),(-.533,.341,2.211),.036,'iron')
box(-.033,-.348,1.504,.04,.254,.045,'iron')
ladder(-.04,-.415,1.472,.549,4)

finish()
part('cable',(1.236,0,2.098),'boom')
for s in (-1,1):box(1.236,s*.101,1.098,.023,.023,1.,'iron')
finish()
part('hook',(1.236,0,1.098),'boom')
box(1.236,0,1.008,.124,.297,.099,'iron')
box(1.236,0,.779,.194,.276,.239,'verm')
for sign in (-1,1):box(1.236,sign*.096,.777,.198,.04,.235,'pine')
finish()

part('winch',(-.533,0,2.211),'boom')
beam((-.533,-.186,2.211),(-.533,.186,2.211),.117,'bronze',12)
for side in (-1,1):
    beam((-.533,side*.164,2.211),(-.533,side*.21,2.211),.149,'iron',12)
    for i in range(6):
        a=i*pi/3
        beam((-.533,side*.217,2.211),(-.533+.132*cos(a),side*.217,2.211+.132*sin(a)),.019,'mustard')
for j in range(5):
    y=-.149+.06*j
    beam((-.533,y,2.211),(-.533,y+.029,2.211),.122,'slate',12)
finish()

start('tug')
def hull(z,r):
    return [(x*r,y*r,z) for x,y in [(-.912,-.218),(-.817,-.302),(.454,-.302),(.772,-.188),(.934,0),(.772,.188),(.454,.302),(-.817,.302),(-.912,.218)]]
sweep([hull(-.169,.772),hull(.038,.94),hull(.111,1)],'iron')
sweep([hull(.111,1),hull(.205,1)],'paint_verm')
sweep([hull(.205,.974),hull(.224,.974)],'oak')
for s in (-1,1):
    for k in range(6):
        x=-.684+k*.212
        pipe(x,s*.285,.044,.049,.18,'rubber',8)
        pipe(x,s*.273,.223,.009,.094,'pine',5)
    box(-.155,s*.273,.313,1.122,.023,.013,'pine')
    pipe(-.594,s*.087,.222,.044,.271,'iron',8)
    pipe(-.594,s*.087,.425,.049,.049,'mustard',8)
box(-.213,0,.217,.479,.401,.222,'ivory',.058)
box(-.196,0,.441,.467,.362,.137,'teal',.044)
for j in range(3):
    for s in (-1,1):box(-.342+.136*j,.184*s,.457,.097,.016,.093,'warm')
box(-.102,0,.579,.548,.426,.041,'paint_verm')
for s in (-1,1):
    box(.046,.08*s,.453,.022,.13,.092,'warm')
    beam((-.772,s*.196,.224),(-.772,s*.196,.339),.031,'iron',6)
beam((-.817,0,.221),(-.817,0,.27),.072,'slate',8)
for i in range(5):box(-.462+i*.061,-.133,.618,.04,.119,.021,'slate')
pipe(-.14,0,.62,.021,.263,'iron',6)
box(-.14,0,.79,.023,.24,.018,'iron')
pipe(-.14,0,.885,.027,.032,'red',6)
for s in (-1,1):pipe(.669,s*.099,.223,.04,.073,'iron',8)
for side in (-1,1):
    wire((-.614,side*.074,.474),(-.139,0,.835),.077,.009)
    beam((.588,.235*side,.231),(.804,.081*side,.248),.016,'pine')
    box(-.047,side*.229,.591,.085,.043,.039,'red' if side<0 else 'jade')

finish()
part('propeller',(-.837,0,-.071))
for i in range(4):
    a=pi*i/2
    beam((-.837,0,-.071),(-.837,.115*sin(a),-.071+.115*cos(a)),.029,'mustard')
finish()

new=Path(__file__).with_name('districts.py')
exec(compile(new.read_text(),str(new),'exec'))
new=Path(__file__).with_name('offshore.py')
exec(compile(new.read_text(),str(new),'exec'))
new=Path(__file__).with_name('diesel.py')
exec(compile(new.read_text(),str(new),'exec'))
new=Path(__file__).with_name('sections.py')
exec(compile(new.read_text(),str(new),'exec'))
new=Path(__file__).with_name('metropolis.py')
exec(compile(new.read_text(),str(new),'exec'))
new=Path(__file__).with_name('gallery.py')
exec(compile(new.read_text(),str(new),'exec'))
path=Path('labs/flottaison/assets.js')
write_catalog(path,'models/flottaison/shipyard.py',paintStart=paint_start,palette=list(palette.values()),assets=asset,crew=crew)
for name,parts in asset.items():
    print(name,sum(len(item[3])//4 for item in parts.values()),'triangles')
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        view=area.spaces.active
        view.shading.color_type='MATERIAL'
        view.region_3d.view_location=(5,21,1.67)
        view.region_3d.view_distance=48
if '--' in sys.argv:bpy.ops.wm.save_as_mainfile(filepath=sys.argv[sys.argv.index('--')+1],compress=True)

if '--galleries' in sys.argv:
    for obj in list(bpy.context.scene.objects):
        if not obj.name.startswith(':gallery'):
            bpy.data.objects.remove(obj,do_unlink=True)
        elif not obj.parent:
            obj.location=(3*int(obj.name[8])-3,0,0)
    bpy.context.scene.name='Coursives'
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            view=area.spaces.active.region_3d
            view.view_location=(0,-1.5,1)
            view.view_distance=9
    bpy.ops.wm.save_as_mainfile(filepath=str(Path(__file__).with_name('Coursives.blend')),compress=True)
