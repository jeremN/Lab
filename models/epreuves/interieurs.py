"""blender -b -t 4 --python-exit-code 1 -P models/epreuves/interieurs.py -- chambre 400 1
Passez atelier à la place de chambre pour le banc moteur."""
import sys,json
from pathlib import Path
src=Path('models/alcove/quartier.py')
exec(src.read_text().split('# The meadow')[0])
room=sys.argv[-3]
b.context.preferences.filepaths.save_version=0
studio=room=='atelier'
from collections import defaultdict
iv='fff2d6'; sand='f7cb92'; pine='e99f65'; jade='86bda9'; smoke='383739'; coal='212129'; coral='f97649'; rust='de3922'; gun='635d58'; brass='ffb149'; glow='ffce69'
def cushion(x,y,z,a,d,h,c):
    # Rounded superellipsoid with quilt seams and compressed corners
    def curve(t):return copysign(abs(t)**.42,t)
    vs=[];fs=[]
    for i in range(17):
        u=(i/16-.5)*pi
        for j in range(40):
            v=j*pi/20
            X,Y=curve(cos(u)*cos(v)),curve(cos(u)*sin(v))
            indent=.19*exp(-48*sin(4*pi*Y)**2)
            vs.append((X*a*.5,Y*d*.5,curve(sin(u))*h*.5*(1-indent-.1*X**2)))
            if i:
                k=i*40+j;l=i*40+(j+1)%40
                fs.append((k-40,l-40,l,k))
    return obj(mesh('Tissu',vs,fs,c,True),(x,y,z))
def pot(x,y,z,s,flowers=False):
    cyl(x,y,z+.25*s,s*.24,.5*s,choice([iv,coral,pine]),1.2)
    cyl(x,y,z+.489*s,s*.29,.064*s,iv)
    cyl(x,y,z+.523*s,s*.263,.02*s,dark)
    for i in range(13):
        a=i*2.4;h=U(.3,.75)*s;d=U(.15,.43)*s
        X,Y,Z=x+d*cos(a),y+d*sin(a),z+s*.5+h
        bar((x,y,z+s*.5),(X,Y,Z),s*.013,greens[1],1,6)
        o=dot(X,Y,Z,.13*s,.043*s,.33*s,choice(greens))
        o.rotation_euler=(0,.7,a)
        if flowers and i%2:
            for j in range(5):
                t=j*pi*.4
                dot(X+.089*s*cos(t),Y,Z+s*(.28+.089*sin(t)),.072*s,.04*s,.072*s,iv if i%3 else coral,1)
            dot(X,Y-.03*s,Z+.28*s,.066*s,.05*s,.066*s,brass)
def book(x,y,z,c):
    box(x,y,z+.22,.118,.3,.44,c)
    for h in [.06,.34,.38]:box(x,y-.15,z+h,.109,.012,.014,iv)
def drawer(x,y,z,w):
    box(x,y,z,w,.73,.265,iv)
    box(x,y-.39,z,.21,.057,.044,pine)
def shelf(x,y,z,w):
    box(x,y,z,w,.5,.085,sand)
    for i in [-1,1]:bar((x+i*w*.37,y+.2,z-.27),(x+i*w*.37,y-.15,z-.04),.028,pine)
def dial(x,y,z,r):
    for l,a,c in [(0,1,smoke),(.05,.9,brass),(.08,.81,iv)]:
        bar((x,y-l,z),(x,y-l-.05,z),a*r,c,1,32)
    for i in range(11):
        a=(i-5)*.45
        o=box(x+.64*r*sin(a),y-.136,z+.64*r*cos(a),.018,.012,.16*r,rust if i>7 else gun)
        o.rotation_euler.y=a
    bar((x,y-.16,z),(x+.36*r,y-.16,z+.4*r),.015,rust)
    dot(x,y-.16,z,.035,.022,.035,smoke)
def lampdesk(x,y,z):
    cyl(x,y,z+.04,.19,.08,brass)
    pole=bar((x,y,z),(x,y,z+.62),.031,wood)
    dot(x,y,z+.48,.13,.13,.15,glow)
    cyl(x,y,z+.665,.32,.38,rust,.46)
    dot(x,y,z+.862,.062,.062,.06,brass)
