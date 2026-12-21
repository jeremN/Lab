"""Generate assembled lots from storey-scale modules, loaded by atelier.py.
One model unit equals about 85 metres. Street floor at z=0. All the upper
levels use common datum planes. Ground and roof details have seat surfaces.
"""
from random import Random
from math import radians
components={}
families=['Belvédères','Passerelles','Jardins','Flèches','Maisons','Observatoires','Halles','Marinas',
          'Borée · pignons','Ambre · patios','Sélène · verrières','Nérée · docks',
          'Jade · pavillons','Alizé · galeries']
recipes=[]
open_loft=loft
def loft(x,y,w,d,profile,material,n=8):
    # The soffits of canopies and projecting eaves are visible from the street.
    start=len(verts)
    open_loft(x,y,w,d,profile,material,n)
    faces.append(tuple(reversed(range(start,start+n))))
    roles.append(material)

def component(name):
    global verts,faces,roles
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    mesh.update()
    for p,r in zip(mesh.polygons,roles):p.material_index=r
    components[name]=[vertices_xyz(verts),triangles(mesh)]
    bpy.data.meshes.remove(mesh)
    verts,faces,roles=[],[],[]

verts,faces,roles=[],[],[]
for i in range(11):
    box(0,0,0,1,1,1,i)
    component('slab'+str(i))

# One enclosed lobby floor. Each bay has a plinth, dark metal mullions, a
# glazed double door or shop window, a lintel, and an overhead fascia.
box(0,0,0,.98,.926,1,9)
for sign in (-1,1):
    for i in range(7):
        x=(i-3)*.138
        door=i==3
        box(x,sign*.466,0 if door else .093,.12,.021,.73 if door else .637,2)
        box(x,sign*.478,0,.004,.014,.74,0)
        box(x,sign*.471,.73,.121,.023,.079,6)
        if door:
            for d in (-1,1):box(x+d*.009,sign*.485,.24,.004,.012,.14,7)
        else:
            box(x,sign*.479,.058,.13,.025,.048,1)
    for i in range(8):
        box((i-3.5)*.138,sign*.467,0,.014,.042,.92,9)
    for i in range(5):
        box(sign*.491,(i-2)*.171,.115,.016,.143,.61,2)
    box(0,sign*.464,.804,.956,.068,.074,0)
    box(0,sign*.501,.83,.37,.012,.04,3)
box(0,0,.912,1,1,.088,1)
component('lobby')

# Slender curtain walls and masonry infill share the same 3.45 m floor
# height. The glass, slabs and the load-bearing core touch every storey.
for style in ['glass','stone','bronze','facet']:
    frame={'glass':6,'stone':9,'bronze':7,'facet':1}[style]
    # Align each outer corner to the cap instead of leaving rectangular
    # floor plates projecting beyond the diagonal walls.
    # Set the glazing behind the spandrel. Faceted floors cantilever over
    # their base and bronze floors step back into a shaded loggia.
    inset={'glass':.979,'stone':.956,'bronze':.886,'facet':.946}[style]
    upper=.99 if style=='facet' else inset
    loft(0,0,1,1,[(.087,inset,0,0),(.78,upper,0,0),(.87,upper,0,0)],2,4)
    box(0,0,0,1,1,.096,frame)
    box(0,0,.866,1,1,.134,frame)
    for sign in (-1,1):
        for j in range(7):
            x=(j-3)*.164
            thick=.044 if style=='stone' else .011
            if style=='bronze' and j not in (0,3,6):continue
            if style=='facet':thick=.03 if not j%2 else .009
            box(x,sign*.493,.069,thick,.016,.839,frame)
            box(sign*.493,x,.069,.016,thick,.839,frame)
        if style=='bronze':
            # Recessed occupied balcony with a continuous glass balustrade.
            box(0,sign*.484,.096,.982,.012,.279,8)
            box(0,sign*.484,.375,.982,.016,.034,7)
            box(sign*.484,0,.096,.012,.982,.279,8)
            box(sign*.484,0,.375,.016,.982,.034,7)
        if style=='stone':
            box(0,sign*.495,.091,1,.021,.15,9)
            box(sign*.495,0,.091,.021,1,.15,9)
    component(style)

