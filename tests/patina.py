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
        if family=='ecarlate':
            # Hull-space proportions, independent of the inspection camera.
            points=[pt for row in parts for pt in zip(*[iter(row[2])]*3)]
            end=max(p[1] for p in points)
            length=end-min(p[1] for p in points)
            nose=[p for p in points if p[1]>=end-length*.25]
            def span(axis):
                return (max(p[axis] for p in nose)-min(p[axis] for p in nose))/length
            assert span(0)<.20
            if suffix.startswith('-ii-'):
                assert .12<span(2)<.54
                continue
            low,high={'':(.18,.24),'-b':(.12,.18),'-c':(.53,.63)}[suffix]
            assert low<span(2)<high
