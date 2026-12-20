const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const site=process.argv[2]||require('url').pathToFileURL(require('path').join(__dirname,'../index.html')).href;
(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']});
 try{
 const page=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(-400))});
 await page.goto(site);await page.waitForFunction(()=>clock>.2);
 await page.tap('#advanced');await page.selectOption('#haptic65','on');await page.tap('#applyVisual');
 await page.evaluate(()=>setup(false,{...rules,place:10,key:12347,kind:'heist',weather:0,diff:1}));
 await page.waitForFunction(()=>mode==='run'&&round.transit>1);
 await page.evaluate(()=>{
 const s=atlas.shelters[1];round.transit=13.52;
 Object.assign(player,{x:s.x*16,y:(s.z-1)*16,inside:-1,interact:0,deck:0});
 });
 await page.waitForFunction(()=>document.querySelector('#actuse').textContent.includes('автобус'));
 await page.tap('#actuse');await page.waitForFunction(()=>player.commute?.to===2);
 assert.ok(await page.evaluate(()=>visuals.haptic65==='on'&&!!mix65&&audio.state==='running'));
 await page.evaluate(()=>round.transit=player.commute.end-.1);
 await page.waitForFunction(()=>!player.commute);
 assert.ok(await page.evaluate(()=>Math.abs(player.x/16-atlas.shelters[2].x)<.2));
 await page.tap('#actd');await page.waitForFunction(()=>round.cabs.length===1);
 await page.evaluate(()=>round.transit=round.cabs[0].time+3.1);
 await page.waitForFunction(()=>!!player.commute?.call);
 await page.evaluate(()=>round.transit=player.commute.end);
 await page.waitForFunction(()=>!player.commute);
 await page.evaluate(()=>{const obj=objects.find(o=>o.type==='roof'&&!o.deck);player.interact=0;use(player,obj)});
 await page.waitForFunction(()=>player.climbing);
 await page.waitForFunction(()=>!player.climbing&&player.interact<=0);
 await page.tap('#actuse');await page.waitForFunction(()=>player.drop65);
 await page.waitForFunction(()=>!player.drop65);
 await page.tap('#pause');await page.waitForFunction(()=>mix65.on===false);
 assert.deepEqual(errors,[]);
 console.log('Touch boarding, taxi, Web Audio running and pause, ladder and landing OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
