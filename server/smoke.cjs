process.env.YARD_DB=':memory:';
const site=process.argv[2]||'http://127.0.0.1:16742/',srv=process.argv[2]?null:require('./server.cjs');
const {chromium}=require('playwright-core'),assert=require('node:assert'),WS=require('ws');
(async()=>{
const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true,args:['--enable-unsafe-swiftshader']});
try{
let errors=[];
async function open(url){const p=await b.newPage({viewport:{width:1150,height:800}});p.on('pageerror',e=>{console.error(e);errors.push(e.message)});p.on('console',e=>{if(e.text().includes('пропущено'))console.warn(e.text())});await p.route('**/world.min.js',route=>route.fulfill({contentType:'application/javascript',body:'window.makeWorld=()=>Object.assign(()=>{},{dispose(){}})'}));
await p.goto(url);await p.waitForFunction(()=>!document.querySelector('#account').disabled);return p}
const p=await open(site);
if(srv)console.log(await p.evaluate(()=>{
let out=[];
for(let [i,kind] of Object.keys(modes).entries()){
let t=performance.now();setup(true,{size:['large','small','medium','classic','small','medium'][i],kind,key:i+1,diff:2,place:i%4,weather:i%4});
if(!floor.every(n=>paths[base][n]<65535))throw Error('disconnected');
let ms=performance.now()-t;
for(const o of objects.filter(o=>o.type==='door'||o.type==='roof'||o.type==='closet')){
 warp(player,o);player.interact=0;action(player,'use');if(player.inside!==o.id)throw Error('door');exitPlace(player)
}
for(const key of 'abcd')action(player,key);
if(!player.cd.every(t=>t>0))throw Error('skills');
for(let j=0;j<1550&&mode==='run';j++)tick(.032);
out.push([kind,Math.round(ms),mode,round.sent,gang.length,all.filter(a=>a.caught).length,Math.round(time)]);
if(mode==='run'){time=.01;tick(.03)}
if(mode!=='result')throw Error('finish')
}
setup(null);return out
}));
await p.click('#friends');await p.waitForFunction(()=>mode==='lobby');let link=await p.inputValue('#link');
console.log('host');
const g=await open(link);await g.click('#friends');await g.waitForFunction(()=>mode==='lobby');
await g.fill('#msg','Hello!');await g.press('#msg','Enter');await p.waitForFunction(()=>$('messages').textContent.includes('Hello!'));
await g.click('#cop');await g.waitForFunction(()=>net.id===1);
let extra=[];
if(srv)for(let j=0;j<9;j++){
 const ws=new WS('ws://127.0.0.1:16742/party',{origin:'http://127.0.0.1:16742'});
 extra.push(ws);await new Promise(resolve=>{ws.on('open',()=>ws.send(JSON.stringify({type:'join',code:link.split('#')[1]})));ws.once('message',s=>{assert.equal(JSON.parse(s).type,j===8?'busy':'guest');resolve()})})
}
await p.waitForFunction(n=>members.size===n,srv?10:2);
assert.equal(await p.locator('#size').count(),0);await p.click('#start');await g.waitForFunction(()=>mode==='guest'&&time<round.total);
assert.equal(await p.evaluate(()=>atlas.stops.length),9);
assert.deepEqual(await p.evaluate(()=>[map,objects.filter(o=>o.type!=='gem').map(o=>o.n)]),await g.evaluate(()=>[map,objects.filter(o=>o.type!=='gem').map(o=>o.n)]));
await g.click('#acta');await p.waitForFunction(()=>all[1].flash>0);
await g.click('#call');await g.fill('#phrase','team message');await g.press('#phrase','Enter');await p.waitForFunction(()=>document.getElementById('comms').textContent.includes('team message'));await g.click('#call');await g.click('#calls > button:first-of-type');await p.waitForFunction(()=>all[1].emote>0);
let x=await g.evaluate(()=>player.x);await g.keyboard.down('ArrowRight');await p.waitForFunction(x=>all[1].x>x+5,x);await g.keyboard.up('ArrowRight');
await p.evaluate(()=>finish(false,'Тест'));await g.waitForFunction(()=>mode==='result');await p.click('#again');await g.waitForFunction(()=>mode==='lobby'&&net.id===3);
await g.click('#leave');await p.waitForFunction(()=>!members.has(3));console.log('PASS',site,errors);assert.equal(errors.length,0)
}finally{await b.close();srv?.close()}
})().then(()=>process.exit(0),e=>{console.error(e);process.exit(1)})
