# Run: blender -b <file.blend> --python za_list.py -- <out.json>
# Lists every mesh object with its collection path and size.
import bpy, json, sys
out = sys.argv[sys.argv.index('--') + 1]

def coll_path(obj):
    paths = []
    for c in obj.users_collection:
        p, cur = [c.name], c
        while True:
            parent = next((pc for pc in bpy.data.collections if cur.name in pc.children.keys()), None)
            if not parent: break
            p.insert(0, parent.name); cur = parent
        paths.append('/'.join(p))
    return paths

rows = []
for o in bpy.data.objects:
    if o.type != 'MESH': continue
    rows.append({'name': o.name, 'colls': coll_path(o), 'polys': len(o.data.polygons),
                 'loc': [round(v, 4) for v in o.matrix_world.translation],
                 'dims': [round(v, 4) for v in o.dimensions]})
json.dump(rows, open(out, 'w'), ensure_ascii=False, indent=0)
print('MESHES', len(rows))
