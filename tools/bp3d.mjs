// node bp3d.mjs <bp3d dir> <out.glb>
import fs from 'fs';
import path from 'path';
import { STRUCTURES } from './structures.mjs';
import { writeGlb, cropNear } from './build-glb.mjs';

const [dir, out] = process.argv.slice(2);
const rows = fs.readFileSync(path.join(dir, 'isa_element_parts.txt'), 'utf8').trim().split('\n').slice(1).map(l => l.split('\t'));
const files = new Map();
for (const [, n, f] of rows) { if (!files.has(n)) files.set(n, []); if (!files.get(n).includes(f)) files.get(n).push(f); }

function readObj(file) {
  const pos = [], idx = [];
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    if (line.startsWith('v ')) { const [, x, y, z] = line.trim().split(/\s+/); pos.push(+x / 1000, +y / 1000, +z / 1000); }
    else if (line.startsWith('f ')) {
      const v = line.trim().split(/\s+/).slice(1).map(s => parseInt(s, 10) - 1);
      for (let i = 1; i + 1 < v.length; i++) idx.push(v[0], v[i], v[i + 1]);
    }
  }
  // right side of the body is −x; a few right-side entries point at mirrored (left) files — flip them back
  let mx = 0; for (let i = 0; i < pos.length; i += 3) mx += pos[i];
  if (!file.endsWith('FJ2810.obj') && mx > 0) {
    for (let i = 0; i < pos.length; i += 3) pos[i] = -pos[i];
    for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]];
    console.log('mirrored', path.basename(file));
  }
  return { positions: Float32Array.from(pos), indices: Uint32Array.from(idx) };
}
function merge(list) {
  if (list.length === 1) return list[0];
  let off = 0; const P = [], I = [];
  for (const m of list) { P.push(...m.positions); for (const i of m.indices) I.push(i + off); off += m.positions.length / 3; }
  return { positions: Float32Array.from(P), indices: Uint32Array.from(I) };
}
const slug = s => s.replace(/^right |of right |right /g, '').replace(/ of right hand| of hand/g, '').replace(/[^a-z]+/gi, '_').replace(/^_|_$/g, '');

const parts = [];
for (const s of STRUCTURES) {
  const ids = files.get(s.name);
  const mesh = merge(ids.map(id => readObj(path.join(dir, 'obj', id + '.obj'))));
  parts.push({ key: s.key || slug(s.name), name: s.name, group: s.group, ...mesh });
}
// skin: keep only the part wrapping the forearm and hand
const skin = cropNear(readObj(path.join(dir, 'obj', 'FJ2810.obj')), parts.map(p => p.positions), 0.008, 2);
parts.push({ key: 'skin', name: 'skin', group: 'skin', ...skin });

const bbox = P => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < P.length; i += 3) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], P[i + k]); hi[k] = Math.max(hi[k], P[i + k]); } return [lo.map(v => +v.toFixed(3)), hi.map(v => +v.toFixed(3))]; };
for (const k of ['radius', 'ulna', 'first_metacarpal_bone', 'distal_phalanx_thumb', 'apl', 'skin']) {
  const p = parts.find(p => p.key === k); console.log(k.padEnd(24), JSON.stringify(bbox(p.positions)), p.indices.length / 3, 'tris');
}
const tris = parts.reduce((a, p) => a + p.indices.length / 3, 0);
console.log('parts', parts.length, 'tris', tris);
await writeGlb(parts, out, { ratio: 1 });
console.log('wrote', out, (fs.statSync(out).size / 1e6).toFixed(2), 'MB');
