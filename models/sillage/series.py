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
    code='C-218'
    rows=[(-2.579,.303,.211,-.271),(-1.863,.551,.401,-.408),(-.658,.559,.385,-.453),
                 (1.442,.38,.217,-.36),(3.621,.149,-.012,-.239),(4.686,.009,-.139,-.159)]
    def width(y):
        for a,b in zip(rows,rows[1:]):
            if y<=b[0]:break
        return [v+(w-v)*(y-a[0])/(b[0]-a[0]) for v,w in zip(a[1:],b[1:])]
    # The upper and lower chines meet at the waist. Map each plate corner
    # onto a specific facet to keep identification marks flush with the taper.
    def hull(y,u,v,offset=0):
        w,hi,lo=width(y)
        return s*(1.143+w*u+offset),y,lo+(hi-lo)*v
    for s,t in [(-1,'port'),(1,'starboard')]:
        def strip(tag,m,a,b,profile,bevel=False):
            surface(tag,m,[[hull(y,u,v,d) for u,v,d in profile] for y in (a,b)],bevel=bevel)
        inner=-1
        # The ventral half is continuous graphite with interrupted armor.
        lower=[(inner*.67,.03,0),(.601,.03,0),(.935,.341,0),(.979,.518,0),
               (.92,.616,0),(inner*.889,.616,0),(inner*.98,.413,0)]
        upper=[(inner*.917,.482,0),(.978,.482,0),(.978,.734,0),(.649,.995,0),
               (inner*.643,.995,0),(inner*.981,.741,0)]
        for m,shape in [(0,lower),(4,upper)]:
            surface(t,m,[[hull(y,u,v,d) for u,v,d in shape] for y,*_ in rows])
        for j,(a,b) in enumerate(zip(rows,rows[1:])):
            q,r=a[0]+.009,b[0]-.009
            strip(t,5,q,r,[(.61,0,0),(.934,.308,0),(.954,.362,0),(.928,.389,0),(.525,.072,0)])
            strip(t,4,q,r,[(.61,.948,0),(.61,1.007,0),(.71,.959,0),(.966,.756,0),(.987,.704,0),(.901,.691,0)])
            strip(t,4,q,r,[(.913,.487,0),(.986,.492,0),(.986,.726,0),(.947,.76,0)])
            strip(t,4,q,r,[(-.95,.404,0),(-1,.537,0),(-1,.739,0),(-.606,1,0),(-.531,.957,0)])
        for k in range(12):
            q=-1.87+k*.43
            strip(t,5 if k%4 else 0,q,q+.409,[(.724,.112,0),(.958,.322,0),(.962,.353,0),(.735,.192,0)])
            for j in range(3):
                box(t,3 if k%3==0 else 2,*hull(q+.123+j*.061,.961,.391),.016,.031,.011)
        # Split the upper skin around a black recessed magazine. The aft
        # shutter covers five cells while the other three remain visible.
        front=-.498
        cell=.178
        def hatch(y,u,v,d):
            x,q,z=hull(y,u,v,d)
            return x,q,z+d
        def lid(m,a,b,left,right,d,thick):
            def lip(y):
                return [hatch(y,u,.995-(u-.649)*.793,h) for u,h in
                        [(left,d-thick),(right,d-thick),(right,d),(left,d)]]
            surface(t,m,[lip(a),lip(b)],bevel=thick>.022)
        lid(0,front-8*cell,front,.647,.992,.038,.06)
        for k in range(8):
            y=front-k*cell
            lid(5,y-cell+.014,y-.014,.699,.942,.05,.024)
            lid(2,y-cell+.04,y-.04,.895,.913,.056,.008)
        lid(5,front-8*cell+.016,front-3.1*cell,.654,.984,.072,.054)
        lid(4,front-7.87*cell,front-3.19*cell,.668,.967,.085,.033)
        for u in [.65,.976]:
            lid(2,front-8*cell,front,u,u+.012,.066,.012)
        for k in range(2):
            q=front-.019-k*cell*7.83
            lid(5,q-.036,q,.64,.993,.089,.033)
        # One diagonal vermilion band bends over the shoulder and runs to
        # the waist. Vary longitudinal station at every chine.
        stripe=.434
        path=[(.989,.487,.219),(.989,.722,.041),(.656,1.008,-.206),(.404,1.008,-.316)]
        for p,q in zip(path,path[1:]):
            surface(t,1,[[hatch(stripe+k+y,u,v,d) for u,v,y,d in
                [(*p,-.012),(*q,-.012),(*q,.012),(*p,.012)]] for k in (0,-.262)])
        # Paint the stencil on the actual side face.
        y=2.477
        start=len(parts.setdefault((t,0,False),([],[]))[0])
        label(t,0,0,y,0,.162,code,s)
        vs=parts[(t,0,False)][0]
        for j in range(start,len(vs)):
            _,q,z=vs[j];x,_,base=hull(q,.986,.609,.008)
            vs[j]=(x,q,base+z)
        # Canted reaction bells in a chamfered pocket set back from the tip.
        pocket=2.891
        r=.043
        strip(t,0,pocket-.273,pocket+.232,[(.969,.503,0),(.986,.503,.023),(.986,.718,.025),(.951,.743,0)])
        for k in (-1,1):
            q=pocket+k*r*2.35
            rcs(t,hull(q,.98,.617,.041),(s*.88,1,.063),r)
        box(t,3,*hull(pocket+.203,.988,.619,.023),.021,.038,.017)
        for k in range(6):
            q=.847+.34*k
            x,_,z=hull(q,.635,.995)
            box(t,5,x,q,z,.05,.129,.023)
            box(t,2,x,q,z+.01,.022,.047,.014)
        # A long, narrow dorsal channel and covered latches.
        for k in range(7):
            q=-1.801+k*.551
            strip(t,0,q,q+.539,[(.296,.95,0),(.387,.95,0),(.387,1.007,0),(.296,1.007,0)])
            if k%2==0:
                x,_,z=hull(q+.31,.34,1.001)
                box(t,2,x,q+.31,z,.054,.096,.018)
        # Empty waterline between the two blades except the aft saddle.
        frames('core',0,[(-1.979,s*.587,.139,.608,.109),(-1.52,s*.58,.141,.624,.154),(-1.07,s*.581,.143,.615,.101)])
        for k in range(4):
            box('core',4,s*(.092+.18*k),-1.509,.284,.164,.709,.066)
        for q in (-1.953,-1.092):
            pipe('core',5,(0,q,.239),(s*.859,q,.239),.051)
            pipe('core',2,(0,q,.176),(s*.769,q,.176),.023)
        x=s*1.143
        radius=.344
        # Exposed triangular load paths, axial cylinder and separated engine pods.
        for z in (-.127,.106):
            frames(t,5,[(-3.583,x,z,.218,.088),(-2.835,x,z,.166,.079),(-1.846,s*1.101,z,.291,.122)])
            pipe(t,2,(x+s*.152,-3.48,z+.049),(x+s*.096,-1.939,z+.049),.022)
        for dx in [-.123,.123]:
            pipe('engine',5,(x+dx,-3.547,.421),(x+dx,-2.613,.061),.056)
            pipe('engine',2,(x+dx,-3.081,.236),(x+dx,-2.637,.073),.033)
        frames('engine',0,[(-4.119,x,0,radius,radius),(-3.754,x,.023,radius+.035,radius+.048),
                           (-3.129,x,.026,radius+.038,radius+.035),(-2.844,x,.025,.279,.201)],.488)
        for k in range(2):
            q=-4.119+.505*k
            frames('engine',4,[(q,x,.026,radius+.067,radius+.073),(q+.447,x,.031,radius+.071,radius+.089)],.497)
        frames('engine',5,[(-3.184,x,.216,.317,.141),(-2.967,x,.206,.256,.118),(-2.549,x,.059,.203,.033)])
        drive(x,-4.65,0,radius)
        label('engine',0,x+s*(radius+.083),-3.617,.042,.137,code,s)
        for k in range(6):
            box('engine',0,x,-4.009+k*.086,radius+.115,.218,.054,.029)
        for k in range(5):
            box('engine',2 if k==1 else 5,x+s*(radius+.071),-4.067+.04*k,-.05,.026,.022,.158)
    frames('bridge',5,[(-1.925,0,.308,.342,.071),(-1.605,0,.359,.367,.104),(-1.21,0,.312,.24,.057)])
    for s in (-1,1):turret('gun',s*1.14,-1.834,.391,.121)
    for x,y,z,r in engines:
        for i in range(12):
            a=tau*i/12
            pipe('engine',2,(x+.86*r*cos(a),y+.08*r,z+.86*r*sin(a)),
                 (x+.456*r*cos(a),y+.925*r,z+.456*r*sin(a)),r*.014)
        lathe('engine',5,(x,y+.832*r,z),(0,1,0),[(0,.53*r),(.044*r,.529*r),(.039*r,.432*r)],24,False)

