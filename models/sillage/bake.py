"""Bake Sillage's packed detail maps. Run with Python, NumPy, SciPy and Pillow."""
from pathlib import Path
import struct,sys
import numpy as np
from PIL import Image,ImageDraw,ImageFont
from scipy.ndimage import distance_transform_edt,gaussian_filter

root=Path(__file__).resolve().parents[2]/'labs/sillage'

def raster(name,size):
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
    size=2048 if name=="chrysalide" else 4096
    hull=raster(name,size)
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
        row=np.floor(v/56)
        shift=33*np.sin(row*45)
        pitch=112+29*np.cos(row*17)
        a,b=((u+shift)%pitch)*95/pitch,v%56
        seed=np.random.default_rng(451 if name=='zenith' else 246)
        k=np.floor((u+shift)/pitch)+53*np.floor(v/56)
        mottled=gaussian_filter(seed.normal(size=valid.shape).astype('f'),3)[valid]
        value=128+13*np.sin(k*17)+mottled*105+seed.normal(0,7,len(x))
        hatch=(np.sin(k*57)>.43)&(a>16)&(a<76)&(b>12)&(b<44)
        recess=hatch&((a<18)|(a>74)|(b<14)|(b>42))
        ribs=hatch&(np.cos(k*11)>.34)&(a>24)&(a<68)&(b>17)&(b<39)&(a%6<2)
        value[hatch]-=13
        value[recess|ribs]=56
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
        # Keep each ship's primary silhouette free of the generic fleet stripes.
        if name in ('dard','fleche','essaim','soute','nourrice','noria','foudre','citadelle','epervier','atlas','vigie','vigie-a','vigie-c'):
            paint.fill(0)
        if name in ('spectre','prisme'):
            paint.fill(0)
            paint[(abs(x+1.14)<.032)&(abs(y)>.22)]=120
        if name in ('basalte','elingue'):
            paint.fill(0)
            paint[(abs(x+1.12)<.04)&(abs(y)>.41)]=138
        if name in ('cabestan','etau'):
            paint.fill(0)
            paint[(abs(x+1.01)<.098)&(abs(y)>.35)&((u+v)%30<13)]=218
        if name in ('bastide','orque','cathedrale'):
            paint.fill(0)
            if name=='bastide':
                paint[(abs(x+.93)<.037)&(abs(y)>.425)&(z<.27)]=194
                paint[(abs(x-.72)<.047)&(abs(y)>.65)&((u+v)%29<12)]=171
            elif name=='orque':
                paint[(abs(x+.634)<.043)&(abs(y)>.91)&(z<.12)]=137
                value[x>.69]=128+.45*(value[x>.69]-128)
            else:
                paint[(abs(x+.947)<.026)&(abs(y)>.92)]=165
                paint[(abs(z+.068)<.012)&(abs(y)>.74)]=129
            paint[mottled<-.12]*=.42
        if name=='rempart':
            # Broad ceramic faces, shadowed manifolds and worn inspection stripes.
            flank=np.abs(y)
            seam=np.abs(z-(.063-.105*(x-.91)))
            nose=(x>.85)&(flank>.11)
            armor=nose&(seam>.033)
            value[armor]=128+.36*(value[armor]-128)
            value[nose&(seam<.025)]-=26
            stripe=x+.42*flank
            paint[armor&((abs(stripe-1.42)<.033)|(abs(stripe-1.49)<.007))]=211
            paint[(paint>0)&(mottled<-.15)]=74
        sheet=Image.new('L',(2880,1440))
        pen=ImageDraw.Draw(sheet)
        for sign in (-1,1):
            for text,px,py,scale in [({'bastide':'B-312','mante':'M-129','cathedrale':'C-504','dard':'D-108','orque':'O-219','milan':'M-154','zenith':'Z-486','halo':'H-812','alveole':'A-378','cabestan':'C-162','vigie':'B-731','vigie-a':'A-080','vigie-c':'C-409','atlas':'AT-146','citadelle':'CT-218','foudre':'F-112','epervier':'E-052','basalte':'B-094','etau':'ET-073','elingue':'EL-067','soute':'S-177','nourrice':'NR-139','noria':'N-108','spectre':'SP-088','prisme':'P-064','fleche':'F-038','essaim':'ES-186','anneau':'A-1200','relais':'R-08','epave':'CV-19','convoi':'CV-400','rempart':'R-246'}[name],.528,.329 if name=='zenith' else .18,35),
                                    ('DANGER',-1.11,.616,17),('NO STEP',-.465,.167,14),('01',1.117,.174,19)]:
                f=ImageFont.truetype('DejaVuSans-Bold.ttf',scale)
                pen.text(((px+2)*720,(1+sign*py)*720),text,anchor='mm',font=f,fill=255)
        labels=np.asarray(sheet)[np.clip(((y+1)*720).astype(int),0,1439),np.clip(u.astype(int),0,2879)]*(z>0)
        if name in ('vigie','vigie-c'):
            # Project hull numbers onto both cheeks, reading left to right on either side.
            mark=Image.new('L',(360,140))
            bx,bz,number=(1.233,.018,'B-731') if name=='vigie' else (.132,.055,'C-409')
            ImageDraw.Draw(mark).text((180,70),number,anchor='mm',
                                      font=ImageFont.truetype('DejaVuSans-Bold.ttf',52),fill=255)
            sel=(abs(x-bx)<.135)&(abs(z-bz)<.042)&(abs(y)>.18)&(abs(y)<.34)
            labels[sel]=np.asarray(mark)[(70-1200*(z[sel]-bz)).astype(int),
                                         (180-1200*(x[sel]-bx)*np.sign(y[sel])).astype(int)]
        if name=='vigie':
            # Avoid the generic service-hatch pattern on the array tiles.
            panel=(abs(y)>.385)&(z>.151)&(x> -1.02)&(x<.637)
            value[panel]=125+7*np.cos(103*x[panel])*np.cos(92*z[panel])
    ink=np.zeros((*valid.shape,3),np.uint8)
    ink[valid]=np.stack([value,paint,labels],axis=1).clip(0,255).astype('uint8')
    nearest=distance_transform_edt(~valid,return_distances=False,return_indices=True)
    image=Image.fromarray(ink[tuple(nearest)])
    print(name,round(valid.mean(),3),len(x),int((labels>0).sum()))
    levels=(4096,2048,1024) if size==4096 else (2048,1024)
    if size==4096:
        # Derive normals within UV islands only. Neutral padding at the boundaries.
        height=np.zeros(valid.shape,dtype='f')
        height[valid]=(value-128)/150
        dy,dx=np.gradient(gaussian_filter(height,.85))
        inside=valid & np.roll(valid,1,0) & np.roll(valid,-1,0) & np.roll(valid,1,1) & np.roll(valid,-1,1)
        packed=np.full_like(ink,128)
        packed[:,:,0][inside]=np.clip(128-310*dx[inside],36,220)
        packed[:,:,1][inside]=np.clip(128-310*dy[inside],36,220)
        packed[:,:,2][valid]=np.clip(128+.48*(128-value)+26*np.cos(k*11),40,210)
        normals=Image.fromarray(packed[tuple(nearest)])
        for res in levels:
            normals.resize((res,res),Image.Resampling.LANCZOS).save(root/f'{name}-relief-{res}.webp',quality=84,method=3)
    for res in levels:
        image.resize((res,res),Image.Resampling.LANCZOS).save(root/f'{name}-{res}.webp',quality=89,method=3)

for name in sys.argv[1:] or ['milan','zenith','rempart','chrysalide','halo','alveole','cabestan','vigie','vigie-a','vigie-c','atlas','citadelle','foudre','epervier','basalte','etau','elingue','soute','nourrice','noria','spectre','prisme','fleche','essaim','anneau','relais','convoi','epave']:bake(name)
