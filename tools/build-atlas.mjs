// node build-atlas.mjs <SP> <outdir>
// Region glbs from Blender + BodyParts3D skin aligned piecewise -> atlas/<region>.json (base64 glb) + atlas/index.json
import { NodeIO } from '@gltf-transform/core';
import { KHRMeshQuantization } from '@gltf-transform/extensions';
import { weld, quantize, prune, dedup, simplifyPrimitive } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import fs from 'fs';
import { cropNear } from './build-glb.mjs';
await MeshoptSimplifier.ready;
const [SP, OUT] = process.argv.slice(2);
const RAW = `${SP}/atlas/raw`, OBJ = `${SP}/dl/bp3d/obj`;
fs.mkdirSync(OUT, { recursive: true });
const io = new NodeIO().registerExtensions([KHRMeshQuantization]);
const REGIONS = fs.readdirSync(RAW).filter(f => f.endsWith('.glb')).map(f => f.replace('.glb', ''));

// ---------- load every region, flatten, collect world-space vertices per id ----------
const docs = {}, world = {};
for (const r of REGIONS) {
  const doc = await io.read(`${RAW}/${r}.glb`); docs[r] = doc;
  const scene = doc.getRoot().listScenes()[0];
  for (const n of doc.getRoot().listNodes()) {
    const M = n.getWorldMatrix();
    for (const p of n.listParents()) if (p.propertyType === 'Node') p.removeChild(n);
    n.setMatrix(M); if (!scene.listChildren().includes(n)) scene.addChild(n);
  }
  for (const n of doc.getRoot().listNodes()) {
    if (!n.getMesh()) continue;
    const id = n.getExtras().id; if (!id) { n.dispose(); continue; }
    n.setExtras({ id, group: n.getExtras().group });
    const M = n.getWorldMatrix(), v = [0, 0, 0], pts = [];
    for (const p of n.getMesh().listPrimitives()) { const a = p.getAttribute('POSITION');
      for (let i = 0; i < a.getCount(); i++) { a.getElement(i, v);
        pts.push(M[0]*v[0]+M[4]*v[1]+M[8]*v[2]+M[12], M[1]*v[0]+M[5]*v[1]+M[9]*v[2]+M[13], M[2]*v[0]+M[6]*v[1]+M[10]*v[2]+M[14]); } }
    world[id] = { region: r, pts: Float32Array.from(pts) };
  }
}

// ---------- piecewise similarity fit BodyParts3D -> Z-Anatomy ----------
const readObjPts = f => { const P = []; for (const l of fs.readFileSync(`${OBJ}/${f}.obj`, 'utf8').split('\n'))
  if (l.startsWith('v ')) { const [, x, y, z] = l.trim().split(/\s+/).map(Number); P.push(x/1000, z/1000, -y/1000); } return Float32Array.from(P); };
const feat = P => { const lo = [1e9,1e9,1e9], hi = [-1e9,-1e9,-1e9], c = [0,0,0]; const n = P.length/3;
  for (let i = 0; i < P.length; i += 3) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], P[i+k]); hi[k] = Math.max(hi[k], P[i+k]); c[k] += P[i+k]/n; }
  return [c, lo, hi]; };
