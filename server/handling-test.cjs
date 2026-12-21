const assert=require('node:assert/strict'),engine=require('./engine.cjs');
function drive(weather,steer,braking,x=72,z=96){
 const members=new Map([[0,{profile:{name:'Игрок'},conn:{id:0}}]]);
 const game=engine({place:10,size:'medium',key:386,kind:'heist',diff:1,weather,public:true},members,()=>{},()=>{});
 game.act(0,{type:'act',key:'use'});
 const p=game.all[0],c=p.auto;
 Object.assign(c,{x,z,yaw:Math.PI/2,v:15});
 p.x=x*16;p.y=z*16;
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
const patch=surfaces.map(n=>drive(n,0,false,57,97.22));
assert.equal(patch[0].skid95,0);
assert.ok(patch[1].skid95>10&&patch[2].skid95>patch[1].skid95);
assert.notEqual(patch[2].yaw,patch[0].yaw);
console.log('Steering, asymmetric ice and standing water OK')
