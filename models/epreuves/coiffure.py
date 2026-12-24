"""Coiffure de Mica. Section elliptique orientée le long d'une courbe,
avec filet sombre sur le bord et reflet effilé sur la crête."""
def lock(points,width,color,front=(0,-1,0),thickness=.42,draw=True):
    a,b1,c,d=map(Vector,points)
    def frame(t):
        u=1-t
        centre=a*u**3+3*b1*t*u*u+3*c*t*t*u+d*t**3
        axis=((b1-a)*u*u+2*(c-b1)*u*t+(d-c)*t*t).normalized()
        across=Vector(front).cross(axis).normalized()
        out=axis.cross(across)
        w=width*(.008+(.32+.68*sin(pi*t)**.6)*(1-t**3)**.83)
        return centre,across*w,out*(thickness*w)
    def sweep(lo,hi,n,m,offset,size,col):
        vs=[];fs=[]
        for i in range(n+1):
            t=lo+(hi-lo)*i/n
            p,right,up=frame(t)
            for j in range(m):
                angle=tau*j/m
                if offset is None:
                    v=p+cos(angle)*right+sin(angle)*up
                else:
                    r=.001+size*sin(pi*i/n)**.62
                    v=p+(offset+r*cos(angle))*right+(sqrt(1-offset**2)+.04+r*sin(angle))*up
                vs.append(v)
                k=i*m+j;l=i*m+(j+1)%m
                if i:fs.append([k-m,l-m,l,k])
        obj(mesh('Mèche' if offset is None else 'Encrage',vs,fs,col,True))
    sweep(0,1,16 if draw else 10,10 if draw else 6,None,1,color)
    if draw:
        sweep(.06,.983,14,4,-.92,.036,'723742')
        sweep(.21,.72,9,4,.34,.047,'ffe5a7')

dot(0,.154,4.329,.555,.46,.619,hair,3)
dot(0,.034,4.674,.534,.43,.305,hair,3)
for j in range(19):
    a=pi*.46+j*pi*1.08/18
    x,y=sin(a),-cos(a)
    h=3.79+.095*sin(j*4.8)
    lock([(.17*x,.15*y,4.91),(.74*x,.77*y,4.55),(.49*x,.56*y,h+.21),
          (.77*x+.103*cos(j),.75*y,h-.061)],.146,'ffa366' if j%3 else hair,(x,y,0))
for s in (-1,1):
    # Torsades obliques sur le chignon
    dot(s*.449,.164,4.81,.223,.223,.217,hair,3)
    for j in range(10):
        a=tau*j/10
        x,y=sin(a),cos(a)
        lock([(s*.423,.16,4.998),(s*.45+.32*x,.15+.32*y,5.118),
              (s*.464+.316*sin(a+.84),.16+.316*cos(a+.84),4.604),
              (s*.437,.145,4.62)],.116,['ffb161','ffcd82','efa160'][j%3],(x,y,0))
    for j in range(2):
        lock([(s*.54,.15,4.765),(s*(.87+.28*j),.34,4.52+j*.28),
              (s*(.87+.31*j),.59,4.05-.21*j+.24*s),(s*(1.22+.18*j),.52,4.02+.27*j+.22*s)],
             .064,charcoal,thickness=.19,draw=False)
    for j in range(4):
        lock([(s*.18,-.21,4.93),(s*(.58+.08*j),-.436,4.73),
              (s*(.41+.043*j),-.393,4.10),(s*(.39+.106*j+.12*s),-.374+j*.049,3.86-.048*j+.07*s)],
              .077,['ffc581','ffb574','ffc478','f89b60'][j])
    for j in range(3):
        lock([(s*.28,-.21,4.85),(s*(.89-.17*j),-.59,4.67),
              (s*(.45+.17*j),-.399,4.06),(s*(.78-.18*j),-.376,3.91+.036*j)],
              [.009,.014,.006][j],['a95340','ffcd90','9d4534'][j],draw=False)
# Frange décentrée, boucles et contre-mèches
for j,(x,z,bend,w) in enumerate([(-.52,4.13,-.09,.092),(-.39,4.36,-.09,.122),(-.193,4.287,.118,.089),(-.021,4.327,.095,.102),(.105,4.241,-.251,.113),(.315,4.397,-.228,.115),(.383,4.326,-.107,.11),(.528,4.08,-.212,.091)]):
    pts=[(-.069+.35*x,-.128,4.988),(.78*x-.058,-.608+x*x*.48,4.898),
         (x+bend,-.566+x*x*.505,4.54),(x,-.471+x*x*.477,z)]
    lock(pts,w,['ffbc74','ffca83','ffb571'][j%3])
    q=[Vector(p) for p in pts]
    q[2].y-=.061;q[2].x+=.038;q[3].x+=.046;q[3].z-=.044
    lock(q,.008,'ac533b',draw=False)
lock([(-.06,-.154,4.941),(-.259,-.17,5.277),(.217,-.165,5.302),(.176,-.165,5.09)],.028,hair)
