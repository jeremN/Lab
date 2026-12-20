"""Exploration craft and modular drydock fittings, loaded by shipyard.py."""

def spindle(x,y,z,profile,color,n=16):
    sweep([[(x+r0,y+r*cos(2*pi*j/n),z+r*sin(2*pi*j/n)) for j in range(n)]
           for r0,r in profile],color)

def screw(x,y,z,r):
    spindle(x,y,z,[(-r*.34,r*.16),(0,r*.31),(r*.24,r*.23)],'copper',10)
    for i in range(5):
        a=2*pi*i/5
        def blade(l,w):
            return [(x+u*r, y+r*(l*cos(a)-v*sin(a)), z+r*(l*sin(a)+v*cos(a)))
                    for u,v in ((-.11,-w),(.012,-w),(.11,w),(-.012,w))]
        sweep([blade(.2,.08),blade(.72,.23),blade(1,.129)],'mustard')

start('sub')
# Pressure hull with a segmented glass bow, ballast tanks and paired skids.
spindle(0,0,0,[(-.72,.071),(-.577,.207),(-.314,.298),(.337,.298),(.485,.263)],'paint_mustard',20)
spindle(0,0,0,[(.469,.27),(.515,.277),(.538,.263)],'iron',20)
spindle(0,0,0,[(.538,.244),(.654,.214),(.742,.124),(.768,.05)],'glass',20)
spindle(0,0,0,[(.62,.231),(.64,.228)],'copper',20)
for x in (-.317,-.045,.326):spindle(x,0,0,[(-.023,.302),(.023,.302)],'slate',18)
spindle(0,0,0,[(-.784,.062),(-.696,.085)],'bronze')
for s in (-1,1):
    y=.267*s
    for i in range(3):
        x=-.183+.325*i
        beam((x,.235*s,.093),(x,.298*s,.093),.081,'iron',12)
        beam((x,.295*s,.093),(x,.304*s,.093),.053,'aqua',12)
    spindle(0,y,-.132,[(-.523,.041),(-.463,.104),(.399,.104),(.494,.051)],'teal',12)
    for x in (-.284,.221):
        spindle(x,y,-.132,[(-.022,.117),(.022,.117)],'iron',12)
        beam((x,y,-.146),(x,y,-.355),.039,'slate')
    path([(-.553,y,-.271),(-.473,y,-.354),(.491,y,-.354),(.576,y,-.257)],.027,'iron')
    spindle(0,y,-.132,[(.451,.092),(.512,.092)],'iron',12)
    spindle(0,y,-.132,[(.512,.071),(.528,.071)],'warm',12)
    box(-.573,s*.212,-.023,.198,.33,.041,'paint_mustard',.073)
    path([(.38,y,-.168),(.51,y,-.241),(.703,y,-.236)],.042,'bronze')
    for k in (-1,1):
        path([(.686,y,-.239),(.783,y+k*.068,-.239),(.827,y+k*.034,-.239)],.022,'pine')
    path([(-.46,y*.687,.112),(-.301,y*.658,.309),(.092,y*.658,.309),(.192,y*.719,.132)],.016,'iron')
box(-.601,0,.089,.161,.037,.24,'teal')
pipe(.129,0,.256,.139,.129,'ivory')
pipe(.129,0,.385,.169,.035,'iron')
pipe(.129,0,.42,.122,.018,'paint_mustard')
path([(-.211,.04,.281),(-.211,.04,.567),(-.121,.04,.567)],.034,'slate')
pipe(-.384,0,.258,.025,.201,'iron')
pipe(-.384,0,.457,.039,.036,'red')
finish()
part('propeller',(-.791,0,0))
screw(-.791,0,0,.156)
finish()

start('escort')
# A narrow, wave-piercing bow, aft life rafts and raised pilot house.
def cutter(z,r):
    return [(x*r,y*r,z) for x,y in [(-1.203,-.279),(-1.109,-.379),(.37,-.379),(.826,-.285),(1.322,0),
                                     (.826,.285),(.37,.379),(-1.109,.379),(-1.203,.279)]]
