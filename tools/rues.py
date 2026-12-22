"""blender -b -t 4 -P tools/rues.py -- atelier"""
import json, struct, sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
sys.dont_write_bytecode=True
import miniatures as kit
from miniatures import *
slate=material('Ardoise',(.04,.087,.15))
snow=material('Givre',(.61,.74,.83))
brick=material('Brique',(.32,.092,.047))
teal=material('Patine',(.044,.27,.25))
wood=material('Chene',(.23,.115,.045))
pane=amber
def loft(mat,*rings):
    # Outward winding, with a matching number of points in each horizontal slice.
    n=len(rings[0]);end=(len(rings)-1)*n
    faces=[tuple(reversed(range(n))),tuple(range(end,end+n))]
    for j in range(0,end,n):
        for i in range(n):
            a=j+i;c=j+(i+1)%n
            faces.append((a,c,c+n,a+n))
    mesh=b.data.meshes.new(mat.name)
    mesh.from_pydata([v for ring in rings for v in ring],[],faces)
    mesh.materials.append(mat)
    parts.append((mesh,Matrix.Identity(4)))
def rect(x,y,z,w,d):
    return [(x+u*w/2,y+v*d/2,z) for u,v in [(-1,-1),(1,-1),(1,1),(-1,1)]]
def stack_at(x,y,z):
    drum(x,y,z+.48,.16,1.15,brick,.65)
    for dz,r in [(.15,.16),(.74,.13),(1.04,.16)]:drum(x,y,z+dz,r,.09,gold)
    drum(x,y,z+1.1,.105,.05,black)
def house(grand=False):
    box(0,0,.13,1,1.49,.25,iron)
    loft(brick if not grand else teal,rect(0,0,.22,.93,1.41),rect(0,0,1.61,1,1.5))
    for k in range(3):
        h=.39+k*.46
        box(0,0,h-.14,1.04,1.54,.065,wood,0)
        for side in (-1,1):
            for x in (-.26,.26):
                box(x,side*.748,h+.08,.176,.053,.244,pane,0)
            for y in (-.49,0,.49):box(.497*side,y,h+.08,.05,.22,.22,pane,0)
    # Broken mansard slopes, narrow zinc ridge and snow cap.
    loft(slate,rect(0,0,1.6,1.15,1.63),rect(0,0,2,.75,1.46),rect(0,0,2.24,.09,1.27))
    loft(snow,rect(0,0,1.94,.85,1.54),rect(0,0,2.02,.77,1.52),rect(0,0,2.29,.1,1.34))
    box(0,0,2.29,.095,1.43,.08,gold,0)
    for side in (-1,1):
        box(0,side*.732,1.8,.34,.21,.38,wood)
        box(0,side*.845,1.8,.21,.05,.22,pane,0)
        box(0,side*.73,2,.44,.28,.066,snow,0)
    if grand:
        drum(.32,.4,1.25,.27,2.42,teal)
        drum(.32,.4,2.65,.32,.55,gold,.06)
        drum(.32,.4,2.29,.29,.16,pane)
        for side in (-1,1):
            box(0,side*.8,.79,1.1,.38,.068,gold,0)
            box(0,side*.955,.98,1.1,.035,.045,iron,0)
            for x in (-.49,0,.49):box(x,side*.955,.89,.035,.035,.21,iron,0)
    elif not kit.lightweight:stack_at(-.31,.41,1.28)
def works():
    box(0,0,.7,1,1.47,1.4,brick)
    for y in (-.5,0,.5):
        loft(teal,rect(0,y,1.4,1.1,.5),rect(0,y+.19,1.84,1.06,.08))
        box(0,y+.244,1.62,.93,.035,.31,pane,0)
        box(0,y+.18,1.86,1.1,.15,.06,snow,0)
    for x in (-.29,.29):
        stack_at(x,.44,1.66)
        box(x,0,.88,.25,1.5,.57,pane,0)
    for side in (-1,1):
        for y in (-.45,0,.45):
            box(side*.505,y,.9,.026,.29,.54,pane,0)
            box(side*.531,y+.2,.72,.07,.07,1.44,iron,0)
        box(.548*side,0,.51,.08,1.53,.1,gold,0)
    if not kit.lightweight:
        for i in range(6):box(0,-.8,.44+i*.12,.31,.08,.048,steel,0)
def export(light):
    kit.lightweight=light;cache.clear()
    library={};meshes={};binary=bytearray()
    for name,fn in [('house',house),('guild',lambda:house(True)),('works',works)]:
        parts.clear();fn()
        group=library[name]=[]
        for mesh,mat in parts:
            if mesh not in meshes:
                mesh.calc_loop_triangles()
                material=mesh.materials[0]
                rgb=material.node_tree.nodes.get('Principled BSDF').inputs[0].default_value[:3]
                meshes[mesh]=[len(binary),len(mesh.vertices),len(mesh.loop_triangles)*3,material.name,list(rgb)]
                for v in mesh.vertices:binary.extend(struct.pack('<3f',*v.co))
                for f in mesh.loop_triangles:binary.extend(struct.pack('<3H',*f.vertices))
            group.append([meshes[mesh][0],*[round(v,5) for row in mat for v in row]])
    data=json.dumps([list(meshes.values()),library],separators=(',',':')).encode()
    file=Path('labs/veille')/('rues-mini.bin' if light else 'rues.bin')
    file.write_bytes(struct.pack('<I',len(data))+data+binary)
for light in (True,False):export(light)
