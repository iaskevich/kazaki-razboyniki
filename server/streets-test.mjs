import assert from 'node:assert/strict';
import {suspension} from '../chassis.js';
import engine from './engine.cjs';

function setup(){
 const members=new Map([0,1].map(id=>[id,{profile:{name:'Игрок'+id},conn:{id}}]));
 const frames=[];
 const game=engine({place:10,size:'medium',key:12347,kind:'heist',diff:1,weather:0,public:true},members,
 (c,m)=>{if(m.type==='frame')frames[c.id]=structuredClone(m)},()=>{});
 const p=game.all[0];
 return {p,frames,game,step(n){for(let i=0;i<n;i++)game.step(1/30)},act(key){game.act(0,{type:'act',key})},
 input(x,y,sprint=false){game.act(0,{type:'input',x,y,sprint})}}
}
{
 const g=setup();
 Object.assign(g.p,{x:310.95*16,y:223*16,face:Math.PI,r:true});
 g.act('c');g.step(3);
 const broken=g.frames[0].round.broken;
 assert.ok(broken['pane/9262/1/-1']);
 assert.deepEqual(broken,g.frames[1].round.broken);
 assert.ok(g.frames[0].effects.some(e=>e.type==='stone'&&e.txt==='Звон стекла'));
 const [,x,z]=broken['pane/9262/1/-1'];
 Object.assign(g.p,{x:x*16,y:(z+1)*16,interact:0});
 g.act('use');g.step(3);
 assert.ok(g.p.inside>=0&&g.p.over96&&g.p.vault);
 g.step(13);assert.ok(!g.p.over96&&g.p.inside>=0)

}
{
 const g=setup();
 Object.assign(g.p,{x:31*16,y:11.1*16,safe:0});
 g.input(0,1,true);g.step(6);
 assert.ok(g.p.vault&&g.p.jump>0&&!g.p.fall);
 assert.ok(g.frames[0].actors[0].vault);
 g.step(14);assert.ok(!g.p.vault&&!g.p.jump)
}
for(const [x,z] of [[43,12.69],[105,12.94]]){
 const g=setup();g.act('use');
 Object.assign(g.p.auto,{x:x-2.8,z,v:12,yaw:Math.PI/2});
 Object.assign(g.p,{x:(x-2.8)*16,y:z*16});
 g.input(0,-1);g.step(4);
 assert.ok(Object.keys(g.frames[0].round.broken).length);
 assert.deepEqual(g.frames[0].round.broken,g.frames[1].round.broken)
}
// A lamp is on the footway, outside the old drivable strip.
{
 const g=setup();g.act('use');
 const x=18.32,z=13.93;
 Object.assign(g.p.auto,{x,z,v:12,yaw:Math.PI/2,hp:100});
 Object.assign(g.p,{x:x*16,y:z*16});
 g.input(0,-1);g.step(4);
 assert.ok(g.p.auto.x>x&&g.p.auto.hp<100);
 assert.ok(g.frames[0].round.calls90.some(q=>q.repair));
 assert.deepEqual(g.frames[0].round.calls90,g.frames[1].round.calls90);
 assert.ok(Object.keys(g.frames[0].round.broken).length);
 assert.deepEqual(g.frames[0].round.broken,g.frames[1].round.broken)
}
{
 const g=setup();
 Object.assign(g.p,{x:47.4*16,y:7.2*16,travelX:0,travelY:-1,strideSpeed:1,energy:1});
 g.input(0,-1);g.act('jump');
 assert.equal(g.p.hood103,true);
 g.step(4);
 assert.equal(g.frames[0].actors[0].hood103,true);
 g.step(8);assert.ok(g.p.land103>0);
 g.step(16);assert.ok(!g.p.land103);
 for(const id of [0,1])g.game.act(id,{type:'signal',j:7});
 g.step(4);
 for(const frame of g.frames)assert.ok(frame.actors.slice(0,2).every(a=>a.emotion==='Обнять'));
}
{
 const g=setup();
 Object.assign(g.p,{x:97*16,y:15.62*16});
 g.step(4);
 const gates=g.frames[0].round.gates109;
 assert.ok(Object.keys(gates).length);
 assert.deepEqual(gates,g.frames[1].round.gates109);
 g.p.x+=6*16;g.step(55);
 assert.equal(Object.keys(g.frames[0].round.gates109).length,0);
}
{
 const members=new Map([0,2].map(id=>[id,{profile:{name:'Игрок'+id},conn:{id}}]));
 const frames=[];
 const sim=engine({place:10,key:12347,kind:'heist',diff:1,weather:0,public:true,size:'medium'},members,
 (c,m)=>{if(m.type==='frame')frames[c.id]=structuredClone(m)},()=>{});
 const p=sim.all[2];
 Object.assign(p,{x:sim.all[0].x,y:sim.all[0].y});
 sim.act(2,{type:'act',key:'use'});
 const c=p.auto;assert.ok(c);
 Object.assign(c,{x:73,z:96,v:0});p.x=73*16;p.y=96*16;
 sim.act(2,{type:'act',key:'b'});
 for(let i=0;i<42;i++)sim.step(1/30);
 assert.equal(p.hidden,true);
 assert.equal(frames[0].actors[2].x,-999);
 assert.equal(frames[0].round.cars[c.id].x,c.x);
 sim.act(2,{type:'input',x:0,y:-1});sim.step(1/30);assert.ok(!c.hide109&&!p.hidden);
}
{
 const g=setup();g.act('use');const c=g.p.auto;
 Object.assign(c,{x:28,z:13.13,yaw:0,v:15});
 g.p.x=c.x*16;g.p.y=c.z*16;
 g.input(0,-1);g.step(1);
 assert.ok(c.flat108);assert.equal(c.hp,94);
 c.panels={0:{depth:43,pos:.2}};g.step(2);assert.ok(c.rack108>50);
}
console.log('Gate, concealed car, puncture and rack damage OK');
{
 const g=setup();
 g.act('crawl113');g.input(0,1);g.step(5);
 assert.equal(g.frames[1].actors[0].crawl113,true);
 assert.equal(g.p.sneak,true);
 g.input(0,1,true);g.step(2);
 assert.ok(!g.p.crawl113);
}
{
 const members=new Map([0,2].map(id=>[id,{profile:{name:'Игрок'+id},conn:{id}}]));
 const frames=[];
 const sim=engine({place:10,key:12347,kind:'heist',diff:1,weather:0,public:true,size:'medium'},members,
 (c,m)=>{if(m.type==='frame')frames[c.id]=structuredClone(m)},()=>{});
 const p=sim.all[2];
 Object.assign(p,{x:97.87*16,y:15.96*16,safe:0,hidden:false,dashing:true});
 sim.act(2,{type:'input',x:1,y:0,sprint:true});
 for(let i=0;i<6;i++)sim.step(1/30);
 assert.ok(frames[0].effects.some(e=>e.txt.startsWith('Свидетель')));
 assert.ok(frames[2].effects.some(e=>e.txt.startsWith('Тебя заметили')));
 assert.ok(!frames[2].effects.some(e=>e.txt.startsWith('Свидетель')));
}
console.log('Crawl and team-specific bus stop reports OK');
const car={x:0,z:0,v:0,yaw:0,model:0};
const ridge=(x,z)=>x>0&&z>0?.08:0;
let s=suspension(car,0,null,ridge);
for(let i=1;i<=60;i++)s=suspension(car,i/60,s,ridge);
assert.equal(s.contact.filter(h=>h>0).length,1);
assert.ok(s.pitch<0&&s.roll>0&&Math.abs(s.heave-.02)<.001);
for(let i=61;i<=120;i++)s=suspension(car,i/60,s,()=>0);
assert.ok(Math.abs(s.heave)+Math.abs(s.roll)+Math.abs(s.pitch)<.001);
console.log('Two-player glass, vault, roadside props, independent contact and suspension settling OK');

