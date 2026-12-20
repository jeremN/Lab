"""Close-range urban assets. Loaded by atelier.py in the same Blender scene."""
from mathutils import Vector
catalog={}

def beam(a,b,r,m,n=6):
    # Circular section perpendicular to the pipe, including diagonal braces.
    a,b=Vector(a),Vector(b)
    axis=(b-a).normalized()
    u=axis.orthogonal().normalized()*r
    v=axis.cross(u)
    base=len(verts)
    for center in (a,b):
        for j in range(n):
            angle=2*pi*j/n
            verts.append(tuple(center+u*cos(angle)+v*sin(angle)))
    for j in range(n):
        i,k=base+j,base+(j+1)%n
        faces.append((i,k,k+n,i+n))
        roles.append(m)
    faces.extend([tuple(base+j for j in reversed(range(n))),tuple(base+n+j for j in range(n))])
    roles.extend([m,m])

def conduit(path,r,m):
    for a,b in zip(path,path[1:]):
        beam(a,b,r,m,8)
        d=(Vector(b)-Vector(a)).normalized()*.012
        beam(Vector(a)-d,Vector(a)+d,r*1.35,6,8)

def hall(x,y,w,d,h):
    box(x,y,.045,w,d,h,6)
    box(x,y,h-.05,w+.012,d+.012,.075,2)
    for j in range(5):
        a=x+w*(j-2)/5
        loft(a,y,w*.2,d,[(h+.04,1,0,0),(h+.115,.82,0,w*.016)],1,4)
        box(a+.014,y,h+.115,w*.114,d*.76,.012,8)
        box(a,y-d*.505,.05,w*.15,.021,h*.46,0)
        box(a,y-d*.546,h*.46+.05,w*.187,.064,.012,5)
    for side in (-1,1):
        for j in range(5):
            box(x+w*side*.501,y+d*(j-2)/5,.04,.021,.027,h+.031,1)

def tank(x,y,r,h):
    loft(x,y,2*r,2*r,[(.05,.82,0,0),(.09,1,0,0),(h,1,0,0),(h+.045,.73,0,0),(h+.064,.24,0,0)],1,14)
    for k in range(4):
        deck(x,y,.08+(h-.1)*k/3,r*2.08,r*2.08,.015,5 if k==3 else 6,14)
    for sign in (-1,1):
        box(x+sign*.019,y-r,.05,.009,.012,h,0)
    for i in range(8):
        box(x,y-r,.07+(h-.06)*i/8,.053,.013,.008,6)

def railing(x,y,z,length,steps):
    for i in range(steps+1):
        box(x+length*i/steps,y,z,.006,.007,.052,6)
    for h in (.023,.049):
        box(x+length*.5,y,z+h,length,.007,.006,1)

for kind in ('works','thermal','fusion'):
    verts,faces,roles=[],[],[]
    deck(0,0,0,.98,.95,.05,6)
    hall(-.171,-.2,.515,.327,.265)
    if kind=='works':
        for i in range(3):tank(-.306+i*.273,.202,.111,.42+i*.092)
        hall(.256,-.19,.28,.31,.16)
        for k in range(3):
            y=.025+k*.033
            conduit([(-.3,y,.17),(-.3,y,.367),(.36,y,.367),(.36,y,.12)],.013,7)
    else:
        for i in (-1,1):
            x=i*.202
            if kind=='thermal':
                loft(x,.207,.346,.346,[(.05,1,0,0),(.26,.64,0,0),(.46,.57,0,0),(.67,.78,0,0)],9,18)
                for z,w in [(.09,.34),(.57,.249),(.648,.287)]:
                    deck(x,.207,z,w,w,.022,7,18)
                deck(x,.207,.67,.242,.242,.004,0,18)
            else:
                loft(x,.207,.38,.38,[(.05,1,0,0),(.32,1,0,0),(.47,.8,0,0),(.55,.23,0,0)],1,16)
                for j in range(9):
                    a=2*pi*j/9
                    beam((x+.193*cos(a),.207+.193*sin(a),.31),(x+.063*cos(a),.207+.063*sin(a),.562),.012,6)
                deck(x,.207,.29,.405,.405,.035,3,16)
        for i in range(2):
            x=.207+i*.131
            loft(x,-.29,.108,.108,[(.05,1,0,0),(.73,.65,0,0)],6,10)
            for k in range(4):deck(x,-.29,.6+k*.035,.085,.085,.021,5 if k%2 else 1,10)
    for k in range(3):
        x=.17+.088*k
        conduit([(x,-.15,.06),(x,-.15,.24),(x,-.11,.28),(x,.16,.28)],.023,5 if k==1 else 0)
    for i in range(4):
        box(-.37+i*.122,-.424,.05,.066,.044,.008,1)
    railing(-.422,-.37,.308,.50,7)
    for i in range(2):
        deck(-.336+i*.25,-.2,.38,.085,.085,.047,6,12)
        deck(-.336+i*.25,-.2,.427,.069,.069,.009,0,12)
        for j in range(3):box(-.336+i*.25,-.22+j*.02,.436,.059,.006,.006,6)
    save(kind)