def cruiser():
    frames('core',0,[(-4.22,0,0,.89,1.48),(-3.42,0,0,1.19,1.71),(-.17,0,0,1.05,1.43),(2.93,0,0,1.32,1.43),(4.81,0,0,.92,1.25)],.43)
    # Twin armoured lips, divided by a deep recessed axial weapon.
    frames('gun',0,[(3.12,0,0,.98,.423),(5.34,0,0,.719,.265)])
    for sign in (-1,1):
        frames('gun',1,[(1.18,0,sign*.84,1.24,.81),(3.18,0,sign*.875,1.42,.9),(4.64,0,sign*.86,1.26,.73),(5.71,0,sign*.79,.846,.583)],.48)
        box('gun',5,0,5.36,sign*.139,1.15,.095,.044)
        for j in range(4):
            x=(j-1.5)*.291
            box('gun',2,x,5.416,sign*.141,.126,.024,.021)
    for i in range(4):
        z=(i-1.5)*.953
        drive(0,-5.61,z,.464)
        frames('engine',5,[(-4.99,0,z,.438,.453),(-4.42,0,z,.62,.47),(-3.62,0,z,.58,.376)])
        for s in (-1,1):
            for dz in (-.26,.26):
                pipe('engine',5,(s*.42,-4.82,z+dz),(s*1.085,-3.41,z-dz),.069)
            pipe('engine',2,(s*.47,-4.92,z),(s*.76,-3.5,z),.042)
    for s,t in [(-1,'port'),(1,'starboard')]:
        for side in (-1,1):
            def flank(rows,mat,tag=t):
                frames(tag,mat,[(y,x*s,z*side,w,h) for y,x,z,w,h in rows])
            # Recessed fin bank, bounded by two gun galleries.
            flank([(-3.83,.77,.91,.381,.46),(-2.52,.88,.95,.53,.62),(-1.73,.92,.911,.453,.53),(.95,.94,.883,.436,.49),(1.95,1,.86,.54,.69)],5)
            flank([(-2.96,1.22,.93,.191,.39),(-2.51,1.31,1.01,.15,.449),(-1.21,1.29,.89,.16,.31),(.28,1.264,.861,.151,.277)],0)
            flank([(-1.99,1.211,.608,.345,.115),(.91,1.26,.61,.387,.179),(1.72,1.14,.634,.24,.213)],5)
            flank([(.75,1.06,.99,.345,.32),(1.84,1.132,1.05,.47,.534),(3.69,1.114,1.063,.44,.51),(4.037,1.09,1,.333,.364)],1)
            # Rim over and under an actual pocket. Tubes face forwards and outwards.
            flank([(3.61,1.188,1.371,.358,.18),(4.46,1.169,1.33,.266,.144),(5.34,.874,1.22,.194,.113)],1)
            flank([(3.59,1.188,.7,.398,.145),(4.46,1.169,.683,.293,.154),(5.34,.874,.632,.191,.126)],1)
            flank([(3.78,1.291,1.01,.224,.299),(4.56,1.16,.98,.143,.258),(5.01,.98,.96,.154,.242)],0)
            flank([(4.9,1.022,.911,.21,.396),(5.51,.817,.848,.198,.427)],1)
            for k in range(3):
                for l in (-1,1):
                    rcs(t,(s*(1.619-.119*k),4.096+k*.306,side*(1.023+l*.148)),(s*.84,1,side*.098),.136)
            for j in range(4):
                y=-2.76+j*.912
                flank([(y,1.19,.923,.197,.238),(y+.186,1.31,.91,.166,.25),(y+.74,1.29,.91,.183,.245)],5 if j!=1 else 0)
                for k in range(4):
                    box(t,0,s*1.473,y+.22+.112*k,side*.93,.04,.067,.32)
                box(t,3,s*1.481,y+.136,side*.79,.034,.075,.025)

            for k in range(5):box(t,5,s*.963,1.84+.271*k,side*1.571,.45,.205,.08)
            for x in [.65,.89]:
                pipe(t,2,(s*x,-3.55,side*1.39),(s*x,1.28,side*1.368),.029)
        for j in range(5):
            y=-3.04+j*.823
            for k in range(9):
                pipe(t,2 if k%4 else 5,(s*1.207,y+.074*k,-.413),(s*1.207,y+.074*k+.19,.42),.023)
            pipe(t,5,(s*1.31,y-.08,-.53),(s*1.31,y+.23,.53),.063)
            box(t,3,s*1.34,y,.382,.031,.087,.022)
        label(t,4,s*1.614,2.988,1.064,.226,'ECARLATE',s)
        label(t,4,s*1.614,2.904,-1.02,.244,'448',s)
    frames('bridge',5,[(-3.45,0,1.43,.59,.429),(-2.119,0,1.71,.671,.386),(-1.53,0,1.6,.46,.274),(.391,0,1.28,.27,.12)])

