const engine=require('./engine.cjs'),assert=require('node:assert/strict');
let bytes=0,frames=0;
function make(key){
 const members=new Map([0,2,3].map(id=>[id,{id,conn:{},profile:{name:'Player'+id,gear:{model:0}}}]));
 return engine({kind:'heist',weather:0,diff:1,key,place:10,size:'medium',private129:true},members,(_,d)=>{bytes+=JSON.stringify(d).length;frames++},()=>{})
}
const games=Array.from({length:4},(_,i)=>make(i+80));
const start=performance.now(),cpu=process.cpuUsage();
for(let i=0;i<120;i++)for(const g of games)g.step(.05);
const cost=process.cpuUsage(cpu);
console.log({elapsed:Math.round(performance.now()-start),cpuMs:(cost.user+cost.system)/1000,rssMB:process.memoryUsage.rss()/1048576,frames,bytes});
assert(frames>0);
const g=games[0],p=g.all[2],a=g.all[3],act=key=>g.act(2,{type:'act',key:'kit/'+key});
assert(p.pack.points.length);
act('accept');assert(p.pack.live);
act('use/1');assert(p.flash>0);assert.equal(p.pack.bag.length,3);
act('use/2');assert.equal(p.pack.bag.length,3);
a.x=p.x;a.y=p.y;a.pack.bag.pop();act('give/0/3');assert.equal(a.pack.bag.length,4);assert.equal(p.pack.bag.length,2);
console.log('Contracts, cooldown and transfer OK')
