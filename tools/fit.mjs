// node fit.mjs <za.glb> <bp3d obj dir> name=FJ ...   -> similarity (uniform scale + translation) BP3D(Y-up) -> ZA
import { NodeIO } from '@gltf-transform/core'; import fs from 'fs';
const [glb, dir, ...pairsArg] = process.argv.slice(2);
const doc = await new NodeIO().read(glb); const za = {};
for (const n of doc.getRoot().listNodes()) { const m = n.getMesh(); if (!m) continue; const M = n.getWorldMatrix(); let s=[0,0,0], c=0;
  for (const p of m.listPrimitives()) { const a = p.getAttribute('POSITION'), v=[0,0,0]; for (let i=0;i<a.getCount();i++){ a.getElement(i,v);
    s[0]+=M[0]*v[0]+M[4]*v[1]+M[8]*v[2]+M[12]; s[1]+=M[1]*v[0]+M[5]*v[1]+M[9]*v[2]+M[13]; s[2]+=M[2]*v[0]+M[6]*v[1]+M[10]*v[2]+M[14]; c++; } }
  za[n.getName()] = s.map(v=>v/c); }
const bpc = f => { let s=[0,0,0], c=0; for (const l of fs.readFileSync(`${dir}/${f}.obj`,'utf8').split('\n')) if (l.startsWith('v ')) { const [,x,y,z]=l.trim().split(/\s+/).map(Number); s[0]+=x/1000; s[1]+=z/1000; s[2]+=-y/1000; c++; } return s.map(v=>v/c); };
const pairs = pairsArg.map(a => a.split('=')); const P = pairs.map(([a,b]) => [za[a], bpc(b)]);
const mean = i => [0,1,2].map(k => P.reduce((s,p)=>s+p[i][k],0)/P.length); const mz = mean(0), mb = mean(1);
let num=0, den=0; for (const [z,b] of P) for (let k=0;k<3;k++){ num+=(z[k]-mz[k])*(b[k]-mb[k]); den+=(b[k]-mb[k])**2; }
const S = num/den, T = [0,1,2].map(k=>mz[k]-S*mb[k]);
console.log(JSON.stringify({S:+S.toFixed(4), T:T.map(v=>+v.toFixed(4))}));
pairs.forEach(([a],i)=>console.log(' ', a.padEnd(14), 'resid mm', Math.round(1000*Math.hypot(...[0,1,2].map(k=>P[i][0][k]-(S*P[i][1][k]+T[k]))))));
