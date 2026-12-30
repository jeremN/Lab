"""blender -b -P arsenal.py"""
import bpy,json,math
bpy.ops.wm.read_factory_settings(use_empty=True)
out={}
def skin(lines,k):
    vs=[];fs=[]
    for z,w,h,y in lines:
        for i,j in [(-1,-.4),(-.7,-1),(.7,-1),(1,-.4),(1,.42),(.6,1),(-.6,1),(-1,.42)]:
            vs.append((i*w,j*h+y,z))
    for n in range(0,len(vs)-8,8):
        for i in range(8):
            a=n+i;b=n+(i+1)%8
            fs.append((a,b,b+8,a+8))
    fs.extend([list(range(7,-1,-1)),list(range(len(vs)-8,len(vs)))])
    mesh=bpy.data.meshes.new('Shell');mesh.from_pydata(vs,[],fs)
    o=bpy.data.objects.new('Hull',mesh);bpy.context.collection.objects.link(o);o['k']=k
def block(x,y,z,w,h,d,k,angle=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z))
    o=bpy.context.object;o.scale=(w,h,d);o.rotation_euler.y=angle;o['k']=k
def bake(name):
    ar=[]
    for o in bpy.context.scene.objects:
        m=o.data;m.calc_loop_triangles()
        for t in m.loop_triangles:
            ar.append(o['k'])
            for i in t.vertices:
                ar.extend(round(v,3) for v in o.matrix_world@m.vertices[i].co)
    out[name]=ar
    bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete()
for kind in ['tank','air','gun']:
    air=kind=='air';gun=kind=='gun'
    skin([(-1.48,.46,.21,0),(-1,.59,.35,0),(.78,.5,.27,0),(2.14 if air else 1.37,.17 if air else .4,.11,-.06)],1)
    skin([(-.82,.31,.06,.36),(-.4,.32,.18,.36),(.26,.26,.18,.36),(.7,.19,.04,.26)],2)
    for s in [-1,1]:
        if air:
            block(s*.97,0,-.52,1.58,.13,.86,1,s*.52)
            block(s*1.53,.1,-.94,.15,.35,.76,0)
        else:
            block(s*.63,-.09,0,.37,.49,2.52,0)
            for i in [-1,0,1]:block(s*.63,.15,i*.81,.38,.16,.71,1)
        block(s*.37,.02,-1.34,.34,.3,.49,0)
        block(s*.37,.02,-1.6,.24,.21,.08,3)
        if gun:block(s*.2,.53,1.31,.16,.16,2.6,0)
    if not air:block(0,.52,.76,.17,.12,1.61,0)
    bake(kind)
with open('arsenal.json','w') as f:json.dump(out,f,separators=(',',':'))
