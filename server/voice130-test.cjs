process.env.YARD_DB=':memory:';
const srv=process.env.LIVE?null:require('./server.cjs'),{chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
try{let errors=[];
async function open(url){const p=await b.newPage({viewport:{width:1100,height:785}});p.setDefaultTimeout(30000);
p.on('pageerror',e=>{if(!errors.length)console.error(e.stack.slice(0,500));errors.push(e.message)});
await p.goto(url);await p.waitForFunction(()=>clock>.25);return p}
const p=await open(process.env.LIVE||'http://127.0.0.1:16742/');
await p.evaluate(()=>{profile.shift=3;profile.items=['car3','paint1'];profile.car=3;profile.paint=1});await p.click('#castPicker button:nth-child(2)');await p.click('#friends');await p.waitForFunction(()=>mode==='lobby');let link=await p.inputValue('#link');
const g=await open(process.env.LIVE||'http://127.0.0.1:16742/');await g.setViewportSize({width:390,height:844});await g.evaluate(()=>profile.shift=3);await g.click('#castPicker button:nth-child(3)');await g.click('#joinButton');await g.fill('#joinLink','bad');await g.click('#joinSubmit');assert.ok(await g.textContent('#joinIssue'));await g.fill('#joinLink',link);await g.click('#joinSubmit');await g.waitForFunction(()=>mode==='lobby');await g.click('#cop');await g.waitForFunction(()=>net.id===1);
for(const a of [g,p]){
 await a.click('#roomHead .mob126');await a.click('.apps button:nth-child(4)');await a.getByText('Слушать команду',{exact:true}).click()
}
await g.evaluate(()=>{window.packets=0;const orig=audio129;window.audio129=d=>{if(d.pcm)packets++;orig(d)}});
await p.getByText('Включить микрофон',{exact:true}).click();await g.waitForFunction(()=>packets>=4&&net.latency>=0,null,{timeout:7000});
await g.getByText('Заглушить',{exact:true}).click();await g.waitForTimeout(350);let n=await g.evaluate(()=>packets);await g.waitForTimeout(600);assert.equal(n,await g.evaluate(()=>packets));console.log('voice, latency, mute OK',n);
assert.deepEqual(errors,[]);
}finally{await b.close();srv?.close()}})().then(()=>process.exit(),e=>{console.error(e);process.exit(1)})