sweep([cutter(-.213,.702),cutter(-.013,.917),cutter(.169,.978)],'iron')
sweep([cutter(.169,.978),cutter(.223,.991)],'ivory')
sweep([cutter(.223,.991),cutter(.292,1)],'paint_teal')
sweep([cutter(.292,1),cutter(.316,.977)],'oak')
for s in (-1,1):
    y=s*.351
    for i in range(8):
        x=-1.047+.196*i
        pipe(x,y,.312,.012,.123,'iron',5)
        box(x,y,.393,.07,.023,.023,'ivory')
    pipe(.829,.263*s,.312,.012,.123,'iron',5)
    path([(-1.062,y,.435),(.334,y,.435),(.828,.263*s,.435),(1.249,0,.435)],.013,'pine',4)
    for i in range(4):
        x=-.435+.186*i
        box(x,s*.271,.412,.101,.031,.087,'glass')
        box(x+.174,s*.226,.621,.119,.039,.119,'warm')
    spindle(-.819,.196*s,.414,[(-.248,.053),(-.171,.091),(.175,.091),(.231,.051)],'verm',10)
    for x in (-.939,-.683):spindle(x,.196*s,.414,[(-.021,.096),(.021,.096)],'ivory',10)
    chimney(-.427,.118*s,.534,.373,.065)
    box(.173,.259*s,.812,.071,.047,.044,'red' if s<0 else 'jade')
prism(-.094,0,.986,.562,[(.315,1),(.572,.91)],'ivory',.086)
prism(.017,0,.716,.452,[(.572,.926),(.774,1.043)],'iron',.05)
for i in range(3):box(.375,(i-1)*.119,.621,.023,.097,.113,'aqua')
box(.021,0,.771,.807,.566,.048,'paint_teal',.061)
for x in (-.16,.128):beam((x,0,.809),(-.066,0,1.209),.026,'iron')
box(-.066,0,1.193,.114,.392,.032,'pine')
pipe(-.066,0,1.216,.024,.219,'iron',8)
pipe(-.066,0,1.43,.035,.057,'red',8)
wire((-.939,0,.324),(-.066,0,1.236),.119)
wire((-.066,0,1.209),(.975,0,.319),.147)
pipe(.746,0,.315,.187,.081,'iron')
lathe(.746,0,[(.396,.157),(.528,.117)],'paint_teal',10)
for s in (-1,1):
    beam((.759,s*.046,.476),(1.085,s*.046,.558),.031,'slate',8)
    box(-.878,s*.113,-.142,.177,.034,.216,'slate')
finish()
part('radar',(-.066,0,1.31))
box(-.066,0,1.283,.072,.406,.054,'ivory')
finish()
part('propeller',(-.983,0,-.116))
screw(-.983,0,-.116,.113)
finish()

start('diver')
# Brass hardhat, canvas suit, dual tanks. The kick originates at each hip.
spindle(0,0,0,[(-.121,.063),(-.074,.089),(.082,.091),(.113,.058)],'paint_mustard',10)
spindle(0,0,0,[(-.074,.096),(-.022,.096)],'iron',10)
spindle(.181,0,0,[(-.09,.071),(-.033,.106),(.052,.096),(.088,.063)],'copper',14)
spindle(.181,0,0,[(.066,.084),(.095,.076)],'pine',14)
spindle(.181,0,0,[(.095,.071),(.109,.049)],'glass',14)
for s in (-1,1):
    beam((.178,.076*s,0),(.178,.111*s,0),.057,'iron',10)
    beam((.178,.111*s,0),(.178,.114*s,0),.038,'aqua',10)
    spindle(0,s*.044,.101,[(-.152,.019),(-.132,.039),(.051,.039),(.077,.021)],'teal',8)
    for x in (-.103,.026):spindle(x,s*.044,.101,[(-.011,.043),(.011,.043)],'pine',8)
    path([(.046,s*.044,.11),(.091,s*.074,.153),(.174,s*.069,.097),(.185,s*.067,.036)],.013,'rubber')
    path([(.066,.065*s,0),(.114,.162*s,-.073),(.244,.138*s,-.116)],.039,'paint_mustard',7)
    beam((.217,.138*s,-.108),(.283,.138*s,-.115),.036,'iron',7)
    if s<0:
        spindle(.311,-.136,-.115,[(-.056,.023),(.014,.04)],'bronze',8)
        spindle(.311,-.136,-.115,[(.014,.033),(.029,.033)],'warm',8)
