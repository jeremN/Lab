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
