const assert=require('node:assert/strict'),engine=require('./engine.cjs');
function match(ids){
 const members=new Map(ids.map(id=>[id,{profile:{name:'Игрок'+id},conn:{id}}]));
 const frames=[];
 const game=engine({place:10,size:'medium',key:386,kind:'classic',diff:1,weather:0,public:true},members,
 (c,m)=>{if(m.type==='frame')frames[c.id]=JSON.parse(JSON.stringify(m))},()=>{});
 return {...game,frames,use:id=>game.act(id,{type:'act',key:'use'})}
}
for(const ids of [[2,3,4,8,9],[0,1,5,6,7]]){
 const g=match(ids),[driver,a,b,c,extra]=ids.map(id=>g.all[id]);
 for(const id of ids.slice(0,4))g.use(id);
 assert.ok(driver.auto);for(const q of [a,b,c])assert.equal(q.auto,driver.auto);
 extra.x=driver.x;extra.y=driver.y;g.use(extra.id);assert.notEqual(extra.auto?.id,driver.auto.id);
 for(let i=0;i<18;i++)g.step(.05);
 g.use(c.id);assert.ok(!c.auto);assert.ok(driver.auto);
 g.drop(driver.id);assert.equal(a.auto.driver,a.id);assert.equal(a.auto.v,0);
 assert.equal(b.auto,a.auto);g.step(.05);
}
{
 const g=match([0,2]),[driver,,other]=g.all;
 g.use(0);other.x=driver.x;other.y=driver.y;g.use(2);
 assert.notEqual(other.auto?.id,driver.auto.id)
}
{
 const g=match([2]),target=g.all[2];
 g.use(2);
 let moved=false,closed=false;
 for(let i=0;i<580&&!target.caught;i++){
 g.act(2,{type:'input',x:0,y:i<39?-1:0});g.step(.05);
 for(const q of g.all)if(!q.r&&q.auto?.chasing){
 if(Math.abs(q.auto.v)>8)moved=true;
 if(Math.hypot(q.x-target.x,q.y-target.y)<250)closed=true
 }
 }
 assert.ok(moved&&closed&&target.caught,'a bot must chase across the city and catch a stopped robber')
}
console.log('Четыре места, смена водителя при отключении, проверка команд и погоня пройдены');