# Dalle et lattes vernies
box(0,0,-.17,6.1,4.95,.32,smoke if studio else pine,B=.045)
for i in range(16):
    x=-2.84+i*.379
    box(x,0,0,.373,4.87,.09,choice(['747675','697071']) if studio else choice(['f8c88e','f4b77c','efaf78','ffce98']),B=.025)
    for y in [-2.32,2.32]:cyl(x,y,.05,.024,.01,gun if studio else wood,n=8)
if not studio:
    box(0,2.41,2.31,6.1,.16,4.7,'a0c9b8',B=.026)
    box(-2.97,0,2.32,.16,4.86,4.68,iv,B=.025)
    box(-2.825,.41,2.68,.06,3.05,2.81,'ffebac')
    for j in range(5):
        box(-2.79,-1.15+j*.78,2.67,.11,.08,2.97,sand)
    for j in range(4):box(-2.79,.41,1.22+j*.963,.12,3.22,.093,sand)
    box(-2.69,.41,1.19,.47,3.32,.09,iv)
    for j in range(9):box(-2.67,1.46+j*.1,2.64,.15,.13,3.28,jade if j%2 else mint)
    # mezzanine à escalier japonais
    for x in [.46,2.82]:
        for y in [.18,2.17]:box(x,y,1.26,.14,.14,2.48,sand)
    box(1.63,1.16,2.47,2.75,2.28,.19,sand)
    box(1.66,1.34,2.72,2.52,1.66,.35,iv,B=.32)
    box(2.94,1.34,2.99,.12,1.83,1.05,pine,B=.08)
    for y in [.96,1.7]:
        o=cushion(2.4,y,3.05,.44,.74,.57,jade)
        o.rotation_euler.y=.39
    # Couette matelassée, bourrelets et passepoil
    cushion(1.21,1.32,2.96,1.68,1.76,.37,coral)
    cushion(1.33,1.28,3.19,.68,.59,.22,iv)
    cushion(1.92,1.31,3.09,.24,1.79,.19,'ffae72')
    # Échelle, montants en frêne et patins en laiton
    for x in [2.26,2.88]:
        bar((x,-.55,.058),(x,.028,2.92),.05,pine)
        cyl(x,-.54,.088,.067,.09,brass)
    for i in range(8):
        z=.31+i*.304;y=-.55+.202*(z-.058)
        bar((2.26,y,z),(2.88,y,z),.036,sand)
        for x in [2.235,2.905]:dot(x,y-.028,z,.026,.023,.023,wood)
    # Radio, grille ajourée et sélecteur
    box(1.38,.254,2.798,.88,.39,.472,'80baa0',B=.145)
    for j,c in enumerate([iv,wood,dark]):
        bar((1.17,.085-j*.04,2.8),(1.17,.033-j*.04,2.8),.161-j*.024,c,1,32)
    box(1.588,.054,2.79,.32,.034,.315,iv)
    for i in range(9):box(1.46+i*.032,.031,2.79,.013,.012,.246,wood)
    cyl(1.38,.262,3.051,.071,.056,brass)
    bar((1.72,.379,3.01),(1.99,.379,3.55),.009,gun)
    dot(1.99,.379,3.55,.023,.023,.023,brass)
    # Table de chevet
    for x in [.424,.779]:
        for y in [.11,.43]:box(x,y,2.654,.045,.045,.19,pine)
    box(.6,.27,2.831,.433,.409,.272,sand)
    box(.6,.056,2.83,.367,.032,.206,iv)
    dot(.6,.024,2.86,.031,.034,.032,wood)
    box(.6,.27,2.992,.48,.44,.066,sand)
    box(.59,.22,3.05,.23,.27,.046,rust,.2)
    # Bibliothèque, poste radio et vinyles
    for x in [.67,1.98]:box(x,1.81,1.2,.085,.73,2.25,iv)
    for j in range(4):
        z=.14+j*.56
        box(1.32,1.82,z,1.34,.77,.075,iv)
        for k in range(5):book(.81+k*.125,1.64,z+.04,choice([coral,jade,pine,gold,sea,iv]))
        box(1.69,1.68,z+.21,.46,.39,.33,choice([pine,jade]),B=.16)
        box(1.69,1.476,z+.22,.21,.016,.083,iv)
    pot(.64,.55,.055,.59)
    box(1.38,.52,.196,.62,.56,.295,sand)
    pot(1.38,.52,.352,.55)
    for i in range(3):box(1.59,1.63,2.12+i*.073,.392,.245,.07,[iv,rust,sea][i])
    # Bureau et panneau de notes
    for z in [.21,.49,.77]:drawer(-2.12,1.4,z,.7)
    for y in [1.05,1.82]:box(-.19,y,.49,.1,.1,.9,pine)
    box(-1.32,1.43,.968,2.57,1.09,.11,sand)
    lampdesk(-2.16,1.48,1.03)
    box(-1.19,1.32,1.067,.81,.52,.057,smoke)
    box(-1.19,1.58,1.34,.82,.055,.59,smoke)
    box(-1.19,1.547,1.35,.74,.016,.48,'528b84')
    for i in range(5):box(-1.31,1.53,1.23+i*.06,U(.18,.42),.016,.022,iv)
    for i in range(3):box(-.48,1.42,1.075+i*.09,.41,.58,.087,[jade,iv,coral][i],.1*i)
    for j in range(12):box(-2.35+j*.182,2.22,2.39,.018,.02,1.22,wood)
    for j in range(8):box(-1.35,2.22,1.81+j*.17,2.08,.018,.017,wood)
    for i in range(7):
        x=-2.22+i*.28;z=2.53+.22*sin(i*3)
        box(x,2.181,z,.246,.01,.35,choice([iv,sand,coral]))
        dot(x,2.15,z+.14,.034,.03,.034,rust)
        for h in range(3):box(x,2.165,z-.09+h*.045,.16,.009,.012,pine)
    # Horloge peinte et papeterie
    bar((-1.24,2.31,3.54),(-1.24,2.204,3.54),.317,rust,1,48)
    for j in range(12):
        a=j*pi/6
        bar((-1.24+.233*sin(a),2.19,3.54+.233*cos(a)),(-1.24+.278*sin(a),2.19,3.54+.278*cos(a)),.009,iv)
    for a,l in [(.72,.195),(-1.04,.159)]:
        bar((-1.24,2.18,3.54),(-1.24+l*sin(a),2.18,3.54+l*cos(a)),.012,gold)
    for i in range(4):
        for j in range(10):box(-1.52+j*.072,1.294+i*.064,1.1,.059,.055,.012,sand)
    box(-1.19,1.134,1.104,.3,.108,.015,iv)
    for i in range(4):
        bar((-.38+.052*i,1.74,1.112),(-.39+.061*i,1.73,1.449+.05*sin(i)),.018,choice([jade,coral,gold]))
    cyl(-.295,1.735,1.17,.134,.293,coral)

    shelf(1.46,2.03,3.99,2.54)
    pot(.61,2,4.04,.47,True)
    for i in range(7):book(1.13+i*.128,2,4.04,choice([jade,iv,coral]))
    for x in [-1.52,-.96]:
        for y in [.26,.79]:bar((x,y,.04),(x,y,.57),.031,wood)
        bar((x,.26,.56),(x,.21,1.1),.027,wood)
    box(-1.24,.52,.59,.72,.69,.14,coral,B=.28)
    for i in range(5):bar((-1.47+.112*i,.26,.61),(-1.47+.112*i,.195,1.107),.018,sand)
    box(-1.24,.2,1.104,.69,.091,.092,pine,B=.16)
    # Tapis noué et franges
    box(-.183,-1.078,.075,2.21,1.75,.045,'789e7c',B=.038)
    for radius in [.42,.465,.52,.683]:ring(-.183,-1.078,.099,radius,.012,'eed697')
    for j in range(17):
        for side in [-1,1]:
            x=-.183+side*1.1;y=-1.87+j*.098
            bar((x,y,.078),(x+side*U(.101,.17),y+.025*sin(j),.067),.028,iv,1.29,8)
    pot(-2.31,-1.65,.05,1.36)
    for i in range(3):pot(-2.59,-.76+i*.48,1.24,.43,True)
    pot(1.56,-.27,.055,.71,True)
    # Petit jardin suspendu et console de chevet
    for i in range(3):pot(1.46+i*.298,-1.92,.05,.38+i*.067,True)
    box(2.11,-1.99,.14,1.55,.035,.23,pine)
    for j in range(11):box(1.38+j*.143,-2.02,.205,.135,.06,.36,pine,B=.16)
    for x in [1.228,2.965]:
        box(x,-2.02,.314,.135,.135,.52,sand)
        cyl(x,-2.02,.609,.078,.099,wood)
        dot(x,-2.02,.758,.154,.154,.14,glow)
    for i in range(3):
        box(-.84+i*.12,.91,1.039,.042,.28,.036,[coral,jade,pine][i],.17)
    for i in range(2):
        x=-.22+i*.32
        box(x,2.19,3.46,.28,.058,.42,iv)
        dot(x,2.145,3.46,.095,.017,.1,[coral,gold][i])
    # cordon lumineux fléchi
    def line(i):return (-2.67+i*.33,1.96,4.5-.85*sin(i*pi/10))
    for i in range(10):
        bar(line(i),line(i+1),.012,wood)
        dot(*line(i),.068,.068,.084,glow)
