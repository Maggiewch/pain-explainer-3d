// Z-Anatomy right forearm/hand + BodyParts3D skin (aligned) -> one quantized glb (no wasm needed to load)
import { NodeIO } from '@gltf-transform/core';
import { KHRMeshQuantization } from '@gltf-transform/extensions';
import { weld, quantize, prune, dedup } from '@gltf-transform/functions';
import fs from 'fs';
import { cropNear } from './build-glb.mjs';
const [SP, OUT] = process.argv.slice(2);
const S = 1.0477, T = [0.0042, 0.0140, -0.1072];

const io = new NodeIO().registerExtensions([KHRMeshQuantization]);
const doc = await io.read('za-raw.glb');
const keepOther = { 'Extensor retinaculum of wrist.r': 'ret',
  'Tendon sheath of extensor digitorum and extensor indicis.r': 'ctxsheath', 'Tendon sheath of extensors carpi radialis.r': 'ctxsheath' };
let kept = 0, dropped = 0;
// flatten the hierarchy first so dropping a parent never takes a kept child with it
const sceneRoot = doc.getRoot().listScenes()[0];
for (const n of doc.getRoot().listNodes()) {
  const M = n.getWorldMatrix();
  for (const p of n.listParents()) if (p.propertyType === 'Node') p.removeChild(n);
  n.setMatrix(M); if (!sceneRoot.listChildren().includes(n)) sceneRoot.addChild(n);
}
for (const n of doc.getRoot().listNodes()) {
  if (!n.getMesh()) continue;
  let g = n.getExtras().group;
  if (g === "other") g = /^Extensor retinaculum of wrist/.test(n.getName()) ? "ret" : keepOther[n.getName()];
  if (!g) { n.dispose(); dropped++; continue; }
  n.setExtras({ group: g }); kept++;
}
// skin from BodyParts3D, cropped near the forearm/hand structures, converted to Y-up and aligned
const readObj = f => { const pos = [], idx = []; for (const l of fs.readFileSync(f, 'utf8').split('\n')) {
  if (l.startsWith('v ')) { const [, x, y, z] = l.trim().split(/\s+/).map(Number); pos.push(x / 1000, y / 1000, z / 1000); }
  else if (l.startsWith('f ')) { const v = l.trim().split(/\s+/).slice(1).map(s => parseInt(s, 10) - 1); for (let i = 1; i + 1 < v.length; i++) idx.push(v[0], v[i], v[i + 1]); } }
  return { positions: Float32Array.from(pos), indices: Uint32Array.from(idx) }; };
const dir = `${SP}/dl/bp3d/obj/`;
const refs = fs.readdirSync(dir).filter(f => f !== 'FJ2810.obj' && !f.endsWith('M.obj')).map(f => readObj(dir + f).positions);
const skin = cropNear(readObj(dir + 'FJ2810.obj'), refs, 0.008, 2);
const P = skin.positions;
for (let i = 0; i < P.length; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2];
  P[i] = S * x + T[0]; P[i + 1] = S * z + T[1]; P[i + 2] = S * -y + T[2]; }
// Z-up -> Y-up mirrors winding handedness? (x,y,z)->(x,z,-y) is a proper rotation, so winding is kept.
const buf = doc.getRoot().listBuffers()[0];
const pos = doc.createAccessor().setType('VEC3').setArray(P).setBuffer(buf);
const ind = doc.createAccessor().setType('SCALAR').setArray(skin.indices).setBuffer(buf);
const mesh = doc.createMesh('skin').addPrimitive(doc.createPrimitive().setAttribute('POSITION', pos).setIndices(ind));
doc.getRoot().listScenes()[0].addChild(doc.createNode('skin').setMesh(mesh).setExtras({ group: 'skin' }));

await doc.transform(prune(), dedup(), weld(), quantize({ quantizePosition: 14 }));
await io.write(OUT, doc);
let tris = 0; for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) tris += p.getIndices().getCount() / 3;
const groups = {}; for (const n of doc.getRoot().listNodes()) if (n.getMesh()) { const g = n.getExtras().group; groups[g] = (groups[g] || 0) + 1; }
console.log('kept', kept, 'dropped', dropped, JSON.stringify(groups), 'tris', tris, 'glb', (fs.statSync(OUT).size / 1e6).toFixed(2), 'MB');
