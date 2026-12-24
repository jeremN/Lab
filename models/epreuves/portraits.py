"""blender -b -t 4 --python-exit-code 1 -P models/epreuves/portraits.py -- mica 400 1
Second portrait: rune. Local +Z up, front faces -Y.
"""
import sys,struct
from pathlib import Path
exec(Path('models/alcove/quartier.py').read_text().split('# The meadow')[0])
b.context.preferences.filepaths.save_version=0
name=sys.argv[-3]
rune=name=='rune'
outline='281e32';skin='ffe2c9';blush='fa988a';chalk='fff6df';night='303047';charcoal='212236';bronze='f6aa47'
tint='e74c36' if rune else 'bdd32b'
shade='913149' if rune else '678339'
hair='502548' if rune else 'ffc36c'
hair2='8f3151' if rune else 'ed7952'
shine='ee6671' if rune else 'fff0a3'
jade='51e1d4'
def tube(pts,r,c):
    for p,q in zip(pts,pts[1:]):bar(p,q,r,c,1,7)
def loft(rows,c,n=32,fold=0):
    vs=[];fs=[]
    for i,(z,x,y,w,d) in enumerate(rows):
        for j in range(n):
            t=tau*j/n
            f=1+fold*(cos(8*t+i*.18)+.41*sin(11*t-i*.4))
            vs.append((x+w*sin(t)*f,y-d*cos(t)*f,z))
            k=i*n+j;l=i*n+(j+1)%n
            if i:fs.append([k-n,l-n,l,k])
    fs+=[list(reversed(range(n))),list(range(len(vs)-n,len(vs)))]
    return obj(mesh('Patron',vs,fs,c,True))
def band(z,x,y,w,d,h,c,n=32,fold=0):
    loft([(z-h/2,x,y,w,d),(z+h/2,x,y,w,d)],c,n,fold)
def strand(points,width,c,side=False):
    vs=[];fs=[]
    for i in range(13):
        t=i/12;u=1-t
        x,y,z=sum((Vector(p)*a for p,a in zip(points,[u**3,3*t*u*u,3*t*t*u,t**3])),Vector())
        f=width*(.03+(1-t**3)**.68*(.42+.58*sin(pi*t)**.48))
        for j in range(8):
            a=tau*j/8
            dx,dy=f*cos(a),f*.42*sin(a)
            if side:dx,dy=dy,dx
            vs.append((x+dx,y+dy,z));k=i*8+j;l=i*8+(j+1)%8
            if i:fs.append([k-8,l-8,l,k])
    obj(mesh('Mèche',vs,fs,c,True))
def gem(x,y,z,c,r):
    dot(x,y,z,r,.046,r,bronze)
    dot(x,y-.033,z,r*.72,.033,r*.72,c)
    dot(x-.019,y-.063,z+.021,.012,.008,.012,chalk)
# Visage et yeux peints par couches colorées
faceMesh=loft([(3.78,0,-.139,.058,.081),(3.86,0,-.074,.243,.256),(3.98,0,-.033,.398,.359),
      (4.144,0,0,.49,.428),(4.38,0,0,.507,.439),(4.58,0,.016,.488,.381),
      (4.77,0,.023,.34,.312),(4.85,0,0,.094,.1)],skin,48)