# A complete house with gabled roof, layered masonry reveals and entry.
box(0,0,0,.88,.86,.716,9)
for sign in (-1,1):
    for level in range(2):
        for i in range(3):
            door=not level and i==1
            x=(i-1)*.273
            z=level*.339+(.01 if door else .095)
            box(x,.438*sign,z,.142,.024,.249 if door else .164,7 if door else 2)
            box(x,.452*sign,z-.01,.178,.044,.024,1)
            box(x,.455*sign,z,.013,.012,.163,1 if not door else 0)
        for t in (-1,1):box(.44*sign,t*.22,level*.339+.094,.015,.181,.17,2)
    box(0,.464*sign,.282,.242,.11,.029,6)
    box(0,.437*sign,.355,.88,.022,.028,1)
    box(0,.449*sign,.682,.94,.06,.036,0)
# Extruded ridge along X, with a proper underside and two gable ends.
start=len(verts)
for side in (-.492,.492):
    verts.extend([(side,-.482,.711),(side,.482,.711),(side,0,.986)])
for face in [(0,2,1),(3,4,5),(0,1,4,3),(1,2,5,4),(2,0,3,5)]:
    faces.append(tuple(start+k for k in face))
    roles.append(7 if len(face)==4 else 9)
box(.286,.13,.791,.094,.084,.209,7)
box(.286,.13,.973,.112,.105,.032,0)
component('house')

deck(0,0,0,.99,.99,.129,6,16)
loft(0,0,.954,.954,[(.12,1,0,0),(.38,.986,0,0),(.67,.793,0,0),(.865,.46,0,0),(.965,.198,0,0)],2,16)
for j in range(12):
    a=j*pi/6
    def q(r,z):return r*cos(a),r*sin(a),z
    for (r,z),(s,t) in zip([(.482,.11),(.474,.38),(.39,.67),(.229,.865)],[(.474,.38),(.39,.67),(.229,.865),(.097,.965)]):
        beam(q(r,z),q(s,t),.008,1,4)
deck(0,0,.96,.20,.20,.04,3,12)
component('dome')
box(0,0,0,1,1,.226,9)
box(0,0,.225,.967,.92,.19,4)
for i in range(7):
    deck((i-3)*.13,0,.39,.148,.85,.39+.094*(i%3),10 if i%2 else 4,6,.47)
component('garden')
box(0,0,0,1,1,.14,0)
for i in range(6):box(-.165,(i-2.5)*.157,.14,.622,.139,.081,8)
for j in range(3):
    y=(j-1)*.31
    box(.32,y,.14,.284,.278,.65,6)
    deck(.32,y,.79,.219,.209,.169,0,10)
    deck(.32,y,.959,.131,.131,.041,6,10)
component('service')

# Prefabricated industrial hall, loading doors and north-light roof bays.
box(0,0,0,.984,.976,.739,6)
for s in (-1,1):
    for j in range(8):
        x=(j-3.5)*.119
        box(x,.49*s,.434,.108,.015,.208,2)
        box(.493*s,x,.434,.014,.106,.208,2)
    for i in range(4):
        x=(i-1.5)*.223
        box(x,s*.494,0,.155,.016,.361,0)
        for j in range(4):box(x,s*.503,.067*j+.065,.139,.007,.044,6)
        box(x,s*.51,.353,.176,.048,.045,5)
for j in range(4):
    x=(j-1.5)*.247
    loft(x,0,.246,.991,[(.737,1,0,0),(.974,.55,0,.053)],1,4)
    box(x+.053,0,.966,.137,.541,.034,8)
    box(x+.123,0,.805,.009,.737,.152,2)
component('hall')
# Set the architecture apart at silhouette scale. Each detailed component
# has a complete footprint, so its cap can sit on any compatible tower.
# Steep slate roofs with dormers, ridge flashing and chimney stacks.
def gable(x,y,w,d,h,slot):
    start=len(verts)
    for side in (-w*.5,w*.5):
        verts.extend([(x+side,y-d*.5,0),(x+side,y+d*.5,0),(x+side,y,h)])
    for face in [(0,2,1),(3,4,5),(0,1,4,3),(1,2,5,4),(2,0,3,5)]:
        faces.append(tuple(start+k for k in face))
        roles.append(slot if len(face)==4 else 9)
gable(0,0,1,.98,.879,0)
box(0,0,.852,1,.052,.059,6)
for s in (-1,1):
    for j in range(3):
        x=(j-1)*.29
        box(x,s*.271,.231,.182,.183,.346,9)
        box(x,s*.365,.30,.136,.021,.194,2)
        box(x,s*.27,.577,.198,.205,.048,7)
    box(s*.384,-s*.096,.652,.085,.134,.348,7)
    box(s*.384,-s*.096,.975,.094,.155,.037,6)
