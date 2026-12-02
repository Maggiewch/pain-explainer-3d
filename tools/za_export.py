# Run: blender -b --disable-autoexec Startup.blend --python za_export.py -- <out.glb>
# Exports right forearm + hand meshes (bones, muscles, tendon sheaths, ligaments) to glTF.
import bpy, sys, re
from mathutils import Vector
out = sys.argv[sys.argv.index('--') + 1]

def top(o):
    for c in o.users_collection:
        cur = c
        while True:
            parent = next((pc for pc in bpy.data.collections if cur.name in pc.children.keys()), None)
            if not parent: return cur.name
            cur = parent
    return ''

keep_tops = {'1: Skeletal system', '3: Joints', '4: Muscular system'}
for o in bpy.context.view_layer.objects: o.select_set(False)
picked = []
for o in bpy.data.objects:
    if o.type != 'MESH' or not o.name.endswith('.r') or len(o.data.polygons) == 0: continue
    t = top(o)
    if t not in keep_tops: continue
    pts = [o.matrix_world @ Vector(c) for c in o.bound_box]
    c = sum(pts, Vector()) / 8
    if not (-0.40 < c.x < -0.15 and 0.66 < c.z < 1.10): continue
    n = o.name
    if t == '1: Skeletal system': g = 'bone'
    elif n in ('Abductor pollicis longus.r', 'Extensor pollicis brevis.r'): g = 'focus'
    elif n.startswith('Tendon sheath - abd. pollicis'): g = 'sheath'
    elif t == '3: Joints' or re.search('sheath|retinacul|fascia|aponeuros|bursa|ligament', n, re.I): g = 'other'
    else: g = 'muscle'
    o['group'] = g
    try:
        o.hide_set(False); o.hide_viewport = False; o.select_set(True); picked.append((n, g))
    except RuntimeError:
        pass  # object not in the active view layer
print('PICKED', len(picked))
for n, g in sorted(picked, key=lambda x: x[1]): print('  ', g, n)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_apply=True,
                          export_extras=True, export_materials='NONE', export_texcoords=False, export_normals=False,
                          export_yup=True, export_animations=False, export_skins=False, export_morph=False)
print('EXPORTED', out)
