"""Check the per-vertex visibility exported by Blender for each rigid module."""
import base64
import json
from pathlib import Path
from math import isfinite

root=Path(__file__).resolve().parents[1]/'labs/sillage'
for family in ('salve','ecarlate'):
    for suffix in (('','-b','-c') if family=='salve' else ('','-b','-c','-ii-a','-ii-b','-ii-c')):
        parts=json.loads((root/(family+suffix+'.json')).read_text())
        tags=set()
        for tag,material,verts,indices,encoded,edges in parts:
            tags.add(tag)
            ao=base64.b64decode(encoded,validate=True)
            assert len(base64.b64decode(edges,validate=True))==len(ao)
            assert len(verts)==3*len(ao) and len(indices)%3==0
            assert min(indices)>=0 and max(indices)<len(ao)
            assert all(map(isfinite,verts)) and 0<=material<=5
            assert min(ao)>0
        assert {'port','starboard','bridge','engine','core','gun'}<=tags
        assert any(min(base64.b64decode(row[4]))<128 for row in parts)
        assert any(255 in base64.b64decode(row[5]) for row in parts)
        if family+suffix=='salve-b':
            # Width of each shoulder at the drawing stations, measured from the spine.
            unit=9.2/834
            for sign,tag in [(-1,'port'),(1,'starboard')]:
                pts=[pt for row in parts if row[0]==tag for pt in zip(*[iter(row[2])]*3)]
                for q,width in [(32,.81),(249,34),(402,60),(614,97),(769,121)]:
                    beam=max(sign*x/unit for x,y,z in pts if abs(y/unit-449+q)<.2)
                    assert abs(beam-width)<1,(tag,q,beam)
            guns=[pt for row in parts if row[0]=='gun' for pt in zip(*[iter(row[2])]*3)]
            assert min(abs(x) for x,y,z in guns)>25*unit
            assert abs(max(x for x,y,z in guns)+min(x for x,y,z in guns))<.001
        if family+suffix=='salve-c':
            # The slot between the blades must stay open forward of the saddle.
            unit=9.2/839
            for tag,_,verts,*_ in parts:
                for x,y,z in zip(*[iter(verts)]*3):
                    q=451.5-y/unit
                    if q<613 or q>713:assert abs(x)>47*unit,(tag,x,q)
                    if tag=='gun':assert abs(x)<21*unit and 613<q<695
                    if tag=='core':assert 634<q<713
            assert sum(len(row[3]) for row in parts)<20000*3
        if family=='ecarlate':
            # Hull-space proportions, independent of the inspection camera.
            points=[pt for row in parts for pt in zip(*[iter(row[2])]*3)]
            end=max(p[1] for p in points)
            length=end-min(p[1] for p in points)
            nose=[p for p in points if p[1]>=end-length*.25]
            def span(axis):
                return (max(p[axis] for p in nose)-min(p[axis] for p in nose))/length
            if suffix=='-ii-b':
                # Broad shoulders and the first double turret enter the forward quarter.
                assert .199<span(0)<.206
                assert abs(length-872*12.2/890)<.001
            else:assert span(0)<.20
            # The split jaw has more depth than the dry dock. Each series
            # has independent limits so a copied profile cannot pass as 01-03.
            # I A profile spans about 170 px over 855 px at the first quarter.
            if not suffix:
                assert .15<span(0)<.17
                sockets=json.loads((root/'nozzles.js').read_text().split('nozzles=')[1])['ecarlate']
                assert len(sockets)==24
                for sign,tag in [(-1,'port'),(1,'starboard')]:
                    for side in (-1,1):
                        bank=[row for row in sockets if row[0]==tag and side*row[3]>0]
                        assert len(bank)==6 and len({row[2] for row in bank})==3
                        assert all(sign*row[4]>0 and row[5]>0 for row in bank)
            if suffix=='-b':
                # Profile 23..841, forward quarter roughly 107 px high.
                assert abs(length-12.2)<.01
                for axis,expected in [(0,216),(2,303)]:
                    coords=[pt[axis] for pt in points]
                    assert abs((max(coords)-min(coords))*818/length-expected)<3
            if suffix=='-c':
                # I C: 304 px of height over 811 px from blade to exhaust.
                assert abs(length-12.1)<.01 and span(0)<.10
                u=12.1/811
                top=max(nose,key=lambda v:v[2])
                heel=min(nose,key=lambda v:v[2])
                assert 97<(top[1]-heel[1])/u<104
                # Both radiator booms must stay separated at the midline.
                assert min(abs(z) for x,y,z in points if y<(435.5-622)*u)>4*u
            low,high={'':(.185,.205),'-b':(.125,.14),'-c':(.37,.38),
                      '-ii-a':(.23,.25),'-ii-b':(.137,.145),'-ii-c':(.488,.491)}[suffix]
            assert low<span(2)<high,(suffix,span(2))
        # Cast a ray from astern through the centre of each exhaust.
        # The first surface must be the luminous injector, never the armour.
        axes={'salve':[(-89*9.2/786,0),(89*9.2/786,0)],
              'salve-b':[(x*9.2/834,17*9.2/834) for x in (-66,-22,22,66)],
              'salve-c':[(x*9.2/839,11*9.2/839) for x in (-90,90)],
              'ecarlate-c':[(0,z*12.1/811) for z in (-34,34)],
              'ecarlate-b':[(0,z*12.2/818) for z in (-29,12,53)],
              'ecarlate':[(0,z*11.32/855) for z in (-63,-21,21,63)],
              'ecarlate-ii-a':[(x*12.2/818,z*12.2/818) for x in (-30,30) for z in (-39,5,49)],
              'ecarlate-ii-b':[(x*12.2/890,z*12.2/890) for x in (-38,38) for z in (-34,3,40)],
              'ecarlate-ii-c':[(x*12.2/870,z*12.2/870) for x in (-27,27) for z in (-192,-72)]}
        for x,z in axes.get(family+suffix,[]):
            hits=[]
            for tag,material,verts,indices,*_ in parts:
                for i,j,k in zip(*[iter(indices)]*3):
                    a,b,c=(verts[3*n:3*n+3] for n in (i,j,k))
                    def area(p,q):
                        return (p[0]-x)*(q[2]-z)-(p[2]-z)*(q[0]-x)
                    u,v,w=area(b,c),area(c,a),area(a,b)
                    if abs(u+v+w)<1e-10 or min(u,v,w)<0<max(u,v,w):
                        continue
                    hits.append(((u*a[1]+v*b[1]+w*c[1])/(u+v+w),tag,material))
            assert hits and min(hits)[1:]==('engine',3),(family,suffix,x,z,hits[:2])
