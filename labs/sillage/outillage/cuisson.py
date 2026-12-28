"""Bake the assembled S122 surface from the game buffer. Run from labs/sillage."""
import numpy as np, struct,sys,json
from PIL import Image,ImageDraw
from scipy.spatial import cKDTree
from scipy import ndimage as ndi
from pathlib import Path
root=Path(sys.argv[1])
sys.path.insert(0,str(root/'image-to-sculpt-main/skills/image-to-sculpt/scripts'))
from i2s.register import surface_points
from i2s.geom import unit
ship=sys.argv[2] if len(sys.argv)>2 else 'rempart'
assert ship in ('zenith','chrysalide','rempart','atlas')
b=Path(ship+'.bin').read_bytes()
assert b[:4]==b'S122'
i=4;vertices=[];faces=[];offset=0
while i<len(b):
    j,n,l=struct.unpack_from('<bHH',b,i);i+=5
    v=np.array(list(struct.iter_unpack('<3h3b2H',b[i:i+n*13])));i+=n*13
    f=np.array(list(struct.iter_unpack('<3HB',b[i:i+l*7])));i+=l*7
    f[:,:3]+=offset;offset+=n
    vertices.append(v);faces.append(f)
V=np.concatenate(vertices);F=np.concatenate(faces)
P=V[:,:3]/16000;N=unit(V[:,3:6]);uv=V[:,6:]/65535
tri=F[:,:3]
print('faces',len(F),'uv bounds',uv.min(0),uv.max(0))
# Estimate occlusion with a deterministic area-weighted point cloud.
cloud,_=surface_points(P,tri,240000,seed=12)
tree=cKDTree(cloud)
# Sample UV islands at texel centres, excluding thin and degenerate UVs.
S=1536
A=uv[tri]*S
B=A[:,1]-A[:,0];C=A[:,2]-A[:,0]
D=B[:,0]*C[:,1]-B[:,1]*C[:,0]
cover=Image.new('I',(S,S),-1);draw=ImageDraw.Draw(cover)
for j in np.argsort(abs(D)):
    if abs(D[j])>.04:draw.polygon(list(map(tuple,A[j])),fill=int(j))
idx=np.asarray(cover)
y,x=np.where(idx>=0);f=idx[y,x]
print(len(x),'covered')
# Sculta's perforated access cover becomes a signed-distance relief stamp.
glb=(root/'bride.glb').read_bytes();k=struct.unpack_from('<I',glb,12)[0]
g=json.loads(glb[20:20+k])
def data(i,t):
    a=g['accessors'][i];v=g['bufferViews'][a['bufferView']]
    return np.frombuffer(glb,t,offset=28+k+v.get('byteOffset',0),count=a['count']*(3 if i==0 else 1))
pts=data(0,'<f4').reshape(-1,3)
lid=Image.new('L',(512,264));pen=ImageDraw.Draw(lid)
for face in data(2,'<u2').reshape(-1,3):
    p=pts[face]
    if p[:,1].min()>.12:pen.polygon([((a+1.6)*160,(z+.825)*160) for a,_,z in p],fill=255)
lid=np.array(lid)>0
assert .1<lid.mean()<.95
stamp=ndi.distance_transform_edt(lid)-ndi.distance_transform_edt(~lid)
base=np.asarray(Image.open(root/'maps/alliage_albedo.png'))[:,:,0]/255
orm=np.asarray(Image.open(root/'maps/alliage_orm.png'))/255
result=np.zeros((S,S,3),np.uint8)
for t in range(0,len(x),30000):
    sl=slice(t,t+30000);j=f[sl]
    delta=np.c_[x[sl]+.5,y[sl]+.5]-A[j,0]
    u=(delta[:,0]*C[j,1]-delta[:,1]*C[j,0])/D[j]
    v=(delta[:,1]*B[j,0]-delta[:,0]*B[j,1])/D[j]
    weight=np.clip(np.c_[1-u-v,u,v],0,1);weight/=weight.sum(1)[:,None]
    p=np.einsum('ij,ijk->ik',weight,P[tri[j]])
    n=unit(np.einsum('ij,ijk->ik',weight,N[tri[j]]))
    d,_=tree.query(p+n*.025,k=5,workers=3)
    cavity=np.clip((.025-d.mean(1))/.019,0,1)
    # A convex edge leaves fewer near neighbours than a large flat plate.
    d,nb=tree.query(p,k=18,workers=3)
    ledge=np.clip(-np.einsum('ijk,ik->ij',cloud[nb]-p[:,None],n).mean(1)*220,0,1)
    X,Y,Z=p.T
    i0=((X*.75+Z*.46)*1024).astype(int)%1024
    i1=((Y*.82+Z*.93)*1024).astype(int)%1024
    brush=base[i1,i0];rust=orm[i1,i0,1];scratch=orm[i1,i0,2]
    metal=.52+(brush-.5)*.8+(rust-.49)*.84
    polish=ledge*(.45+rust)+scratch**3*np.clip((brush-.46)*4,0,.92)
    # Paired covers recessed in the outer engine cowls.
    sx=(X+.92)*2240+256;sy=(Z-.02)*2240+132
    inside=(ship=='rempart')&(sx>=0)&(sx<512)&(sy>=0)&(sy<264)&(np.abs(Y)>.78)
    r=stamp[sy[inside].astype(int),sx[inside].astype(int)]
    metal[inside]+=.08*np.sign(r)
    cavity[inside]+=np.exp(-abs(r+4)/6)*.9
    polish[inside]+=np.exp(-abs(r-4)/4)
    result[y[sl],x[sl]]=np.uint8(np.clip(np.c_[metal,cavity,polish],0,1)*255)
# Pad charts into unused pixels before mip generation.
pad=ndi.distance_transform_edt(idx<0,return_distances=False,return_indices=True)
im=Image.fromarray(result[tuple(pad)])
im.save(ship+'-service.webp',quality=92,method=6)
im.resize((768,768),Image.Resampling.LANCZOS).save(ship+'-service-mobile.webp',quality=89)
print(result[y,x].mean(0))
