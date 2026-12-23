"""From repository root: blender -b -t 3 -P models/sillage/series.py
Blender Z up, bow along +Y. Nozzle origins are the physical exit planes.
"""
import bpy,bmesh,json
from pathlib import Path
from mathutils import Vector
from math import sin,cos,tau
out=Path('labs/sillage')
parts={}
sockets={}
def surface(tag,m,loops,cap=True,bevel=False):
    vs,fs=parts.setdefault((tag,m,bevel),([],[]))
    n=len(loops[0]);i=len(vs)
    if cap:fs.append(list(range(i,i+n)))
    for j,row in enumerate(loops):
        vs.extend(row)
        if j:
            for k in range(n):
                a=i+(j-1)*n+k;b=i+(j-1)*n+(k+1)%n
                fs.append((a,a+n,b+n,b))
    if cap:fs.append(list(range(len(vs)-1,len(vs)-n-1,-1)))
def frames(tag,m,rows,cut=.32,bevel=True):
    loops=[]
    for y,x,z,w,h in rows:
        a=1-cut
        loops.append([(x+w*u,y,z+h*v) for u,v in [(-a,-1),(a,-1),(1,-a),(1,a),(a,1),(-a,1),(-1,a),(-1,-a)]])
    surface(tag,m,loops,True,bevel)
def box(t,m,x,y,z,w,l,h):
    surface(t,m,[[(x+u*w*.5,y+d*l,z+v*h*.5) for u,v in [(-1,-1),(1,-1),(1,1),(-1,1)]] for d in (-.5,.5)])
def lathe(t,m,p,d,profile,n=12,cap=True):
    d=Vector(d).normalized()
    u=d.orthogonal().normalized();v=d.cross(u)
    surface(t,m,[[Vector(p)+d*l+r*(cos(i*tau/n)*u+sin(i*tau/n)*v) for i in range(n)] for l,r in profile],cap)
def pipe(t,m,a,b,r):
    d=Vector(b)-Vector(a)
    lathe(t,m,a,d,[(0,r),(d.length,r)],6)
def rcs(t,p,d,r):
    axis=Vector(d).normalized()
    sockets[name].append([t,*p,*[round(x,5) for x in axis],r])
    if not name.startswith('ecarlate'):bell(t,p,axis,r)

def bell(t,p,axis,r):
    for m,profile in [(0,[(-1.64,.86),(-1.1,1.08),(-.98,.97),(-.29,1.02),(-.1,.94),(-.1,.82),(-1,.47)]),
                      (5,[(-.29,1.01),(-.21,1.09),(0,1.05),(0,.91),(-.27,.83)]),
                      (2,[(-.64,.99),(-.56,1.05),(-.49,1.04)]),
                      (0,[(-.93,.44),(-.47,.65),(-.04,.89),(-.05,.82),(-.85,.32)])]:
        lathe(t,m,p,axis,[(r*l,r*w) for l,w in profile],16,cap=False)
def drive(x,y,z,r):
    engines.append((x,y,z,r))
    p=x,y,z
    for m,shape in [(0,[(-2.2,.88),(-1.2,1.09),(-.99,.9),(-.32,1),(0,1),(0,.89),(-1.2,.43)]),
                    (5,[(-1.82,1.03),(-1.24,1.12),(-1.18,1.08)]),
                    (2,[(-.28,1.03),(-.21,1.04),(-.18,1.01)]),
                    (5,[(-.09,1.02),(0,1.03),(0,.91),(-.56,.74),(-1.1,.38)]),
                    (3,[(-1.09,.38),(-1.04,.34)])]:
        lathe('engine',m,p,(0,-1,0),[(r*a,r*b) for a,b in shape],24,cap=len(shape)==2)
    for i in range(16):
        a=tau*i/16
        pipe('engine',0,(x+cos(a)*r,y+.12*r,z+sin(a)*r),(x+.94*cos(a)*r,y+1.13*r,z+.94*sin(a)*r),.035*r)
def turret(t,x,y,z,r):
    for m,h,w in [(0,0,1),(2,.21,.92),(5,.29,.86)]:
        lathe(t,m,(x,y,z),(0,0,1),[(r*h,r*w),(r*(h+.12),r*w)],12)
    frames(t,5,[(y+r*a,x,z+r*.74,r*b,r*c) for a,b,c in [(-.86,.52,.33),(-.26,.92,.53),(.62,.67,.39)]],.43,False)
    for s in (-1,1):
        lathe(t,0,(x+s*r*.38,y,z+.7*r),(0,1,0),[(r*l,r*w) for l,w in [(.42,.18),(1,.18),(1.2,.1),(2.6,.1),(2.65,.14),(3,.14)]],8)
def mast(x,y,z,h):
    for i in range(3):
        lathe('bridge',5,(x+.087*(i-1),y,z),(0,0,1),[(0,.043),(.32*h,.038),(.35*h,.017),(h*(1-i*.22),.012)],6)
    for j in range(3):box('bridge',0,x,y,z+h*(.33+j*.14),.44-.073*j,.042,.029)
def bridge(x,y,z,w):
    for i,(m,h,l) in enumerate([(5,.03,1),(0,.14,.88),(3,.19,.77),(0,.217,.85),(5,.26,.88)]):
        frames('bridge',m,[(y+a*w,x,z+h*w,b*l*w,c*w) for a,b,c in [(-1.32,.52,.055),(-.53,1,.077),(.67,.91,.06),(1.21,.37,.036)]],.25,False)
    mast(x,y-.58*w,z+.26*w,w*1.1)