def cheek(t,s,m,x,points,depth=.07):
    """Side armour cut to the profile drawing. Points are longitudinal Y, Z."""
    surface(t,m,[[(s*d,y,z) for y,z in points] for d in (x-depth,x)],bevel=True)

def lamps(t,s,x,y,z,n):
    for i in range(n):
        box(t,3,x*s,y+i*.11,z,.027,.049,.024)

def outfit(t,s):
    # Recessed inspection covers, frame ends, guide tracks and feed lines.
    if name=='ecarlate-b':
        for y in [-4.298,-3.711,-3.297]:
            for z in (-.834,.831):
                service_port(t,(s*1.323,y,z),(s,0,0),.112)
        for y in [-2.832,-2.631,-2.43,-.432,-.231,-.03]:
            box(t,0,s*1.561,y,-.211,.117,.102,.679)
            pipe(t,2,(s*1.633,y,-.521),(s*1.633,y,.078),.021)
            box(t,5,s*1.601,y,.192,.179,.157,.173)
        for k in range(10):
            q=-2.871+.308*k
            box(t,5,s*1.452,q, .871,.377,.284,.121)
            box(t,0,s*1.459,q, .935,.238,.132,.029)
            box(t,2,s*1.672,q, .866,.064,.043,.115)
            box(t,5,s*1.448,q,-.762,.412,.268,.122)
        for y in [.261,.519,.777,1.035]:
            box(t,0,s*1.151,y,.03,.063,.17,.849)
            for j in range(7):
                box(t,5,s*1.179,y,-.29+.111*j,.044,.177,.034)
        for k in range(7):
            y=2.147+.366*k
            cheek(t,s,1,1.122,[(y,-.461),(y+.321,-.491),(y+.39,-.282),(y+.052,-.261)],.062)
            box(t,0,s*1.126,y+.135,-.397,.017,.089,.033)
            box(t,2,s*1.136,y+.145,-.399,.013,.028,.021)
        for j in range(3):
            y=-4.14+j*.414
            frames('bridge',5,[(y,s*.723,1.327,.158,.268),(y+.273,s*.742,1.591,.133,.454),
                               (y+.376,s*.689,1.638,.1,.347)])
            lamps('bridge',s,.879,y+.133,1.694,2)
            pipe('bridge',2,(s*.891,y+.141,1.142),(s*.856,y+.283,1.63),.019)
        for y in (-3.81,-3.45,-3.09):
            box('bridge',0,s*.715,y,2.117,.076,.287,.174)
            lamps('bridge',s,.759,y-.1,2.149,3)
    else:
        for k in (-1,1):
            # Two diagonal panel fields meet the counter-slope on the blade.
            for j in range(6):
                z=.118+j*.433
                edge=.129*z*k
                cheek(t,s,1,.957,[(4.391+edge,z*k),(5.443+edge,z*k),
                                   (5.497+edge,(z+.406)*k),(4.428+edge,(z+.393)*k)],.062)
                box(t,0,s*.968,4.561+edge,(z+.156)*k,.029,.124,.063)
                box(t,2,s*.982,4.573+edge,(z+.159)*k,.018,.052,.025)
            for j in range(6):
                y=-2.714+j*.81
                z=(1.143+.045*y)*k
                box(t,0,s*1.148,y+.247,z*.864,.069,.439,.166)
                for i in range(4):box(t,5,s*1.187,y+.096+i*.089,z*.864,.045,.049,.153)
                box(t,2,s*1.141,y+.527,z*.688,.027,.049,.104)
                box(t,5,s*.499,y+.31,z,.369,.646,.139)
            for y in [-5.496,-5.24,-3.036,-2.753]:
                box('engine',5,s*.752,y,k*1.026,.146,.094,.788)
                box('engine',0,s*.839,y,k*1.026,.046,.071,.534)
                lamps('engine',s,.868,y,k*1.185,1)
            for j in range(10):
                y=-5.281+j*.254
                box('engine',5,s*.476,y,1.484*k,.472,.219,.066)
                box('engine',0,s*.46,y,1.523*k,.243,.108,.023)
        for y in (-2.658,-2.274,1.624,2.049):
            service_port(t,(s*1.153,y,0),(s,0,0),.127)
        for k in range(7):
            y=-2.307+k*.698
            pipe(t,2,(1.059*s,y,-.441),(1.059*s,y+.511,-.441),.026)
            pipe(t,5,(1.068*s,y,-.492),(1.068*s,y+.154,-.231),.039)

