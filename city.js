// Город, сезон и открытые матчи
(()=>{
const atlas=$('atlas'),panel=$('panel'),tabs=['Задания','Классы','История','Клан','Почта','Рейтинг','Редактор'];
const zones=['Двор','Деревня','Парк','Мегаполис','Школа','Аттракционы','Завод','Торговый центр','Лагерь','Метро','Весь город'];
const story=[
 ['Потерянная связка','Школьный сторож спрятал ключи. Успей открыть ворота до звонка.','escape',4,true],
 ['Подмена','На ярмарке ожили ящики. Найди всех, пока не погасли огни.','prop',5,false],
 ['Ночная смена','У склада погас свет. Уведи друзей от погони до рассвета.','night',6,true],
 ['Три сейфа','Номера сейфов меняются. Следуй за стрелкой и отнеси добычу в тайник.','vault',7,true],
 ['Свой среди чужих','Лагерь выдаёт чьи-то следы. Вычисли предателя и продержись до конца.','mole',8,true],
 ['Последний поезд','Девять беглецов у станции. Ты единственный ловец.','solo9',9,false]
];
const descriptions=['Длинный поиск следов / бесшумный бег','Рывок / двойной прыжок и запас сил','Поиск вдаль / маскировка ящиком','Ускорение группы / бегущая копия','Проверка укрытий / спасение на расстоянии'];
let cityMusic=0,cityIndex=0,tab=0,version=0,route=null,channel=null,cityLast=0,routeStep=0,focusPoint=null,highlight=[],replay=null,recordAt=0,balloted=false,jobBar='',cached=null;
const today=()=>Math.floor(Date.now()/86400000);
const text=(tag,t,el=panel)=>{const x=document.createElement(tag);x.textContent=t;el.append(x);return x};
const btn=(t,fn,el=panel,sel=false)=>{const b=text('button',t,el);b.type='button';b.onclick=fn;if(sel)b.className='chosen';return b};
const field=(placeholder,max=16)=>{const x=text('input','');x.placeholder=placeholder;x.maxLength=max;return x};
const tip=t=>$('feedback').textContent=t;
function login(){
 if(cloud.current())return true;
 atlas.close();cloud.open();return false
}
function play(plan,r){
 atlas.close();if(net||mode==='city')leave();setup(r,plan);balloted=false
}
function page(i){
 tab=i;const key=++version;tip('');panel.replaceChildren();$('tabs').replaceChildren();
 tabs.forEach((t,j)=>btn(t,()=>page(j),$('tabs'),i===j));
 $('atlasTitle').textContent=['Лето во дворе','Выбери пару','Шесть глав','Штаб района','Сообщения','Лига дворов','Мой район'][i];
 if(!atlas.open)atlas.showModal();atlas.scrollTop=0;
 if(i===0){
 const level=Math.min(100,1+Math.floor(profile.points/600)),rank=['Новичок','Дворовый','Хитрец','Следопыт','Мастер побега','Гроза района','Легенда двора','Король города'][[5,10,20,35,50,75,99,100].findIndex(v=>v>=level)];
 text('h3',rank+' · Уровень '+level+' / 100');let bar=text('progress','');bar.max=600;bar.value=level===100?600:profile.points%600;
 const n=profile.today===today()?profile.daily||0:0;
 text('p','Сегодня · '+n+' из 3　/　Сыграй матч, победи и набери 200 очков за раунд. За каждое новое задание +30 монет.');
 text('h3','Испытание дня · '+zones[today()%10]);text('p','Одинаковая карта для всех на сутки. Доставь три кристалла на сложности «Эксперт».');
 btn('Играть сегодня',()=>play({size:'large',kind:'heist',key:today(),daily:true,place:today()%10,diff:2,weather:today()%4},true),panel,true);
 btn('Город',()=>openArena('city'));btn('Открытый матч',()=>openArena('quick'));
 text('h3','Последние игры');for(const row of profile.history||[])text('p',row);
 if(!profile.history?.length)text('p','Здесь появятся результаты твоих матчей.');
 }else if(i===1){
 text('p','В каждой паре слева — казак, справа — разбойник. Нажми R во время погони. Смена роли сохранит выбранную пару.');
 descriptions.forEach((d,j)=>{btn(jobNames[0][j]+' / '+jobNames[1][j],()=>{profile.job=j;save();page(1)},panel,(profile.job||0)===j);text('p',d)});
 text('p','Пробел — прыжок, X — подкат, V — транспорт, G — танец. На крыше прыгай к ближайшей лестнице. Удерживай C, чтобы пригнуться.');
 }else if(i===2){
 story.forEach(([name,desc,kind,place,r],j)=>{
 text('h3',(j+1)+' · '+name+'　'+zones[place]);text('p',desc);
 const b=btn(j<(profile.chapter||0)?'Пройти снова':'Начать',()=>play({size:'small',kind,place,key:78+j,diff:Math.floor(j/2),chapter:j,weather:j%4},r),panel,j===(profile.chapter||0));b.disabled=j>(profile.chapter||0)
 })
 }else if(i===6)editor();
 else if(!cloud.current()){text('p','Для этого раздела нужен аккаунт.');btn('Войти',login)}
 else refresh({},key)
}
async function refresh(cmd={},k=version){
 try{
 const data=await cloud.town(cmd);if(k!==version)return;
 cached=data;const {u,team,mail,base,records,leaders,districts,goal,days,blocked}=data;
 panel.replaceChildren();tip(cmd.cmd?'Готово':'');
 if(tab===3){
 text('h3',(u.clan?'⚑ '+u.clan:'Без клана')+' · '+u.stars+' ★');
 text('p','Кланы открытые. Введи название для создания или вступления. В открытом матче с соперником получишь звезду и очки для своего района.');
 const x=field('Название клана');btn('Создать или вступить',()=>{if(x.value.trim())refresh({cmd:'clan',body:x.value})});
 if(u.clan){
 btn('Покинуть',()=>refresh({cmd:'clan',body:''}));text('h3','Штаб · уровень '+base);
 text('p','За каждые две звезды можно установить новый светильник в городе. Видно до восьми светильников.');
 btn('Улучшить за 2 ★',()=>refresh({cmd:'build'}));text('p',team.map(m=>m.name+' · '+m.points).join('　'));
 }
 text('h3','Война районов · неделя');for(let j=0;j<4;j++){const leader=districts.find(d=>d.area===j);text('p',zones[j]+' — '+(leader?leader.clan+' · '+leader.total:'свободно'))}
 }else if(tab===4){
 const name=field('Логин друга'),body=field('Сообщение или причина жалобы',140);
 for(const [cmd,t] of [['msg','Отправить'],['gift','Подарить 1 ★'],['watch','Наблюдать'],['block','Блокировать'],['report','Пожаловаться']])btn(t,()=>{
 const who=name.value.trim().toLowerCase();if(cmd==='watch')return openArena('watch',who);
 if(cmd==='gift'&&!confirm('Подарить звезду игроку '+who+'?'))return;
 refresh({cmd,who,body:body.value})
 });
 text('p','Письма и подарки доступны друзьям. Наблюдать можно за другом в открытом матче. Блокировка скрывает письма и чат города и лиги.');
 for(const x of blocked)btn('Разблокировать '+x,()=>refresh({cmd:'allow',who:x}));
 for(const m of mail)text('p',m.sender+' → '+m.recipient+' · '+m.body)
 }else if(tab===5){
 text('h3','Твой счёт · '+u.points+'　/　Победы · '+u.wins);text('p','До смены сезона '+days+' дн.　Общая цель недели — '+goal+' / 100 участий в рейтинговых матчах.');
 if(u.points>=100)text('p','Знак сезона ✦ · заработано 100 очков лиги');
 if(goal>=100)text('p','Общая награда открыта · праздничные огни в городе');
 text('h3','Друзья');text('p',records.map(x=>x.name+' · '+x.points).join('　')||'Нет результатов');
 text('h3','Первая десятка');leaders.forEach((x,i)=>text('p',(i+1)+'　'+x.name+'　'+x.points));btn('В очередь',()=>openArena('quick'))
 }
 }catch(e){tip(e.message)}
}
function editor(){
 let grid=Array.from({length:459},()=>'.'),brush='T';
 try{const s=localStorage.getItem('yardMap');if(/^[.TBf]{459}$/.test(s))grid=[...s]}catch{}
 text('p','27 × 17 · Рисуй по клеткам. Центр и углы оставь для старта. Сохранённая карта доступна в одиночной игре и закрытой комнате.');
 const palette=text('div','');
 for(const [k,t] of [['T','Дерево'],['B','Куст'],['f','Забор'],['.','Ластик']])btn(t,e=>{brush=k;for(const b of palette.children)b.classList.toggle('chosen',b===e.target)},palette,k===brush);
 const c=text('canvas','');c.width=540;c.height=340;const ctx=c.getContext('2d');
 const locked=n=>Math.abs(n%27-13)<3&&Math.abs(Math.floor(n/27)-8)<2||n%27<2||n%27>24||n<54||n>=405;
 const draw=()=>grid.forEach((v,n)=>{ctx.fillStyle=locked(n)?'#e8b05f':({'.':'#64876b',T:'#113e36',B:'#89da6b',f:'#955336'})[v];ctx.fillRect(n%27*20,Math.floor(n/27)*20,19,19)});
 draw();c.onpointerdown=c.onpointermove=e=>{if(!e.buttons)return;const r=c.getBoundingClientRect(),n=Math.floor((e.clientX-r.left)/r.width*27)+27*Math.floor((e.clientY-r.top)/r.height*17);if(!locked(n)){grid[n]=brush;draw()}};
 btn('Применить',()=>{
 const free=n=>['.','B'].includes(grid[n]),q=new Set([229]);for(const n of q)for(const a of [n-1,n+1,n-27,n+27])if(free(a)&&Math.abs(a%27-n%27)<2)q.add(a);
 if(q.size!==grid.filter((_,n)=>free(n)).length)return tip('Открой проходы к изолированным клеткам');
 window.customMap=grid.join('');try{localStorage.setItem('yardMap',window.customMap)}catch{}
 $('size').value='small';if($('place').value==='10')$('place').value='0';$('size').options[0].textContent='Мой район';atlas.close()
 },panel,true);
 btn('Вернуть случайные карты',()=>{window.customMap=null;$('size').options[0].textContent='Район · 27 × 17';atlas.close()});
}
window.afterGame=(won,me)=>{
 if(profile.today!==today()){profile.today=today();profile.streak=0}
 const before=profile.streak||0;profile.streak=before|1|(won?2:0)|(me.score>=200?4:0);
 const count=x=>x.toString(2).split('1').length-1;
 profile.daily=count(profile.streak);const earned=(profile.daily-count(before))*30;
 if(won&&rules.chapter!=null)profile.chapter=Math.max(profile.chapter||0,rules.chapter+1);
 profile.history=[(won?'Победа':'Поражение')+' · '+modes[rules.kind][0]+' · '+me.score+' · '+zones[rules.place],...profile.history||[]].slice(0,8);return earned
};
$('season').onclick=()=>page(0);$('exitAtlas').onclick=()=>atlas.close();
$('city').onclick=()=>openArena('city');$('quick').onclick=window.quickGame=()=>openArena('quick');
$('cancelQueue').onclick=()=>leave();$('queue').oncancel=e=>{e.preventDefault();leave()};
window.arenaSend=body=>{if(channel?.readyState===1&&!channel.watch)channel.send(JSON.stringify(body))};
window.dropCity=()=>{const old=channel;channel=null;old?.close();$('queue').close();$('ballot').close();$('district').hidden=true;replay=null;highlight=[];route=null;balloted=false};
let partyKey='';
window.partyMatch=key=>{
 if(!/^[0-9a-f]{24}$/.test(key))return;
 partyKey=key;openArena('quick')
};
$('groupQueue').onclick=()=>{
 const key=Array.from(crypto.getRandomValues(new Uint8Array(12)),x=>x.toString(16).padStart(2,'0')).join('');
 broadcast({type:'party',key});setTimeout(()=>window.partyMatch(key),350)
};
function openArena(type,name){
 if(!login())return;
 atlas.close();if(net||mode==='city')leave();
 const party=partyKey;partyKey='';const ws=channel=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/party');
 ws.watch=type==='watch';$('ballots').replaceChildren();$('queue').showModal();$('counter').textContent='Подключение…';
 if(type==='quick')zones.forEach((z,i)=>btn(z,e=>{window.arenaSend({type:'voteMap',vote:i});for(const b of $('ballots').children)b.classList.toggle('chosen',b===e.target)},$('ballots'),!i));
 ws.onopen=()=>ws.send(JSON.stringify({type:'arena',channel:type,party,job:profile.job||0,name}));
 ws.onclose=()=>{if(channel===ws)leave('Соединение с городом закрыто')};
 ws.onmessage=e=>{
 if(channel!==ws)return;
 const d=JSON.parse(e.data);
 if(d.type==='problem'||d.type==='done')return leave(d.msg||'Трансляция завершена');
 if(d.type==='queue'){$('counter').textContent='Игроков · '+d.count+' / 10　Старт через '+d.wait+' с';return}
 if(d.type==='start'||d.type==='town'){
 cityLast=0;
 $('queue').close();net={arena:true,socket:ws,id:d.id,host:false};seats=[d.id];
 begin(d.plan||{size:'classic',kind:'hub',key:5,diff:0,place:0,weather:0,base:d.base});
 if(d.type==='town'){mode='city';Object.assign(player,identity());warp(player,point(base+d.id%5-2+Math.floor(d.id/5)*W));time=3600}
 return
 }
 if(d.type==='crowd'){
 seats=d.actors.map(a=>a.id);for(const p of all)if(p!==player)p.x=-999;
 for(const a of d.actors)if(a.id!==player.id)Object.assign(all[a.id],a);
 return
 }
 if(d.type==='radio'){radioLine(d.line);return}
 if(d.type==='end'&&ws.watch)return leave('Матч завершён');
 if(d.type==='frame'&&mode==='guest'){for(const a of d.actors){const p=all[a.id];if(p.x>=0&&a.x>=0&&dist(p,a)<32){a.x=p.x*.25+a.x*.75;a.y=p.y*.25+a.y*.75}}}
 receive(d)
 }
}

const stations=[['Арена',0,-2],['Ателье',-4,0],['Штаб',4,0],['Почта',-3,3],['Забег',3,3],['Друзья',0,2]];
function cityAction(key){
 if(channel?.watch)return;
 if(mode!=='city')return issue(key);
 if(key==='use'&&focusPoint!=null){
 if(focusPoint===0)openArena('quick');
 else if(focusPoint===1)$('profile').showModal();
 else if(focusPoint===2)page(3);
 else if(focusPoint===3)page(4);
 else if(focusPoint===5){leave();$('friends').click()}
 else {route=[point(base-2*W),point(base-4),point(base+4),point(base+3*W+3)];routeStep=0;route.start=clock}
 }else if(key!=='use')action(player,key)
}
let best=[],bestScore=-1,previous=0;
window.resetReplay=()=>{highlight=[];best=[];bestScore=-1;previous=0;recordAt=0;replay=null;$('clip').hidden=true;$('cinema').hidden=true};
$('clip').onclick=()=>{
 if(!best.length)return;
 replay={at:0,frames:best};$('cover').hidden=true;$('cinema').hidden=false
};
window.playClip=dt=>{
 if(mode==='result'&&highlight.length>4){
 $('clip').hidden=false;
 if(!best.length)best=highlight.slice()
 }
 if(!replay)return false;
 if(mode!=='result'||replay.at>=replay.frames.length){
 replay=null;$('cinema').hidden=true;$('cover').hidden=mode!=='result';return false
 }
 const f=replay.frames[Math.floor(replay.at)];replay.at+=dt*7.5;
 renderWorld({railway,all:f.all,player:f.all[f.id],marks:[],clock,dt,yaw:f.yaw,active:true,visible:p=>p.x>=0,seats,wide:false,inShade,menu:false,time:f.time,tilt,round:f.round,rules,objects,effects:f.effects,tints});
 return true
};
function remember(){
 if(clock-recordAt<.1||mode==='city'||!renderWorld)return;
 recordAt=clock;
 highlight.push({all:all.map(p=>spot(p)?{...p}:{id:p.id,x:-999}),id:player.id,time,yaw,round:{...round},effects:effects.map(e=>({...e}))});
 if(highlight.length>42)highlight.shift();
 const gain=player.score-previous;
 if(gain>0&&gain>=bestScore&&highlight.length>3){best=highlight.slice();bestScore=gain}
 previous=player.score
}

$('actuse').onclick=()=>cityAction('use');
const moves=[['class','R'],['jump','Пробел · Прыжок'],['slide','X · Подкат'],['ride','V · Транспорт'],['dance','G · Танец']];
for(const [key,label] of moves)btn(label,()=>cityAction(key),$('moves'));
addEventListener('keydown',e=>{
 if(!active()||e.target.matches('input,select')||document.querySelector('dialog[open]'))return;
 const key={KeyR:'class',Space:'jump',KeyX:'slide',KeyV:'ride',KeyG:'dance',KeyF:'use'}[e.code];
 if(key&&(!e.repeat)){e.preventDefault();if(key!=='use'||mode==='city')cityAction(key)}
});
window.cityUI=dt=>{
 const live=active(),city=mode==='city',watch=channel?.watch;
 $('moves').hidden=!live||watch;$('district').hidden=!live;
 if(!live)return;remember();
 const role=jobNames[+player.r][player.job||0],cls='R · '+role+(player.talent?' '+Math.ceil(player.talent)+'с':'');
 if(jobBar!==cls){$('moves').firstChild.textContent=cls;jobBar=cls}
 if(city){
 const open=document.querySelector('dialog[open]');
 if(!open)driveHuman(player,input(),Math.min(.06,dt));
 if(profile.sound&&clock-cityMusic>.44){
 cityMusic=clock;const melody=[392,493.88,587,740,659,587,493.88,440,330,392,493.88,587,493.88,440,392,294];
 const hz=melody[cityIndex++%melody.length];tone(hz,.55,.018,0,hz);if(cityIndex%4===1)tone(hz/2,1.2,.024,0,hz/2)
 }
 for(const k of ['rideCD','slide','dance','jump','talent','speed','interact'])player[k]=Math.max(0,(player[k]||0)-dt);
 if(clock-cityLast>.066){
 window.arenaSend({type:'walk',x:player.x,y:player.y,dance:player.dance,ride:player.ride,jump:player.jump});cityLast=clock
 }
 focusPoint=stations.findIndex(([t,x,y])=>dist(player,point(base+x+y*W))<49);
 if(focusPoint<0)focusPoint=null;
 $('bar').hidden=true;$('hint').textContent='Арена · Ателье · Штаб · Почта · Забег · Друзья　/　Подойди к вывеске и нажми F';
 $('district').textContent='Город · '+seats.length+' / 10';
 if(!route&&focusPoint===null)$('district').textContent+=' · F у вывески';
 if(route){
 const a=route[routeStep];if(dist(player,a)<34)routeStep++;
 if(routeStep===route.length){
 const delta=clock-route.start;let best=delta;
 try{best=Math.min(delta,+localStorage.getItem('townSprint')||Infinity);localStorage.setItem('townSprint',best)}catch{}
 radioLine('Забег · '+delta.toFixed(1)+' с · Рекорд '+best.toFixed(1)+' с');route=null
 }
 else $('district').textContent='Забег · '+(routeStep+1)+'/4 · '+Math.round((a.x-player.x)/16)+' м →　'+Math.round((player.y-a.y)/16)+' м ↑'
 }
 }else{
 if(net?.arena&&clock-cityLast>.045){window.arenaSend(input());cityLast=clock}
 const label=(watch?'Наблюдение · '+player.name+'　':'')+zones[district(player)]+(round.event?' · '+round.event:'')+(round.zone?' · Зона '+Math.ceil(round.zone/16)+' м':'');
 if($('district').textContent!==label)$('district').textContent=label;
 if(round.ballot&&player.r&&!balloted){
 balloted=true;const list=$('suspects');list.replaceChildren();
 for(const p of gang)if(p!==player)btn(p.name,()=>{if(net&&!net.host)send(0,{type:'vote',id:p.id});else vote(player,p.id);$('ballot').close()},list);
 $('ballot').showModal()
 }
 if(!round.ballot&&$('ballot').open)$('ballot').close();
 if(elapsed<1)balloted=false
 }
};
window.townHUD=()=>{
 if(mode!=='city')return;
 $('actuse').disabled=focusPoint==null;$('actuse').textContent='F · '+(stations[focusPoint]?.[0]||'Подойди ближе');
 $('state').textContent='Площадь друзей';$('ambience').textContent='Лето во дворе';
 for(const k of 'abcd')$('act'+k).hidden=true;
};
window.stationList=stations;
})();