finish()
for side in (-1,1):
    part('finPort' if side<0 else 'finStarboard',(-.095,.046*side,0))
    path([(-.095,.046*side,0),(-.22,.066*side,-.04),(-.337,.089*side,.019)],.042,'slate',7)
    beam((-.313,.085*side,.01),(-.37,.092*side,.041),.046,'iron',7)
    sweep([[(x,.095*side-w,z-.012),(x,.095*side+w,z-.012),
            (x,.095*side+w,z+.012),(x,.095*side-w,z+.012)] for x,w,z in
           [(-.519,.082,.084),(-.48,.083,.061),(-.347,.029,.03)]],'paint_verm')
    finish()

start('breakwater')
deck(0,0,2.236,1.496)
# Caissons, steel ribs and a row of sacrificial timber fenders.
for i in range(5):
    x=(i-2)*.423
    sweep([[(x+dx,y,z) for y,z in [(-.62,.175),(.65,.175),(.65,.466),(.17,.677),
               (-.172,1.146),(-.39,1.233),(-.511,1.134),(-.359,.951),(-.42,.552)]]
           for dx in (-.204,.204)],'slate' if i%2 else 'iron')
    box(x,-.361,1.183,.395,.294,.077,'paint_mustard',.022)
    box(x,-.609,.168,.251,.179,.641,'bronze',.028)
    for h in (.287,.654):box(x,-.613,h,.278,.193,.057,'iron')
    beam((x,-.514,.928),(x,-.368,.928),.054,'pine',8)
for s in (-1,1):
    x=.898*s
    pipe(x,.411,.536,.083,1.099,'ivory')
    for j in range(3):pipe(x,.411,.756+j*.29,.086,.128,'paint_verm')
    pipe(x,.411,1.624,.126,.041,'iron')
    pipe(x,.411,1.665,.089,.147,'red' if s<0 else 'aqua')
    lathe(x,.411,[(1.812,.133),(1.872,.032)],'iron',8)
    for i in range(3):
        y=.135+i*.216
        beam((1.078*s,y,.233),(1.179*s,y,.233),.103,'rubber',10)
wire((-.896,.408,1.567),(.896,.408,1.567),.186,.013,4)
rail(0,.633,.522,1.613)
finish()

start('salvage')
deck(0,0,2.103,1.637)
# A-frame gantry lifts a diving bell from the moon pool.
pipe(0,-.183,.175,.391,.052,'iron',16)
pipe(0,-.183,.227,.332,.014,'glass',16)
for s in (-1,1):
    x=s*.511
    for y in (-.615,.469):
        beam((x,y,.171),(x,-.183,2.084),.089,'paint_mustard')
        box(x,y,.173,.216,.204,.119,'slate',.031)
    box(x,-.085,.909,.124,.594,.085,'copper')
    for j in range(3):
        y=-.452+j*.264
        u=.831*s
        lathe(u,y,[(.174,.103),(.718,.103),(.804,.047)],'teal',10)
        pipe(u,y,.804,.034,.063,'copper',6)
        for h in (.304,.607):pipe(u,y,h,.109,.034,'pine',10)
    path([(.835*s,-.451,.842),(.835*s,-.451,.949),(.835*s,.516,.949),(.325*s,.516,.686)],.031,'bronze')
