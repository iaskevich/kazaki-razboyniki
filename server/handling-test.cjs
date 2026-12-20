const assert=require('node:assert/strict'),engine=require('./engine.cjs');
function drive(weather,steer,braking){
 const members=new Map([[0,{profile:{name:'Игрок'},conn:{id:0}}]]);
 const game=engine({place:10,size:'medium',key:386,kind:'heist',diff:1,weather,public:true},members,()=>{},()=>{});
 game.act(0,{type:'act',key:'use'});
 const p=game.all[0],c=p.auto;
 Object.assign(c,{x:72,z:96,yaw:Math.PI/2,v:15});
 p.x=72*16;p.y=96*16;
 game.act(0,{type:'input',x:steer,y:braking?0:-1,sprint:braking});
 for(let n=0;n<(braking?48:6);n++){
 game.step(1/30);
 if(braking&&c.v===0)break
 }
 assert.equal(c.hp,100);
 if(braking)assert.equal(c.v,0);
 return c
}
const surfaces=[0,1,3];
const metres=surfaces.map(n=>drive(n,0,true).x-72);
console.log('Stopping distance, 15 m/s',metres);
assert.ok(metres[0]>4&&metres[0]<5&&metres[0]<metres[1]&&metres[1]<metres[2]);
const turns=surfaces.map(n=>drive(n,1,false));
assert.ok(turns.every(c=>c.rack>0&&c.slip<0&&c.yaw<Math.PI/2));
assert.ok(turns[0].yaw<turns[1].yaw&&turns[1].yaw<turns[2].yaw);
assert.ok(Math.abs(turns[2].slip)>Math.abs(turns[0].slip));
console.log('Steering and traction OK')
