"""Interchangeable settlement skins, maritime works and articulated barriers.
Coordinates are in metres around the same pontoon datum used by shipyard.py.
Each rigid assembly is a reusable draw call. Prefix ':' denotes a fitting.
"""

def strut(x,y,z,height):
    pipe(x,y,z,.039,height,'iron',6)
    for t in (0,.5,.946):pipe(x,y,z+t*height,.056,.058,'copper',6)

def sidelight(x,y,z):
    beam((x,y,z),(x,y-.079,z),.084,'iron',10)
    beam((x,y-.079,z),(x,y-.088,z),.063,'warm',10)

def mooring(x,y,z):
    pipe(x,y,z,.136,.047,'iron',10)
    for s in (-1,1):
        pipe(x+s*.066,y,z+.046,.046,.128,'bronze',8)
        pipe(x+s*.066,y,z+.174,.061,.024,'mustard',8)

def roof(x,y,z,w,d,rise,col):
    for side in (-1,1):
        e=x+w*.5*side
        sweep([[(x,b,z+rise),(e,b,z),(e,b,z+.054),(x,b,z+.054+rise)][::-side]
              for b in (y-d*.5,y+d*.5)],col)
        beam((e,y-d*.5,z),(x,y-d*.5,z+rise),.046,'pine')
        beam((e,y-d*.5,z),(e,y+d*.5,z),.045,'iron')
    box(x,y,z+rise,.041,d+.062,.069,'copper')

start(':stage0')
# Rope-bound raft with barrels, a canvas shelter and a pennant.
for i in range(10):
    x=(i-4.5)*.216
    y=.931-.146*int(i in (0,9))-.047*(i%3)
    beam((x,-y,.089),(x,y,.089),.106,'bronze' if i%2 else 'oak',8)
    for s in (-1,1):
        beam((x,y*s,.089),(x,(y+.018)*s,.089),.079,'pine',8)
        beam((x,.639*s,.089),(x,.692*s,.089),.114,'linen',8)
for s in (-1,1):
    x=s*1.024
    for j in range(3):
        y=(j-1)*.517
        beam((x,y-.239,.14),(x,y+.239,.14),.137,'teal' if j%2 else 'rust',8)
        for k in (-1,1):beam((x,y+k*.127,.14),(x,y+k*.154,.14),.149,'iron',8)
    box(x,0,.263,.173,1.542,.042,'bronze')
    mooring(x,-.523,.305)
    pipe(x,.439,.271,.027,1.395,'bronze',6)
    pipe(x,-.323,.271,.027,.91,'bronze',6)
    for j in range(5):
        y=-.341+j*.163
        z=1.179+.53*(y+.342)
        sweep([[(x-.208,v,h),(x-.208,v,h+.026),(x+.178,v,h+.026),(x+.178,v,h)]
               for v,h in ((y,z),(y+.159,z+.084))],'linen' if j%2 else 'paint_rust')
    wire((x,-.32,1.12),(x,.433,1.551),.2,.012,3)
    barrel(x,.071,.308,.112,'teal')
flag(-1.026,.437,1.586,.524)
finish()

start(':stage1')
# Shipwright village. External stairs, timber gables, cistern and clothesline.
for s in (-1,1):
    x=s*.931
    box(x,.034,.052,.494,1.499,.103,'bronze',.056)
    for i in range(7):
        box(x,.034+(i-3)*.199,.155,.49,.185,.036,'oak')
    for k in (-1,1):pipe(x+.181*k,.671,.188,.034,1.064,'bronze',6)
    if s<0:
        tank(x,.152,.19,.207,.792)
        pipe(x,.153,.978,.162,.126,'iron',10)
        roof(x,.122,1.153,.53,.674,.161,'paint_teal')
        for k in (-1,1):box(x+.178*k,-.152,.167,.041,.046,1.006,'bronze')
        barrel(x,-.461,.191,.132,'rust')
    else:
        box(x,.242,.175,.427,.814,1.119,'teal',.036)
        for n in range(4):box(x,.231,.273+n*.253,.461,.849,.041,'bronze')
        window(x,-.18,.783,.228,.22)
        box(x,-.181,.193,.227,.048,.49,'iron')
        box(x,-.21,.224,.19,.018,.438,'bronze')
        for k in (-1,1):
            box(x+.173*k,-.186,.184,.039,.037,1.106,'pine')
            beam((x+.145*k,.173,1.107),(x+.145*k,.173,1.319),.058,'bronze')
        roof(x,.242,1.292,.548,1.003,.202,'paint_rust')
        chimney(x,.441,1.419,.361,.056)
        steps(x,-.231,.194,.291)
    rail(x,-.695,.176,.393)
    deck_lamp(x-.163*s,-.69,.448)
