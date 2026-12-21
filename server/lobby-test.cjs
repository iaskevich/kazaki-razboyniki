process.env.YARD_DB=':memory:';
let finishLocal;
if(!process.env.LIVE){
 const engine=require('./engine.cjs');
 require.cache[require.resolve('./engine.cjs')].exports=(plan,members,send,end)=>{
 const simulation=engine(plan,members,send,end);
 finishLocal=()=>end({type:'end',win:false,why:'test',secret:'TEST',table:simulation.all.map(a=>({id:a.id,name:a.name,r:a.r,km:0,steps:15,activeSeconds:20,caps:1,jobs:0,saves:0,score:a.r?120:220}))});
 return simulation
 }
}
const srv=process.env.LIVE?null:require('./server.cjs'),{chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']});
try{let errors=[];
async function open(url){const p=await b.newPage({viewport:{width:1100,height:785}});p.setDefaultTimeout(30000);
p.on('pageerror',e=>{if(!errors.length)console.error(e.stack.slice(0,500));errors.push(e.message)});
await p.goto(url);await p.waitForFunction(()=>clock>.25);return p}
const p=await open(process.env.LIVE||'http://127.0.0.1:16742/');
await p.evaluate(()=>{profile.shift=3;profile.items=['car3','paint1'];profile.car=3;profile.paint=1});await p.click('#castPicker button:nth-child(2)');await p.click('#friends');await p.waitForFunction(()=>mode==='lobby');let link=await p.inputValue('#link');
const g=await open(process.env.LIVE||'http://127.0.0.1:16742/');await g.setViewportSize({width:390,height:844});await g.evaluate(()=>profile.shift=3);await g.click('#castPicker button:nth-child(3)');await g.click('#joinButton');await g.fill('#joinLink','bad');await g.click('#joinSubmit');assert.ok(await g.textContent('#joinIssue'));await g.fill('#joinLink',link);await g.click('#joinSubmit');await g.waitForFunction(()=>mode==='lobby');await g.click('#cop');await g.waitForFunction(()=>net.id===1);
await g.click('#markReady');await p.waitForFunction(()=>$('info').textContent.includes('гостей · 1'));
await p.selectOption('#kind','solo9');await g.waitForFunction(()=>$('roundPreview').textContent.includes('Один')&&$('markReady').getAttribute('aria-pressed')==='false');assert.ok(await p.isDisabled('#start'));
await p.selectOption('#kind','heist');await g.waitForFunction(()=>$('roundPreview').textContent.includes('Ограбление'));
await g.click('#markReady');await p.waitForFunction(()=>$('info').textContent.includes('гостей · 1'));
assert.ok(await g.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
await g.click('#markReady');
await p.waitForFunction(()=>$('info').textContent.includes('гостей · 0'));
await p.click('#lead124');await p.click('#content121 button');await g.waitForFunction(()=>net.leads);
await g.selectOption('#diff','1');await p.waitForFunction(()=>$('diff').value==='1');
await g.click('#start');await g.waitForFunction(()=>mode==='guest'&&time<round.total);
await g.evaluate(()=>{window.oldSocket=net.socket;net.socket.close()});
await g.waitForFunction(()=>net.socket!==window.oldSocket&&net.socket.readyState===1&&$('retry124').hidden);
await p.evaluate(()=>send(0,{type:'ping123',x:player.x<1500?3500:350,y:player.y}));
await g.waitForFunction(()=>destination?.name.startsWith('Метка'));
await p.evaluate(()=>{window.oldSocket=net.socket;net.socket.close()});
await p.waitForFunction(()=>net.socket!==window.oldSocket&&net.socket.readyState===1&&$('retry124').hidden);
console.log('New leader, private marker and reconnect both ways OK');
for(const page of [p,g])assert.deepEqual(await page.evaluate(()=>all.slice(0,2).map(a=>a.gear.actor)),[1,2]);if(process.env.LIVE){
 await p.evaluate(()=>leave());
 await g.waitForFunction(()=>net.host&&mode==='guest'&&seats.length===1);
 const start=await g.evaluate(()=>time);
 await g.waitForFunction(t=>time<t-1,start);console.log('Server continues after owner leaves');return
}
finishLocal();await g.waitForFunction(()=>mode==='result');await p.waitForFunction(()=>mode==='result');
for(const page of [p,g])assert.deepEqual(await page.evaluate(()=>[profile.party,profile.together,!!(xpReport.textContent.includes('Смена +40')),$('xpReport').textContent.includes('Сеть +40')]),[1,1,true,true]);console.log('Both players earned XP');
await g.click('#showTable');assert.equal(await g.locator('#results .mine').count(),1);
await g.click('#showXP');await g.click('#keep119');
await p.waitForFunction(()=>$('votes119').textContent.includes('1 из 1'));
await p.click('#keep119');await g.waitForFunction(()=>mode==='lobby'&&net.id===1);
assert.equal(await g.getAttribute('#markReady','aria-pressed'),'false');
await p.click('#lead124');await p.waitForFunction(()=>net.leads);await p.click('#start');await g.waitForFunction(()=>mode==='guest');
finishLocal();await g.waitForFunction(()=>mode==='result');
await p.click('#again');await g.waitForFunction(()=>mode==='lobby'&&net.id!==1);
await p.click('#start');await g.waitForFunction(()=>mode==='guest'&&time<round.total);
await p.evaluate(()=>leave());await g.waitForFunction(()=>net.host&&seats.length===1);
const start=await g.evaluate(()=>time);await g.waitForFunction(t=>time<t-1,start);
console.log('Results, votes, rematch, swap, host exit passed');
assert.deepEqual(errors,[]);
}finally{await b.close();srv?.close()}})().then(()=>process.exit(),e=>{console.error(e);process.exit(1)})
