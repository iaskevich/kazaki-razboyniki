// Run with node server/routines-test.mjs (Node 22+).
import assert from 'node:assert/strict';
import {plan,sample,stopPlan,DAY} from '../schedule.js';
import {updateMotion} from '../tailoring.js';

const roles=new Set(),tasks=new Set();
for(let i=0;i<432;i++){
 const p={phase:i*.719,axis:i%2,origin:18,length:69,side:15,refuge:17.26,speed:1.62};
 plan(p,i%9);
 roles.add(p.role);
 const last=p.legs.at(-1);
 assert.ok(last.end<DAY);
 assert.deepEqual(last.to,p.legs[0].from);
 for(const l of p.legs){
 tasks.add(l.activity);
 assert.ok(Math.hypot(l.from.u-l.to.u,l.from.b-l.to.b)<=(l.end-l.begin)*p.speed+.001)
 }
 const peer=structuredClone(p);
 for(let t=.17;t<DAY;t+=1){
 const visible=sample(p,t);
 assert.equal(visible,sample(peer,t+DAY));
 if(visible){
 assert.equal(p.activity,peer.activity);
 assert.ok(Math.hypot(peer.u-p.u,peer.b-p.b)<.0001)
 }
 }
}
assert.equal(roles.size,4);
for(const task of ['phone','lunch','pickup','deliver','walk','inside'])assert.ok(tasks.has(task));
for(let j=0;j<4;j++){
 const p=stopPlan(70,17,1,j);
 assert.ok(sample(p,[6,40,30,30][j]));
 assert.equal(p.activity,['read','sit','chat','chat'][j]);
 assert.ok(!sample(p,p.start+60))
}
const r={root:{position:{x:0,y:0,z:0},rotation:{y:0}},phase:0,walking:1,folds:new Float32Array(24),face:new Float32Array(4)};
const p={id:1};
for(let k=0;k<90;k++){
 r.root.position.z+=.11;r.root.rotation.y+=.04;r.phase+=.21;
 updateMotion(r,p,k/60,false,false,1);
 assert.ok(r.folds.every(d=>d>=-.00401&&d<=.03701))
}
assert.ok(r.folds.some(v=>v>.007));
const frozen=r.folds.slice();
updateMotion(r,p,89/60,false,false,1);
assert.deepEqual(r.folds,frozen);
r.alert=true;
for(let i=90;i<180;i++)updateMotion(r,p,i/60,false,true,0);
assert.ok(r.folds.every(d=>Math.abs(d)<.0001));
assert.ok(r.face[0]<0&&r.face[1]>.9);
r.alert=false;r.chat=true;
for(let i=180;i<240;i++)updateMotion(r,p,i/60,false,false,0);
assert.ok(r.face[0]>.6);
updateMotion(r,p,4,true,false,0);
assert.ok([...r.folds,...r.face].every(v=>v===0));
console.log('Schedules, clock wrap, stops, cloth limits, freeze, expressions and LOD OK');