cyl(0,0,3.728,.139,.388,skin)
for s in (-1,1):
    x=s*.208
    dot(.48*s,0,4.104,.082,.067,.115,skin)
    gem(.503*s,-.056,4.028,jade,.04)
    first=len(sc.objects)
    dot(x,-.391,4.18,.151,.041,.126,'fff9f5',3)
    dot(x,-.43,4.188,.087,.027,.12,outline)
    dot(x,-.446,4.179,.073,.02,.106,'1f989e' if rune else '6644a4')
    dot(x,-.457,4.135,.069,.015,.062,'6cf6d1' if rune else 'd39bf5')
    dot(x,-.471,4.207,.042,.012,.082,outline)
    dot(x-.032,-.489,4.241,.029,.009,.033,'ffffff')
    dot(x+.032,-.479,4.137,.013,.008,.014,chalk)
    for i in range(10):
        a=i*pi/10;b1=(i+1)*pi/10
        def lash(t):return (x+s*.149*cos(t),-.46+.034*cos(t)**2,4.184+.114*sin(t)+.018*cos(t))
        bar(lash(a),lash(b1),.012+.009*(1-i/10),outline,1,8)
    bar(lash(0),(s*.399,-.403,4.249),.023,outline,.06)
    bar(lash(.4),(s*.383,-.428,4.286),.014,outline,.07)
    bar((s*.106,-.44,4.352),(s*.301,-.364,4.386),.018,hair2,.4)
    for j in range(4):
        X=.249+j*.023
        bar((s*X,-.362+j*.018,4.034),(s*(X+.014),-.365+j*.018,4.069),.005,blush)
    # Projection des calques de l’œil sur les triangles réels du visage.
    # Une faible épaisseur garde les cils et les points de lumière distincts.
    from mathutils.bvhtree import BVHTree
    head=BVHTree.FromPolygons([v.co for v in faceMesh.data.vertices],[tuple(f.vertices) for f in faceMesh.data.polygons])
    b.context.view_layer.update()
    for o in list(sc.objects)[first:]:
        o.data=o.data.copy()
        o.data.transform(o.matrix_world)
        o.matrix_world.identity()
        o.location=(0,0,0);o.scale=(1,1,1);o.rotation_euler=(0,0,0)
        for v in o.data.vertices:
            X,Y,Z=v.co
            p=head.ray_cast(Vector((X,-1,Z)),Vector((0,1,0)))[0]
            if p is not None:v.co.y=p.y-.004-max(0,-Y-.33)*.148
        o.data.update()
    if rune:
        ring(s*.219,-.481,4.172,.191,.012,bronze,True)
        bar((s*.409,-.481,4.19),(s*.502,.021,4.192),.013,bronze)
if rune:bar((-.03,-.481,4.19),(.03,-.481,4.19),.012,bronze)
tube([(-.067,-.381,3.962),(-.012,-.393,3.943),(.042,-.388,3.959),(.071,-.378,3.979)],.01,'994554')
dot(0,-.44,4.068,.015,.012,.01,'e8967e')
# Bonnet de cheveux, mèches effilées et contre-jour coloré
dot(0,.154,4.329,.572,.466,.633,hair,3)
dot(0,-.012,4.626,.547,.472,.367,hair,3)
for j in range(17):
    a=pi*.46+j*pi*1.08/16
    x=.527*sin(a);y=-.482*cos(a)
    h=(3.31 if rune else 3.716)+U(-.19,.13)
    strand([(x*.39,y*.45,4.898),(1.3*x,y*1.37,4.53),(x*1.19,y*1.27,h+.21),(x*1.34+.084,y*1.44,h)],.16,hair2 if j%4==0 else hair,abs(x)>.4)
for s in [-1,1]:
    for j in range(3):
        strand([(s*.314,-.313,4.772),(s*(.47+.034*j),-.41,4.531),(s*(.414+j*.07),-.324,4.02),(s*(.43+.076*j),-.26,3.754+.085*j)],.078,hair if j!=1 else hair2)
for i in range(8):
    x=(i-3.5)*.117
    h=[4.208,4.37,4.338,4.23,4.38,4.432,4.274,4.159][i]
    if rune:h+=.077
    points=[(x*.42-.063,-.102,4.954),(x*.91-.055,-.5,4.743),(x-.039,-.503+x*x*.51,4.48),(x+.065,-.49+x*x*.553,h)]
    strand(points,.101,hair if i%3 else hair2)
    if i%2:
        strand([(x*.79-.072,-.457,4.768),(x-.109,-.54,4.64),(x-.047,-.534,4.55),(x+.018,-.507,4.51)],.024,shine)
if rune:
    # Béret d'astronome et épingle en croissant
    loft([(4.628,0,0,.564,.526),(4.733,0,0,.593,.558),(4.884,-.096,0,.724,.652),(5.022,-.145,0,.677,.597),(5.142,-.152,0,.418,.374),(5.19,-.178,0,.081,.077)],night,48,.01)
    band(4.702,0,0,.631,.602,.075,tint)
    cyl(-.17,0,5.21,.06,.131,bronze)
    gem(-.327,-.554,4.882,jade,.102)
    tube([(.194*cos(t)-.327,-.581,4.87+.194*sin(t)) for t in [1.32+i*.183 for i in range(20)]],.018,bronze)
    for j in range(3):
        strand([(-.45,-.39,4.932),(-.73,-.367,5.022),(-.67,-.255,5.223),(-.704-j*.119,-.24,5.425-.131*j)],.075,[tint,chalk,bronze][j])
else:
    # Double chignon tressé, rubans et barrettes
    for s in [-1,1]:
        dot(s*.421,.185,4.787,.268,.252,.285,hair)
        for j in range(5):
            ring(s*.417,.196,4.618+j*.065,.227-.016*abs(j-2),.036,shine if j==3 else hair2)
        bar((s*.438,-.365,4.454),(s*.523,-.26,4.575),.029,jade)
        for j in range(2):
            strand([(s*.562,.21,4.747),(s*.88,.415,4.42),(s*.74,.58,4.093),(s*(.91+j*.1),.51,3.975-.133*j)],.056,[tint,charcoal][j])
    strand([(0,-.154,4.937),(-.121,-.188,5.278),(.324,-.148,5.2),(.314,-.133,5.033)],.049,hair)
