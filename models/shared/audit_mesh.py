"""Read-only contact audit. Blender -b model.blend -P audit_mesh.py -- report.json"""
from collections import defaultdict
import json
from pathlib import Path
import sys
import bpy
from mathutils.bvhtree import BVHTree


def parts(obj):
    """Split disconnected shells while keeping shared edges and vertices."""
    mesh = obj.data
    root = list(range(len(mesh.vertices)))

    def find(i):
        while root[i] != i:
            root[i] = root[root[i]]
            i = root[i]
        return i

    for edge in mesh.edges:
        a, b = edge.vertices
        root[find(a)] = find(b)
    shells = defaultdict(list)
    mesh.calc_loop_triangles()
    for face in mesh.loop_triangles:
        shells[find(face.vertices[0])].append(tuple(face.vertices))
    for index, faces in enumerate(shells.values()):
        indices = sorted({i for face in faces for i in face})
        remap = {i: k for k, i in enumerate(indices)}
        points = [obj.matrix_world @ mesh.vertices[i].co for i in indices]
        triangles = [tuple(remap[i] for i in f) for f in faces]
        lo = [min(p[c] for p in points) for c in range(3)]
        hi = [max(p[c] for p in points) for c in range(3)]
        yield (lo, hi, f'{obj.name}#{index}', points, triangles)


def audit(objects, ground=None, tolerance=.001):
    """Broad-phase sweep followed by triangle checks and support propagation."""
    shapes = sorted((s for obj in objects for s in parts(obj)), key=lambda a: a[0][0])
    if not shapes:
        return {'shells': 0, 'floating': [], 'contacts': []}
    floor = min(s[0][2] for s in shapes) if ground is None else ground
    linked = defaultdict(set)
    collisions, active, trees = [], [], {}
    supported = set()

    def tree(i):
        if i not in trees:
            trees[i] = BVHTree.FromPolygons(*shapes[i][3:], all_triangles=True, epsilon=0)
        return trees[i]

    for i, (low, high, name, _, _) in enumerate(shapes):
        if low[2] <= floor+tolerance:
            supported.add(i)
        active = [j for j in active if shapes[j][1][0] >= low[0]-tolerance]
        for j in active:
            a, b, other, _, _ = shapes[j]
            depth = min(min(b[k], high[k])-max(a[k], low[k]) for k in range(3))
            if depth < -tolerance:
                continue
            hits = tree(i).overlap(tree(j))
            if not hits and depth <= tolerance:
                # Small manufacturing gap. Require nearby vertices to actually
                # touch a triangle instead of relying on bounding boxes alone.
                if not any(tree(x).find_nearest(p, tolerance)[0] is not None
                           for x, y in ((i, j), (j, i)) for p in shapes[y][3]):
                    continue
            elif not hits:
                continue
            linked[i].add(j)
            linked[j].add(i)
            if hits and depth > tolerance:
                collisions.append([other, name])
        active.append(i)
    queue = list(supported)
    while queue:
        for i in linked[queue.pop()] - supported:
            supported.add(i)
            queue.append(i)
    return {'shells': len(shapes), 'ground': floor, 'contacts': collisions,
            'floating': [s[2] for i, s in enumerate(shapes) if i not in supported]}


if __name__ == '__main__':
    target, *flags = sys.argv[sys.argv.index('--')+1:]
    groups = defaultdict(list)
    for obj in bpy.context.scene.objects:
        if obj.type != 'MESH':
            continue
        parent = obj
        while parent.parent:
            parent = parent.parent
        groups['scene' if '--scene' in flags else parent.name].append(obj)
    report = {name: audit(group, 0 if '--scene' in flags else None) for name, group in groups.items()}
    Path(target).write_text(json.dumps(report, indent=2))
    print(sum(len(v['floating']) for v in report.values()), 'isolated shells,',
          sum(len(v['contacts']) for v in report.values()), 'intersection candidates')
