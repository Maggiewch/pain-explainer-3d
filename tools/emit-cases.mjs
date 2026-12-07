import fs from 'fs';
import {CASES as A} from './cases-a.mjs';
import {CASES as B} from './cases-b.mjs';
import {CASES as C} from './cases-c.mjs';
import {CASES as D} from './cases-d.mjs';
const out = process.argv[2];
const all = {...A, ...B, ...C, ...D};
for(const [id, c] of Object.entries(all)){ fs.writeFileSync(`${out}/${id}.json`, JSON.stringify(c)); }
// knee: keep the existing data, give it a stable id and a real source line
const kp = `${out}/patellofemoral_pain.json`, k = JSON.parse(fs.readFileSync(kp, 'utf8'));
k.id = 'patellofemoral_pain'; k.steps.planCite = 'JOSPT 髌股疼痛临床实践指南（2019）；BJSM 髌股疼痛国际共识（2016、2018）';
fs.writeFileSync(kp, JSON.stringify(k));
console.log(Object.keys(all).length + 1, 'cases');
