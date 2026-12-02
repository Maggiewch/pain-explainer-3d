# blender -b --disable-autoexec Startup.blend --python za_export_atlas.py -- <outdir>
# Whole-body atlas (right side + midline): one glb per region, every node tagged with id / group / region.
import bpy, sys, json, re, os
from mathutils import Vector
outdir = sys.argv[sys.argv.index('--') + 1]; os.makedirs(outdir, exist_ok=True)

def top(o):
    for c in o.users_collection:
        cur = c
        while True:
            parent = next((pc for pc in bpy.data.collections if cur.name in pc.children.keys()), None)
            if not parent: return cur.name
            cur = parent
    return ''
TOPS = {'1: Skeletal system', '3: Joints', '4: Muscular system', '7: Nervous system & Sense organs'}
SIDE = re.compile(r'(\.r|^[^.]*)$')
NERVE_KEEP = re.compile(r'^(Spinal dura|Spinal ganglion|White matter of spinal cord)')

def group(name, t):
    n = name.lower()
    if t.startswith('7'): return 'nerve'
    if re.search(r'intervertebral disc|nucleus pulposus|menisc|labrum|articular disc|cartilage', n): return 'cartilage'
    if t.startswith('1'): return 'bone'
    if 'bursa' in n: return 'bursa'
    if 'sheath' in n: return 'sheath'
    if 'retinacul' in n: return 'retinaculum'
    if re.search(r'capsule', n): return 'capsule'
    if re.search(r'ligament|membrane|cord\b|raphe', n) or t.startswith('3'): return 'ligament'
    if re.search(r'fascia|aponeuros|tract\b', n): return 'fascia'
    if re.search(r'\btendon\b', n): return 'tendon'
    return 'muscle'

def region(c):
    x, y, z = c
    if x < -0.15 and z < 1.06: return 'forearm_hand'
    if x < -0.15 and z < 1.25: return 'arm_elbow'
    if x < -0.085 and 1.25 <= z < 1.5: return 'shoulder'
    if z >= 1.42: return 'head_neck'
    if z >= 1.12: return 'thorax'
    if z >= 0.80: return 'lumbar_pelvis'
    if z >= 0.45: return 'hip_thigh'
    if z >= 0.12: return 'knee_leg'
    return 'ankle_foot'

def slug(name):
    s = re.sub(r'\.r$', '', name)
    s = re.sub(r'[^A-Za-z0-9]+', '_', s).strip('_').lower()
    return s

index, by_region, used = [], {}, set()
for o in bpy.data.objects:
    if o.type != 'MESH' or len(o.data.polygons) == 0 or not SIDE.search(o.name): continue
    t = top(o)
    if t not in TOPS: continue
    if t.startswith('7') and not NERVE_KEEP.search(o.name): continue
    pts = [o.matrix_world @ Vector(c) for c in o.bound_box]
    c = sum(pts, Vector()) / 8
    lo = [min(p[i] for p in pts) for i in range(3)]; hi = [max(p[i] for p in pts) for i in range(3)]
    sid = slug(o.name)
    while sid in used: sid += '_2'
    used.add(sid)
    g = 'nerve' if t.startswith('7') else group(o.name, t)
    r = 'spine_cord' if g == 'nerve' else region(c)
    o['id'] = sid; o['group'] = g; o['region'] = r
    # glTF is Y-up: (x, y, z)blender -> (x, z, -y)
    index.append({'id': sid, 'en': re.sub(r'\.r$', '', o.name), 'group': g, 'region': r,
                  'c': [round(c.x, 4), round(c.z, 4), round(-c.y, 4)],
                  'size': round((Vector(hi) - Vector(lo)).length, 4),
                  'tris': sum(len(p.vertices) - 2 for p in o.data.polygons)})
    by_region.setdefault(r, []).append(o)

json.dump(index, open(os.path.join(outdir, 'index-raw.json'), 'w'), ensure_ascii=False)
for r, objs in by_region.items():
    for o in bpy.context.view_layer.objects: o.select_set(False)
    n = 0
    for o in objs:
        try: o.hide_set(False); o.hide_viewport = False; o.select_set(True); n += 1
        except RuntimeError: pass
    bpy.ops.export_scene.gltf(filepath=os.path.join(outdir, r + '.glb'), export_format='GLB', use_selection=True, export_apply=True,
                              export_extras=True, export_materials='NONE', export_texcoords=False, export_normals=False,
                              export_yup=True, export_animations=False, export_skins=False, export_morph=False)
    print('REGION', r, n, 'objects')
print('INDEX', len(index))
