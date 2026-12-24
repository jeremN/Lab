"""Surfaces de tête et de main. Unités dans le repère du patron avant ajustement."""
from mathutils.bvhtree import BVHTree

def sculpt(pose):
    # Le profil définit la mandibule, le maxillaire et la voûte crânienne.
    profile=[(3.77,.028,-.285,-.177),(3.796,.118,-.334,-.103),
             (3.85,.218,-.373,.017),(3.92,.309,-.399,.131),
             (4.02,.413,-.407,.295),(4.112,.465,-.416,.383),
             (4.24,.487,-.425,.445),(4.39,.499,-.442,.479),
             (4.57,.476,-.398,.49),(4.75,.368,-.287,.391),
             (4.86,.132,-.104,.218)]
    if not rune:
        profile[1:6]=[(3.796,.088,-.348,-.113),(3.85,.188,-.386,.015),
                      (3.92,.293,-.413,.132),(4.02,.405,-.424,.29),
                      (4.112,.463,-.421,.38)]
    rows=[]
    for j in range(len(profile)-1):
        for i in range(5):
            t=i/5
            def cubic(k):
                a,b,c,d=[profile[min(len(profile)-1,max(0,j+q))][k] for q in (-1,0,1,2)]
                return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*b-a-3*c+d)))
            z,w,front,back=map(cubic,range(4))
            jaw=[0,0,.009,.056,.073][pose]*max(0,min(1,(4.04-z)/.20))
            if rune:w*=1+.057*exp(-((z-4.02)/.21)**2)
            rows.append((z-jaw,0,(front+back)*.5,w,(back-front)*.5))
    if rune:o=loft(rows,skin,72)
    else:
        # Resserrer les quadrilatères côté visage. Les rangs de la
        # paupière suivent la courbe de l'orbite et le sourire.
        vs=[];fs=[]
        for i,(z,_,y,w,d) in enumerate(rows):
            for j in range(80):
                a=tau*j/80
                a-=.39*sin(a)
                x=w*sin(a)
                lift=.028*exp(-((abs(x)-.213)/.113)**2-((z-4.25)/.076)**2)
                lift-=.018*exp(-((abs(x)-.213)/.11)**2-((z-4.105)/.07)**2)
                if pose==4:lift+=.023*exp(-((abs(x)-.15)/.084)**2-((z-3.98)/.09)**2)
                vs.append((x,y-d*cos(a),z+lift*max(0,cos(a))))
                k=i*80+j;l=i*80+(j+1)%80
                if i:fs.append([k-80,l-80,l,k])
        fs+=[list(reversed(range(80))),list(range(len(vs)-80,len(vs)))]
        o=obj(mesh('Mica • mandibule et orbites',vs,fs,skin,True))
    o['pose']=pose
    o['face']=1
    for v in o.data.vertices:
        x,y,z=v.co
        if y>-.1:continue
        def spot(u,h,rx,rz):
            return exp(-((abs(x)-u)/rx)**2-((z-h)/rz)**2)
        # Creux orbitaires, arcade sourcilière, pommettes et arête nasale.
        v.co.y+=(.023*spot(.21,4.188,.141,.072)
                 -.018*spot(.21,4.303,.18,.052)
                 -(.035 if pose==4 else .022)*spot(.254,4.076,.12,.099)
                 -.041*spot(0,4.143,.047,.142)
                 -(.067 if rune else .079)*spot(0,4.072,.053,.036)
                 -.017*spot(.045,4.052,.033,.019)
                 -.022*spot(0,3.966,.106,.019)
                 -.018*spot(0,3.929,.095,.023)
                 -.016*spot(0,3.831,.109,.04))*min(1,(-y-.1)*6)
    o.data.update()
    return BVHTree.FromPolygons([v.co for v in o.data.vertices],[tuple(f.vertices) for f in o.data.polygons])

def glove(s):
    start=set(sc.objects)
    # Paume, éminence du pouce et sangle du poignet.
    loft([(2.073,s*.75,-.186,.097,.049),(2.106,s*.749,-.186,.119,.066),
          (2.19,s*.742,-.159,.115,.084),(2.27,s*.746,-.142,.092,.068),
          (2.338,s*.751,-.128,.104,.088)],night,20)
    band(2.277,s*.747,-.142,.111,.089,.036,charcoal,20)
    box(s*.748,-.224,2.266,.072,.012,.026,bronze)
    for i in range(4):
        x=.666+i*.056
        l=[.175,.196,.181,.144][i]
        r=[.026,.028,.026,.022][i]
        y=-.181-.022*sin(i*.88)
        z=2.114-.014*abs(i-1)
        def finger(t):
            curl=(.04+.018*i)*max(0,t)**2.25
            return z-l*t,s*(x+(i-1.6)*.012*t-.016*t*t),y+curl
        loft([(*finger(t),r*k,r*k*1.14) for t,k in [( .29,1.14),(.09,1.22),(-.21,1.18)]],night,12)
        loft([(*finger(t),r*k,r*k) for t,k in [(1,.19),(.975,.67),(.918,.83),(.78,.89),(.73,.82),(.61,.91),(.52,1.01),(.412,.94),(.25,1.02)]],skin,12)
        for t in [.51,.745]:
            h,u,v=finger(t)
            bar((u-r*.53,v-r*.92,h),(u+r*.53,v-r*.92,h+.002),.0016,'cc8e7c')
        h,u,v=finger(.87)
        nail=dot(u,v-r*.82,h,.014,.004,.014,'ffd7bf')
        nail.rotation_euler.x=-.61
    loft([(2.128,s*.615,-.193,.036,.039),(2.17,s*.649,-.184,.054,.056),
          (2.25,s*.712,-.151,.048,.048)],night,14)
    loft([(2.016,s*.592,-.18,.008,.01),(2.024,s*.59,-.18,.024,.023),
          (2.069,s*.591,-.206,.031,.029),(2.097,s*.597,-.208,.034,.033),
          (2.15,s*.63,-.19,.038,.038)],skin,14)
    for o in set(sc.objects)-start:o['hand']=s
