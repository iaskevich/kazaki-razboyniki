const assert=require('node:assert/strict'),engine=require('./engine.cjs');
const members=new Map([0,1].map(id=>[id,{profile:{name:'Игрок'+id},conn:{id}}]));
const frames=[];
const plan={place:10,size:'medium',key:386,kind:'heist',diff:1,weather:0,public:true};
const game=engine(plan,members,(c,m)=>{if(m.type==='frame')frames[c.id]=m},()=>{});
const step=n=>{for(let i=0;i<n;i++)game.step(1/30)};
const act=(id,key)=>game.act(id,{type:'act',key});
const at=(p,x,y,deck=0)=>{assert.equal(p.deck,deck);assert.equal(p.x,x*48+24);assert.equal(p.y,y*48+24)};
for(const id of members.keys()){
 const p=game.all[id];
 Object.assign(p,{x:66*48+24,y:46*48+24,score:70});
 act(id,'use');at(p,12,7,1);
 game.act(id,{type:'input',x:0,y:-1});
}
step(23);
for(const id of members.keys()){
 game.act(id,{type:'input',x:0,y:0});act(id,'use');
 assert.ok(game.all[id].trip);act(id,id?'c':'b')
}
step(116);
assert.equal(frames[0].actors[1].x,frames[1].actors[1].x);
assert.ok(game.all[0].x>12*48+24);
step(45);
at(game.all[0],107,46);assert.ok(game.all[1].trip);
step(180);
at(game.all[1],107,17);assert.equal(game.all[1].score,70);
assert.ok(frames[1].time>345);
console.log('Школа → Торговый центр → Парк · два пассажира, один матч');
