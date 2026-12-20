process.env.YARD_DB=':memory:';
const live=false,site=live||'http://127.0.0.1:16742/',srv=live?null:require('./server.cjs');
const {chromium}=require('playwright-core'),assert=require('node:assert'),crypto=require('node:crypto');
const token=()=>crypto.randomBytes(6).toString('hex'),names=['a'+token(),'b'+token()],pass=token()+token();
(async()=>{
const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true,args:['--enable-unsafe-swiftshader']});
let errors=[],pages=[];
async function open(){
const p=await b.newPage({viewport:{width:1050,height:780}});pages.push(p);
p.setDefaultTimeout(12000);p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
await p.route('**/world.min.js',route=>route.fulfill({contentType:'application/javascript',body:'window.makeWorld=()=>Object.assign(()=>{},{dispose(){}})'}));
await p.goto(site);await p.waitForFunction(()=>!$('account').disabled);return p
}
async function auth(p,i,register){
await p.click('#account');if(register)await p.click('#toggleUser');
await p.fill('#username',names[i]);await p.fill('#password',pass);await p.click('#submitUser');
await p.waitForFunction(name=>$('handle').textContent==='@'+name,names[i]);
await p.waitForFunction(()=>$('clubStatus').textContent.length>0)
}
const close=p=>p.click('.closeClub');
try{
const a=await open(),g=await open();await a.evaluate(()=>{profile.coins=57;profile.points=490;save()});
await auth(a,0,true);await auth(g,1,true);
await close(a);await a.evaluate(()=>{setup(false);finish(false,'ok');$('xpReport').querySelector('button').click()});await a.waitForFunction(()=>$('savedState').textContent.startsWith('Сохранено'));
const coins=await a.evaluate(()=>profile.coins);
const third=await open();await auth(third,0,false);assert(coins>57);assert.equal(await third.evaluate(()=>profile.coins),coins);
assert.deepEqual(await third.evaluate(()=>[profile.look,profile.rounds,career.progress(profile).xp]),[4,1,715]);
console.log('cross device ok');
await third.fill('#friendName',names[1]);await third.click('#addFriend button');await third.waitForSelector('.contact');
await close(g);await g.click('#account');await g.click('text=Принять');await g.waitForSelector('text=Убрать');await close(g);
const town=(page,body)=>page.evaluate(body=>cloud.town(body),body);
const guild=await town(third,{cmd:'clan',body:'testclub'});
assert.equal(guild.u.clan,'testclub');
assert.equal((await town(g,{cmd:'clan',body:'testclub'})).team.length,2);
await town(g,{cmd:'msg',who:names[0],body:'Привет'});
assert.equal((await town(third,{})).mail[0].body,'Привет');
assert.equal((await town(third,{cmd:'block',who:names[1]})).mail.length,0);
await town(third,{cmd:'allow',who:names[1]});
console.log('clan, mail, block ok');
await close(third);await third.click('#friends');await third.click('#inviteFriends');await third.click('#contacts button:has-text("Позвать")');await third.waitForFunction(()=>$('clubStatus').textContent.includes('2 минуты'));await close(third);
await g.click('#account');await g.click('#contacts button:has-text("Играть")');await g.waitForFunction(()=>mode==='lobby'&&seats.length===2);
console.log('friends, invitations ok');
await g.click('#leave');await third.click('#leave');await third.click('#account');third.on('dialog',d=>d.accept());await third.click('text=Убрать');await third.waitForFunction(()=>!document.querySelector('.contact'));
await third.click('#logout');await third.waitForFunction(()=>!$('account').disabled&&$('account').textContent==='Войти');assert.notEqual(await third.evaluate(()=>profile.name),names[0]);
assert.equal(errors.length,0);console.log('logout ok')
}finally{
for(const p of pages)try{const status=await p.evaluate(async({pass,names})=>{let u=await (await fetch('/api/me')).json();if(names.includes(u.name))return (await fetch('/api/delete',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:pass})})).status},{pass,names});if(status)console.log('cleanup',status)}catch{}
await b.close();srv?.close()}
})().then(()=>process.exit(0),e=>{console.error(e);process.exit(1)})
