const assert=require('node:assert/strict'),engine=require('./engine.cjs');
function setup(){
 const members=new Map([0,1].map(id=>[id,{profile:{name:'Игрок'+id},conn:{id}}]));
 const frames=[];
 const game=engine({place:10,size:'medium',key:12347,kind:'heist',diff:1,weather:0,public:true},members,
 (c,m)=>{if(m.type==='frame')frames[c.id]=m},()=>{});
 const [p,q]=game.all;
 return {p,q,frames,step(n){for(let i=0;i<n;i++)game.step(1/30)},act(key,id=0){game.act(id,{type:'act',key})},
 input(x,y){game.act(0,{type:'input',x,y})}}
}
{
 const g=setup();
 Object.assign(g.p,{x:96.5*16,y:16.9*16});
 g.act('d');g.step(4);g.act('d');
 assert.equal(g.frames[0].round.cabs.length,1);
 g.step(102);assert.ok(g.p.commute?.call);
 g.step(200);assert.ok(g.p.x>100*16);
 g.step(180);assert.ok(!g.p.commute);
 assert.equal(g.p.x,200.5*16);assert.equal(g.frames[0].round.cabs.length,0)
}
{
 const g=setup();
 g.step(431);
 for(const p of [g.p,g.q])Object.assign(p,{x:200.5*16,y:16.9*16,caught:false,fall:0,inside:-1,interact:0});
 g.act('use');g.act('use',1);
 assert.equal(g.p.commute?.to,2);assert.equal(g.q.commute.to,2);
 g.step(354);assert.equal(g.p.x,g.q.x);
 g.step(390);assert.ok(!g.p.commute);assert.equal(g.p.x,342.5*16)
}
{
 const g=setup();
 Object.assign(g.p,{x:41.8*16,y:12.69*16});
 g.input(1,0);g.step(6);
 assert.ok(Object.keys(g.frames[0].round.pushes).length);
 g.act('ride');g.step(16);assert.equal(g.p.ride,1);assert.ok(g.p.spinSpeed>1);
 g.act('ride');g.step(16);g.act('ride');assert.equal(g.p.ride,2)
}
console.log('Taxi pickup, shared bus, push and bike/scooter OK')
