"""Contrôle du profil des deux magasins de Salve A en projection orthographique."""
import json
from pathlib import Path

hull=json.loads((Path(__file__).resolve().parents[1]/'labs/sillage/salve.json').read_text())
scale=9.2/786

def visible(side,column,height):
    # Intersect the lateral sightline with each projected triangle.
    y=(439-column)*scale
    z=height*scale
    hits=[]
    for tag,material,verts,indices,*_ in hull:
        for i,j,k in zip(*[iter(indices)]*3):
            a,b,c=(verts[3*n:3*n+3] for n in (i,j,k))
            def area(p,q):
                return (p[1]-y)*(q[2]-z)-(p[2]-z)*(q[1]-y)
            u,v,w=area(b,c),area(c,a),area(a,b)
            if abs(u+v+w)<1e-10 or min(u,v,w)<0<max(u,v,w):
                continue
            hits.append((side*(a[0]*u+b[0]*v+c[0]*w)/(u+v+w),material))
    assert hits
    return max(hits)

# Three exposed cells bounded by the forward armour and the sliding cover.
for column,height,material in [(332,29,4),(355,29,5),(382,29,5),(409,29,5),(433,34,4)]:
    left,right=[visible(s,column,height) for s in (-1,1)]
    assert left[1]==right[1]==material,(column,left,right)
    assert abs(left[0]-right[0])<.001,(column,left,right)

# In cross section the outboard plate should climb towards the hatch.
# Guard against a return to a near-vertical slab on either side.
for column in (455,505,534):
    for side in (-1,1):
        widths=[visible(side,column,z)[0]/scale for z in (7,17,25,31)]
        assert all(a>b for a,b in zip(widths,widths[1:])),(column,side,widths)
        assert 24<widths[0]-widths[-1]<37,(column,side,widths)
