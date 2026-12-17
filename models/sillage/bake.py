"""Bake Sillage's packed detail maps. Run with Python, NumPy, SciPy and Pillow."""
from pathlib import Path
import struct,sys
import numpy as np
from PIL import Image,ImageDraw,ImageFont
from scipy.ndimage import distance_transform_edt,gaussian_filter

root=Path(__file__).resolve().parents[2]/'labs/sillage'
size=2048
def raster(name):
    world=np.full((size,size,3),np.nan,np.float32)
    with (root/(name+'.bin')).open('rb') as f:
        assert f.read(4)==b'S122'
        while head:=f.read(5):
            _,n,m=struct.unpack('<bHH',head)
            v=np.fromfile(f,dtype='3<i2,3i1,2<u2',count=n)
            uv=v['f2'].astype(float)*size/65535-.5
            xyz=v['f0'].astype(float)/16000
            for ids in np.fromfile(f,dtype='3<u2,u1',count=m)['f0']:
                tri=uv[ids]
                (a,b),(c,d),(e,g)=tri
                w=(c-a)*(g-b)-(e-a)*(d-b)
                if abs(w)<.01:continue
                l,t=np.ceil(tri.min(0)).astype(int)
                r,h=np.floor(tri.max(0)).astype(int)
                if l>r or t>h:continue
                j,i=np.mgrid[t:h+1,l:r+1]
                s=((i-a)*(g-b)-(j-b)*(e-a))/w
                u=((j-b)*(c-a)-(i-a)*(d-b))/w
                take=(s>=0)&(u>=0)&(s+u<=1)
                p,q,r=xyz[ids]
                world[j[take],i[take]]=p+s[take,None]*(q-p)+u[take,None]*(r-p)
    return world

def bake(name):
    hull=raster(name)
    valid=np.isfinite(hull[:,:,0])
    x,y,z=hull[valid].T
    if name=='chrysalide':
        # Interleaved lamellae and branching capillaries in hull space.
        flow=abs(y)+.43*z+.19*x+.046*np.sin(4*x+z*13)
        phase=flow*164+2*np.sin(flow*52+x*8)+.53*np.sin(72*z+31*x)
        vein=np.maximum(0,np.cos(phase))**9
        value=130+18*np.sin(phase*2)+11*np.cos(phase*3+x*19)-78*vein
        value+=np.random.default_rng(312).normal(0,9,len(x))
        paint=vein*180
        labels=114+94*np.sin(phase*.24+x*5)
    else:
        # Draw welds, access fasteners and scoring in hull space, then sample
        # them in each island. Adjacent faces share the same pattern at seams.
        u=(x+2)*720
        v=(abs(y)+.65*z)*720
        a,b=u%95,v%56
        seed=np.random.default_rng(451 if name=='zenith' else 246)
        k=np.floor(u/95)+53*np.floor(v/56)
        mottled=gaussian_filter(seed.normal(size=valid.shape).astype('f'),3)[valid]
        value=128+13*np.sin(k*17)+mottled*105+seed.normal(0,7,len(x))
        value[(a<1.6)|(b<1.8)]=48
        value[(a>93)|(b>54)]=168
        value[((a-7)**2+(b-6)**2<6)|((a-88)**2+(b-50)**2<6)]=30
        value[(a>11)&(a<65)&(b>12)&(b<13)]+=32
        # R alloy and microsurface, G lacquer, B painted maintenance stencils.
        paint=np.zeros_like(x)
        for start in [-1.25,-.19 if name=='zenith' else -.493,.725]:
            stripe=(x-start+.11*abs(y))
            paint[((abs(stripe)<.026)|(abs(stripe-.043)<.005))&(z>-.146)&(abs(y)>.1)]=225
        paint[(z>0)&(abs(y)>.64)&(abs(x+.96)<.094)&((u+v)%23<10)]=246
        sheet=Image.new('L',(2880,1440))
        pen=ImageDraw.Draw(sheet)
        for sign in (-1,1):
            for text,px,py,scale in [('Z-486' if name=='zenith' else 'R-246',.528,.329 if name=='zenith' else .18,35),
                                    ('DANGER',-1.11,.616,17),('NO STEP',-.465,.167,14),('01',1.117,.174,19)]:
                f=ImageFont.truetype('DejaVuSans-Bold.ttf',scale)
                pen.text(((px+2)*720,(1+sign*py)*720),text,anchor='mm',font=f,fill=255)
        labels=np.asarray(sheet)[np.clip(((y+1)*720).astype(int),0,1439),u.astype(int)]*(z>0)
    ink=np.zeros((*valid.shape,3),np.uint8)
    ink[valid]=np.stack([value,paint,labels],axis=1).clip(0,255).astype('uint8')
    nearest=distance_transform_edt(~valid,return_distances=False,return_indices=True)
    image=Image.fromarray(ink[tuple(nearest)])
    print(name,round(valid.mean(),3),len(x),int((labels>0).sum()))
    for res in (2048,1024):
        image.resize((res,res),Image.Resampling.LANCZOS).save(root/f'{name}-{res}.webp',quality=92,method=5)

for name in sys.argv[1:] or ['zenith','rempart','chrysalide']:bake(name)
