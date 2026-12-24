"""Variable section armour with individually machined recesses."""
from epures import shapes,ring
from series import surface,drive,pipe,box,lathe
from math import sin,cos,tau
k=9/790
def p(x,q,z):return x*k,(395-q)*k,z*k
def mix(a,b,u):return tuple(x+(y-x)*u for x,y in zip(a,b))
def block(t,m,x,q,z,w,d,h):box(t,m,*p(x,q,z),w*k,d*k,h*k)
def build(cargo=False):
    for n,(rows,color) in enumerate(shapes(cargo)):
        if rows[-1][0]==790:continue
        tag='hull:'+(['Longeron','Châssis','Citerne A','Citerne B','Citerne C','Citerne D','Poste'][n] if cargo else ['Quille','Verrière','Bâbord','Suspension G','Tribord','Suspension D'][n])
        def course(row,g=0):
            q,x,z,w,h=row
            return [p(a,b,c) for b,a,c in ring((q,x,z,w+g,h+g))]
        surface(tag,0,[course(r,-.85) for r in rows],bevel=True)
        for j,(a,b) in enumerate(zip(rows,rows[1:])):
            count=max(1,round((b[0]-a[0])/(44 if n==0 else 56)))
            for l in range(count):
                u,v=[mix(a,b,(l+i)/count) for i in (.009,.991)]
                A,B=course(u),course(v)
                for side in range(8):
                    m=color
                    if side in (0,7,1) and not cargo:m=0 if n!=1 else 1
                    if (side+j+l*3)%9==2 and color==1:m=5
                    slot=side in (2,6) and (u[0]>270 or n==1) or side==4 and j>0 and l%3==1
                    if cargo and 2<=n<=5:slot=side in (2,4,6,0) and j==1
                    def patch(lo,hi,left,right,g,h,mat,bevel=False):
                        def edge(t,r):
                            e=course(mix(u,v,t),r)
                            return [mix(e[side-1],e[side],f) for f in (left,right)]
                        surface(tag,mat,[edge(t,g)+edge(t,h)[::-1] for t in (lo,hi)],bevel=bevel)
                    if not slot:
                        patch(0,1,.003,.997,-1.2,.7,m,True)
                        if (j+l+side)%3==1:
                            patch(.13,.5,.15,.19,.68,1.1,2)
                            patch(.13,.17,.22,.33,.68,1.1,4)
                        continue
                    for a0,b0 in [(0,.25),(.75,1)]:patch(0,1,a0,b0,-1.2,2,m,True)
                    for a0,b0 in [(0,.12),(.88,1)]:patch(a0,b0,.25,.75,-1.2,2,m)
                    patch(.12,.88,.25,.75,-1,0,0)
                    for z in range(8):
                        t=.15+z*.09
                        patch(t,t+.036,.31,.69,-.1,.94,5 if z!=1 else 2)
                    patch(.15,.43,.255,.30,0,.4,3)
    x=-46 if cargo else 0
    drive(*p(x,790,0),35*k)
    for i in range(24):
        a=tau*i/24
        pipe('engine',5,p(x+33*cos(a),736,33*sin(a)),p(x+39*cos(a),761,39*sin(a)),.86*k)
    for s in (-1,1):
        if cargo:
            for i in range(5):
                q=145+i*119
                for z in (-1,1):
                    pipe('hull:Berceaux',5,p(2,q,z*18),p(148,q,z*43),3*k)
                    for a in range(3):
                        block('hull:Verrous',2,14+a*62,q,z*(20+a*11),10,11,9)
                for j in range(2):
                    pipe('hull:Conduites',2,p(-73,186,s*(14+j*6)),p(-73,610,s*(14+j*6)),2*k)
                block('hull:Verrous',0,144,q,s*23,10,12,39)
                block('hull:Verrous',3,150,q,s*23,2,6,4)
            for i in range(6):block('hull:Pont',0,-76+i*12,68,54,10,10,9)
            block('hull:Pont',3,-46,64,55,67,2,2)
        else:
            t='hull:Échangeurs'
            for i in range(33):
                q=391+i*8
                x=s*(48+i*.63)
                block(t,0,x,q,0,16,6,51)
                block(t,2,x,q,0,11,2,53)
            for j in (-1,1):
                pipe(t,5,p(s*49,389,j*24),p(s*70,647,j*24),2*k)
                for i in range(4):
                    a=p(s*(78+i*10),659,j*9)
                    lathe(t,5,a,(0,-1,0),[(0,5*k),(9*k,5*k),(10*k,4*k),(k,3*k)],12,False)
            for i in range(3):
                x=s*(22+7*i)
                block('hull:Optique',0,x,505,52,6,68,6)
                block('hull:Optique',3,x,500,55,2,24,1)
            block('hull:Balise',3,s*132,773,-17,6,5,4)
def palan():build(True)
