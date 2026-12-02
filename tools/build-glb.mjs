// Pack named triangle meshes into one meshopt-compressed .glb.
import { Document, NodeIO } from '@gltf-transform/core';
import { EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions';
import { weld, simplify, meshopt } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';

export async function writeGlb(parts, out, { ratio = 1, error = 0.0004 } = {}) {
  await MeshoptEncoder.ready; await MeshoptSimplifier.ready;
  const doc = new Document();
  const buf = doc.createBuffer();
  const scene = doc.createScene('anatomy');
  const mats = {};
  for (const p of parts) {
    const mat = mats[p.group] ??= doc.createMaterial(p.group);
    const pos = doc.createAccessor().setType('VEC3').setArray(p.positions).setBuffer(buf);
    const idx = doc.createAccessor().setType('SCALAR').setArray(p.indices).setBuffer(buf);
    const prim = doc.createPrimitive().setAttribute('POSITION', pos).setIndices(idx).setMaterial(mat);
    const mesh = doc.createMesh(p.key).addPrimitive(prim);
    scene.addChild(doc.createNode(p.key).setMesh(mesh).setExtras({ group: p.group, name: p.name }));
  }
  const steps = [weld()];
  if (ratio < 1) steps.push(simplify({ simplifier: MeshoptSimplifier, ratio, error }));
  steps.push(meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  await doc.transform(...steps);
  const io = new NodeIO().registerExtensions([EXTMeshoptCompression, KHRMeshQuantization])
    .registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
  await io.write(out, doc);
}

// Keep only skin triangles near the given structures (voxel occupancy, dilated).
export function cropNear(skin, refPositions, cell, dilate) {
  const key = (x, y, z) => `${x},${y},${z}`;
  const occ = new Set();
  for (const P of refPositions) for (let i = 0; i < P.length; i += 3) {
    const cx = Math.floor(P[i] / cell), cy = Math.floor(P[i + 1] / cell), cz = Math.floor(P[i + 2] / cell);
    for (let dx = -dilate; dx <= dilate; dx++) for (let dy = -dilate; dy <= dilate; dy++) for (let dz = -dilate; dz <= dilate; dz++)
      occ.add(key(cx + dx, cy + dy, cz + dz));
  }
  const { positions: S, indices: I } = skin; const keep = [];
  for (let t = 0; t < I.length; t += 3) {
    let x = 0, y = 0, z = 0;
    for (let k = 0; k < 3; k++) { const v = I[t + k] * 3; x += S[v]; y += S[v + 1]; z += S[v + 2]; }
    if (occ.has(key(Math.floor(x / 3 / cell), Math.floor(y / 3 / cell), Math.floor(z / 3 / cell)))) keep.push(I[t], I[t + 1], I[t + 2]);
  }
  return compact(S, keep);
}

export function compact(S, idx) {
  const map = new Map(), pos = [], out = new Uint32Array(idx.length);
  for (let i = 0; i < idx.length; i++) {
    let n = map.get(idx[i]);
    if (n === undefined) { n = map.size; map.set(idx[i], n); const v = idx[i] * 3; pos.push(S[v], S[v + 1], S[v + 2]); }
    out[i] = n;
  }
  return { positions: Float32Array.from(pos), indices: out };
}