verts,faces,roles=[],[],[]
box(0,0,0,.97,.99,.053,6)
hall(-.226,.07,.45,.67,.273)
for i in range(3):
    x=.088+.146*i
    for j in range(3):
        y=.13+j*.113
        box(x,y,.053,.135,.093,.115,[7,8,5][(i+j)%3])
        for k in range(4):box(x-.05+.034*k,y-.047,.053,.006,.007,.109,6)
for s in (-1,1):
    box(.27+s*.128,-.225,.05,.022,.49,.018,0)
    for t in (-1,1):
        y=-.225+t*.145
        beam((.27+s*.128,y,.07),(.27+s*.073,y,.56),.022,5)
        box(.27+s*.128,y,.07,.066,.087,.055,0)
    beam((.27+s*.128,-.37,.14),(.27+s*.073,-.08,.51),.012,1)
deck(.27,-.225,.532,.29,.35,.064,0,12)
save('terminalHD')

# Independent pivot at the turntable. The cable and spreader follow the boom.
verts,faces,roles=[],[],[]
box(.206,0,0,.944,.089,.056,5)
box(-.19,0,.055,.153,.149,.106,6)
box(.018,-.077,.042,.118,.098,.072,2)
for s in (-1,1):
    y=s*.039
    beam((-.16,y,.056),(0,y,.291),.016,5)
    beam((.067,y,.055),(0,y,.291),.015,5)
    for x in (-.26,.39,.66):beam((0,y,.291),(x,y,.054),.006,0)
    for j in range(10):
        x=.078+.058*j
        beam((x,y,.056),(x+.058,y,.105),.006,1,4)
    box(.375,y,.1,.61,.015,.013,5)
save('jib')

verts,faces,roles=[],[],[]
loft(0,0,.98,.76,[(0,.79,0,0),(.079,1,0,0),(.162,1,0,0)],0,10)
deck(0,0,.162,.976,.752,.022,7,10)
for j in range(3):
    for k in range(3):
        x,y=-.15+.187*j,(k-1)*.201
        for l in range(1+(j+k)%2):
            box(x,y,.184+l*.084,.171,.187,.079,[1,7,8,5][(j+2*k+l)%4])
box(-.319,0,.18,.145,.42,.202,1)
box(-.319,0,.38,.16,.53,.066,2)
box(-.319,0,.446,.173,.56,.019,1)
box(-.319,0,.465,.014,.026,.13,0)
box(-.319,0,.56,.017,.24,.012,6)
for y in (-.24,.24):deck(-.284,y,.18,.05,.067,.174,5,8)
for sign in (-1,1):
    railing(-.335,.319*sign,.184,.68,11)
    box(-.319,.219*sign,.291,.156,.061,.018,6)
    for j in range(4):
        box(-.376+j*.037,.214*sign,.338,.023,.014,.028,0)
    for j in range(3):
        for k in range(5):
            box(-.218+j*.187+k*.034,sign*.295,.19,.007,.009,.066,6)
    deck(.377,.12*sign,.184,.049,.049,.041,6,8)
    deck(.377,.12*sign,.225,.058,.058,.009,0,8)
box(-.319,-.032,.57,.079,.023,.022,3)
for j in range(4):box(-.331+j*.036,-.236,.195,.014,.017,.093,5)
save('freighter')

