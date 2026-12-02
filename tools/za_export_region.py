# Run: blender -b --disable-autoexec Startup.blend --python za_export_region.py -- <config.json> <out.glb>
# Exports one body region (right side + midline structures) with a 'group' extra on every node.
import bpy, sys, json, re
from mathutils import Vector
args = sys.argv[sys.argv.index('--') + 1:]
cfg = json.load(open(args[0])); out = args[1]

def top(o):
    for c in o.users_collection:
        cur = c
        while True:
            parent = next((pc for pc in bpy.data.collections if cur.name in pc.children.keys()), None)
            if not parent: return cur.name
            cur = parent
    return ''
def center(o):
    pts = [o.matrix_world @ Vector(c) for c in o.bound_box]
    return sum(pts, Vector()) / 8

ref = center(bpy.data.objects[cfg['ref']])
named = {n: g for g, names in cfg.get('groups', {}).items() for n in names}
include = set(cfg.get('include', [])) | set(named)
drop_re = re.compile(cfg.get('drop_re', r'sheath|retinacul|fascia|aponeuros|bursa|ligament|capsule|labrum|region|line|plane'), re.I)
side_ok = re.compile(r'(\.r|^[^.]*)$')   # right side, or midline objects without a side suffix
tops = {'1: Skeletal system', '3: Joints', '4: Muscular system'}

for o in bpy.context.view_layer.objects: o.select_set(False)
picked = []
for o in bpy.data.objects:
    if o.type != 'MESH' or len(o.data.polygons) == 0: continue
    n = o.name
    if n not in include:
        if not side_ok.search(n): continue
        t = top(o)
        if t not in tops or t == '3: Joints' or drop_re.search(n): continue
        if (center(o) - ref).length > cfg['radius']: continue
        g = 'bone' if t == '1: Skeletal system' else 'muscle'
    else:
        g = named.get(n) or ('bone' if top(o) == '1: Skeletal system' else 'muscle')
    o['group'] = g
    try:
        o.hide_set(False); o.hide_viewport = False; o.select_set(True); picked.append((g, n))
    except RuntimeError:
        pass
print('PICKED', len(picked))
for g, n in sorted(picked): print('  ', g, n)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_apply=True,
                          export_extras=True, export_materials='NONE', export_texcoords=False, export_normals=False,
                          export_yup=True, export_animations=False, export_skins=False, export_morph=False)
print('EXPORTED', out)
