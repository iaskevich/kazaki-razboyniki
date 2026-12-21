const {DatabaseSync}=require('node:sqlite');
const {randomBytes,createHash,timingSafeEqual,scrypt}=require('node:crypto');
const derive=require('node:util').promisify(scrypt);
const random=()=>randomBytes(32).toString('hex');
const digest=s=>createHash('sha256').update(s).digest('hex');
const normalize=s=>String(s||'').trim().toLowerCase();
const day=86400000;
const career=require('../career.js'),life=require('../life.js');
function sanitize(data){
 const p=data||{},out={};
 for(const k of ['job','chapter','daily','today','streak','coins','wins','games','points','saves','caps','jobs','look','tint'])
 out[k]=Number.isSafeInteger(p[k])&&p[k]>=0&&p[k]<=1e9?p[k]:0;
 out.owned=[0,1,...[2,3].filter(n=>Array.isArray(p.owned)&&p.owned.includes(n))];
 Object.assign(out,career.stats(p),life.read(p));
 for(const r of career.rewards(out))if(r.done)out.owned.push(r.id);
 if(!out.owned.includes(out.look))out.look=0;
 out.job%=5;out.tint%=5;out.history=Array.isArray(p.history)?p.history.filter(x=>typeof x==='string').slice(0,8).map(x=>x.slice(0,85)):[];out.sound=p.sound!==false;out.boost=p.boost===true;
 out.medals=['Первая победа','Спасатель','Следопыт','Искатель','Командный игрок','Эксперт'].filter(x=>Array.isArray(p.medals)&&p.medals.includes(x));
 return JSON.stringify(out)
}
module.exports=(app,srv)=>{
 const db=new DatabaseSync(process.env.YARD_DB||require('node:path').join(__dirname,'yard.sqlite'));
 db.exec(`PRAGMA foreign_keys=ON;
 CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT UNIQUE NOT NULL,salt TEXT,pass BLOB,profile TEXT,rev INTEGER DEFAULT 0);
 CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,uid INTEGER REFERENCES users ON DELETE CASCADE,expires INTEGER);
 CREATE TABLE IF NOT EXISTS links(a INTEGER REFERENCES users ON DELETE CASCADE,b INTEGER REFERENCES users ON DELETE CASCADE,accepted INTEGER DEFAULT 0,PRIMARY KEY(a,b));
 CREATE TABLE IF NOT EXISTS squad119(owner INTEGER REFERENCES users ON DELETE CASCADE,member INTEGER REFERENCES users ON DELETE CASCADE,PRIMARY KEY(owner,member));
 CREATE INDEX IF NOT EXISTS incoming ON links(b);`);
 const get=(sql,...args)=>db.prepare(sql).get(...args),run=(sql,...args)=>db.prepare(sql).run(...args);
 const production=process.env.YARD_SECURE==='1',cookie=production?'__Host-yard':'yardLocal';
 const token=req=>digest((req.headers.cookie||'').split(/; */).find(x=>x.startsWith(cookie+'='))?.split('=')[1]||'');
 const identify=req=>get('SELECT uid FROM sessions WHERE token=? AND expires>?',token(req),Date.now())?.uid;
 const rooms=require('./rooms.cjs')(srv,identify,db);
 const limits=new Map(),seen=new Map(),invites=new Map(),presence=new Map();
 function limit(key,max){
 const n=(limits.get(key)||0)+1;limits.set(key,n);return n>max
 }
 const sweep=setInterval(()=>{
 limits.clear();run('DELETE FROM sessions WHERE expires<=?',Date.now());
 for(const [k,v] of invites)if(v.until<Date.now()||!rooms.has(v.code))invites.delete(k);
 for(const [k,v] of seen)if(v<Date.now()-60000)seen.delete(k)
 },60000);sweep.unref();
 srv.on('close',()=>{clearInterval(sweep);db.close()});
 let busy=0;
 app.set('trust proxy','loopback, linklocal, uniquelocal');
 app.use('/api',(req,res,next)=>{
 res.set('Cache-Control','no-store');
 if(req.method==='POST'&&(!req.is('application/json')||!(production?['https://kazaki-razboiniki.com']:['http://127.0.0.1:16742','http://localhost:16742']).includes(req.headers.origin)))return res.sendStatus(403);
 if(limit('ip:'+req.ip,450))return res.sendStatus(429);
 next()
 },require('express').json({limit:'6kb'}));
 app.all('/api/:action',async(req,res)=>{
 const fail=(error,status=400)=>res.status(status).json({error});
 try{
 const op=req.params.action,b=req.body||{},now=Date.now();
 if(req.method!==(op==='me'||op==='social'?'GET':'POST'))return res.sendStatus(405);
 let id=identify(req);
 const issue=uid=>{
 const value=random();
 run('INSERT INTO sessions VALUES(?,?,?)',digest(value),uid,now+30*day);
 res.cookie(cookie,value,{httpOnly:true,secure:production,sameSite:'lax',path:'/',maxAge:30*day});
 };
 const me=()=>{
 const u=get('SELECT name,profile,rev FROM users WHERE id=?',id);
 return res.json({id,name:u.name,rev:u.rev,profile:{...JSON.parse(u.profile),name:u.name}})
 };
 if(['login','register','delete'].includes(op)){
 const name=op==='delete'&&id?get('SELECT name FROM users WHERE id=?',id).name:normalize(b.name);
 if(!/^[a-zа-яё0-9_]{3,16}$/u.test(name))return fail('Логин — от 3 до 16 букв, цифр или знаков _');
 if(typeof b.password!=='string'||b.password.length<10||b.password.length>128)return fail('Пароль — от 10 до 128 символов');
 if(limit('auth:'+req.ip,18)||limit('user:'+name,10)||busy>=3)return fail('Слишком много попыток. Попробуй через минуту.',429);
 const u=get('SELECT id,salt,pass FROM users WHERE name=?',name),salt=u?.salt||random();
 let hash;busy++;
 try{hash=await derive(b.password,salt,32,{N:32768,r:8,p:3,maxmem:48*1024*1024})}finally{busy--}
 if(op==='register'){
 const row=run('INSERT OR IGNORE INTO users(name,salt,pass,profile) VALUES(?,?,?,?)',name,salt,hash,sanitize(b.profile));
 if(!row.changes)return fail('Этот логин уже занят',409);
 id=row.lastInsertRowid
 }else{
 if(!u||!timingSafeEqual(hash,u.pass)||!get('SELECT id FROM users WHERE id=?',u.id))return fail('Неверный логин или пароль',401);
 if(op==='delete'){
 if(!id||u.id!==id)return fail('Войди снова',401);
 run('DELETE FROM users WHERE id=?',id);
 res.clearCookie(cookie,{path:'/',secure:production});return res.json({})
 }
 id=u.id
 }
 run('DELETE FROM sessions WHERE token=?',token(req));issue(id);return me()
 }
 if(op==='logout'){
 run('DELETE FROM sessions WHERE token=?',token(req));res.clearCookie(cookie,{path:'/',secure:production});return res.json({})
 }
 if(!id)return op==='me'?res.json({}):fail('Войди снова',401);
 if(op==='me')return me();
 if(op==='town'){
 if(limit('town:'+id,40))return fail('Подожди минуту',429);
 const result=rooms.town.social(id,b,fail);if(!res.headersSent)return res.json(result);return
 }
 if(op==='save'){
 if(id!==b.id||!Number.isInteger(b.rev)||!b.profile)return fail('Проверь аккаунт',409);
 const row=get('SELECT profile,rev FROM users WHERE id=?',id);
 if(row.rev!==b.rev)return fail('Есть сохранение с другого устройства',409);
 const stored=JSON.parse(row.profile);
 if(!Array.isArray(b.profile.items)&&stored.items)Object.assign(b.profile,life.read(stored));
 // A tab left open before the upgrade may still submit the old profile.
 if(b.profile.week===undefined)Object.assign(b.profile,career.stats(JSON.parse(get('SELECT profile FROM users WHERE id=?',id).profile)));
 if(!life.validSave(stored,JSON.parse(sanitize(b.profile)),career))return fail('Баланс изменился. Перезагрузи игру.');
 if(!run('UPDATE users SET profile=?,rev=rev+1 WHERE id=? AND rev=?',sanitize(b.profile),id,b.rev).changes)return fail('Есть сохранение с другого устройства',409);
 return res.json({rev:b.rev+1})
 }
 const blocked=friend=>get('SELECT 1 FROM muted WHERE (src=? AND dst=?) OR (src=? AND dst=?)',id,friend,friend,id);
 if(op==='inviteSquad'){
 if(b.id!==id||rooms.get(b.code)?.owner!==id)return fail('Создай комнату для друзей');
 if(limit('squad:'+id,4))return fail('Подожди минуту перед новым приглашением',429);
 const group=db.prepare('SELECT member FROM squad119 WHERE owner=?').all(id).filter(x=>!blocked(x.member));
 for(const {member} of group)invites.set(member+'-'+id,{code:b.code,until:now+120000});
 return res.json({count:group.length})
 }
 const other=normalize(b.name);
 if(op!=='social'){
 if(b.id!==id)return fail('Обнови страницу',409);
 if(limit('social:'+id,35))return fail('Подожди минуту',429);
 const friend=get('SELECT id FROM users WHERE name=?',other)?.id;
 if(!friend||friend===id)return fail(friend?'Это твой логин':'Игрок не найден');
 const relation=get('SELECT * FROM links WHERE (a=? AND b=?) OR (a=? AND b=?)',id,friend,friend,id);
 if(op!=='remove'&&op!=='dismiss'&&blocked(friend))return fail('Игрок недоступен');
 if(op==='request'){
 if(relation)return fail('Заявка или дружба уже есть');
 if(get('SELECT count(*) AS n FROM links WHERE a=? OR b=?',id,id).n>=150)return fail('Слишком много заявок и друзей');
 run('INSERT INTO links(a,b) VALUES(?,?)',id,friend)
 }else if(op==='squad'&&relation?.accepted){
 if(b.add===true){
 if(get('SELECT count(*) AS n FROM squad119 WHERE owner=?',id).n>=9)return fail('В группе уже 9 друзей');
 run('INSERT OR IGNORE INTO squad119 VALUES(?,?)',id,friend)
 }else run('DELETE FROM squad119 WHERE owner=? AND member=?',id,friend)
 }else if(op==='accept')run('UPDATE links SET accepted=1 WHERE a=? AND b=?',friend,id);
 else if(op==='remove'){
 run('DELETE FROM squad119 WHERE (owner=? AND member=?) OR (owner=? AND member=?)',id,friend,friend,id);
 run('DELETE FROM links WHERE (a=? AND b=?) OR (a=? AND b=?)',friend,id,id,friend);
 invites.delete(id+'-'+friend);invites.delete(friend+'-'+id)
 }else if(op==='invite'&&relation?.accepted&&rooms.get(b.code)?.owner===id){
 invites.set(friend+'-'+id,{code:b.code,until:now+120000})
 }else if(op==='dismiss')invites.delete(id+'-'+friend);
 else return fail('Открой свою комнату заново')
 }
 const state=req.query.state;
 if(op==='social'&&['menu','city','run','guest','lobby','result','private'].includes(state))presence.set(id,state);
 seen.set(id,now);
 const list=db.prepare('SELECT id,name,a,accepted FROM links JOIN users ON users.id=CASE WHEN a=? THEN b ELSE a END WHERE a=? OR b=? ORDER BY name').all(id,id,id);
 const group=new Set(db.prepare('SELECT member FROM squad119 WHERE owner=?').all(id).map(x=>x.member));
 const hidden=uid=>presence.get(uid)==='private';
 const recent=(rooms.recent.get(id)||[]).filter(uid=>!hidden(uid)&&!blocked(uid)&&!list.some(x=>x.id===uid)).map(uid=>get('SELECT name FROM users WHERE id=?',uid)?.name).filter(Boolean);
 res.json({id,recent,list:list.map(x=>{
 const muted=!!blocked(x.id),invitation=muted?null:invites.get(id+'-'+x.id);
 return {name:x.name,squad:group.has(x.id),visit:!!x.accepted&&!muted&&rooms.invited(x.id,id),status:x.accepted?'friend':x.a===id?'sent':'received',muted,online:!!x.accepted&&!muted&&!hidden(x.id)&&seen.get(x.id)>now-35000,state:x.accepted&&!muted&&!hidden(x.id)?presence.get(x.id):undefined,
 code:x.accepted&&invitation?.until>now&&rooms.has(invitation.code)?invitation.code:undefined}
 })})
 }catch(e){if(!res.headersSent)fail('Сервер временно недоступен',503)}
 });
}
