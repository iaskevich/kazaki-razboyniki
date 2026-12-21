const {chromium}=require('playwright-core'),assert=require('assert/strict');
(async()=>{const b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']});
try{const p=await b.newPage({isMobile:true,hasTouch:true,deviceScaleFactor:2,viewport:{width:844,height:390}});p.setDefaultTimeout(100000);const errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack.slice(0,280))});p.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.log(e.text().slice(-510))}});
await p.goto(process.argv[2]||require('url').pathToFileURL(require('path').join(__dirname,'../index.html')).href);await p.waitForFunction(()=>clock>.1);
await p.evaluate(()=>{profile.actor=1;setup(false,{...rules,kind:'heist',place:10,key:12347,weather:0,diff:1})});
await p.waitForFunction(()=>mode==='run'&&round.transit>1);await p.waitForFunction(()=>round.wait<=0);
const [x,y]=await p.evaluate(()=>{
 const n=[...treeExit.keys()].find(n=>district({x:X(n),y:Y(n)})===2&&[-1,1,-W,W].every(d=>walk(n+d)));
 if(!n)throw Error('No park tree');
 for(const t of treeExit.keys()){
 if([4,6,7,9].includes(district({x:X(t),y:Y(t)})))throw Error('Indoor prop');
 }
 const cx=X(n),cy=Y(n);
 for(const offset of [0,3,-3,10,-10]){
 const actor={x:cx-45,y:cy+offset,deck:0,step:0};
 for(let i=0;i<25;i++){
 move(actor,1,0,4);
 if(Math.hypot(actor.x-cx,actor.y-cy)<8.999)throw Error('Inside trunk')
 }
 if(!offset?actor.x!==cx-9:actor.x<cx+25)throw Error('Blocked '+offset)
 }
 return [cx,cy]
});
console.log('Tree',x,y);
const start=()=>p.evaluate(([x,y])=>{Object.assign(player,{x:x-40,y:y+10,interact:0,strideSpeed:0,safe:30});yaw=0},[x,y]);
const finish=()=>p.waitForFunction(x=>player.x>x+25,x,{timeout:5000});
await start();await p.keyboard.down('d');await finish();await p.keyboard.up('d');
await start();
const cdp=await p.context().newCDPSession(p);
const touch=(type,x)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y:175}]:[]});
await touch('touchStart',171);await touch('touchMove',224);await finish();await touch('touchEnd');
console.log('Keyboard, touch, centred and oblique trunk contacts OK');
assert.deepEqual(errors,[])
}finally{await b.close()}})()