def label(t,m,x,y,z,size,word,s):
    font=bpy.data.curves.new('Stencil','FONT')
    font.body=word;font.size=size;font.align_x='CENTER';font.align_y='CENTER';font.resolution_u=2
    obj=bpy.data.objects.new('Mark',font);bpy.context.collection.objects.link(obj)
    mesh=bpy.data.meshes.new_from_object(obj.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    vs,fs=parts.setdefault((t,m,False),([],[]));start=len(vs)
    vs.extend((x,y+s*v.co.x,z+v.co.y) for v in mesh.vertices)
    fs.extend([[start+i for i in poly.vertices] for poly in mesh.polygons])
    bpy.data.objects.remove(obj,do_unlink=True)
def salve_a():
    """A-731. Stations traced on the 1536 x 1024 concept, bow at column 46.
    The plan sets breadth, profile sets heights. Local +Y points forward.
    """
    u=9.2/(832-46)
    def Y(q):return (439-q)*u
    # column, half breadth, crown, waterline, keel relative to profile row 582
    stations=[(46,24,4,-10,-13),(53,34,7,-9,-18),(113,46,19,-8,-32),
              (215,62,27,-7,-39),(324,84,36,-6,-43),(342,89,37,-6,-43.5),
              (401,107,40,-5,-45),(423,114,40.5,-5,-45.3),
              (479,132,42,-5,-46),(562,132,42,-5,-44),(579,123,40,-5,-36),
              (601,111,28,-5,-20)]
    def at(q):
        for a,b in zip(stations,stations[1:]):
            if q<=b[0]:break
        return [v+(w-v)*(q-a[0])/(b[0]-a[0]) for v,w in zip(a[1:],b[1:])]
    def block(t,m,x,q,z,w,l,h):
        box(t,m,x*u,Y(q),z*u,w*u,l*u,h*u)
    def loft(t,m,rows,cut=.32):
        frames(t,m,[(Y(q),x*u,z*u,w*u,h*u) for q,x,z,w,h in rows],cut)
    def skin(t,m,rows,bevel=False):
        surface(t,m,[[(x*u,Y(q),z*u) for x,q,z in row] for row in rows],bevel=bevel)
    def stencil(t,s):
        verts=parts.setdefault((t,0,False),([],[]))[0]
        i=len(verts)
        label(t,0,0,Y(162),0,(20 if s else 28)*u,'A-731',s or -1)
        for j in range(i,len(verts)):
            _,y,z=verts[j]
            w,h,b,_=at(439-y/u)
            if s:verts[j]=(s*((w+.35)*u-.051*z),y,(b+.394*(h-b))*u+z)
            else:verts[j]=(z,y,(h+.65)*u)
    # Small chamfered access plates, cut in the sloping deck plane.
    def hatch(tag,m,a,b,left,right,rise,thick,clip=1.6):
        path=[(left,a+clip),(left+clip,a),(right-clip,a),(right,a+clip),
              (right,b-clip),(right-clip,b),(left+clip,b),(left,b-clip)]
        skin(tag,m,[[(x,q,at(q)[1]+e) for x,q in path]
                    for e in (rise-thick,rise)])
    def fastener(tag,x,q,z,r=.74):
        lathe(tag,5,(x*u,Y(q),z*u),(0,0,1),[(-.41*u,r*u),(.18*u,r*u)],6)
    # Continuous spine. Fork the last two shoulders around the aft bulkhead.
    loft('core',0,[(q,0,(h+k)/2,w*.43,(h-k)*.472) for q,w,h,b,k in stations if q<=562],.43)
    for s,t in [(-1,'port'),(1,'starboard')]:
        def face(q,a,b,d=0):
            w,h,z,k=at(q)
            return s*(w*a+d),q,z+b*(h-z if b>=0 else z-k)
        # Both flanks share one chine, with continuous inner and outer rails.
        # The right and left sections differ only by reflection about X = 0.
        def rail_edges(q):
            t=min(1,max(0,(q-113)/229))
            return 24+29*t,34+51*t
        # Roll the ivory shoulder down into the rub strip. The magazine
        # opening, stripe and outer plating share these same two heights.
        def roll(q):
            w,h,z,_=at(q)
            rise=max(0,min(1,(q-324)/99))
            return (w-1.1-2.9*rise,h-20-10*rise)
        def section(q,top):
            w,h,z,k=at(q)
            inner,outer=rail_edges(q)
            # A short flat transom followed by swept inner walls.
            start=0 if q<=562 else 24+34*(q-562)/39
            if not top:
                points=[(start,k),(.59*w,k),(.882*w,z+.63*(k-z)),
                        (w,z+.091*(k-z)),(w,z),(start,z)]
            elif 113<=q<=562:
                # The armour below the launch bay stops at its lower sill.
                # A continuous narrow spine carries the upper deck.
                sill=h-17 if q>=342 else h-6-(q-113)*11/229
                lip=roll(q) if q>=342 else (w-1.1,sill-3)
                points=[(start,z),(w,z),lip,(outer,sill),
                        (inner,sill),(inner-2,h-3),(inner-7,h),(start,h)]
            else:
                points=[(start,z),(w,z),(.97*w,z+.57*(h-z)),
                        (.702*w,z+.886*(h-z)),(max(start+3,.389*w),h),(start,h)]
            return [(s*x,q,v) for x,v in points]
        for j,(a,b) in enumerate(zip(stations,stations[1:])):
            front,back=a[0],b[0]
            for top in (False,True):
                if top and back==113:
                    end=[(s*x,113,z) for x,z in [(0,-8),(46,-8),(44.9,10),
                        (34,13),(17,19),(0,19)]]
                elif top and front>=562:
                    # Terminate the projecting rail in a chamfered aft plate.
                    def shoulder(q):
                        w,h,z,k=at(q)
                        start=24+34*(q-562)/39
                        return [(s*x,q,v) for x,v in [(start,z),(w,z),(w-4,h-30),
                             (85,h-16),(80,h-4),(75,h),(start+3,h),(start,h)]]
                    skin(t,4,[shoulder(front),shoulder(back)])
                    continue
                else:end=section(back,top)
                begin=section(front,top)
                if not top and front==562:
                    begin=[(s*max(24,abs(x)),q,z) for x,q,z in begin]
                skin(t,4 if top else 0,[begin,end])
            # A single waist datum also locates the rub strip and the access panels.
            skin(t,5,[[face(q,*p) for p in [(.961,-.189),(.998,-.099,.58),
                    (1,.024,.52),(.97,.022)]] for q in (front,back)])
            if j>1:
                for i in range(2):
                    q=front+(back-front)*i/2
                    skin(t,5,[[face(y,*v) for v in [(.861,-.671),(.972,-.241),
                         (.976,-.241,.71),(.867,-.684,.62)]] for y in (q+1,q+(back-front)/2-1)])
                    block(t,3,*face(q+5,.949,-.316,1.3),1.2,3,1.3)
        # Removable dorsal cladding. Joints end at the magazine, never
        # through a stencil. Subdivide only along actual deck slope changes.
        for a,b,lo,hi in [(219,264,16,28),(266,321,16,34),(326,390,16,42),
                          (392,433,19,44),(436,470,32,45),(481,528,36,46),
                          (532,559,24,44)]:
            l,r=sorted((s*lo,s*hi))
            hatch(t,0,a,b,l,r,.49,1.6)
            hatch(t,4,a+.68,b-.68,l+.61,r-.61,1.23,1.4)
            for q in (a+3,b-3):
                fastener(t,s*(hi-3),q,at(q)[1]+1.23)
            if a in (266,392,532):
                q=a+6
                block(t,0,s*(lo+4),q,at(q)[1]+1.5,2.4,6,.58)
                block(t,2,s*(lo+4),q,at(q)[1]+1.94,1.4,4,.63)
        # Recessed reaction jets and narrow instrument slit.
        def recess(a,b,low,high,m,d):
            skin(t,m,[[face(q,1-.054*v,v,e) for v,e in
                [(low,-1),(high,-1),(high,d),(low,d)]] for q in (a,b)])
        recess(77,112,.121,.537,0,1.4)
        for q in [85,102]:
            x,_,z=face(q,.985,.319,3.8)
            rcs(t,(x*u,Y(q),z*u),(s,.87,.054),3.57*u)
        recess(90,98,.257,.368,5,2.1)
        # Amber rangefinder let into the upper bevel, visible in plan view.
        for m,a,b,lo,hi,d in [(5,76,114,.644,.947,.7),(0,78,112,.665,.924,1.3),
                              (3,88,102,.766,.816,1.9),(5,128,149,.735,.913,.9)]:
            skin(t,m,[[ (s*at(q)[0]*f,q,at(q)[1]-(at(q)[1]-at(q)[2])*
                         (.114+(f-.702)*1.179)+h) for f,h in
                         [(lo,-2),(hi,-2),(hi,d),(lo,d)]] for q in (a,b)])
        stencil(t,s)
        # The forward optical housing shares the chamfer of the nose.
        for q in (71,116,203):
            x=s*(at(q)[0]-.37)
            block(t,5,x,q,1,.95,1.6,10)
            block(t,2,x+s*.47,q,3,.8,1,1.6)
        # Small anti-glare hood over the reaction jets.
        recess(77,112,.435,.595,4,4.2)
        # Machined waist service boxes and keeper bars.
        for j in range(3):
            q=243+18*j
            w,h,z,k=at(q)
            loft(t,0,[(v,s*at(v)[0],z-3,3,9) for v in (q-9,q+8)],.23)
            block(t,5,s*(w+3.1),q,z-3,1.6,13,13)
            block(t,2,s*(w+4.3),q,z-1,1,6,1)
        # The upper run tapers into the bay. Its top edge and hatch share
        # the same station heights and the same transverse slope.
        def rail(m,a,b,left,right,z,depth,bevel=False):
            def row(q):
                l,r=rail_edges(q)
                h=at(q)[1]
                return [(s*(l+f*(r-l)),q,h+v-4*f) for f,v in
                    [(left,z-depth),(right,z-depth),(right,z),(left,z)]]
            cuts=[a]+[q for q,*_ in stations if a<q<b]+[b]
            skin(t,m,[row(q) for q in cuts],bevel)
        for a,b in [(113,215),(215,265),(266,324),(324,340)]:
            rail(4,a,b,0,1,1,18,True)
        # Small shoulder catches over the lower guide.
        for q in (438,501,547):
            rail(5,q-3,q+3,.803,.94,5.86,1)
            rail(2,q-1.6,q+1.6,.828,.909,6.17,.73)
        # Set the retracting caps over their runners, with a thin dark gasket.
        for q in (125,203,231,286,325):
            rail(5,q,q+4,.72,.879,1.51,1.64)
            rail(2,q+.6,q+3.4,.74,.84,1.75,1.1)
        rail(0,341,563,0,.89,1,18)
        for i in range(8):
            q=344+27*i
            rail(5,q+1,q+24,.09,.979,2,15)
            rail(0,q+3,q+21,.22,.92,2.7,13)
            if i<3:
                rail(5,q+4,q+20,.285,.873,3.2,2)
                rail(0,q+7,q+17,.31,.36,3.46,1)
                rail(2,q+9,q+16,.73,.789,3.52,1)
            rail(2,q+6,q+7,.6,.87,3,3)
            rail(3,q+14,q+16,.51,.64,3.3,1)
            if i<3:
                rail(2,q+4,q+6,.974,.998,-1,7)
                rail(3,q+17,q+19,.977,.996,-6,1.3)
        rail(5,340,564,0,.063,5,7)
        rail(4,340,423,.966,1.04,4,3.4,True)
        rail(4,340,423,.94,1.04,-10,5,True)
        for q in (343,370,397,422):
            rail(5,q-1,q+1,.963,1.006,1,12)
        for a,b in [(422,511),(512,562)]:
            rail(0,a,b,0,1,4,20)
            rail(4,a+.68,b-.68,.012,.987,5.48,20,True)
            for q in (a+4,b-4):
                for f in (.1,.9):
                    fastener(t,s*(53+32*f),q,at(q)[1]+5.48-4*f)
            rail(5,a+1,b-1,1,1.03,-12,2)
            rail(4,a+1,b-1,1,1.026,0,11,True)
            rail(5,a+5,a+17,.025,.073,5.92,1)
        # Scarf joint under the magazine. Leave a real opening on the side.
        for a,b in [(342,401),(401,423),(423,479),(479,562)]:
            rail(5,a,b,.92,1.035,-11,5)
        # The end of each panel is cut on the same frame as the plate
        # beneath it. Joints remain narrow even at the change of slope.
        def shoulder_panel(q):
            x,z=roll(q)
            h=at(q)[1]
            root=h-14+10*max(0,min(1,(q-423)/19))-5*max(0,(q-520)/41)
            return [(s*v,q,d) for v,d in [(85,h-20),(x+.2,z-2),
                    (x+.3,z+.7),(x-1,z+2),(86,root),(85,root)]]
        for a,b in [(342,371),(371,401),(401,423),(423,442),(442,478),
                    (479,519),(520,561)]:
            skin(t,4,[shoulder_panel(a),shoulder_panel(b)],a>=423)
            if a>=442:
                for q in (a+4,b-4):
                    x,z=roll(q)
                    fastener(t,s*(x-1.8),q,z+2.51)
        # A recessed lock secures each outboard service door. Fit the
        # metal insert to the same two planes as the surrounding casing.
        for q in (451,498,534):
            def keeper(m,a,b,lo,hi,d):
                def edge(v):
                    root,tip=shoulder_panel(v)[4],shoulder_panel(v)[3]
                    return [(root[0]+f*(tip[0]-root[0]),v,
                             root[2]+f*(tip[2]-root[2])+e)
                            for f,e in [(lo,-1),(hi,-1),(hi,d),(lo,d)]]
                skin(t,m,[edge(a),edge(b)])
            keeper(5,q,q+8,.68,.81,.48)
            keeper(2,q+2,q+6,.71,.775,.83)
        # Tapered end stops terminate the two guides above the aft spar.
        for x in (68,78):
            loft(t,5,[(562,s*x,40,3,2),(577,s*x,39,3,2),(591,s*x,34,3,1)])
        for q in (568,583):
            w,h,z,k=at(q)
            block(t,2,s*73,q,h+.55,4,2,1.4)
        for q in (204,308,467,544):
            w,h,z,k=at(q)
            x=s*(w-(1.4 if q>423 else .34))
            block(t,0,x,q,1,2.1,8,4.4)
            block(t,3,x+s*1.17,q,1,1,4.7,1.85)
        # Split the stripe on the crease so it follows the shoulder instead
        # of bridging the bend with a single unsupported triangle.
        def slash(tip,delta):
            a,b,c=373+delta,403+delta,414+delta
            x,z=roll(b)
            return [(85,a,at(a)[1]-14),(x,b,z+1),(at(c)[0],c,at(c)[2]+.4)][tip]
        for band in (0,1):
            def band_end(delta):
                row=[]
                for i,d in [(band,-1),(band+1,-1),(band+1,1),(band,1)]:
                    x,q,z=slash(i,delta)
                    row.append((s*(x+d*.78),q,z+d*1.25))
                return row
            skin(t,1,[band_end(0),band_end(23)])
        # Lower radiator cassettes on the broad graphite wing roots.
        for x,q in [(15,189),(54,524)]:
            z=at(q)[3]+5
            block(t,0,s*x,q,z,30,59,15)
            for i in range(13):
                block(t,5,s*x,q-25+4*i,z-7.9,26,1.4,2)
        # The belly changes depth and beam at each frame. Use fractional
        # positions on its inclined facet for the gasket, cover and latch.
        def belly(m,a,b,l,r,depth,thickness):
            def row(q):
                w,h,z,k=at(q)
                return [(s*w*f,q,k+(z-k)*.37*(f-.59)/(.882-.59)-d)
                        for f,d in [(l,depth-thickness),(r,depth-thickness),
                                    (r,depth),(l,depth)]]
            cuts=[a]+[q for q,*_ in stations if a<q<b]+[b]
            skin(t,m,[row(q) for q in cuts])
        for a,b in [(81,117),(132,208),(219,287),(295,340),(343,398),
                    (404,475),(481,524),(528,558)]:
            belly(0,a,b,.594,.876,1.3,2.6)
            belly(5,a+1,b-1,.605,.866,2,1.6)
            belly(0,a+4,a+11,.646,.709,2.41,1)
            belly(2,a+5,a+9,.655,.685,2.76,.7)
            if a in (81,343,481):
                belly(0,a+12,a+29,.73,.84,2.59,1.1)
                belly(3,a+15,a+26,.77,.799,3,1)
        for a,b in [(227,291),(297,452),(464,548)]:
            loft(t,0,[(q,s*35,at(q)[3]+1,4,4) for q in (a,b)])
            loft(t,5,[(q,s*35,at(q)[3]-3,2,1) for q in (a+2,b-2)])
        # Parallel spars step inboard at the hull. A transverse brace ties the pods.
        loft(t,0,[(574,s*71,0,17,16),(608,s*71,0,12,13),(682,s*71,0,12,13),(705,s*76,0,14,16)])
        for q in (616,641,666):
            block(t,5,s*71,q,13,19,23,1.7)
            block(t,5,s*71,q,-13,19,23,1.7)
            block(t,5,s*83,q,0,2,23,19)
        x=89*s
        loft('engine',4,[(684,x,0,33,35),(695,x,0,39,42),(784,x,0,39,42)],.545)
        for a,b,w,r in [(690,712,36,41),(713,766,42,46),(767,816,42,46)]:
            # Octagonal shell around a hollow exhaust, no solid end plate.
            if b<800:
                loft('engine',4,[(a,x,0,w,r),(b,x,0,w,r)],.55)
            else:
                for j in range(32):
                    def rim(i,q,inner):
                        c=cos(tau*i/32);d=sin(tau*i/32)
                        k=1/max(abs(c),abs(d),(abs(c)+abs(d))/1.45)
                        return (x+c*(35 if inner else w*k),q,d*(35 if inner else r*k))
                    skin('engine',4,[[rim(i,q,hole) for i,hole in
                         [(j,False),(j+1,False),(j+1,True),(j,True)]] for q in (a,b)])
            for k in (-1,1):
                block('engine',5,x,(a+b)*.5,k*r,26,b-a-5,1.4)
                block('engine',4,x,(a+b)*.5,k*(r+1),24,b-a-7,1.2)
            block('engine',5,x+s*w,(a+b)*.5,0,1.1,b-a-4,31)
            block('engine',4,x+s*(w+.7),(a+b)*.5,0,1,b-a-6,29)
        loft('engine',4,[(683,x,0,31,33),(690,x,0,36,39)],.55)
        for k in (-1,1):
            block('engine',5,x+k*11,682.8,0,.7,1,62)
            block('engine',5,x,682.8,k*14,61,1,.75)
        block('engine',0,x,742,48,21,24,2.1)
        for i in range(6):block('engine',5,x,733+3.5*i,49,17,2,1.7)
        for q in (719,791):
            block('engine',0,x+s*42,q,-12,3,10,5)
            block('engine',3,x+s*44,q,-12,1,5,1.4)
        # Octagonal front flange and circumferential clamp bands. All
        # collar sections stay clear of the hot throat behind the armour.
        for q,w,r in [(690,36,41),(713,42,46),(766,42,46),(814,42,46)]:
            corner=[(-.45,-1),(.45,-1),(1,-.45),(1,.45),(.45,1),(-.45,1),(-1,.45),(-1,-.45)]
            for j,(a,b) in enumerate(corner):
                c,d=corner[(j+1)%8]
                skin('engine',5,[[(x+f*(w+h),y,g*(r+h)) for f,g,h in
                     [(a,b,-1),(c,d,-1),(c,d,.78),(a,b,.78)]]
                     for y in (q-1.11,q+.42)])
        for k in (-1,1):
            for q in (722,758,775,807):
                fastener('engine',x+k*10,q,47.87,1)
            for z in (-11,11):
                block('engine',5,x+k*23,682.62,z,1.62,1.07,1.62)
            block('engine',0,x+k*18,823,30,4,9,3)
        for q in (720,741,787):
            block('engine',5,x+s*42,q,-18,3,7,3)
        drive(x*u,Y(832),0,36*u)
        for j in range(16):
            a=tau*(j+.5)/16
            pipe('engine',5,((x+30*cos(a))*u,Y(829),30*sin(a)*u),
                 ((x+14*cos(a))*u,Y(794),14*sin(a)*u),.83*u)
    block('engine',0,0,754,0,123,39,19)
    for i in range(6):
        for k in (-1,1):block('engine',5,-45+18*i,754,10*k,16,31,2)
    # Dark aft recess follows the diagonal cuts between the two shoulders.
    loft('core',0,[(562,0,-1,26,32),(580,0,-1,42,29),(601,0,-1,58,18)],.11)
    for side in (-1,1):
        for i in range(3):
            block('core',5,side*(9+i*16),591,20,14,15,4)
            block('core',2,side*(9+i*16),593,22,3,6,1)
    # Paired forward running lights in the armoured nose.
    for s in (-1,1):
        block('gun',0,s*9,45,-4,17,3,11)
        block('gun',3,s*9,43,-4,9,1.2,1.8)
    for a,b,w in [(57,81,12),(83,111,15),(215,261,14),(263,324,14),(326,384,14)]:
        hatch('core',5,a,b,-w,w,.45,1.1)
        hatch('core',4,a+.55,b-.55,-w+.65,w-.65,1.09,1.4)
        for x in (-w+2.7,w-2.7):
            fastener('core',x,a+3.6,at(a+3.6)[1]+1.1)
    stencil('core',0)
    for a,b in [(83,134),(228,291),(297,452),(464,548)]:
        loft('core',5,[(q,0,at(q)[3]+1,22 if q<190 else 31,4) for q in (a,b)])
        loft('core',0,[(q,0,at(q)[3]-3,18 if q<190 else 27,1) for q in (a+3,b-3)])
        loft('core',5,[(q,0,at(q)[3]-4,16 if q<190 else 24,1) for q in (a+6,b-6)])
    for x in (-1,1):
        for q in (487,525):
            block('core',0,13*x,q,-49,22,32,5.6)
            block('core',5,13*x,q,-52,19,29,1)
            block('core',2,18*x,q-8,-52.7,2,4,.8)
    # Low observation blister, continuous recessed window band and central gun.
    for m,low,high,w1,w2 in [(5,0,.24,1,.997),(0,.24,.71,.997,.898),(4,.71,1,.898,.73)]:
        def bridge_section(q,r,h):
            return [(s*r*w,q,39+v*h) for s,w,v in [(-1,w1,low),(1,w1,low),(1,w2,high),(-1,w2,high)]]
        skin('bridge',m,[bridge_section(*row) for row in
             [(435,14,4),(462,29,14),(481,34,19),(518,33,19),(535,23,12),(540,12,4)]],True)
    # Inclined glacis closes the front of the window band without
    # intersecting the roof. A narrow recessed instrument spans the slope.
    loft('bridge',4,[(435,0,42,14,2),(462,0,47,26,7),(481,0,49,29,9.5)],.31)
    for s in (-1,1):
        skin('bridge',5,[[(s*x,q,h+v) for x,v in [(10,-2),(14,-2),(14,.39),(10,.39)]]
                         for q,h in [(441,46.6),(461,54),(479,58.4)]])
        block('bridge',0,s*21,501,57,6,24,2.1)
        for q in (493,499,505,511):block('bridge',5,s*21,q,58,5.4,2.4,.78)
        block('bridge',3,s*21,497,58.35,2.6,1.21,.66)
    for s in (-1,1):
        for q in (482,503,518):block('bridge',5,s*30,q,52,2,2,8)
        block('bridge',3,s*31,493,51,1.4,6,1)
    block('bridge',0,0,505,58,31,53,2)
    for side in (-1,1):
        block('bridge',5,side*15,505,59,1.6,53,2)
        block('bridge',2,side*9,506,59,2,5,1)
    # Observation blister with an inset glass roof and a short aerial.
    for q in (485,504,522):
        block('bridge',5,0,q,59.38,29,1.56,1.25)
    for x in (-10,10):
        block('bridge',5,x,508,59.38,.8,44,1.14)
    lathe('bridge',5,(0,Y(507),59*u),(0,0,1),[(0,2*u),(3*u,1.64*u),(4*u,.61*u),(12*u,.44*u)],8)
    block('bridge',5,0,507,64,16,1,.83)
    lathe('gun',0,(0,Y(418),44*u),(0,0,1),[(0,12*u),(2*u,12*u),(3*u,10*u)],12)
    loft('gun',0,[(405,0,49,7,3),(413,0,51,10,5),(427,0,50,9,4)],.38)
    loft('gun',5,[(395,0,40,9,3),(403,0,41,14,5),(436,0,41,14,6)])
    for side in (-1,1):
        x=side*4.56
        lathe('gun',0,(x*u,Y(410),48.4*u),(0,1,0),
              [(0,2.27*u),(9*u,2.17*u),(11*u,1.6*u),(27*u,1.6*u),
               (28*u,1.93*u),(33*u,1.93*u),(33*u,1.23*u),(30*u,1.21*u)],10,False)
        loft('gun',5,[(404,side*8,48,2,2),(412,side*9,50,3,4),(426,side*8,49,3,4)],.42)
        lathe('gun',5,(side*11*u,Y(416),50*u),(side,0,0),[(0,3*u),(1.4*u,3*u)],10)
        block('gun',0,side*6,418,55,3,9,1.6)
        block('gun',2,side*10,415,50,1.8,5,1.3)

def salve_b():
    """B-406. Plan columns 32..866, profile datum row 580, centreline row 268."""
    unit=9.2/834
    def y(q):return (449-q)*unit
    def pos(x,q,z):return x*unit,y(q),z*unit
    def block(tag,m,x,q,z,w,l,h):box(tag,m,*pos(x,q,z),w*unit,l*unit,h*unit)
    def shell(tag,m,loops,bev=False):
        surface(tag,m,[[pos(*p) for p in loop] for loop in loops],bevel=bev)
    def loft(tag,m,rows):
        frames(tag,m,[(y(q),x*unit,z*unit,w*unit,h*unit) for q,x,z,w,h in rows],.31)
    # Half beam, deck, sheer, keel. The flat keel and high spine taper independently.
    frameset=[(32,.81,.8,0,-.75),(132,15,11,1,-7),(249,34,23,3,-14),
              (402,60,36,6,-22),(524,81,48,8,-31),(614,97,56,9,-36),
              (708,112,62,10,-39),(769,121,65,11,-41),(798,122,65,11,-41)]
    def at(q):
        for a,b in zip(frameset,frameset[1:]):
            if q<=b[0]:break
        f=(q-a[0])/(b[0]-a[0])
        return [v+f*(w-v) for v,w in zip(a[1:],b[1:])]
    def stations(a,b):return [a]+[q for q,*_ in frameset if a<q<b]+[b]
    loft('core',0,[(q,0,(h+k)/2,.29*w,.475*(h-k)) for q,w,h,z,k in frameset])
    for s,t in [(-1,'port'),(1,'starboard')]:
        def point(q,f,v,d=0):
            w,h,z,k=at(q)
            return s*(w*f+d),q,z+v*(h-z if v>=0 else z-k)
        def panel(m,a,b,profile,bev=False):
            shell(t,m,[[point(q,*p) for p in profile] for q in stations(a,b)],bev)
        # A channel along the outer chine accommodates the eight cassette mouths.
        upper=[(0,0),(1,0),(1,.44),(.897,.78),(.356,.935),(.297,1),(0,1)]
        recessed=[(0,0),(.614,0),(.614,.881),(.356,.935),(.297,1),(0,1)]
        for a,b in zip(frameset,frameset[1:]):
            q,r=a[0],b[0]
            panel(0,q,r,[(0,-1),(.656,-1),(.913,-.63),(1,-.133),(1,0),(0,0)])
            panel(4,q,r,recessed if 614<=q<769 else upper)
        for a,b in [(614,708),(708,769)]:
            panel(0,a,b,[(.59,.01),(.936,.01),(.917,.71),(.59,.84)])
            panel(4,a,b,[(.61,.72),(.657,.72),(.657,.865),(.61,.88)])
            panel(4,a,b,[(.913,.009),(1,.009),(1,.136),(.914,.136)])
            panel(4,a,b,[(.867,.695),(.976,.425),(1,.425),(.897,.78),(.867,.795)])
        for j in range(8):
            q=616+j*19
            panel(5,q,q+16,[(.669,.103),(.953,.103),(.951,.483),(.836,.759),(.669,.798)])
            panel(0,q+1,q+15,[(.702,.658),(.825,.658),(.825,.783),(.702,.816)])
            panel(2,q+3,q+4,[(.698,.727),(.844,.727),(.844,.79),(.698,.827)])
            panel(3,q+7,q+10,[(.933,.23),(.963,.23),(.963,.28),(.933,.28)])
            if not j%3:panel(3,q+7,q+10,[(.74,.788),(.78,.788),(.78,.824),(.74,.831)])
        # Ceramic plates step down from a broad spine. Keep the registration clear.
        for a,b in [(137,196),(198,246),(344,398),(403,461),(463,511),(551,592),
                    (594,629),(631,681),(684,739),(741,783)]:
            panel(5,a,b,[(.047,.966),(.289,.966),(.289,1.009),(.047,1.009)])
            panel(4,a+.6,b-.6,[(.055,1),(.28,1),(.28,1.024),(.055,1.024)])
            for q in (a+4,b-5):
                block(t,5,*point(q,.243,1.026),1.21,1.42,.61)
        for a,b in [(143,200),(204,246),(251,303),(306,366),(369,421),(427,459),
                    (542,588),(591,611),(771,790)]:
            panel(4,a,b,[(.38,.81),(.887,.694),(.887,.805),(.38,.953)],True)
            panel(0,a+2,b-2,[(.998,.02),(1,.02,.38),(1,.09,.38),(.998,.09)])
            for q in (a+4,b-5):
                block(t,5,*point(q,.805,.832),1.3,1.4,.69)
        # The stripe wraps over each facet and ends below the ivory/graphite seam.
        path=[(.356,.935,553),(.897,.78,503),(1,.44,483),(1,0,458),(.976,-.261,444)]
        for a,b in zip(path,path[1:]):
            def band(delta):
                return [point(q+delta,f,v+d/50,d*.72) for f,v,q,d in
                        [(*a,-1),(*b,-1),(*b,1),(*a,1)]]
            shell(t,1,[band(0),band(35)])
        for q in (139,227,349,447,557,670,748):
            panel(0,q-6,q+7,[(.813,.772),(.876,.754),(.876,.837),(.813,.856)])
            block(t,3,*point(q,.848,.855),1.28,5.3,.83)
            block(t,3,*point(q,.993,-.116,.66),1.7,5.6,1.25)
        for q in (186,201):
            rcs(t,pos(*point(q,.997,.29,2.3)),(s,.77,.046),2.51*unit)
        # Keel heat exchangers and keyed lower strakes.
        for a,b in [(145,209),(214,279),(312,408),(415,467),(474,559),(569,647),(657,744),(749,785)]:
            panel(5,a,b,[(.047,-.945),(.638,-.945),(.638,-1.029),(.047,-1.029)])
            panel(0,a+2,b-2,[(.076,-1.015),(.606,-1.015),(.606,-1.042),(.076,-1.042)])
            if a in (145,214,312,569,657,749):
                for q in range(a+4,b-3,5):
                    panel(5,q,q+1.83,[(.103,-1.026),(.584,-1.026),(.584,-1.068),(.103,-1.068)])
            else:
                panel(5,a+4,b-4,[(.121,-1.014),(.548,-1.014),(.548,-1.061),(.121,-1.061)])
            panel(5,a,b,[(.679,-.918),(.897,-.599),(.902,-.679),(.679,-1)])
            block(t,3,*point(a+8,.787,-.859),1.7,5,1)
        # Paired gun beds referenced to the same station, with hydraulic recoil sleeves.
        x=s*43
        loft('gun',0,[(489,x,43,9,3),(521,x,46,15,5),(565,x,48,16,6)])
        lathe('gun',0,pos(x,541,50),(0,0,1),[(0,14*unit),(5*unit,13*unit)],12)
        loft('gun',5,[(527,x,59,9,5),(539,x,60,13,8),(554,x,60,10,6)])
        block('gun',4,x,543,67,17,19,2.4)
        for k in (-1,1):
            lathe('gun',0,pos(x+5.32*k,523,59.8),(0,1,0),
                  [(a*unit,b*unit) for a,b in [(0,2.8),(12,2.8),(14,1.6),(34,1.6),(35,2),(39,2),(39,1.21),(37,1.21)]],10,False)
        block('gun',5,x,543,69,12,18,2.3)
        block('gun',3,x+s*13,540,60,1,5,1.5)
        # Stencil follows both the crown and the slanted upper sidewall.
        for dorsal in (False,True):
            if dorsal and s==1:continue
            verts=parts.setdefault((t,0,False),([],[]))[0]
            start=len(verts)
            label(t,0,0,y(293),0,(24 if dorsal else 18)*unit,'B-406',s)
            for i in range(start,len(verts)):
                _,v,z=verts[i];q=449-v/unit
                w,h,b,_=at(q)
                if dorsal:verts[i]=(z,v,(h+.53)*unit)
                else:
                    f=.602+z/unit/(h-b)
                    verts[i]=pos(s*(w*(1-.103*(f-.44)/.34)+.69),q,b+f*(h-b))
    # Recessed bridge under the long central armoured cap.
    for mat,base,top,width in [(0,54,66,31),(5,64,69,30),(4,68,72,28)]:
        loft('bridge',mat,[(q,0,(base+top)*.5+dz,width*f,(top-base)*.5)
             for q,f,dz in [(644,.57,-6),(679,.98,0),(750,1,0),(780,.91,-1)]])
    block('bridge',0,0,727,72,28,50,2)
    for i in range(7):block('bridge',5,0,706+7*i,73,24,3,1.5)
    for s in (-1,1):
        for i in range(6):block('bridge',3,s*30.6,685+9*i,63,1.2,4,1.25)
    # Continuous octagonal collar, open at the rear around all four nozzles.
    loft('engine',0,[(779,0,17,117,49),(817,0,17,115,48)])
    def ring(q,w,h,cut):
        return [(x,q,17+z) for x,z in [(-w+cut,h),(w-cut,h),(w,h-cut),(w,cut-h),
                (w-cut,-h),(cut-w,-h),(-w,cut-h),(-w,h-cut)]]
    for m,a,b,w,h,c in [(5,790,800,124,58,32),(4,800,843,127,61,34),
                         (5,843,847,126,60,34),(4,847,866,124,58,33)]:
        for j in range(8):
            def rim(q):
                taper=max(0,q-844)*.71
                outer=ring(q,w-taper,h-taper,c-taper*.55)
                inner=ring(q,95,26,10)
                k=(j+1)%8
                return [outer[j],outer[k],inner[k],inner[j]]
            shell('engine',0 if j==4 else m,[rim(a),rim(b)],True)
    for x in (-66,-22,22,66):
        drive(x*unit,y(861),17*unit,19.5*unit)
        for j in range(12):
            a=tau*j/12
            pipe('engine',5,pos(x+16*cos(a),859,17+16*sin(a)),pos(x+8*cos(a),840,17+8*sin(a)),.57*unit)
    for k in (-1,1):
        for x in (-66,0,66):
            block('engine',5,x,821,17+k*61,50,33,1.1)
            block('engine',4 if k==1 else 0,x,821,17+k*62,48,31,1.3)
        for z in (-1,17,35):
            block('engine',5,k*127,820,z,1.4,31,16)
            block('engine',4,k*128,820,z,1.5,29,14)

def salve_c():
    """C-218. Drawing coordinates, nose at column 32, centreline row 261."""
    unit=9.2/839
    def pos(x,q,z):return x*unit,(451.5-q)*unit,z*unit
    def block(t,m,x,q,z,w,l,h):box(t,m,*pos(x,q,z),w*unit,l*unit,h*unit)
    def loft(t,m,rows,cut=.32):
        frames(t,m,[((451.5-q)*unit,x*unit,z*unit,w*unit,h*unit) for q,x,z,w,h in rows],cut)
    # Column, inner and outer edge, deck, waist, keel relative to profile row 570.
    stations=[(32,61,62,0,-.5,-1),(155,55,76,11,0,-13),(304,52,94,23,2,-23),
              (437,50,109,31,3,-29),(573,49,127,39,4,-32),(650,49,136,40,4,-32),
              (703,50,131,39,4,-31),(727,68,112,28,3,-19)]
    def at(q):
        for a,b in zip(stations,stations[1:]):
            if q<=b[0]:break
        return [v+(w-v)*(q-a[0])/(b[0]-a[0]) for v,w in zip(a[1:],b[1:])]
    for s,t in [(-1,'port'),(1,'starboard')]:
        def pt(q,f,v,d=0):
            i,o,h,b,k=at(q)
            return pos(s*(i+(o-i)*f+d),q,b+v*(h-b if v>=0 else b-k))
        def skin(m,a,b,profile,bevel=False):
            rows=[a]+[q for q,*_ in stations if a<q<b]+[b]
            surface(t,m,[[pt(q,*p) for p in profile] for q in rows],bevel=bevel)
        skin(0,32,727,[(0,0),(.044,-.51),(.21,-1),(.77,-1),(.966,-.57),(1,0)])
        roof=[(0,0),(1,0),(1,.46),(.728,1),(.26,1),(0,.48)]
        for a,b in [(32,437),(573,727)]:skin(4,a,b,roof)
        # Cut both shoulders away. Four individual cassettes on each bevel.
        skin(4,437,573,[(0,0),(1,0),(1,.18),(.75,.18),(.75,1),(.26,1),(.26,.2),(0,.2)])
        for sign in (-1,1):
            def bevel(m,a,b,f,g,d):
                def edge(u,h):return (.5+sign*u,1-(u-.24)*2+h)
                skin(m,a,b,[edge(f,d-.14),edge(g,d-.14),edge(g,d),edge(f,d)])
            bevel(0,437,573,.232,.498,-.085)
            edge=.5+.5*sign
            skin(4,437,573,[(edge,.05),(edge,.41),(edge-sign*.028,.41),(edge-sign*.028,.05)])
            for j in range(4):
                q=440+33*j
                bevel(5,q,q+30,.262,.484,-.032)
                bevel(0,q+3,q+27,.29,.451,-.017)
                bevel(2,q+4,q+6,.308,.428,-.004)
                bevel(3,q+13,q+17,.341,.375,.002)
            for f in (.231,.482):bevel(4,437,573,f,f+.022,.05)
        for a,b in [(154,211),(213,272),(277,309),(406,435),(439,497),(500,572),(670,701)]:
            skin(5,a,b,[(.28,.959),(.72,.959),(.72,1.008),(.28,1.008)])
            skin(4,a+1,b-1,[(.29,1),(.71,1),(.71,1.023),(.29,1.023)])
            for f in (.32,.68):box(t,5,*pt(a+5,f,1.026),unit,2*unit,.6*unit)
        for a,b in [(134,210),(212,284),(286,366),(368,436),(439,517),(519,583),(585,646),(648,702)]:
            skin(5,a,b,[(.18,-.88),(.8,-.88),(.78,-1.017),(.21,-1.017)])
            if 439<=a<646:
                for q in range(a+3,b-2,4):
                    skin(2 if q%12==2 else 0,q,q+1.6,[(.24,-1),(.74,-1),(.74,-1.079),(.24,-1.079)])
            else:skin(0,a+2,b-2,[(.25,-1),(.74,-1),(.74,-1.052),(.25,-1.052)])
            skin(5,a,b,[(.805,-.87),(.942,-.56),(.965,-.62),(.81,-.965)])
            for f in (.012,.989):box(t,3,*pt(a+13,f,-.16),2*unit,7*unit,1.5*unit)
        # A single folded stripe across the crown, turning back towards the keel.
        route=[(0,0,609),(0,.48,580),(.26,1,590),(.728,1,635),(1,.46,654),(1,0,674)]
        for a,b in zip(route,route[1:]):
            def ribbon(delta):
                return [pt(q+delta,f,v+d*.024,(f-.5)*d*1.6)
                        for f,v,q,d in [(*a,-1),(*b,-1),(*b,1),(*a,1)]]
            surface(t,1,[ribbon(0),ribbon(23)])
        for q in (226,242):rcs(t,pt(q,1,.208,3),(s,.71,.02),2.95*unit)
        for dorsal in (False,True):
            verts=parts.setdefault((t,0,False),([],[]))[0]
            start=len(verts)
            label(t,0,0,pos(0,357,0)[1],0,(22 if dorsal else 13)*unit,'C-218',-1 if dorsal else s)
            for n in range(start,len(verts)):
                _,y,z=verts[n];q=451.5-y/unit
                i,o,h,b,k=at(q)
                if dorsal:verts[n]=(s*(i+o)*unit/2+z,y,(h+.58)*unit)
                else:
                    v=.24+z/unit/(h-b)
                    verts[n]=pt(q,1,v,.77)
        # Flexible power bus and nested octagonal thrust collars.
        x=90*s
        loft(t,0,[(711,x,11,18,18),(780,x,11,18,18)])
        for q in (731,737,765,770):
            loft(t,5,[(q,x,11,20,20),(q+2,x,11,20,20)])
        for dx in (-11,11):
            pipe(t,2,pos(x+dx,725,29),pos(x+dx,774,29),1.2*unit)
        loft('engine',5,[(772,x,11,23,23),(791,x,11,37,38),(835,x,11,37,38)],.53)
        loft('engine',4,[(775,x,11,27,28),(793,x,11,39,41),(842,x,11,39,41)],.53)
        # Open annular rear armour, preserving the bore even along the diagonal.
        for a,b,m,w in [(842,845,0,39),(845,859,4,38),(859,863,5,35)]:
            for j in range(8):
                def corner(q,k,r):
                    angle=tau*(k+.5)/8
                    return pos(x+r*cos(angle),q,11+r*sin(angle))
                surface('engine',m,[[corner(q,k,r) for k,r in
                    [(j,33),(j+1,33),(j+1,w*1.08),(j,w*1.08)]] for q in (a,b)])
        drive(*pos(x,871,11),26*unit)
        for f in (-1,1):
            for m,d in [(5,0),(4,2)]:
                block('engine',m,x+f*(39+d*.36),816,11,1.5,42-d,29-d)
                block('engine',m,x,816,11+f*(41+d*.36),28-d,42-d,1.5)
            block('engine',3,x+f*40,838,2,1,4,2)
            for q in (799,833):
                for u in (-1,1):
                    block('engine',5,x+f*40,q,11+u*10,1,2,2)
                    block('engine',5,x+u*9,q,11+f*42,2,2,1)
            block('engine',5,x+f*40,807,11,1.5,8,13)
            block('engine',2,x+f*41,807,11,1,4,10)
        for j in range(20):
            a=tau*j/20
            pipe('engine',2,pos(x+22*cos(a),868,11+22*sin(a)),pos(x+12*cos(a),848,11+12*sin(a)),.62*unit)
    # Load-bearing crossbeam, command module and shared twin mount.
    loft('core',0,[(635,0,12,62,11),(646,0,12,68,18),(704,0,12,68,18),(712,0,12,62,12)])
    loft('bridge',5,[(640,0,32,55,5),(651,0,35,57,10),(703,0,35,57,10),(709,0,32,55,6)])
    for s in (-1,1):
        for m,z in [(0,45),(4,46),(5,-6)]:
            block('bridge' if z>0 else 'core',m,s*35,675,z,27,46,2)
        for q in (644,705):block('bridge',4,s*29,q,43,58,6,6)
        for x in (16,25,34,43):block('core',3,s*x,636,14,5,2,2)
        for x in (19,48):
            block('core',3,s*x,711,14,8,2,2)
        for q in (653,696):
            block('bridge',5,s*35,q,47,23,2,1)
            block('core',5,s*30,q,-7,38,3,2)
        block('bridge',0,s*53,673,45,4,46,4)
        block('bridge',2,s*53,673,47,2,33,1)
    turret('gun',*pos(0,674,45),19*unit)

def cruiser():
    """Écarlate I A. Profile columns 20..875, rail at row 550, Z up."""
    u=11.32/855
    def p(x,q,z):return x*u,(447.5-q)*u,z*u
    def block(t,m,x,q,z,w,l,h):box(t,m,*p(x,q,z),w*u,l*u,h*u)
    def rod(t,m,a,b,r):pipe(t,m,p(*a),p(*b),r*u)
    def hull(t,m,rows,cut=.32,bev=True):
        frames(t,m,[((447.5-q)*u,x*u,z*u,w*u,h*u) for q,x,z,w,h in rows],cut,bev)
    def drum(t,m,q,z,profile):
        lathe(t,m,p(0,q,z),(0,-1,0),[(a*u,b*u) for a,b in profile],20,False)
    hull('core',0,[(186,0,0,32,47),(264,0,-3,52,69),(453,0,-3,50,69),
                   (608,0,0,53,61),(702,0,0,55,58),(748,0,0,35,46)])
    # The two lips follow the taper in plan and leave a continuous axial slit.
    for v in (-1,1):
        sections=[(20,16,30,32),(38,21,12,60),(109,34,10,68),(195,46,8,77),
                  (239,55,5,81),(307,61,7,72),(359,58,11,64)]
        hull('gun',1,[(q,0,v*(a+b)/2,w,(b-a)/2) for q,w,a,b in sections],.24)
        hull('gun',0,[(38,0,v*12,16,2),(187,0,v*7,43,3)])
        for s in (-1,1):
            rod('gun',2,(s*11,39,v*10),(s*11,184,v*6),1.25)
            for q in range(50,180,18):block('gun',3,s*12,q,v*9,2,4,1)
            for q,w,h in [(55,22,62),(97,29,67),(144,36,71),(189,43,76)]:
                hull('gun',1,[(q,s*w*.45,v*(h-2),w*.33,3),
                              (q+39,s*(w+6)*.45,v*(h+2),(w+6)*.33,3)],.25,False)
        hull('gun',0,[(42,0,v*61,4,1),(230,0,v*82,7,2)])
    hull('gun',0,[(41,0,0,9,10),(187,0,0,38,10)])
    for q in range(48,181,19):block('gun',3,0,q,0,21,3,1)
    for s,t in [(-1,'port'),(1,'starboard')]:
        # Profile plates have separate inboard/outboard faces. The chine narrows
        # towards the muzzle, exposing the back wall of each bell recess.
        def plate(m,x,depth,outline,tag=t,bev=True):
            surface(tag,m,[[p(s*((x(q) if callable(x) else x)-d),q,z)
                    for q,z in outline] for d in (depth,0)],bevel=bev)
        def width(q):return min(69,13+.32*q)
        def light(x,q,z,n=3):
            block(t,0,s*x,q,z,2,n*5+3,4)
            for j in range(n):block(t,3,s*(x+1.2),q+5*j-(n-1)*2.5,z,1,2.4,1.45)
        plate(1,66,27,[(183,26),(248,30),(306,16),(306,-17),(249,-35),(183,-25)])
        block(t,0,s*67,268,10,3,31,8)
        light(69,268,10,4)
        for v in (-1,1):
            def slab(m,x,d,points,**kw):plate(m,x,d,[(q,v*z) for q,z in points],**kw)
            slab(1,width,14,[(20,31),(37,62),(51,61),(81,42),(112,34),(151,31),
                             (194,23),(194,7),(45,11),(32,13)])
            slab(1,width,15,[(39,62),(49,66),(181,77),(185,67),(92,62)])
            slab(0,lambda q:width(q)-10,14,[(60,61),(165,67),(164,28),(81,38)])
            for j in range(3):
                q=112+j*15
                for k in (-1,1):
                    rcs(t,p(s*(width(q)-1),q,v*(48+k*7)),(s,.49,v*.04),6.4*u)
            light(width(94)-6,94,v*49,1)
            slab(1,69,23,[(145,33),(166,66),(232,68),(251,61),(312,60),
                           (339,44),(325,23),(305,18),(174,22)])
            slab(1,64,19,[(164,68),(180,75),(242,80),(288,79),(288,64),(246,62),(231,68)])
            slab(1,67,18,[(289,61),(289,78),(353,72),(384,48),(337,42),(326,50)])
            slab(1,66,10,[(312,22),(328,24),(344,36),(384,35),(374,26),(345,18)])
            for q,z in [(177,64),(246,22),(300,55),(223,74)]:
                block(t,0,s*69,q,v*z,2,10,3)
                block(t,2,s*70,q,v*z,1,6,1.3)
            # Layered gallery edge and discontinuous shoulder plates.
            slab(5,69,24,[(320,14),(359,18),(475,18),(492,30),(556,26),(574,15),(675,15),
                           (674,23),(594,27),(561,41),(478,45),(465,35),(338,33)])
            slab(5,60,28,[(332,51),(354,75),(432,77),(461,53),(409,50)])
            slab(5,62,22,[(431,77),(500,74),(534,53),(520,43),(461,49)])
            slab(5,68,23,[(515,69),(619,70),(640,46),(565,38),(541,41)])
            slab(5,76,24,[(571,60),(628,58),(635,26),(589,28),(575,35)])
            slab(5,70,22,[(633,57),(696,63),(742,50),(762,30),(687,29),(648,37)])
            slab(5,73,25,[(639,31),(709,29),(732,8),(713,1),(667,2),(654,18),(640,19)])
            for q,z,x in [(400,45,55),(485,42,60),(548,34,65),(664,26,71),(692,23,71)]:
                light(x,q,v*z,4)
            for q in (377,437):
                # A matched pair above and below the radiator gallery.
                block(t,0,s*70,q,v*32,17,38,6)
                block(t,5,s*72,q,v*30,22,44,3)
                lathe(t,2,p(s*78,q,v*33),(0,0,v),[(0,10*u),(2*u,10*u)],12)
                hull(t,5,[(q-14,s*74,v*37,7,5),(q-8,s*78,v*41,11,9),
                          (q+11,s*80,v*41,10,8),(q+15,s*82,v*41,7,6)])
                for k in (-1,1):
                    lathe(t,0,p(s*(82+4*k),q+10,v*41),(s*.38,-1,0),
                          [(a*u,b*u) for a,b in [(0,2.7),(8,2.7),(10,1.9),(27,1.9),(28,2.4),(32,2.4),(32,1.2),(29,1.2)]],10,False)
                block(t,2,s*89,q,v*41,1,7,2)
                block(t,5,s*78,q,v*50,12,11,2)
                light(90,q+4,v*43,1)
            for q in (386,467,534,617,677):
                hull(t,5,[(q-24,s*34,v*65,13,5),(q-14,s*35,v*69,16,8),
                         (q+24,s*35,v*68,15,7)],.32,False)
                block(t,0,s*35,q,v*76,14,24,2)
                for j in range(5):block(t,5,s*35,q-9+j*4.5,v*77,13,2,2)
        for z,word,size in [(43,'ÉCARLATE',16),(-39,'448',17)]:
            label(t,4,*p(s*70,236,z),size*u,word,s)
        for q in (284,293):plate(4,70,1,[(q,32),(q+5,32),(q+16,46),(q+11,46)],bev=False)
        # Copper cooling fins behind the armour, protected by diagonal braces.
        block(t,0,s*54,486,0,8,355,34)
        for a,b in [(354,404),(409,463),(527,577),(581,629)]:
            for j in range(a,b,3):rod(t,2,(s*60,j,-12),(s*60,j+5,10),.85)
            for v in (-1,1):block(t,5,s*62,(a+b)/2,v*13,7,b-a,3)
        for q in (313,331,470,494,634):
            rod(t,5,(s*64,q,-14),(s*64,q+17,13),2.4)
            light(65,q+12,10,2)
        # Stepped rebates over the aft bulkhead tie the lattice into the keel.
        for v in (-1,1):
            slab(5,63,32,[(646,48),(686,75),(718,83),(730,72),(730,44),(701,35)])
            slab(0,65,11,[(675,50),(684,60),(724,60),(724,48)])
            light(66,708,v*54,5)
            slab(5,75,21,[(676,6),(687,30),(728,33),(749,18),(742,9)])
            slab(5,71,20,[(410,57),(436,65),(461,47),(532,47),(546,33),(476,36),(460,42),(431,43)])
            slab(5,66,24,[(466,63),(483,79),(529,79),(543,60)])
            for q in (340,484,562,645,698):
                block(t,0,s*68,q,v*21,5,13,6)
                light(71,q,v*21,2)
        # Open lattice transmits the load from the engine frames.
        for z in (-63,-21,21,63):
            for v in (-1,1):
                rod('engine',5,(s*58,700,z+v*16),(s*23,810,z+v*15),3.5)
                rod('engine',5,(s*48,737,z+v*16),(s*26,791,z-v*15),2.5)
            block('engine',5,s*48,727,z,12,8,34)
            block('engine',0,s*29,789,z,8,8,34)
            rod('engine',2,(s*35,713,z),(s*20,798,z),1.5)
    finish_bells()
    for z in (-63,-21,21,63):
        hull('engine',0,[(724,0,z*.8,16,14),(796,0,z,16,15),(832,0,z,19,18)])
        hull('engine',5,[(783,0,z,19,15),(797,0,z,28,21),(822,0,z,27,21),(831,0,z,21,18)],.41)
        drive(*p(0,875,z),18*u)
        for m,q,r in [(0,823,21),(5,829,20),(2,834,20),(5,840,19),(5,855,18.8)]:
            drum('engine',m,q,z,[(0,r-2),(1,r),(4,r),(4,r-2)])
        for j in range(16):
            a=j*tau/16
            rod('engine',2,(15*cos(a),873,z+15*sin(a)),(8*cos(a),858,z+8*sin(a)),.46)
        for s in (-1,1):
            block('engine',5,s*28,809,z,3,19,23)
            for j in (-1,0,1):block('engine',0,s*30,808+j*5,z,1,2,15)
            for j in range(4):block('engine',3,s*20,836,z-8+j*5,2,2,2)
    # Raised axial housings, light ports, tiered island and aerials.
    for v in (-1,1):
        for a,b in [(242,322),(324,414),(416,503),(508,585),(587,688)]:
            hull('core',5,[(a,0,v*68,19,6),(a+12,0,v*72,23,8),(b,0,v*72,21,7)])
            block('core',0,0,(a+b)/2,v*80,14,b-a-12,2)
        for q in (357,421):
            block('core',5,0,q,v*81,29,29,4)
            hull('core',0,[(q-12,0,v*84,9,4),(q+12,0,v*84,12,5)])
            for s in (-1,1):rod('core',5,(s*5,q-10,v*85),(s*5,q-39,v*85),2.2)
    for a,b,z,w,h in [(517,715,73,43,11),(551,673,87,33,10),(656,738,89,29,16),
                      (678,733,108,23,7),(689,732,118,17,5)]:
        hull('bridge',5,[(a,0,z-4,w*.76,h*.56),(a+10,0,z,w,h),(b,0,z-2,w*.94,h*.84)])
        for s in (-1,1):
            block('bridge',0,s*w,(a+b)/2,z,2,(b-a)*.7,5)
            for q in range(a+11,b-6,7):block('bridge',3,s*(w+1),q,z,1.4,3,1.5)
    for s in (-1,1):
        for q in (565,608,647):
            hull('bridge',5,[(q-17,s*32,84,9,8),(q-9,s*33,90,10,9),(q+17,s*33,86,10,9)])
            block('bridge',0,s*43,q,87,2,23,4)
            for j in (-1,0,1):block('bridge',3,s*44,q+j*6,87,1,3,1)
        hull('bridge',5,[(664,s*31,77,9,11),(678,s*30,86,10,21),(708,s*31,82,9,20)])
        block('bridge',0,s*40,691,81,3,5,27)
        block('bridge',2,s*42,691,80,1,2,20)
    for q,h in [(702,139),(715,156),(726,146)]:
        rod('bridge',5,(0,q,120),(0,q,h),1.1)
        rod('bridge',2,(-8,q,h-6),(8,q,h-6),.6)
        block('bridge',3,0,q,h,1.7,1.7,2)

def cheek(t,s,m,x,points,depth=.07):
    """Side armour cut to the profile drawing. Points are longitudinal Y, Z."""
    surface(t,m,[[(s*d,y,z) for y,z in points] for d in (x-depth,x)],bevel=True)

def lamps(t,s,x,y,z,n):
    for i in range(n):
        box(t,3,x*s,y+i*.11,z,.027,.049,.024)

def dock_cruiser():
    """Écarlate I B. Profile columns 23..841, elevation relative to row 575."""
    u=12.2/818
    def p(x,q,z):return x*u,(432-q)*u,z*u
    def b(t,m,x,q,z,w,l,h):box(t,m,*p(x,q,z),w*u,l*u,h*u)
    def r(t,m,a,c,d):pipe(t,m,p(*a),p(*c),d*u)
    def shaft(t,m,x,q,z,axis,profile,n=12):
        lathe(t,m,p(x,q,z),axis,[(h*u,w*u) for h,w in profile],n)
    def loft(t,m,rows,cut=.32,bevel=True):
        frames(t,m,[((432-q)*u,x*u,z*u,w*u,h*u) for q,x,z,w,h in rows],cut,bevel)
    def panel(t,m,x,d,shape,bev=True):
        side=1 if x>0 else -1
        surface(t,m,[[p(w,q,z) for q,z in shape] for w in (x-side*d,x)],bevel=bev)
    def lamps_at(t,x,q,z,count,step=5):
        s=1 if x>0 else -1
        b(t,0,x,q,z,2,count*step+1,4)
        for i in range(count):b(t,3,x+s*1.1,q+(i-(count-1)/2)*step,z,1,2.1,1.3)
    # A narrow spine leaves the entire port well clear of the main pressure hull.
    loft('core',0,[(61,0,-12,28,11),(97,0,-10,38,33),(244,0,-7,51,43),
                   (322,0,-7,52,44),(442,14,1,46,53),(680,14,4,46,62),
                   (748,0,9,65,56),(793,0,12,38,42)])
    loft('gun',5,[(23,0,9,19,1),(46,0,11,26,18),(112,0,10,39,23),
                  (245,0,13,48,27),(338,0,14,49,21)],.25)
    loft('core',5,[(244,0,-40,32,8),(286,0,-58,42,29),(349,0,-59,37,29),
                   (398,0,-42,33,19),(623,0,-44,36,19),(655,0,-41,32,27),(691,0,-36,28,19)])
    for s,t in ((-1,'port'),(1,'starboard')):
        def plate(m,x,d,shape):panel(t,m,s*x,d,shape)
        plate(5,42,16,[(70,-8),(121,30),(274,38),(344,31),(333,-39),(89,-39)])
        plate(1,57,21,[(97,-5),(116,31),(231,40),(315,33),(285,17),(265,-6)])
        plate(1,55,19,[(105,-34),(121,-9),(233,-9),(209,-34)])
        plate(5,56,22,[(221,-32),(239,-8),(268,-8),(308,29),(355,27),(304,-34)])
        plate(5,47,19,[(259,-43),(284,-81),(322,-88),(357,-80),(389,-45)])
        for q in (289,310,331):
            plate(0,49,4,[(q,-78),(q+7,-78),(q+30,-45),(q+23,-45)])
        for q in (123,154,281):
            b(t,0,s*58,q,10,1,1,29)
            b(t,5,s*58,q,22,2,8,3)
        label(t,4,*p(s*58,231,12),14*u,'ÉCARLATE B',s)
        for q in (155,167):
            panel(t,4,s*58,1,[(q,0),(q+6,0),(q+23,25),(q+17,25)],False)
        for j in range(3):rcs(t,p(s*43,80+9*j,-12-6*j),(s,.65,-.13),3.7*u)
        for q in (70,114,160):
            loft('gun',1,[(q,s*18,27+(q-70)*.1,9,3),(q+41,s*19,31+(q-70)*.1,11,3)],.25,False)
        # Recessed service gallery forward of the main dock.
        b(t,0,s*53,388,-10,10,125,48)
        for q in range(342,444,14):
            b(t,5,s*60,q,-9,4,3,33)
            lamps_at(t,s*63,q,4,1)
        for z in (-22,-13):r(t,2,(s*63,331,z),(s*63,445,z),1)
        plate(5,71,22,[(306,-40),(321,-29),(450,-29),(452,-48),(333,-48)])
        plate(5,70,26,[(312,12),(324,33),(453,32),(471,7),(398,10)])
        plate(1,59,25,[(306,39),(339,58),(447,56),(466,38)])
        plate(5,77,32,[(427,61),(464,88),(592,93),(650,86),(673,54),(534,61)])
        plate(5,85,33,[(616,92),(691,94),(743,78),(750,51),(648,51)])
        plate(5,82,32,[(666,35),(681,66),(726,66),(745,-25),(717,-35),(665,-32)])
        plate(5,81,35,[(678,-31),(739,-30),(756,-5),(779,-11),(781,-41),(707,-45)])
        for q in (469,515,562,609,656,703):
            plate(5,80,10,[(q,60),(q+14,83),(q+45,83),(q+39,61)])
            lamps_at(t,s*80,q+22,58,3)
        for q in (683,712,743,767):
            b(t,5,s*80,q,11,16,20,61)
            b(t,0,s*89,q,16,3,14,34)
            for k in range(4):b(t,5,s*91,q,3+k*8,3,12,3)
            lamps_at(t,s*89,q,-13,2)
        b(t,0,s*61,554,41,26,229,37)
        for q in (466,522,595,636):lamps_at(t,s*76,q,40,4)
        if s>0:
            # Closed armour on the opposite side, with a bank of heat exchangers.
            for q in (448,501,554,607):
                plate(5,86,33,[(q,21),(q+51,21),(q+51,-31),(q+38,-50),(q,-44)])
                b(t,0,87,q+25,-9,3,40,39)
                for i in range(9):b(t,2,89,q+9+4*i,-8,2,1.4,32)
        for q,z in ((150,47),(320,63),(503,104),(558,107),(610,104)):
            turret('gun',*p(s*23,q,z-7),12*u)
        # Ventral access plates and transverse service rails.
        for q,z in ((182,-46),(241,-50),(315,-85),(438,-62),(487,-62),(538,-62),(588,-62),(645,-67)):
            b(t,5,s*16,q,z,24,39,7)
            b(t,0,s*16,q,z-4,17,31,2)
            for i in range(6):b(t,5,s*16,q-12+5*i,z-5,15,2,2)
            b(t,3,s*27,q,z-4,2,5,1.3)
        for q,z in ((192,44),(272,49),(365,61),(428,71),(535,100),(595,100)):
            b(t,5,s*14,q,z,16,39,6)
            b(t,0,s*14,q,z+3,11,34,2)
            for i in range(5):b(t,5,s*14,q-12+6*i,z+4,10,3,2)
    for a,c,z,w in ((150,265,36,33),(255,393,47,40),(310,458,53,45),(378,491,64,43),
                    (429,639,80,56),(468,681,92,50),(645,779,80,51)):
        loft('core',5,[(a,0,z-8,w*.67,6),(a+22,0,z,w,10),(c,0,z-2,w,9)])
        for s in (-1,1):lamps_at('core',s*w,a+42,z,5)
    # Cantilevered twin supports and window bands under the command visor.
    for q in (661,730):
        loft('bridge',5,[(q-23,0,103,34,19),(q-11,0,116,43,33),(q+26,0,117,43,31)])
    for a,c,z,w,h,m in [(606,781,134,40,9,0),(598,783,150,51,8,5),
                        (601,769,161,46,6,0),(609,754,169,47,5,5)]:
        loft('bridge',m,[(a,0,z,w*.82,h*.77),(a+18,0,z,w,h),(c,0,z-14,w*.89,h)],.21)
    for s in (-1,1):
        panel('bridge',1,s*48,10,[(746,166),(772,161),(784,137),(751,139)])
        for q in (625,647,669,691,713):
            lamps_at('bridge',s*47,q,161-(q-619)*.093,4)
        for q in (619,656,695):
            panel('bridge',5,s*53,9,[(q,153),(q+34,151),(q+33,142),(q,144)])
        for q in (667,736):
            b('bridge',0,s*43,q,114,3,9,33)
            b('bridge',2,s*45,q,115,2,2,29)
    for q,h in ((640,186),(663,180),(738,206),(751,214),(761,190)):
        shaft('bridge',5,0,q,151,(0,0,1),[(0,5),(21,4),(24,1.4),(h-151,.72)])
        r('bridge',2,(-10,q,h-7),(10,q,h-7),.64)
        b('bridge',3,0,q,h,1.5,1.5,2)
    for z in (-29,12,53):
        loft('engine',5,[(746,0,z,37,19),(773,0,z,43,21),(801,0,z,28,20),(808,0,z,21,19)],.4)
        drive(*p(0,841,z),18*u)
        for q in (808,814,827):
            lathe('engine',2 if q==814 else 5,p(0,q,z),(0,-1,0),
                  [(a*u,w*u) for a,w in [(0,18),(1,20),(3,20),(4,18)]],20,False)
        for s in (-1,1):
            b('engine',0,s*40,773,z,8,23,29)
            for i in (-1,0,1):b('engine',5,s*45,773+7*i,z,3,4,25)
    finish_bells()

    # Each workshop assembly remains independently editable in the .blend.
    # Export batches them back into the port damage group by material.
    t='port:Atelier'
    b(t,0,-37,557,-16,11,224,69)
    for q in range(452,669,18):
        b(t,5,-45,q,-16,6,3,58)
        b(t,5,-46,q+8,-21,5,11,18)
        lamps_at(t,-49,q+8,-5,2)
        r(t,5,(-46,q,-38),(-46,q+16,3),1.25)
    for z in (-38,4,8):r(t,2,(-49,449,z),(-49,664,z),.9)
    for q in (451,657):
        b(t,5,-68,q,-15,53,9,72)
        for x in (-56,-71,-87):b(t,0,x,q,-14,5,12,63)
        for k in (-1,1):
            b(t,5,-94,q+5*k,-14,4,3,72)
            r(t,2,(-91,q+3*k,-42),(-91,q+3*k,14),.71)
        for z in (-37,-9,11):lamps_at(t,-97,q,z,1)
    for q in range(458,652,16):
        for z in (-50,16):
            b(t,5,-69,q,z,59,15.7,5)
            b(t,0,-85,q,z,20,1,5.5)
        b(t,0,-64,q,11,40,4,6)
        b(t,3,-74,q,8,12,2,1)
        b(t,3,-95,q,11,2,4,2)
        b(t,5,-95,q,13,4,6,1)
        b(t,5,-95,q,9,4,6,1)
        b(t,3,-70,q,-45,2,4,1)
    for q in (478,511,544,577,610,643):
        b(t,0,-51,q,-10,5,21,5)
        for k in range(5):b(t,2,-54,q+3*k-6,-10,1,1,3)
        for z in (-35,-26):
            b(t,0,-51,q,z,6,16,7)
            b(t,5,-55,q,z,2,14,5)
            b(t,2,-56,q,z,1,4,2)
    for x in (-62,-83):
        for q in (459,647):
            r(t,5,(x,q,-44),(x,q,10),1.6)
            for z in (-41,5):shaft(t,2,x,q,z,(0,0,1),[(0,2.4),(4,2.4)])
    # Ribbed launch deck and split overhead beam, clear at the hoist line.
    for x in (-56,-72,-88):
        for m,w,z in ((0,4,-47),(2,1.2,-46)):
            b(t,m,x,555,z,w,199,1)
    for q in (446,664):b(t,5,-66,q,-13,54,10,75)
    for z in (18,-50):
        b(t,5,-97,554,z,11,230,6)
        b(t,0,-103,554,z,2,221,3)
        for q in range(448,664,9):
            b(t,2,-104,q,z,1.2,3,2.1)
    t='port:Passerelles'
    for z in (-47,21):
        for a,c in ((441,533),(539,669)):
            if z<0 and a==539:a=625
            for k in (3,6):r(t,2,(-101,a,z+k),(-101,c,z+k),.44)
            for q in range(a,c+1,8):r(t,2,(-101,q,z),(-101,q,z+6),.55)
    for q in (478,632):
        b(t,0,-88,q,24,16,25,9)
        b(t,5,-88,q,29,18,26,2)
        lamps_at(t,-97,q,25,4)
    for q in (490,507,522,612,628):
        b(t,0,-71,q,33,18,14,14)
        b(t,5,-76,q,34,11,13,10)
        lamps_at(t,-82,q,34,2)
    for q in (460,465):
        r(t,2,(-98,q,-46),(-98,q,16),.52)
    for z in range(-45,16,3):r(t,5,(-98,460,z),(-98,465,z),.48)
    # Secondary travelling frame and return leg on the aft jamb.
    t='port:Portique'
    for z in (10,16):r(t,2,(-105,627,z),(-105,689,z),.85)
    for i in range(10):
        r(t,2,(-105,627+6*i,10+i%2*6),(-105,633+6*i,16-i%2*6),.55)
    for q in (682,690):r(t,2,(-105,q,16),(-105,q,-34),.99)
    for i in range(7):
        r(t,2,(-105,682+i%2*8,13-7*i),(-105,690-i%2*8,6-7*i),.6)
    for z in (-33,12):b(t,2,-97,686,z,18,10,3)
    # Projecting launch cradle places the lifting lug outside the upper gallery.
    t='port:Berceau'
    for q in (544,595):
        b(t,5,-85,q,-45,72,8,5)
        b(t,0,-105,q,-40,25,10,9)
        for x in (-97,-114):
            shaft(t,2,x,q,-39,(0,0,1),[(0,3),(3,3),(3,2),(6,2)])
    t='port:Navette'
    loft(t,0,[(524,-105,-27,8,5),(535,-105,-26,14,10),(603,-105,-26,14,10),(614,-105,-27,9,7)])
    loft(t,4,[(523,-105,-24,8,4),(528,-105,-24,12,8),(548,-105,-24,15,9),
              (598,-105,-24,15,9),(609,-105,-24,12,7)],.34)
    # Layered nose visor, roof hatches, thruster housings and docking pads.
    for q in (540,564,596):
        b(t,5,-105,q,-15,19,15,2)
        b(t,4,-105,q,-13.7,17,13,1)
        for j in range(4):b(t,0,-104,q-4+j*2.7,-13,10,1,1)
    for q in (554,580,599):
        b(t,5,-105,q,-24,31,2,15)
        b(t,4,-105,q,-15,25,2,2)
    panel(t,0,-120,4,[(530,-22),(535,-18),(548,-18),(548,-23),(534,-24)],False)
    for q in (534,539,544):b(t,2,-120.3,q,-21,1,.62,5)
    b(t,5,-120,568,-25,2,16,14)
    b(t,0,-121,568,-25,1,12,11)
    b(t,4,-122,568,-25,1,10,9)
    b(t,2,-123,565,-25,1,1,4)
    for q in (550,581):
        b(t,2,-121,q,-26,1,1,6)
    for q in (586,601):
        b(t,0,-120,q,-24,2,8,9)
        for z in (-27,-24,-21):b(t,5,-121,q,z,1,7,1)
    for q in (546,596):lamps_at(t,-119,q,-29,1)
    for x in (-111,-99):
        shaft(t,5,x,607,-25,(0,-1,0),[(0,5),(5,4),(7,5),(8,5),(8,3.8),(6,3.7)])
    # Twin-cheek derrick on a slewing ring. Reeving hangs clear of the balcony.
    t='port:Grue'
    b(t,5,-98,546,20,27,17,5)
    shaft(t,0,-105,546,22,(0,0,1),[(0,8),(2,8),(3,6),(5,6)])
    shaft(t,2,-105,546,26,(0,0,1),[(0,6),(1,7),(3,7),(4,5)])
    b(t,2,-105,539,44,11,9,8)
    # Winch cabinet and external inspection platform.
    b(t,5,-105,538,40,16,11,2)
    b(t,2,-105,534,45,13,3,9)
    for x in (-112,-98):
        r(t,2,(x,533,45),(x,543,45),.45)
        for q in (533,538,543):r(t,2,(x,q,40),(x,q,45),.45)
    for x in (-109,-101):
        for q in (543,549):r(t,2,(x,q,28),(x,q,46),1.1)
        for i in range(3):r(t,2,(x,543+i%2*6,28+6*i),(x,549-i%2*6,34+6*i),.65)
        for z in (42,49):r(t,2,(x,543,z),(x,583,55),.91)
        for i in range(7):
            def node(j):
                f=j/7
                return (x,546+37*f,55*f+(49 if j%2 else 43)*(1-f))
            r(t,2,node(i),node(i+1),.64)
        r(t,5,(x,545,32),(x,559,46),1.25)
        r(t,4,(x,555,42),(x,566,49),.69)
    for q in (546,557,569,580):
        r(t,2,(-109,q,49+(q-543)*.15),(-101,q,49+(q-543)*.15),.77)
    for q,z,d in ((539,44,3.8),(581,54,2.4)):
        shaft(t,0,-111,q,z,(1,0,0),[(0,d),(1,d),(1,d*.72),(11,d*.72),(11,d),(12,d)])
        shaft(t,2,-112,q,z,(1,0,0),[(0,d*.42),(14,d*.42)])
    t='port:Palan'
    for x in (-108.5,-105.5):
        r(t,0,(x,539,48),(x,581,56),.42)
        r(t,5,(x,581,54),(x,581,1),.48)
    for x in (-110,-104):b(t,2,x,581,1,1.3,6,7)
    shaft(t,5,-109,581,1,(1,0,0),[(0,2.5),(4,2.5)])
    b(t,2,-107,581,-2,7,5,1.5)
    shaft(t,0,-110,581,1,(1,0,0),[(0,1.7),(6,1.7)])
    for i in range(9):
        def hook(j):
            a=tau*j/12
            return (-107,581-4.1*sin(a),-6.7+4.1*cos(a))
        r(t,2,hook(i),hook(i+1),.69)
    for i in range(8):
        def eye(j):return (-107+3*cos(j*tau/8),581,-12+3*sin(j*tau/8))
        r('port:Navette',5,eye(i),eye(i+1),.68)
    b('port:Navette',5,-107,581,-15,11,5,3)

def lance():
    """Écarlate I C. Coordinates in the side elevation, columns 30..841.
    Profile datum at row 511. The edge runs from row 374 to row 678.
    """
    u=12.1/811
    def p(x,q,h):return x*u,(435.5-q)*u,h*u
    def block(t,m,x,q,h,w,l,d):box(t,m,*p(x,q,h),w*u,l*u,d*u)
    def rod(t,m,a,b,r):pipe(t,m,p(*a),p(*b),r*u)
    def loft(t,m,rows,cut=.32,bev=True):
        frames(t,m,[((435.5-q)*u,x*u,h*u,w*u,d*u) for q,x,h,w,d in rows],cut,bev)
    def strip(t,m,rings):surface(t,m,[[p(*pt) for pt in loop] for loop in rings])
    def lamps(t,x,q,z,n):
        block(t,0,x,q,z,2,n*5+2,4.6)
        for k in range(n):block(t,3,x+(1 if x>0 else -1)*1.2,q+5*k-2.5*(n-1),z,1,2.4,1.3)

    # Blade sections run from the high forward tip down to the heel.
    # The rail bed is set behind both lips so it stays visible head-on.
    def rake(f):return 30+100*f
    def high(f):return 137-304*f
    def beam(f):return 4+5*(1-abs(2*f-1))
    def shoulder(f):return 151+16*min(1,f*7)-6*max(0,f*5-4)
    def flank(f):return 17+4*(1-abs(2*f-1))
    def aft(f):return 116-261*f
    def blade(s,f,a,b=0):
        q=rake(f)+a*(shoulder(f)-rake(f))
        x=beam(f)+a*(flank(f)-beam(f))
        return s*(x+b),q,high(f)+a*(aft(f)-high(f))
    steps=[0,.07,.155,.235,.32,.40,.5,.59,.69,.78,.87,.94,1]
    for s,t in ((-1,'port'),(1,'starboard')):
        lip=t+':Tranchant'
        for a,b in zip(steps,steps[1:]):
            strip('gun:Rail',0,[[(0,rake(f)+9,high(f)),(s*beam(f),rake(f)+9,high(f)),
                       blade(s,f,1,-1),(0,shoulder(f),aft(f))] for f in (a,b)])
            strip(lip,5,[[(s*(beam(f)-2),rake(f),high(f)),(s*beam(f),rake(f),high(f)),
                          blade(s,f,.15,.4),blade(s,f,.15,-2.5)] for f in (a,b)])
            strip(lip,4,[[(s*(beam(f)-1.2),rake(f)-.5,high(f)),(s*beam(f),rake(f)-.5,high(f)),
                          (s*beam(f),rake(f)+2,high(f)),(s*(beam(f)-1.2),rake(f)+2,high(f))] for f in (a,b)])
            # Stagger the seams between adjacent courses of red enamel.
            for l,r in zip((.084,.41,.76),(.41,.76,1)):
                strip(lip,1,[[blade(s,f,l,-2.6),blade(s,f,r,-2.6),
                              blade(s,f,r,.5),blade(s,f,l,.5)] for f in (a,b)])
                strip(lip,1,[[blade(s,f,l+.007,.2),blade(s,f,r-.007,.2),
                              blade(s,f,r-.007,1.13),blade(s,f,l+.007,1.13)] for f in (a+.002,b-.002)])
            for f in (a+.013,b-.013):
                x,q,z=blade(s,f,.87,1.32)
                block(lip,5,x,q,z,1.1,3,1.5)
            f=(a+b)*.5
            block('gun:Rail',5,s*2,rake(f)+8,high(f),3,5,11)
            block('gun:Rail',3,s*2,rake(f)+5,high(f),1.2,1.2,4)
            rod('gun:Rail',2,(s*2,rake(a)+8,high(a)),(s*2,rake(b)+8,high(b)),.68)
        # Service locks and recessed hinges on the red plates.
        for f in (.136,.348,.474,.625,.808,.9):
            a=.25 if f<.5 else .46
            for m,offset,w in [(0,1.55,.148),(5,1.95,.099)]:
                strip(lip,m,[[blade(s,g,b,d) for b,d in
                      [(a,.64),(a+w,.64),(a+w,offset),(a,offset)]] for g in (f,f+.018)])
            x,q,z=blade(s,f+.009,a+.03,2.1)
            block(lip,2,x,q,z,.9,1.4,1.35)
        for l in (.43,.58):
            strip(lip,4,[[blade(s,f,l+.18-k*.18+d,h) for d,h in
                    [(0,.9),(.081,.9),(.081,1.92),(0,1.92)]] for k,f in enumerate((.19,.317))])
        def plate(m,x,depth,points,tag=t):
            cheek(tag,s,m,x*u,[((435.5-q)*u,z*u) for q,z in points],depth*u)
        plate(5,23,12,[(155,111),(203,102),(223,82),(218,63),(166,64)])
        plate(5,24,14,[(158,-143),(222,-83),(259,-51),(254,1),(163,6)])
        for a,b in [(-142,-59),(-57,-17),(-15,25),(27,80),(82,107)]:
            plate(5,25,11,[(156,a),(170,a+8),(176,b-6),(161,b)])
            block(t,0,s*25,a*.028+166,(a+b)*.5,2,4,16)
        for q,z in ((179,77),(185,-53),(213,-61)):
            plate(5,29,8,[(q,z),(q+25,z-4),(q+22,z-18),(q,z-16)])
            block(t,0,s*29,q+10,z-9,1.6,9,3)
        for q in (207,215):
            plate(4,31,3,[(q,-61),(q+5,-61),(q+11,-52),(q+6,-52)])
        # Recessed flank beneath a succession of overhanging stepped fairings.
        for v in (-1,1):
            def band(q,z,n,x=34):lamps(t,s*x,q,11+v*z,n)
            def armour(x,d,arr):plate(5,x,d,[(q,11+v*z) for q,z in arr])
            armour(29,15,[(171,54),(216,78),(342,55),(345,25),(276,28),(249,44),(178,41)])
            armour(35,18,[(242,54),(260,77),(307,70),(339,58),(336,40),(267,47)])
            armour(34,12,[(177,50),(178,72),(230,68),(246,49)])
            armour(36,12,[(461,18),(465,47),(529,48),(544,36),(574,38),(591,16)])
            armour(33,16,[(343,45),(354,63),(421,58),(481,42),(475,32)])
            for q in (287,309,482,504,526,548):
                block(t,0,s*36,q,11+v*34,1.25,1.4,19)
                block(t,5,s*37,q,11+v*39,2,6,3)
            for q,z,n in ((195,42,3),(232,44,2),(317,36,3),(387,35,3),(448,29,2),(538,12,4)):
                band(q,z,n)
            for q in (193,208):rcs(t,p(s*32,q,9+v*14),(s,.65,v*.1),4.8*u)
            # Stepped shoulders tying the blade to the backbone.
            armour(24,18,[(163,66),(166,89),(212,83),(258,75),(288,66),(223,69)])
        plate(0,30,9,[(179,40),(286,39),(334,31),(334,4),(256,0),(181,6)])
        plate(1,33,6,[(183,38),(272,36),(281,27),(274,12),(184,15)])
        label(t,4,*p(s*34,230,25),14*u,'ÉCARLATE C',s)
        for q in (300,319,351,365,466,511):
            block(t,5,s*29,q,9,7,10,26)
            block(t,0,s*33,q,11,2,6,19)
            rod(t,2,(s*34,q,3),(s*34,q,18),.84)
        for q in (221,257,291):
            lamps(t,s*31,q,0,2)
        for q in (365,439):
            loft(t,5,[(q-23,s*29,-6,9,5),(q-17,s*32,-4,12,6),(q+17,s*31,-4,12,6)])
            turret(t,*p(s*37,q,1),14*u)
            loft(t,5,[(q-10,s*37,16,8,2),(q,s*37,17,11,3),(q+9,s*37,15,7,3)],.4,False)
            block(t,2,s*49,q,10,1,7,2)
            for k in (-1,1):
                rod(t,5,(s*37+5.32*k,q-19,10.8),(s*37+5.32*k,q-36,10.8),1.62)
        for q in (241,269,297,325):
            rod(t,5,(s*22,q,80),(s*22,q+18,59),2)
            block(t,0,s*26,q,61,6,6,17)
            block(t,2,s*30,q,59,2,2,8)
        # Paired feed pipes run to the root of each radiator.
        for v in (-1,1):
            for h in (6,10):
                rod(t,2,(s*28,551,v*h),(s*27,601,v*(h+9)),1.1)
    loft('core',0,[(152,0,-12,13,121),(170,0,-7,19,115),(217,0,5,23,87),
                   (264,0,6,27,71),(343,0,10,29,59),(484,0,9,30,54),
                   (557,0,6,28,47),(600,0,3,21,34)],.23)
    for v in (-1,1):
        for a,b,z,w in ((195,260,76,17),(249,326,68,22),(328,399,61,24),(401,486,58,22),(490,558,47,19)):
            loft('core',5,[(a,0,10+v*z,w*.79,10),(a+11,0,13+v*z,w,12),(b,0,8+v*z,w,10)])
            for s in (-1,1):
                block('core',0,s*w*.42,(a+b)/2,10+v*(z+11),w*.63,b-a-19,4)
                for k in range(5):block('core',5,s*w*.42,a+15+k*7,10+v*(z+13),w*.58,4,2)
    for q,h in ((296,87),(385,81),(546,63)):turret('gun',*p(0,q,h),13*u)
    for q,w,z,d in ((406,24,69,11),(451,26,78,13),(461,17,94,8),(469,12,105,6)):
        loft('bridge',5,[(q-15,0,z-4,w*.66,d*.65),(q,0,z,w,d),(q+28,0,z-1,w*.89,d)])
        for s in (-1,1):lamps('bridge',s*w,q+10,z,3)
    for s in (-1,1):
        for q in (457,480):
            block('bridge',5,s*19,q,95,5,10,18)
            lamps('bridge',s*22,q,98,2)
    for q,h in ((476,132),(486,165),(494,125)):
        rod('bridge',5,(0,q,99),(0,q,h),1.05)
        for z in (h-6,h-15):rod('bridge',2,(-9,q,z),(9,q,z),.52)
        block('bridge',3,0,q,h,1.6,1.6,2)
    # Each boom is an independent heat exchanger with two faces.
    for v,title in ((1,'Dorsal'),(-1,'Ventral')):
        z=v*34
        root='engine:'+title
        loft(root,0,[(573,0,z*.67,23,17),(621,0,z,24,24),(651,0,z,20,20),
                     (781,0,z,15,16),(814,0,z,13,13)])
        for d in (-1,1):
            loft(root,5,[(581,0,z*.7+d*15,23,4),(623,0,z+d*25,26,5),
                         (650,0,z+d*23,26,4),(776,0,z+d*19,21,3),(800,0,z+d*15,15,3)],.36)
            for q in (642,680,718,756):
                loft(root,5,[(q,0,z+d*(25-(q-642)*.03),18,2),
                             (q+34,0,z+d*(24-(q-642)*.03),18,2)],.42,False)
        for s in (-1,1):
            nameplate=root+(' bâbord' if s<0 else ' tribord')
            for q,w in ((633,26),(778,21)):
                block(root,5,s*(w-3),q,z,9,8,39 if q==633 else 32)
                for h in (-11,0,11):block(root,0,s*(w+2),q,z+h,1.4,4,5)
            for d in (-1,1):
                rod(root,2,(s*23,637,z+d*19),(s*18,782,z+d*14),1.38)
                rod(root,5,(s*28,630,z+d*20),(s*23,792,z+d*16),1.16)
                rod(root,5,(s*23,588,z*.7+d*12),(s*26,618,z+d*18),1.25)
                rod(root,5,(s*22,582,z*.7+d*15),(s*25,627,z+d*21),3.12)
                rod(root,5,(s*23,582,z*.7+d*15),(s*23,625,z-d*14),1.69)
            for j in range(32):
                q=641+4.18*j
                w=24-(q-641)*.036
                h=18-(q-641)*.031
                # A continuous header joins both ends of each folded fin.
                for k in (-1,1):
                    block(nameplate,5,s*(w-1),q,z+k*h,4,3.8,2.5)
                # Folded radiating plate, sloping end cuts and rolled outer edge.
                strip(nameplate,2,[[(s*(w+dx),q+dy,z+k*(h+dh)) for dx,dy in
                       [(-6,-1.23),(-1,-1.23),(.25,-.73),(.25,.36),(-.32,.93),(-1.3,1.23),(-6,1.23)]]
                       for k,dh in [(-1,0),(1,0)]])
                if j%8==0:
                    block(root,5,s*(w+1),q-2,z,2,1.4,h*2+2)
                    block(root,3,s*(w+2),q-2,z+h-2,1,1,1.2)
            for q in (635,675,708,742,778):
                w=24-(q-641)*.036
                for d in (-1,1):
                    h=z+d*(20-(q-641)*.031)
                    block(root,5,s*(w+2),q,h,5,5,6)
                    block(root,0,s*(w+5),q,h,1.4,3,3)
                    block(root,2,s*(w+6),q,h,1,1.5,1.5)
            for d in (-1,1):
                path=[(s*23,777,z+d*14),(s*23,782,z+d*14),
                      (s*21,786,z+d*12),(s*18,789,z+d*8),(s*16,805,z+d*8)]
                for a,b in zip(path,path[1:]):rod(root,2,a,b,1.36)
                rod(root,5,(s*20,787,z+d*11),(s*18,789,z+d*8),2.2)
            for q in (596,620):
                block(root,5,s*24,q,z,5,4,32)
                block(root,0,s*27,q,z,1.6,3,14)
                block(root,3,s*28,q,z+6,1,1.8,2)
            for h in (-8,8):
                rod(root,2,(s*16,779,z+h),(s*14,804,z+h),1.4)
                block(root,3,s*16,793,z+h,2,5,2)
        drive(*p(0,841,z),14.7*u)
        for q,m,w in ((803,5,17),(811,2,16),(817,5,16),(832,5,15)):
            lathe('engine',m,p(0,q,z),(0,-1,0),[(a*u,b*u) for a,b in
                  [(0,w-2),(1,w),(4,w),(5,w-2)]],20,False)
    finish_bells()

def finish_bells(transform=lambda x,y,z:Vector((x,y,z))):
    for row in sockets[name]:
        p=Vector(row[1:4]);axis=Vector(row[4:7])
        q=transform(*p);d=(transform(*(p+axis*.01))-q).normalized()
        row[1:7]=[round(c,6) for c in (*q,*d)]
        bell(row[0],q,d,row[7])

def truss(t,a,b,c,d,r,n):
    # Two chords and alternating diagonal webs along a tapered frame.
    a,b,c,d=map(Vector,(a,b,c,d))
    pipe(t,5,a,b,r);pipe(t,5,c,d,r)
    for k in range(n):
        p,q=a.lerp(b,k/n),c.lerp(d,k/n)
        u,v=a.lerp(b,(k+1)/n),c.lerp(d,(k+1)/n)
        pipe(t,5,p if k%2 else q,v if k%2 else u,r*.72)
        if k%2==0:pipe(t,0,p,q,r*.7)

def service_port(t,p,d,r):
    # Recessed docking hatch with keyways, annular seals and a locking bar.
    for m,shape in [(0,[(0,1.08),(.09,1.13),(.16,1.04),(.16,.76)]),
                    (5,[(.13,1.04),(.24,.98),(.25,.83),(.11,.76)]),
                    (2,[(.129,.801),(.168,.793),(.167,.706)]),
                    (5,[(.12,.695),(.17,.61)])]:
        lathe(t,m,p,d,[(u*r,v*r) for u,v in shape],16,cap=m==5 and len(shape)==2)
    a=Vector(d).orthogonal().normalized()
    b=a.cross(Vector(d))
    for j in range(8):
        v=tau*j/8
        pos=Vector(p)+r*(Vector(d)*.22+.902*(a*cos(v)+b*sin(v)))
        lathe(t,3 if j==0 else 0,pos,d,[(0,.068*r),(.052*r,.068*r)],6)
    c=Vector(p)+Vector(d)*(.182*r)
    pipe(t,0,c-a*r*.48,c+a*r*.48,r*.069)

def flagship():
    """Écarlate II 01. Longitudinal stations 27..845, Z up at the louver line."""
    u=12.2/818
    def p(x,q,z):return x*u,(436-q)*u,z*u
    def block(t,m,x,q,z,w,l,h):box(t,m,*p(x,q,z),w*u,l*u,h*u)
    def rod(t,m,a,b,r):pipe(t,m,p(*a),p(*b),r*u)
    def loft(t,m,rows,cut=.32,bev=True):
        frames(t,m,[((436-q)*u,x*u,z*u,w*u,h*u) for q,x,z,w,h in rows],cut,bev)
    def shell(t,m,rings,bev=False):
        surface(t,m,[[p(*pt) for pt in loop] for loop in rings],bevel=bev)
    def shaft(t,m,x,q,z,axis,profile,n=12,cap=True):
        lathe(t,m,p(x,q,z),axis,[(d*u,r*u) for d,r in profile],n,cap)
    def lamps(t,x,q,z,n):
        block(t,0,x,q,z,2,n*4+2,4.2)
        for k in range(n):block(t,3,x+(1 if x>0 else -1)*1.1,q+4*k-2*(n-1),z,1,1.9,1.2)
    # Continuous taper from the two steel shoes to the armoured shoulders.
    def beam(q):return 10+(q-27)*.173
    def height(q):return 98-(q-27)*.137
    def leading(z):return 29+.02*z
    loft('core',0,[(111,0,0,17,68),(201,0,0,34,65),(297,0,0,41,52),
         (511,0,0,46,54),(705,0,4,50,59),(764,0,5,49,53),(797,0,6,42,45)])
    # The rail bed is recessed between the lips, never capped by a nose plate.
    shell('gun:Rail',0,[[(-6,leading(z)+6,z),(6,leading(z)+6,z),(12,57,z),(-12,57,z)]
                        for z in (-93,93)])
    for s,t in ((-1,'port'),(1,'starboard')):
        bow=t+':Étrave'
        def face(tag,m,outline,offset,depth,bev=False):
            shell(tag,m,[[(s*(beam(q)+d),q,z) for q,z in outline]
                         for d in (offset-depth,offset)],bev)
        def panel(m,x,d,shape,tag=t):
            cheek(tag,s,m,x*u,[((436-q)*u,z*u) for q,z in shape],d*u)
        for a,b in zip((-97,-70,-41,-13,15,43,71),(-70,-41,-13,15,43,71,97)):
            shell(bow,4,[[(s*x,leading(z)+d,z) for x,d in
                  ((3,0),(7,0),(10,4),(12,13),(10,16),(3,7))] for z in (a+.24,b-.24)],True)
            rod('gun:Rail',2,(s*2,leading(a)+5,a),(s*2,leading(b)+5,b),.68)
            if s==1:block('gun:Rail',5,0,leading(a+7)+6,a+7,4,3,7)
            if s==1:block('gun:Rail',3,0,leading(a+7)+4,a+7,1.2,1.6,2.4)
            for z in (a+4,b-4):block(bow,0,s*7,leading(z),z,1.25,1.1,1.35)
        # Separate solid courses above, below and between the two apertures.
        for a,b in ((36,56),(56,111),(111,135),(135,204),(204,231)):
            for v in (-1,1):
                rings=[]
                for q in (a,b):
                    w=beam(q);h=height(q)
                    low=43 if a==56 else 0
                    rings.append([(s*x,q,v*z) for x,z in
                       [(0,low),(w,low),(w,.63*h),(.64*w,.9*h),(.34*w,h),(0,h)]])
                shell(bow,1,rings)
                # Shoulders wrap over two bends with a stepped shadow gap.
                for j in range(2):
                    def cap(q):
                        w=beam(q);h=height(q)
                        f,g=((1,.63),(.64,.9),(.34,1))[j:j+2]
                        return [(s*(w*x+d),q,v*(h*z+d)) for (x,z),d in
                                 [(f,-1),(g,-1),(g,1.3),(f,1.3)]]
                    shell(bow,1,[cap(a+.55),cap(b-.55)])
        if s==1:loft(bow,1,[(55,0,0,15,10),(112,0,0,25,10)],.08,False)
        for v in (-1,1):
            # Service pockets and coaxial stepped actuators follow the wedge.
            bank=t+(':Vérin haut' if v>0 else ':Vérin bas')
            z=v*26.5
            face(bank,0,[(55,z-17),(112,z-17),(112,z+17),(55,z+17)],-12,4)
            for d in (-1,1):
                face(bank,5,[(56,z+14*d),(111,z+14*d),(111,z+17*d),(56,z+17*d)],.92,14)
            for q in (57,108):
                face(bank,5,[(q,z-15),(q+3,z-15),(q+3,z+15),(q,z+15)],1,14)
            for q in range(64,106,7):
                block(bank,5,s*(beam(q)-10),q,z,2,2,27)
            for k in (-1,1):
                rod(bank,2,(s*11,64,z+k*9),(s*18,106,z+k*9),.77)
                for q in (72,98):
                    block(bank,5,s*(beam(q)-6),q,z+k*9,3,1.4,3)
            for m,profile in [(0,[(0,6),(5,6),(6,5),(21,5),(23,4)]),
                              (4,[(19,3.1),(43,3.1)]),(5,[(36,5),(40,5),(42,6),(46,6)])]:
                shaft(bank,m,s*12,62,z,(s*.173,-1,0),profile,16)
            for d in (6,17,34,39):
                shaft(bank,2,s*12,62,z,(s*.173,-1,0),[(d,5.25),(d+1.3,5.25)],16)
            face(bank,5,[(56,z-16),(64,z-13),(64,z+13),(56,z+16)],2,10,True)
            for k in (-1,0,1):block(bank,3,s*(beam(60)+2.5),60,z+4*k,1.3,2.6,2.8)
            for q in (58,108):
                for h in (-12,12):
                    shaft(bank,2,s*beam(q),q,z+h,(s,0,0),[(0,1.5),(2.6,1.5)],8)
            for a,b in ((39,68),(69,107),(108,138),(139,190),(191,227)):
                face(bow,1,[(a,44*v),(b,44*v),(b,.638*height(b)*v),(a,.638*height(a)*v)],1.35,2.2)
            for q in (48,92,122,204):
                face(bow,0,[(q-4,46*v),(q+5,46*v),(q+5,50*v),(q-4,50*v)],1.65,1)
                block(bow,2,s*(beam(q)+2),q,48*v,1.2,5,1.4)
            for q in (116,128):rcs(t,p(s*(beam(q)+3),q,33*v),(s,.56,.05*v),4.1*u)
        for profile in [[(37,-53),(54,-42),(54,42),(37,57)],[(55,-9),(111,-9),(111,9),(55,9)],
                        [(112,-42),(129,-42),(137,-21),(137,43),(112,43)],
                        [(138,-20),(150,-27),(199,-27),(205,29),(196,43),(138,43)],
                        [(200,-28),(217,-29),(231,16),(231,43),(201,43),(207,29)],
                        [(116,-43),(147,-29),(216,-30),(211,-43)]]:
            face(bow,1,profile,1.45,3.6,True)
        # Stencil cut into straight runs instead of floating type on the taper.
        badge=t+':Indicatif 01'
        for shape in [[(142,-12),(142,27),(148,34),(152,34),(152,-19),(148,-19)],
                      [(154,34),(168,34),(174,28),(174,-13),(168,-19),(154,-19),
                       (154,-10),(163,-10),(164,-8),(164,23),(162,25),(154,25)],
                      [(182,26),(191,34),(198,34),(198,-10),(202,-10),(202,-19),
                       (180,-19),(180,-10),(188,-10),(188,21),(182,17)]]:
            face(badge,4,[(q if s<0 else 344-q,z) for q,z in shape],2.08,.72)
        for q in (146,164):
            shell(bow,4,[[(s*(beam(a)*f+d),a,-height(a)*h-d) for f,h,d in
                          [(1,.646,.5),(.69,.87,.5),(.69,.87,2),(1,.646,2)]]
                          for a in (q,q+17)])
        # Transition to the narrow recessed cooling gallery.
        panel(1,48,18,[(225,49),(323,39),(332,21),(265,17),(235,-22),(213,-22)])
        panel(1,47,19,[(219,-24),(286,-24),(269,-47),(203,-58)])
        panel(1,45,19,[(213,53),(226,67),(298,57),(331,43),(314,36)])
        # Louvers lean aft at the top. Individual extruded vanes cast shadows.
        bank=t+':Persiennes'
        block(bank,0,s*48,515,-2,7,532,37)
        for i in range(56):
            q=247+9.34*i
            strip=[(q,-16),(q+3,-16),(q+18,12),(q+15,12)]
            shell(bank,5,[[(s*x,y,z) for y,z in strip] for x in (51,60)])
            rod(bank,0,(s*60,q,-16),(s*60,q+15,12),.88)
            if i%7==0:
                rod(bank,2,(s*58,q+5,-15),(s*58,q+20,11),.7)
                block(bank,3,s*61,q+8,-14,1.4,2,1.3)
        for z in (-18,15):
            block(bank,5,s*55,516,z,15,525,4)
            rod(bank,2,(s*57,258,z),(s*57,770,z),.7)
        for q in (257,318,387,461,522,593,653,715,762):
            lamps(t,s*60,q,22,4)
            lamps(t,s*60,q,-24,3)
        for v in (-1,1):
            for a,b in ((237,318),(319,392),(393,451),(452,514),(515,584),(585,609),
                        (610,666),(667,716),(717,772)):
                m=1 if a<300 else 4 if a==585 else 5
                outer=54 if a<390 else 62
                h=57+max(0,(a-350)*.028)
                x=outer-8
                loft(t,m,[(a,s*x,v*37,9,10),(a+7,s*x,v*37,12,15),(b,s*x,v*36,12,14)],.27)
                panel(m,outer+4,18,[(a,27*v),(a+11,48*v),(b,47*v),(b-6,29*v)])
                if s==1:loft(t,m,[(a,0,v*(h-9),outer-12,10),(b,0,v*(h-8),outer-11,10)],.42,False)
                for q in (a+12,b-11):
                    block(t,0,s*(outer+4),q,35*v,2,7,3)
                    block(t,2,s*(outer+5),q,35*v,1.3,4,1.7)
                for q in range(a+7,b-4,14):
                    block(t,5,s*(outer-14),q,v*h,9,10,3)
            for q in (325,407,488,550,632,705):
                block(t,0,s*24,q,v*59,17,46,6)
                for i in range(7):block(t,5,s*24,q-17+i*5,v*62,16,2,3)
        for q in (336,443,543,635,726):
            block(t,5,s*61,q,-41,10,39,14)
            lamps(t,s*67,q,-41,4)
        # Staggered armour keys interrupt the gallery at the main bulkheads.
        for q,v,length in ((360,-1,37),(451,1,26),(550,-1,57),(604,1,42),(704,-1,33)):
            panel(5,69,17,[(q-8,16*v),(q+1,7*v),(q+length,7*v),
                           (q+length+10,30*v),(q+length-6,43*v),(q,38*v)])
            panel(0,70,6,[(q+3,13*v),(q+length-3,13*v),(q+length,19*v),(q+6,19*v)])
            lamps(t,s*71,q+length*.5,v*16,3)
            for k in range(3):
                block(t,2,s*70,q+8+k*5,31*v,2,2,6)
        for q in (698,741):
            panel(5,70,21,[(q-16,25),(q-12,54),(q+11,55),(q+18,27)])
            panel(0,71,4,[(q-11,30),(q-11,46),(q+9,46),(q+9,30)])
            lamps(t,s*72,q,38,3)
    finish_bells()
    # Flattened dorsal gun beds and the command island.
    for q,z in ((289,61),(366,60),(453,64),(544,66)):
        loft('gun',5,[(q-32,0,z-5,10,4),(q-19,0,z,18,6),(q+21,0,z,18,6)])
        turret('gun',*p(0,q,z+5),13*u)
    for a,b,z,w,h in ((639,780,66,45,11),(667,737,81,35,12),(675,725,96,26,8),(688,719,106,17,5)):
        loft('bridge',5,[(a,0,z-5,.74*w,.52*h),(a+12,0,z,w,h),(b,0,z-2,.94*w,h)])
        for s in (-1,1):lamps('bridge',s*w,a+(b-a)*.48,z,int((b-a)/7))
    for s in (-1,1):
        for a,b,z,w in ((566,655,68,31),(620,686,78,41),(669,740,94,34)):
            loft('bridge',5,[(a,s*w,z-6,6,5),(a+18,s*w,z,10,9),(b,s*w,z-1,9,8)])
            block('bridge',0,s*(w+9),a+35,z,3,33,5)
            lamps('bridge',s*(w+11),a+35,z,6)
            for q in (a+19,b-7):
                rod('bridge',2,(s*(w+10),q,z+6),(s*(w+10),q-5,z-7),1)
    for q,h in ((692,127),(705,154),(714,136)):
        shaft('bridge',5,0,q,106,(0,0,1),[(0,3),(10,3),(12,1.2),(h-106,.74)])
        for z in (h-6,h-13):rod('bridge',2,(-9,q,z),(9,q,z),.62)
        block('bridge',3,0,q,h,2,2,2)
    # Two stacks of three drives. Each annular collar leaves the bell open.
    for x in (-30,30):
        for z in (-39,5,49):
            tag='engine:'+('Bâbord' if x<0 else 'Tribord')+' '+str(z)
            loft(tag,0,[(747,x,z,28,21),(785,x,z,24,21),(808,x,z,21,20)])
            drive(*p(x,845,z),18*u)
            for m,q,w,l in ((5,779,22,11),(0,791,21,6),(5,797,21,10),(1,807,21,14),
                            (2,821,20,2),(5,823,20,10),(0,833,19,5)):
                shaft(tag,m,x,q,z,(0,-1,0),[(0,w-2),(1,w),(l-1,w),(l,w-1),(l,w-3)],20,False)
            for i in range(12):
                a=tau*i/12
                rod(tag,5,(x+22*cos(a),784,z+22*sin(a)),(x+21*cos(a),798,z+21*sin(a)),.85)
                block(tag,3,x+21*cos(a),802,z+21*sin(a),1.6,3,1.6)

def chisel():
    """02, profile columns 18..908, datum at row 579. Plan sets transverse stations."""
    u=12.2/890
    def p(x,q,z):return x*u,(445-q)*u,z*u
    def block(t,m,x,q,z,w,l,h):box(t,m,*p(x,q,z),w*u,l*u,h*u)
    def rod(t,m,a,b,r):pipe(t,m,p(*a),p(*b),r*u)
    def shaft(t,m,x,q,z,d,rows,n=12,cap=True):
        lathe(t,m,p(x,q,z),d,[(a*u,r*u) for a,r in rows],n,cap)
    def loft(t,m,rows,cut=.32,bev=True):
        frames(t,m,[((445-q)*u,x*u,z*u,w*u,h*u) for q,x,z,w,h in rows],cut,bev)
    def skin(t,m,rings,bev=False):
        surface(t,m,[[p(*v) for v in loop] for loop in rings],bevel=bev)
    def width(q):return 27+.239*min(q,250)
    loft('core',0,[(66,0,6,36,23),(145,0,1,53,32),(259,0,-6,77,43),
                   (626,0,-4,79,44),(797,0,0,81,48),(849,0,3,69,46)])
    # Inclined central rail and twin projecting shoes. Each ring traces a half section.
    block('gun:Conduit',0,0,56,28,28,73,9)
    for i in range(10):
        block('gun:Rail',3,0,37+i*3.4,23-i*4.65,2.4,3.8,2.7)
    for s,t in ((-1,'port'),(1,'starboard')):
        bow=t+':Biseau'
        def face(tag,m,outline,d=0,depth=4,bev=False):
            skin(tag,m,[[(s*(width(q)+k),q,z) for q,z in outline] for k in (d-depth,d)],bev)
        def panel(m,x,outline,depth=12,tag=t):
            cheek(tag,s,m,x*u,[((445-q)*u,z*u) for q,z in outline],depth*u)
        def lights(tag,x,q,z,n):
            block(tag,0,s*x,q,z,2,n*4+3,4)
            for k in range(n):block(tag,3,s*(x+1),q+4*k-2*(n-1),z,1,2.3,1.3)
        skin(bow,5,[[(s*x,q,z) for x,q in ring] for ring,z in
                     [([(4,31),(10,30),(10,69),(4,69)],28), ([(4,68),(12,66),(12,94),(4,94)],-23)]],True)
        rod('gun:Rail',2,(s*3,36,25),(s*3,71,-20),.77)
        skin('gun:Rail',0,[[(s*x,q,z) for x,q in ring] for ring,z in
             [([(0,38),(6,38),(6,76),(0,76)],26), ([(0,72),(6,72),(6,93),(0,93)],-24)]])
        for a,b in ((0,.22),(.225,.52),(.525,.78),(.785,1)):
            def chin(f):
                q=36+221*f
                rear=73+184*f
                return [(s*x,y,z) for x,y,z in [(8,q,29),(width(q)-3,q,27),
                    (width(rear)-1,rear,-19*f),(width(rear)*.60,rear,-22-28*f),
                    (7,rear,-22-28*f),(7,q,18)]]
            skin(bow,5,[chin(a),chin(b)],True)
        for a,b in ((18,72),(73,151),(152,199),(200,251)):
            def lip(q):
                h=32+.036*q;w=width(q)
                return [(s*x,q,z) for x,z in [(0,h-6),(w-4,h-11),(w,h-5),(w-4,h),(0,h)]]
            skin(bow,1,[lip(a),lip(b)],True)
        # Cheek plates are skewed along the same plane as the serial.
        for shape in [[(23,28),(75,31),(111,-6),(95,-5)],[(76,31),(168,34),(206,-8),(113,-6)],
                      [(170,34),(227,0),(237,-9),(208,-8)]]:
            face(bow,1,shape,3,7,True)
        face(bow,5,[(18,29),(20,33),(167,37),(170,34)],3.3,6)
        for q in (57,78,172,184):
            for z in (21,25):block(bow,2,s*(width(q)+3.2),q,z,1.1,1.8,1.1)
        # Project the stencil onto the sloped flank instead of a vertical billboard.
        tag=t+':Indicatif 02'
        label(tag,4,0,(445-135)*u,13*u,34*u,'02',s)
        vs=parts[tag,4,False][0]
        for i,(_,y,z) in enumerate(vs):vs[i]=(s*(width(445-y/u)+3.55)*u,y,z)
        for q in (208,221):rcs(t,p(s*(width(q)+3),q,-17),(s,.65,-.08),4*u)
        for a,b in ((182,233),(234,297),(298,360),(361,428),(429,495),(496,554),
                    (555,617),(618,688),(689,731),(732,792),(793,827)):
            w=width(a)-8
            h=39 if a<555 else 48
            loft(t,5,[(a,s*w,25,9,10),(a+7,s*w,26,12,h-26),(b,s*(width(b)-8),25,12,h-25)])
            face(t,5,[(a,17),(b-6,17),(b,29),(a+7,32)],6,10,True)
            face(t,0,[(a+9,21),(a+23,21),(a+23,25),(a+9,25)],6.4,2)
            for q in range(a+11,b-5,13):
                block(t,5,s*(width(q)-10),q,h,12,10,3)
            if a>=234:
                loft(t,5,[(a,s*61,-28,24,16),(b-6,s*61,-28,24,18),(b,s*60,-27,20,13)])
                panel(5,89,[(a,-18),(a+14,-41),(b,-37),(b-9,-18)])
                lights(t,88,a+21,-32,4)
                block(t,5,s*31,(a+b)/2,-48,32,b-a-3,7)
                block(t,0,s*32,a+16,-52,17,14,2)
                for k in range(4):block(t,5,s*32,a+11+k*3,-53,15,1,2)
        panel(5,91,[(245,14),(387,14),(365,-19),(255,-19)])
        panel(4,94,[(330,30),(353,30),(319,-21),(296,-21)])
        panel(5,95,[(744,16),(793,17),(817,-22),(768,-23)])
        bank=t+':Échangeurs'
        for z in (-16,14):block(bank,5,s*84,563,z,16,405,5)
        for j,(a,b) in enumerate(((378,467),(470,568),(571,613),(616,699),(702,750))):
            block(bank,0,s*79,(a+b)/2,0,6,b-a,28)
            if j in (1,3):
                for z in (-8,-2,4,10):rod(bank,2,(s*84,a,z),(s*84,b,z),1.5)
                for q in range(a+3,b,6):block(bank,5,s*86,q,0,2,1.4,23)
            else:
                for q in range(a,b-25,40):
                    for d in (-1,1):rod(bank,5,(s*88,q+20,11),(s*88,q+20+d*16,-13),2)
            block(bank,5,s*86,a,0,11,5,28)
            for z in (-9,8):block(bank,2,s*92,a,z,2,2,2)
        for q in (252,374,516,690,762):
            lights(t,93,q,35,5)
        for q in (638,705,766):
            panel(5,99,[(q-23,24),(q-11,49),(q+19,48),(q+25,21)])
            lights(t,100,q,34,4)
        for q in (297,418,542):
            block(t,0,s*48,q,40,25,75,5)
            for i in range(10):block(t,5,s*48,q-32+7*i,43,23,3,4)
        skin(t,4,[[(s*x,q,z) for x,q in ((85,331),(85,354),(27,396),(27,373))]
                  for z in (38,45)],True)
        # Recessed locks and external attachment points on the sloping jaw.
        for q in (102,167):
            face(bow,0,[(q,24),(q+11,24),(q+11,28),(q,28)],3.8,1)
            face(bow,2,[(q+2,25),(q+8,25),(q+8,27),(q+2,27)],4,1)
        for q in (107,141,175,209):
            face(bow,5,[(q,-13),(q+29,-14),(q+21,-27),(q+5,-26)],-3,13,True)
            rod(bow,2,(s*(width(q)-5),q,-12),(s*(width(q+27)-5),q+27,-13),.8)
        for q in (48,63,79):
            block(bow,0,s*13,q,35,13,10,3)
            for k in (-3,0,3):block(bow,5,s*13,q+k,37,11,1.3,1.5)
    finish_bells()
    for q in (229,323,413,505):
        loft('gun',5,[(q-44,0,37,21,5),(q-27,0,40,29,6),(q+40,0,40,28,6)])
        turret('gun',*p(0,q,46),20*u)
        for s in (-1,1):
            shaft('gun',5,s*7.6,q,60,(0,1,0),[(16,4),(27,4),(30,3),(37,3)],10)
            block('gun',2,s*17,q,60,3,6,3)
    # Two independent octagonal glass belts below cantilevered brows.
    loft('bridge',5,[(531,0,39,39,6),(590,0,47,63,12),(730,0,56,71,22),(804,0,45,57,14)])
    for s in (-1,1):
        for a,b,z in ((553,616,52),(595,666,61),(744,812,55)):
            loft('bridge',5,[(a,s*49,z-6,9,5),(a+15,s*49,z,17,9),(b,s*49,z,14,9)])
            lights('bridge',66,a+30,z,5)
    for a,b,w,z,h in ((579,815,71,69,13),(636,775,49,94,10)):
        deck='bridge:Pont '+str(z)
        def ring(k,level):
            return [(x*k,(a+b)/2+y*k*(b-a)/2,level) for x,y in
               [(-w*.54,-1),(w*.54,-1),(w,-.66),(w,.66),(.61*w,1),(-.61*w,1),(-w,.66),(-w,-.66)]]
        for m,rows in ((5,[(.66,z-18),(.81,z-2),(.94,z)]),(0,[(.93,z),(.91,z+h)]),
                       (5,[(1,z+h-2),(1.04,z+h+2),(.94,z+h+8),(.74,z+h+10)])):
            skin(deck,m,[ring(k,l) for k,l in rows],True)
        corners=ring(.94,z)
        for i,(x,y,_) in enumerate(corners):
            X,Y,_=corners[(i+1)%8]
            n=int(((X-x)**2+(Y-y)**2)**.5/7)
            def window(f,l,k):return (k*(x+(X-x)*f),(a+b)/2+k*(y+(Y-y)*f-(a+b)/2),z+l)
            for j in range(n):
                f=(j+.19)/n;g=(j+.81)/n
                if j%5==0:
                    rod(deck,5,window(f,0,1.01),window(f,h,1.02),1.6)
                else:
                    skin(deck,3,[[window(u1,l,k) for u1,l in ((f,2.4),(g,2.4),(g,h-5),(f,h-5))]
                                 for k in (.95,1)])
        for s in (-1,1):
            for q in range(a+43,b-36,24):
                block(deck,5,s*w*.77,q,z+h+8,14,18,5)
                block(deck,2,s*w*.77,q,z+h+11,7,3,1)
        for s in (-1,1):
            for q in range(a+46,b-40,33):
                block(deck,5,s*w,q,z+h+2,7,17,5)
                lights(deck,w+4,q,z+h+2,2)
    for s in (-1,1):
        block('bridge',0,s*19,669,114,12,26,3)
        for k in range(7):block('bridge',5,s*19,658+k*3.5,116,11,2,3)
        for k in range(3):
            rod('bridge',2,(s*(28+k*2),692,115),(s*(28+k*2),733,115),.72)
        loft('bridge',5,[(717,s*24,114,8,2),(730,s*24,117,10,6),(750,s*24,117,10,6)])
        shaft('bridge',5,s*24,737,121,(0,0,1),[(0,6),(3,6),(6,3),(7,1)],12)
    # Tilted reflector, feed horn and support struts.
    rad='bridge:Parabole'
    shaft(rad,5,-21,699,109,(0,0,1),[(0,14),(12,14),(14,7),(27,7)])
    axis=Vector((-.38,.53,.76)).normalized()
    hub=Vector(p(-21,699,137))
    lathe(rad,5,hub,axis,[(d*u,r*u) for d,r in [(0,3),(2,12),(7,22),(10,25),(11,24),(5,13),(2,3)]],24,False)
    ax=axis.orthogonal().normalized();ay=axis.cross(ax)
    for i in range(12):
        v=ax*cos(i*tau/12)+ay*sin(i*tau/12)
        rim=hub+(axis*10+v*24)*u
        pipe(rad,0,hub+v*5*u,rim,.72*u)
        if i%4==0:pipe(rad,2,rim,hub+axis*24*u,.53*u)
    lathe(rad,2,hub,axis,[(19*u,2*u),(25*u,2*u)],8)
    for q,h in ((739,156),(749,182),(762,166)):
        shaft('bridge',5,11,q,107,(0,0,1),[(0,6),(20,6),(26,2),(h-107,.8)],8)
        block('bridge',3,11,q,h,2,2,2)
    for z in (134,147,158):
        rod('bridge',5,(-7,749,z),(29,749,z),1)
        for s in (-1,1):rod('bridge',2,(11+s*15,749,z),(11+s*15,749,z+7),.65)
    for x in (-38,38):
        for z in (-34,3,40):
            tag='engine:Bloc '+str(x)+' '+str(z)
            loft(tag,5,[(787,x,z,36,19),(826,x,z,31,20),(866,x,z,20,17)])
            drive(*p(x,890,z),16*u)
            for q,m,r in ((836,0,20),(844,5,20),(852,2,18),(861,5,18),(870,5,17)):
                shaft(tag,m,x,q,z,(0,-1,0),[(0,r-2),(1,r),(7,r),(8,r-2)],20,False)
            for i in range(12):
                a=tau*i/12
                rod(tag,5,(x+20*cos(a),846,z+20*sin(a)),(x+17*cos(a),873,z+17*sin(a)),.85)

def second_series(variant):
    """Numbered rail cruisers. Hull stations in Y, half-beam, top and bottom."""
    low=variant=='b'
    fan=variant=='c'
    stations={
        'b':[(-4.81,.61,.898,-.822),(-3.17,.943,1.051,-1.022),(-.89,.927,1.034,-1.041),
             (1.69,.874,.946,-.965),(3.12,.816,1.013,-.923),(5.97,.663,.972,-1.158)],
        'c':[(-3.94,.449,.601,-.578),(-2.817,.617,.718,-.655),(-.126,.767,1.195,-1.04),
             (1.27,.862,1.681,-1.237),(3.71,.78,2.398,-2.145),(5.864,.474,3.187,-3.009)]
    }[variant]
    def at(y):
        for a,b in zip(stations,stations[1:]):
            if y<=b[0]:break
        u=(y-a[0])/(b[0]-a[0])
        return [v+u*(w-v) for v,w in zip(a[1:],b[1:])]
    def point(y,side,h,over=0):
        w,top,bottom=at(y)
        return (side*(w+over),y,h*(top if h>=0 else -bottom))
    # Recessed load-bearing core and layered vertical launch rail.
    frames('core',0,[(y,0,(a+b)*.5,w,(a-b)*.5) for y,w,a,b in stations],.372)
    tip=stations[-1][0]
    for s,t in [(-1,'port'),(1,'starboard')]:
        def armour(m,y,q,a,b,depth,thick=.093,slant=0):
            outline=[(y,a),(q,a),(q+slant,b),(y+slant,b)]
            surface(t,m,[[point(v,s,h,d) for v,h in outline] for d in (depth-thick,depth)],bevel=True)
        for k in (-1,1):
            # Faceted sloped glacis between the flat flank and the spine.
            for j,(a,b) in enumerate(zip(stations,stations[1:])):
                start,end=a[0]+.018,b[0]-.018
                paint=1 if (fan and j==4 or not fan and j>=3 and (not low or k>0)) else 5
                rolls=[]
                for y in (start,end):
                    rolls.append([point(y,s*x,k*z,d) for x,z,d in
                                [(1,.597,.028),(1,.631,.129),(.54,1.021,.029),(.08,1.038,.017),(.08,.897,0),(.501,.873,0)]])
                surface(t,paint,rolls,bevel=True)
        if fan:
            # Splayed bow with a long dorsal pick. Deep vertical machinery wells.
            for j in range(10):
                y=-3.43+j*.873
                for sign in (-1,1):
                    armour(1 if j in [7,9] else 5,y,y+.837,.17*sign,.68*sign,.167,.216,.041)
                armour(0,y,y+.84,-.169,.169,.072,.126)
                for k in range(6):
                    q=y+.081+k*.129
                    pipe(t,5,point(q,s,-.21,.13),point(q+.029,s,.21,.13),.028)
                if j in [2,3,5,6]:
                    armour(0,y+.112,y+.677,-.68,.185,.217,.092)
                    for k in range(5):
                        q=y+.178+k*.101
                        pipe(t,5,point(q,s,-.661,.246),point(q,s,.14,.246),.029)
                    for k in range(3):
                        box(t,3,*point(y+.238+.108*k,s,-.557,.286),.027,.049,.026)
            armour(5,2.94,4.353,.117,.752,.267,.147)
            armour(1,4.379,5.723,-.77,.779,.226,.229)
            # Deep louvred trunk and alternating full-depth belt plates.
            for j,(q,end,m) in enumerate([(1.41,1.82,1),(1.86,2.67,5),(2.71,3.26,1),(4.34,4.59,5),(4.634,5.573,1)]):
                armour(m,q,end,-.796,.774,.269,.19,.027)
                armour(0,q+.043,end-.041,-.714,-.697,.283,.029)
                for k in range(3):box(t,2,*point(q+.078,s,.169*k-.48,.284),.031,.057,.032)
            armour(0,.255,1.297,-.803,.385,.321,.168)
            for k in range(11):
                q=.309+.089*k
                pipe(t,5,point(q,s,-.789,.337),point(q,s,.377,.337),.032)
            for k in [-1,1]:
                armour(5,-3.168,-.38,k*.133,k*.606,.266,.241,.179)
                armour(5,-.563,.277,k*.076,k*.668,.292,.129,.143)
            armour(4,.97,1.382,.215,.732,.244,.124)
            armour(4,-.876,-.524,.288,.659,.202,.111)
        else:
            # Ventilation slots between the stepped sheer strakes.
            for j in range(8):
                y=-4.321+j*.833
                armour(0,y,y+.807,-.461,.167,.112,.166)
                for k in range(9):
                    q=y+.049+k*.083
                    pipe(t,5,point(q,s,-.398,.139),point(q+.126,s,.091,.139),.027)
                armour(5,y,y+.81,-.713,-.347,.243,.239,.213)
                armour(5,y,y+.816,.083,.664,.236,.241,.184)
                armour(0,y+.071,y+.633,.549,.61,.251,.04)
                for k in range(3):
                    box(t,3,*point(y+.122+k*.105,s,.511,.254),.037,.04,.019)
                    box(t,2,*point(y+.181+k*.082,s,-.494,.251),.026,.028,.064)
                if j in (0,1,4,5):
                    armour(5,y+.168,y+.79,-.025,.298,.301,.154,.086)
                    service_port(t,point(y+.542,s,.106,.302),(s,0,0),.089)
            for j in range(4):
                y=2.291+.852*j
                armour(1,y,y+.827,.082,.703,.209,.242,.11)
                armour(5,y,y+.827,-.691,.066,.15,.187,.116)
                for k in range(3):
                    box(t,0,*point(y+.636,s,.191+k*.147,.226),.038,.089,.057)
                for k in range(2):
                    box(t,2,*point(y+.227+k*.128,s,-.47,.172),.056,.05,.043)
            armour(1,2.693,4.79,.069,.655,.276,.157,.087)
            armour(5,4.596,5.82,-.398,-.101,.311,.237,.066)
            armour(1,2.145,5.704,.486,.812,.272,.204,.071)
            armour(0,4.143,5.192,-.547,-.183,.318,.236,.132)
            for j in range(7):
                q=4.273+j*.113
                pipe(t,5,point(q,s,-.51,.335),point(q+.12,s,-.204,.335),.026)
        # Overlapping strip armour, fairleads and illuminated maintenance
        # channels. Two different stations carry the ivory identification band.
        if not fan:
            for j in range(7):
                y=-4.164+j*.913
                level=.457 if j%3==0 else .599
                armour(0,y,y+.836,level-.113,level+.031,.274,.111,.023)
                armour(5,y+.084,y+.927,level,level+.234,.312,.219,.152)
                armour(5,y+.137,y+.812,-.714,-.526,.316,.242,.11)
                for k in range(4):
                    q=y+.197+k*.151
                    box(t,3 if k!=1 else 2,*point(q,s,level-.043,.292),.037,.033,.014)
                    box(t,0,*point(q,s,-.615,.322),.02,.079,.053)
                if j in (0,4):
                    armour(5,y-.163,y+.231,-.366,.169,.357,.236,.13)
                    for k in range(4):
                        box(t,0,*point(y+.101,s,-.277+.097*k,.361),.032,.137,.029)
            for k in range(2):
                start=.592+k*.373
                armour(4,start,start+.35,-.121,.792,.36,.158,.248)
            for j in range(4):
                y=2.258+j*.856
                armour(1,y,y+.792,.706,.833,-.014,.158,.071)
                for k in range(2):
                    q=y+.244+.197*k
                    box(t,0,*point(q,s,.624,.235),.018,.126,.038)
                    box(t,2,*point(q,s,.624,.249),.017,.046,.017)
            armour(5,2.351,5.641,-.656,-.118,.215,.247,.28)
            armour(0,2.394,4.677,-.101,.065,.258,.169,.112)
            for k in range(13):
                q=2.544+.154*k
                box(t,2,*point(q,s,-.041,.272),.024,.029,.063)
            frames(t,5,[(-2.51,.839*s,-.6,.274,.298),(-1.716,.896*s,-.904,.29,.514),
                         (.071,.821*s,-.867,.328,.408),(.831,.723*s,-.696,.223,.201)])
            for j in range(3):
                z=(j-1)*.716
                for k in range(4):
                    y=-5.764+.31*k
                    lathe('engine',5,(s*.452,y,z),(0,1,0),[(0,.342),(.032,.372),(.072,.372),(.085,.336)],16,False)
                pipe('engine',2,(s*.794,-5.549,z+.061),(s*.961,-4.143,z+.161),.021)
                for u in (-1,1):
                    pipe('engine',5,(s*.789,-5.623,z+.161*u),(s*.93,-4.493,z+.199*u),.029)
        else:
            for k in range(6):
                y=-2.119+.764*k
                armour(5,y,y+.612,.61,.774,.206,.239,.133)
                armour(5,y+.078,y+.687,-.727,-.589,.189,.231,.093)
                for j in range(4):
                    box(t,0,*point(y+.152+j*.11,s,.681,.216),.024,.041,.086)
                box(t,3,*point(y+.213,s,-.602,.199),.021,.067,.017)
            for k in range(3):
                y=2.616+.414*k
                armour(5,y,y+.287,-.428,.084,.269,.188,.021)
                for j in range(5):box(t,0,*point(y+.154,s,-.371+j*.069,.277),.026,.167,.051)
        # Painted hull number follows the local panel taper.
        start=len(parts.setdefault((t,4,False),([],[]))[0])
        label(t,4,0,3.681,.981 if fan else .354,
              .646 if fan else .592,'0'+str('abc'.index(variant)+1),s)
        vertices=parts[(t,4,False)][0]
        for j in range(start,len(vertices)):
            _,y,z=vertices[j]
            vertices[j]=(s*(at(y)[0]+(.293 if fan else .307)),y,z)
        for k in [-1,1]:
            # Twin vertical pockets with a recessed reaction bell and brass lock.
            z=.187*k if not low else .185*k
            armour(0,4.963,5.619,z-.094,z+.094,.251,.148)
            for j in range(2):
                y=5.164+j*.274
                p=point(y,s,z,.314)
                r=.132 if fan else .101
                rcs(t,p,(s*.979,.611,.029*k),r)
                box(t,3,*point(y,s,z+.078,.267),.021,.046,.023)
            for j in range(4):
                q=1.097+j*.836
                pipe(t,5,point(q,s,.616*k,.221),point(q+.823,s,.616*k,.221),.036)
        # Inner and outer rail lips, with clear muzzle gap visible head on.
        frames('gun',5,[(tip-.327,s*.502,0,.209,at(tip)[1]*.792),
                        (tip-.058,s*.391,0,.176,at(tip)[1]*.987),
                        (tip+.069,s*.257,0,.152,at(tip)[1]*.96)],.118)
        for j in range(12):
            q=-.863+j*.149
            box('gun',2,s*.128,tip+.079,at(tip)[1]*q,.031,.045,.147)
            box('gun',0,s*.269,tip+.076,at(tip)[1]*q,.162,.042,.084)
        # Engine banks and dorsal guns.
        for j in ([-1,1] if fan else [-1,0,1]):
            z=j*(.804 if fan else .716)
            x=.452*s
            if fan:
                frames('engine',5,[(-5.952,x,z,.388,.385),(-5.243,x,z,.437,.472),
                   (-4.213,x,z*.784,.368,.343),(-2.957,x,z*.597,.365,.325)])
                frames('engine',1,[(-5.968,x,z,.383,.405),(-5.674,x,z,.419,.43)])
                drive(x,-6.361,z,.313)
                cheek('engine',s,5,.936, [(-5.84,z-.349),(-5.84,z+.359),(-5.168,z+.458),
                     (-4.105,.781*z+.312),(-4.305,.781*z-.274)],.271)
                for k in range(3):
                    box('engine',0,s*.939,-5.616+k*.144,z,.057,.084,.368)
            else:
                drive(x,-6.12,z,.332)
                for y,m,r in [(-5.731,0,.332),(-5.432,5,.351),(-5.111,1,.364),(-4.791,5,.377)]:
                    lathe('engine',m,(x,y,z),(0,1,0),[(0,r),(.028,r*1.04),(.249,r*1.04),(.318,r)],16)
                frames('engine',5,[(-4.677,x,z,.37,.391),(-4.28,x,z,.482,.448),(-3.529,x,z,.388,.341)])
            for k in range(5):
                y=-5.533+.241*k
                box('engine',0,s*.839,y,z,.096,.121,.422)
                box('engine',2,s*.891,y,z,.031,.027,.341)
            truss(t,(s*.81,-4.779,z-.17),(s*1.027,-3.35,z*.801-.18),
                  (s*.81,-4.779,z+.17),(s*1.027,-3.35,z*.801+.18),.027,5)
        for y in ([-.943,.812,1.937,3.502] if not fan else [-1.814,-.899]):
            turret('gun',s*.436,y,at(y)[1]*.943,.207)
    if fan:
        # Keep the fan almost flush with the sloping spine.
        frames('bridge',5,[(-3.331,0,.632,.322,.133),(-2.427,0,.799,.404,.173),(-1.618,0,.858,.297,.093)])
        bridge(0,-2.517,.942,.287)
    else:
        y=-3.507
        h=2.238
        frames('bridge',5,[(y-.812,0,1.075,.652,.339),(y-.38,0,h*.732,.751,h*.281),
                             (y+.385,0,h*.735,.694,h*.255),(y+1.151,0,1.172,.533,.368),
                             (y+2.572,0,1.048,.302,.154)])
        bridge(0,y+.254,h,.782)
        frames('bridge',5,[(y-.68,0,1.647,.796,.213),(y+.417,0,1.759,.833,.265),(y+1.407,0,1.723,.66,.095)])
        for s in (-1,1):
            for k in range(4):
                q=y-.542+k*.387
                frames('bridge',5,[(q,s*.665,1.277,.174,.298),(q+.25,s*.708,1.366,.169,.279),
                                  (q+.376,s*.692,1.344,.116,.174)])
                lamps('bridge',s,.875,q+.064,1.366,2)
            for j in range(2):
                z=h-.544+j*.241
                cheek('bridge',s,5,.81,[(y-.639,z),(y+1.282-.397*j,z),(y+.953-.397*j,z+.17),(y-.581,z+.181)],.281)
                lamps('bridge',s,.787,y-.348,z-.023,8)
    # Shear is applied to every plate and nozzle location together. Rebuild
    # circular bells in that final frame instead of flattening their throats.
    def sweep(x,y,z):
        f=max(0,min(1,(y-1.139)/4.716))
        return Vector((x,y+f*z*(.394 if low else .241),z))
    for vs,_ in parts.values():vs[:]=[sweep(*p) for p in vs]
    finish_bells(sweep)

def occlusion(batch):
    # Bake short-range ambient visibility once. A byte per vertex travels with each detachable module.
    from mathutils.bvhtree import BVHTree
    from base64 import b64encode
    points=[];triangles=[]
    for _,_,v,f in batch.values():
        start=len(points)
        points.extend(Vector(v[i:i+3]) for i in range(0,len(v),3))
        triangles.extend(tuple(start+j for j in f[i:i+3]) for i in range(0,len(f),3))
    tree=BVHTree.FromPolygons(points,triangles,all_triangles=True)
    directions=[]
    for i in range(26):
        z=(i+.5)/13-1
        radius=(1-z*z)**.5
        directions.append(Vector((radius*cos(i*2.39996),radius*sin(i*2.39996),z)))
    normals=[Vector((0,0,0)) for p in points]
    for i,j,k in triangles:
        n=(points[j]-points[i]).cross(points[k]-points[i]).normalized()
        for a in (i,j,k):normals[a]+=n
    values=bytearray()
    for p,n in zip(points,normals):
        n.normalize()
        origin=p+.008*n
        blocked=0
        for d in directions:
            weight=n.dot(d)
            if weight<=0:continue
            depth=tree.ray_cast(origin,d,.48)[3]
            if depth!=None:blocked+=weight*(1-depth/.48)
        values.append(round(255*max(.17,1-blocked/6.5)))
    start=0
    for row in batch.values():
        end=start+len(row[2])//3
        row.append(b64encode(values[start:end]).decode())
        start=end

def export(name):
    batch={}
    edges_by_part={}
    for (tag,m,bevel),(vs,fs) in parts.items():
        mesh=bpy.data.meshes.new(tag);mesh.from_pydata(vs,[],fs)
        bm=bmesh.new();bm.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        worn=set()
        if bevel:
            edges=[e for e in bm.edges if e.is_manifold and e.calc_face_angle()>.38]
            result=bmesh.ops.bevel(bm,geom=edges,offset=.018,segments=2,affect='EDGES',clamp_overlap=True)
            bevel_faces=set(result['faces'])
            bm.verts.index_update()
            worn={v.index for v in result['verts'] if v.is_valid and all(f in bevel_faces for f in v.link_faces)}
        bm.to_mesh(mesh);bm.free()
        mesh.update();mesh.calc_loop_triangles()
        obj=bpy.data.objects.new(tag,mesh);bpy.context.collection.objects.link(obj)
        tag=tag.partition(":")[0]  # Group editable subassemblies under their damage module.
        _,_,v,f=batch.setdefault((tag,m),[tag,m,[],[]])
        edges_by_part.setdefault((tag,m),bytearray()).extend(255 if p.index in worn else 0 for p in mesh.vertices)
        offset=len(v)//3
        v.extend(round(c,5) for p in mesh.vertices for c in p.co)
        f.extend(offset+i for tri in mesh.loop_triangles for i in tri.vertices)
    occlusion(batch)
    from base64 import b64encode
    for key,row in batch.items():row.append(b64encode(edges_by_part[key]).decode())
    (out/(name+'.json')).write_text(json.dumps(list(batch.values()),separators=(',',':')))
    print(name,len(batch),sum(len(f)//3 for t,m,v,f,ao,edge in batch.values()),'triangles')
if __name__=='__main__':
    for name in ['salve','salve-b','salve-c','ecarlate','ecarlate-b','ecarlate-c','ecarlate-ii-a','ecarlate-ii-b','ecarlate-ii-c']:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        engines=[]
        sockets[name]=[];parts.clear()
        if name=='salve':salve_a()
        elif name=='salve-b':salve_b()
        elif name=='salve-c':salve_c()
        elif name=='ecarlate-ii-a':flagship()
        elif name=='ecarlate-ii-b':chisel()
        elif name.startswith('ecarlate-ii-'):
            second_series(name[-1])
        elif name=='ecarlate-b':dock_cruiser()
        elif name=='ecarlate-c':lance()
        else:
            cruiser()
        export(name)
    (out/'nozzles.js').write_text('// Generated by models/sillage/series.py. Local exit points, directions and radii.\nexport const nozzles='+json.dumps(sockets,indent=1)+'\n')
