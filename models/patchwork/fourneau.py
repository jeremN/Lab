"""From Lab root: blender -b -t 4 -P models/patchwork/fourneau.py"""
import sys,os
sys.path.insert(0,os.path.dirname(__file__))
from couture import *
coal='171623'; down='211e2c'
part('tete')
orb((0,0,0),(.491,.421,.434),coal,36,24,warp=lambda x,y,z:(x*(1-.22*y),y,z))
for s in [-1,1]:
    orb((s*.082,-.113,.401),(.105,.078,.049),down,16,10)
    orb((s*.325,.375,0),(.134,.282,.112),coal,18,14,-s*.31,warp=lambda x,y,z:(x*(1-y*3),y,z))
part('visage')
for s in [-1,1]:
    orb((s*.328,.412,.082),(.082,.18,.043),'633e43',18,12,-s*.31,warp=lambda x,y,z:(x*(1-y*4.6),y,z))
    for j in range(3):
        tube([(s*(.138+.51*i/12),-.117+(j-1)*(.024+i*.008)-.00069*i*i,.429-i*.008) for i in range(13)],[.005-i*.00028 for i in range(13)],'7d6a64',4)
    tube([(s*x,y,.452) for x,y in [(0,-.116),(.013,-.135),(.048,-.149),(.076,-.131)]],.008,'090a0d')
orb((0,-.092,.46),(.036,.024,.016),'70434c',18,10,warp=lambda x,y,z:(x*(1+13*y),y,z))
part('oeil')
orb((0,0,0),(.098,.099,.044),'ffdc79',32,20)

part('iris')
orb((0,0,0),(.029,.074,.009),'0e0c18',20,14)
orb((-.022,.049,.024),(.019,.019,.008),'fffefa')
orb((.025,-.034,.022),(.008,.008,.005),'ffedc8')
part('corps')
orb((0,.445,0),(.478,.477,.423),coal,32,20,warp=lambda x,y,z:(x*(1-.38*y),max(-.43,y),z*(1-.28*y)))
for s in [-1,1]:
    orb((s*.227,.108,.246),(.159,.111,.2),down,18,12)
part('bras')
orb((0,-.161,0),(.139,.21,.148),down,18,14,tilt=-.34)
part('queue')
tube([(.065*i,.138+.009*i+.12*sin(i*.36),-.1+.012*i) for i in range(16)],[.105]*16,down,12)
orb((.975,.18,.08),(.106,.123,.106),down)
# Two families of raffia strips. At each intersection the height alternates.
# The same parameterization continues over the upturned crown.
part('paille')
def shape(r,a,h):
    return (r*cos(a),h+r*r*(.083*sin(3*a)+.049*sin(5*a)),r*sin(a))
def braid(crown,count,rows):
    for direction in [-1,1]:
        for strand in range(count):
            v=[];faces=[]
            for j in range(3*rows+1):
                t=j/3
                for cross in [-.566,0,.566]:
                    a=tau*(strand+(direction*t+cross)*.5)/count
                    offset=.0115*direction*cos(pi*t)+.004*(1-4*cross**2)
                    if crown:
                        q=t/rows*1.41
                        r=(.39+offset)*cos(q)
                        y=.008+(.326+offset)*sin(q)
                    else:
                        r=.29+.374*t/rows
                        y=.019-.092*t/rows+offset
                    v.append(shape(r,a,y))
                if j:
                    k=j*3
                    faces.extend([(k-3,k-2,k+1,k),(k-2,k-1,k+2,k+1)])
            add(v,faces,rng.choice(['d6af7c','efd4a3','c99662','c9a477','ecc493','f4daaf']))
# Dark inner straw covers the seam between the brim and crown.
for j in range(3):
    tube([shape(.342+.024*j,a*tau/56,-.012) for a in range(57)],.019,'996633',5)
braid(False,34,8)
braid(True,25,10)
orb((0,.318,0),(.081,.022,.081),'cca06e')
for k in range(3):
    path=[]
    for j in range(169):
        a=tau*j/168
        f=28*a+tau*k/3
        path.append(shape(.656+.017*sin(f),a,-.073+.024*cos(f)))
    tube(path,.023,['c79b6a','e7c599','dbb480'][k],6)
for j in range(92):
    a=rng.random()*tau
    tube([shape(.65,a,-.072),shape(.683,a+.024,-.066),shape(rng.uniform(.692,.746),a+.058,rng.uniform(-.135,-.034))],[.004,.003,.0006],rng.choice(['efc582','a9764b']),4)
part('ruban')
for i in range(3):
    tube([shape(.397-i*.004,j*tau/56,.038+.022*i) for j in range(57)],.014,'b44b39',6)
