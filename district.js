(()=>{
const dialog=$('estate'),canvas=$('interior'),main=$('estateMain'),coach=$('coach');
const tabs=['Жильё','Гараж','Работа','Пропуск','Ателье','В гости','Обучение'];
let mutedCoach=false,tab=0,view,ws,stream,recorder,peers=[],noteTimer,preview,lastTip='',refresh=0;
const node=(tag,label,parent=main,cls='')=>{
 const el=document.createElement(tag);el.textContent=label;el.className=cls;parent.append(el);return el
};
const btn=(label,fn,parent,chosen)=>{const b=node('button',label,parent,chosen?'chosen':'');b.onclick=fn;return b};
const info=s=>node('p',s),title=s=>node('h3',s);
function note(s){$('estateNote').textContent=s;clearTimeout(noteTimer);noteTimer=setTimeout(()=>$('estateNote').textContent='',6500)}
const steps=[
 ['Первый шаг','Пройди 3 м. WASD или проведи пальцем слева.'],
 ['Спринт','Удерживай Shift на ходу или нажми «Бег».'],
 ['Способность','Пешком нажми R или кнопку класса.'],
 ['Задача команды','Казак ловит касанием. Разбойник может спрятаться в тени, удерживая C.'],
 ['Финиш','Доиграй раунд до конца, чтобы получить XP и монеты.'],
 ['Первая покупка','В меню открой «Дом и гараж». Купи фикус за 65 монет или любой другой предмет.'],
 ['За рулём','Подойди к припаркованной машине, нажми F и проедь 10 м. W — газ, Shift — тормоз.'],
 ['Первая смена','Выбери работу в разделе «Дом и гараж», выполни задание и закончи матч.']
];
const done=i=>!!(profile.guideBits&1<<i),next=()=>steps.findIndex((_,i)=>!done(i));
let focus118=-1,highlight118=null;
function highlight(el){
 if(el===highlight118)return;
 highlight118?.classList.remove('learn118');highlight118=el;
 el?.classList.add('learn118')
}
window.toggleGuide118=()=>{
 if(profile.skip||mutedCoach){profile.skip=false;mutedCoach=false;save();label()}
 else mutedCoach=true;
 lastTip='';refresh=0
};
function mark(i){
 if(done(i))return;
 if(i===focus118)focus118=-1;
 profile.guideBits=(profile.guideBits||0)|1<<i;
 save();lastTip='';label()
}
function label(){
 const n=next();
 $('lessons').textContent=n<0?'Обучение ✓':'Обучение '+steps.filter((_,i)=>done(i)).length+'/'+steps.length;
 $('residence').textContent=n===5&&!profile.skip?'Дом и гараж •':'Дом и гараж'
}
window.guideLabel=label;
window.lessonResult=(ok,paid)=>{
 if(ok)mark(4);if(paid)mark(7);
 if(!profile.skip&&next()>=0)node('div','Дальше · '+steps[next()][0],$('xpReport'))
};
window.coaching=()=>{
 if(!['run','guest'].includes(mode)||!player||player.x<0||rules.kind==='hub'){
 if(mode==='menu'||mode==='result'){mutedCoach=false;focus118=-1}
 highlight(null);coach.hidden=true;return
 }
 if(clock<refresh)return;refresh=clock+.12;
 const p=player;
 if(p.steps>=3)mark(0);
 if(p.dashing)mark(1);
 if(p.talent>0)mark(2);
 if(p.caps||p.saves||p.jobs||p.r&&p.hidden)mark(3);
 if(p.km>=10)mark(6);
 const i=focus118>=0?focus118:next(),job=profile.shift||0;
 const control=i===1?$('dash'):i===2?$('moves').firstElementChild:i===3&&p.r?$('sneak'):i===6?$('actuse'):null;
 const toggle=mutedCoach||profile.skip?'Подсказки':'Скрыть совет';
 if($('guide118').textContent!==toggle)$('guide118').textContent=toggle;
 const driving=p.auto&&!isRider(p);
 const role=p.r?'Зажми C в тени и замри или выполни цель.':'Коснись разбойника в красном, чтобы поймать его.';
 const useGuide=!profile.skip&&i>=0&&i!==5;
 let tip=useGuide?(i===3?role:i===7?life.mission[job]:steps[i][1]):life.mission[job];
 let name=useGuide?'Шаг '+(i+1)+'/8 · '+steps[i][0]:'Смена · '+life.shift[job];
 if(p.caught)tip='Ты в плену. Товарищ может освободить тебя у штаба.';
 else if(p.auto&&useGuide)tip=driving?'W — газ, A/D — руль, Shift — тормоз. Остановись и нажми F.':'Нажми 2, чтобы попросить остановиться. F — выйти.';
 else if(!useGuide||i===7){
 const v=[p.caps,p.saves+p.jobs,Math.floor(p.km||0),seats.reduce((s,id)=>s+(all[id]?.r===p.r?all[id].score:0),0)][job]||0;
 const limit=[2,1,250,400][job];
 tip=job===3&&seats.length<2?'Нужен товарищ в сети':v>=limit?'Доиграй матч · +35 монет':life.mission[job]+' · '+v+'/'+limit
 }

 coach.hidden=mutedCoach||!!overview||document.querySelector('dialog[open]')!==null;
 if(useGuide&&matchMedia('(pointer:coarse)').matches&&p.auto&&!p.caught)tip=driving?'Веди пальцем слева. Для выхода остановись и нажми «Выйти».':'Попроси остановку и нажми «Выйти».';
 if(useGuide&&matchMedia('(pointer:coarse)').matches&&!p.auto&&!p.caught){
 tip=({0:'Проведи пальцем слева, чтобы пройти 3 м. Справа поворачивай камеру.',1:'Двигайся и удерживай «Бег».',2:'Нажми кнопку со звездой, чтобы применить способность.',3:p.r?'Включи тихий шаг в тени и замри или выполни цель.':role,6:'Подойди к машине, нажми «За руль» и проедь 10 м.'})[i]||tip
 }
 if(useGuide&&!p.auto&&!p.caught){
 if(i===0)tip+='  '+Math.floor(p.steps||0)+'/3 м';
 if(i===6)tip+='  '+Math.floor(p.km||0)+'/10 м'
 }
 if(p.caught&&['hide','prop','solo9'].includes(rules.kind))tip='Тебя нашли. Наблюдай за командой до конца раунда.';
 highlight(!coach.hidden&&useGuide&&!p.auto&&!p.caught?control:null);
 const count=steps.filter((_,n)=>done(n)).length;
 const key=name+tip+count;
 if(lastTip!==key){
 $('stepProgress').hidden=!useGuide;
 $('stepProgress').value=count;
 }
 if(lastTip!==key){$('stepNumber').textContent=name;$('stepTip').textContent=tip;lastTip=key}
};
$('skipLesson').onclick=()=>{mutedCoach=true;coach.hidden=true;highlight(null)};
function tutorial(){
 title('Первые шаги · '+steps.filter((_,i)=>done(i)).length+' из 8');
 info('Иди в своём темпе. Действия засчитываются в любом порядке, даже в разных матчах. Крестик скрывает подсказку до конца раунда.');
 btn('Начать за казаков',()=>start(false,'classic'),main,true);
 btn('За разбойников',()=>start(true,'escape'));
 btn(profile.skip?'Включить подсказки':'Пропустить обучение',()=>{profile.skip=!profile.skip;save();draw()});
 btn('Повторить с начала',()=>{profile.guideBits=0;profile.skip=false;save();label();draw()});
 steps.forEach(([name,hint],i)=>{
 const row=node('div',(done(i)?'✓ ':i+1+'. ')+name,main,'steps'+(done(i)?' done':''));
 node('p',hint,row);
 if(!done(i))btn(i===5?'К покупкам':i===7?'Выбрать работу':'Отработать',()=>{
 if(i===5||i===7)return show(i===5?0:2);
 profile.skip=false;mutedCoach=false;save();label();
 start(i===3||i===6,'heist');focus118=i;lastTip='';refresh=0
 },row,i===next())
 })
}
function start(red,kind){
 if(profile.skip){profile.skip=false;save();label()}
 dialog.close();if(net||mode!=='menu')leave();
 setup(red,{...choose(),kind,place:10,diff:0})
}
function transmit(m){if(ws?.readyState===1)ws.send(JSON.stringify(m))}
function stopMic(){
 if(recorder?.state==='recording')recorder.stop();
 stream?.getTracks().forEach(t=>t.stop());stream=null;transmit({type:'mic',on:false})
}
function disconnect(){
 stopMic();const old=ws;ws=null;old?.close();peers=[]
}
function release(){disconnect();view?.close();view=null}
dialog.addEventListener('close',release);
$('estateClose').onclick=()=>dialog.close();
function show(i){
 tab=i;preview=null;disconnect();if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;draw()
}
function scene(p,garage=false){
 canvas.hidden=false;
 view??=window.flatView(canvas,(x,z)=>{
 if(ws)transmit({type:'walk',x,z});else view.people([{x,z}])
 });
 view.build(p,garage);view.people([{x:.7,z:1.6}])
}
function store(k){
 const grid=node('div','',main,'store');
 life.catalogue[k].forEach(([name,cost],i)=>{
 const has=life.owned(profile,k,i),selected=k==='decor'?has&&((profile.placed??63)&1<<i):(profile[k]||0)===i;
 const key=k+i;
 const b=btn(name,()=>{
 if(!has&&preview!==key){
 preview=key;const temp={...profile,items:[...profile.items||[],key],[k]:i};
 if(k==='decor')temp.placed=(profile.placed??63)|1<<i;
 draw();if(!canvas.hidden)scene(temp,tab===1);
 note((canvas.hidden?'Выбрано':'Предпросмотр')+' · '+name+' · '+(cost>profile.coins?'Не хватает '+(cost-profile.coins)+' монет':'Нажми ещё раз для покупки'));return
 }
 if(!life.buy(profile,k,i))return note('Не хватает '+(cost-profile.coins)+' монет');
 if(cost&&!has)mark(5);
 preview=null;save();updateProfile();draw();note(has?'Сохранено':name+' · покупка за '+cost+' монет')
 },grid,selected||preview===key);
 node('span',has?(selected?k==='decor'?'✓ Убрать':'✓ Выбрано':k==='decor'?'Поставить':'Выбрать'):(preview===key?'Купить · ':'')+cost+' 🪙',b);
 if(k==='paint'&&!has&&life.catalogue.paint[i][3]){
 b.disabled=true;b.lastChild.textContent=i===9?'5 командных целей':life.catalogue.paint[i][3]+' м за рулём'
 }
 if(k==='paint'&&i)b.style.borderBottom='5px solid '+life.catalogue.paint[i][2];
 if(tab===1&&k!=='car'&&!profile.car)b.disabled=true
 })
}
function work(){
 info('Выбери одну смену. За выполнение в конце матча получишь 35 монет и 40 XP сверх обычной награды. Неудача ничего не стоит.');
 life.shift.forEach((t,i)=>{
 const row=node('div','',main,'steps');
 btn((profile.shift===i||!profile.shift&&!i?'✓ ':'')+t,()=>{profile.shift=i;save();draw()},row,(profile.shift||0)===i);
 node('p',life.mission[i],row)
 });
 title('Начать смену');
 if(profile.shift===3)btn('Комната друзей',()=>{dialog.close();$('friends').click()},main,true);
 else btn('Играть',()=>start(profile.shift===1,profile.shift===1?'escape':'classic'),main,true);
 info('Водителю подойдёт любая машина. Напарникам нужны очки обоих игроков своей команды. Награда за смену доступна и при поражении.')
}
function pass(){
 const xp=profile.pass===life.season()?profile.passXP||0:0,t=life.tier(xp);
 title('Бесплатный пропуск · '+t+' / 50');
 info('До обновления '+((life.season()+1)*42-life.day())+' дн. • '+(t===50?'Все награды получены':'Ещё '+(420-xp%420)+' XP до следующей награды')+'. Монеты начисляются автоматически. Уровень карьеры и покупки остаются.');
 const grid=node('div','',main,'rungs');
 for(let i=1;i<=50;i++)node('div',(i<=t?'✓ ':'')+i+' · '+life.prize(i)+' 🪙',grid,i<=t?'done':i===t+1?'now':'');
 title('Кубок выходных');
 info('Первая победа в субботу и воскресенье по UTC даёт +80 XP, 40 монет и открывает праздничную расцветку. В лиге соревнуйся за район в открытых матчах.');
 btn('Открыть лигу',()=>{dialog.close();$('season').click();$('tabs').children[5].click()})
}
function draw(){
 main.replaceChildren();$('estateTabs').replaceChildren();note('');
 $('estateTitle').textContent=tabs[tab];
 $('estateFunds').textContent='УРОВЕНЬ '+career.progress(profile).level+'　•　'+profile.coins.toLocaleString('ru')+' МОНЕТ';
 tabs.forEach((label,i)=>btn(label,()=>show(i),$('estateTabs'),i===tab));
 canvas.hidden=true;
 if(tab===0){
 scene(profile);info('Нажми на пол, чтобы пройти по квартире. Для покупки нажми на предмет дважды. Все покупки остаются в коллекции.');
 store('home');title('Мебель и декор');store('decor')
 }else if(tab===1){
 scene(profile,true);info('Выбранная машина заменит первую обычную машину, за руль которой ты сядешь в матче. F у припаркованной машины. Все модели равны по скорости и прочности.');
 store('car');title('Покраска');store('paint');title('Тюнинг');store('kit')
 }else if(tab===2)work();
 else if(tab===3)pass();
 else if(tab===4){
 title('Цвет одежды');store('style');
 for(const [key,label] of [['hair','Причёска'],['face','Лицо'],['shoes','Обувь'],['dance','Движение · G']]){title(label);store(key)}
 btn('Аксессуары',()=>{dialog.close();$('who').click()});
 if(profile.costume)btn('Праздничная расцветка',()=>{profile.style=5;save();updateProfile();draw()});
 info('Цвет команды остаётся заметным. Наряд не влияет на характеристики.')
 }else if(tab===5)visits();
 else tutorial()
}
$('residence').onclick=()=>show(0);$('lessons').onclick=()=>show(6);
$('fromGuide').onclick=()=>{$('guide').close();if(mode==='menu')show(6);else{profile.skip=false;mutedCoach=false;save()}};
label();

function visits(){
 if(!cloud.current()){info('Войди в аккаунт и добавь друга, чтобы ходить друг к другу в гости.');btn('Войти',()=>{dialog.close();cloud.open()});return}
 info('До пяти человек. Открой квартиру и разреши вход другу по логину. Друг вводит твой логин у себя. При выходе хозяина встреча закончится.');
 const login=node('input','');login.placeholder='Логин хозяина';login.maxLength=16;
 btn('Войти',()=>{if(login.value.trim())join(login.value.trim())});
 btn('Открыть мою квартиру',()=>join(''),main,true);
}
window.visitFlat=owner=>{show(5);join(owner)};
function join(owner){
 if(ws)return;
 const s=ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/party');
 let people,mic,record,reason='';
 s.onopen=()=>{if(ws===s)transmit({type:'visit',owner})};
 s.onclose=()=>{if(ws===s){disconnect();draw();note(reason||'Встреча завершена')}};
 s.onmessage=e=>{
 if(ws!==s)return;
 const d=JSON.parse(e.data);
 if(d.type==='error'){reason=d.msg;return}
 if(d.type==='note')note(d.msg);
 if(d.type==='flat'){
 main.replaceChildren();scene(d.room);
 people=info('');
 if(d.host){
 const name=node('input','');name.maxLength=16;name.placeholder='Логин друга';
 btn('Разрешить вход',()=>transmit({type:'allow',name:name.value}))
 }
 btn('Выйти',()=>show(5));
 title('Голосовая связь');
 info('По желанию. Включи связь и удерживай кнопку для коротких реплик до 4 секунд. Слышат только взаимные друзья в этой комнате с включённой связью. Сервер не хранит звук.');
 mic=btn('Включить связь',async()=>{
 if(stream){stopMic();mic.textContent='Включить связь';record.disabled=true;return}
 try{
 if(!window.MediaRecorder||!MediaRecorder.isTypeSupported('audio/webm;codecs=opus'))throw Error();
 const track=await navigator.mediaDevices.getUserMedia({audio:true});
 if(ws!==s){track.getTracks().forEach(t=>t.stop());return}
 stream=track;mic.textContent='Отключить связь';record.disabled=false;transmit({type:'mic',on:true})
 }catch{note('Микрофон недоступен. Проверь разрешение и поддержку WebM.')}
 });
 record=btn('Удерживай, чтобы говорить',()=>{});record.disabled=true;
 record.onpointerdown=ev=>{
 if(!stream||recorder?.state==='recording')return;
 record.setPointerCapture(ev.pointerId);
 const rec=recorder=new MediaRecorder(stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:24000});
 rec.ondataavailable=ev=>{
 if(ws!==s||!stream||ev.data.size>35000)return;
 const reader=new FileReader();reader.onload=()=>{if(ws===s&&stream)transmit({type:'voice',data:reader.result.split(',')[1]})};reader.readAsDataURL(ev.data)
 };
 rec.onstop=()=>record.textContent='Удерживай, чтобы говорить';
 rec.start();record.textContent='Запись…';setTimeout(()=>{if(rec.state==='recording')rec.stop()},4000)
 };
 record.onlostpointercapture=()=>{if(recorder?.state==='recording')recorder.stop()}
 }
 if(d.type==='people'){
 peers=d.people;people.textContent=peers.map(p=>p.name+(p.mic?' ♪':'')).join(' · ');view.people(peers)
 }
 if(d.type==='voice'&&stream){
 const audio=new Audio('data:audio/webm;base64,'+d.data);audio.play().catch(()=>note('Не удалось воспроизвести реплику'))
 }
 }
}
window.addEventListener('pagehide',disconnect);
})();
