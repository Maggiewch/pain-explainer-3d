# python3 pack-atlas.py <atlasDir>
# atlas/<region>.<tier>.glb (from split-atlas.mjs) -> gzip -> base64 -> atlas/<region>.<tier>.json
# Prints the PART_BYTES table to paste into wrist-explainer.html (sizes drive the loading progress bar).
import base64, gzip, json, os, sys

d = sys.argv[1]
out = {}
for f in sorted(os.listdir(d)):
    if not f.endswith('.glb'):
        continue
    k = f[:-4]
    raw = open(os.path.join(d, f), 'rb').read()
    gz = gzip.compress(raw, compresslevel=9, mtime=0)
    j = json.dumps({'format': 'glb-gzip-base64', 'part': k,
                    'license': 'Z-Anatomy CC BY-SA 4.0; skin: BodyParts3D (c) DBCLS CC BY 4.0',
                    'data': base64.b64encode(gz).decode()}, separators=(',', ':'))
    open(os.path.join(d, k + '.json'), 'w').write(j)
    os.remove(os.path.join(d, f))
    out[k] = len(j)
print('const PART_BYTES = ' + json.dumps(out, separators=(',', ':')) + ';')
