import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {setTimeout as pause} from 'node:timers/promises';
import {suspension,partition} from '../chassis.js';
import {vehicleShape} from '../models.js';
import engine from './engine.cjs';
globalThis.window={requestIdleCallback:fn=>setTimeout(fn,0)};
await import('../physics70.min.js');
for(let i=0;i<100&&!window.roll75;i++)await pause(50);
for(const car of [false,true]){
 const frames=car?window.roll75:window.fall75;
 assert.equal(frames.length,car?91:37);
 assert.ok(frames.every(row=>row.length===(car?2:10)));
 assert.ok(frames.flat().every(Number.isFinite));
 if(car){
 assert.ok(frames.some(([,h])=>h>1.55));
 assert.ok(Math.abs(frames.at(-1)[0]-Math.PI)<.03)
 }else assert.ok(frames.some(row=>Math.abs(row[1]-row[3])>.02))
}
for(let model=0;model<7;model++){
 const geo=vehicleShape(model,'#e24738');
 const {wheel,shell}=partition(geo,model);
 assert.ok(wheel.length>120&&shell.length>600);
 assert.ok(geo.attributes.surface.array.includes(2));
 const car={model,x:0,z:0,yaw:0,v:8};
 let s=suspension(car,0);
 for(let i=1;i<=6;i++)s=suspension(car,i/60,s,(x,z)=>x>0&&z>0?.08:0);
 assert.ok(s.contact[1]>.05);
 assert.equal(s.contact[2],0);
 const rear=s.travel[2];
 Object.assign(car,{handbrake:true,z:.08,yaw:.01});
 suspension(car,.12,s);
 assert.equal(s.travel[2],rear);
 assert.ok(s.travel[0]>rear&&s.travel[0]!==s.travel[1])
}
for(const file of ['stone','brick','road']){
 const bytes=readFileSync(new URL('../basis75/'+file+'.ktx2',import.meta.url));
 assert.equal(bytes.subarray(1,7).toString(),'KTX 20');
 assert.ok(bytes.readUInt32LE(40)>1)
}
const members=new Map([[0,{profile:{name:'Водитель'},conn:{id:0}}]]);
const g=engine({place:10,size:'medium',key:386,kind:'heist',diff:1,weather:1,public:true},members,()=>{},()=>{});
g.act(0,{type:'act',key:'use'});
const p=g.all[0],c=p.auto;
Object.assign(c,{x:72,z:96,yaw:Math.PI/2,v:15});
p.x=72*16;p.y=96*16;
g.act(0,{type:'input',x:1,y:0,sprint:true});
g.step(1/30);
assert.ok(c.handbrake&&c.slip<0);
function traction(model,z){
 const city=engine({place:10,size:'medium',key:386,kind:'heist',diff:1,weather:0,public:true},members,()=>{},()=>{});
 city.act(0,{type:'act',key:'use'});
 const driver=city.all[0],car=driver.auto;
 Object.assign(car,{model,x:29,z,yaw:Math.PI/2,v:6});
 driver.x=car.x*16;driver.y=z*16;
 city.act(0,{type:'input',x:0,y:-1});
 city.step(1/30);
 assert.equal(car.hp,100);
 return car.v
}
assert.ok(traction(0,96)>traction(0,98.93));
assert.ok(traction(5,96)>traction(0,96));
console.log('Rapier, seven vehicle meshes, independent suspension, KTX2 mipmaps and handbrake OK')
