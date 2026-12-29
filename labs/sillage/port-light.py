"""After port-review.cjs, run blender -b -P port-light.py in labs/sillage."""
import bpy, json, math, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

def geometry(d,static=False):
    vs,fs,cs,em=[],[],[],[]
    base=0
    for m in d['items']:
        if static and (m['ship'] or len(m['mats'])==1):continue
        g=d['shapes'][str(m['shape'])]
        p=np.array(g['p']).reshape(-1,3)
        f=np.array(g['idx'] or np.arange(len(p)).tolist()).reshape(-1,3)
        c=np.array(g['c']).reshape(-1,3)[f[:,0]] if g['c'] else np.tile(m['col'],(len(f),1))
        for mat in m['mats']:
            v=np.c_[p,np.ones(len(p))]@np.array(mat).reshape(4,4)[:,:3]
            mask=True if static or m['ship'] else (v@d['normal']+d['constant'])[f].mean(axis=1)>0
            faces=f if mask is True else f[mask]
            vs.append(v);fs.append(faces+base);base+=len(v)
            cs.append(c if mask is True else c[mask]);em.append(np.full(len(faces),m['lit']))
    return [np.concatenate(a) for a in (vs,fs,cs,em)]

def bake(d):
    v,f,c,lit=geometry(d,True)
    tree=BVHTree.FromPolygons(v.tolist(),f.tolist(),all_triangles=True)
    # Cosine-weighted hemisphere, diffuse bounce from sunlit surfaces and emitters.
    dirs=[]
    for i in range(40):
        r=math.sqrt((i+.5)/40)
        dirs.append(Vector((r*math.cos(i*2.4), math.sqrt(1-r*r), r*math.sin(i*2.4))))
    sun=Vector((-.5,.8,-.35)).normalized()
    w,h=256,112
    buf=np.zeros((h,w,4),dtype='float32')
    for j in range(h):
        for i in range(w):
            p=Vector((-1.8+2.55*(i+.5)/w,-.28,1.1*(j+.5)/h-.55))
            ao=0;light=np.zeros(3)
            for direction in dirs:
                hit,n,k,dist=tree.ray_cast(p,direction,1.35)
                if hit is None:continue
                ao+=math.exp(-dist*8)
                if lit[k]:light+=c[k]*2
                elif n.dot(sun)>0 and tree.ray_cast(hit+n*.001,sun,2)[0] is None:
                    light+=n.dot(sun)*c[k]
            buf[j,i,:3]=np.clip(.24+light/10-ao/180,0,1)
            buf[j,i,3]=1
    im=bpy.data.images.new('Deck',width=w,height=h,float_buffer=True)
    im.colorspace_settings.name='Non-Color'
    im.pixels.foreach_set(buf.ravel())
    im.filepath_raw='//deck-light.png' if bpy.data.filepath else __import__('os').path.abspath('deck-light.png')
    im.file_format='PNG';im.save()

def render(name,d):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    v,f,c,lit=geometry(d)
    mesh=bpy.data.meshes.new('Nacre')
    mesh.from_pydata(v.tolist(),[],f.tolist())
    obj=bpy.data.objects.new('Port',mesh);scene.collection.objects.link(obj)
    colors=mesh.color_attributes.new('paint','FLOAT_COLOR','CORNER')
    colors.data.foreach_set('color',np.repeat(np.c_[c,np.ones(len(c))],3,axis=0).astype('float32').ravel())
    for lamp in [False,True]:
        mat=bpy.data.materials.new('Luminaire' if lamp else 'Titanium');mat.use_nodes=True
        nodes=mat.node_tree.nodes;links=mat.node_tree.links
        tint=nodes.new('ShaderNodeVertexColor');tint.layer_name='paint'
        bs=nodes.get('Principled BSDF')
        links.new(tint.outputs[0],bs.inputs['Base Color'])
        bs.inputs['Metallic'].default_value=.48;bs.inputs['Roughness'].default_value=.39
        if lamp:
            links.new(tint.outputs[0],bs.inputs['Emission Color']);bs.inputs['Emission Strength'].default_value=9
        mesh.materials.append(mat)
    mesh.polygons.foreach_set('material_index',lit.astype(np.int32))
    bpy.ops.object.camera_add(location=d['eye'])
    cam=scene.camera=bpy.context.object
    cam.rotation_euler=Vector(d['dir']).to_track_quat('-Z','Y').to_euler()
    # World up in Three is +Y.
    from mathutils import Matrix
    z=-Vector(d['dir']);x=Vector((0,1,0)).cross(z).normalized()
    cam.rotation_euler=Matrix((x,z.cross(x),z)).transposed().to_euler()
    cam.data.sensor_fit='VERTICAL';cam.data.angle=math.radians(d['fov']);cam.data.clip_start=(Vector(d['eye']).length-d['constant']) if name=='bay' else .001
    def lamp(kind,pos,power,col,aim=(0,0,0)):
        bpy.ops.object.light_add(type=kind,location=pos)
        o=bpy.context.object;o.data.energy=power;o.data.color=col
        o.rotation_euler=(Vector(aim)-o.location).to_track_quat('-Z','Y').to_euler()
        if kind=='AREA':o.data.shape='DISK';o.data.size=.22
    lamp('SUN',(-2,3,-4),4.3,(1,.69,.43))
    lamp('AREA',(0,.30,-.10),5,(.63,.8,1))
    lamp('AREA',(-.4,.21,.23),2,(1,.61,.32))
    lamp('AREA',(-1.22,.19,-.2),3,(.87,.91,1))
    scene.world=bpy.data.worlds.new('Space');scene.world.color=(.029,.041,.067)
    scene.render.engine='CYCLES';scene.cycles.samples=32;scene.cycles.use_denoising=False
    scene.render.resolution_x=960;scene.render.resolution_y=564;scene.render.resolution_percentage=100
    scene.render.filepath='/tmp/blender28-'+name+'.png';bpy.ops.render.render(write_still=True)

for name in (__import__('sys').argv[__import__('sys').argv.index('--')+1:] if '--' in __import__('sys').argv else ['approach','gate','bay']):
    with open('/tmp/'+name+'.json') as file:d=json.load(file)
    if name=='approach':bake(d)
    render(name,d)
