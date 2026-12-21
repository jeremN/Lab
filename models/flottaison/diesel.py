"""Diesel-era machinery, boats and deckhand rig. Loaded from shipyard.py."""

def dial(x,y,z,r):
    beam((x,y+.059,z),(x,y,z),r,'copper',12)
    beam((x,y,z),(x,y-.012,z),r*.78,'ivory',12)
    beam((x,y-.016,z),(x-r*.36,y-.016,z+r*.51),.012,'rust',5)

def flange(x,y,z,r,n=10):
    pipe(x,y,z,r,.061,'iron',n*2)
    for i in range(n):
        a=i*pi*2/n
        pipe(x+r*.86*cos(a),y+r*.86*sin(a),z+.056,.024,.021,'copper',5)

start('boiler')
deck(0,0,2.127,1.549)
# Water jacket, longitudinal seams and domed steam collector.
cx,cy=-.316,.177
lathe(cx,cy,[(.174,.482),(.319,.531),(1.541,.531),(1.726,.437),(1.874,.212)],'paint_rust',20)
for h in (.271,.816,1.514):flange(cx,cy,h,.589,12)
for i in range(10):
    a=i*pi/5
    x=cx+.532*cos(a)
    y=cy+.532*sin(a)
    pipe(x,y,.328,.017,1.173,'bronze',5)
    for h in (.436,1.291):pipe(x,y,h,.033,.066,'iron',6)
chimney(cx,cy,1.821,1.057,.162)
pipe(cx,cy,2.839,.239,.062,'bronze',14)
box(cx,-.353,.181,.724,.249,.769,'iron',.072)
panel(cx,-.488,.234,.599,.539,'bronze')
for i in range(5):box(cx+.097*(i-2),-.509,.321,.046,.026,.318,'red' if i%2 else 'warm')
for i in range(3):dial(cx+(i-1)*.227,-.41,1.18,.098)
tank(.614,.328,.175,.332,1.254)
pipe(.614,.328,1.415,.179,.245,'slate')
for i in range(2):
    yy=.287*i
    conduct([(-.297,yy,1.745),(-.297,yy,1.994),(-.134,yy,2.147),
             (.392,yy,2.147),(.616,yy,1.965),(.616,yy,1.307)],.061)
for x in (.381,.814):
    box(x,-.345,.174,.096,.138,.779,'slate')
    beam((x,-.289,.814),(.604,-.401,.721),.053,'bronze')
beam((.613,-.061,.722),(.613,-.617,.722),.104,'iron',10)
for h in (.297,1.267):
    conduct([(.844,.268,h),(.984,.268,h),(.984,-.421,h),(.804,-.421,h)],.036)
box(.622,-.417,1.129,.474,.246,.314,'iron',.053)
dial(.606,-.569,1.284,.133)
ladder(-.962,.029,.165,1.486,10)
wire((-.319,.174,2.717),(.611,.316,2.016),.166)
finish()
part('flywheel',(.613,-.612,.722))
def wheel(a,r,y):return .613+r*cos(a),y,.722+r*sin(a)
for i in range(24):
    a=i*pi/12
    beam(wheel(a,.322,-.612),wheel(a+pi/12,.322,-.612),.058,'copper',6)
    if i%3==0:
        beam(wheel(a,.046,-.612),wheel(a,.314,-.612),.039,'slate')
        beam(wheel(a,.29,-.61),wheel(a,.29,-.667),.026,'ivory',5)
beam((.613,-.517,.722),(.613,-.717,.722),.094,'mustard',12)
beam((.613,-.717,.722),(.613,-.729,.722),.058,'iron',6)
finish()

start('battery')
deck(0,0,2.109,1.607)
lathe(0,0,[(.174,.796),(.354,.806),(.895,.576)],'slate',12)
for i in range(12):
    a=i*pi/6
    beam((.789*cos(a),.789*sin(a),.313),(.563*cos(a),.563*sin(a),.89),.044,'iron')
    pipe(.777*cos(a),.777*sin(a),.177,.053,.182,'copper',6)
flange(0,0,.863,.684,16)
for s in (-1,1):
    for j in range(3):
        x,y=s*.86,(j-1)*.305
        box(x,y,.174,.266,.287,.371,'bronze',.034)
        box(x,y,.535,.286,.303,.066,'paint_teal')
        for k in (-1,1):box(x+.079*k,y,.601,.039,.294,.023,'pine')
    pipe(s*.738,.555,.178,.044,.693,'iron')
    pipe(s*.738,.555,.868,.067,.086,'red')
