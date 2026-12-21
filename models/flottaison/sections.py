"""Section-view prefabs for each family and optional architectural overlays."""

def halfdeck(names,h=1.34):
    start('@'+names)
    deck(0,0,2.079,1.596)
    for i in range(12):
        box((i-5.5)*.164,0,.174,.159,1.441,.022,'oak' if i%3 else 'bronze')
    box(0,.691,.192,1.916,.103,h,'slate')
    for s in (-1,1):
        x=.936*s
        box(x,.218,.193,.094,1.016,h,'teal')
        for k in range(3):
            y=.529-.344*k
            box(x-s*.058,y,.44,.037,.276,.494,'iron')
            box(x-s*.078,y,.48,.019,.212,.414,'aqua')
            box(x-s*.091,y,.666,.027,.221,.038,'pine')
            beam((x,y,.209),(x,y,.192+h),.064,'bronze')
        box(x,.206,.191+h,.143,1.141,.053,'paint_teal')
        box(x,-.335,.197,.133,.081,h,'pine')
        beam((x,-.334,.199),(x,-.672,.199),.036,'mustard')
        pipe(x,-.689,.199,.027,.148,'iron',6)
        deck_lamp(x,-.689,.35)
    for i in range(4):panel((i-1.5)*.424,.628,.264,.394,h-.129)
    box(0,.688,.191+h,1.978,.142,.054,'paint_teal')
    wire((-.932,-.291,h+.179),(.932,-.291,h+.179),.136,.012,4)

def bench(x,y,z,w):
    box(x,y,z+.334,w,.394,.049,'pine')
    for s in (-1,1):
        for k in (-1,1):
            box(x+s*(w*.5-.056),y+k*.131,z,.057,.061,.335,'iron')

def chair(x,y,z):
    pipe(x,y,z,.044,.221,'iron',8)
    pipe(x,y,z+.219,.126,.041,'rust',10)
    pipe(x,y,z,.104,.029,'bronze',8)

def bunk(x,y,z):
    box(x,y,z,.814,.361,.109,'bronze',.046)
    box(x,y,z+.105,.781,.351,.072,'ivory',.054)
    box(x-.27,y,z+.161,.188,.291,.083,'linen',.051)
    box(x+.149,y,z+.156,.473,.371,.038,'paint_teal',.026)
    for j in range(3):box(x+.234+j*.044,y,z+.195,.017,.374,.013,'pine')

halfdeck('home_tower',1.936)
for level in range(2):
    z=.197+level*.931
    if level:
        box(0,.184,z-.074,1.823,.893,.074,'slate')
        rail(.289,-.232,z,1.17)
    for s in (-1,1):
        for y in (.054,.45):pipe(-.421+s*.411,y,z,.021,.841,'iron',6)
    for h in (.113,.502):bunk(-.422,.24,z+h)
    window(.382,.603,z+.469,.611,.241)
    bench(.402,.35,z,.757)
    chair(.255,.017,z)
    pipe(.499,.341,z+.379,.068,.134,'ivory',8)
    deck_lamp(.15,.359,z+.411)
    for j in range(4):
        box(.568+j*.057,.446,z+.38,.044,.139,.174+.046*(j%2),'teal' if j%2 else 'rust')
ladder(-.483,-.27,.196,1.277,9)
barrel(.74,-.474,.198,.117)
finish()

halfdeck('clinic_lab')
for j in range(3):
    x=(j-1)*.551
    box(x,.501,.198,.498,.219,.858,'ivory')
    for i in range(3):
        box(x,.377,.249+.246*i,.452,.042,.216,'paint_teal')
        box(x,.343,.383+.246*i,.166,.035,.034,'pine')
    for k in range(4):
        pipe(x+(k-1.5)*.103,.463,1.056,.038,.127,'rust' if k%2 else 'teal',8)
        pipe(x+(k-1.5)*.103,.463,1.178,.026,.037,'ivory',8)
for w,h in ((.114,.35),(.35,.114)):box(0,.596,1.267-h*.5,w,.044,h,'red')
for x in (-.439,.439):
    bench(x,-.233,.198,.769)
    bunk(x,-.233,.573)
    pipe(x-.333,-.396,.199,.018,1.049,'slate',6)
    box(x-.247,-.396,1.206,.194,.026,.022,'slate')
    box(x-.166,-.396,1.024,.103,.057,.177,'aqua')
    path([(x-.169,-.397,1.027),(x-.164,-.397,.93),(x,-.344,.761)],.013,'ivory')
finish()

halfdeck('farm_kitchen_store')
for k in range(3):
    z=.461+k*.36
    box(0,.451,z,1.696,.306,.051,'pine')
    for j in range(9):
        x=(j-4)*.178
        lathe(x,.446,[(z+.049,.055),(z+.18,.077),(z+.224,.039)],['rust','teal','moss','mustard'][(j+k)%4],7)
        pipe(x,.446,z+.221,.043,.039,'iron',6)
