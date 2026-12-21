(()=>{
const hub=$('hub121'),body=$('content121');
function el(tag,text,parent=body,cls=''){
 const n=document.createElement(tag);n.textContent=text;n.className=cls;parent.append(n);return n
}
function btn(label,fn,parent=body,cls=''){const n=el('button',label,parent,cls);n.onclick=fn;return n}
function page(title){
 $('name121').textContent=title;body.replaceChildren();hub.scrollTop=0;
 if(!hub.open)hub.showModal()
}
$('close121').onclick=()=>hub.close();
function go(id){hub.close();$(id).click()}
const nav=el('nav','',$('launch'));nav.id='dock121';
for(const [name,action] of [['Герой',()=>go('who')],['Карьера',career125],['Друзья',()=>go('account')],['Настройки',settings]])btn(name,action,nav);
function bar(label,v,max){
 const row=el('div','',body,'track125');el('span',label,row);el('b',v+' / '+max,row);
 const progress=el('progress','',row);progress.max=max;progress.value=v
}
function tasks(){return profile.today===Math.floor(Date.now()/86400000)?profile.streak||0:0}
function career125(){
 page('Карьера');
 const p=career.progress(profile);
 bar('Уровень '+p.level+' · '+p.rank,p.cost-p.rest,p.cost);
 el('h3','Сегодня · +30 монет за каждое');
 life.missions(Math.floor(Date.now()/86400000)).forEach(([title],i)=>el('div',(tasks()&1<<i?'✓  ':'○  ')+title,body,tasks()&1<<i?'done125':'task125'));
 el('h3','Неделя · +150 XP за каждое');
 for(const g of career.goals(profile))bar(g.name,g.value,g.max);
 el('h3','Мастерство');
 for(const [i,name] of ['Илья','Ника','Марк','Вождение','Совместные матчи с очками'].entries()){
 const n=profile[['hero0','hero1','hero2','roadXP','coop125'][i]]||0,step=[1000,1000,1000,2000,5][i];
 bar(name+' · ур. '+(1+Math.floor(n/step)),n%step,step)
 }
 el('small','Герой получает 50 плюс очки за матч, максимум 300. За рулём учитываются первые 500 м за раунд. Для совместной цели наберите очки с товарищем по команде.');
 el('h3','Коллекция · '+(profile.items||[]).length+' покупок');
 for(let i=6;i<=9;i++){
 const [, ,color,goal]=life.catalogue.paint[i];
 const chip=el('div',life.catalogue.paint[i][0]+' · '+(life.owned(profile,'paint',i)?'В гараже':i===9?'5 командных целей':goal+' м за рулём'),body,'chip125');
 chip.style.borderLeft='6px solid '+color
 }
 btn('Дом, машины и одежда',()=>go('residence'));
 el('h3','Рекорд · '+(profile.best125||0)+' очк.');
 ['Две цели за раунд','Три поимки','Два спасения','Победа вместе с товарищем'].forEach((s,i)=>el('div',(profile.stars125&1<<i?'★  ':'☆  ')+s,body,profile.stars125&1<<i?'done125':'task125'));
 el('h3','Последние матчи');
 for(const s of profile.history?.length?profile.history:['Сыграй первый матч'])el('p',s);
 btn('Сезон и награды',()=>go('season'),body,'main121')
}
$('go125').onclick=career125;
const icons=['◆','☾','⚿','✹','◉','⚑','◩','★','◐','▦'];
function modes121(){
 page('Выбери режим');
 const filters=el('div','',body,'choice121');
 const diff=$('diff').cloneNode(true);diff.removeAttribute('id');diff.value=$('diff').value;diff.setAttribute('aria-label','Сложность');
 diff.onchange=()=>{$('diff').value=diff.value;$('diff').dispatchEvent(new Event('change'))};filters.append(diff);
 btn('Графика и погода',()=>go('advanced'),filters);
 const grid=el('div','',body,'cards121');
 const start=el('div','',body,'start121');
 const note=el('small','',start);
 function select(o){
 $('kind').value=o.value;$('kind').dispatchEvent(new Event('change'));
 for(const card of grid.children)card.setAttribute('aria-pressed',String(card.dataset.kind===o.value));
 note.textContent=o.text+' · '+modes[o.value][1]
 }
 for(const [i,o] of Array.from($('kind').options).entries()){
 const c=btn('',()=>select(o),grid);c.dataset.kind=o.value;
 el('b',icons[i],c);el('strong',o.text,c);
 el('small',(o.value==='hide'?'6:30':'6:00')+' · '+['Доставка','Фонари','Ключи','Выживание','Скрытность','Погоня','Предметы','Один ловец','Поиск шпиона','Сейфы'][i],c)
 }
 select($('kind').selectedOptions[0]);
 btn('За казаков',()=>go('blue'),start);btn('За разбойников',()=>go('red'),start);
 btn('С друзьями',()=>go('friends'),start,'main121')
}
$('play121').onclick=modes121;
let opt=window.pad122={auto:true,left:false,compact:true,size:1,sense:1,lift:0};
try{Object.assign(opt,JSON.parse(localStorage.getItem('touch122')||'{}'))}catch{}
function apply(){
 if(!Number.isFinite(opt.size))opt.size=1;
 document.body.classList.toggle('left122',!!opt.left);
 document.body.style.setProperty('--size122',opt.size);
 document.body.style.setProperty('--lift122',opt.lift+'px');
 try{localStorage.setItem('touch122',JSON.stringify(opt))}catch{}
}
apply();
function settings(){
 page('Управление');
 for(const [k,label,min,max,step] of [['auto','Спринт на краю джойстика'],['left','Джойстик справа'],['compact','Круговое меню на телефоне'],['size','Размер кнопок',.9,1.15,.05],['sense','Скорость камеры',.4,2,.1],['lift','Поднять кнопки, пикс.',0,44,2]]){
 const row=el('label',label);const field=el('input','',row);
 if(min){Object.assign(field,{type:'range',min,max,step,value:opt[k]})}
 else if(step)Object.assign(field,{type:'range',min,max,step,value:opt[k]});
 else {field.type='checkbox';field.checked=opt[k]}
 field.oninput=()=>{opt[k]=step?+field.value:field.checked;apply()}
 }
 btn('Сменить камеру',()=>{$('zoom').click()});
 btn('Графика, вибрация и анимация',()=>go('advanced'),body,'main121')
}
const wheel=$('wheel122'),ring=$('ring122');
const coarse=matchMedia('(pointer:coarse)');
function toggle(){
 if(!ring.hidden){ring.hidden=true;return}
 ring.replaceChildren();
 const actions=[...$('moves').children].slice(1).concat(['acta','actb','actc','actd'].map($));
 for(const [i,a] of actions.entries()){
 const b=btn(a.dataset.label||a.textContent,()=>{ring.hidden=true;a.click()},ring);
 b.disabled=a.disabled;
 const angle=(i-2)*Math.PI/4;
 b.style.left=50+Math.cos(angle)*37+'%';b.style.top=50+Math.sin(angle)*39+'%'
 }
 btn('×',()=>ring.hidden=true,ring,'exit122');ring.hidden=false
}
wheel.onclick=toggle;
window.ui125=()=>{
 const inRadio=net&&!net.arena&&['run','guest'].includes(mode)&&!$('calls').hidden;
 const panel=inRadio?radioBox:$('partyTools');
 if(listen.parentElement!==panel){
 release();panel.append(listen,talk,msg);
 listen.textContent=listening?'Отключить связь':'Включить связь'
 }
 if(listening&&(!net||net.arena))setVoice(false);
 if(mode==='menu'&&(!window.tick125||performance.now()>=window.tick125)){
 window.tick125=performance.now()+450;
 const txt='Сегодня  '+(tasks().toString(2).split('1').length-1)+'/3';
 if($('go125').textContent!==txt)$('go125').textContent=txt;
 if($('play121').textContent!=='Играть   ›')$('play121').textContent='Играть   ›'
 }
 const compact=coarse.matches&&opt.compact&&active()&&!overview&&player&&!player.auto&&player.inside<0&&!player.trip&&!player.commute&&!player.ride&&$('calls').hidden&&$('stops').hidden&&mode!=='city';
 if(document.body.classList.contains('compact122')!==!!compact)document.body.classList.toggle('compact122',!!compact);
 if(wheel.hidden===!!compact)wheel.hidden=!compact;
 if(!compact)ring.hidden=true
};
document.addEventListener('click',e=>{if(coarse.matches&&visuals.haptic65==='on'&&e.target.closest('button'))navigator.vibrate?.(9)});
let cache={},ping=null;
function waypoint(x,y,name,deck=0){destination={x,y,name,deck};overview=false;preferGoal117=false;hub.close()}
$('pins123').onclick=()=>{
 page('Навигация');
 btn('Задача команды',()=>{hub.close();$('target117').click()},body,'main121');
 for(const o of objects.filter(o=>!o.taken&&['gem','key','bank','exit'].includes(o.type)).slice(0,8)){
 const title=({gem:'Кристалл',key:'Ключ',bank:'Тайник',exit:'Ворота'})[o.type];
 btn(title+' · '+Math.round(Math.hypot(player.x-o.x,player.y-o.y)/16)+' м'+(o.deck?' · 2 этаж':''),()=>waypoint(o.x,o.y,title,o.deck))
 }
 if(net&&!net.arena&&['run','guest'].includes(mode)){
 el('h3','Моя команда');
 for(const p of all.filter(a=>a!==player&&a.x>=0&&a.r===player.r&&seats.includes(a.id))){
 btn('К '+p.name,()=>{waypoint(p.x,p.y,p.name,p.deck);destination.follow=p.id})
 }
 if(ping&&ping.game===player.id&&ping.atlas===atlas&&ping.expires>clock)btn(ping.title,()=>waypoint(ping.x,ping.y,ping.title,ping.deck));
 btn('Отправить метку команде',()=>{
 const p=destination||player;
 if(net.host&&!net.private129)window.relay123(members.get(net.id),p);else send(0,{type:'ping123',x:p.x,y:p.y,deck:p.deck});
 hub.close();overview=false;tell('Метка отправлена')
 })
 }
};
window.relay123=(m,p)=>{
 if(!m||mode!=='run'||!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.x<0||p.y<0||p.x>=W*48||p.y>=H*48||clock-(m.sent123??-5)<1)return;
 m.sent123=clock;
 const data={type:'ping123',x:p.x,y:p.y,deck:p.deck===1?1:0,title:'Метка · '+m.profile.name};
 for(const other of members.values())if(other!==m&&all[m.id].r===all[other.id].r){
 if(other.conn)send(other.conn,data);else window.pin123(data)
 }
};
window.pin123=d=>{
 ping={...d,expires:clock+60,game:player.id,atlas};
 radioLine(d.title+' · Карта → Метки');
 if(!destination)destination={x:d.x,y:d.y,deck:d.deck,name:d.title}
};
window.gps123=(target,pinned)=>{
 if(!atlas||!target||!active()||player.trip||player.inside>=0||underground(player)||player.caught||round.wait)return null;
 if(target.follow!=null){
 const mate=all[target.follow];
 if(!mate||mate.r!==player.r||mate.x<0||!seats.includes(mate.id)){destination=null;return null}
 Object.assign(target,{x:mate.x,y:mate.y,deck:mate.deck})
 }
 if(!Number.isFinite(target.x)||!Number.isFinite(target.y))return null;
 const car=player.auto;
 const end=cell(target),from=cell(player);
 const key=from+'/'+end+'/'+!!car;
 if(cache.atlas!==atlas||cache.key!==key||clock>cache.until){
 let path=[];
 if(car){
 atlas.route??=streetsForBots();
 path=atlas.route(car,{x:target.x/16,z:target.y/16}).map(n=>({x:n.x*16,y:n.z*16}));
 }else if(graph[from]&&graph[end]){
 const cost=paths[end];
 let n=from;
 for(let i=0;n!==end&&i<300;i++){
 const next=graph[n]?.find(x=>cost[x]<cost[n]&&deckOf(x)===deckOf(n)&&Math.abs(X(n)-X(x))+Math.abs(Y(n)-Y(x))===48);
 if(next==null){path=[];break}
 path.push(point(next));n=next
 }
 }
 if(path.length)path.push({x:target.x,y:target.y});
 cache={atlas,key,until:clock+.6,path}
 }
 const path=cache.path;
 if(path.length<3)return null;
 let i=0;
 while(i<path.length-1&&Math.hypot(path[i].x-player.x,path[i].y-player.y)<(car?95:26))i++;
 const lead=path[i],a=path[i+1];
 let turn='',dist=Math.hypot(lead.x-player.x,lead.y-player.y);
 if(car&&a){
 for(let j=i+1;j<path.length-1;j++){
 const b=path[j],c=path[j+1],cross=(a.x-lead.x)*(c.y-b.y)-(a.y-lead.y)*(c.x-b.x);
 dist+=48;
 if(cross){turn=(cross>0?'Направо':'Налево')+' через '+Math.round(dist/16)+' м';break}
 }
 }
 return {path,i,lead,turn}
};
window.line123=(ctx,nav,color)=>{
 ctx.save();ctx.beginPath();ctx.arc(0,0,168,0,7);ctx.clip();
 ctx.beginPath();ctx.moveTo(0,0);
 for(let i=nav.i;i<nav.path.length;i++)ctx.lineTo((nav.path[i].x-player.x)/3,(nav.path[i].y-player.y)/3);
 ctx.strokeStyle='#0b172c';ctx.lineWidth=12;ctx.stroke();ctx.strokeStyle=color;ctx.lineWidth=7;ctx.stroke();ctx.restore()
};

let partyList=[],listening=false,stream=null,record=null,held=false;
window.transfer124=id=>{
 if(net?.private129)return send(0,{type:'lead124',id});
 if(!net?.host||mode!=='lobby'||!members.has(id))return;
 net.leader=members.get(id).conn;updateLobby(true)
};
window.party124=(list,leader,settings)=>{
 partyList=list;
 window.team124=list.slice(0,all.length);
 window.team124.forEach((m,i)=>{all[i].gear=fit(m.gear)});
 $('lead124').hidden=!net.leads&&!net.host;
 $('lead124').textContent=net.leads?'Передать лидерство':'Вернуть лидерство';
 if(net.leads||net.host)for(const k of ['kind','diff','weather']){
 $(k).value=settings[k];$('brief').textContent=modes[settings.kind][1]
 }
};
$('lead124').onclick=()=>{
 if(net.host&&!net.leads){window.transfer124(net.id);return}
 page('Передать лидерство');
 el('p','Лидер выбирает режим и запускает матч. При выходе создателя комната продолжит работу.');
 for(const m of partyList)if(m.id!==net.id)btn(m.name,()=>{
 hub.close();if(net.host)window.transfer124(m.id);else send(0,{type:'lead124',id:m.id})
 });
 if(partyList.length<2)el('p','Пригласи друга в комнату.')
};
const radioBox=el('div','',$('calls'),'radio124');
 const canSpeak=()=>!!net&&!net.arena&&['lobby','run','guest'].includes(mode);
const talk=$('talk124'),listen=$('listen124'),msg=$('audio124');
function release(){
 held=false;
 if(record?.state==='recording')record.stop();
 stream?.getTracks().forEach(t=>t.stop());stream=null
}
function setVoice(on){
 listening=on;listen.textContent=on?'Отключить связь':'Включить связь';
 listen.setAttribute('aria-pressed',String(on));talk.hidden=!on;
 msg.textContent=on?'Слышно всем с включённой связью · до 4 с':'';
 if(!on)release();wire({type:'listen',on})
}
window.stop124=()=>{setVoice(false);window.team124=null};
listen.onclick=()=>setVoice(!listening);
talk.onpointerdown=async e=>{
 if(!listening||held||!canSpeak())return;
 const room=net;held=true;talk.setPointerCapture(e.pointerId);
 try{
 const mic=await navigator.mediaDevices.getUserMedia({audio:true});
 if(!held||net!==room||!canSpeak()||!listening){mic.getTracks().forEach(t=>t.stop());return}
 stream=mic;
 const mime=['audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus'].find(m=>MediaRecorder.isTypeSupported(m));
 const rec=record=new MediaRecorder(mic,{mimeType:mime,audioBitsPerSecond:22000});
 rec.ondataavailable=ev=>{
 if(!ev.data.size||!listening||net!==room||!canSpeak())return;
 if(ev.data.size>16400){msg.textContent='Скажи короче';return}
 const reader=new FileReader();reader.onload=()=>{if(room===net&&listening&&canSpeak())wire({type:'voice',audio:reader.result})};reader.readAsDataURL(ev.data)
 };
 rec.start();msg.textContent='Запись…';talk.textContent='Запись…';
 rec.onstop=()=>{talk.textContent='Держи, чтобы говорить';if(listening)msg.textContent='Микрофон выключен'};
 setTimeout(()=>{if(record===rec)release()},4000)
 }catch{release();msg.textContent='Микрофон недоступен'}
};
talk.onlostpointercapture=talk.onpointercancel=talk.onpointerup=release;
window.addEventListener('blur',release);
window.voice124=data=>{if(listening&&canSpeak())new Audio(data).play().catch(()=>msg.textContent='Не удалось воспроизвести голос')};
})();