def dock_cruiser():
    # Clipped prow, belly keel and the stepped command island over the dry dock.
    frames('core',0,[(-4.81,0,.05,.74,1),(-3.86,0,0,1.08,1.22),(.19,0,0,1.08,1.12),
                     (2,0,-.12,.99,1.21),(4.86,0,-.19,.84,.71),(5.91,0,.08,.51,.28)])
    frames('gun',5,[(1.36,0,.24,1.09,.75),(3.34,0,.146,1.04,.707),
                    (5.45,0,.114,.87,.456),(6.18,0,.146,.612,.179)],.46)
    frames('gun',0,[(5.93,0,.077,.59,.133),(6.195,0,.076,.412,.068)])
    frames('core',5,[(-3.23,0,-.91,.73,.331),(.92,0,-1.16,.937,.55),
                     (1.84,0,-1.19,.87,.521),(2.62,0,-.86,.782,.19),(5.34,0,-.626,.551,.173)])
    for i in range(3):
        z=.86*(i-1)
        drive(0,-6.02,z,.404)
        frames('engine',5,[(-5.41,0,z,.472,.418),(-4.89,0,z,.692,.466),(-3.87,0,z*.94,.842,.477)])
    for s,t in [(-1,'port'),(1,'starboard')]:
        outfit(t,s)
        cheek(t,s,5,1.047,[(5.76,.13),(5.03,.633),(1.54,.9),(.427,.531),(.98,-.78),(4.841,-.796)],.47)
        cheek(t,s,1,1.097,[(5.413,.138),(4.67,.565),(1.697,.824),(1.161,.454),(1.64,-.494),(4.89,-.573)],.235)
        cheek(t,s,5,1.135,[(2.257,-.56),(1.513,.848),(.46,.79),(-.88,.528),(-.838,-.519)],.259)
        label(t,4,s*1.109,3.376,.116,.241,'// ECARLATE B',s)
        for k in range(3):
            y=4.79+.196*k
            p=(s*1.099,y,-.273+.101*k)
            rcs(t,p,(s,.572,0),.086)
        for z in (-1,1):
            frames(t,5,[(-4.83,s*.685,z*.82,.23,.365),(-3.86,s*.916,z*.872,.343,.464),
                         (-2.85,s*.919,z*.944,.391,.417),(.227,s*.912,z*.902,.3,.294),(1.457,s*.838,z*.812,.286,.199)])
            for j in range(7):
                y=-4.142+j*.663
                cheek(t,s,5,1.297,[(y,z*.682),(y+.551,z*.702),(y+.724,z*1.078),(y+.048,z*1.143)],.224)
                lamps(t,s,1.291,y+.11,z*.667,3)
        for k in range(5):
            y=-4.7+k*.369
            box(t,5,s*1.15,y,0,.267,.295,1.474)
            for j in range(5):box(t,0,s*1.286,y,.192*j-.39,.068,.134,.116)
        for j in range(3):
            turret('gun',s*.49,1.22+1.24*j,1.084-.137*j,.172)
        # Recessed launch, overhead travelling hoist, guide rail and deck lights.
        box(t,0,s*1.089,-1.383,0,.142,3.19,1.36)
        for j in range(9):
            y=-2.844+j*.343
            pipe(t,5,(s*1.189,y,-.631),(s*1.189,y+.23,.619),.035)
            lamps(t,s,1.403,y,.553,2)
            for z in [-.611,.64]:box(t,5,s*1.417,y,z,.585,.324,.082)
        for z in [-.665,.705]:
            box(t,2,s*1.711,-1.401,z,.085,3.327,.067)
            for j in range(19):box(t,2,s*1.729,-2.945+j*.173,z+.071,.032,.021,.168)
            pipe(t,2,(s*1.729,-3,z+.141),(s*1.729,.201,z+.141),.019)
        for y in [-2.97,.162]:
            box(t,2,s*1.679,y,0,.107,.079,1.581)
            box(t,5,s*1.491,y,0,.32,.153,1.324)
        frames(t,4,[(-2.218,s*1.437,-.382,.149,.113),(-1.85,s*1.459,-.31,.221,.209),
                    (-.973,s*1.471,-.319,.246,.197),(-.539,s*1.471,-.373,.133,.085)])
        box(t,5,s*1.469,-1.479,-.148,.286,.597,.216)
        lamps(t,s,1.618,-1.682,-.098,4)
        for y in [-1.958,-.996]:box(t,2,s*1.436,y,-.548,.493,.122,.147)
        for z in [1.32,1.49]:
            pipe(t,2,(s*.665,-1.53,z),(s*1.974,-1.53,z),.035)
        truss(t,(s*.665,-1.53,1.32),(s*1.974,-1.53,1.32),(s*.665,-1.53,1.49),(s*1.974,-1.53,1.49),.021,8)
        box(t,2,s*1.121,-1.53,1.171,.19,.207,.603)
        pipe(t,0,(s*1.871,-1.53,1.374),(s*1.871,-1.53,.61),.02)
    frames('bridge',5,[(-4.521,0,1.115,.683,.31),(-3.959,0,1.636,.792,.748),
                         (-3.183,0,1.686,.718,.681),(-2.611,0,1.234,.611,.448),(.629,0,1.036,.417,.112)])
    for y,z,w in [(-1.277,1.505,.728),(-2.149,1.708,.74),(-3.351,2.392,.893)]:
        frames('bridge',5,[(y-.846,0,z-.19,w*.754,.215),(y-.292,0,z,w,.193),(y+.918,0,z-.061,w*.886,.102)])
        for s in (-1,1):lamps('bridge',s,w,y-.272,z,6)
    bridge(0,-3.358,2.531,.812)
    finish_bells()

def lance():
    frames('core',0,[(-3.277,0,0,.661,.843),(-2.512,0,0,.879,1.09),
            (2.067,0,0,.954,1.188),(4.617,0,0,.891,1.91),(5.044,0,0,.518,2.273)])
    frames('gun',0,[(4.534,0,0,.772,2.552),(5.465,0,0,.642,3.24),(5.806,0,0,.312,3.285)])
    for s,t in [(-1,'port'),(1,'starboard')]:
        outfit(t,s)
        cheek(t,s,1,.938,[(4.109,2.538),(5.754,3.337),(5.754,-3.337),(4.109,-2.587)],.482)
        cheek(t,s,5,.967,[(5.622,3.301),(5.816,3.367),(5.816,-3.367),(5.622,-3.301)],.729)
        cheek(t,s,5,1.007,[(3.982,2.513),(4.267,2.637),(4.267,-2.637),(3.982,-2.513)],.489)
        label(t,4,s*.979,5.036,1.802,.623,'//',s)
        for j in range(16):
            z=-3.019+.39*j
            box('gun',0,s*.188,5.827,z,.241,.045,.36)
            box('gun',2,s*.203,5.854,z,.058,.032,.194)
            box(t,0,s*.949,5.556,z,.024,.087,.156)
        for k in [-1,1]:
            cheek(t,s,5,1.021,[(4.034,2.558*k),(2.28,1.295*k),(-2.92,1.076*k),
                            (-2.811,.611*k),(2.664,.592*k),(3.991,.126*k)],.487)
            for j in range(8):
                y=-2.873+j*.68
                cheek(t,s,5,1.134,[(y,.578*k),(y+.524,.546*k),(y+.737,(1.163+.048*y)*k),
                                    (y+.069,(1.159+.048*y)*k)],.215)
                lamps(t,s,1.115,y+.031,.528*k,3)
            for j in range(2):
                p=(1.073*s,3.467+.249*j,k*.747)
                rcs(t,p,(s,.783,0),.108)
            # Long radiator booms, physically separate on the vertical axis.
            z=1.026*k
            frames('engine',0,[(-5.821,0,z,.55,.365),(-5.106,0,z,.69,.397),(-2.441,0,z,.719,.493),(-1.806,0,z*.759,.81,.389)])
            for h in [-1,1]:
                frames('engine',5,[(-5.671,0,z+h*.302,.582,.062),(-5.234,0,z+h*.392,.769,.079),(-2.57,0,z+h*.418,.813,.086)])
            for j in range(34):
                y=-5.253+j*.073
                box('engine',2,s*.713,y,z,.074,.044,.67)
            if s==1:drive(0,-6.286,z,.36)
            truss(t,(s*.734,-3.239,z-.36),(s*.974,-2.124,z-.36),
                   (s*.734,-3.239,z+.36),(s*.974,-2.124,z+.36),.054,4)
        cheek(t,s,1,1.167,[(1.52,1.026),(3.701,1.164),(3.701,.482),(1.686,.517)],.216)
        label(t,4,1.182*s,2.657,.812,.268,'ECARLATE C',s)
        for j in range(6):
            y=-2.39+j*.887
            cheek(t,s,5,1.083,[(y,-.176),(y+.719,-.176),(y+.803,.221),(y,.221)],.277)
            for k in range(3):box(t,0,1.09*s,y+.112+.139*k,.026,.067,.071,.223)
            lamps(t,s,1.087,y+.102,-.338,2)
        for y in (-.717,.391):turret('gun',s*1.113,y,.089,.202)
    bridge(0,-.63,1.132,.443)
    def rake(x,y,z):
        return Vector((x,y+.129*z*max(0,min(1,(y-2)/2)),z))
    for vs,_ in parts.values():vs[:]=[rake(*p) for p in vs]
    finish_bells(rake)