bench(-.252,-.136,.197,1.209)
for i in range(3):
    x=-.663+i*.406
    chair(x,-.513,.198)
    pipe(x,-.151,.58,.119,.021,'ivory',10)
    pipe(x,-.151,.599,.091,.012,'rust',10)
    pipe(x+.103,-.026,.581,.04,.096,'teal',8)
tank(.617,-.091,.194,.196,.864)
dial(.617,-.32,.782,.083)
finish()

halfdeck('beacon_dock_harbour_battery_breakwater',1.492)
for i in range(3):
    x=(i-1)*.527
    window(x,.61,1.046,.403,.396,'aqua')
    box(x,.371,.195,.506,.382,.683,'paint_teal',.051)
    for j in range(3):
        dial(x+(j-1)*.143,.151,.704,.062)
        box(x+(j-1)*.138,.274,.881,.085,.064,.043,'red' if j==2 else 'warm')
    chair(x,-.071,.197)
box(-.34,-.444,.199,.794,.309,.367,'bronze')
box(-.34,-.444,.561,.806,.313,.033,'linen')
for i in range(4):box(-.581+i*.139,-.407,.595,.115,.124,.012,'slate' if i%2 else 'teal')
pipe(.551,-.411,.195,.143,.428,'slate')
finish()
part('sweep',(.551,-.411,.624))
pipe(.551,-.411,.623,.243,.047,'glass',20)
collar(.551,-.411,.663,.238,'copper')
beam((.551,-.411,.674),(.784,-.411,.674),.019,'aqua')
finish()

halfdeck('yard_engine_water_power_fuel_foundry_boiler_crane_salvage',1.627)
for i in range(3):
    x=(i-1)*.55
    tank(x,.318,.196,.232,1.019)
    conduct([(x,.316,1.191),(x,.316,1.454),(x,.171,1.578),(x,-.037,1.578),
             (x,-.162,1.449),(x,-.162,.776)],.054)
    dial(x,.042,.967,.137)
    for k in range(3):pipe(x,-.162,1.093+k*.099,.066,.044,'iron',8)
box(0,-.214,.196,1.719,.461,.576,'iron',.041)
for s in (-1,1):
    x=s*.631
    panel(x,-.45,.299,.387,.346,'paint_mustard')
    for j in range(4):box(x,-.478,.341+j*.074,.283,.033,.039,'slate')
    beam((x,-.467,.69),(x,-.467,.908),.036,'copper')
    pipe(x,-.467,.898,.048,.077,'red',8)
finish()
part('dynamo',(0,-.505,.548))
for i in range(18):
    def rim(k):
        a=k*pi/9
        return (.305*cos(a),-.505,.548+.305*sin(a))
    beam(rim(i),rim(i+1),.057,'paint_rust')
    if i%3==0:beam((0,-.505,.548),rim(i),.043,'copper')
beam((0,-.391,.548),(0,-.619,.548),.081,'slate',10)
finish()

# Side-mounted style kits share mounts clear of the main working aisle.
start('~1')
for s in (-1,1):
    x=1.117*s
    box(x,0,.061,.271,1.004,.095,'bronze')
    for k in range(5):box(x,(k-2)*.191,.148,.269,.171,.044,'oak' if k%2 else 'pine')
    for k in (-1,1):
        pipe(x,k*.439,.174,.031,1.366+.165*k,'bronze',6)
        beam((x,k*.447,1.308),(.881*s,k*.447,.42),.024,'iron')
    for i in range(5):
        y=(i-2)*.178
        box(x,y,1.404+.372*y,.401,.186,.038,['rust','linen','teal','rust','oak'][i])
        box(x+s*.194,y,1.314+.372*y,.022,.178,.1,'bronze' if i%2 else 'teal')
    barrel(x,.213,.19,.114,'rust')
    for j in range(3):
        box(x,-.176,.181+j*.119,.248,.263,.102,'bronze' if j%2 else 'oak')
    wire((x,-.431,1.338),(x,.439,1.69),.238,.012,4)
    safety_ring(x,-.492,.758,.126)
finish()

start('~2')
for s in (-1,1):
    x=1.118*s
    box(x,0,.061,.267,1.063,.133,'glass',.076)
    for k in (-1,1):
        y=.438*k
        prism(x,y,.228,.201,[(.171,1),(.411,1),(.583,.661),(1.631,.722),(1.813,.306)],'ivory',.067)
        box(x+s*.088,y,.582,.033,.068,1.056,'aqua')
        pipe(x,y,1.781,.048,.182,'glass',8)
        pipe(x,y,1.949,.046,.09,'aqua',8)
    for j in range(3):
        z=.45+.377*j
        box(x,0,z,.214,.866,.308,'glass',.032)
        box(x,0,z+.322,.256,.936,.049,'ivory',.047)
        for k in range(5):box(x+s*.112,(k-2)*.148,z+.064,.019,.116,.135,'aqua')
    box(x,0,1.572,.283,1.027,.073,'ivory',.091)
finish()
