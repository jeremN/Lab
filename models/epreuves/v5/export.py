"""Run from labs/epreuves with Blender 4.3 on the two portrait scenes."""
import bpy as b, numpy as np, struct,gzip,sys
from collections import defaultdict
s=b.context.scene
name=sys.argv[-1];rune=name=='rune'
s.frame_set(1)
batches=defaultdict(list)
images={'Mica • lavis et hachures':'peau','Iris • 1':'iris','Iris • -1':'iris-g','Nacre • ombre palpébrale':'nacre'}
for src,dst in images.items():
 if not rune:b.data.images[src].save(filepath='/tmp/'+dst+'.png')
def kind(o):
 n=o.name
 if n=='Mica • cage':return 'visage'
 if n.startswith("Verre"):return "verre"
 if n.startswith('Globe'):return 'nacre'
 if n.startswith('Iris'):return 'iris-g' if o.data.vertices[0].co.x<0 else 'iris'
 if o.data.shape_keys or n.startswith(('Langue','Arcade')):return 'traits'
 if n.startswith(('Atelier • Créole','Mesh_','Mica ·','Atelier • Frange','Atelier • Fibre','Atelier • Raie','Ruban de cheveux','Trait','Carré','Calotte')):return 'cheveux'
 if n.startswith(('Béret','Plume','Biais','Ganse','Couture','Attache','Épingle')):return 'beret'
 if n.startswith(('Monture','Filet','Pont','Plaquette','Branche')):return 'monture'
 if n.startswith(('Atelier • Veste','Atelier • Épaule','Atelier • Capuche','Atelier • Ourlet','Atelier • Cordon','Atelier • Glissière','Atelier • Chemise','Atelier • Encolure','Pèlerine')):return None
 return 'col'
for o in s.objects:
 if o.type!='MESH' or o.hide_render:continue
 k=kind(o)
 if not k:continue
 if k=='visage':o.modifiers[0].levels=1
 if k=='traits' and o.name.startswith(('Cil fin','Pointe')) and int(o.name.split('.')[-1] if '.' in o.name else 0)%3:continue
 for m in o.modifiers:
  if m.type=='SOLIDIFY' and k=='cheveux':m.show_viewport=False
 batches[k].append(o)
def coords(o,g):
 ev=o.evaluated_get(g);m=ev.data
 v=np.empty(len(m.vertices)*3,np.float32);m.vertices.foreach_get('co',v)
 v=v.reshape(-1,3)@np.array(ev.matrix_world.to_3x3()).T+np.array(ev.matrix_world.translation)
 return v[:,[0,2,1]]*[1,1,-1]
def data(m,prop,n,dt):
 a=np.empty(n,dt);m.foreach_get(prop,a);return a
s.frame_set(1);g=b.context.evaluated_depsgraph_get()
encoded=[]
if not rune:
 tex=b.data.images['Image_2']
 width,height=tex.size
 pix=np.empty(width*height*4,'f');tex.pixels.foreach_get(pix)
 pix=pix.reshape(height,width,4)
for k,obs in batches.items():
 pos=[];ids=[];cols=[];uv=[];count=0
 for o in obs:
  m=o.evaluated_get(g).data;n=len(m.vertices)
  v=coords(o,g);pos.append(v)
  triangles=data(m.loop_triangles,'vertices',len(m.loop_triangles)*3,np.int32).reshape(-1,3)
  ids.append(triangles+count);count+=n
  rgb=np.ones((n,3))
  mi=data(m.loop_triangles,'material_index',len(triangles),np.int32)
  if k not in ('iris','iris-g','nacre'):
   if k=='visage':
    colors=np.array([(1,1,1),(.025,.007,.012),(.85,.46,.39),(.98,.75,.66),(.045,.009,.012)])
   else:colors=np.array([mat.diffuse_color[:3] for mat in m.materials])
   rgb[triangles.ravel()]=colors[mi.repeat(3).clip(0,len(colors)-1)]
   if k=='cheveux' and 'Color' in m.color_attributes:
    a=m.color_attributes['Color']
    if a.domain=='CORNER':
     vi=data(m.loops,'vertex_index',len(m.loops),np.int32)
     rgb[vi]=data(a.data,'color',4*len(vi),np.float32).reshape(-1,4)[:,:3]
     if o.name.startswith('Mica ·'):
      u=data(m.uv_layers.active.data,'uv',2*len(vi),np.float32).reshape(-1,2)
      sample=pix[(u[:,1]*height).astype(int)%height,(u[:,0]*width).astype(int)%width,:]
      sample=sample[:,:3]*sample[:,3:]+(1-sample[:,3:])*np.array([.301,.127,.056])
      rgb[vi]*=np.where((u[:,0]<.86)[:,None],np.maximum(sample,[.178,.061,.022]),sample)
    if a.domain=='POINT':rgb=data(a.data,'color',4*n,np.float32).reshape(-1,4)[:,:3]
   if k=='traits' and o.name.startswith('Sourcil') and rune:rgb[:]=(.05,.018,.023)
  if k=='cheveux':
   # Two stroke coordinates. Existing strips already have a strand atlas.
   st=np.zeros((n,2))
   if m.uv_layers.active:
    vi=data(m.loops,'vertex_index',len(m.loops),np.int32)
    st[vi]=data(m.uv_layers.active.data,'uv',2*len(vi),np.float32).reshape(-1,2)
    if o.name.startswith('Mica ·'):rgb[st[:,0]<.86]=np.maximum(rgb[st[:,0]<.86],[.26,.092,.032])
   else:
    grid=15 if o.name.startswith('Ruban de cheveux') else 23 if 'Raie' in o.name else 10 if 'Frange' in o.name else 0
    if not grid:
     st[:,0]=.381
     st[:,1]=.47
    if grid:
     st[:,0]=np.arange(n)%grid/(grid-1)/8
     st[:,1]=(np.arange(n)//grid%33)/32
   uv.append(st)
  cols.append(np.sqrt(rgb.clip(0,1))*255)
  if k in ('visage','iris','iris-g','nacre'):
   u=np.zeros((n,2))
   u[data(m.loops,'vertex_index',len(m.loops),np.int32)]=data(m.uv_layers.active.data,'uv',2*len(m.loops),np.float32).reshape(-1,2)
   uv.append(u)
 base=np.concatenate(pos);f=np.concatenate(ids)
 morph=k in ('visage','traits','iris','iris-g')
 print(k,len(base),len(f),base.min(0),base.max(0),flush=True)
 a=bytearray(struct.pack('<12sIIii',k.encode(),len(base),f.size,int(bool(uv)),4 if morph else 0))
 a+=np.rint(base*7000).astype('<i2').tobytes()+np.concatenate(cols).astype('u1').tobytes()
 a+=f.astype('<u4' if count>65535 else '<u2').tobytes()
 if uv:a+=np.rint(np.concatenate(uv)*32000).astype('<i2').tobytes()
 if morph:
  for frame in (25,49,73,97):
   s.frame_set(frame)
   delta=np.concatenate([coords(o,g) for o in obs])-base
   a+=np.rint(delta*40000).clip(-32767,32767).astype('<i2').tobytes()
  s.frame_set(1)
 encoded.append(a)
with open(name+'.portrait','wb') as out:out.write(gzip.compress(b''.join(encoded),6,mtime=0))