ladder(.016,-.764,.178,.68,5)
finish()
part('turret',(0,0,.918))
pipe(0,0,.921,.567,.214,'iron',20)
prism(-.094,0,1.107,1.001,[(1.097,1),(1.438,1),(1.697,.838)],'paint_teal',.154)
for s in (-1,1):
    panel(-.217,s*.496,1.157,.517,.246,'slate',s)
    beam((.206,.393*s,1.371),(.206,.582*s,1.371),.152,'bronze',12)
    beam((.206,.581*s,1.371),(.206,.606*s,1.371),.078,'mustard',6)
    box(-.069,.399*s,1.493,.338,.087,.069,'warm')
    for j in range(5):box(-.633,.203*s,1.15+j*.055,.052,.279,.027,'iron')
pipe(-.201,0,1.692,.319,.089,'slate',12)
flange(-.201,0,1.768,.251,8)
pipe(-.201,0,1.829,.115,.276,'iron',8)
box(-.194,0,2.08,.208,.717,.148,'paint_rust',.047)
for s in (-1,1):box(-.089,s*.26,2.101,.031,.135,.105,'aqua')
pipe(-.477,.229,1.641,.019,.782,'iron',6)
pipe(-.477,.229,2.414,.036,.089,'red',6)
finish()
part('barrels',(.206,0,1.371),'turret')
for s in (-1,1):
    y=s*.203
    spindle(0,y,1.371,[(.288,.141),(.699,.139),(.753,.09),(1.215,.084)],'iron',12)
    for x in (.496,.553,.611,.669):
        spindle(x,y,1.371,[(0,.151),(.03,.151)],'copper',12)
    spindle(0,y,1.371,[(1.15,.095),(1.201,.124),(1.296,.126)],'slate',12)
    spindle(0,y,1.371,[(1.294,.099),(1.31,.099)],'rubber',12)
    spindle(0,y,1.371,[(.942,.091),(.993,.091)],'ivory',12)
finish()

start('ark')
# Trimaran compressed into one self-sufficient settlement.
for s in (-1,1):
    spindle(0,.616*s,.014,[(-1.081,.068),(-.936,.199),(.761,.199),(1.134,.05)],'iron',12)
    for i in range(5):
        x=(i-2)*.36
        spindle(x,.616*s,.014,[(-.037,.211),(.037,.211)],'bronze',12)
deck(0,0,2.127,1.633,.093)
prism(0,.092,1.762,1.127,[(.262,1),(.689,.937)],'slate',.123)
for i in range(6):
    window((i-2.5)*.24,-.449,.337,.127,.135)
box(0,.056,.684,1.857,1.32,.074,'paint_rust',.077)
rail(0,-.565,.753,1.673)
for i in range(3):
    x=(i-1)*.542
    cabin=.481+(.16 if i==1 else 0)
    shed(x,.12,.756,.429,.793,cabin,'teal' if i%2 else 'ivory','teal' if i==2 else 'rust')
    window(x,-.276,.843,.206,.184)
    if i!=1:chimney(x,.211,1.278,.36,.069)
    barrel(x,-.631,.263,.102,'teal' if i%2 else 'bronze')
pipe(0,.186,1.51,.037,.866,'iron')
box(0,.186,1.99,1.1,.051,.041,'oak')
flag(0,.186,2.04,.63)
for s in (-1,1):
    wire((0,.186,2.307),(.545*s,.186,2.021),.053)
    wire((.538*s,.181,2.026),(.969*s,.167,.724),.127,.011,4)
    ladder(.918*s,-.104,.27,.603,4)
finish()
part('radar',(0,.184,1.819))
box(0,.184,1.798,.489,.069,.056,'ivory')
finish()

start('raider')
# Clipped stern, armoured cabin and split exhausts.
def speedboat(z,r):
    return [(x*r,y*r,z) for x,y in [(-1.119,-.24),(-.987,-.35),(.407,-.35),(.906,-.166),(1.239,0),
                                     (.906,.166),(.407,.35),(-.987,.35),(-1.119,.24)]]
sweep([speedboat(-.176,.72),speedboat(.082,.991)],'iron')
sweep([speedboat(.082,.991),speedboat(.169,1)],'paint_rust')
sweep([speedboat(.169,1),speedboat(.216,1)],'slate')
for s in (-1,1):
    for j in range(4):panel(-.798+j*.324,s*.342,.108,.293,.105,'iron',s)
    for j in range(3):
        x=-.886+.112*j
        beam((x,.212*s,.223),(x-.114,.212*s,.439),.039,'copper',8)
        beam((x-.092,.212*s,.396),(x-.133,.212*s,.473),.045,'iron',8)
    path([(.413,.313*s,.22),(.414,.313*s,.344),(.836,.151*s,.299),(1.156,0,.221)],.016,'ivory')
    box(.124,.271*s,.432,.211,.028,.123,'red')
prism(-.057,0,.937,.624,[(.216,1),(.411,.921),(.604,.716)],'iron',.071)
box(.323,0,.501,.04,.377,.079,'warm')
box(-.067,0,.593,.763,.519,.063,'paint_rust',.077)
pipe(-.296,0,.64,.023,.682,'iron',8)
wire((-.296,0,1.17),(-.901,0,.221),.077)
for i,c in enumerate(('rust','iron','rust')):
    box(-.454,0,1.026+i*.089,.313,.018,.089,c)