def finish_bells(transform=lambda x,y,z:Vector((x,y,z))):
    for row in sockets[name]:
        p=Vector(row[1:4]);axis=Vector(row[4:7])
        q=transform(*p);d=(transform(*(p+axis*.01))-q).normalized()
        row[1:7]=[round(c,6) for c in (*q,*d)]
        bell(row[0],q,d,row[7])

def plating():
    # Clipped service plates, recessed locks and wear strips follow the actual loft.
    for s,t in [(-1,'port'),(1,'starboard')]:
        for side in (-1,1):
            for j in range(6):
                y=1.95+j*.281
                x=1.606-.023*(y-1.84)
                for sign in (-1,1):
                    z=side*(1.058+sign*.255)
                    frames(t,1,[(y,s*x,z,.028,.096),(y+.247,s*(x-.006),z,.024,.093)],.31,False)
                    box(t,0,s*(x+.026),y+.069,z,.017,.084,.024)
            for k in range(6):
                y=3.22+.224*k
                z=side*(1.775-.126*(y-3.18))
                frames(t,1,[(y,.468*s,z,.231,.044),(y+.204,.468*s,z-.026*side,.226,.041)],.29,False)
                box(t,0,.45*s,y+.045,z+.041*side,.23,.04,.021)
            for j in range(7):
                y=-3.18+j*.309
                z=side*(1.71-.086*(y+3.42))
                frames(t,5,[(y,s*.528,z,.176,.057),(y+.264,s*.528,z-.023*side,.176,.048)],.28,False)
                box(t,0,.53*s,y+.133,z+.041*side,.205,.12,.02)
def truss(t,a,b,c,d,r,n):
    # Two chords and alternating diagonal webs along a tapered frame.
    a,b,c,d=map(Vector,(a,b,c,d))
    pipe(t,5,a,b,r);pipe(t,5,c,d,r)
    for k in range(n):
        p,q=a.lerp(b,k/n),c.lerp(d,k/n)
        u,v=a.lerp(b,(k+1)/n),c.lerp(d,(k+1)/n)
        pipe(t,5,p if k%2 else q,v if k%2 else u,r*.72)
        if k%2==0:pipe(t,0,p,q,r*.7)

