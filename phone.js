(()=>{
const el=(tag,text,parent,cls='')=>{const n=document.createElement(tag);n.textContent=text;n.className=cls;parent.append(n);return n};
const btn=(label,fn,parent,cls='')=>{const n=el('button',label,parent,cls);n.onclick=fn;return n};
el('style',`
#phone126{width:min(414px,96vw);max-width:none;max-height:92dvh;height:min(704px,92dvh);border:1px solid #56687a;border-radius:26px;background:radial-gradient(ellipse at top right,#25435b,transparent 55%),#0a1323;color:#f6faff;padding:12px;box-shadow:0 20px 80px #0009;text-align:left;overflow:hidden}
#phone126[open]{animation:none;display:flex;flex-direction:column;gap:9px}
#phone126::backdrop{background:#030b18b5}
#phone126 section{margin:0;width:100%;max-width:none;border:0;box-shadow:none;background:none;overflow:auto;overscroll-behavior:contain;flex:1;scrollbar-width:thin;padding:2px}
#phone126 nav,#phone126 .line{display:flex;align-items:center;gap:8px}
#phone126 nav strong,#phone126 .line span{flex:1;overflow-wrap:anywhere}
#phone126 nav strong{text-align:center;font-size:17px}
#phone126 button,#phone126 input,#room #roomHead .mob126,header .mob126{min-height:44px;min-width:44px;height:auto;margin:0;padding:9px;border-radius:14px;background:#23334b;color:white;font:600 14px system-ui;box-shadow:none;border:1px solid #a9bfdb25;letter-spacing:0;text-transform:none}
#phone126 input{width:100%;font-size:16px}
#phone126 button{touch-action:pan-y}
#phone126 button.hot,#phone126 button:hover{background:#c0fc57;color:#101820}
#phone126 button:disabled{opacity:.53}
#phone126 .tile{padding:13px;margin:0 0 8px;border-radius:18px;background:#8ab7e613;border:1px solid #cedaff20;font:500 14px/1.45 system-ui;overflow-wrap:anywhere}
#phone126 small{display:block;color:#adc3d9;font:500 13px/1.5 system-ui;margin:5px 0}
#phone126 .big{font:bold 23px/1.2 system-ui;color:#d4ff8a;overflow-wrap:anywhere}
#phone126 .apps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
#phone126 .apps button{display:grid;place-content:center;gap:6px;font-size:13px;background:#15243ab0}
#phone126 .apps button:hover{color:#cbff6a;background:#23364d}
#phone126 svg{width:36px;height:36px;justify-self:center;padding:7px;background:#2e5166;border-radius:12px;color:#93f7fa}
#phone126 .apps button:nth-child(3n+1) svg{background:#354d35;color:#c3fc75}
#phone126 .apps button:nth-child(3n) svg{background:#453963;color:#d9c1ff}
#phone126 progress{width:100%;accent-color:#c3fc75;height:8px}
#phone126 .wide{width:100%;margin:4px 0}
#phone126 .line{flex-wrap:wrap;margin-bottom:5px}
#phone126 .status{font:600 12px system-ui;letter-spacing:.06em;color:#bdf876;text-align:center}
#phone126 .panel{display:grid;gap:6px}
#phone126 .apps button:active{transform:scale(.96)}
#launch header .mob126{font-size:22px;padding:0;color:#c5ff65}
#launch header .mob126[hidden]{display:none}
@media(max-height:545px) and (orientation:landscape){
 #phone126{width:min(740px,94vw);padding:8px;gap:3px}
 #phone126 .tile{padding:7px;margin-bottom:4px}
 #phone126 .panel{grid-template-columns:1fr 2fr;align-items:start}
 #phone126 .apps{grid-template-columns:repeat(4,minmax(0,1fr))}
 #phone126 .apps button{padding:5px;gap:2px}
 #phone126 svg{width:29px;height:29px;padding:4px}
}
`,document.head);
const d=el('dialog','',document.body);d.id='phone126';d.setAttribute('aria-label','Телефон');
const head=el('nav','',d),back=btn('‹',()=>open(),head),title=el('strong','',head),close=()=>d.close();
back.setAttribute('aria-label','Назад');btn('×',close,head).setAttribute('aria-label','Закрыть');
const body=el('section','',d),status=el('div','',d,'status');
const tile=(s='')=>el('div',s,body,'tile'),hint=(s,p=body)=>el('small',s,p),go=(s,f,p=body)=>btn(s,f,p,'wide hot');
const jump=(id,t,i)=>()=>{close();$(id).click();if(t)$(t).children[i]?.click()};
const names=['Двор','Старый город','Парк','Мегаполис','Школа','Аттракционы','Завод','Торговый центр','Лагерь','Метро'];
const titles=['Новичок','Свой в городе','Чемпион','Краевед','Легенда'];
const unlock=()=>[true,profile.games>=5,profile.wins>=10,!!profile.finds,names.every((_,i)=>profile['rep'+i]>=100)];
const rank=()=>titles[unlock()[profile.title130]?profile.title130:0];
const apps=['События','Рюкзак','Карта','Команда','Друзья','Почта','Банк','Гараж','Дом','Работа','Камера','Профиль'];
const paths=['M13 2L4 14h7l-1 8 10-13h-8z','M5 21V9a7 7 0 0114 0v12zM5 13h14M10 9h4','M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15M15 6v15','M9 5a3 3 0 016 0v7a3 3 0 01-6 0zM5 11a7 7 0 0014 0M12 18v4','M3 21v-2a6 6 0 0112 0v2M5 7a4 4 0 108 0 4 4 0 10-8 0M16 10h6M19 7v6','M2 5h20v14H2zM2 5l10 8L22 5','M2 9l10-6 10 6zM5 12v6m7-6v6m7-6v6M2 21h20','M3 11l3-6h12l3 6v8H3zM3 11h18M7 15h1m8 0h1','M2 11L12 2l10 9M5 9v12h14V9M10 21v-7h4v7','M3 7h18v13H3zM9 7V4h6v3M3 12h18M12 11v3','M2 7h5l2-3h6l2 3h5v13H2zM8 13a4 4 0 108 0 4 4 0 10-8 0','M4 21a8 8 0 0116 0M8 7a4 4 0 108 0 4 4 0 10-8 0'];
let page=-1,initial,tracking='',oldTip='',stamp='';
const pack=()=>active()?player?.pack:null;
function onMap(o,kind=''){
 stamp='';tracking=kind;destination={...o,job127:!!kind};overview=false;preferGoal117=false;close()
}
function act(command){
 issue('kit/'+command);
 if(command==='accept'){tracking='job';stamp='';destination=null}
 if(command==='car'){tracking='car';stamp='';destination=null}
 if(command.startsWith('use/')||['accept','car'].includes(command))return close();
 setTimeout(()=>{if(d.open&&page===1)open(1,true)},250)
}
function open(i=-1,refresh=false){
 const pos=refresh?body.scrollTop:0;
 page=i;title.textContent=apps[i]||'Город';back.style.visibility=i<0?'hidden':'visible';body.replaceChildren();
 if(!d.open){initial=mode;window.phoneOpen=true;pointer=null;for(const k in keys)keys[k]=false;d.showModal()}
 const b=pack(),cat=life.catalogue,level=career.progress(profile).level;
 if(i<0){
 const panel=el('div','',body,'panel'),card=el('div','',panel,'tile');
 hint(rank()+'   /   Ур. '+level,card);el('div',profile.name,card,'big');
 hint(profile.coins+' монет  ·  '+(active()?'Матч продолжается':'Город на связи'),card);
 if(b?.points.length)go((b.live?'В пути · ':'Взять · ')+contracts127[b.kind],()=>open(0),card);
 const grid=el('div','',panel,'apps');
 apps.forEach((s,j)=>{
 const a=btn(s,()=>open(j),grid);
 a.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[j]+'"/></svg>')
 });
 }else if(i<2&&!b)tile('Доступно в одиночном матче и в комнате друзей на карте города.');
 else if(i===0){
 const card=tile('Выполнено за матч · '+b.done+' / 2');
 if(b.points.length){
 el('div',contracts127[b.kind],card,'big');
 hint(['Доставь посылку от станции до станции','Найди автомобиль и доедь до гаража','Пройди три точки за рулём','Встреть союзника на двух станциях','Собери находки у трёх станций','Открой сейф отмычкой и доберись до станции','Догони машину и доберись до финиша','Помоги прохожему добраться до метро'][b.kind],card);
 hint('30 монет  ·  60 XP  ·  '+Math.max(0,Math.ceil(b.until-round.transit))+' с',card);
 b.points.forEach((p,j)=>hint((j<b.step?'✓ ':j===b.step?'→ ':'')+p.name+' · '+Math.round(dist(player,p)/16)+' м',card));
 if(b.live){go('К цели',()=>onMap(b.points[b.step],'job'));btn('Отменить задание',()=>{act('cancel');close()},body)}
 else if(player.caught||round.wait>0&&!player.r)hint('Дождись выхода на улицу или начала погони.');
 else go('Принять и проложить маршрут',()=>act('accept'))
 }else hint(b.done===2?'Все награды получены':'Предложения обновляются каждые 90 секунд.');
 if(b.tip)tile(b.tip)
 }else if(i===1){
 const stash=player.auto?b.boot:player.inside>=0?b.home:null;
 tile('Места · '+b.bag.length+' / 4   ·   '+(b.cd>round.transit?'Пауза '+Math.ceil(b.cd-round.transit)+' с':'Готово'));
 const ally=all.find(a=>a!==player&&a.r===player.r&&a.inside===player.inside&&!a.caught&&dist(a,player)<=96&&net?.list?.some(m=>m.id===a.id&&!m.offline));
 b.bag.forEach(n=>{
 const card=tile(equip128[n]);
 hint(['Завеса на 5 с','Свет на 12 с','Приближение на 10 с','У сейфа в задании','Следить за авто 45 с','Останови машину'][n],card);
 const row=el('div','',card,'line');
 const why=player.caught?'Ты пойман':round.wait>0&&!player.r?'Дождись старта':n===3&&(!b.live||b.kind!==5||b.step||dist(player,b.points[0])>112)?'Нужен сейф рядом':n===4&&!player.auto&&!nearbyCar(player)?'Подойди к машине':n===5&&(!player.auto||isRider(player)||Math.abs(player.auto.v)>1||player.auto.hp>=100)?'Нужно остановить повреждённое авто':'';
 btn(why||'Применить',()=>act('use/'+n),row,'hot').disabled=!!why||b.cd>round.transit;
 if(stash)btn('Убрать',()=>act('store/'+n),row);
 if(ally)btn('Дать · '+ally.name,()=>act('give/'+n+'/'+ally.id),row)
 });
 if(stash){tile(player.auto?'Багажник':'Хранилище');stash.forEach(n=>btn('Взять · '+equip128[n],()=>act('take/'+n),body,'wide').disabled=b.bag.length>=4)}
 else hint('Запас есть в машине и в помещении. Чтобы передать вещь, подойди к напарнику на 6 м.');
 if(b.location)go('Маячок на карте',()=>onMap(b.location,'tag'))
 }else if(i===2){
 if(active()){close();if(!overview)$('mini').click();return}
 tile('В матче здесь можно открыть карту и отметить точку назначения.');go('Районы города',()=>open(11))
 }else if(i===3)team();
 else if(i===4||i===5){
 if(mode==='menu'){(i===4?jump('account'):jump('season','tabs',4))();return}
 tile('Друзья и почта доступны из главного меню.');go('Связь с командой',()=>open(3))
 }else if(i===6){
 el('div',profile.coins+' монет',tile('Баланс'),'big');
 for(const s of profile.ledger||[])tile(s);
 if(!profile.ledger?.length)hint('Здесь появятся награды за матчи и расходы.');
 if(mode==='menu')go('Магазин',jump('residence','estateTabs',4))
 }else if(i<10){
 const j=[1,0,2][i-7];
 tile([cat.car[profile.car||0][0],cat.home[profile.home||0][0],life.shift[profile.shift||0]][i-7]);
 if(i===9)hint(life.mission[profile.shift||0]);
 if(mode==='menu')go('Открыть · '+apps[i],jump('residence','estateTabs',j));
 else if(i===7&&b&&player.gear?.model>=0){
 if(b.car)go('Место подачи',()=>onMap(b.car));
 else go('Подать на ближайшую парковку',()=>act('car')).disabled=!!player.auto||player.inside>=0||player.deck||!!player.trip
 }else hint('Управление доступно из главного меню.')
 }else if(i===10){
 if(!net&&mode==='run')for(const selfie of [false,true])go(selfie?'Селфи':'Фоторежим',()=>{close();pause();$('photoMode').click();if(selfie)visuals.angle+=Math.PI});
 else tile('Камера с фильтрами доступна в одиночной игре.')
 }else{
 const card=tile(['Илья','Ника','Марк'][profile.actor||0]+'  /  Ур. '+level);
 el('div',profile.name,card,'big');hint(rank()+' · Победы '+profile.wins+' / '+profile.games+' · Рекорд '+(profile.record130||0),card);
 const row=el('div','',card,'line');
 titles.forEach((s,k)=>{if(unlock()[k])btn(s,()=>{profile.title130=k;save();open(11,true)},row,k===(profile.title130||0)?'hot':'')});
 hint('Титулы за 5 матчей, 10 побед, первую находку и репутацию во всех районах.',card);
 const fav=cat.car.slice(1).map((c,k)=>[c[0],profile['rides'+(k+1)]||0]).sort((a,b)=>b[1]-a[1])[0];
 hint('Любимое авто · '+(fav[1]?fav[0]:cat.car[profile.car||0][0]),card);
 go('Карьера и задания',jump('go125'));
 if(mode==='menu'){btn('Сезонный пропуск',jump('residence','estateTabs',3),body,'wide');btn('Рейтинг друзей',jump('season','tabs',5),body,'wide')}
 tile('Награды районов  /  Находки '+((profile.finds||0).toString(2).split('1').length-1)+' из 10');
 names.forEach((s,j)=>{
 const n=profile['rep'+j]||0,k=life.rewards[j],p=tile((profile.finds&(1<<j)?'◆ ':'')+s+' · '+n);
 hint((n>=100?'Получено · ':'За 100 · ')+cat[k.slice(0,-1)][+k.at(-1)][0],p);
 const bar=el('progress','',p);bar.max=100;bar.value=n
 });
 tile(profile.medals.join(' · ')||'Достижения появятся после матча');
 for(const s of profile.history||[])tile(s)
 }
 body.scrollTop=pos;update()
}
let ctx,mic,proc,source,near=false,request=0,speaker='',until=0,log;
const muted=new Set(),queue=new Map(),listen=$('listen124');
const hearing=()=>listen.getAttribute('aria-pressed')==='true';
const sound=()=>{ctx??=new AudioContext();ctx.resume().catch(()=>{});return ctx};
const sync=()=>wire({type:'listen',on:hearing(),near});
function off(){
 request++;proc?.disconnect();source?.disconnect();mic?.getTracks().forEach(t=>t.stop());mic=source=proc=null;
 $('talk124').disabled=false
}
listen.addEventListener('click',()=>{
 if(hearing()){if(window.AudioContext)sound();sync()}
 else{off();queue.clear();ctx?.close();ctx=null}
});
const stop=window.stop124;
window.stop124=()=>{off();stop();ctx?.close();ctx=null;near=false;muted.clear();queue.clear();until=0};
async function speak(){
 if(mic){off();return open(3,true)}
 const r=net,t=++request;
 try{
 const a=sound(),stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,channelCount:1}});
 if(t!==request||r!==net||!hearing()||document.hidden){stream.getTracks().forEach(t=>t.stop());return}
 mic=stream;source=a.createMediaStreamSource(mic);proc=a.createScriptProcessor(2048,1,1);
 let data=new Int16Array(960),count=0,phase=0;
 proc.onaudioprocess=e=>{
 if(!mic||t!==request||net!==r)return;
 const x=e.inputBuffer.getChannelData(0);
 for(let i=0;i<x.length;i++){
 phase+=12000;if(phase<a.sampleRate)continue;phase-=a.sampleRate;
 data[count++]=Math.min(32767,Math.max(-32768,Math.round(x[i]*32767)));
 if(count===960){
 if(data.some(v=>Math.abs(v)>300)){
 wire({type:'voice',pcm:true,audio:btoa(String.fromCharCode(...new Uint8Array(data.buffer)))});
 speaker='Вы';until=Date.now()+400
 }
 count=0
 }
 }
 };
 source.connect(proc);proc.connect(a.destination);$('talk124').disabled=true;
 if(d.open&&page===3)open(3,true)
 }catch{off();if(d.open)tile('Микрофон недоступен. Проверь разрешение браузера.')}
}
window.audio129=p=>{
 if(!hearing()||muted.has(p.id))return;
 speaker=p.name;until=Date.now()+600;
 if(!p.pcm)return window.voice124(p.audio);
 if(!ctx)return;
 try{
 const a=ctx,v=new Int16Array(Uint8Array.from(atob(p.audio),c=>c.charCodeAt(0)).buffer);
 const buf=a.createBuffer(1,v.length,12000),out=buf.getChannelData(0);
 for(let i=0;i<v.length;i++)out[i]=v[i]/32768*p.gain;
 const s=a.createBufferSource();s.buffer=buf;s.connect(a.destination);
 let time=queue.get(p.id)||0;
 if(time<a.currentTime||time>a.currentTime+.45)time=a.currentTime+.1;
 s.start(time);queue.set(p.id,time+buf.duration)
 }catch{}
};
function team(){
 if(!net?.private129){tile('Создай комнату друзей или присоединись по приглашению.');return}
 const card=tile('Голосовая связь');
 hint('Микрофон остаётся включённым после закрытия телефона. Нажми на красную кнопку в игре, чтобы выключить.',card);
 go(hearing()?'Отключить связь':'Слушать команду',()=>{listen.click();open(3,true)},card);
 if(hearing()){
 btn(mic?'Выключить микрофон':'Включить микрофон',speak,card,'wide');
 btn(near?'Рядом · до 25 м':'Вся комната',()=>{near=!near;sync();open(3,true)},card,'wide');
 hint('В лобби слышно всех. В матче режим «Рядом» учитывает расстояние в обе стороны.',card)
 }
 for(const m of net.list||[]){
 const row=el('div','',body,'line');el('span',m.name+' · '+(titles[m.title]||titles[0])+(m.host?' · ведущий':'')+(m.offline?' · нет сети':''),row);
 if(m.id!==net.id)btn(muted.has(m.id)?'Слушать':'Заглушить',()=>{
 const on=!muted.has(m.id);if(on)muted.add(m.id);else muted.delete(m.id);
 wire({type:'mute',id:m.id,on});open(3,true)
 },row)
 }
 log=tile();log.style.whiteSpace='pre-wrap';
 const input=el('input','',body);input.maxLength=100;input.placeholder='Напиши команде';
 const post=()=>{if(input.value.trim())send(0,{type:'chat',msg:input.value.trim()});input.value=''};
 input.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')post()};go('Отправить',post)
}
const menu=btn('Телефон',()=>open(),$('dock121'));
const game=btn('▣',()=>open(),$('home').parentNode,'mob126');game.id='mobile126';game.hidden=true;game.setAttribute('aria-label','Телефон');
const lobby=btn('Телефон',()=>open(),$('roomHead'),'mob126');
const cut=btn('● Микрофон',()=>{off();update()},document.body);
cut.style.cssText='position:fixed;z-index:100;top:env(safe-area-inset-top,0px);left:50%;transform:translateX(-50%);background:#af2740;color:white;min-height:44px';cut.hidden=true;
for(const n of [menu,game,lobby]){
 let y;n.style.touchAction='none';
 n.onpointerdown=e=>{y=e.clientY;n.setPointerCapture(e.pointerId)};
 n.onpointerup=e=>{if(y-e.clientY>36)open()}
}
d.onclose=()=>{window.phoneOpen=d.open};
d.addEventListener('cancel',()=>{window.phoneOpen=false});
window.addEventListener('keydown',e=>{
 if(d.open){
 if(e.key==='Escape'){e.preventDefault();close()}
 if(e.target.tagName!=='INPUT')e.stopImmediatePropagation()
 }else if(e.code==='KeyP'&&!e.repeat&&!document.querySelector('dialog[open],input:focus,textarea:focus,select:focus')&&(active()||['menu','lobby'].includes(mode))){e.stopImmediatePropagation();open()}
},true);
window.addEventListener('blur',off);
document.addEventListener('visibilitychange',()=>{if(document.hidden)off()});
let last=0,wireSocket;
function update(){
 cut.hidden=!mic;
 if(d.open&&mode!==initial)close();
 if(mode==='result'&&mic)off();
 if(net?.private129&&net.socket?.readyState===1&&wireSocket!==net.socket){wireSocket=net.socket;sync()}
 const b=pack(),talking=until>Date.now();
 game.hidden=!active();
 const glyph=talking?'◖))':b?.live?'➜':b?.points?.length?'▣⁺':'▣';
 if(game.textContent!==glyph)game.textContent=glyph;
 if(b){
 if(b.tip!==oldTip&&b.tip)tell(b.tip);oldTip=b.tip;
 const o=tracking==='job'?b.live&&b.points[b.step]:tracking==='tag'?b.location:tracking==='car'?b.car:null;
 if(o){if(destination&&!destination.job127&&stamp===tracking)tracking='';
 else{destination={...o,job127:true};stamp=tracking;preferGoal117=false;if(tracking==='car')tracking=''}}
 else if(destination?.job127&&stamp!=='car'){destination=null;tracking=stamp=''}
 }else tracking=stamp=oldTip='';
 if(!d.open)return;
 status.textContent=(mic?'● Микрофон включён  ':'')+(talking?speaker+' говорит  ':'')+(net?.latency!=null?net.latency+' мс':new Date().toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'}));
 if(page===3&&log)log.textContent=[...$('messages').children].slice(-4).map(x=>x.textContent).join('\n')||'Чат комнаты';
}
const old=window.ui125;
window.ui125=()=>{old();if(performance.now()-last>200){last=performance.now();update()}};
setInterval(()=>{
 if(net?.private129)wire({type:'latency',at:performance.now()});
 if(d.open&&(page===0||page===1)&&!d.querySelector('button:active,button:focus-visible'))open(page,true)
},2000)
})();
