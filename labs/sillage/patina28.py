"""Generate seamless packed mineral, brushed metal and oxide fields for the port."""
import numpy as np
from PIL import Image
rng=np.random.default_rng(2831)
size=2048
def field(nx,ny):
    grid=rng.normal(size=(ny,nx)).astype('float32')
    def axis(n):
        t=np.arange(size,dtype='float32')*n/size
        i=t.astype(int);v=t-i
        return i,(i+1)%n,(v*v*(3-2*v)).astype('float32')
    a,b,f=axis(nx);u,v,g=axis(ny)
    x=grid[:,a]*(1-f)+grid[:,b]*f
    return x[u]*(1-g[:,None])+x[v]*g[:,None]
stone=sum(field(2**i,2**i)*.87**(i-3) for i in range(3,12))
brush=field(17,1540)+.4*field(182,1700)+.25*stone
runoff=field(225,11)+.53*field(730,28)+.44*stone
atlas=np.stack([127+31*stone,127+43*brush,96+47*runoff],axis=-1)
Image.fromarray(np.clip(atlas,0,255).astype('uint8')).save('mineral.webp',quality=52)
Image.fromarray(np.clip(atlas,0,255).astype('uint8')).resize((1024,1024)).save('mineral-lite.webp',quality=60)
