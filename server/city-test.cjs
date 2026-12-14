process.env.YARD_DB=':memory:';
const {chromium}=require('playwright-core'),url='http://127.0.0.1:16742/',srv=require('./server.cjs'),crypto=require('crypto'),assert=require('assert');
(async()=>{
const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true,args:['--enable-unsafe-swiftshader']});
const pages=[],errors=[],pass=crypto.randomBytes(16).toString('hex');
async function make(real){
const p=await b.newPage({viewport:{width:1080,height:780}});pages.push(p);p.setDefaultTimeout(26000);
p.on('pageerror',e=>{if(!errors.length)console.log(e);errors.push(e.message)});
p.on('console',m=>{if(m.type()==='warning'&&!m.text().includes('GPU'))console.log(m.text().slice(0,130))});
if(!real)await p.route('**/world.min.js',route=>route.fulfill({contentType:'application/javascript',body:'window.makeWorld=()=>Object.assign(()=>{},{dispose(){}})'}));
await p.goto(url);await p.waitForFunction(()=>!$('account').disabled&&clock>.2);
const name='z'+crypto.randomBytes(5).toString('hex');
await p.evaluate(async({name,pass})=>{const res=await fetch('/api/register',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name,password:pass,profile:{}})});if(!res.ok)throw Error(res.status)}, {name,pass});
await p.reload();await p.waitForFunction(()=>cloud.current()&&clock>.1);
return p
}
try{
const a=await make(!process.env.FAST),g=await make(false);
const shot=async n=>{if(!process.env.FAST)await a.screenshot()};
await shot('menu');await a.click('#season');await shot('season');await a.click('#tabs button:last-child');await a.click('#panel canvas');await a.click('#panel > .chosen');await a.waitForFunction(()=>elapsed>.1);await a.click('#home');
console.log(await a.evaluate(async()=>{const x=await cloud.town({});return [x.u.points,x.days]}));
await a.click('#city');await g.click('#city');await a.waitForFunction(()=>mode==='city'&&seats.length===2);
await shot('town');await g.keyboard.press('g');await a.waitForFunction(()=>all.some(p=>p.dance));console.log('hub ok');
await a.click('#home');await g.click('#home');
if(!process.env.FAST){
{
console.log(await a.evaluate(()=>{const t=performance.now();setup(true,{size:'medium',key:57,diff:2,kind:'heist',place:10,weather:1});render(.01);return [W,floor.length,performance.now()-t]}));
await a.waitForFunction(()=>elapsed>.25);await shot('big')
}
await a.click('#home');
}
if(process.env.CITY_ONLY){console.log('verified hub');assert.equal(errors.length,0);return}
await a.click('#quick');await g.click('#quick');await a.waitForFunction(()=>mode==='guest'&&elapsed>0);
await g.waitForFunction(()=>mode==='guest'&&elapsed>0);await a.keyboard.press('v');await g.keyboard.press('v');await a.waitForFunction(()=>player.ride);console.log('match ok',await a.evaluate(()=>[rules.kind,elapsed,player.ride]));await shot('match');assert.equal(errors.length,0);
if(process.env.FULL){await a.waitForFunction(()=>mode==='result',null,{timeout:145000});console.log(await a.evaluate(async()=>(await cloud.town({})).u))}
}finally{
for(const p of pages)try{console.log('cleanup',await p.evaluate(async pass=>(await fetch('/api/delete',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:pass})})).status,pass))}catch{}
await b.close();srv?.close()}
})().then(()=>process.exit(0),e=>{console.error(e);process.exit(1)})
