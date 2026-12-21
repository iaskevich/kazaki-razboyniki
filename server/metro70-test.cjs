const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 p.setDefaultTimeout(16000);
 const errors=[];
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
 p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(-330));errors.push(m.text())}});
 await p.goto(process.argv[2]||require('url').pathToFileURL(require('path').join(__dirname,'../index.html')).href);
 await p.waitForFunction(()=>clock>.1);
 await p.evaluate(()=>setup(false,{...rules,kind:'heist',place:10,key:12347,weather:0,diff:1}));
 await p.waitForFunction(()=>mode==='run'&&round.transit>2);
 console.log(await p.evaluate(()=>[atlas.pool,objects.filter(o=>o.type==='door').length]));
 await p.evaluate(()=>{round.wait=0;const o=objects.find(o=>o.type==='door'&&!o.deck);player.interact=0;use(player,o)});
 await p.waitForFunction(()=>document.getElementById('acta').textContent.includes('Погасить'));
 await p.tap('#acta');await p.waitForFunction(()=>round.rooms112?.[player.inside]===1);
 await p.waitForFunction(()=>player.switch112<round.transit);
 await p.tap('#actb');await p.waitForFunction(()=>round.rooms112?.[player.inside]===3);
 await p.tap('#actc');await p.waitForFunction(()=>player.floor70===-1);
 await p.waitForFunction(()=>!document.getElementById('actd').disabled);
 await p.tap('#actd');await p.waitForFunction(()=>player.floor70===0);
 for(const i of [1,-1,0]){
 await p.waitForFunction(()=>!document.getElementById('actd').disabled);
 await p.tap('#actd');await p.waitForFunction(n=>player.floor70===n,i);
 if(i===-1){
 await p.evaluate(()=>{
 const o=objects[player.inside];player.x=o.hx+40;player.y=o.hy-17;
 shiftRoom(player,{x:0,y:-1},.05)
 });
 await p.waitForFunction(()=>player.lower90)
 }
 }
 await p.evaluate(()=>{exitPlace(player);player.nextRide=4;action(player,'ride')});
 await p.waitForFunction(()=>player.ride===4);
 await p.waitForFunction(()=>window.createDebris70!==undefined);
 const result=await p.evaluate(async()=>{
 const f=window.createDebris70(8),pos={x:0,z:0},e=[{id:41,type:'crash',x:0,y:0}];
 let max=0,count=0;
 // Worker replies are delivered between render frames.
 for(let j=0;j<150;j++){
 if(j<10)await new Promise(resolve=>setTimeout(resolve,30));
 count=0;f(j/45,j<32?e:[],pos,(key,x,y,z)=>{if(!Number.isFinite(x+y+z))throw Error('position');count++});max=Math.max(count,max)
 }
 f.dispose();return [max,count]
 });
 assert.deepEqual(result,[4,0]);
 await p.evaluate(()=>{player.ride=0;if(!atlas.pool)throw Error('pool');player.x=atlas.pool.x*16;player.y=atlas.pool.z*16});
 await p.waitForFunction(()=>player.swim70);
 assert.deepEqual(errors,[]);
 console.log('Lift, motorcycle, pool and Rapier lifetime OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
