// node server/graphics-test.cjs [https://example.org/]
// Uses the real WebGL bundle. No server or persistent account needed.
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const site=process.argv[2]||pathToFileURL(path.join(__dirname,'../index.html')).href;
(async()=>{
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',args:['--enable-unsafe-swiftshader']});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 page.setDefaultTimeout(20000);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-350))});
 await page.goto(site);
 await page.waitForFunction(()=>clock>.1);
 await page.tap('#advanced');
 await page.selectOption('#quality','eco');
 await page.selectOption('#blurView','off');
 await page.selectOption('#weather','1');
 await page.selectOption('#seasonView','1');
 await page.tap('#applyVisual');
 await page.tap('#blue');
 await page.waitForFunction(()=>mode==='run'&&round.transit>.4);
 assert.equal(await page.evaluate(()=>rules.weather),1);
 assert.equal(await page.evaluate(()=>visuals.blurView),'off');
 assert.ok(await page.evaluate(()=>view.width*view.height<=430000));
 await page.setViewportSize({width:844,height:390});
 await page.tap('#zoom');await page.tap('#zoom');
 await page.waitForFunction(()=>visuals.lens==='2');
 await page.keyboard.press('f');
 await page.waitForFunction(()=>!!player.auto);
 await page.waitForTimeout(1350);
 await page.tap('#pause');await page.tap('#photoMode');
 const t=await page.evaluate(()=>round.transit);
 const download=page.waitForEvent('download');
 await page.tap('#snap');
 const image=await download;
 assert.match(image.suggestedFilename(),/\.png$/);
 const bytes=await require('node:fs/promises').readFile(await image.path());
 assert.equal(bytes.toString('ascii',1,4),'PNG');
 assert.ok(bytes.length>9000);
 assert.equal(await page.evaluate(()=>round.transit),t);
 await page.tap('#exitLens');await page.tap('#again');await page.tap('#home');
 await page.tap('#advanced');await page.selectOption('#quality','high');await page.selectOption('#weather','3');
 await page.selectOption('#lens','0');await page.tap('#applyVisual');await page.tap('#red');
 await page.waitForFunction(()=>mode==='run'&&round.transit>.6);
 assert.deepEqual(errors,[]);
 console.log('WebGL, touch, rain, cockpit, photo and snow OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