def mechanics():
    # Ribbed collars, external coolant feed and bolted radial clamps.
    for x,y,z,r in engines:
        for i in range(4):
            a=.28+i*.19
            lathe('engine',5 if i!=2 else 2,(x,y,z),(0,1,0),
                  [(r*a,.973*r),(r*(a+.028),1.043*r),(r*(a+.072),1.033*r),(r*(a+.095),.96*r)],24,False)
        for i in range(8):
            a=tau*(i+.5)/8
            def radial(k,l):return x+k*r*cos(a),y+l*r,z+k*r*sin(a)
            pipe('engine',5,radial(1.038,.16),radial(1.17,1.39),r*.071)
            pipe('engine',2,radial(1.09,.79),radial(1.22,1.63),r*.034)
            lathe('engine',0,radial(1.149,1.17),(0,1,0),[(0,.11*r),(.43*r,.11*r)],8)
    for s,t in [(-1,'port'),(1,'starboard')]:
        for sign in [-1,1]:
            def skin(m,*rows):frames(t,m,[(y,s*x,z*sign,w,h) for y,x,z,w,h in rows],.37)
            # Stepped gallery with a recessed black channel, armored lip and inverted ventral mount.
            skin(0,(-2.87,1.366,1.13,.14,.268),(-1.32,1.325,1.088,.291,.298),(1.54,1.343,1.07,.277,.251))
            skin(5,(-3.71,.89,1.16,.22,.212),(-2.61,1.29,1.314,.32,.249),(-1.31,1.357,1.41,.335,.207),(.966,1.32,1.382,.309,.139),(1.711,1.124,1.474,.237,.207))
            skin(5,(-3.41,1.09,.616,.266,.24),(-2.58,1.394,.642,.274,.211),(-.83,1.426,.586,.287,.192),(.981,1.422,.58,.227,.157),(1.763,1.237,.548,.224,.189))
            skin(1,(.807,1.224,.761,.243,.177),(1.627,1.44,.933,.259,.471),(2.837,1.311,.881,.228,.329))
            for j in range(6):
                y=-3.18+j*.42
                skin(5,(y,1.452,.972,.224,.253),(y+.28,1.476,.998,.262,.312),(y+.39,1.47,.982,.239,.29))
                for k in range(3):
                    box(t,0,s*1.742,y+.11+.074*k,sign*.984,.035,.037,.327)
                box(t,3,s*1.751,y+.211,sign*.779,.04,.063,.021)
            for y in [-.451,.47]:
                # Two barrels, mantlet, recoil sleeves and inspection sight.
                skin(5,(y-.364,1.579,.897,.212,.089),(y+.296,1.589,.891,.246,.086))
                lathe(t,0,(s*1.688,y,sign*.956),(0,0,sign),[(0,.247),(.086,.237)],12)
                skin(4,(y-.282,1.649,1.091,.131,.118),(y-.104,1.689,1.126,.21,.173),(y+.186,1.716,1.105,.157,.114))
                for k in (-1,1):
                    lathe(t,0,(s*(1.723+.088*k),y,sign*1.109),(0,1,0),[(.11,.073),(.311,.068),(.34,.042),(.621,.041),(.636,.056),(.738,.056),(.739,.029),(.668,.028)],10,False)
                box(t,5,s*1.894,y-.079,sign*1.126,.059,.172,.12)
                box(t,3,s*1.927,y-.02,sign*1.147,.018,.036,.023)
            for k in range(4):
                y=-3.17+k
                truss(t,(s*1.398,y,.045*sign),(s*1.398,y+.318,.452*sign),
                      (s*1.398,y+.134,.045*sign),(s*1.398,y+.451,.452*sign),.036,3)
                for j in range(3):box(t,3,s*1.516,y+.41+j*.117,sign*.441,.027,.074,.022)
            for k in range(2):
                z=sign*(.477+.953*k)
                truss('engine',(s*.469,-4.991,z-.296),(s*1.273,-3.389,z-.312),
                      (s*.469,-4.991,z+.296),(s*1.273,-3.389,z+.312),.058,4)
                for j in range(2):
                    pipe('engine',2,(s*.483,-4.956,z+.101*j),(s*1.121,-3.282,z+.101*j),.031)
            for j in range(3):
                y=-2.56+j*.784
                skin(5,(y,.779,1.456,.393,.173),(y+.471,.809,1.529,.412,.194),(y+.727,.804,1.434,.376,.159))
                for k in range(4):box(t,0,s*.827,y+.193+k*.083,1.706*sign,.374,.043,.05)
            # Lips project past the six nozzles, leaving their mouths exposed.
            skin(1,(3.351,1.321,1.438,.318,.142),(4.537,1.283,1.389,.257,.117),(5.317,.95,1.252,.153,.079))
            skin(1,(3.294,1.319,.621,.293,.177),(4.493,1.317,.618,.244,.079),(5.345,.957,.591,.16,.089))
            for j in range(2):
                skin(4,(2.12+.157*j,1.634,1.05,.023,.174),(2.18+.157*j,1.63,1.05,.023,.174))
            for j in range(8):
                y=1.784+j*.286
                box(t,5,s*1.19,y,sign*.275,.074,.202,.191)
                box(t,2,s*1.237,y,sign*.271,.039,.148,.029)
    if name=='ecarlate':
        frames('bridge',5,[(-3.31,0,1.987,.468,.351),(-2.716,0,2.158,.514,.418),(-2.074,0,1.924,.363,.331)])
        mast(0,-2.785,2.896,.768)
        for s in [-1,1]:
            for k in range(6):
                box('bridge',0,s*.501,-3.059+.132*k,2.295,.113,.083,.256)
                box('bridge',3,s*.56,-3.059+.132*k,2.379,.019,.042,.023)

def insignia():
    for s,t in [(-1,'port'),(1,'starboard')]:
        for sign in (-1,1):
            # Layered brow, recessed rangefinders and a leading sacrificial shoe.
            for j in range(3):
                y=4.94+.242*j
                x=1.28-.398*(y-4.64)
                frames(t,1,[(y,s*x,sign*.877,.106,.315),(y+.214,s*(x-.087),sign*.858,.096,.292)],.32)
                for k in range(2):
                    box(t,0,s*(x+.074),y+.074,sign*(.758+k*.268),.086,.072,.077)
            for j in range(3):
                x=s*(.096+j*.182)
                box('gun',0,x,5.699,sign*.781,.159,.059,.685)
                box('gun',1,x,5.727,sign*.81,.147,.053,.545)
                box('gun',5,x,5.744,sign*.49,.134,.05,.063)
                box('gun',3,x,5.769,sign*.49,.044,.013,.021)
            for j in range(4):
                box(t,3,s*(1.536-.026*j),4.013+.089*j,sign*1.261,.047,.034,.019)
            for j in range(7):
                box('gun',5,s*.677,4.141+.223*j,.196*sign,.126,.162,.061)
            for j in range(9):
                y=-3.48+j*.439
                frames(t,5,[(y,s*1.343,sign*1.464,.196,.087),(y+.331,s*1.313,sign*1.472,.259,.126)],.37,False)
                box(t,2 if j==5 else 0,s*1.463,y+.204,sign*1.595,.092,.071,.019)
        for k in range(5):
            y=-3.371+k*.244
            box('bridge',5,s*.59,y,1.83,.237,.181,.336)
            box('bridge',3,s*.715,y,1.89,.019,.081,.022)

def command():
    # Deep axial slot with an armoured breech and narrow rails. The gun stays
    # with the central module while the cheeks separate in section view.
    frames('gun',1,[(1.62,0,0,1.151,.491),(2.369,0,0,1.439,.583),(3.711,0,0,1.411,.522),(4.013,0,0,1.209,.394)])
    for s,t in [(-1,'port'),(1,'starboard')]:
        for k in range(4):
            y=2.197+.422*k
            frames('gun',1,[(y,s*1.362,0,.096,.441),(y+.381,s*1.384,0,.098,.438)],.18)
            for sign in (-1,1):
                box('gun',0,s*1.479,y+.22,.321*sign,.022,.253,.057)
                box('gun',2,s*1.495,y+.143,.321*sign,.019,.058,.021)
        for sign in (-1,1):
            frames(t,1,[(3.614,s*1.234,.379*sign,.266,.221),(4.306,s*1.162,.342*sign,.273,.197),(5.586,s*.774,.31*sign,.177,.152)],.3)
            for j in range(8):
                box('gun',2 if j==1 else 5,s*.963,3.983+.183*j,sign*.156,.154,.093,.092)
            box('gun',3,s*1.188,4.013,.061*sign,.053,.043,.071)
        for k in range(7):
            y=-3.178+.427*k
            frames(t,5,[(y,s*1.536,.612,.205,.117),(y+.36,s*1.531,.641,.186,.166)],.3,False)
            box(t,0,s*1.742,y+.161,.664,.033,.179,.046)
        # Bridge buttresses and cable trunks.
        frames('bridge',5,[(-3.64,s*.421,1.619,.243,.315),(-3.145,s*.53,1.962,.224,.426),(-2.486,s*.555,1.913,.207,.344),(-1.338,s*.471,1.588,.204,.195)])
        for k in range(3):
            y=-3.098+.232*k
            pipe('bridge',5,(s*.492,y,2.383),(s*.907,y+.203,1.521),.053)
            pipe('bridge',2,(s*.548,y,2.264),(s*.937,y+.271,1.515),.019)
    x,y,z=0,-2.785,2.559
    frames('bridge',5,[(y-.642,x,z-.083,.447,.174),(y-.266,x,z+.044,.674,.207),(y+.392,x,z+.027,.662,.191),(y+.88,x,z-.238,.329,.127)])
    frames('bridge',0,[(y-.641,x,z+.17,.451,.084),(y-.318,x,z+.224,.682,.086),(y+.53,x,z+.218,.603,.078)])
    frames('bridge',5,[(y-.58,x,z+.286,.48,.07),(y-.207,x,z+.331,.71,.051),(y+.562,x,z+.306,.636,.062)])
    for s in [-1,1]:
        for k in range(8):
            box('bridge',3,x+s*(.683-k*.009),y-.279+.112*k,z+.232,.036,.058,.036)
        mast(x+s*.311,y-.12,z+.317,.427)
        for k in range(3):
            box('bridge',5,x+s*.691,y-.131+k*.198,z+.042,.122,.163,.173)

