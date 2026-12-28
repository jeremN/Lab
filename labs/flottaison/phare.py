"""Signal foundry for the drifting capitals · blender -b -P phare.py"""
import bpy,json,math,os
from math import sin,cos,pi
bpy.ops.wm.read_factory_settings(use_empty=True)
v,f,c=[],[],[]
def quad(a,b,d,e,color):
    f.append([len(v)+j for j in range(4)])
    v.extend((x,-z,y) for x,y,z in (a,b,d,e));c.append(color)
def lathe(y,h,r,t,color,n=12,x=0,z=0):
    def p(i,k):
        a=2*pi*i/n
        return x+cos(a)*(t if k else r),y+h*k,z+sin(a)*(t if k else r)
    for i in range(n):
        quad(p(i,0),p(i,1),p(i+1,1),p(i+1,0),color)
        if i<n//2-1:quad(p(0,1),p(2*i+3,1),p(2*i+2,1),p(2*i+1,1),color)
def beam(a,x,y,z,w,h,d,color):
    pts=[((x+i*w)*cos(a)-(z+j*d)*sin(a),y+k*h,(x+i*w)*sin(a)+(z+j*d)*cos(a)) for k in (0,1) for i in (-.5,.5) for j in (-.5,.5)]
    for face in [(0,1,3,2),(4,6,7,5),(2,3,7,6),(0,4,5,1),(1,5,7,3),(0,2,6,4)]:
        quad(*(pts[i] for i in face),color)
for args in [(0,.47,1.66,1.42,0),(.47,.23,1.47,1.52,1),(.7,1.3,1.08,.87,2),(2,.18,1.22,1.17,0),(2.18,.54,.79,.69,3),(2.72,.28,1,.65,1),(3,.29,.45,.37,0),(3.29,.89,.23,.19,1),(4.18,.14,.42,.46,0),(4.32,.52,.33,.31,3),(4.84,.22,.46,.17,2),(5.06,.4,.06,.02,0)]:lathe(*args)
for i in range(12):
    a=pi*i/6
    beam(a,1.06,.6,0,.117,1.48,.13,0)
    beam(a,.73,2.14,0,.085,.62,.09,0)
    beam(a,1.12,2.15,0,.04,.32,.04,1)
    beam(a,1.09,2.44,0,.04,.041,.59,0)
    beam(a,1.38,.67,0,.078,.38,.38,1 if i%2 else 2)
for i in range(4):
    a=i*pi/2
    for h,w,d,color in [(.6,1.92,.17,0),(2.52,.23,.2,1),(2.75,.95,.157,2),(3.7,.15,.19,0)]:
        lathe(h,w,d,d*.83,color,8,1.14*cos(a),1.14*sin(a))
m=bpy.data.meshes.new("Capitainerie")
m.from_pydata(v,[],f)
bpy.context.collection.objects.link(bpy.data.objects.new(m.name,m))
palette=[0x213847,0xc37834,0x923929,0xffddb4]
for color in palette:
    mat=bpy.data.materials.new(str(color))
    mat.diffuse_color=tuple((((color>>n)&255)/255)**2.2 for n in (16,8,0))+(1,)
    m.materials.append(mat)
data=[]
for p,k in zip(m.polygons,c):
    p.material_index=k
    data.append([k]+[[round(x,3),round(z,3),round(-y,3)] for x,y,z in (m.vertices[i].co for i in p.vertices)])
with open(os.path.join(os.path.dirname(__file__),'phare.json'),'w') as dst:json.dump([palette,data],dst,separators=(',',':'))