box(0,-.18,1.977,1.281,.228,.144,'paint_mustard')
box(0,.504,.174,1.202,.39,.584,'teal',.063)
window(0,.293,.485,.763,.156,'aqua')
box(0,.514,.754,1.265,.439,.054,'paint_teal')
for s in (-1,1):
    wire((s*.519,-.198,2.068),(s*.578,.534,.773),.094)
    beam((s*.186,-.181,2.094),(s*.186,-.181,2.272),.064,'iron',8)
beam((-.207,-.18,2.224),(.209,-.18,2.224),.101,'slate',12)
pipe(.531,-.181,2.115,.063,.133,'red',8)
finish()
part('tether',(0,-.18,2.011))
for s in (-1,1):pipe(s*.069,-.18,1.011,.016,1,'iron',6)
finish()
part('bell',(0,-.18,1.011))
lathe(0,-.18,[(.364,.277),(.446,.249),(.848,.239),(.97,.138),(1.024,.059)],'paint_verm')
for z,r in ((.349,.293),(.46,.252),(.847,.249)):pipe(0,-.18,z,r,.039,'iron')
for i in range(6):
    a=pi*i/3-pi/2
    def rim(r):return r*cos(a),-.18+r*sin(a),.658
    beam(rim(.207),rim(.262),.102,'pine',10)
    beam(rim(.26),rim(.268),.077,'aqua',10)
finish()

start('foundry')
deck(0,0,2.162,1.623)
# Illuminated furnace, open trusses and overhead ram above the roller table.
box(0,.633,.174,1.857,.191,1.379,'iron')
for s in (-1,1):
    for y in (-.421,.59):
        x=.849*s
        box(x,y,.174,.144,.146,1.427,'bronze')
        for z in (.232,1.415):box(x,y,z,.191,.19,.076,'slate')
        beam((x,y,1.043),(.439*s,y,1.552),.044,'iron')
    box(0,.089+s*.581,1.524,1.979,.079,.095,'mustard')
    x=s*.49
    sweep([[(x-.524,y,1.608),(x-.524,y,1.678),(x+.52,y,1.986),(x+.52,y,1.605)]
           for y in (-.542,.705)],'teal')
    for j in range(4):box(x+.516,-.362+j*.291,1.699,.034,.215,.164,'warm')
    for y in (-.562,.732):
        beam((x-.53,y,1.699),(x+.538,y,2.011),.062,'paint_rust')
    for j in range(4):
        y=-.468+j*.347
        beam((x-.511,y,1.681),(x+.516,y,1.989),.034,'paint_rust')
for x in (-.642,-.302):chimney(x,.388,1.729,.93,.112)
wire((-.642,.388,2.56),(-.302,.388,2.56),.052)
box(-.457,.197,.173,.663,.618,.974,'rust',.053)
box(-.457,-.121,.406,.577,.051,.523,'iron')
box(-.457,-.153,.463,.468,.025,.366,'red')
box(-.457,-.173,.467,.366,.022,.273,'warm')
for j in range(4):box(-.634+.119*j,-.193,.477,.034,.046,.414,'bronze')
lathe(-.457,.193,[(1.139,.311),(1.403,.172),(1.571,.163)],'copper')
for y in (-.636,-.213):
    box(0,y,.294,1.974,.051,.139,'iron')
    for j in range(5):
        x=-.882+j*.446
        box(x,y,.174,.069,.069,.167,'bronze')
        box(x,y-.033,.332,.193,.028,.055,'mustard')
for j in range(12):
    x=-.9+.164*j
    beam((x,-.612,.412),(x,-.235,.412),.074,'slate',8)
