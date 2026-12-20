const assert=require('node:assert/strict'),engine=require('./engine.cjs');
function match(){
 const members=new Map([0,1,2].map(id=>[id,{profile:{name:'Игрок'+id},conn:{id}}]));
 const frames=[];
 const game=engine({place:10,size:'medium',key:386,kind:'classic',diff:1,weather:0,public:true},members,
 (c,m)=>{if(m.type==='frame')frames[c.id]=JSON.parse(JSON.stringify(m))},()=>{});
 const use=id=>game.act(id,{type:'act',key:'use'});
 use(0);use(1);use(2);
 const [cop,buddy,robber]=game.all;
 assert.equal(cop.auto,buddy.auto);
 return {...game,members,frames,use,cop,buddy,robber}
}
function pose(a,x,z,yaw,v){
 Object.assign(a.auto,{x,z,yaw,v});a.x=x*16;a.y=z*16
}
function impact(speed,hp){
 const g=match(),{cop,buddy,robber}=g;
 pose(cop,72,96,Math.PI/2,speed);pose(robber,76.8,96,-Math.PI/2,speed);
 const id=cop.auto.id;
 cop.auto.hp=hp;
 g.step(.05);
 if(!cop.auto){
 assert.ok(!buddy.auto);assert.equal(g.frames[0].round.cars[id].hp,0);
 assert.ok(cop.brokenUntil>0);return 0
 }
 assert.equal(g.frames[1].actors[1].auto.hp,g.frames[0].actors[0].auto.hp);
 assert.equal(hp-cop.auto.hp,100-robber.auto.hp);
 const health=cop.auto.hp;
 for(let i=0;i<4;i++)g.step(.05);
 assert.equal(health,cop.auto.hp);
 return health
}
assert.equal(impact(.5,100),100);
const slow=impact(4,100),fast=impact(14,100);
assert.ok(fast<slow&&slow<100);
assert.equal(impact(14,20),0);
{
 const g=match(),c=g.cop.auto,id=c.id;
 pose(g.cop,72,96,Math.PI/2,14);pose(g.robber,76.8,96,-Math.PI/2,14);
 c.hp=10;g.step(.05);
 const call=g.frames[0].round.calls90[0];
 assert.equal(call.fire,true);
 assert.deepEqual(call,g.frames[1].round.calls90[0]);
 let towing=false;
 for(let k=0;k<505;k++){
 g.step(.05);
 const a=g.frames[0].round.cars[id],b=g.frames[1].round.cars[id];
 if(a?.pickup85){
 assert.deepEqual(a,b);
 if(a.x>a.pickup85[0]+4)towing=true
 }
 }
 assert.ok(towing);
 assert.equal(g.frames[0].round.cars[id],true)
}
{
 const g=match(),{cop,buddy,robber}=g;
 pose(cop,72,96,Math.PI/2,13);pose(robber,76.8,96,-Math.PI/2,0);
 g.use(2);g.step(.05);
 const hp=cop.auto.hp;assert.ok(hp<100);
 g.drop(0);assert.equal(buddy.auto.hp,hp);
 for(let i=0;i<15;i++)g.step(.05);
 g.use(2);assert.equal(robber.auto.hp,hp)
}
{
 const g=match(),{cop,buddy,robber}=g;
 pose(cop,132,76,0,11);pose(robber,80,96,Math.PI/2,11);
 // Hand the real car to the AI, preserving heading and speed for this fixture.
 g.members.delete(0);const patrol=cop;
 g.step(.05);
 assert.equal(patrol.auto.cutting,true);
 assert.equal(patrol.motor.block.x,132);
 assert.equal(patrol.motor.block.z,96);
 assert.ok(patrol.motor.block.x>robber.auto.x);
 for(let i=0;i<49;i++){
 g.act(2,{type:'input',x:0,y:-.65});g.step(.05)
 }
 assert.ok(patrol.auto.cutting&&Math.abs(patrol.auto.z-96)<4);
 assert.ok(patrol.auto.x>robber.auto.x+15)
}
{
 const g=match(),{cop,buddy,robber}=g;
 const repair=id=>g.act(id,{type:'act',key:'d'});
 pose(cop,72,96,Math.PI/2,12);pose(robber,76.8,96,-Math.PI/2,10);
 g.step(.05);
 const c=cop.auto,damage=c.panels;
 assert.ok(damage[0].depth>22&&damage[0].broken!=null);
 assert.deepEqual(g.frames[1].actors[0].auto.panels,damage);
 c.v=0;repair(0);assert.ok(!c.repair,'no roadside repair');
 pose(cop,70.5,89.55,Math.PI/2,0);
 repair(1);assert.ok(!c.repair,'only driver may repair');
 repair(0);assert.equal(c.repair,3);
 for(let i=0;i<12;i++)g.step(.05);
 assert.ok(c.repair>0&&c.hp<100);
 g.act(0,{type:'input',x:0,y:-1});g.step(.05);
 assert.ok(!c.repair&&c.panels);
 g.act(0,{type:'input',x:0,y:0});c.v=0;repair(0);
 for(let i=0;i<65;i++)g.step(.05);
 assert.equal(c.hp,100);assert.ok(!c.panels);
 assert.equal(g.frames[1].actors[1].auto.hp,100);
 assert.ok(!g.frames[1].actors[1].auto.panels)
}
{
 const g=match(),{cop,robber}=g;
 pose(cop,72,96,Math.PI/2,13);pose(robber,75.63,96,0,0);
 const id=robber.auto.id;robber.interact=0;g.use(2);g.step(.05);
 const panel=g.frames[0].round.cars[id];
 assert.ok(panel.panels[2].depth>0);
 for(let i=0;i<16;i++)g.step(.05);
 g.use(2);assert.deepEqual(robber.auto.panels,panel.panels)
}
console.log('Урон, стекло, пассажиры, поломка, парковка, ремонт и перехват проверены');
