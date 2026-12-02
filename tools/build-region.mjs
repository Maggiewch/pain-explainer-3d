// node build-region.mjs <SP> <raw.glb> <out.glb> <S> <Tx> <Ty> <Tz> [dropRegex]
// Z-Anatomy region export + BodyParts3D skin (aligned, cropped near the region) -> one quantized glb
import { NodeIO } from '@gltf-transform/core';
import { KHRMeshQuantization } from '@gltf-transform/extensions';
import { weld, quantize, prune, dedup } from '@gltf-transform/functions';
import fs from 'fs';
import { cropNear } from './build-glb.mjs';
const [SP, RAW, OUT, S_, Tx, Ty, Tz, DROP] = process.argv.slice(2);
const S = +S_, T = [+Tx, +Ty, +Tz], drop = DROP ? new RegExp(DROP, 'i') : null;
const io = new NodeIO().registerExtensions([KHRMeshQuantization]);
const doc = await io.read(RAW);
const scene = doc.getRoot().listScenes()[0];
for (const n of doc.getRoot().listNodes()) {               // flatten so dropping a parent keeps its children
  const M = n.getWorldMatrix();
  for (const p of n.listParents()) if (p.propertyType === 'Node') p.removeChild(n);
  n.setMatrix(M); if (!scene.listChildren().includes(n)) scene.addChild(n);
}
const refs = []; let kept = 0, dropped = 0;
for (const n of doc.getRoot().listNodes()) {
  if (!n.getMesh()) continue;
  const g = n.getExtras().group;
  if (!g || (drop && drop.test(n.getName()))) { n.dispose(); dropped++; continue; }
  n.setExtras({ group: g }); kept++;
  const M = n.getWorldMatrix(), v = [0,0,0];
  for (const p of n.getMesh().listPrimitives()) { const a = p.getAttribute('POSITION'); const out = new Float32Array(a.getCount()*3);
    for (let i=0;i<a.getCount();i++){ a.getElement(i,v); out[i*3]=M[0]*v[0]+M[4]*v[1]+M[8]*v[2]+M[12]; out[i*3+1]=M[1]*v[0]+M[5]*v[1]+M[9]*v[2]+M[13]; out[i*3+2]=M[2]*v[0]+M[6]*v[1]+M[10]*v[2]+M[14]; }
    refs.push(out); }
}
const pos = [], idx = [];
for (const l of fs.readFileSync(`${SP}/dl/bp3d/obj/FJ2810.obj`, 'utf8').split('\n')) {
  if (l.startsWith('v ')) { const [, x, y, z] = l.trim().split(/\s+/).map(Number);
    pos.push(S*x/1000 + T[0], S*z/1000 + T[1], -S*y/1000 + T[2]); }
  else if (l.startsWith('f ')) { const f = l.trim().split(/\s+/).slice(1).map(s => parseInt(s, 10) - 1); for (let i = 1; i + 1 < f.length; i++) idx.push(f[0], f[i], f[i + 1]); }
}
const skin = cropNear({ positions: Float32Array.from(pos), indices: Uint32Array.from(idx) }, refs, 0.008, 2);
const buf = doc.getRoot().listBuffers()[0];
const mesh = doc.createMesh('skin').addPrimitive(doc.createPrimitive()
  .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(skin.positions).setBuffer(buf))
  .setIndices(doc.createAccessor().setType('SCALAR').setArray(skin.indices).setBuffer(buf)));
scene.addChild(doc.createNode('skin').setMesh(mesh).setExtras({ group: 'skin' }));
await doc.transform(prune(), dedup(), weld(), quantize({ quantizePosition: 14 }));
await io.write(OUT, doc);
let tris = 0; for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) tris += p.getIndices().getCount() / 3;
const groups = {}; for (const n of doc.getRoot().listNodes()) if (n.getMesh()) { const g = n.getExtras().group; groups[g] = (groups[g] || 0) + 1; }
console.log('kept', kept, 'dropped', dropped, JSON.stringify(groups), 'tris', tris, 'glb', (fs.statSync(OUT).size / 1e6).toFixed(2), 'MB');
const b64 = fs.readFileSync(OUT).toString('base64');
fs.writeFileSync(OUT.replace(/\.glb$/, '.json'), JSON.stringify({ format: 'glb-base64', license: 'Z-Anatomy CC BY-SA 4.0; skin: BodyParts3D (c) DBCLS CC BY 4.0', data: b64 }));
console.log('json', (fs.statSync(OUT.replace(/\.glb$/, '.json')).size / 1e6).toFixed(2), 'MB');
