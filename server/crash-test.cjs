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
console.log('Урон, пассажиры, поломка, парковка и перехват проверены');
