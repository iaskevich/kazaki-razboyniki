const life=require('../life.js');
const engine=require('./engine.cjs');
const {randomInt}=require('node:crypto');
module.exports=function(db,srv,send){
 const one=(s,...a)=>db.prepare(s).get(...a),many=(s,...a)=>db.prepare(s).all(...a),run=(s,...a)=>db.prepare(s).run(...a);
 db.exec(`
 CREATE TABLE IF NOT EXISTS league(uid INTEGER PRIMARY KEY REFERENCES users ON DELETE CASCADE,clan TEXT DEFAULT '',points INTEGER DEFAULT 0,stars INTEGER DEFAULT 0,season INTEGER DEFAULT 0,wins INTEGER DEFAULT 0);
 CREATE TABLE IF NOT EXISTS letters(id INTEGER PRIMARY KEY,src INTEGER REFERENCES users ON DELETE CASCADE,dst INTEGER REFERENCES users ON DELETE CASCADE,body TEXT,at INTEGER);
 CREATE TABLE IF NOT EXISTS muted(src INTEGER REFERENCES users ON DELETE CASCADE,dst INTEGER REFERENCES users ON DELETE CASCADE,PRIMARY KEY(src,dst));
 CREATE TABLE IF NOT EXISTS flags(src INTEGER REFERENCES users ON DELETE CASCADE,dst INTEGER REFERENCES users ON DELETE CASCADE,body TEXT,at INTEGER);
 CREATE TABLE IF NOT EXISTS battles(uid INTEGER REFERENCES users ON DELETE CASCADE,area INTEGER,clan TEXT,points INTEGER,at INTEGER);
 CREATE TABLE IF NOT EXISTS bases(clan TEXT PRIMARY KEY,level INTEGER DEFAULT 0);
 CREATE INDEX IF NOT EXISTS recent ON battles(at);
 `);
 const now=()=>Date.now(),week=604800000,season=()=>Math.floor(now()/(week*6)),start=()=>Math.floor(now()/week)*week;
 const lobbies=[],matches=new Set(),waiting=[],live=new Map(),recent=new Map();
 const blocked=(a,b)=>a&&b&&one('SELECT 1 FROM muted WHERE (src=? AND dst=?) OR (src=? AND dst=?)',a,b,b,a);
 function info(id){
 run('INSERT OR IGNORE INTO league(uid,season) VALUES(?,?)',id,season());
 run('UPDATE league SET points=0,wins=0,season=? WHERE uid=? AND season<>?',season(),id,season());
 return one('SELECT league.*,name FROM league JOIN users ON users.id=uid WHERE uid=?',id)
 }
 function social(id,b,fail){
 const u=info(id),friend=one('SELECT id FROM users WHERE name=?',String(b.who||'').toLowerCase())?.id;
 const body=String(b.body||'').replace(/[<>\x00-\x1f]/g,'').trim().slice(0,140);
 if(b.cmd==='clan'){
 const name=body.toLowerCase();
 if(name&&!/^[a-zа-яё0-9_]{3,16}$/u.test(name))return fail('Название от 3 до 16 букв или цифр без пробелов');
 run('UPDATE league SET clan=? WHERE uid=?',name,id);if(name)run('INSERT OR IGNORE INTO bases(clan) VALUES(?)',name);u.clan=name
 }
 if(b.cmd==='build'&&u.clan){
 if(u.stars<2)return fail('Нужно две звезды за открытые матчи');
 run('UPDATE league SET stars=stars-2 WHERE uid=?',id);run('UPDATE bases SET level=level+1 WHERE clan=?',u.clan);u.stars-=2
 }
 if(['block','allow','report','msg','gift'].includes(b.cmd)){
 if(!friend||friend===id)return fail('Проверь логин игрока');
 if(b.cmd==='block')run('INSERT OR IGNORE INTO muted VALUES(?,?)',id,friend);
 else if(b.cmd==='allow')run('DELETE FROM muted WHERE src=? AND dst=?',id,friend);
 else if(b.cmd==='report')run('INSERT INTO flags VALUES(?,?,?,?)',id,friend,body,now());
 else{
 if(blocked(id,friend)||!one('SELECT 1 FROM links WHERE accepted=1 AND ((a=? AND b=?) OR (a=? AND b=?))',id,friend,friend,id))return fail('Нужна взаимная дружба');
 if(b.cmd==='gift'){
 if(!u.stars)return fail('Нет звёзд для подарка');
 info(friend);run('UPDATE league SET stars=stars-1 WHERE uid=?',id);run('UPDATE league SET stars=stars+1 WHERE uid=?',friend);u.stars--
 }
 if(body||b.cmd==='gift')run('INSERT INTO letters(src,dst,body,at) VALUES(?,?,?,?)',id,friend,b.cmd==='gift'?'Подарок · ★':body,now())
 }
 }
 const mail=many('SELECT a.name AS sender,b.name AS recipient,body FROM letters JOIN users a ON a.id=src JOIN users b ON b.id=dst WHERE (src=? OR dst=?) AND NOT EXISTS(SELECT 1 FROM muted WHERE muted.src=? AND muted.dst=letters.src) ORDER BY letters.id DESC LIMIT 12',id,id,id);
 const leaders=many('SELECT name,points,wins FROM league JOIN users ON users.id=uid WHERE season=? AND points>0 ORDER BY points DESC LIMIT 10',season());
 const districts=many("SELECT area,clan,sum(points) AS total FROM battles WHERE at>=? AND clan<>'' GROUP BY area,clan ORDER BY total DESC",start());
 const team=u.clan?many('SELECT name,points FROM league JOIN users ON users.id=uid WHERE clan=? ORDER BY points DESC LIMIT 30',u.clan):[];
 const base=one('SELECT level FROM bases WHERE clan=?',u.clan)?.level||0;
 const records=many('SELECT name,points FROM league JOIN users ON users.id=uid JOIN links ON (a=? AND b=uid OR b=? AND a=uid) WHERE accepted=1 AND season=? ORDER BY points DESC',id,id,season());
 const sat=Math.floor((now()-2*86400000)/week)*week+2*86400000;
 const cup=many('SELECT name,sum(score) AS total FROM (SELECT uid,points AS score,row_number() OVER(PARTITION BY uid ORDER BY points DESC,at) AS rank FROM battles WHERE at>=? AND at<?) JOIN users ON users.id=uid WHERE rank<=3 GROUP BY uid ORDER BY total DESC,name LIMIT 10',sat,sat+172800000);
 return {cup,u,team,mail,base,records,leaders,districts,goal:one('SELECT count(*) AS n FROM battles WHERE at>=?',start()).n,days:Math.ceil(((season()+1)*week*6-now())/86400000),blocked:many('SELECT name FROM muted JOIN users ON users.id=dst WHERE src=?',id).map(x=>x.name)}
 }
 function finish(game,d){
 matches.delete(game);
 const ranked=[...game.members.keys()].some(i=>[0,1,5,6,7].includes(i))&&[...game.members.keys()].some(i=>[2,3,4,8,9].includes(i))&&game.ticks>=160;
 for(const [id,m] of game.members){
 const a=d.table.find(t=>t.id===id),won=d.win===a.r,n=ranked&&(a.activeSeconds>=Math.min(18,game.ticks*.0075)||a.jobs||a.caps||a.saves)?Math.min(120,10+Math.floor(a.score/8)+(won?30:0)):0;
 if(n&&one('SELECT id FROM users WHERE id=?',m.uid)){
 const u=info(m.uid);
 run('UPDATE league SET points=points+?,wins=wins+?,stars=stars+1 WHERE uid=?',n,+won,m.uid);
 run('INSERT INTO battles VALUES(?,?,?,?,?)',m.uid,game.plan.area,u.clan,n,now())
 }
 send(m.conn,{...d,why:d.why+(n?' +'+n+' в рейтинг · +1 ★':' Тренировка без рейтинга.')});
 }
 for(const w of game.watch)send(w,{type:'done'})
 }
 function startGame(){
 const party=[],members=new Map(),teams=[[0,1,5,6,7],[2,3,4,8,9]],choices=[];
 for(const p of [...waiting]){
 if(!waiting.includes(p))continue;
 const group=p.party?waiting.filter(a=>a.party===p.party).slice(0,5):[p];
 const team=teams[0].length>=teams[1].length?teams[0]:teams[1];
 if(team.length<group.length)continue;
 for(const a of group){waiting.splice(waiting.indexOf(a),1);party.push(a);choices.push(team.shift())}
 }

 const plan={size:'medium',kind:['heist','escape','night','classic'][randomInt(4)],diff:1,place:10,weather:randomInt(4),key:randomInt(2147483647),area:randomInt(9),public:true};
 const game={members,plan,ticks:0,watch:new Set()};matches.add(game);
 party.forEach((p,i)=>{p.id=choices[i];p.game=game;members.set(p.id,p);send(p.conn,{type:'start',id:p.id,plan})});
 game.sim=engine(plan,members,(ws,d)=>{send(ws,d);for(const w of game.watch)if(w.target===ws)send(w,d)},d=>finish(game,d))
 }
 function join(ws,id,d){
 const u=id&&info(id);
 if(!u){send(ws,{type:'problem',msg:'Войди в аккаунт на основном сайте'});return}
 if(live.has(id)){send(ws,{type:'problem',msg:'Уже играешь в другой вкладке'});return}
 const p={party:typeof d.party==='string'&&/^[a-f0-9]{24}$/.test(d.party)?d.party:null,conn:ws,uid:id,profile:{name:u.name,job:[0,1,2,3,4].includes(d.job)?d.job:0},at:now()};
 const skin=JSON.parse(one('SELECT profile FROM users WHERE id=?',id).profile);Object.assign(p.profile,{gear:life.loadout(life.read(skin)),tint:skin.tint,look:skin.look,badge:u.points>=100});
 if(d.channel==='city'){
 let room=lobbies.find(r=>r.size<10);if(!room){room=new Map();lobbies.push(room)}
 p.id=Array.from({length:10},(_,i)=>i).find(i=>!room.has(i));p.room=room;room.set(p.id,p);p.x=456+48*(p.id%5-2);p.y=264+48*Math.floor(p.id/5);
 send(ws,{type:'town',id:p.id,base:(one('SELECT level FROM bases WHERE clan=?',u.clan)?.level||0)+(one('SELECT count(*) AS n FROM battles WHERE at>=?',start()).n>=100?8:0)})
 }else if(d.channel==='watch'){
 const target=[...live.values()].find(m=>m.profile.name===d.name&&matches.has(m.game));
 if(!target||blocked(id,target.uid)||!one('SELECT 1 FROM links WHERE accepted=1 AND ((a=? AND b=?) OR (a=? AND b=?))',id,target.uid,target.uid,id)){send(ws,{type:'problem',msg:'Друг сейчас не в открытом матче'});return}
 p.watch=target.game;p.watch.watch.add(ws);ws.target=target.conn;send(ws,{type:'start',plan:p.watch.plan,id:target.id})
 }else waiting.push(p);
 live.set(id,p);ws.on('close',()=>{
 live.delete(id);if(waiting.includes(p))waiting.splice(waiting.indexOf(p),1);
 p.room?.delete(p.id);p.watch?.watch.delete(ws);
 if(p.game){p.game.sim.drop(p.id);for(const w of p.game.watch)if(w.target===ws)send(w,{type:'done'});if(!p.game.members.size)matches.delete(p.game)}
 });
 return m=>{

 if(p.room&&m.type==='walk'&&Number.isFinite(m.x)&&Number.isFinite(m.y)){p.x=Math.max(12,Math.min(900,m.x));p.y=Math.max(14,Math.min(515,m.y));p.dance=+!!m.dance;p.ride=[1,2,3,4].includes(m.ride)?m.ride:0;p.jump=m.jump>0?.3:0}
 if((m.type==='chat'||m.type==='radio')&&now()-(p.lastChat||0)>900){
 p.lastChat=now();const line=u.name+' · '+String(m.msg||'').replace(/[<>\x00-\x1f]/g,'').slice(0,90);
 for(const a of (p.room||p.game?.members||[]).values())if((p.room||p.game.sim.all[p.id].r===p.game.sim.all[a.id].r)&&!blocked(a.uid,id))send(a.conn,{type:'radio',line})
 }
 if(p.game&&matches.has(p.game)&&p.game.sim)p.game.sim.act(p.id,m)
 }
 }
 let ticks=0;
 const timer=setInterval(()=>{
 ticks++;
 if(waiting.length&&(waiting.length>=10||now()-waiting[0].at>=15000)&&matches.size<12){
 try{startGame()}catch(err){console.error('Ошибка старта',err.message);for(const p of live.values())if(p.game&&!p.game.sim){matches.delete(p.game);send(p.conn,{type:'problem',msg:'Не удалось начать матч'});p.game=null}}
 }
 if(ticks%10===0)for(const p of waiting)send(p.conn,{type:'queue',count:waiting.length,wait:Math.max(0,15-Math.floor((now()-waiting[0].at)/1000))});
 if(ticks%2===0)for(const r of lobbies)if(r.size){
 const actors=Array.from(r.values(),p=>({id:p.id,...p.profile,x:p.x,y:p.y,dance:p.dance,ride:p.ride,jump:p.jump}));
 for(const p of r.values())send(p.conn,{type:'crowd',actors})
 }
 for(const game of matches)try{game.ticks++;game.sim.step(.05)}catch(e){matches.delete(game);for(const m of game.members.values())send(m.conn,{type:'problem',msg:'Матч прерван'})}
 },50);timer.unref();srv.on('close',()=>clearInterval(timer));
 return {join,social}
}