for j in range(6):box((j-2.5)*.249,.86,.06,.231,.287,.089,'oak')
rail(0,.965,.147,1.419)
finish()

def quarters(x,y,z,n,w=.509,d=.521):
    # Alternating flared bay windows and recessed steel frame.
    for j in range(n):
        h=z+j*.514
        # Tumblehome walls beneath the cantilevered upper deck.
        prism(x,y,w,d,[(h,.95),(h+.067,1),(h+.307,1),(h+.437,.87)],('teal','slate','bronze')[j%3],.043)
        box(x,y,h+.437,w+.073,d+.077,.078,'paint_teal',.067)
        for s in (-1,1):
            box(x+s*w*.462,y-d*.462,h+.013,.039,.048,.427,'pine')
            box(x+s*w*.49,y,h+.068,.047,d*.703,.274,'iron')
            for k in (-1,1):
                box(x+s*(w*.5+.024),y+d*.152*k,h+.107,.022,d*.248,.188,'aqua' if (j+k)%3 else 'warm')
        window(x,y-d*.499,h+.079,w*.618,.186)
        if j%2==1:
            box(x,y-d*.558,h+.045,w*.946,.143,.067,'bronze')
            for k in range(3):pipe(x+w*(k-1)*.251,y-d*.595,h+.107,.053,.077,'moss',5)
    top=z+n*.514
    # A weather lip protects the service well and its roof vent.
    for sign in (-1,1):
        sweep([[(x+dx,y+sign*(d*.45+dy),top+t) for dy,t in
               [(-.037,0),(.034,0),(.054,.078),(.018,.096),(-.012,.074)]]
               for dx in (-w*.49,w*.49)],'paint_copper')
        beam((x+sign*w*.41,y-d*.43,top),(x+sign*w*.41,y+d*.43,top),.022,'iron')
    roof_vent(x,y,top,w*.526,d*.43)
    return top

def footing(x,y,w,d):
    prism(x,y,w+.089,d+.079,[(.019,.87),(.096,1),(.176,1),(.203,.94)],'slate',.078)
    for side in (-1,1):
        beam((x+side*w*.427,y-d*.412,.22),(x+side*w*.427,y+d*.412,.622),.023,'bronze')
        beam((x+side*w*.427,y+d*.412,.22),(x+side*w*.427,y-d*.412,.622),.023,'bronze')
    for s in (-1,1):
        for k in (-1,1):strut(x+s*w*.427,y+k*d*.412,.201,.449)
        beam((x+s*w*.427,y-d*.412,.229),(x-s*w*.427,y-d*.412,.626),.033,'mustard')
    box(x,y,.629,w+.103,d+.107,.057,'iron',.041)

start(':stage2')
# One raised tenement with a quay and provision lockers.
footing(.97,.697,.515,.536)
quarters(.97,.697,.684,2)
box(-.995,.175,.029,.358,1.357,.132,'iron',.053)
for i in range(4):
    y=-.306+i*.313
    box(-.995,y,.156,.316,.291,.393,'teal' if i%2 else 'bronze',.056)
    box(-.995,y,.543,.351,.31,.043,'paint_mustard')
    for j in (-1,1):box(-.995+.085*j,y,.587,.034,.254,.028,'iron')
for s in (-1,1):
    strut(1.115*s,-.534,.029,.946)
    deck_lamp(1.115*s,-.534,1.018)
    conduct([(s*1.113,-.534,.261),(s*1.113,-.17,.261),(s*1.113,.119,.413),(s*.984,.438,.413)])
finish()