for(const side of [1,-1]){
 const g=setup();
 g.step(210);
 Object.assign(g.p,{x:(255+6.2*side)*16,y:(27+7.7*side)*16,interact:0});
 g.act('use');
 assert.ok(g.p.bridge95);
 g.step(106);
 assert.equal(g.p.bridge95.h,4.95);
 assert.equal(g.frames[1].actors[0].bridge95.h,4.95);
 g.step(114);
 assert.equal(g.p.bridge95,null);
 assert.ok(Math.abs(g.p.x/16-255+6.2*side)<.1);
 assert.ok(Math.abs(g.p.y/16-27+7.7*side)<.1)
}
console.log('Overpass both ways and replicated deck height OK');

// Fixed seed, open ground on four sides of a park tree.
for(const offset of [0,4,-4,10]){
 const g=setup(),x=4536,y=648;
 g.step(210);
 Object.assign(g.p,{x:x-44,y:y+offset,safe:10,strideSpeed:0});
 g.input(1,0);g.step(22);
 if(offset)assert.ok(g.p.x>x+22);
 else assert.equal(g.p.x,x-9);
 if(offset===0){
 g.game.drop(0);g.step(43);
 assert.ok(Math.hypot(g.p.x-x,g.p.y-y)>24,'bot exits the tree cell')
 }
}
console.log('Park tree contact and bot handoff OK')

{
 const g=setup();g.act('use');
 Object.assign(g.p.auto,{x:20.22,z:13.94,v:12,yaw:Math.PI/2,hp:100});
 Object.assign(g.p,{x:20.22*16,y:13.94*16});
 g.input(0,-1);g.step(5);
 const state=g.frames[0].round;
 assert.ok(Object.values(state.jets97).some(([x,z])=>x===23&&Math.abs(z-13.94)<.001));
 assert.deepEqual(state.jets97,g.frames[1].round.jets97);
 assert.ok(state.calls90.some(c=>c.repair));
 g.input(0,0,true);g.step(710);
 assert.equal(Object.keys(g.frames[0].round.jets97).length,0)
}
{
 const g=setup();
 Object.assign(g.p,{x:(132-7.35)*16,y:96*16,safe:4});
 g.step(18);
 assert.ok(g.frames[0].round.waits99[11][1]>.55);
 assert.deepEqual(g.frames[0].round.waits99,g.frames[1].round.waits99);
 g.p.y=102*16;g.step(30);
 assert.ok(g.frames[0].round.waits99[11][1]<1)
}
{
 const g=setup();
 // A walking character can slide along a parked vehicle without crossing it.
 const c=g.game.all[1];
 Object.assign(c,{x:70*16,y:96*16});
 c.auto={x:70,z:96,yaw:0,v:0,driver:c.id,id:9999,hp:100,model:1};
 Object.assign(g.p,{x:68.4*16,y:95*16,safe:3});
 g.input(1,.5);g.step(8);
 assert.ok(g.p.x/16<68.8&&g.p.y/16>95.15)
}
console.log('Hydrant repair, pedestrian yielding, parked vehicle contact and replication OK');