part('poele')
def turn(profile,c,n=48):
    vs=[];fs=[]
    for i,(r,h) in enumerate(profile):
        for j in range(n):
            t=tau*j/n
            vs.append((r*cos(t),h,r*sin(t)))
            if i:
                a=n*i+j;d=n*i+(j+1)%n
                fs.append((a-n,d-n,d,a))
    add(vs,fs,c)
turn([(.001,-.07),(.41,-.065),(.51,-.029),(.574,.066),(.609,.185),(.597,.208),(.564,.204),(.534,.093),(.469,.028),(.41,.013),(.001,.013)],'37343b')
tube([(.588*cos(i*tau/60),.202,.588*sin(i*tau/60)) for i in range(61)],.016,'585054')
for s in [-1,1]:
    tube([(s*(.543+.193*sin(a*pi/16)),.147+.084*sin(a*pi/16),.14*cos(a*pi/16)) for a in range(17)],.032,'3d383c',8)
part('terre')
for j in range(3):
    for s in [-1,1]:
        box((s*.381,.079+j*.149,0),(.286,.146,.76),['a95440','b75b44','bb624c'][j])
        box((s*.403,.485,0),(.109,.063,.436),'3a2a27')
    box((0,.079+j*.149,-.309),(.53,.145,.143),'914434')
box((0,.379,.297),(.493,.13,.156),'a4533f')
for s in [-1,1]:
    tube([(s*.176,.079,.625),(s*.058,.095,-.17)],.065,'733c2c',9)
    tube([(s*.176,.079,.635),(s*.176,.079,.624)],.057,'ca8b5a',9)
part('bouchon')
turn([(.001,.286),(.042,.288),(.053,.354),(.001,.356)],'b37547',16)
part('mais')
orb((0,0,0),(.062,.063,.072),'ffad24',14,8,warp=lambda x,y,z:(x*(1+4*y),y,z))
part('pop')
for x,y,z in [(0,0,0),(.045,.054,0),(-.05,.045,.02),(.005,.037,.05),(-.015,.044,-.059)]:
    orb((x,y,z),(.066,.065,.069),rng.choice(['fff2cc','ffe5a2','fffadc']))
part('flacon')
turn([(.001,.01),(.102,.01),(.112,.034),(.112,.184),(.098,.207),(.054,.23),(.047,.278),(.058,.287),(.057,.312),(.036,.313),(.035,.256)],'f8d896',24)
part('huile')
turn([(.001,.022),(.097,.024),(.102,.15),(.001,.15)],'ffaa22',24)
pack('labs/patchwork/feu.bin')
# Assemble linked copies around the stove with the same pivots as the game.
def place(name,x,y,z,parent=None,angle=0):
    ob=b.data.objects.new(name+' pivot',None if name=='joint' else b.data.meshes[name])
    b.context.collection.objects.link(ob)
    ob.parent=parent;ob.location=(x,-z,y);ob.rotation_euler[1]=-angle
    return ob
for name in parts:b.data.objects.remove(b.data.objects[name],do_unlink=True)
for s in [-1,1]:
    cat=place('joint',1.33*s,0,-.32)
    cat.rotation_euler[2]=s*-.42
    if s==1:cat.scale=(.86,)*3
    place('corps',0,0,0,cat)
    tail=place('queue',0,0,-.21,cat);tail.scale.x=s
    head=place('tete',0,.951,.074,cat)
    place('visage',0,0,0,head)
    for k in [-1,1]:
        place('bras',k*.255,.586,.229,cat,k*.13)
        eye=place('oeil',k*.176,.012,.386,head)
        eye.rotation_euler[2]=k*.36
        place('iris',-s*.012,0,.048,eye)
    hat=place('paille',0,.403,-.045,head,-s*.105)
    place('ruban',0,0,0,hat)
place('terre',0,0,.29);place('poele',0,.56,.29)
for i in range(10):place('mais',.31*cos(i*2.4),.65,.29+.23*sin(i*2.4))
for a in ['huile','flacon','bouchon']:place(a,-.84,0,.64)
mats['f8d896'].diffuse_color=(1,.86,.54,.27)
b.ops.mesh.primitive_plane_add(size=24)
sand=b.data.materials.new('Sable');sand.diffuse_color=(.69,.494,.32,1);b.context.object.data.materials.append(sand)
for p,power,color in [((-3,-3,6),520,(1,.85,.67)),((3,1,4),310,(.73,.79,1)),((0,-.5,.25),7,(1,.3,.04))]:
    b.ops.object.light_add(type='AREA' if power>10 else 'POINT',location=p)
    l=b.context.object;l.data.energy=power;l.data.color=color
    if power>10:l.data.size=4
b.ops.object.camera_add(location=(0,-8,2.52))
cam=b.context.object;cam.rotation_euler=(Vector((0,0,.83))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.lens=56;b.context.scene.camera=cam
b.ops.wm.save_as_mainfile(filepath=str(Path(os.getenv('PATCH_BLEND','/workspace/Patchwork-feu.blend')).resolve()),compress=True)