start(':stage3')
# Twin accommodation blocks bridged by a signal line.
for s in (-1,1):
    x=.962*s
    footing(x,.76,.511,.571)
    top=quarters(x,.76,.684,3 if s<0 else 4,.511,.571)
    if s<0:
        roof(x,.757,top+.077,.674,.701,.166,'paint_rust')
        chimney(x,.821,top+.22,.446,.074)
        ladder(x-.291,.516,.186,1.953,12)
    else:
        rail(x,.486,top,.49)
        strut(x,.976,top,.632)
        pipe(x,.976,top+.626,.054,.084,'red')
    box(x,-.056,.047,.441,1.216,.139,'slate',.064)
    for i in range(4):box(x,-.489+.247*i,.185,.414,.213,.041,'oak')
    pipe(x,-.482,.218,.048,.891,'iron')
    deck_lamp(x,-.482,1.117)
    wire((x,-.482,1.083),(x,.478,1.676),.133,.011,4)
wire((-.962,.819,2.839),(.962,.974,3.291),.238,.012,5)
finish()

start(':stage4')
# Stepped city skyline with luminous enclosed skyway, cooling vents and masts.
for s in (-1,1):
    x=.956*s
    footing(x,.769,.549,.536)
    top=quarters(x,.769,.684,5 if s<0 else 6,.549,.536)
    box(x,.769,top+.011,.422,.429,.229,'bronze',.029)
    box(x,.769,top+.239,.47,.491,.049,'paint_rust',.047)
    rail(x,.498,top,.514)
    strut(x,.769,top+.283,.593)
    pipe(x,.769,top+.87,.054,.099,'red')
    for k in (-1,1):
        beam((x+k*.184,.769,top+.274),(x,.769,top+.691),.018,'iron')
    for j in range(2):
        a=.088-.497*j
        box(x,a,.012,.516,.484,.246,'slate',.041)
        quarters(x,a,.256,4-j,.469,.404)
    wire((x,-.44,1.836),(x,.77,top+.859),.137,.011,5)
    ladder(x+.293*s,.188,.151,1.946,11)
    blade=.311*s
    conduct([(x+blade,.72,.126),(x+blade,.72,top-.229),(x,.72,top-.023)],.033)
box(0,.904,2.839,1.617,.31,.329,'glass',.024)
for i in range(9):
    x=(i-4)*.154
    for s in (-1,1):box(x,.904+s*.158,2.891,.126,.017,.19,'aqua' if i%3 else 'warm')
for z in (2.788,3.142):box(0,.904,z,1.629,.399,.061,'paint_copper',.026)
for s in (-1,1):beam((s*.312,.904,2.81),(s*.71,.904,2.247),.051,'bronze')
finish()

start(':work')
# Cross-braced scaffold, floor gratings, ladder, hoist on an overhead jib.
for s in (-1,1):
    for k in (-1,1):strut(s*.836,-1.035+k*.137,.031,2.569)
    box(.836*s,-1.035,.019,.221,.481,.106,'slate',.035)
    deck_lamp(.836*s,-1.162,2.623)
for j in range(3):
    h=.201+.749*j
    for s in (-1,1):
        for k in (-1,1):
            beam((.84*s,-1.034+.142*k,h),(.84*s,-1.034-.142*k,h+.741),.028,'mustard')
        beam((0,-.896,h),(.84*s,-.896,h+.741),.021,'iron')
    for k in range(3):box(0,-1.033+(k-1)*.113,h,1.899,.107,.041,'oak')
    rail(0,-1.19,h+.041,1.627)
ladder(-.662,-1.234,.033,2.166,12)
for i in range(4):box(.021,-1.066,1.741+i*.053,.691,.136,.045,'bronze' if i%2 else 'pine')
wire((-.836,-1.166,2.512),(.836,-1.166,2.512),.148,.015,5)
box(.529,-1.127,2.327,.137,.643,.118,'paint_mustard')
beam((.529,-.952,1.984),(.529,-1.397,2.328),.034,'iron')
finish()
part('haulLine',(.529,-1.362,2.324))
pipe(.529,-1.362,1.324,.015,1,'iron',6)
finish()
part('haul',(.529,-1.362,1.324))
for s in (-1,1):beam((.529,-1.362,1.337),(.529+s*.157,-1.362,1.153),.016,'rubber')
box(.529,-1.362,.938,.394,.289,.227,'bronze')
for s in (-1,1):
    box(.529+s*.137,-1.362,.921,.037,.315,.269,'mustard')
    beam((.352,-1.514,1.042+s*.082),(.706,-1.514,1.042-s*.082),.023,'pine')
