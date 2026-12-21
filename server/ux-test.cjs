const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']});
 try{
 const errors=[];
 const p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 p.setDefaultTimeout(18000);
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
 await p.goto(process.env.LIVE||pathToFileURL(path.join(__dirname,'../index.html')).href);
 await p.tap('#lessons');
 await p.locator('#estateMain .steps').nth(2).locator('button').tap();
 await p.waitForSelector('#moves .learn118');
 await p.tap('#moves .learn118');
 await p.waitForFunction(()=>profile.guideBits&4);
 await p.tap('#mini');await p.tap('#nearest117');
 await p.waitForFunction(()=>destination&&$('compass').dataset.pin==='true');
 await p.tap('#mini');await p.tap('#target117');
 await p.waitForFunction(()=>!destination&&$('compass').dataset.pin==='false');
 await p.tap('#mini');await p.tap('#guide118');
 await p.waitForSelector('#coach',{state:'hidden'});
 await p.tap('#mini');await p.tap('#guide118');await p.waitForSelector('#coach');
 await p.waitForFunction(()=>nav123?.path.length>1);
 await p.tap('#wheel122');await p.tap('#ring122 button:first-child');
 await p.waitForFunction(()=>$('ring122').hidden);
 for(const a of [0,Math.PI/2,Math.PI,3*Math.PI/2]){
 const [label,arrow]=await p.evaluate(async a=>{
 window.gps123=()=>null;yaw=a;destination={x:player.x+Math.cos(a)*640,y:player.y-Math.sin(a)*640,name:'Тест'};
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 return [$('compass').textContent,Array.from(mg.getImageData(339,182,27,20).data).some((v,i,data)=>i%4===0&&v===104&&data[i+1]===255&&data[i+2]===226)]
 },a);
 assert.ok(label.startsWith('→ Тест'),label);assert.ok(arrow,'Radar heading '+a)
 }
 await p.setViewportSize({width:844,height:390});
 await p.tap('#mini');await p.tap('#close117');
 await p.evaluate(()=>{player.jobs=1;player.score=100;finish(true,'Проверка')});
 for(const [width,height] of [[844,390],[360,740],[320,568]]){
 await p.setViewportSize({width,height});
 await p.tap('#showTable');assert.equal(await p.locator('.score120').count(),10);
 await p.tap('#showXP');
 assert.ok(await p.locator('#cover section').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Overflow '+width);
 }
 await p.tap('#again');await p.waitForFunction(()=>mode==='run');
 await p.tap('#pause');assert.ok(await p.isHidden('#stats120'));
 assert.deepEqual(errors,[]);console.log('Touch tutorial, compass, radar, tabs, replay and pause OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
