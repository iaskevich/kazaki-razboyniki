const assert=require('node:assert/strict'),engine=require('./engine.cjs');
function setup(){
 const members=new Map([0,1].map(id=>[id,{profile:{name:'Игрок'+id},conn:{id}}]));
 const frames=[];
 const g=engine({place:10,size:'medium',key:386,kind:'heist',diff:1,weather:0,public:true},members,
 (c,m)=>{if(m.type==='frame')frames[c.id]=structuredClone(m)},()=>{});
 const [a,b]=g.all;
 return {a,b,frames,step(n){for(let i=0;i<n;i++)g.step(1/30)},input(id,x,y,sprint=false){g.act(id,{type:'input',x,y,sprint})},
 drive(x,z,v){
 g.act(0,{type:'act',key:'use'});
 Object.assign(a.auto,{x,z,v,yaw:Math.PI/2});a.x=x*16;a.y=z*16
 }}
}
for(const [x,z] of [[25,12.7],[31,12.7],[47.75,12.9],[115,5.2]]){
 const g=setup();
 g.drive(x-2.7,z,12);g.input(0,0,-1);g.step(4);
 const broken=g.frames[0].round.broken;
 assert.ok(Object.keys(broken).length,x);
 assert.deepEqual(broken,g.frames[1].round.broken);
 assert.ok(g.a.auto.v<13);
}
{
 const g=setup();
 g.drive(22.3,9,12);g.input(0,0,-1);g.step(4);
 assert.deepEqual(g.frames[0].round.broken,{});
}
{
 const g=setup();
 g.drive(61,96,9);
 Object.assign(g.b,{x:64*16,y:96*16,safe:0});
 g.step(4);
 assert.ok(g.b.fall>0);
 assert.ok(g.frames[1].actors[1].fall>0);
 g.step(25);
 assert.equal(g.b.fall,0);
 assert.ok(g.b.y!==96*16)
}
{
 const g=setup();
 Object.assign(g.a,{x:24.2*16,y:13.42*16,safe:0});
 g.input(0,1,0,true);g.step(3);
 assert.ok(g.a.fall>0)
}
console.log('Roadside impacts, two-client replication, knockback and recovery OK')