component('slate')
# Windcatcher above the warm-climate internal courtyard.
box(0,0,0,.637,.627,.68,9)
for i in range(3):
    for s in (-1,1):
        box((i-1)*.148,s*.319,.412,.099,.016,.196,0)
        box(s*.321,(i-1)*.148,.412,.016,.099,.196,0)
box(0,0,.677,.84,.83,.069,7)
loft(0,0,.876,.876,[(.746,1,0,0),(.98,.21,0,0)],9,4)
component('windTower')
# Ornamental gallery. The strip fits the front of a lobby.
box(0,0,0,1,.96,.073,9)
for j in range(7):
    x=(j-3)*.153
    box(x,.34,.073,.031,.173,.759,6)
    box(x,-.34,.073,.031,.173,.759,6)
    box(x,0,.783,.055,.92,.07,9)
box(0,0,.846,1,1,.069,1)
for j in range(11):
    box((j-5)*.09,0,.915,.064,1,.085,7 if j%2 else 1)
component('arcade')
# A glazed conservatory for indoor cultivation beneath a ribbed lantern.
box(0,0,0,.981,.945,.062,9)
loft(0,0,.958,.874,[(.062,1,0,0),(.377,1,0,0),(.72,.786,0,0),(.963,.322,0,0)],2,8)
for j in range(8):
    a=(2*j+1)*pi/8
    for (r,z),(s,t) in zip([(1,.058),(1,.377),(.786,.72)],[(1,.377),(.786,.72),(.322,.963)]):
        beam((.527*r*cos(a),.483*r*sin(a),z),(.527*s*cos(a),.483*s*sin(a),t),.014,1,4)
deck(0,0,.953,.338,.338,.047,3,8)
component('atrium')
# A tiled pavilion roof with a concave sweep and lifted corners.
loft(0,0,.998,.998,[(0,.87,0,0),(.084,1,0,0),(.174,.86,0,0),(.44,.519,0,0),(.94,.174,0,0)],10,4)
for s in (-1,1):
    for t in (-1,1):
        beam((s*.49,t*.49,.13),(s*.08,t*.08,.92),.016,7)
        beam((s*.45,t*.45,.09),(s*.52,t*.52,.24),.029,7)
deck(0,0,.923,.188,.188,.077,5,8)
component('pagoda')
# Galleries, two planters, a brushed-metal balustrade and parasols.
box(0,0,0,.971,.926,.096,9)
for i in range(8):
    box((i-3.5)*.131,-.421,.096,.008,.021,.463,6)
box(0,-.416,.551,.952,.043,.039,0)
for s in (-1,1):
    box(.361*s,.024,.096,.218,.44,.239,7)
    box(.361*s,.024,.331,.206,.42,.161,4)
    deck(.165*s,0,.096,.015,.038,.72,6,6)
    loft(.165*s,0,.246,.53,[(.778,1,0,0),(.997,.146,0,0)],1 if s==1 else 5,8)
component('terrace')
# Directional sunshades for towers. Include long end brackets anchored
# in the face of the glazed wall and a warm, recessed light stripe.
for s in (-1,1):
    box(0,.499*s,.835,1,.062,.105,1)
    box(0,.528*s,.786,.72,.01,.054,3)
    for i in range(5):box((i-2)*.195,.493*s,.27,.013,.047,.571,7)
component('brise')
# A planted sky court cut back from the floors above and below.
loft(0,0,.77,.71,[(0,1,0,0),(.15,.94,0,0),(.86,.94,0,0),(1,1,0,0)],2,8)
box(0,0,0,1,1,.086,1)
box(0,0,.934,1,1,.066,6)
for s in (-1,1):
    for k in (-1,1):
        loft(s*.406,k*.406,.046,.046,[(.082,1,0,0),(.92,1,0,s*.044,k*.044)],1,4)
    box(0,s*.449,.081,.69,.072,.135,9)
    box(0,s*.449,.216,.66,.058,.094,4)
    for k in (-1,0,1):
        loft(k*.205,s*.449,.083,.086,[(.247,.57,0,0),(.44,1,0,0),(.61,.33,0,0)],10,6)
component('skyCourt')
pieces=list(components.values())
def put(name,x,y,z,w,d,h,angle=0,lod=0):
    if isinstance(name,int):name='slab'+str(name)
    recipe.append([list(components).index(name),*(round(v*1000) for v in (x,y,z,w,d,h)),angle,lod])