else:
    # Panneau perforé, clé à oeil, clés mixtes et manomètres
    box(0,2.14,1.98,5.75,.24,3.98,gun,B=.046)
    box(0,1.99,2.59,5.49,.12,2.36,'a6a298')
    for i in range(24):
        for j in range(9):bar((-2.52+i*.22,1.925,1.69+j*.228),(-2.52+i*.22,1.916,1.69+j*.228),.031,smoke,1,7)
    for i in range(6):
        x=-2.4+i*.34;z=2.07+i*.105
        ring(x,1.83,3.35,.117-i*.008,.032,iv,True)
        bar((x,1.83,3.26),(x,1.83,z),.054,iv)
        for k in [-1,1]:bar((x,1.83,z),(x+k*.095,1.83,z-.186),.044,rust)
    for x in [1.35,2.18]:dial(x,1.88,3.1,.364)
    for i in range(6):
        x=.97+i*.33
        cyl(x,1.68,1.79,.124,.59,iv)
        cyl(x,1.68,1.9,.13,.19,rust)
        cyl(x,1.68,2.11,.074,.08,smoke)
    shelf(1.74,1.74,1.46,2.09)
    box(0,1.87,3.89,5.72,.42,.18,rust)
    box(0,1.71,3.81,5.13,.14,.08,glow)
    for x in [-2.32,2.32]:
        box(x,.04,.57,.99,2.16,1.1,smoke)
        for j in range(4):
            box(x,-1.06,.21+j*.25,.9,.09,.221,rust)
            box(x,-1.13,.248+j*.25,.69,.07,.043,iv)
    box(0,0,1.16,5.96,2.97,.2,coal,B=.06)
    box(0,0,1.27,5.88,2.92,.07,'938b81')
    for x in [-1.22,1.22]:
        box(x,-.21,1.39,.5,1.55,.16,smoke)
        box(x,-.21,1.68,.22,.71,.56,gun)
        for y in [-.84,.42]:cyl(x,y,1.51,.092,.081,iv,n=6)
    # Turbine sur banc. Sous-ensembles sur glissières indépendantes.
    def axis(x,r,d,c,y=-.21,z=2.49,n=48):
        return bar((x-d/2,y,z),(x+d/2,y,z),r,c,1,n)
    def circle(i,count,r):
        a=i*tau/count
        return -.21+r*sin(a),2.49+r*cos(a)
    def tag(i):
        for o in sc.objects:
            if 'group' not in o:o['group']=i
    tag(9)
    axis(0,.17,3.95,gun)
    axis(0,.57,1.48,coal)
    for i in range(32):
        y,z=circle(i,32,.59)
        axis(0,.052,1.41,'cf7140',y,z,10)
    for x in [-.67,.67]:
        axis(x,.728,.15,gun)
        axis(x,.746,.055,brass)
    for side in (-1,1):
        for i in range(10):
            y,z=circle(i,10,.49)
            axis(side*.765,.047,.061,brass,y,z,6)
        for x,r,d,c in [(.776,.38,.07,gun),(.845,.29,.08,brass),(.951,.24,.14,smoke)]:
            axis(side*x,r,d,c)
    tag(0)
    for sign in (-1,1):
        for x,r,d,c in [(.85,.81,.21,smoke),(.94,.786,.06,rust),(1.24,.759,.5,iv),(1.48,.77,.081,coal),(1.55,.805,.11,rust),(1.64,.728,.09,iv)]:
            axis(sign*x,r,d,c)
        for i in range(12):
            y,z=circle(i,12,.673)
            axis(sign*1.704,.048,.055,gun,y,z,6)
            y,z=circle(i,12,.778)
            axis(sign*1.27,.022,.29,gun,y,z,8)
        axis(sign*1.704,.598,.091,coal)
        for i in range(16):
            y,z=circle(i,16,.39)
            o=box(sign*1.77,y,z,.139,.087,.353,gun if i%2 else 'b2aaa1')
            o.rotation_euler=(-i*tau/16+.44,.16,0)
        axis(sign*1.82,.262,.192,rust)
        axis(sign*1.941,.16,.09,iv,n=6)
        axis(sign*2,.087,.038,smoke,n=6)
        for i in range(18):
            y,z=circle(i,18,.59)
            axis(sign*.734,.05,.066,iv,y,z,6)
        for x,r,d,c in [(.718,.464,.07,gun),(.657,.376,.064,rust),(.61,.26,.041,coal)]:
            axis(sign*x,r,d,c)
        for i in range(8):
            y,z=circle(i,8,.788)
            o=box(sign*1.534,y,z,.218,.204,.062,rust,B=.14)
            o.rotation_euler.x=-i*tau/8
            y,z=circle(i,8,.828)
            o=box(sign*1.534,y,z,.112,.114,.021,gun)
            o.rotation_euler.x=-i*tau/8
        tag(sign)
    # Capot chanfreiné, rails, sangle de levage et loquets
    for side in (-1,1):
        box(0,-.21+side*.764,2.5,1.65,.115,.59,smoke,B=.11)
        box(0,-.21+side*.829,2.5,1.52,.053,.51,iv)
        for i in range(6):box(-.49+i*.109,-.21+side*.861,2.5,.052,.025,.27,gun).rotation_euler.y=.28
        for x in [-.659,.659]:
            for z in [2.33,2.67]:bar((x,-.21+side*.83,z),(x,-.21+side*.874,z),.033,gun,1,6)
        box(.39,-.21+side*.862,2.51,.35,.027,.107,rust)
        tag(side*2)
    # Coiffe biseautée, talons et retenues en acier
    for side in (-1,1):
        for j,c in enumerate([coal,iv]):
            o=box(0,-.21+side*(.511+.044*j),3.037+j*.044,1.55-j*.048,.65-j*.046,.093,c,B=.106)
            o.rotation_euler.x=-side*.755
        for x in [-.636,.636]:
            for dy in [-.137,.137]:
                y=-.21+side*(.555+dy);z=3.081-dy
                bar((x,y,z),(x,y+side*.061,z+.061),.036,gun,1,8)
        for j in range(4):
            box(-.505+j*.074,-.21+side*.836,2.822,.044,.032,.124,smoke).rotation_euler.x=-side*.755
    for i in [-1,1]:
        box(i*.59,-.21,3.22,.19,.91,.245,rust)
        box(i*.59,-.21,3.389,.12,.19,.29,smoke)
    axis(0,.102,1.38,rust,-.21,3.53)
    axis(0,.108,.82,gun,-.21,3.53)
    tag(3)
    for i in range(8):
        x=-1.52+i*.193
        cyl(x,-1.252,1.37,.072,.126,smoke,n=6)
        cyl(x,-1.252,1.445,.041,.025,iv,n=6)
    for i in range(3):
        bar((.54,-1.17+i*.139,1.37),(1.75,-1.17+i*.139,1.37),.023,iv)
        bar((1.44,-1.17+i*.139,1.37),(1.99,-1.17+i*.139,1.37),.065,rust)
    tag(9)
b.context.view_layer.update()
# Export shared meshes and transforms. Flip torus winding when required.
groups=defaultdict(list)
for o in sc.objects:groups[o.data,o.get('group',0)].append(o)
data=[]
for (m,g),objects in groups.items():
    if m.name.startswith('Cerclage') and abs(m.vertices[0].co.y)<.001 and m.vertices[0].normal.x<0:m.flip_normals()
    data.append([m.materials[0].name[:6], [round(x,4) for v in m.vertices for x in v.co],
        [j for t in m.loop_triangles for j in t.vertices],
        [[round(x,5) for col in o.matrix_world.col for x in col] for o in objects],g])
Path('labs/epreuves',room+'.json').write_text(json.dumps(data,separators=(',',':')))
print(room,len(sc.objects),len(groups))
b.ops.wm.save_as_mainfile(filepath=str(base/(room+'.blend')),compress=True)