# Gilet, col, ceinture
loft([(2.285,0,0,.438,.283),(2.661,0,0,.343,.215),(3.204,0,0,.44,.258),(3.435,0,0,.46,.205),(3.567,0,0,.203,.154)],chalk,36,.028)
band(2.559,0,0,.416,.268,.154,charcoal)
box(0,-.274,2.553,.206,.067,.147,bronze)
box(0,-.311,2.553,.125,.02,.076,charcoal)
for i in range(3):dot(0,-.27,2.797+.172*i,.03,.021,.03,bronze)
for s in [-1,1]:
    bar((s*.372,-.176,3.441),(s*.246,-.231,2.608),.061,night)
    box(s*.329,-.25,3.248,.128,.06,.131,bronze)
    box(s*.329,-.29,3.248,.072,.036,.073,night)
    for i in range(2):box(s*(.154+i*.122),-.252+i*.043,2.557,.041,.049,.186,shade)
if rune:
    loft([(1.522,0,0,.795,.52),(1.72,0,0,.688,.471),(2.28,0,0,.47,.338),(2.493,0,0,.417,.292)],night,64,.074)
    band(1.562,0,0,.794,.532,.076,bronze,64,.074)
    band(1.671,0,0,.729,.492,.043,tint,64,.071)
    loft([(3.142,0,0,.864,.442),(3.24,0,0,.814,.448),(3.413,0,0,.69,.372),(3.627,0,0,.237,.235)],tint,48,.038)
    band(3.164,0,0,.863,.444,.045,bronze,48,.038)
    band(3.654,0,0,.235,.234,.112,night)
    for i in range(-4,5):
        a=i*.347
        bar((.768*sin(a),-.534*cos(a),1.636),(.405*sin(a),-.301*cos(a),2.484),.012,'514569')
    # Chaînette et talismans de l'almanach
    for j in range(25):
        a=j/24
        x=-.465+.531*a;z=2.482-.221*sin(pi*a)
        y=-.312*sqrt(max(0,1-(x/.53)**2))-.041
        dot(x,y,z,.02,.02,.02,bronze,1)
    gem(-.201,-.367,2.218,jade,.061)
    for i in range(3):gem(-.408+i*.175,-.419,1.841+.117*sin(i*1.6),bronze,.031)

    for s in [-1,1]:
        strand([(0,-.254,3.524),(s*.334,-.32,3.338),(s*.324,-.34,3.031),(s*.395,-.32,2.882)],.124,tint)
    gem(0,-.444,3.35,jade,.119)
else:
    # Pattes d’épaule, surpiqûres, écusson et tire-zip
    for side in (-1,1):
        for i in range(14):
            z=2.31+i*.073
            box(side*.311,-.322+.05*(z-2.31),z,.024,.021,.027,gold)
        bar((side*.43,-.201,3.438),(side*.582,-.237,3.168),.051,shade)
        box(side*.624,-.229,3.079,.242,.045,.147,chalk).rotation_euler.y=side*.29
        box(side*.627,-.255,3.079,.161,.033,.059,'346079').rotation_euler.y=side*.29
        for j in range(2):
            box(side*.436,-.311,1.937-j*.092,.149,.046,.057,bronze)
        bar((side*.21,-.343,3.62),(side*.25,-.339,3.222),.014,'324469')
        bar((side*.25,-.339,3.222),(side*.251,-.341,3.143),.022,bronze)
    ring(0,-.346,3.53,.071,.016,bronze,True)
    dot(0,.214,3.528,.6,.388,.312,tint)
    band(3.622,0,-.039,.415,.348,.206,charcoal)
    for s in [-1,1]:
        pts=[(s*.369,-.113,3.525),(s*.509,-.251,3.373),(s*.426,-.207,2.828),(s*.518,-.192,2.275)]
        bar(pts[0],pts[1],.165,tint)
        loft([(2.219,s*.464,0,.228,.292),(2.327,s*.44,0,.24,.31),(2.883,s*.41,0,.161,.274),(3.426,s*.399,0,.137,.251)],tint,20,.05)
        bar((s*.299,-.257,3.395),(s*.296,-.312,2.221),.018,shade)
        box(s*.487,-.292,2.427,.294,.091,.229,shade)
        box(s*.487,-.353,2.496,.301,.056,.084,tint)
    box(0,.354,2.997,.895,.536,1.05,'245369',B=.18)
    box(0,.627,2.819,.738,.171,.484,'2f7774',B=.2)
    box(0,.615,3.328,.851,.156,.284,shade,B=.17)
    for s in [-1,1]:
        box(s*.242,.713,3.124,.077,.035,.583,charcoal)
        box(s*.242,.741,3.171,.119,.039,.096,bronze)