for kind in ('arcology','research','anchor'):
    verts,faces,roles=[],[],[]
    deck(0,0,0,.965,.963,.058,0,12)
    deck(0,0,.058,.941,.941,.023,1,12)
    if kind=='arcology':
        for j in range(8):
            a=pi*j/4
            x,y=.319*cos(a),.319*sin(a)
            h=.59+.21*cos(a+.53)
            loft(x,y,.226,.221,[(.081,1,a,0),(h,.78,a,.043*cos(a))],2,8)
            for k in range(4):
                z=.08+(h-.08)*(k+1)/4
                deck(x+.043*cos(a)*(k+1)/4,y,z,.254-.011*k,.255-.01*k,.019,1,8,1,a)
            plant(x+.043*cos(a),y,h+.019,.058)
        deck(0,0,.081,.29,.29,.026,3,20)
        for j in range(16):
            a,b=j*pi/8,(j+1)*pi/8
            beam((.329*cos(a),.329*sin(a),.345),(.329*cos(b),.329*sin(b),.345),.032,5)
    if kind=='research':
        loft(0,0,.59,.59,[(.081,1,0,0),(.32,.91,0,0),(.459,.68,0,0),(.533,.31,0,0)],2,20)
        for j in range(12):
            a=pi*j/6
            beam((.286*cos(a),.286*sin(a),.31),(.105*cos(a),.105*sin(a),.543),.012,1)
            deck(.367*cos(a),.367*sin(a),.08,.166,.167,.165+.059*(j%2),6,6,1,a)
        for z,r in [(.18,.64),(.33,.56),(.52,.26)]:deck(0,0,z,r,r,.021,3,20)
        deck(0,0,.53,.16,.16,.072,0,12)
        for j in range(12):
            a=pi*j/6
            x,y=.367*cos(a),.367*sin(a)
            h=.245+.059*(j%2)
            deck(x,y,.131,.17,.17,.066,2,6,1,a)
            deck(x,y,h,.164,.164,.014,1,6,1,a)
            deck(x,y,h+.014,.119,.119,.022,8,6,1,a)
            deck(x,y,h+.036,.057,.057,.009,6,8)
            beam((.451*cos(a),.451*sin(a),.09),(.451*cos(a),.451*sin(a),h),.012,5)
        for j in range(5):
            box(0,-.496+j*.018,.015+.013*j,.125,.043,.014,9)
        for sign in (-1,1):
            box(sign*.051,-.463,.084,.013,.011,.085,0)
        box(0,-.447,.175,.13,.087,.011,5)
        deck(0,0,.602,.119,.119,.009,6,12)
        deck(0,0,.611,.029,.029,.064,1,8)
        loft(0,0,.17,.17,[(.675,.25,0,0),(.71,1,0,.024)],6,12)
        deck(.024,0,.71,.157,.157,.006,8,12)
        deck(.024,0,.716,.012,.012,.057,3,6)
    if kind=='anchor':
        for j in range(4):
            a=pi*j/2
            for sign in (-1,1):
                t=a+sign*.33
                beam((.38*cos(t),.38*sin(t),.08),(.092*cos(a),.092*sin(a),1.24),.029,1)
            for i in range(5):
                r=.37-i*.058
                beam((r*cos(a-.33),r*sin(a-.33),.13+i*.224),(r*cos(a+.33),r*sin(a+.33),.13+i*.224),.018,5)
        deck(0,0,.08,.173,.173,1.42,0,12)
        for z in (.47,.91,1.21,1.39):
            deck(0,0,z,.377,.377,.071,6,12)
            deck(0,0,z+.071,.371,.371,.021,3,12)
        for i in range(9):
            deck(0,0,.11+i*.131,.189,.189,.021,7,12)
        for i in range(8):
            a=pi*i/4
            x,y=.356*cos(a),.356*sin(a)
            deck(x,y,.081,.123,.123,.078,6,8)
            deck(x,y,.159,.119,.119,.019,3,8)
    save(kind)
Path('labs/emergence/infrastructure.js').write_text('// Generated by atelier.py\nexport const infrastructure='+json.dumps(catalog,separators=(',',':'))+'\n')
