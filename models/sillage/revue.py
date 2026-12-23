"""Generate the silhouette review from the shipped meshes. Requires numpy and Pillow."""
from pathlib import Path
import json
import struct
import numpy as np
from PIL import Image,ImageDraw,ImageFont

folder=Path(__file__).resolve().parents[2]/'labs/sillage'
scenery=set('anneau relais convoi epave tuyere panneau breche fer carbone silice'.split())
def triangles(path):
    if path.suffix=='.json':
        for _,_,v,f,*_ in json.loads(path.read_text()):
            pts=np.array(v).reshape(-1,3)
            yield pts[np.array(f).reshape(-1,3)]
        return
    data=path.read_bytes()
    assert data[:4]==b'S122'
    i=4
    while i<len(data):
        _,n,m=struct.unpack_from('<bHH',data,i)
        i+=5
        points=np.ndarray((n,3),'<i2',data,i,(13,2)).astype(float)[:,[1,0,2]]
        i+=13*n
        faces=np.ndarray((m,3),'<u2',data,i,(7,2))
        i+=7*m
        yield points[faces]
    assert i==len(data)

files=sorted(p for p in folder.glob('*.json') if p.stem!='titan')+[p for p in sorted(folder.glob('*.bin')) if p.stem not in scenery]
cols=4
rows=(len(files)+cols-1)//cols
canvas=Image.new('RGB',(cols*480,rows*320+94),'#101721')
draw=ImageDraw.Draw(canvas)
font=ImageFont.truetype('DejaVuSans.ttf',19)
small=ImageFont.truetype('DejaVuSans.ttf',15)
draw.text((24,16),'SILLAGE     /     REVUE DES SILHOUETTES     +     '+str(len(files))+' MAILLAGES',font=font,fill='#ffce85')
draw.text((24,50),'Dessus et profil à échelle commune par case   ·   Dimensions normalisées entre les coques   ·   Teintes de contrôle sans textures',font=small,fill='#aabccc')
for i,path in enumerate(files):
    tri=np.concatenate(list(triangles(path)))
    assert np.isfinite(tri).all()
    lo=tri.min(axis=(0,1))
    hi=tri.max(axis=(0,1))
    x,y=i%cols*480,i//cols*320+94
    draw.rectangle((x+6,y+4,x+474,y+316),fill='#192433')
    draw.text((x+18,y+12),path.stem.upper(),font=font,fill='#ffce85')
    draw.text((x+461,y+17),f'{len(tri):,} tri'.replace(',',' '),font=small,anchor='ra',fill='#acbacb')
    scale=min(432/(hi[1]-lo[1]),124/max((hi-lo)[[0,2]]))
    tri=(tri-(hi+lo)/2)*scale
    for a,b,off in ((0,2,110),(2,0,246)):
        normals=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0])
        normals/=np.maximum(np.linalg.norm(normals,axis=1)[:,None],1e-10)
        values=(49+np.abs(normals[:,b]*.59+normals[:,a]*.71+normals[:,1]*.36)*156).astype(int)
        coords=np.stack((x+240-tri[:,:,1],y+off-tri[:,:,a]),axis=-1).reshape(-1,6).tolist()
        for k in tri[:,:,b].mean(axis=1).argsort():
            c=int(values[k])
            draw.polygon(coords[k],fill=(c-16,c,c+14))
canvas.save(folder/'planches/revue.webp',quality=92)
