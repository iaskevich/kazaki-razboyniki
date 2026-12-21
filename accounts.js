// Профиль гостя остаётся на устройстве. У аккаунта есть отдельная версия сохранения.
const cloud=(()=>{
 const local=['127.0.0.1','localhost','kazaki-razboiniki.com'].includes(location.hostname)&&location.protocol!=='file:';
 let user=null,register=false,dirty=false,saving=false,contacts=[],stamp='',saved='',pending=false;

 const note=s=>{$('clubStatus').textContent=s};
 const hint=s=>{$('syncHint').textContent=s;$('syncHint').hidden=!s};
 async function api(op,data){
 if(op==='social')op+='?state='+(localStorage.getItem('private124')==='1'?'private':mode);
 const r=await fetch('/api/'+op,{method:data?'POST':'GET',headers:data?{'Content-Type':'application/json'}:{},body:data?JSON.stringify(data):undefined,signal:AbortSignal.timeout(12000),cache:'no-store',keepalive:op==='save'});
 const body=await r.json().catch(()=>({}));
 if(!r.ok)throw Object.assign(Error(body.error||'Не удалось связаться с сервером'),{status:r.status});
 return body
 }
 function label(){
 const count=contacts.filter(x=>x.visit||x.code||x.status==='received').length;
 $('account').textContent=user?'Друзья'+(count?' · '+count:''):'Войти';
 const friends=document.querySelector('#dock121 button:nth-child(3)');
 if(friends)friends.textContent=user?(count?'Зовут · '+count:'В сети · '+contacts.filter(x=>x.online).length):'Друзья';
 $('entry').hidden=!!user;$('community').hidden=!user;
 $('inviteFriends').hidden=!user||!net?.host;
 $('nick').disabled=!!user;
 $('storage').textContent=user?'Прогресс сохраняется в аккаунте @'+user.name:'Прогресс хранится в этом браузере.';
 if(user){
 $('handle').textContent='@'+user.name;
 $('savedState').textContent=saved+' · '+profile.games+' игр · '+profile.wins+' побед';
 $('settings').hidden=!!net
 }
 }
 function apply(u){
 user=u;profile=structuredClone(u.profile);dirty=false;saved='Сохранено';updateProfile();label();hint('');
 $('password').value='';$('confirmPass').value='';note('')
 }
 function merge(latest){
 const next=structuredClone(latest),base=user.profile;
 life.merge(next,base,profile,career);
 for(const k of ['games','wins','points','caps','saves','jobs'])next[k]=Math.max(0,latest[k]+profile[k]-base[k]);
 for(const k of ['look','tint','boost','sound','job','chapter','history'])if(profile[k]!==base[k])next[k]=profile[k];
 for(const k of ['owned','medals'])next[k]=[...new Set([...latest[k],...profile[k]])];
 career.merge(next,base,profile);
 return next
 }
 async function flush(){
 if(!user||saving||!dirty)return;
 saving=true;saved='Сохраняем…';label();
 try{
 while(dirty){
 const snapshot=structuredClone(profile);dirty=false;
 try{
 const r=await api('save',{profile:snapshot,rev:user.rev,id:user.id});
 user.rev=r.rev;user.profile=snapshot
 }catch(e){
 dirty=true;
 if(e.status!==409)throw e;
 const newer=await api('me');
 if(newer.id!==user.id)throw Error('Аккаунт сменился в другой вкладке');
 profile=merge(newer.profile);user=newer;updateProfile()
 }
 }
 saved='Сохранено';hint('')
 }catch(e){dirty=true;saved='Не сохранено';hint('Прогресс не сохранён. Проверь подключение и аккаунт. Не закрывай вкладку.')}
 finally{saving=false;label()}
 }
 function saveNow(){
 if(!user){try{localStorage.setItem('yard3',JSON.stringify(profile))}catch{}return}
 dirty=true;flush()
 }
 function entry(){
 $('entryTitle').textContent=register?'Новый аккаунт':'Вход в игру';
 $('entryHelp').textContent=register?'Перенесём прогресс гостя. Логин виден друзьям. Используй 3–16 букв, цифр или _. Сохрани пароль — восстановления по почте пока нет.':'Войди, чтобы продолжить на другом устройстве и пригласить друзей.';
 $('password').autocomplete=register?'new-password':'current-password';
 $('submitUser').textContent=register?'Создать аккаунт':'Войти';
 $('toggleUser').textContent=register?'Уже есть аккаунт':'Создать аккаунт';
 note('')
 }
 function btn(row,text,action){
 const b=document.createElement('button');b.textContent=text;b.onclick=()=>run(action);row.append(b)
 }
 async function run(fn){
 if(pending)return;
 pending=true;note('');
 try{await fn()}catch(e){note(e.message||'Попробуй ещё раз')}finally{pending=false}
 }
 function paint(){
 const box=$('contacts');box.replaceChildren();
 if(!contacts.length){const p=document.createElement('p');p.textContent='Назови другу свой логин или введи его логин выше.';box.append(p)}
 const private124=localStorage.getItem('private124')==='1';
 btn(box,private124?'Показывать статус':'Скрыть статус',async()=>{
 localStorage.setItem('private124',private124?'0':'1');stamp='';await social()
 });
 if(recent.length){
 const h=document.createElement('h3');h.textContent='Недавние игроки';box.append(h);
 for(const name of recent)btn(box,'+ @'+name,()=>social('request',{name}))
 }
 const group=contacts.filter(x=>x.squad),inRoom=net?.host&&mode==='lobby';
 $('groupCount').textContent='Моя группа · '+group.length+'/9   ·   В сети '+group.filter(x=>x.online).length;
 $('groupTip').textContent=!group.length?'Добавь друзей в группу, чтобы приглашать всех сразу.':inRoom?'Приглашение действует 2 минуты.':'Создай комнату и нажми «Позвать друзей», чтобы пригласить группу.';
 $('inviteSquad').hidden=!group.length||!inRoom;
 const priority=x=>x.code||x.visit?8:x.status==='received'?5:(x.squad?2:0)+(x.online?1:0);
 for(const x of [...contacts].sort((a,b)=>priority(b)-priority(a))){
 const row=document.createElement('div');row.className='contact';
 const title=document.createElement('span'),line=document.createElement('small');title.textContent='@'+x.name;
 line.textContent=x.visit?'Зовёт в гости':x.code?'Приглашает в игру':x.status==='received'?'Входящая заявка':x.status==='sent'?'Заявка отправлена':x.muted?'Связь ограничена':x.online?'● '+({menu:'В меню',lobby:'В комнате',city:'В городе',guest:'В матче',run:'В матче',result:'Итоги'}[x.state]||'В сети'):'Не в сети';
 if(x.online||x.code)line.style.color='#77f3ca';title.append(line);row.append(title);
 const act=op=>social(op,{name:x.name});
 if(x.status==='friend'){
 btn(row,x.muted?'Разблокировать':'Блокировать',async()=>{
 await api('town',{cmd:x.muted?'allow':'block',who:x.name});await social()
 });
 }
 if(x.status==='friend'&&!x.muted){
 row.classList.toggle('inSquad',!!x.squad);
 btn(row,x.squad?'✓ В группе':'+ В группу',()=>social('squad',{name:x.name,add:!x.squad}));
 row.lastChild.setAttribute('aria-pressed',String(!!x.squad))
 }
 if(x.status==='received')btn(row,'Принять',()=>act('accept'));
 if(x.visit&&!net)btn(row,'В гости',()=>{$('club').close();window.visitFlat(x.name)});
 if(x.code&&!net){
 btn(row,'Играть',async()=>{await act('dismiss');$('club').close();connect(x.code)});
 btn(row,'Позже',()=>act('dismiss'))
 }
 if(!x.muted&&x.status==='friend'&&net?.host&&mode==='lobby')btn(row,'Позвать',async()=>{
 await social('invite',{name:x.name,code:$('link').value.split('#')[1]});note('Приглашение для @'+x.name+' действует 2 минуты')
 });
 if(!x.code||net)btn(row,x.status==='sent'?'Отменить':x.status==='received'?'Отклонить':'Убрать',async()=>{
 if(x.status!=='friend'||confirm('Убрать @'+x.name+' из друзей?'))await act('remove')
 });
 box.append(row)
 }
 }
 let seq=0,recent=[];
 async function social(op='social',body){
 if(!user)return;
 const n=++seq,r=await api(op,body?{...body,id:user.id}:undefined);
 if(r.id!==user.id)throw Error('Аккаунт сменился. Обнови страницу');
 if(n!==seq)return;
 const key=JSON.stringify([r.list,r.recent,mode,net?.host]);recent=r.recent||[];
 if(key!==stamp){
 const old=contacts;contacts=r.list;stamp=key;label();paint();
 if(!dirty&&!$('club').open&&mode==='menu'&&contacts.some(x=>x.code&&!old.some(y=>y.code===x.code))){
 hint('Новое приглашение в разделе «Друзья»');setTimeout(()=>{if(!dirty)hint('')},5000)
 }
 }
 }
 function open(){
 if(!local){location.href='https://kazaki-razboiniki.com/'+location.hash;return}
 label();entry();$('club').showModal();if(user){paint();run(()=>social())}
 }
 $('inviteSquad').onclick=()=>run(async()=>{
 if(mode!=='lobby'||!net?.host)return;
 const {count}=await api('inviteSquad',{id:user.id,code:$('link').value.split('#')[1]});
 note('Приглашения отправлены · '+count+' · действуют 2 минуты')
 });
 $('account').onclick=$('inviteFriends').onclick=open;
 $('toggleUser').onclick=()=>{register=!register;entry()};
 $('club').onclose=()=>{$('password').value=$('confirmPass').value=''};
 $('credentials').onsubmit=e=>{
 e.preventDefault();run(async()=>{
 const u=await api(register?'register':'login',{name:$('username').value.trim(),password:$('password').value,profile:register?profile:undefined});
 apply(u);await social();note(register?'Аккаунт создан. Прогресс перенесён.':'Вход выполнен')
 })
 };
 $('addFriend').onsubmit=e=>{e.preventDefault();run(async()=>{await social('request',{name:$('friendName').value.trim()});$('friendName').value='';note('Заявка отправлена')})};
 async function end(remove){
 if(dirty||saving)throw Error('Дождись сохранения');
 await api(remove?'delete':'logout',remove?{password:$('confirmPass').value}:{});
 location.reload()
 }
 $('logout').onclick=()=>run(()=>end(false));
 $('destroy').onsubmit=e=>{e.preventDefault();run(()=>end(true))};
 async function refresh(){
 if(!user)return;
 if(dirty)flush();
 if(!pending)try{await social()}catch(e){if(e.status===401||e.message.startsWith('Аккаунт сменился'))hint('Сеанс завершён. Обнови страницу и войди снова.')}
 }
 label();
 if(local){
 $('account').disabled=true;$('pick').inert=true;$('topTools').inert=true;
 api('me').then(u=>{if(u.id){apply(u);refresh()}}).catch(()=>hint('Нет связи с аккаунтами. Доступен гостевой режим.')).finally(()=>{
 $('account').disabled=false;$('pick').inert=$('topTools').inert=false
 });
 setInterval(refresh,9000);window.addEventListener('online',refresh);
 window.addEventListener('beforeunload',e=>{if(dirty||saving){e.preventDefault();e.returnValue=true}})
 }
 return {saveNow,label,current:()=>user?.name,town:body=>api('town',body),open}
})();
