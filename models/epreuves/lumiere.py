"""blender -b models/epreuves/chambre.blend -t 4 -P models/epreuves/lumiere.py
Échantillonne la lumière dans les espaces libres de la maquette. Les deux
canaux (ouverture du ciel et soleil filtré par la fenêtre) sont indépendants
de la caméra. Le lecteur WebGL reconstruit le volume à partir d'une seule PNG.
"""
import bpy,math,struct,zlib
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from pathlib import Path
import numpy as np
vs=[];faces=[]
for o in bpy.context.scene.objects:
    if o.type!='MESH' or o.data.materials[0].name=='ffebac':continue
    start=len(vs)
    vs.extend(o.matrix_world@v.co for v in o.data.vertices)
    faces.extend(tuple(start+i for i in t.vertices) for t in o.data.loop_triangles)
tree=BVHTree.FromPolygons(vs,faces,all_triangles=True)
W,H,D=104,88,84
volume=np.ones((D,H,W,3),dtype=np.float32)
directions=[Vector((math.cos(a*2.4),math.sin(a*2.4),.28+(a%3)*.65)).normalized() for a in range(12)]
sun=Vector((-1,.32,.61)).normalized()
for z in range(D):
    for y in range(H):
        for x in range(W):
            p=Vector(((x+.5)/16-3.25,(y+.5)/16-2.75,(z+.5)/16-.375))
            hit=tree.find_nearest(p,.26)
            if hit[0] is None:continue
            occ=0
            for v in directions:
                d=tree.ray_cast(p,v,1.52)[3]
                if d!=None:occ+=.22+.78*math.exp(-3.3*d)
            volume[z,y,x,0]=1-occ/12
            distance=(p.x+2.825)/-sun.x
            point=p+sun*distance
            inside=-1.14<point.y<1.96 and 1.22<point.z<4.09 and distance>.01
            volume[z,y,x,1]=float(inside and tree.ray_cast(p,sun,distance)[0] is None)
            volume[z,y,x,2]=0
for axis in [0,1,2]:
    volume=(np.roll(volume,1,axis)+volume*2+np.roll(volume,-1,axis))*.25
volume[:,:,:,:2]-=volume[:,:,:,2:3]
volume[:,:,:,:2]/=np.maximum(.001,1-volume[:,:,:,2:3])
volume[:,:,:,2]=0
def chunk(tag,s):
    return struct.pack('>I',len(s))+tag+s+struct.pack('>I',zlib.crc32(tag+s))
rows=volume.reshape(12,7,H,W,3).transpose(0,2,1,3,4).reshape(H*12,W*7,3)
png=b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',W*7,H*12,8,2,0,0,0))
png+=chunk(b'IDAT',zlib.compress(b''.join(b'\0'+row.tobytes() for row in (rows.clip(0,1)*255).astype('uint8')),9))
Path('labs/epreuves/soleil.png').write_bytes(png+chunk(b'IEND',b''))