pipe(.621,0,.216,.139,.142,'bronze',10)
spindle(0,0,.346,[(.49,.088),(.773,.082),(.803,.039),(1.121,.039)],'iron',8)
finish()
part('propeller',(-1.021,0,-.085))
screw(-1.021,0,-.085,.103)
finish()

# Instanced deckhand. Face +X, soles on Z=0, independent arm and leg pivots.
# White paint denotes uniform panels; glove leather and goggles never change.
start('crew')
def sailor(detailed):
    prism(0,0,.111,.134,[(.143,.84),(.17,.99),(.279,1),(.296,.7)],'paint_ivory',.03)
    box(0,0,.15,.117,.143,.032,'iron',.026)
    pipe(.006,0,.293,.059,.046,'bronze',8)
    lathe(.009,0,[(.314,.051),(.341,.073),(.393,.071),(.412,.054)],'linen',8)
    pipe(.011,0,.39,.083,.022,'iron',8)
    lathe(.011,0,[(.408,.083),(.443,.068),(.457,.041)],'paint_ivory',8)
    box(.074,0,.396,.075,.151,.009,'paint_ivory',.019)
    box(.067,0,.359,.022,.111,.028,'iron')
    pipe(.006,0,.296,.071,.016,'rust',10)
    if not detailed:return
    # Family colours on the hat band, neckerchief and service badge.
    pipe(.011,0,.426,.081,.013,'rust',10)
    box(.064,.037,.239,.014,.032,.031,'rust')
    box(.073,.037,.253,.006,.029,.006,'ivory')
    box(.058,0,.151,.013,.046,.026,'mustard')
    box(.063,0,.196,.012,.013,.081,'pine')
    box(.079,0,.341,.015,.023,.019,'oak')
    pipe(.011,0,.413,.085,.011,'pine',10)
    pipe(.018,0,.455,.021,.009,'bronze',8)
    for s in (-1,1):
        x=.067
        spindle(x,s*.032,.371,[(0,.023),(.017,.023)],'copper',8)
        spindle(x,s*.032,.371,[(.017,.017),(.021,.017)],'glass',8)
        box(.088,s*.032,.373,.002,.013,.005,'aqua')
        box(.011,s*.068,.346,.021,.014,.026,'oak')
        beam((.066,s*.018,.256),(.036,s*.056,.302),.014,'rust')
        box(.061,s*.034,.194,.013,.034,.027,'bronze')
        box(.062,s*.034,.222,.015,.038,.007,'pine')
    box(-.063,0,.191,.047,.107,.079,'bronze',.012)
    box(-.067,0,.247,.052,.109,.016,'pine')
sailor(True)
finish()
part('simple')
sailor(False)
finish()
part('arm',(0,0,.267))
beam((0,0,.267),(.002,0,.194),.028,'paint_ivory',7)
beam((.002,0,.194),(.043,0,.144),.024,'paint_ivory',7)
beam((.029,0,.161),(.036,0,.151),.027,'ivory',7)
beam((.036,0,.151),(.058,0,.131),.026,'bronze',7)
finish()
part('leg',(0,0,.153))
beam((0,0,.153),(-.012,0,.082),.033,'slate',6)
beam((-.012,0,.082),(.002,0,.031),.031,'iron',6)
box(.014,0,0,.089,.056,.039,'rubber',.014)
finish()
part('hammer')
pipe(0,0,-.038,.009,.138,'oak',6)
box(0,0,.093,.069,.033,.031,'iron')
box(.036,0,.088,.013,.038,.041,'slate')
finish()
part('case')
box(0,0,-.092,.116,.047,.073,'rust',.014)
box(0,0,-.059,.126,.052,.011,'bronze')
box(0,0,-.049,.011,.013,.051,'iron')
for s in (-1,1):
    for w,h in ((.043,.009),(.009,.043)):
        box(0,s*.025,-.075-h*.5,w,.006,h,'ivory')
finish()
part('scope')
for s in (-1,1):
    spindle(0,s*.021,0,[(-.037,.013),(.037,.024)],'iron',8)
    spindle(0,s*.021,0,[(.037,.017),(.041,.017)],'glass',8)
finish()
# Lay out an assembled preview without changing local coordinate data.
for key,offset in [('arm',.087),('leg',.035)]:
    obj=objs[key]
    obj.location.y=offset
    other=obj.copy()
    bpy.context.collection.objects.link(other)
    other.location.y=-offset
objs['simple'].hide_set(True)
objs['simple'].hide_render=True
for i,key in enumerate(('hammer','case','scope')):
    objs[key].location=(.31,.16*i,.11)
crew=asset.pop('crew')
