// node split-atlas.mjs <atlasDir>  : atlas/<region>.json (base64 glb) -> atlas/<region>.<tier>.glb
import { NodeIO } from '@gltf-transform/core';
import { KHRMeshQuantization } from '@gltf-transform/extensions';
import { prune } from '@gltf-transform/functions';
import fs from 'fs';
const [DIR] = process.argv.slice(2);
const io = new NodeIO().registerExtensions([KHRMeshQuantization]);
const TIER = { bone:'a', skin:'a', muscle:'b', tendon:'b', nerve:'b' };   // everything else -> c
const bytes = {}; let idx16 = 0;
for (const f of fs.readdirSync(DIR).filter(f => /^[a-z_]+\.json$/.test(f) && f !== 'index.json')) {
  const r = f.replace('.json', ''); const { data } = JSON.parse(fs.readFileSync(`${DIR}/${f}`, 'utf8'));
  const buf = new Uint8Array(Buffer.from(data, 'base64'));
  for (const t of ['a', 'b', 'c']) {
    const doc = await io.readBinary(buf); let n = 0;
    for (const node of doc.getRoot().listNodes()) { if (!node.getMesh()) continue;
      if ((TIER[node.getExtras().group] || 'c') !== t) node.dispose(); else n++; }
    if (!n) continue;
    await doc.transform(prune());
    for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) {
      const ix = p.getIndices(), a = ix.getArray();
      if (a instanceof Uint32Array && p.getAttribute('POSITION').getCount() < 65536) { ix.setArray(Uint16Array.from(a)); idx16++; } }
    const glb = await io.writeBinary(doc); fs.writeFileSync(`${DIR}/${r}.${t}.glb`, glb);
    bytes[`${r}.${t}`] = glb.byteLength;
  }
}
console.log('uint32->16 index arrays', idx16);
console.log(JSON.stringify(bytes));
const tt = { a: 0, b: 0, c: 0 }; for (const k in bytes) tt[k.slice(-1)] += bytes[k];
console.log(Object.entries(tt).map(([k, v]) => k + ':' + (v / 1e6).toFixed(2) + 'MB').join(' '), 'total', (Object.values(tt).reduce((a, b) => a + b) / 1e6).toFixed(2));
