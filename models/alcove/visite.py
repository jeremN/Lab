"""blender -b models/alcove/Quartier.blend -P models/alcove/visite.py"""
import bpy,json
from pathlib import Path
from collections import defaultdict
groups=defaultdict(list)
for o in bpy.context.scene.objects:
    if o.type!='MESH' or not o.data.materials:continue
    if o.data.name.startswith('Prairie'):continue
    groups[o.data].append(o)
data=[]
for m,objects in groups.items():
    c=m.materials[0].name[:6]
    vs=[round(x,4) for v in m.vertices for x in v.co]
    idx=[x for f in m.loop_triangles for x in f.vertices]
    instances=[[round(x,4) for col in o.matrix_world.col for x in col] for o in objects]
    data.append([c,vs,idx,instances])
print(len(groups),sum(len(f)*len(i)//3 for c,v,f,i in data))
Path("labs/alcove", "quais.json" if bpy.context.scene.get("quais") else "village.json").write_text(json.dumps(data,separators=(',',':')))
