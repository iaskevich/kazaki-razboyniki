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
 assert.ok(g.frames[0].effects.some(e=>e.type==='stone'&&e.txt==='Звон стекла'))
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