const ANCH = {
  forearm_hand: { radius:'FJ3349', ulna:'FJ3391', first_metacarpal_bone:'FJ3350', capitate_bone:'FJ3361', third_metacarpal_bone:'FJ3354', distal_phalanx_of_third_finger_of_hand:'FJ3196' },
  arm_elbow:    { humerus:'FJ3368', radius:'FJ3349', ulna:'FJ3391' },
  shoulder:     { humerus:'FJ3368', scapula:'FJ3384', clavicle:'FJ3362' },
  thorax:       { first_rib:'FJ3334', fifth_rib:'FJ3342', tenth_rib:'FJ3330', body_of_sternum:'FJ3178', vertebra_t7:'FJ3173' },
  head_neck:    { frontal_bone:'FJ3200', occipital_bone:'FJ3309', mandible:'FJ3289', vertebra_c5:'FJ3167', vertebra_c7:'FJ3172' },
  lumbar_pelvis:{ vertebra_l1:'FJ3157', vertebra_l3:'FJ3162', vertebra_l5:'FJ3168', sacrum:'FJ3393', hip_bone:'FJ3152', vertebra_t12:'FJ3156' },
  hip_thigh:    { femur:'FJ3365', hip_bone:'FJ3152', patella:'FJ3381' },
  knee_leg:     { tibia:'FJ3387', fibula:'FJ3366', patella:'FJ3381', femur:'FJ3365' },
  ankle_foot:   { calcaneus:'FJ3360', talus:'FJ3385', first_metatarsal_bone:'FJ3351', third_metatarsal_bone:'FJ3355' },
};
const fits = [];
for (const [r, pairs] of Object.entries(ANCH)) {
  const Z = [], Bp = []; const anchor = [0,0,0]; let na = 0;
  for (const [id, fj] of Object.entries(pairs)) {
    if (!world[id]) { console.log('  missing ZA', id); continue; }
    const fz = feat(world[id].pts), fb = feat(readObjPts(fj));
    for (let k = 0; k < 3; k++) { Z.push(fz[k]); Bp.push(fb[k]); }
    for (let k = 0; k < 3; k++) anchor[k] += fb[0][k]; na++;
  }
  const m = (A) => [0,1,2].map(k => A.reduce((s,p)=>s+p[k],0)/A.length);
  const mz = m(Z), mb = m(Bp); let num = 0, den = 0;
  Z.forEach((z,i) => { for (let k = 0; k < 3; k++) { num += (z[k]-mz[k])*(Bp[i][k]-mb[k]); den += (Bp[i][k]-mb[k])**2; } });
  const S = num/den, T = [0,1,2].map(k => mz[k]-S*mb[k]);
  let worst = 0; Z.forEach((z,i) => { worst = Math.max(worst, Math.hypot(...[0,1,2].map(k => z[k]-(S*Bp[i][k]+T[k])))); });
  fits.push({ r, S, T, anchor: anchor.map(v => v/na) });
  console.log('fit', r.padEnd(14), 'S', S.toFixed(3), 'T', T.map(v=>v.toFixed(3)).join(','), 'worst mm', Math.round(worst*1000));
}
// skin: blend region transforms by distance to each region's anchor
const pos = [], idx = [];
for (const l of fs.readFileSync(`${OBJ}/FJ2810.obj`, 'utf8').split('\n')) {
  if (l.startsWith('v ')) { const [, x, y, z] = l.trim().split(/\s+/).map(Number); pos.push(x/1000, z/1000, -y/1000); }
  else if (l.startsWith('f ')) { const f = l.trim().split(/\s+/).slice(1).map(s => parseInt(s, 10) - 1); for (let i = 1; i + 1 < f.length; i++) idx.push(f[0], f[i], f[i+1]); }
}
const SIG2 = 2 * 0.09 * 0.09;
for (let i = 0; i < pos.length; i += 3) {
  const p = [pos[i], pos[i+1], pos[i+2]]; let ws = 0; const o = [0,0,0];
  for (const f of fits) { const d2 = (p[0]-f.anchor[0])**2 + (p[1]-f.anchor[1])**2 + (p[2]-f.anchor[2])**2; const w = Math.exp(-d2/SIG2) + 1e-12;
    ws += w; for (let k = 0; k < 3; k++) o[k] += w * (f.S*p[k] + f.T[k]); }
  pos[i] = o[0]/ws; pos[i+1] = o[1]/ws; pos[i+2] = o[2]/ws;
}
const skinAll = { positions: Float32Array.from(pos), indices: Uint32Array.from(idx) };

// ---------- per region: skin piece, simplify heavy meshes, quantize, write ----------
const summary = {};
for (const r of REGIONS) {
  const doc = docs[r], scene = doc.getRoot().listScenes()[0], buf = doc.getRoot().listBuffers()[0];
  const refs = Object.values(world).filter(w => w.region === r).map(w => w.pts);
  if (r !== 'spine_cord') {
    const skin = cropNear(skinAll, refs, 0.01, 2);
    if (skin.indices.length) {
      const mesh = doc.createMesh('skin_' + r).addPrimitive(doc.createPrimitive()
        .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(skin.positions).setBuffer(buf))
        .setIndices(doc.createAccessor().setType('SCALAR').setArray(skin.indices).setBuffer(buf)));
      scene.addChild(doc.createNode('skin_' + r).setMesh(mesh).setExtras({ id: 'skin_' + r, group: 'skin' }));
    }
  }
  await doc.transform(prune(), dedup(), weld());
  for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) {
    const t = p.getIndices().getCount() / 3;
    if (t > 8000) simplifyPrimitive(p, { simplifier: MeshoptSimplifier, ratio: Math.max(8000 / t, 0.35), error: 0.002 });
  }
  await doc.transform(prune(), quantize({ quantizePosition: 14 }));
  const glb = await io.writeBinary(doc);
  let tris = 0; for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) tris += p.getIndices().getCount() / 3;
  fs.writeFileSync(`${OUT}/${r}.json`, JSON.stringify({ format: 'glb-base64', region: r,
    license: 'Z-Anatomy CC BY-SA 4.0; skin: BodyParts3D (c) DBCLS CC BY 4.0', data: Buffer.from(glb).toString('base64') }));
  summary[r] = { tris, mb: +(fs.statSync(`${OUT}/${r}.json`).size / 1e6).toFixed(2) };
  console.log('region', r.padEnd(14), JSON.stringify(summary[r]));
}
console.log('total MB', Object.values(summary).reduce((a, s) => a + s.mb, 0).toFixed(2));