finish()

start(':market')
# Fish stalls, serrated canvas awning, weighing scales, lanterns and baskets.
box(0,-1.059,.026,1.681,.467,.112,'bronze',.066)
for s in (-1,1):
    x=.721*s
    pipe(x,-1.081,.132,.029,1.091,'bronze',6)
    beam((x,-1.072,.874),(x,-1.307,1.089),.024,'iron')
    deck_lamp(x,-1.079,1.231)
for i in range(11):
    x=(i-5)*.148
    c='ivory' if i%2 else 'paint_verm'
    sweep([[(x-.074,v,h),(x-.074,v,h+.04),(x+.074,v,h+.04),(x+.074,v,h)]
           for v,h in ((-1.339,1.066),(-1.082,1.167),(-.851,1.04))],c)
    box(x,-1.334,.993,.147,.036,.089,c)
box(0,-1.127,.138,1.372,.266,.301,'teal')
for i in range(4):
    x=(i-1.5)*.318
    panel(x,-1.266,.173,.299,.234,'bronze')
    box(x,-1.127,.439,.303,.332,.063,'pine')
    if i<3:
        for j in range(6):
            lathe(x+(j%3-1)*.09,-1.119+(j//3-.5)*.124,[(.501,.037),(.556,.052),(.599,.026)],('moss','mustard','verm')[i],6)
    else:
        pipe(x,-1.124,.496,.102,.164,'teal',8)
        dial(x,-1.237,.599,.084)
        lathe(x,-1.124,[(.654,.041),(.718,.128)],'copper',10)
wire((-.718,-1.216,1.051),(.718,-1.216,1.051),.081,.011,4)
finish()

def wall_pier(x,z=1.179):
    y=-1.396
    box(x,y,.023,.278,.344,.171,'iron',.051)
    # Shoulder, recessed piston and telescoping collar are concentric.
    shaft=z-.191
    prism(x,y,.226,.277,[(.191,1),(.191+shaft*.24,1),(.191+shaft*.31,.73),
                         (z-.081,.73),(z-.047,.95),(z,1)],'slate',.039)
    for side in (-1,1):
        pipe(x+side*.075,y-.115,.206,.023,shaft-.023,'copper',8)
        pipe(x+side*.075,y-.115,.206,.032,shaft*.45,'iron',8)
    for k in range(3):
        box(x,y,.262+(z-.35)*k*.5,.249,.294,.079,'paint_mustard',.034)
    box(x,y,z,.287,.342,.079,'iron',.041)
    deck_lamp(x,y,z+.103)

def apron():
    box(0,-1.412,.013,1.687,.234,.104,'iron',.048)
    for i in range(8):box((i-3.5)*.201,-1.534,.04,.113,.019,.049,'mustard')

start(':defense1')
apron()
for s in (-1,1):
    wall_pier(.738*s,.661)
    spindle(.716*s,-1.5,.223,[(-.139,.091),(.139,.091)],'bronze',10)
finish()
part('levee',(0,-1.5,.223))
box(0,-1.501,.209,1.256,.126,.791,'slate',.059)
for k in range(5):
    x=(k-2)*.241
    panel(x,-1.573,.281,.229,.594,'teal' if k%2 else 'bronze')
    box(x,-1.593,.381,.041,.049,.362,'iron')
box(0,-1.501,.948,1.27,.166,.101,'paint_mustard',.025)
spindle(0,-1.5,.223,[(-.631,.107),(.631,.107)],'iron',12)
for i in range(6):spindle((i-2.5)*.201,-1.5,.223,[(-.038,.111),(.038,.111)],'copper',10)
finish()

start(':defense2')
apron()
for s in (-1,1):wall_pier(.754*s,1.339)
box(0,-1.409,.119,1.379,.16,1.143,'iron')
for j in range(3):
    for k in range(4):
        x=(k-1.5)*.318
        panel(x,-1.502,.147+j*.341,.308,.326,'slate' if (j+k)%2 else 'teal')
for x in (-.433,0,.433):
    box(x,-1.558,.119,.052,.089,1.063,'copper')
    beam((x,-1.543,.863),(x,-1.681,.123),.046,'iron')
for i in range(7):
    box((i-3)*.199,-1.41,1.22,.169,.232,.149,'paint_mustard',.023)
    box((i-3)*.199,-1.533,1.239,.109,.024,.044,'iron')
finish()
part('lamp',(0,-1.409,1.322))
pipe(0,-1.409,1.322,.062,.178,'slate',8)
beam((0,-1.327,1.526),(0,-1.566,1.526),.129,'bronze',10)
beam((0,-1.559,1.526),(0,-1.592,1.526),.101,'warm',10)
finish()

start(':defense3')
apron()
for s in (-1,1):
    wall_pier(.732*s,1.439)
    box(s*.599,-1.402,.114,.066,.102,1.263,'iron')
box(0,-1.394,1.318,1.543,.297,.144,'paint_mustard',.049)
for j in range(7):box((j-3)*.199,-1.548,1.357,.101,.027,.063,'iron')
spindle(0,-1.403,1.479,[(-.601,.087),(.601,.087)],'bronze',12)
for s in (-1,1):spindle(.408*s,-1.403,1.479,[(-.119,.116),(.119,.116)],'iron',10)
finish()
part('gate',(0,-1.399,1.314))
for i in range(7):
    x=(i-3)*.165
    box(x,-1.399,.121,.092,.068,1.196,'slate',.019)
    box(x,-1.399,.111,.139,.104,.116,'mustard')
for j in range(4):
    box(0,-1.399,.263+j*.307,1.19,.124,.074,'paint_rust')
    for s in (-1,1):box(s*.46,-1.469,.276+j*.307,.067,.039,.043,'pine')
finish()

start(':defense4')
apron()
for s in (-1,1):
    x=.466*s
    tank(x,-1.397,.103,.223,.807)
    flange(x,-1.397,.891,.178,8)
    dial(x,-1.631,.673,.118)
    for i in range(3):
        box(x,-1.616,.297+.064*i,.159,.033,.031,'mustard')
    conduct([(x,-1.399,.947),(x,-1.399,1.143),(.194*s,-1.399,1.143),
             (.194*s,-1.399,.514),(.047*s,-1.399,.514)],.041)
pipe(0,-1.399,.119,.104,.914,'slate',10)
finish()
part('floatGauge',(0,-1.399,.583))
pipe(0,-1.399,.524,.131,.118,'aqua',10)
pipe(0,-1.399,.639,.153,.033,'bronze',10)
finish()

start(':defense5')
apron()
box(0,-1.413,.116,1.061,.267,.441,'teal',.057)
for s in (-1,1):
    x=s*.682
    conduct([(s*.483,-1.434,.274),(x,-1.434,.274),(x,-1.434,.843),
             (s*.52,-1.434,1.021),(s*.356,-1.434,1.021),(s*.356,-1.434,.443)],.062)
    pipe(x,-1.434,.439,.081,.099,'mustard',8)
    dial(s*.384,-1.599,.359,.081)
    pipe(s*.354,-1.433,.816,.091,.272,'paint_mustard')
    box(s*.354,-1.431,1.084,.167,.162,.113,'iron')
beam((0,-1.413,.514),(0,-1.579,.514),.36,'iron',16)
finish()
part('impeller',(0,-1.598,.514))
for j in range(8):
    a=j*pi/4
    path([(0,-1.598,.514),(.176*cos(a),-1.598,.514+.176*sin(a)),
          (.316*cos(a+.28),-1.598,.514+.316*sin(a+.28))],.049,'copper',5)
beam((0,-1.584,.514),(0,-1.671,.514),.092,'mustard',10)
finish()

start(':defense6')
box(0,-1.426,.032,.346,.367,.129,'slate',.058)
flange(0,-1.426,.161,.175,8)
finish()
part('buoy',(0,-1.426,.219))
lathe(0,-1.426,[(.211,.107),(.334,.227),(.482,.227),(.601,.122)],'paint_verm',14)
pipe(0,-1.426,.357,.236,.071,'ivory',14)
pipe(0,-1.426,.599,.088,.354,'slate',8)
for s in (-1,1):beam((s*.19,-1.426,.453),(s*.065,-1.426,.957),.024,'iron')
pipe(0,-1.426,.915,.137,.048,'bronze',10)
pipe(0,-1.426,.963,.086,.173,'aqua',10)
lathe(0,-1.426,[(1.136,.129),(1.219,.038)],'iron',10)
pipe(0,-1.426,1.188,.013,.284,'iron',6)
finish()

# Mature port districts trade the apartment skyline for a trussed container
# gantry. The trolley runs above the rear apron, clear of the main boom.
start(':port')
for s in (-1,1):
    x=s*1.013
    box(x,.204,.062,.427,1.546,.123,'slate',.052)
    for k in (-1,1):
        a=x+.145*k
        box(a,.804,.168,.104,.291,2.966,'paint_mustard')
        beam((a,.789,1.006),(a,.309,.178),.053,'iron')
    for j in range(10):
        def truss(i):return x+.136*(-1)**i,.662,.201+i*.289
        beam(truss(j),truss(j+1),.037,'copper')
    for j in range(3 if s<0 else 2):
        for k in range(2):
            y=.111-k*.491
            z=.183+j*.297
            box(x,y,z,.389,.476,.289,['rust','teal','mustard'][(j+k)%3],.019)
            for i in range(5):box(x+s*.193,y+(i-2)*.083,z+.026,.019,.019,.226,'iron')
            for i in (-1,1):box(x+i*.099,y-.244,z+.038,.021,.022,.226,'pine')
    ladder(x+.194*s,.687,.187,2.823,15)
    deck_lamp(x,.761,3.456)
    box(x,.642,2.349,.48,.488,.529,'teal',.027)
    window(x,.393,2.459,.296,.23)
    box(x,.642,2.851,.533,.532,.083,'paint_rust')
for y in (.592,.967):
    for z in (3.034,3.376):box(0,y,z,2.348,.093,.083,'paint_mustard')
    for i in range(14):
        def corner(k):return (k-7)*.164,y,3.082+(k%2)*.294
        beam(corner(i),corner(i+1),.034,'iron')
for i in range(9):box((i-4)*.26,.782,3.299,.054,.426,.068,'bronze')
finish()
part('trolley',(0,.79,3.038))
box(0,.762,2.913,.527,.489,.129,'iron')
for s in (-1,1):pipe(.159*s,.763,2.494,.017,.427,'slate',6)
box(0,.763,2.232,.482,.29,.269,'paint_verm',.034)
for i in range(5):box((i-2)*.097,.612,2.247,.029,.024,.213,'pine')
finish()

start(':industry')
for s in (-1,1):
    x=.964*s
    box(x,.154,.014,.512,1.563,.218,'iron',.051)
    tank(x,.679,.231,.253,1.847)
    for j in range(3):
        z=.53+j*.525
        pipe(x,.679,z,.338,.046,'slate',12)
        collar(x,.679,z+.229,.317,'mustard',10)
        for k in range(5):
            a=k*pi*.4
            pipe(x+.314*cos(a),.679+.314*sin(a),z+.036,.016,.196,'bronze',4)
    chimney(x,.679,2.079,1.231+.267*s,.153)
    ladder(x,.343,.234,1.815,11)
    for i in range(2):
        y=.053-i*.459
        tank(x,y,.228,.201,1.014-.206*i)
        pipe(x,y,1.239-i*.206,.144,.139,'copper')
        conduct([(x,y,1.347-i*.206),(x,y,1.71-i*.25),(x+.223*s,y,1.921-i*.25),
                 (x+.223*s,.502,1.921-i*.25),(x,.634,1.903-i*.25)],.042)
    dial(x,-.61,.704,.086)
    wire((x,.679,3.111+.267*s),(x,-.401,1.468),.143)
for j in range(3):
    y=.723+.077*j
    conduct([(-.96,y,1.981),(-.96,y,2.361),(-.796,y,2.633),(.781,y,2.633),
             (.96,y,2.472),(.96,y,1.96)],.042,'copper' if j%2 else 'slate')
box(0,.792,2.416,1.664,.481,.071,'iron')
rail(0,.558,2.483,1.47)
wire((-.964,.679,2.915),(.964,.679,3.435),.221,.015,6)
finish()