def floors(x,y,z,w,d,n,style):
    # Solid proxy for the distant LOD. One explicit slab per occupied level.
    put(2,x,y,z,w*.985,d*.985,.041*n,lod=-1)
    for j in range(n):
        if n>=8 and j==n-3 and style in ('glass','facet'):
            put('skyCourt',x,y,z+j*.041,w,d,.041,lod=1)
            continue
        put(style,x,y,z+j*.041,w,d,.041,lod=1)
        if j%3==1 and style in ('glass','bronze'):
            put('brise',x,y,z+j*.041,w,d,.041,lod=2)
    return z+.041*n

def tower(x,y,w,d,n,style,bare=False):
    put('lobby',x,y,.003,w,d,.058,lod=1)
    put(9,x,y,.003,w,d,.058,lod=-1)
    put(0,x,y,.061,w,d,.006)
    z=floors(x,y,.067,w*.989,d*.989,n,style)
    if n>=8:
        put(1,x,y,z,w,d,.008)
        z=floors(x,y,z+.008,w*.813,d*.813,2,style)
        w*=.822
        d*=.822
    put(1,x,y,z,w,d,.008)
    z+=.008
    if not bare:
        put('service',x,y,z,w*.62,d*.56,.041,lod=2)
        put(0,x,y,z,w*.49,d*.42,.019,lod=-1)
    return z

def assemble(name,x,y):
    if '--' not in sys.argv:return
    vertices,polys,materials=[],[],[]
    for idx,u,v,z,w,d,h,angle,lod in recipe:
        if lod<0:continue
        pos,indices=pieces[idx]
        start=len(vertices)
        c,s=cos(radians(angle)),sin(radians(angle))
        for i in range(0,len(pos),3):
            a,b=pos[i]*w*.001,-pos[i+2]*d*.001
            vertices.append(((u+c*a-s*b)*.001,(v+s*a+c*b)*.001,(z+pos[i+1]*h*.001)*.001))
        for i in range(0,len(indices),4):
            polys.append(tuple(start+j for j in indices[i:i+3]))
            materials.append(indices[i+3])
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(vertices,[],polys)
    mesh.update()
    for p,r in zip(mesh.polygons,materials):p.material_index=r
    obj=bpy.data.objects.new(name,mesh)
    collection.objects.link(obj)
    obj.location=(x,y,0)