tank(.608,.323,.174,.249,.957)
conduct([(.61,.323,1.143),(.61,.323,1.292),(.61,.132,1.425),(.153,.132,1.425),(.153,-.419,1.425)],.044)
pipe(.154,-.421,1.021,.151,.518,'iron')
for i in range(4):pipe(.154,-.421,1.042+i*.129,.161,.048,'paint_mustard')
finish()
part('press',(.154,-.421,1.063))
pipe(.154,-.421,.792,.092,.429,'copper')
box(.154,-.421,.713,.321,.316,.085,'iron')
finish()
part('ingot',(0,-.421,.486))
prism(0,-.421,.287,.229,[(.486,1),(.591,.856)],'red',.033)
box(0,-.421,.584,.192,.153,.008,'warm')
finish()

start('harbour')
deck(0,0,2.111,1.659)
# Pilot station on stilts with a sheltered tender bay and signal mast.
for s in (-1,1):
    for y in (-.501,.489):
        box(.493*s,y,.174,.143,.143,.873,'iron',.026)
        beam((.493*s,y,.487),(.173*s,y,.992),.049,'oak')
    box(.786*s,0,.174,.332,1.399,.271,'bronze')
    for j in range(8):
        y=-.58+j*.169
        box(.786*s,y,.445,.349,.16,.042,'oak')
        beam((.929*s,y,.191),(1.006*s,y,.191),.084,'rubber',8)
    pipe(.786*s,-.544,.488,.046,.388,'ivory',8)
    pipe(.786*s,-.544,.876,.069,.089,'warm',8)
    lathe(.786*s,-.544,[(.965,.083),(1.027,.023)],'teal',8)
box(0,0,.942,1.813,1.466,.121,'slate',.094)
rail(0,-.688,1.063,1.613)
prism(0,.083,1.298,.981,[(1.057,.801),(1.421,.881),(1.816,1)],'ivory',.119)
for s in (-1,1):
    for i in range(4):
        box((i-1.5)*.24,.083+s*.458,1.469,.216,.078,.304,'glass')
        box((i-1.5)*.24,.083+s*.503,1.531,.162,.026,.186,'aqua')
    for i in range(3):box(.613*s,.083+(i-1)*.214,1.456,.09,.181,.306,'glass')
prism(0,.083,1.53,1.213,[(1.811,1),(1.901,1),(2.024,.683)],'paint_teal',.165)
pipe(-.13,.089,2.022,.059,.959,'iron')
for z,w in ((2.373,1.119),(2.742,.757)):
    box(-.13,.089,z,w,.049,.043,'pine')
    for s in (-1,1):wire((-.13,.089,2.927),(-.13+s*w*.475,.088,z+.021),.052)
for i,c in enumerate(('verm','ivory','mustard')):
    box(.306,.089,2.134+i*.079,.147,.024,.069,c)
    box(-.596,.089,2.134+i*.079,.158,.024,.069,'teal' if i%2 else 'ivory')
pipe(-.13,.089,2.981,.056,.073,'red')
ladder(.743,.081,.485,1.386,9)
roof_vent(.247,.236,2.024)
box(0,0,.176,.734,1.533,.016,'glass')
for s in (-1,1):box(s*.289,0,.19,.044,1.291,.025,'aqua')
finish()
part('radar',(.394,-.175,2.113))
pipe(.394,-.175,2.011,.034,.104,'iron')
box(.394,-.175,2.113,.354,.065,.078,'ivory')
finish()

# These prefabs occupy their own row in the Blender file and are snapped to
# the identical deck datum in Three.js. One draw call per installed module.
domestic='home_tower_clinic_kitchen_farm_lab'
industrial='yard_store_engine_water_power_fuel_foundry_boiler'
coastal='beacon_dock_crane_breakwater_salvage_harbour_battery'

def platform(y):
    box(0,y,.028,1.492,.441,.098,'iron',.067)
    for k in range(10): box((k-4.5)*.145,y,.126,.136,.413,.041,'oak')
    for s in (-1,1):
        for j in range(2):
            x=s*(.316+.353*j)
            box(x,y,.0,.096,.477,.042,'bronze')
            box(x,y+(1 if y>0 else -1)*.227,.061,.14,.037,.056,'mustard')

