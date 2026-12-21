"""Small-scale deck fittings merged into rigid shells by shipyard.finish."""

def safety_ring(x,y,z,r):
    for i in range(12):
        def p(j):return (x+r*cos(j*pi/6),y,z+r*sin(j*pi/6))
        beam(p(i),p(i+1),.29*r,'ivory' if i%3==0 else 'verm',5)

def deck_lamp(x,y,z):
    pipe(x,y,z,.048,.114,'warm',8)
    lathe(x,y,[(z+.111,.088),(z+.179,.027)],'iron',8)
    for s in (-1,1):pipe(x+.053*s,y,z-.007,.011,.13,'bronze',4)
    pipe(x,y,z-.026,.068,.026,'slate',8)

def detail(name):
    if name in ('tug','escort','raider'):
        length,back,half,h={'tug':(1.846,-.912,.302,.224),
                          'escort':(2.525,-1.203,.379,.316),
                          'raider':(2.358,-1.119,.35,.216)}[name]
        # Welded chines, keel, fairleads, double fender belt and anchor chain.
        for s in (-1,1):
            y=half*s
            for z in (h-.063,.035):
                path([(back*.937,y*.94,z),(.397,y,z),(.728,y*.659,z),(length+back-.033,0,z)],.021,'bronze' if z>.05 else 'slate',5)
            for i in range(6):
                x=back*.792+i*(.394-back*.792)/5
                beam((x,y*.828,-.053),(x,y*.994,h-.026),.019,'iron')
                beam((x,y*.966,h-.104),(x,y*1.04,h-.104),.022,'pine',6)
            x=back*.889
            pipe(x,y*.681,h,.034,.064,'iron',6)
            pipe(x,y*.681,h+.064,.049,.016,'copper',6)
            beam((back*.78,.093*s,-.133),(back*.818,.108*s,.051),.037,'slate')
            x=.52 if name=='tug' else .868
            beam((x,.131*s,h),(x,.131*s,h+.027),.054,'bronze',8)
            path([(x,.124*s,h+.024),(x+.078,.152*s,h+.023),
                  (x+.104,.166*s,h-.01),(x+.122,.171*s,.038)],.012,'iron')
        beam((back*.784,0,-.157),(.621,0,-.144),.039,'rust')
        safety_ring(-.336 if name!='raider' else -.276,-.297 if name=='escort' else -.267,h+.137,.081)
    if name in ('home','tower','clinic','kitchen','store','dock'):
        # Weathered window backs, hinged shutters and corrugated utility gallery.
        x,y,w,top={
            'home':(-.22,.637,1.236,1.668),'tower':(.044,.586,1.34,2.073),
            'clinic':(0,.633,1.367,.943),'kitchen':(-.217,.603,1.251,1.146),
            'store':(-.25,.657,1.282,1.148),'dock':(-.239,.62,1.264,.956)
        }[name]
        for j in range(3):
            u=x+(j-1)*w*.316
            box(u,y+.018,top-.539,.289,.041,.354,'iron')
            box(u,y+.041,top-.495,.227,.021,.268,'warm')
            box(u,y+.059,top-.524,.018,.02,.322,'bronze')
            box(u,y+.061,top-.527,.281,.092,.03,'pine')
            for k in range(3):box(u+.119,y+.071,top-.446+k*.073,.067,.041,.024,'teal')
        for s in (-1,1):
            u=x+s*w*.41
            beam((u,y,.273),(u,y+.179,top-.609),.046,'iron')
            pipe(u,y+.167,top-.62,.021,.328,'iron')
            pipe(u,y+.019,.192,.023,top-.19,'copper',6)
        box(x,y+.107,top-.63,w,.232,.064,'oak')
        rail(x,y+.211,top-.574,w*.923)
        wire((x-w*.44,y+.079,top-.088),(x+w*.44,y+.079,top-.088),.071,.009,3)
    if name in ('tower','home'):
        x,y,z=(-.219,-.453,1.695) if name=='home' else (.204,-.36,2.522)
        for s in (-1,1):
            u=x+s*.363
            beam((u,y,z-.198),(u,y-.16,z-.032),.019,'bronze')
            box(u,y-.074,z,.363,.241,.052,'paint_teal')
            box(u,y-.197,z-.033,.365,.024,.044,'pine')
        # Laundry hoist and sheets hanging from the upper balcony.
        for s in (-1,1):pipe(x+s*.466,y-.215,z-.148,.014,.344,'iron',5)
        wire((x-.466,y-.215,z+.181),(x+.466,y-.215,z+.181),.063,.008)
        for i,col in enumerate(('ivory','verm','teal','linen')):
            a=x+(i-1.5)*.177
            h=.163+.034*(i%2)
            drop=.063*(1-((a-x)/.466)**2)
            box(a,y-.222,z+.181-drop-h,.126,.018,h,col)
            for s in (-1,1):box(a+s*.039,y-.235,z+.161-drop,.016,.014,.039,'bronze')
    if name in ('yard','engine','boiler','foundry','fuel','water','salvage'):
        for s in (-1,1):
            x=s*.914
            pipe(x,.682,.172,.028,1.019,'slate',6)
            deck_lamp(x,.682,1.192)
            beam((x,.597,.294),(x,.72,.858),.023,'iron')
            conduct([(x,.669,.773),(x,.826,.773),(s*.769,.826,.619),(.055*s,.826,.619),(.055*s,.568,.306)],.026)
        rail(0,.819,.169,1.718)
        box(0,.714,.151,1.772,.216,.041,'slate')
        for j in range(7):
            box((j-3)*.249,.778,.191,.167,.138,.016,'iron')
        wire((-.914,.682,1.152),(.914,.682,1.152),.248,.012,4)
        safety_ring(.419,.854,.351,.127)
    if name in ('harbour','crane','dock','salvage','breakwater'):
        safety_ring(.733,-.711,.448,.118)
        for s in (-1,1):
            beam((.733+s*.055,-.705,.437),(.733+s*.055,-.629,.185),.016,'iron')
    if name=='home':
        ladder(.936,-.571,.175,.866,6)
        box(.701,-.53,1.009,.633,.217,.061,'paint_copper')
        deck_lamp(.323,-.704,1.213)
    if name=='beacon':
        for s in (-1,1):
            safety_ring(s*.441,-.817,.359,.127)
            beam((s*.441,-.817,.349),(s*.441,-.714,.42),.023,'iron')
        for j in range(12):
            a=pi*j/6
            pipe(.712*cos(a),.712*sin(a),3.207,.018,.26,'copper',5)
            beam((.712*cos(a),.712*sin(a),3.207),(.454*cos(a),.454*sin(a),3.161),.019,'iron')
