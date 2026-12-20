"""Production buildings. Executed by shipyard.py in the same Blender scene."""

def greenhouse(x,y,z,w,d):
    # Open ribs leave the beds visible through the glazed clerestory.
    box(x,y,z,w,d,.18,'bronze',.055)
    box(x,y,z+.18,w*.93,d*.94,.04,'rubber')
    for s in (-1,1):
        for i in range(6):
            pos=(x+s*w*.191,y+d*(i-2.5)*.148,z+.217)
            lathe(*pos[:2],[(pos[2],.038),(pos[2]+.129,.105),(pos[2]+.22+(i%2)*.055,.046)],'moss' if (i+s)%3 else 'jade',5)
        box(x+s*w*.479,y,z+.151,.042,d,.262,'paint_teal')
        for k in range(4):
            fy=y+d*(k/3-.5)
            path([(x+s*w*.492,fy,z+.31),(x+s*w*.492,fy,z+.85),
                  (x+s*w*.316,fy,z+1.079),(x,fy,z+1.205)],.027,'ivory',4)
        box(x+s*w*.478,y,z+.82,.041,d,.064,'bronze')
        # Opaque upper sunshade and narrow aquamarine glass band.
        sweep([[(x,b,z+1.159),(x+s*w*.315,b,z+1.036),(x+s*w*.315,b,z+1.065),
                (x,b,z+1.193)][::(-s)] for b in (y-d/2,y+d/2)],'paint_jade')
        box(x,y+s*d*.5,z+.435,w,.028,.098,'glass')
        box(x,y+s*d*.5,z+.531,w,.038,.03,'pine')
    box(x,y,z+1.181,.065,d+.095,.058,'iron')

start('farm')
deck(0,0,2.088,1.692)
greenhouse(-.536,.186,.173,.794,1.059)
greenhouse(.406,.199,.173,.86,1.129)
for j in range(3):
    x=(j-1)*.579
    box(x,-.611,.181,.537,.317,.22,'oak',.044)
    for k in range(3):
        px=x+(k-1)*.167
        lathe(px,-.603,[(.402,.048),(.51,.113),(.578,.036)],'moss' if (k+j)%3 else 'mustard',6)
        if k==1:pipe(px,-.639,.556,.046,.069,'verm',5)
for s in (-1,1):
    pipe(s*.975,-.337,.171,.026,1.245,'slate',6)
wire((-.975,-.337,1.41),(.975,-.337,1.41),.17,.011,5)
pipe(.927,.56,.165,.058,1.608,'iron')
flag(.927,.56,1.706,.619)
conduct([(-.98,.556,.234),(-.98,.556,.757),(-.98,.391,.914),(-.98,-.356,.914),
         (-.98,-.543,.742),(-.98,-.543,.31),(.948,-.543,.31),(.948,.554,.31)],.036)
finish()

start('water')
deck(0,0,2.034,1.702)
# Twin distillation columns with baffles, brine collector and intake manifold.
for s in (-1,1):
    x=.557*s
    tank(x,.197,.172,.39,1.34)
    for j in range(3):
        z=.466+j*.357
        pipe(x,.197,z,.398,.17,'glass',16)
        pipe(x,.197,z+.053,.401,.049,'aqua',16)
    lathe(x,.197,[(1.492,.325),(1.603,.283),(1.673,.129)],'paint_teal',14)
    for k in range(3):
        u=x+(k-1)*.157
        pipe(u,-.447,.178,.068,.607,'ivory',8)
        pipe(u,-.447,.676,.077,.101,'jade',8)
        path([(u,-.447,.758),(u,-.447,.878),(u,-.193,.878)],.029,'copper')
    box(x,-.45,.175,.589,.214,.083,'iron')
    conduct([(x,.197,1.653),(x,.197,1.928),(x-s*.13,.197,2.038),
             (.04*s,.197,2.038),(.04*s,.197,1.044)],.061,'copper')
    conduct([(x,-.18,.332),(x,-.737,.332),(.068*s,-.737,.332)],.048,'teal')
box(0,-.209,.181,.471,.447,.835,'slate',.063)
box(0,-.209,1.009,.544,.495,.061,'paint_teal',.027)
for j in range(5):box(0,-.448,.736+j*.049,.413,.058,.024,'iron')
beam((0,-.41,.481),(0,-.648,.481),.202,'bronze',12)
pipe(.915,.557,.163,.025,1.607,'iron')
wire((.915,.557,1.751),(.057,.197,2.02),.137)
finish()
part('intake',(0,-.653,.481))
for i in range(6):
    a=pi*i/3
    beam((0,-.653,.481),(.172*cos(a),-.653,.481+.172*sin(a)),.044,'aqua')
beam((0,-.615,.481),(0,-.738,.481),.067,'iron',8)
finish()

start('power')
deck(0,0,2.04,1.602)
# Counterweighted offshore wind turbine and inclined PV racks.
for s in (-1,1):
    x=s*.651
    box(x,.02,.165,.624,1.203,.325,'iron',.051)
    for i in range(5):
        box(x,-.57,.196+i*.052,.534,.039,.023,'slate')
    for j in range(4):
        for k in range(2):
            left=x+(k-1)*.29+.009
            y0=-.566+j*.281
            z0=.586+.139*j
            sweep([[(left,y,z),(left,y,z+.036),(left+.271,y,z+.036),(left+.271,y,z)]
                   for y,z in ((y0,z0),(y0+.266,z0+.129))],'glass')
            for n in range(2):
                box(left+.136,y0+.093+n*.084,z0+.081+n*.042,.266,.009,.012,'slate')
    for sign in (-1,1):
        u=x+sign*.297
        beam((u,-.591,.592),(u,.563,1.164),.019,'pine')
        beam((u,.536,.496),(u,.536,1.146),.019,'slate')
    conduct([(x,-.654,.227),(.13*s,-.654,.227),(.13*s,.153,.227)],.037)
