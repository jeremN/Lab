"""Generate a tileable linear hull atlas. R reflectance, G height, B exposed metal."""
from pathlib import Path
import numpy as np
from scipy.ndimage import gaussian_filter as blur, distance_transform_edt
from PIL import Image, ImageDraw

size=1024
rng=np.random.default_rng(731)
rand=rng.integers
def noise(sigma):
    n=blur(rng.standard_normal((size,size)),sigma,mode='wrap')
    return n/n.std()
def rect(x,y,w,h):
    return x,y,x+w-1,y+h-1
sheet=Image.new('RGB',(size,size))
paint=ImageDraw.Draw(sheet)
y=0
while y<size:
    h=min(size-y,int(rng.choice([64,96,128,160])))
    x=0
    while x<size:
        w=min(size-x,int(rng.choice([64,96,144,192,256,320])))
        base=int(rand(135,207))
        paint.rectangle(rect(x+1,y+1,w-2,h-2),(base,154,0),outline=(94,109,0))
        for a in [x+8,x+w-10]:
            for b in [y+8,y+h-10]:
                paint.ellipse(rect(a,b,4,4),(64,78,0),outline=(201,195,16))
        if w>110 and h>50:
            if rand(4)==0:
                for k in range(7):
                    paint.rectangle(rect(x+23+k*8,y+13,5,21),(56,73,3),outline=(96,121,0))
            if rand(3)==0:
                paint.rounded_rectangle(rect(x+w-56,y+h-43,38,28),4,(base-27,142,0),(55,68,0),2)
                paint.rectangle(rect(x+w-47,y+h-25,14,4),(69,68,0))
            for k in range(3):
                paint.rectangle(rect(x+14,y+h-23+k*4,int(rand(9,28)),2),(210,153,0))
        x+=w
    y+=h
for _ in range(840):
    x,y=rand(size,size=2)
    paint.line((x,y,x+rand(-43,44),y+rand(-19,20)),(208,122,int(rand(15,167))))
base,height,scratch=np.asarray(sheet,dtype=float).transpose(2,0,1)
fine=noise(.48)
mottle=noise(4)
grain=noise((.69,5))
oxide=noise(19)
edge=distance_transform_edt(height>119)
chips=np.clip((fine*.67+mottle*.63+oxide*.31-1.11-edge*.129)*195,0,255)
chips=np.maximum(chips,scratch)
tone=base+fine*20+mottle*12+oxide*15+grain*10-42*np.exp(-edge*.16)
height=blur(height,.81,mode='wrap')+fine*3+grain*2-chips*.13
atlas=np.stack([tone,height,chips],axis=-1).clip(0,255).astype('uint8')
Image.fromarray(atlas).save(Path('labs/sillage/patina.webp'),quality=94,method=6)

# A second tile in linear space. Keep the two slope channels independent
# (lossy chroma subsampling would smear the screw heads and narrow grooves).
die=Image.new('L',(size,size),128)
tool=ImageDraw.Draw(die)
for j in range(8):
    for i in range(4):
        x,y=i*256,j*128
        cut=int(rand(8,29))
        border=[(x+cut,y+3),(x+245,y+3),(x+253,y+11),(x+253,y+109),
                (x+235,y+125),(x+3,y+125),(x+3,y+cut)]
        tool.polygon(border,fill=143,outline=33,width=2)
        for u,v in [(11,34),(11,111),(240,13),(240,90)]:
            tool.ellipse(rect(x+u-4,y+v-4,9,9),191,outline=32)
            tool.line((x+u-2,y+v-1,x+u+2,y+v+1),83,width=2)
        k=rand(5)
        if k==1:
            tool.rounded_rectangle(rect(x+31,y+23,106,82),11,95,outline=51,width=3)
            for u in range(8):
                tool.rectangle(rect(x+40+u*12,y+31,7,66),158)
        elif k==2:
            for r,h in [(42,55),(36,175),(29,83),(26,151),(11,56)]:
                tool.ellipse(rect(x+79-r,y+65-r,r*2,r*2),h)
            tool.line((x+62,y+64,x+96,y+64),78,width=4)
        elif k==3:
            tool.rounded_rectangle(rect(x+32,y+23,163,81),7,130,outline=42,width=3)
            for u in (41,163):
                for v in (30,87):
                    tool.rectangle(rect(x+u,y+v,21,8),55)
                    tool.rectangle(rect(x+u+3,y+v,12,5),163)
        for v in range(4):
            tool.rectangle(rect(x+203,y+75+v*6,int(rand(8,25)),2),91)
h=blur(np.asarray(die,dtype=float),.96,mode='wrap')
dx,dy=[np.roll(h,1,axis=a)-np.roll(h,-1,axis=a) for a in (1,0)]
brushed=noise((.56,8))
slope=np.stack([128+1.6*dx,128-1.6*dy,128+(h-143)*1.44+brushed*7],axis=-1)
slope=(np.round(slope/4)*4).clip(0,255).astype('uint8')
Image.fromarray(slope).save(Path('labs/sillage/tooling.webp'),lossless=True,method=6)
