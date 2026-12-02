// Compare bone centroids: Z-Anatomy export (Y-up) vs BodyParts3D OBJ (Z-up -> Y-up)
import { NodeIO } from '@gltf-transform/core';
import fs from 'fs';
const SP = process.argv[2];
const io = new NodeIO();
const doc = await io.read('za-raw.glb');
const za = {};
for (const n of doc.getRoot().listNodes()) {
  const m = n.getMesh(); if (!m) continue;
  const M = n.getWorldMatrix(); let s = [0,0,0], c = 0;
  for (const p of m.listPrimitives()) { const a = p.getAttribute('POSITION'); const v = [0,0,0];
    for (let i = 0; i < a.getCount(); i++) { a.getElement(i, v);
      const x = M[0]*v[0]+M[4]*v[1]+M[8]*v[2]+M[12], y = M[1]*v[0]+M[5]*v[1]+M[9]*v[2]+M[13], z = M[2]*v[0]+M[6]*v[1]+M[10]*v[2]+M[14];
      s[0]+=x; s[1]+=y; s[2]+=z; c++; } }
  za[n.getName()] = s.map(v => v / c);
}
const bpc = f => { let s=[0,0,0], c=0; for (const l of fs.readFileSync(`${SP}/dl/bp3d/obj/${f}.obj`,'utf8').split('\n')) if (l.startsWith('v ')) { const [,x,y,z] = l.trim().split(/\s+/).map(Number); s[0]+=x/1000; s[1]+=z/1000; s[2]+=-y/1000; c++; } return s.map(v=>v/c); };
const pairs = [['Radius.r','FJ3349'],['Ulna.r','FJ3391'],['Capitate bone.r','FJ3361'],['First metacarpal bone.r','FJ3350'],['Fifth metacarpal bone.r','FJ3358'],['Distal phalanx of first finger of hand.r','FJ3198'],['Distal phalanx of third finger of hand.r','FJ3196'],['Scaphoid bone.r','FJ3383']];
const P = pairs.map(([a,b]) => [za[a], bpc(b)]);
const mean = i => [0,1,2].map(k => P.reduce((s,p)=>s+p[i][k],0)/P.length);
const mz = mean(0), mb = mean(1);
// uniform scale from spread
let num=0, den=0; for (const [z,b] of P) for (let k=0;k<3;k++){ num += (z[k]-mz[k])*(b[k]-mb[k]); den += (b[k]-mb[k])**2; }
const s = num/den;
console.log('scale', s.toFixed(4), 'translation(ZA-s*BP)', [0,1,2].map(k=>(mz[k]-s*mb[k]).toFixed(4)));
for (const [[a,b],[z,bb]] of pairs.map((p,i)=>[p,P[i]])) console.log(a.padEnd(42), 'resid mm', Math.hypot(...[0,1,2].map(k=> z[k] - (s*bb[k] + mz[k]-s*mb[k]))).toFixed(4)*1000|0, ' raw offset', [0,1,2].map(k=>(z[k]-bb[k]).toFixed(3)).join(','));
