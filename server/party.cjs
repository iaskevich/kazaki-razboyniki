// Server-owned private matches. Players keep their seat during a short disconnect.
const {randomBytes,randomInt}=require('node:crypto'),engine=require('./engine.cjs');
const blue=[0,1,5,6,7],red=[2,3,4,8,9],slots=[0,2,3,1,4,5,8,6,9,7];
const kinds='heist night escape virus hide classic prop solo9 mole vault'.split(' ');
const token=()=>randomBytes(24).toString('hex'),clean=(s,n)=>String(s||'').replace(/[\x00-\x1f]/g,' ').trim().slice(0,n);
function identity(p={}){
 p=p||{};const gear={},g=p.gear||{};
 for(const [key,max] of Object.entries({actor:2,model:6,kit:2,style:5,hair:3,face:3,shoes:3,dance:2}))
 gear[key]=Number.isInteger(g[key])&&g[key]>=0&&g[key]<=max?g[key]:key==='model'?-1:0;
 gear.paint=/^#[a-f0-9]{6}$/i.test(g.paint)?g.paint:'';
 const number=(k,n)=>Number.isInteger(p[k])&&p[k]>=0&&p[k]<=n?p[k]:0;
 return {title:number('title',4),name:clean(p.name,16)||'Гость',gear,look:number('look',7),tint:number('tint',4),job:number('job',4),boost:!!p.boost}
}
module.exports=function(srv,rooms,send,blocked,recent){
 const sessions=new Map(),games=new Set();
 const limit=4;
 const out=(p,d)=>{if(p.ws.readyState===1)send(p.ws,d);else if(['begin','end','lobby','owner'].includes(d.type)){if(p.q.length>=8)p.q.shift();p.q.push(d)}};
 const each=(r,d)=>{for(const p of r.people.values())out(p,d)};
 function lobby(r,reset=false){
  r.phase='lobby';
  const list=[...r.people.values()].map(p=>{
   if(reset)p.ready=false;
   return {id:p.id,title:p.profile.title,name:p.profile.name,gear:p.profile.gear,ready:p.ready,leader:p===r.leader,host:p===r.creator,wins:p.wins,offline:p.ws.readyState!==1}
  });
  for(const p of r.people.values())out(p,{type:'lobby',code:r.code,id:p.id,list,settings:r.settings})
 }
 function votes(r){each(r,{type:'rematches',yes:[...r.people.values()].filter(p=>p.vote&&p!==r.creator).length,total:r.people.size-1})}
 function detach(p){
  if(!sessions.delete(p.token))return;
  const r=p.room;
  clearTimeout(p.timer);
  if(r.sim)r.sim.drop(p.id);
  r.people.delete(p.id);
  if(!r.people.size){games.delete(r);rooms.delete(r.code);return}
  const first=r.people.values().next().value;
  if(r.leader===p)r.leader=first;
  if(r.creator===p){r.creator=r.leader;r.owner=r.creator.uid}
  if(r.phase==='lobby')lobby(r);
  else{
   for(const other of r.people.values())out(other,{type:'owner',host:r.creator===other,leader:r.leader===other});
   if(r.phase==='result')votes(r)
  }
 }
 function end(r,d){
  games.delete(r);r.phase='result';r.sim=null;
  for(const p of r.people.values()){
   p.vote=false;
   if(d.table.some(a=>a.id===p.id&&a.r===d.win&&!(r.plan.kind==='virus'&&a.start&&!a.r)))p.wins++;
   out(p,d)
  }
  votes(r)
 }
 function start(r,p){
  if(p!==r.leader||r.people.size<2||[...r.people.values()].some(v=>v.ws.readyState!==1))return out(p,{type:'notice',text:'Подожди подключения друзей'});
  if(games.size>=limit)return out(p,{type:'notice',text:'Все арены заняты. Попробуй через минуту.'});
  const s=r.settings;
  if(s.kind==='solo9'&&blue.filter(i=>r.people.has(i)).length!==1)return;
  const plan=r.plan={kind:s.kind,weather:+s.weather,diff:+s.diff,key:randomInt(2147483647),place:10,size:'medium',private129:true};
  const members=new Map();
  for(const v of r.people.values())members.set(v.id,{id:v.id,conn:v,profile:v.profile});
  try{r.sim=engine(plan,members,out,d=>end(r,d))}
  catch(err){console.error('party start',err.message);return out(p,{type:'notice',text:'Не удалось создать раунд'})}
  games.add(r);r.phase='run';
  for(const v of r.people.values())if(v.uid){
   const ids=[...r.people.values()].map(x=>x.uid).filter(x=>x&&x!==v.uid);
   recent.set(v.uid,[...new Set([...ids,...recent.get(v.uid)||[]])].slice(0,10))
  }
  each(r,{type:'begin',plan})
 }
 const timer=setInterval(()=>{
  for(const r of games)try{r.sim.step(.05)}catch(err){
   games.delete(r);r.sim=null;console.error('party tick',err.message);lobby(r,true);each(r,{type:'notice',text:'Матч прерван. Можно начать снова.'})
  }
 },50);timer.unref();srv.on('close',()=>clearInterval(timer));
 function options(r,d){
  if(!d)return;
  if(kinds.includes(d.kind))r.settings.kind=d.kind;
  if(['0','1','2'].includes(d.diff))r.settings.diff=d.diff;
  if(['0','1','2','3'].includes(d.weather))r.settings.weather=d.weather
 }
 function handle(p,d){
  if(!d||typeof d.type!=='string')return;
  const r=p.room,now=Date.now(),t=d.type;
  if(t==='leave'){detach(p);return p.ws.close()}
  if(t==='latency'&&Number.isFinite(d.at))return out(p,{type:t,at:d.at});
  if(t==='listen'){p.listen=d.on===true;p.near=d.near===true;return}
  if(t==='mute'){const target=r.people.get(d.id);if(target)d.on?p.muted.add(target.token):p.muted.delete(target.token);return}
  if(t==='voice'){
   if(p.near&&r.sim&&!d.pcm)return;
   if(!p.listen||typeof d.audio!=='string'||d.audio.length>22000||now-(p.lastVoice||0)<(d.pcm?54:390))return;
   if(d.pcm?!/^[a-z0-9+/=]{128,4096}$/i.test(d.audio):!/^data:audio\/(webm|mp4|ogg)(;codecs=[a-z0-9.,-]+)?;base64,[a-z0-9+/=]+$/i.test(d.audio))return;
   p.lastVoice=now;
   for(const q of r.people.values())if(q!==p&&q.listen&&!q.muted.has(p.token)&&!blocked(p.uid,q.uid)){
    let gain=1;
    if(r.sim&&(q.near||p.near)){
     if(!d.pcm)continue;
     const a=r.sim.all[p.id],b=r.sim.all[q.id];
     gain=1-Math.hypot(a.x-b.x,a.y-b.y)/400;
     if(gain<=0||a.deck!==b.deck||a.inside!==b.inside)continue
    }
    out(q,{type:'audio',id:p.id,name:p.profile.name,audio:d.audio,pcm:!!d.pcm,gain})
   }
   return
  }
  if(t==='chat'&&now-(p.chatAt||0)>600){
   p.chatAt=now;
   for(const q of r.people.values())if(!blocked(p.uid,q.uid))out(q,{type:'chat',line:p.profile.name+' · '+clean(d.msg,100)});
   return
  }
  if(r.phase==='result'){
   if(t==='rematch'){p.vote=!!d.vote;votes(r)}
   if(t==='again'&&r.creator===p){
    if(d.swap){const next=new Map();for(const q of r.people.values()){
     q.id=red.includes(q.id)?blue[red.indexOf(q.id)]:red[blue.indexOf(q.id)];next.set(q.id,q)
    }r.people=next}
    lobby(r,true)
   }
   return
  }
  if(r.phase==='run'){
   if(t==='ping123'||t==='radio'){
    if(now-(p.msgAt||0)<650)return;p.msgAt=now;
    const a=r.sim.all[p.id];
    if(t==='ping123'&&(!Number.isFinite(d.x)||!Number.isFinite(d.y)||d.x<0||d.y<0||d.x>6192||d.y>4464))return;
    for(const q of r.people.values())if(r.sim.all[q.id].r===a.r&&!blocked(p.uid,q.uid)){
     if(t==='radio')out(q,{type:t,line:p.profile.name+' · '+clean(d.msg,80)});
     else if(q!==p)out(q,{type:t,x:d.x,y:d.y,deck:d.deck===1?1:0,title:'Метка · '+p.profile.name})
    }
   }else r.sim.act(p.id,d);
   return
  }
  if(t==='start124')return start(r,p);
  if(t==='ready')p.ready=d.value===true;
  else if(t==='side'){
   const team=d.r?red:blue,id=team.find(i=>!r.people.has(i));
   if(id==null||team.includes(p.id))return;
   r.people.delete(p.id);p.id=id;p.ready=false;r.people.set(id,p)
  }else if(t==='option124'&&p===r.leader){options(r,{[d.key]:d.value});return lobby(r,true)}
  else if(t==='lead124'&&(p===r.leader||p===r.creator)&&r.people.has(d.id)){r.leader=r.people.get(d.id);return lobby(r,true)}
  else if(t==='party'&&p===r.creator&&/^[a-f0-9]{24}$/.test(d.key)){for(const q of r.people.values())if(q!==p)out(q,{type:'party',key:d.key});return}
  else return;
  lobby(r)
 }
 return function attach(ws,uid,m){
  let p;
  const fail=type=>{send(ws,{type});ws.close(4003);return ()=>{}};
  if(m.type==='resume'){
   p=sessions.get(m.token);
   if(!p||uid!==p.uid)return fail('expired');
   clearTimeout(p.timer);const old=p.ws;p.ws=ws;old.terminate();
   out(p,{type:'resumed'});for(const d of p.q)out(p,d);p.q=[];
   if(p.room.phase==='lobby')lobby(p.room)
  }else{
   let r;
   if(m.code){
    r=rooms.get(m.code);
    if(!r?.people||r.phase!=='lobby'||r.people.size>=10||blocked(r.owner,uid))return fail('busy')
   }else{
    if(rooms.size>=40)return fail('busy');
    const code='kr8-'+randomBytes(12).toString('hex');
    r={code,owner:uid,people:new Map(),settings:{kind:'heist',diff:'1',weather:'0'}};
    options(r,m.settings);rooms.set(code,r)
   }
   p={room:r,ws,uid,id:slots.find(i=>!r.people.has(i)),token:token(),wins:0,profile:identity(m.profile),q:[],muted:new Set()};
   if(!r.creator)r.creator=r.leader=p;
   r.people.set(p.id,p);sessions.set(p.token,p);out(p,{type:'session',token:p.token});lobby(r)
  }
  ws.on('close',()=>{
   if(p.ws!==ws||!sessions.has(p.token))return;
   if(p.room.phase==='lobby')lobby(p.room);
   p.timer=setTimeout(()=>detach(p),20000).unref()
  });
  return d=>{if(p.ws===ws&&sessions.has(p.token))handle(p,d.type==='data'?d.body:d)}
 }
}