for group in (domestic,industrial,coastal):
    start('$1'+group)
    platform(-.959)
    for s in (-1,1):
        x=s*.581
        if group==domestic:
            box(x,-.97,.167,.279,.35,.125,'bronze',.026)
            for i in range(3):lathe(x,-1.076+i*.095,[(.29,.061),(.403,.088),(.481,.034)],'moss',6)
        elif group==industrial:
            barrel(x,-.966,.167,.146,'teal' if s>0 else 'rust')
        else:
            pipe(x,-1.022,.167,.078,.319,'iron',8)
            pipe(x,-1.022,.486,.103,.057,'pine',8)
        pipe(x,-1.097,.167,.026,.635,'slate',6)
        pipe(x,-1.097,.802,.058,.099,'warm',8)
        lathe(x,-1.097,[(.901,.089),(.968,.027)],'paint_teal',8)
        rail(x*.81,-1.144,.167,.306)
    if group==domestic:
        for i in range(9):
            box((i-4)*.154,-1.004,.923,.152,.322,.046,'paint_verm' if i%2 else 'ivory')
    elif group==industrial:
        for s in (-1,1):
            box(.325*s,-.962,.167,.152,.287,.298,'slate',.025)
            for i in range(3):box(.325*s,-1.107,.203+i*.073,.121,.023,.039,'iron')
    else:
        for s in (-1,1):
            beam((.362*s,-1.111,.222),(.362*s,-1.197,.222),.088,'rubber',10)
    finish()

for group in (domestic,industrial,coastal):
    start('$2'+group)
    platform(.962)
    if group==domestic:
        # Raised sleeping gallery with clerestory, vents and a copper roof.
        for s in (-1,1):
            box(s*.549,.979,.165,.096,.209,.914,'iron')
            beam((s*.552,.986,.469),(s*.232,.986,.969),.051,'bronze')
        box(0,.962,.954,1.367,.436,.775,'teal',.061)
        for i in range(5):
            x=(i-2)*.245
            box(x,1.184,1.114,.193,.05,.402,'iron')
            box(x,1.217,1.15,.152,.023,.308,'warm')
            box(x,1.235,1.322,.151,.02,.027,'bronze')
        for s in (-1,1):
            box(.689*s,.974,1.125,.038,.257,.397,'warm')
        box(0,.962,1.729,1.415,.498,.102,'paint_rust',.089)
        chimney(.388,.973,1.831,.454,.077)
        roof_vent(-.252,.97,1.831,.446,.306)
        ladder(-.623,1.149,.17,.851,6)
    elif group==industrial:
        # Paired pressure vessels and a shared steam riser.
        for s in (-1,1):
            x=.394*s
            tank(x,.969,.167,.209,1.423)
            chimney(x,.969,1.621,.588,.086)
            conduct([(x,.969,1.238),(x,1.214,1.238),(s*.126,1.214,1.238),
                     (s*.126,1.214,.427),(s*.126,.719,.427)],.043)
        box(0,.971,.169,.338,.362,.966,'iron',.044)
        box(0,.971,1.135,.391,.377,.09,'paint_mustard',.047)
        wire((-.392,.969,2.117),(.392,.969,2.117),.114)
    else:
        # Triangulated radio mast and navigation pennants.
        for s in (-1,1):
            beam((s*.331,.967,.165),(s*.081,.967,2.068),.049,'paint_verm')
            wire((s*.631,.967,.168),(s*.1,.967,1.953),.058)
            pipe(.531*s,.967,.167,.09,.322,'teal')
        for i in range(9):
            def brace(j):return ((-1)**j*(.33-.027*j),.967,.189+j*.207)
            beam(brace(i),brace(i+1),.033,'pine')
        box(0,.967,2.028,.821,.224,.066,'iron')
        for s in (-1,1):pipe(.364*s,.967,2.094,.049,.112,'aqua')
        flag(0,.967,2.086)
        pipe(0,.967,2.766,.055,.107,'red')
    finish()