for s in [-1,1]:
    # Manches ballon resserrées, mitaines
    loft([(2.319,s*.743,-.123,.133,.127),(2.447,s*.764,-.113,.207,.185),(2.604,s*.72,-.063,.237,.221),(2.733,s*.718,-.04,.179,.167),(2.814,s*.685,-.023,.209,.198),(3.274,s*.518,0,.196,.203),(3.441,s*.459,.018,.128,.129)],chalk if rune else tint,32,.062)
    for z,col,r in [(2.318,charcoal,.162),(2.382,shade,.169),(2.451,bronze,.194)]:
        band(z,s*.754,-.123,r,r,.062,col)
    dot(s*.749,-.159,2.184,.114,.121,.156,night)
    for i in range(4):dot(s*(.679+i*.045),-.191-i*.019,2.068+.015*abs(i-1),.033,.048,.083,skin)
    dot(s*.655,-.233,2.166,.052,.059,.096,skin)
    x=s*.307
    loft([(.371,x,0,.118,.15),(.873,x,0,.152,.172),(1.312,s*.241,0,.128,.147),(1.766,s*.218,0,.199,.204),(2.367,s*.204,0,.217,.211)],charcoal)
    if not rune:
        loft([(1.225,s*.262,0,.204,.211),(1.319,s*.263,0,.296,.336),(1.561,s*.274,0,.267,.278),(1.713,s*.261,0,.319,.335),(2.341,s*.216,0,.264,.296),(2.48,s*.174,0,.22,.236)],night,32,.048)
        box(s*.479,-.157,1.874,.236,.234,.411,charcoal)
        box(s*.479,-.288,2.025,.251,.075,.129,'4b5360')
        band(1.239,s*.272,0,.226,.241,.077,shade)
        for i in range(2):band(.867+i*.08,x,0,.162,.178,.033,tint)
    else:
        for i in range(3):band(.69+i*.087,x,0,.158,.18,.042,tint if i==1 else chalk)
    # Semelle crantée, renfort de cheville et laçage croisé
    boot=night if rune else '416360'
    box(x,-.073,.131,.412,.666,.186,charcoal,B=.146)
    box(x,-.084,.205,.41,.682,.106,tint,B=.163)
    for j in range(6):box(x,-.349+j*.109,.046,.404,.084,.085,outline)
    dot(x,-.153,.304,.211,.291,.15,boot)
    band(.414,x,.01,.202,.216,.318,boot)
    band(.553,x,.01,.216,.235,.102,charcoal)
    for i in range(3):
        for d in [-1,1]:bar((x+d*.108,-.244,.337+i*.066),(x-d*.108,-.214,.398+i*.066),.014,bronze if not rune else chalk)
    box(x,-.205,.604,.19,.076,.084,tint)
# Pochette fermée par deux pressions
box(.491,-.383,2.144,.373,.216,.438,tint if rune else '23626a',B=.14)
box(.491,-.486,2.227,.393,.084,.167,shade)
for i in [-1,1]:dot(.49+i*.112,-.539,2.185,.033,.02,.033,bronze)
bar((.344,-.286,2.545),(.47,-.412,2.336),.034,wood)
# Portable quantised triangles with painted sRGB vertex colours
b.context.view_layer.update()
points=bytearray();faces=bytearray()
for o in sc.objects:
    m=o.data;offset=len(points)//12
    rgb=bytes.fromhex(m.materials[0].name[:6])
    rot=o.matrix_world.to_3x3().inverted().transposed()
    for v in m.vertices:
        p=o.matrix_world@v.co;normal=(rot@v.normal).normalized()
        points+=struct.pack('<hhhbbb',*[round(t*5000) for t in p],*[round(t*127) for t in normal])+rgb
    for tri in m.loop_triangles:faces+=struct.pack('<III',*[offset+i for i in tri.vertices])
Path('labs/epreuves',name+'.bin').write_bytes(struct.pack('<I',len(points)//12)+points+faces)
print(name,len(points)//12,len(faces)//12)
b.ops.wm.save_as_mainfile(filepath=str(base/(name+'.blend')),compress=True)
