"""Section drawings in station units. Run with Python + Pillow before Blender."""
# station, transverse centre, altitude, half beam, half height
keel=[(0,0,-9,6,5),(95,0,-5,24,17),(312,0,0,43,39),(506,0,5,55,60),(610,0,6,55,55),(705,0,0,43,42),(752,0,0,37,35)]
chine=[(102,25,-5,2,4),(288,46,-4,12,16),(456,70,0,26,34),(592,93,0,38,40),(690,108,-6,32,28),(775,132,-17,6,7)]
bridge=[(265,0,25,5,3),(437,0,53,20,16),(512,0,62,18,16),(562,0,56,10,9)]
tug=[(0,-46,0,19,17),(47,-46,0,48,39),(145,-46,4,50,45),(201,-46,0,30,30),(579,-46,0,26,26),(630,-46,0,52,48),(725,-46,0,50,46)]
def shapes(cargo):
    if cargo:
        yield tug,1
        yield [(125,40,0,94,12),(640,40,0,94,12)],0
        for i in range(4):
            q=148+i*119
            yield [(q,80,0,47,45),(q+9,80,0,63,59),(q+106,80,0,63,59),(q+114,80,0,47,45)],4 if i==2 else 1
        yield [(43,-46,34,32,8),(75,-46,52,40,13),(134,-46,46,34,15)],4
    else:
        yield keel,1
        yield bridge,5
        for s in [-1,1]:
            yield [(q,x*s,z,w,h) for q,x,z,w,h in chine],1
            yield [(260,42*s,0,15,7),(625,68*s,0,50,12)],0
    x=-46 if cargo else 0
    yield [(710,x,0,34,34),(756,x,0,29,29),(790,x,0,36,36)],5
def ring(row):
    q,x,z,w,h=row
    return [(q,x+w*a,z+h*b) for a,b in [(-.45,-1),(.45,-1),(1,-.45),(1,.45),(.45,1),(-.45,1),(-1,.45),(-1,-.45)]]
if __name__=='__main__':
    from PIL import Image,ImageDraw,ImageFont
    import numpy as np
    for cargo,id in enumerate(['vesper','palan']):
        im=Image.new('RGB',(2220,1550),'#e3e3da')
        d=ImageDraw.Draw(im)
        def label(x,y,t,n=24):
            d.text((x,y),t,font=ImageFont.truetype('DejaVuSansMono.ttf',n),fill='#243844')
        label(65,30,id.upper()+'   /   '+('TRANSPORTEUR   336 m' if cargo else 'FRÉGATE FURTIVE   392 m'),43)
        label(1780,48,'SILLAGE   •   25 / 0'+str(cargo+1))
        for i,(cx,cy,title,v) in enumerate([(550,359,'DORSAL',(0,0,1)),(550,830,'VENTRAL',(0,0,-1)),(550,1301,'PROFIL',(0,-1,0)),(1355,1301,'AVANT',(-1,0,0)),(1912,1301,'ARRIÈRE',(1,0,0)),(1640,594,'AXONOMÉTRIE',(-.68,-1,.59))]):
            w,h=(241 if i in (3,4) else 495),(446 if i==5 else 212)
            d.rectangle((cx-w,cy-h,cx+w,cy+h),outline='#a3afad',width=2)
            label(cx-w+13,cy-h+10,'0%d   %s'%(i+1,title))
            d.line((cx-w,cy,cx+w,cy),fill='#9aa9ad')
            v=np.array(v)/np.linalg.norm(v)
            u=np.array([1.,0,0]) if i<2 else np.cross([0,0,1],v)
            u/=np.linalg.norm(u)
            mat=np.array([u,np.cross(u,v),v])
            depth=np.full((2*h,2*w),-np.inf)
            pixels=np.zeros((2*h,2*w,4),dtype=np.uint8)
            for rows,m in shapes(cargo):
                loops=[]
                for row in rows:
                    loops.append((np.array(ring(row))-[395,20*cargo,0])@mat.T)
                def face(poly):
                    a,b,c=poly[:3]; normal=np.cross(b-a,c-a)
                    l=abs(normal@np.array([.3,-.88,.4]))/max(.01,np.linalg.norm(normal))
                    color=tuple(int(x*(.62+.52*l)) for x in [(30,38,42),(219,132,34) if cargo else (62,78,100),0,0,(208,202,180),(106,127,137)][m])
                    points=np.array(poly)*[1.15 if i==5 else 1.15]*1+[w,h,0]
                    for j in range(1,len(points)-1):
                        a,b,c=points[[0,j,j+1]]
                        x0,y0=np.maximum(0,np.floor(np.minimum(np.minimum(a,b),c))[:2].astype(int))
                        x1,y1=np.minimum([2*w,2*h],np.ceil(np.maximum(np.maximum(a,b),c))[:2].astype(int))
                        b-=a;c-=a
                        det=b[0]*c[1]-b[1]*c[0]
                        if abs(det)<.01:continue
                        y,x=np.ogrid[y0:y1,x0:x1]
                        r=((x-a[0])*c[1]-(y-a[1])*c[0])/det
                        t=((y-a[1])*b[0]-(x-a[0])*b[1])/det
                        z=a[2]+r*b[2]+t*c[2]
                        block=depth[y0:y1,x0:x1]
                        visible=(r>=0)&(t>=0)&(r+t<=1)&(z>=block)
                        block[visible]=z[visible]
                        out=pixels[y0:y1,x0:x1]
                        out[visible]=(*color,255)
                        edge=(1-r-t<.016)
                        if j==1:edge|=t<.012
                        if j==len(points)-2:edge|=r<.012
                        out[visible&edge]=(22,34,48,255)
                face(loops[0]);face(loops[-1])
                for a,b in zip(loops,loops[1:]):
                    for j in range(8):face([a[j-1],a[j],b[j],b[j-1]])
            layer=Image.fromarray(pixels)
            im.paste(layer,(cx-w,cy-h),layer)
        im.save('labs/sillage/concepts/'+id+'.png')
