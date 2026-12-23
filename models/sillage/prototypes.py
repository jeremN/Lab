"""Hangar-only ships. Distances in drawing stations, +Y toward the bow."""
from math import sin,cos,tau
from series import surface,frames,box,lathe,pipe,drive,turret,mast,truss

def carrier():
    k=13/840
    def p(x,q,z):return (x*k,(420-q)*k,z*k)
    def plate(t,m,x,q,z,w,d,h):box(t,m,*p(x,q,z),w*k,d*k,h*k)
    def slab(t,m,rows,cut=.29,bevel=True):
        frames(t,m,[((420-q)*k,x*k,z*k,w*k,h*k) for q,x,z,w,h in rows],cut,bevel)
    def tube(t,m,a,b,r):pipe(t,m,p(*a),p(*b),k*r)
    def strip(t,m,outline,z,h):
        surface(t,m,[[p(x,q,l) for x,q in outline] for l in (z,z+h)],bevel=h>2)
    for s,t in ((-1,'Bâbord'),(1,'Tribord')):
        prow='hull:'+t
        # The tips fork above and below a continuous open approach.
        for v in (-1,1):
            rows=[(0,66,33,8,6),(78,78,33,29,12),(147,85,34,41,20),
                  (177,86,34,43,21),(247,89,34,45,24),(300,87,34,53,24)]
            for j,(a,b) in enumerate(zip(rows,rows[1:])):
                slab(prow,1 if j==2 else 4,[(q,s*x,v*z,w,h) for q,x,z,w,h in (a,b)])
            plate(prow,3,s*66,0,v*33,7,1,6)
            slab(prow,5,[(79,s*82,v*19,28,5),(100,s*86,v*13,33,8),(301,s*87,v*10,49,9)])
            for q in (105,203,231):
                plate(prow,0,s*92,q,v*(50 if q<150 else 57),24,13,3)
                for i in range(4):plate(prow,5,s*92,q-5+i*3,v*(52 if q<150 else 59),22,1,2)
        slab(prow,0,[(95,s*86,0,33,21),(279,s*89,0,43,21),(323,s*86,0,47,18)])
        # Service tunnel. Two launch galleries per side with real clear openings.
        bay='hull:Hangars '+t
        plate(bay,0,s*84,489,0,17,396,103)
        for z in (-50,0,50):
            slab(bay,4,[(278,s*88,z,45,9),(321,s*87,z,52,10),(651,s*87,z,52,9),(697,s*87,z,47,9)])
            for side in (-1,1):
                tube(bay,2,(s*(87+side*49),319,z+8),(s*(87+side*49),660,z+8),1)
        for q in (304,423,528,647):
            slab(bay,5,[(q-7,s*87,0,48,53),(q+7,s*87,0,48,53)],.09)
            for x in (38,136):
                plate(bay,0,s*x,q,0,5,11,72)
                for z in (-25,25):plate(bay,3,s*x,q,z,6,3,7)
        for v in (-1,1):
            for q in range(321,644,16):
                plate(bay,5,s*85,q,v*25,25,4,32)
                for x in (48,125):
                    plate(bay,3,s*x,q,v*39,8,3,2)
                    plate(bay,2,s*x,q,v*11,9,2,1)
            for q in (357,474,590):
                for x in (61,110):
                    slab(bay,1,[(q-19,s*x,v*25-9,3,3),(q,s*x,v*25-6,9,6),(q+12,s*x,v*25-6,8,5)])
                    plate(bay,3,s*x,q-3,v*25,5,6,1)
        deck='hull:Piste '+t
        strip(deck,5,[(s*x,q) for x,q in ((49,298),(76,251),(106,251),(126,303),(126,650),(49,650))],56,6)
        for q in range(318,632,34):
            plate(deck,4,s*87,q,62.5,2,26,1)
            for x in (51,123):plate(deck,3,s*x,q,63,2,5,1)
        for q in (296,315,553,574,595):
            strip(deck,4,[(s*x,q+d) for x,d in ((58,0),(116,37),(116,43),(58,6))],62,1)
        for q in range(324,642,38):
            plate(deck,5,s*87,q,-61,81,35,5)
            plate(deck,0,s*69,q,-64,21,24,2)
            for j in range(5):plate(deck,2,s*69,q-9+j*4,-65,17,1,2)
        crane='hull:Grue '+t
        a=p(s*132,566,71);b=p(s*143,512,83)
        truss(crane,a,b,p(s*132,566,79),p(s*143,512,87),k,8)
        plate(crane,2,s*132,566,66,9,9,19)
        tube(crane,2,(s*143,512,83),(s*143,512,53),.8)
        plate(crane,2,s*143,512,52,3,4,5)
        for q in (331,425,530,650):
            turret('gun',*p(s*36,q,58),9*k)
        for q,m,w in ((651,4,57),(691,5,57),(710,5,59),(731,4,54),(758,0,49)):
            slab(prow,m,[(q,s*88,0,w,60),(q+34,s*88,0,w,57)])
        for q in (677,715,748):
            slab(prow,5,[(q-10,s*137,0,9,47),(q,s*137,0,12,52),(q+9,s*137,0,9,47)])
            for v in (-1,1):
                plate(prow,0,s*149,q,27*v,2,14,24)
                for j in range(5):plate(prow,2,s*150,q,27*v-8+4*j,2,12,1.3)
                plate(prow,3,s*149,q,8*v,2,6,2)
            plate(prow,4,s*117,q,61,24,17,7)
        for q in (129,212,261):
            w={129:123,212:132,261:138}[q]
            for v in (-1,1):
                plate(prow,5,s*w,q,31*v,4,22,17)
                plate(prow,0,s*(w+2),q,31*v,2,16,11)
                for j in range(3):plate(prow,2,s*(w+3),q,31*v+3*j-3,2,13,1)
        for v in (-1,1):
            for i in range(16):
                a=tau*i/16
                tube('engine',5,(s*88+30*cos(a),770,v*30+30*sin(a)),
                     (s*88+26*cos(a),824,v*30+26*sin(a)),1.2)
            drive(*p(s*88,840,v*30),24*k)
            for q,m,r in ((767,5,29),(781,1,28),(791,4,27),(808,4,26)):
                lathe('engine',m,p(s*88,q,v*30),(0,-1,0),[(a*k,b*k) for a,b in
                      ((0,r-2),(2,r),(14,r),(16,r-2))],20,False)
    for q in (414,571,678,730):
        plate('hull',5,0,q,21,102,24,20)
        truss('hull',p(-41,q-13,13),p(41,q-13,13),p(-41,q-13,29),p(41,q-13,29),1.6*k,8)
    slab('hull',0,[(410,0,22,12,8),(627,0,22,11,9),(730,0,22,35,17)])
    for q in range(437,613,18):plate('hull',4,0,q,32,19,14,4)
    for i,(a,b,w,z) in enumerate(((581,751,40,44),(623,737,36,68),(654,725,28,92),(670,720,22,112))):
        slab('bridge',4,[(a,0,z-6,w*.6,8),(a+22,0,z,w,15),(b,0,z,w,15)])
        plate('bridge',0,0,(a+b)/2+5,z+8,2*w+4,b-a-9,8)
        for s in (-1,1):
            for q in range(a+18,b-3,6):plate('bridge',3,s*(w+2),q,z+8,2,3,3)
        plate('bridge',5,0,(a+b)/2+4,z+14,2*w+9,b-a-6,6)
    mast(*p(0,707,127),41*k)