for family,label in enumerate(families):
    collection=bpy.data.collections.new(label)
    bpy.context.scene.collection.children.link(collection)
    group=[]
    for i in range(27 if family<4 else 26 if family<8 else 8):
        recipe=[]
        rng=Random(32*i+family)
        n=6+i%6
        style=['glass','stone','bronze','facet'][(i+family)%4]
        w=.338+.016*(i//5)
        # Recessed footings never double as an extra storey.
        put(0,0,0,-.071,.98,.96,.074)
        if family==0:
            # Residential pair with setback penthouses.
            for j,(x,y) in enumerate([(-.207,.035),(.224,-.075)]):
                height=n+(4 if j==0 else 0)
                tower(x,y,w,.498-.07*j,height,style if not j else 'glass')
            put('garden',.188,.31,.003,.43,.128,.045,lod=2)
        elif family==1:
            # A single covered bridge between two aligned office buildings.
            for s in (-1,1):
                tower(s*.257,0,w,.57,n+4+(s+1),style)
            z=.061+(n-2)*.041
            span=.514-w+.018
            put('glass',0,0,z,span,.17,.061)
            put(0,0,0,z-.009,span,.177,.011)
            put(1,0,0,z+.061,span,.177,.009)
            put('garden',0,-.267,.003,.104,.119,.052)
        elif family==2:
            # Terraces retreat on a single side. Every footprint is a subset
            # of its predecessor, with the planter resting on the exposed slab.
            put('lobby',0,0,.003,.78,.74,.058,lod=1)
            put(9,0,0,.003,.78,.74,.058,lod=-1)
            z=.061
            for j in range(3):
                depth=.697-j*.135
                width=.704-j*.052-.013*(i//5)
                y=.0675*j
                levels=2+(n+j)%3+(i%2 if j==0 else 0)
                z=floors(0,y,z,width,depth,levels,'stone' if j==1 else style)
                put(1,0,y,z,width,depth,.009)
                z+=.009
                put('garden',0,y-depth*.5+.054,z,width*.81,.071,.036,lod=2)
            put('service',0,.19,z,.38,.174,.034,lod=2)
        elif family==3:
            # Stepped office tower. The central structural core terminates
            # in an enclosed mechanical crown with a short beacon.
            width=.402+.022*(i//5)
            top=tower(-.091,.052,width,.46,n+10,style,True)
            put(0,-.091,.052,top,width*.30,.128,.063)
            put(6,-.091,.052,top+.063,.009,.009,.086)
            put(3,-.091,.052,top+.149,.011,.011,.009)
            tower(.281,-.059,.208,.36,4+i%3,'glass')
        elif family==4:
            for s in (-1,1):
                for j in range(4):
                    x=(j-1.5)*.222
                    h=.118+rng.random()*.025
                    put('house',x,s*.223,.003,.201,.244,h)
                    put('garden',x,s*.387,.003,.175,.038,.033,lod=2)
            put(6,0,0,.003,.651,.105,.002,lod=2)
        elif family==5:
            top=tower(-.13,0,.514,.543,n-2,'facet',True)
            radius=.297+.017*(i//5)
            put('dome',-.13,0,top,radius,radius,.185)
            tower(.284,0,.215,.483,3+(i%3),'stone')
        elif family==6:
            put('hall',0,-.11,.003,.848,.562,.15+.009*n)
            tower(-.058,.253,.674,.143,1+(i%2),'glass')
            for j in range(2+i%3):
                put(6,-.321+.173*j,.391,.003,.12,.085,.08+rng.random()*.054)
        elif family==7:
            # Narrow attached marina frontage, alternating stone and bronze.
            for j in range(3):
                x=(j-1)*.283
                tower(x,.026,.26,.411+.028*(i//5),3+(i+j)%5,'stone' if j%2 else 'bronze')
                put('garden',x,-.367,.003,.196,.059,.047,lod=2)
            put(6,0,-.29,.003,.873,.042,.003,lod=2)
        elif family==8:
            for j in range(3):
                x=(j-1)*.274
                top=tower(x,.052,.239,.498,i%4+2+(j==1),'stone',True)
                put('slate',x,.052,top,.258,.543,.089+.004*i)
                put('garden',x,-.334,.003,.214,.083,.05,lod=2)
        elif family==9:
            for s in (-1,1):
                top=tower(s*.308,0,.193,.706,2+(i+int(s))%4,'stone',True)
                put('windTower',s*.308,s*.19,top,.159,.178,.117+i*.004)
            tower(0,.261,.386,.168,1+i%3,'bronze')
            put('arcade',0,-.271,.003,.412,.119,.059)
            put(2,0,0,.003,.172,.252,.007)
            for s in (-1,1):put('garden',s*.136,0,.003,.069,.262,.064)
        elif family==10:
            top=tower(-.083,.024,.563,.553,5+i,'glass',True)
            put('atrium',-.083,.024,top,.538,.525,.16+.003*i)
            tower(.307,.031,.171,.419,2+i%4,'bronze')
            put('arcade',-.083,-.309,.003,.512,.082,.062)
        elif family==11:
            for j in range(2):
                x=-.219+.438*j
                top=tower(x,.15,.389,.325,2+(i+j)%3,'bronze',True)
                put('slate',x,.15,top,.402,.349,.078+.004*i)
                put('hall',x,-.198,.003,.403,.277,.139+.036*j)
                put('arcade',x,-.388,.003,.376,.081,.051,lod=2)
        elif family==12:
            for j in range(2):
                x=-.23+.46*j
                top=tower(x,.124,.354,.416,2+(i+j)%3,'stone',True)
                put('pagoda',x,.124,top,.414,.48,.127+.003*i)
                put('garden',x,-.167,.003,.344,.072,.054)
            put('arcade',0,-.295,.003,.737,.127,.053)
        else:
            for j in range(3):
                x=(j-1)*.284
                top=tower(x,.077,.247,.473,4+(j+i)%4,'bronze',True)
                put('terrace',x,.077,top,.243,.368,.05+.004*i)
                put('arcade',x,-.226,.003,.242,.112,.059)
                put('garden',x,-.349,.003,.226,.069,.053,lod=2)
        group.append(recipe)
        assemble(label+' '+str(i+1),(i%9)*1.32,18+(family*3+i//9)*1.43)
    recipes.append(group)
loft=open_loft
write_catalog('labs/emergence/boulevards.js','models/emergence/boulevards.py',
              families=families,pieces=pieces,recipes=recipes)
