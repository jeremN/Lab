"""Tailored rest shape and corrective deltas on the same vertex order as 3.5."""
import gzip
def cut():
 for obj in parts:
  cape=bool(obj.get('cape'))
  skirt=obj.name.startswith('Plissé')
  if not (cape or skirt or obj.get('fabric')):continue
  n=88 if cape else 108 if skirt else 32
  rows=len(obj.data.vertices)//n
  assert n*rows==len(obj.data.vertices)
  arm=obj.get('arm');leg=obj.get('leg')
  side=arm or leg or 1
  for i in range(rows):
   row=obj.data.vertices[i*n:(i+1)*n]
   center=sum((v.co for v in row),Vector())/n
   h=i/(rows-1)
   for j,v in enumerate(row):
    a=j*tau/n
    def pinch(t,w):
     return exp(-((h-t)/w)**2)
    if cape or skirt:
     # All border rings follow the same angular cut as the panel.
     f=(.041*cos(7*a+.18)+.017*sin(17*a)) if cape else (.048*cos(9*a+.67)+.018*cos(18*a+1.4))
    else:
     # Pin at both cuffs. Paired ridge and valley on the bias.
     angle=a+.4*side
     t=(.51 if arm else .425)+.098*sin(angle)+.035*sin(2*angle)
     bias=.18+.067*sin(3*angle)
     f=.112*pinch(t,.058)-.108*pinch(t+.08,.047)+.063*pinch(bias,.072)*cos(6*angle)
     if not arm and not leg:f=.064*cos(3*a+9*h)*pinch(.4,.22)
     f*=min(1,h*8,(1-h)*8)
    delta=(v.co-center)*f
    v.co+=delta
    if obj.data.shape_keys:
     for block in obj.data.shape_keys.key_blocks:block.data[v.index].co+=delta
  obj.data.update()
 b.context.view_layer.update()
cut()
def offsets(frame,action):
 s.frame_set(frame)
 v=vertices(b.context.evaluated_depsgraph_get())
 orig=stored if not action else np.ndarray((len(v),3),'<i2',Path(name+'-'+action+'.bin').read_bytes(),offset=24,strides=(9,2))/5000
 diff=np.rint((v-orig)*5000)
 # Only the garment panels are replaced.
 idx=[];k=0
 for obj in parts:
  count=len(obj.data.vertices)
  if obj.get('fabric') or obj.get('cape') or obj.name.startswith('Plissé'):idx.extend(range(k,k+count))
  k+=count
 assert k==len(v)
 changed=np.asarray(idx)[np.any(abs(diff[idx])>1,axis=1)]
 assert abs(diff[changed]).max()<1100,(frame,abs(diff[changed]).max())
 return struct.pack('<H',len(changed))+np.column_stack([changed,diff[changed]]).astype('<i2').tobytes()
payload=offsets(1,'')
rig.data.pose_position='POSE'
for frame,key in enumerate(('course','revers','appui','elan'),1):payload+=offsets(frame,key)
Path(name+'.patron').write_bytes(gzip.compress(payload,mtime=0))