def profile(x,y,z):
    # Hold the red cheeks at full depth until the final chamfer of each jaw.
    nose=max(0,min(1,(y-4.9)/.84))
    shoulder=max(0,min(1,(y-.65)/3.2))
    beam=.817-.162*shoulder-.071*nose
    depth=.824+.138*shoulder+.097*nose
    return Vector((x*beam,y*1.092-.491*abs(abs(z)-.677)*nose,z*depth))

def form_cruiser():
    for s in (-1,1):
        # Solid bevel closing the two forward jaws.
        for k in (-1,1):
            frames('gun',1,[(5.254,s*.618,k*.792,.429,.601),
                           (5.616,s*.527,k*.769,.361,.572),
                           (5.788,s*.433,k*.721,.26,.289)],.27)
            for j in range(3):
                z=k*(.491+.204*j)
                box('gun',5,s*.691,5.719,z,.089,.08,.07)
    for vs,_ in parts.values():
        vs[:]=[profile(*p) for p in vs]
    for row in sockets[name]:
        p=Vector(row[1:4]);d=Vector(row[4:7])
        axis=(profile(*(p+d*.01))-profile(*p)).normalized()
        point=profile(*p)
        # Keep round bells, even where the support plate is swept or tapered.
        # The same final exit coordinates drive the exhaust shader.
        r=row[7]*.974
        point.x+=.028 if point.x>0 else -.028
        bell(row[0],point,axis,r)
        row[1:]=[round(c,5) for c in (*point,*axis,r)]

def machinery():
    for x,y,z,r in engines:
        if name in ('ecarlate','ecarlate-b'):
            # Projecting, stepped skirt with exposed bolted seams.
            for k in range(3):
                q=y-.378+.134*k
                lathe('engine',5 if k!=1 else 0,(x,q,z),(0,1,0),
                      [(0,r*.976),(.031,r*1.004),(.124,r*.967),(.159,r*.945),(.159,r*.862),(0,r*.878)],24,False)
            for k in range(12):
                a=tau*k/12
                pipe('engine',5,(x+r*cos(a),y-.345,z+r*sin(a)),(x+r*.98*cos(a),y+.081,z+r*.98*sin(a)),.015)
        # Segmented inner heat shield, fuel manifolds and injector ring.
        for j in range(12):
            a=tau*j/12
            loops=[]
            for l,w in [(.03,.89),(.34,.779),(.91,.462)]:
                loops.append([(x+r*(w+dw)*cos(a+da),y+l*r,z+r*(w+dw)*sin(a+da))
                    for dw,da in [(0,-.239),(0,.239),(-.048,.239),(-.048,-.239)]])
            surface('engine',2 if j%4==0 else 5,loops)
        for k in range(2):
            lathe('engine',2 if k else 0,(x,y+.933*r,z),(0,1,0),
                [(0,r*(.492-.094*k)),(.04*r,r*(.418-.091*k))],24,False)
    for s,t in [(-1,'port'),(1,'starboard')]:
        # Service lighting behind the armor lips and radiator crossbeams.
        for k in range(4):
            y=-3.091+k*.99
            box(t,0,s*1.368,y+.39,0,.134,.627,.767)
            for j in range(9):
                pipe(t,2,(s*1.446,y+.064*j,-.362),(s*1.446,y+.141+.064*j,.361),.016)
            for sign in [-1,1]:
                for j in range(3):box(t,3,s*1.539,y+.089+j*.106,sign*.428,.056,.046,.026)
            pipe(t,5,(s*1.515,y-.068,-.421),(s*1.515,y+.21,.421),.048)
        for sign in (-1,1):
            for y in (-.451,.47):
                for k in (-1,1):
                    lathe(t,5,(s*(1.723+.088*k),y,sign*1.109),(0,1,0),
                        [(.29,.081),(.38,.083),(.41,.058),(.53,.053)],10,False)
                box(t,0,s*1.872,y-.081,sign*1.224,.052,.12,.042)
                pipe(t,2,(s*1.894,y-.136,sign*1.046),(s*1.894,y+.127,sign*1.046),.014)
            for k in range(3):
                y=-3.736+.51*k
                frames(t,5,[(y,s*1.367,sign*.912,.226,.504),(y+.397,s*1.523,sign*.955,.302,.493)],.34,False)
                for j in range(4):box(t,0,s*1.818,y+.356,sign*(.783+j*.106),.048,.085,.044)
                box(t,3,s*1.835,y+.381,sign*1.246,.027,.07,.029)
            for k in range(4):
                y=1.49+.379*k
                box(t,0,s*1.255,y,sign*1.572,.283,.316,.083)
                for j in range(5):box(t,5,s*1.255,y-.103+j*.051,sign*1.632,.276,.029,.064)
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

