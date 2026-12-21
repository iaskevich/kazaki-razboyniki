process.env.YARD_DB=':memory:';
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
await p.click('#start');await g.waitForFunction(()=>mode==='guest'&&time<round.total);
for(const page of [p,g])assert.deepEqual(await page.evaluate(()=>all.slice(0,2).map(a=>a.gear.actor)),[1,2]);await p.evaluate(()=>{for(const a of all.slice(0,2)){a.activeSeconds=20;a.steps=15;a.caps=1;a.score=120}finish(false,'test')});await g.waitForFunction(()=>mode==='result');
for(const page of [p,g])assert.deepEqual(await page.evaluate(()=>[profile.party,profile.together,!!(xpReport.textContent.includes('Смена +40')),$('xpReport').textContent.includes('Сеть +40')]),[1,1,true,true]);console.log('Both players earned XP');
assert.deepEqual(errors,[]);
}finally{await b.close();srv?.close()}})().then(()=>process.exit(),e=>{console.error(e);process.exit(1)})
