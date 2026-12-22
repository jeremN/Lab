"""Check the per-vertex visibility exported by Blender for each rigid module."""
import base64
import json
from pathlib import Path
from math import isfinite

root=Path(__file__).resolve().parents[1]/'labs/sillage'
for family in ('salve','ecarlate'):
    for suffix in ('','-b','-c'):
        parts=json.loads((root/(family+suffix+'.json')).read_text())
        tags=set()
        for tag,material,verts,indices,encoded in parts:
            tags.add(tag)
            ao=base64.b64decode(encoded,validate=True)
            assert len(verts)==3*len(ao) and len(indices)%3==0
            assert min(indices)>=0 and max(indices)<len(ao)
            assert all(map(isfinite,verts)) and 0<=material<=5
            assert min(ao)>0
        assert {'port','starboard','bridge','engine','core','gun'}<=tags
        assert any(min(base64.b64decode(row[4]))<128 for row in parts)