lathe(0,.122,[(.174,.288),(.318,.299),(1.801,.123),(2.098,.097)],'ivory',14)
for z,r in [(.343,.298),(.713,.261),(1.437,.181),(1.963,.128)]:pipe(0,.122,z,r,.082,'paint_verm')
box(0,.081,1.991,.321,.689,.269,'paint_verm',.089)
box(0,.335,2.253,.187,.113,.087,'red')
wire((0,.381,2.117),(.879,.565,.689),.196)
finish()
part('rotor',(0,-.327,2.112))
for i in range(3):
    a=i*2*pi/3
    def airfoil(r,d):
        width=.044*r
        def blade(x,y):return r*cos(a)-x*sin(a),-.327+y,2.112+r*sin(a)+x*cos(a)
        return [blade(-d+width,.012),blade(d+width,.026),blade(d+width,-.024),blade(-d+width,-.014)]
    sweep([airfoil(.037,.045),airfoil(.276,.113),airfoil(.792,.043)],'ivory')
    sweep([airfoil(.792,.043),airfoil(.934,.025)],'paint_verm')
beam((0,-.252,2.112),(0,-.437,2.112),.136,'mustard',12)
finish()

start('fuel')
deck(0,0,2.192,1.707)
# Fractionating tower and high-pressure feed plant.
x,y=-.439,.222
lathe(x,y,[(.174,.391),(.348,.339),(1.816,.287),(2.043,.171)],'slate',14)
for i in range(5):
    r=.353-i*.011
    z=.406+i*.344
    pipe(x,y,z,r,.049,'paint_mustard',14)
    if i%2==0:
        pipe(x,y,z+.055,r+.092,.044,'iron',14)
        collar(x,y,z+.286,r+.066,'pine',12)
        for k in range(6):
            a=k*pi/3
            pipe(x+(r+.066)*cos(a),y+(r+.066)*sin(a),z+.083,.017,.204,'rust',5)
ladder(x,-.263,.188,1.917,12)
chimney(x,y,2.041,.583,.104)
tank(.506,.186,.174,.394,.907)
lathe(.506,.186,[(1.074,.304),(1.157,.266),(1.228,.114)],'paint_verm',12)
for i in range(3):
    u=-.177+i*.289
    conduct([(u,-.621,.203),(u,-.621,.828),(u,-.501,.946),(u,.182,.946)],.045,'copper')
    pipe(u,-.621,.415,.066,.148,'mustard',8)
for s in (-1,1):
    u=.457+s*.131
    conduct([(-.23,.249+s*.06,1.639),(-.07,.249+s*.06,1.728),(u-.139,.249+s*.06,1.728),
             (u,.249+s*.06,1.607),(u,.249+s*.06,1.102)],.048,'copper')
pipe(.868,.43,.173,.043,2.107,'iron')
pipe(.868,.43,2.242,.077,.084,'red')
wire((-.449,.22,2.564),(.868,.43,2.28),.279)
barrel(.812,-.522,.177,.154,'bronze')
finish()

start('tower')
deck(0,0,2.127,1.68)
# Staggered housing above an arcade. Long side galleries share a stair core.
box(-.48,.085,.164,.361,1.205,2.341,'teal',.054)
for j in range(3):
    z=.191+j*.674
    w=1.621-.131*j
    x=.022+.119*(j%2)
    box(x,.074,z,w,.996,.637,['bronze','slate','ivory'][j],.086)
    for i in range(3):
        a=x+(i-1)*w*.301
        window(a,-.42,z+.132,w*.203,.299)
        if j>0 and i==1:
            box(a,-.446,z+.03,.209,.062,.141,'iron')
    for s in (-1,1):
        for k in range(3):
            y=(k-1)*.264+.06
            box(x+w*.5*s,y,z+.184,.054,.203,.32,'iron')
            box(x+(w*.5+.032)*s,y,z+.228,.028,.142,.237,'warm')
    box(x,-.029,z+.603,w+.136,1.378,.083,'paint_teal',.073)
    if j<2:
        rail(x,-.68,z+.688,w)
        for s in (-1,1):
            box(x+.537*s,-.729,z+.781,.307,.135,.117,'bronze')
            for k in range(3):pipe(x+.537*s+(k-1)*.077,-.729,z+.891,.061,.118,'moss',5)
    box(x+w*.415,-.434,z,.069,.069,.61,'pine')
    box(x-w*.415,-.434,z,.069,.069,.61,'pine')
box(.204,.071,2.187,.839,.831,.39,'bronze',.049)
window(.203,-.349,2.241,.54,.217)
box(.204,.071,2.578,.99,1.,.092,'paint_rust',.061)
roof_vent(.267,.115,2.668,.624,.437)
for side in (-1,1):chimney(-.48,side*.174,2.49,.293,.074)
rail(.041,-.678,2.227,1.306)
wire((-.504,-.184,2.731),(.679,-.321,2.618),.097,.013,3)
conduct([(-.906,.462,.171),(-.906,.462,2.061),(-.726,.463,2.241),(-.568,.461,2.241)],.041)
ladder(-.762,-.541,.182,2.134,14)
door(.021,-.492,.174)
steps(.021,-.535,.174,.49)
finish()