def crescent():
    """Vesper. Plan coordinates relative to the tip, ring at station 505."""
    k=9/790
    def p(x,q,z):return (x*k,(395-q)*k,z*k)
    def rod(t,m,a,b,r):pipe(t,m,p(*a),p(*b),k*r)
    def slab(t,m,x,q,z,w,d,h):box(t,m,*p(x,q,z),w*k,d*k,h*k)
    def polar(a,r,z):return (r*cos(a),505+r*sin(a),z)
    def arc(t,m,a,b,n,section):
        surface(t,m,[[p(*polar(a+(b-a)*i/n,r,z)) for r,z in section] for i in range(n+1)])
    for v in (-1,1):
        collar='hull:Couronne '+str(v)
        for i in range(24):
            a=i*tau/24;b=(i+1)*tau/24
            arc(collar,0,a,b,4,[(70,0),(110,0),(110,31*v),(103,43*v),(72,43*v),(70,35*v)])
            for r in (73,96):
                arc(collar,2,a+.004,b-.004,4,[(r,41*v),(r+11,41*v),(r+9,48*v),(r,48*v)])
            for j in range(3):
                start=a+j*tau/72
                arc(collar,3,start+.004,start+.081,2,[(86,42*v),(93,42*v),(93,45*v),(86,45*v)])
                arc(collar,3,start+.003,start+.082,2,[(108,15*v),(112,15*v),(112,22*v),(108,22*v)])
            arc(collar,2,a+.005,b-.005,4,[(109,26*v),(114,26*v),(114,33*v),(109,36*v)])
            arc(collar,5,a+.01,b-.01,4,[(109,2*v),(117,2*v),(117,12*v),(109,12*v)])
    for i in range(4):
        t='hull:Suspension '+str(i)
        def local(r,x,z):
            a=tau*i/4
            return r*cos(a)-x*sin(a),505+r*sin(a)+x*cos(a),z
        for v in (-1,1):
            surface(t,5,[[p(*local(r,x*w,v*(z+y*h))) for x,y in
                   ((-1,-1),(1,-1),(1,1),(-1,1))] for r,w,z,h in
                   ((69,6,45,5),(100,10,49,7),(119,14,43,9),(138,12,23,11),(152,9,10,10))],bevel=True)
            for x in (-5,5):
                rod(t,2,local(77,x,v*51),local(111,x,v*56),1.6)
                rod(t,0,local(117,x,v*50),local(141,x,v*26),3)
            rod(t,3,local(91,0,v*56),local(105,0,v*57),1.3)
        rod(t,5,local(137,0,-29),local(137,0,29),10)
    # Interpolate chord sections, leaving room for the suspended torus.
    stations=[(0,12,13,1),(70,30,40,6),(154,45,76,13),(251,52,117,19),
              (310,51,140,23),(353,43,155,25),(377,29,162,25),
              (392,56,166,25),(424,96,175,26),(462,118,181,24),(505,126,183,23),
              (548,118,181,22),(590,96,176,21),(620,59,171,20),(639,33,166,20),
              (666,53,158,20),(718,81,149,20),(739,91,142,17)]
    for q in (368,642):slab('hull',5,0,q,0,99,16,19)
    for s in (-1,1):
        wing='hull:Aile '+str(s)
        def pt(row,f,h):return p(s*(row[1]+(row[2]-row[1])*f),row[0],h*row[3])
        surface(wing,0,[[pt(row,f,h) for f,h in ((0,-.32),(.28,-.85),(.69,-.8),
            (1,-.13),(1,.13),(.69,.8),(.28,.85),(0,.32))] for row in stations])
        for v in (-1,1):
            for j,(a,b) in enumerate(zip(stations,stations[1:])):
                for l,r,hl,hr in ((.02,.38,.36,1),(.38,.72,1,.87),(.72,1,.87,.15)):
                    def seam(f):
                        return [(a[i]+(b[i]-a[i])*f) for i in range(4)]
                    surface(wing,5 if j in (2,4,7,10,14) and l>.37 else 1,
                        [[pt(seam(d),l,v*(hl+h)),pt(seam(d+.15),r,v*(hr+h)),
                          pt(seam(d+.15),r,v*(hr+h+.17)),pt(seam(d),l,v*(hl+h+.17))]
                          for d,h in ((0,-.1),(.84,-.1))],bevel=j>2)
            for path in ([(54,246,8),(58,303,13),(50,350,13),(39,380,6)],
                         [(152,513,21),(170,567,16),(164,611,15),(136,677,17),(127,704,12)]):
                for a,b in zip(path,path[1:]):
                    rod(wing,2,(a[0]*s,a[1],a[2]*v),(b[0]*s,b[1],b[2]*v),2)
        for row in stations[2:-2]:
            q,inner,outer,h=row
            slab(wing,5,s*outer,q,0,4,11,7)
            slab(wing,3,s*(outer+2),q,0,1.3,7,2)
        drive(*p(s*117,784,0),21*k)
        slab('engine',5,s*142,757,0,17,60,14)
        for q in (748,766,784):
            x=s*(150-(q-748)*.15)
            for v in (-1,1):
                surface('engine:Ailettes',5,[[p(x+dx,q+d,z*v) for dx,d in
                    ((-3,-6),(3,-6),(3,6),(-3,6))] for z in (0,61)],bevel=True)
                rod('engine',2,(x,q-6,9*v),(x,q-6,56*v),1)
        for q in (692,711,734):
            slab(wing,5,s*116,q,0,50,12,43)
            slab(wing,2,s*116,q,22,32,5,2)