def fittings():
    # Thermal expansion gaps in the ceramic stator, with offset inner seams.
    for x,y,z,r in engines:
        for j in range(12):
            a=tau*(j+.5)/12
            def wall(angle,q,h):return x+r*q*cos(angle),y+r*h,z+r*q*sin(angle)
            pipe('engine',0,wall(a,.842,.061),wall(a,.411,.928),r*.026)
            pipe('engine',2,wall(a+.07,.845,.084),wall(a+.07,.709,.325),r*.013)
            lathe('engine',5,wall(a,.962,-.015),(0,1,0),[(0,r*.036),(.077*r,r*.037)],6)
    for s,t in [(-1,'port'),(1,'starboard')]:
        # The upper and lower housings have visible bearing caps, hydraulic
        # hoses and cable bridges across the two return ducts.
        for sign in [-1,1]:
            for y in (-.451,.47):
                service_port(t,(s*1.907,y-.056,sign*1.102),(s,0,0),.093)
                for k in range(2):
                    z=sign*(1.003+.138*k)
                    pipe(t,2,(s*1.567,y-.364,z),(s*1.834,y-.264,z),.018)
                    pipe(t,2,(s*1.834,y-.264,z),(s*1.864,y-.114,z),.018)
            for y in [-3.34,-2.856,-2.371]:
                service_port(t,(s*1.813,y,sign*.948),(s,0,0),.128)
            for j in range(6):
                y=.986+j*.399
                box(t,5,s*.682,y,sign*1.724,.191,.262,.074)
                box(t,0,s*.69,y,sign*1.765,.114,.179,.037)
                for k in range(2):
                    box(t,2,s*.695,y-.042+.084*k,sign*1.784,.094,.027,.014)
            for j in range(5):
                y=1.84+j*.379
                box(t,0,s*1.584,y,sign*.585,.042,.237,.066)
                box(t,2,s*1.612,y,sign*.588,.017,.103,.015)

def second_series(variant):
    """Numbered rail cruisers. Hull stations in Y, half-beam, top and bottom."""
    low=variant=='b'
    fan=variant=='c'
    stations={
        'a':[(-4.75,.618,.974,-.977),(-3.39,.908,1.119,-1.03),(-1.88,.89,1.039,-1.009),
             (1.34,.813,1.13,-1.188),(3.13,.755,1.436,-1.456),(5.96,.454,1.866,-2.015)],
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
                armour(1 if not low else 5,y,y+.827,-.691,.066,.15,.187,.116)
                for k in range(3):
                    box(t,0,*point(y+.636,s,.191+k*.147,.226),.038,.089,.057)
                for k in range(2):
                    box(t,2,*point(y+.227+k*.128,s,-.47,.172),.056,.05,.043)
            armour(1,2.693,4.79,.069,.655,.276,.157,.087)
            if not low:
                armour(4,2.815,3.817,-.857,-.603,.192,.25,.338)
                armour(5,2.164,3.179,-.725,-.237,.234,.21,.451)
                armour(1,1.942,3.019,.043,.643,.292,.136,-.26)
                for j in range(3):
                    q=3.206+j*.794
                    armour(1,q,q+.772,-.561,.011,.217,.108,.166)
            else:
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
                start=(.592 if low else -2.597)+k*.373
                armour(4,start,start+.35,-.121 if low else .13,.792,.36,.158,.248)
            for j in range(4):
                y=2.258+j*.856
                armour(1,y,y+.792,.706,.833,-.014,.158,.071)
                for k in range(2):
                    q=y+.244+.197*k
                    box(t,0,*point(q,s,.624,.235),.018,.126,.038)
                    box(t,2,*point(q,s,.624,.249),.017,.046,.017)
            if low:
                armour(5,2.351,5.641,-.656,-.118,.215,.247,.28)
                armour(0,2.394,4.677,-.101,.065,.258,.169,.112)
                for k in range(13):
                    q=2.544+.154*k
                    box(t,2,*point(q,s,-.041,.272),.024,.029,.063)
                frames(t,5,[(-2.51,.839*s,-.6,.274,.298),(-1.716,.896*s,-.904,.29,.514),
                             (.071,.821*s,-.867,.328,.408),(.831,.723*s,-.696,.223,.201)])
            else:
                for k in range(3):
                    y=-1.173+k*.955
                    frames(t,5,[(y,.513*s,-.853,.269,.211),(y+.654,.561*s,-.965,.324,.22),
                                (y+.904,.573*s,-.872,.237,.147)],.34,False)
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
        label(t,4,0,3.681,.981 if fan else .354 if low else .483,
              .646 if fan else .592 if low else .791,'0'+str('abc'.index(variant)+1),s)
        vertices=parts[(t,4,False)][0]
        for j in range(start,len(vertices)):
            _,y,z=vertices[j]
            vertices[j]=(s*(at(y)[0]+(.293 if fan else .307)),y,z)
        for k in [-1,1]:
            # Twin vertical pockets with a recessed reaction bell and brass lock.
            z=.187*k if not low else .185*k
            armour(0,4.963,5.619,z-.094,z+.094,.251,.148)
            for j in range(1 if variant=="a" else 2):
                y=5.272 if variant=="a" else 5.164+j*.274
                p=point(y,s,z,.314)
                r=.132 if fan else .101 if low else .124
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
        y=-3.507 if low else -3.246
        h=2.238 if low else 1.913
        frames('bridge',5,[(y-.812,0,1.075,.652,.339),(y-.38,0,h*.732,.751,h*.281),
                             (y+.385,0,h*.735,.694,h*.255),(y+1.151,0,1.172,.533,.368),
                             (y+2.572,0,1.048,.302,.154)])
        if low:
            bridge(0,y+.254,h,.782)
            frames('bridge',5,[(y-.68,0,1.647,.796,.213),(y+.417,0,1.759,.833,.265),(y+1.407,0,1.723,.66,.095)])
        else:
            frames('bridge',5,[(-2.814,0,1.275,.649,.323),(-2.008,0,1.436,.732,.264),(-1.531,0,1.364,.674,.299),(-.923,0,1.103,.51,.147)])
            bridge(0,y,h,.491)
            turret('gun',0,-1.804,1.697,.174)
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
        return Vector((x,y+f*z*(.394 if low else .241 if fan else -.064),z))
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
        elif name.startswith('ecarlate-ii-'):
            second_series(name[-1])
        elif name=='ecarlate-b':dock_cruiser()
        elif name=='ecarlate-c':lance()
        else:
            cruiser()
            plating()
            mechanics()
            insignia()
            command()
            machinery()
            fittings()
            form_cruiser()
        export(name)
    (out/'nozzles.js').write_text('// Generated by models/sillage/series.py. Local exit points, directions and radii.\nexport const nozzles='+json.dumps(sockets,indent=1)+'\n')
