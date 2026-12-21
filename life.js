// Shared catalogue. Purchases are permanent, with no resale, rentals or loot boxes.
const life=(()=>{
 const catalogue={
 home:[['Комната',0],['Студия',260],['Лофт',2400],['Дом у парка',7600],['Пентхаус',18400]],
 car:[['Городской транспорт',0],['Седан',480,0],['Такси',1300,1],['Универсал',2900,2],['Фургон',5200,6],['Гран Тур',11200,5],['Внедорожник',9200,3],['Пикап',7400,4]],
 decor:[['Диван',90],['Фикус',65],['Проигрыватель',210],['Картина',180],['Аквариум',690],['Рояль',1850]],
 paint:[['Заводская',0],['Бирюза',135,'#10b899'],['Янтарь',220,'#ff9312'],['Аметист',510,'#7437cf'],['Полночь',980,'#26324b'],['Золото',3100,'#dfad49'],['Ледник',0,'#86d9fa',2000],['Коралл',0,'#ff535c',6000],['Северное сияние',0,'#50eeb1',14000],['Команда',0,'#b893ff',5]],
 kit:[['Стандарт',0],['Спойлер',350],['Неон',920]],
 hair:[['Своя причёска',0],['Кудри',230],['Пучок',370]],
 face:[['Без грима',0],['Полосы',145],['Борода',260]],
 shoes:[['Белые',0],['Синие',195],['Алые',230],['Лайм',430]],
 dance:[['Танец',0],['Волна',360],['Прыжки',575]],
 style:[['Классика',0],['Графит',180],['Мята',340],['Малина',710],['Чемпион',2600]]
 };
 const shift=['Патруль','Помощник','Водитель','Напарники'];
 const mission=['Две поимки','Спаси игрока или выполни цель','Проедь 250 м за рулём','Вместе с союзником заработай 400 очков в сети'];
 const day=()=>Math.floor(Date.now()/86400000);
 const season=()=>Math.floor(day()/42);
 const weekend=()=>[0,6].includes(new Date(Date.now()).getUTCDay());
 const num=x=>Number.isSafeInteger(x)&&x>=0&&x<=1e9?x:0;
 const keys=Object.keys(catalogue),goods=keys.flatMap(k=>catalogue[k].map((a,i)=>[k+i,a[1]])).filter(a=>a[1]);
 const rewards=['face1','paint1','shoes1','style1','hair1','dance1','paint2','style2','hair2','shoes2'];
 function note(p,n,name){p.ledger=[(n>=0?'+':'')+n+' · '+name,...p.ledger||[]].slice(0,12)}
 const owned=(p,k,i)=>num(p['rep'+rewards.indexOf(k+i)])>=100?true:k==='paint'&&catalogue.paint[i]?.[3]?num(i===9?p.coop125:p.roadXP)>=catalogue.paint[i][3]:!!catalogue[k]?.[i]&&(!catalogue[k][i][1]||p.items?.includes(k+i));
 // Same three tasks for everyone on a given UTC date. Keep reward flags stable.
 function missions(date){
 const pool=[['Пройди 35 м пешком',m=>m.steps>=35],['Набери 150 очков',m=>m.score>=150],
 ['Выполни цель, спаси или поймай',m=>m.jobs+m.caps+m.saves>0],['Проедь 40 м',m=>m.km>=40],
 ['Набери 200 очков',m=>m.score>=200],['Пройди 60 м пешком',m=>m.steps>=60]];
 let seed=(date^0x9e3779b9)>>>0;
 for(let i=pool.length-1;i;i--){
 seed=(Math.imul(seed,1664525)+1013904223)>>>0;
 const j=seed%(i+1);[pool[i],pool[j]]=[pool[j],pool[i]]
 }
 return [['Заверши матч',()=>true],...pool.slice(0,2)]
 }
 const tracks=[...Array.from({length:7},(_,i)=>'rides'+(i+1)),...Array.from({length:10},(_,i)=>'rep'+i),'hero0','hero1','hero2','roadXP','coop125'];
 function read(p){
 const s={actor:[1,2].includes(p.actor)?p.actor:0,items:goods.map(x=>x[0]).filter(k=>Array.isArray(p.items)&&p.items.includes(k))};
 s.ledger=Array.isArray(p.ledger)?p.ledger.filter(x=>typeof x==='string'&&x.length<=64).slice(0,12):[];
 for(let i=0;i<10;i++)s['rep'+i]=num(p['rep'+i]);
 s.coop125=num(p.coop125);s.roadXP=num(p.roadXP);
 for(const k of keys)s[k]=owned(s,k,p[k])&&Number.isInteger(p[k])?p[k]:0;
 for(const k of [...tracks,'shift','pass','passXP','guideBits','winsDay','festival','costume'])s[k]=num(p[k]);
 s.finds=num(p.finds)&1023;s.title130=num(p.title130)%5;s.record130=num(p.record130);
 s.best125=num(p.best125);s.stars125=num(p.stars125)&15;
 if(Number.isSafeInteger(p.xp))s.xp=num(p.xp);
 if(p.baseLevel)s.baseLevel=num(p.baseLevel);
 s.shift%=4;s.skip=!!p.skip;s.guideBits&=255;
 s.placed=(p.placed==null?63:num(p.placed))&63;
 s.costume%=4;if(s.costume&&p.style===5)s.style=5;
 return s
 }
 function buy(p,k,i){
 if(!keys.includes(k)||!Number.isInteger(i)||!catalogue[k][i])return false;
 if(k==='paint'&&catalogue.paint[i][3]&&!owned(p,k,i))return false;
 if(!owned(p,k,i)){
 const price=catalogue[k][i][1];if(p.coins<price)return false;
 p.coins-=price;note(p,-price,catalogue[k][i][0]);p.items=[...p.items||[],k+i];
 if(k==='decor')p.placed=(p.placed??63)|1<<i
 }else if(k==='decor')p.placed=(p.placed??63)^1<<i;
 if(k!=='decor')p[k]=i;
 return true
 }
 const tier=x=>Math.min(50,Math.floor(x/420));
 const prize=n=>n%10===0?150:n%5===0?75:20;
 function passCoins(x){let sum=0;for(let i=1;i<=tier(x);i++)sum+=prize(i);return sum}
 function reward(p,me,won,party,team,diff,extra){
 const actions=me.caps+me.saves+me.jobs,job=p.shift||0;
 const achieved=[me.caps>=2,me.saves+me.jobs>0,me.km>=250,party&&team>=400][job];
 const paid=achieved?35:0,first=won&&p.winsDay!==day();
 const hard=diff===2&&me.score>0?25:0;
 const event=weekend()&&won&&p.festival!==day();
 const errands=Math.min(2,num(me.errands));
 const xp=50+errands*60+Math.min(600,me.score)+(won?75:0)+30*Math.min(actions,6)+(party?40:0)+extra+hard+(first?60:0)+(achieved?40:0)+(event?80:0);
 if(first)p.winsDay=day();
 if(event){p.festival=day();p.costume=1}
 const prev=p.pass===season()?p.passXP||0:0;
 p.pass=season();p.passXP=Math.min(21000,prev+xp);
 const pass=passCoins(p.passXP)-passCoins(prev);
 const coins=30*errands+(won?40:15)+Math.min(55,Math.floor(me.score/12))+paid+pass+(first?20:0)+(hard?10:0)+(event?40:0);
 return {coins,xp,paid,pass,hard,first,event,extra,actions,party,won,job}
 }
 function merge(n,b,l,rank){
 const a=read(n),base=read(b),local=read(l);
 const xp=p=>rank.progress(p).xp;
 for(const k of tracks)a[k]+=Math.max(0,local[k]-base[k]);
 a.record130=Math.max(a.record130,local.record130);
 if(JSON.stringify(local.ledger)!==JSON.stringify(base.ledger))a.ledger=local.ledger;
 a.finds|=local.finds;if(local.title130!==base.title130)a.title130=local.title130;
 a.best125=Math.max(a.best125,local.best125);a.stars125|=local.stars125;
 a.baseLevel=a.baseLevel||local.baseLevel||rank.progress(b).level;
 // If the devices reached the same weekly or daily goal, keep the match
 // rewards but pay the goal once. New combined thresholds also count.
 const combined={...n};rank.merge(combined,b,l);
 const goalDelta=combined.contracts-((n.contracts||0)+(l.contracts||0)-(b.contracts||0));
 let bonus=goalDelta*150,balance=n.coins+l.coins-b.coins;
 for(const [k,coins,points] of [['winsDay',20,60],['festival',40,80]]){
 if(a[k]===local[k]&&a[k]>base[k]){balance-=coins;bonus-=points}
 a[k]=Math.max(a[k],local[k])
 }
 const date=Math.max(n.today||0,l.today||0);
 const flags=p=>p.today===date?p.streak||0:0;
 const count=x=>(x&1)+((x>>1)&1)+((x>>2)&1);
 const flagsNew=flags(n)|flags(l);
 balance+=30*(count(flagsNew)-count(flags(n))-count(flags(l))+count(flags(b)));
 n.today=date;n.streak=flagsNew;n.daily=count(flagsNew);
 a.xp=Math.max(xp(n),xp(l),xp(n)+xp(l)-xp(b)+bonus);
 const current=Math.max(a.pass,local.pass),active=s=>s.pass===current?s.passXP:0;
 const next=Math.min(21000,Math.max(active(a),active(local),active(a)+active(local)-active(base)+bonus));
 balance+=passCoins(next)-passCoins(active(a))-passCoins(active(local))+passCoins(active(base));
 a.pass=current;a.passXP=next;
 // Restore the cost of local purchases before replaying them against the latest wallet.
 for(const [key,cost] of goods)if(local.items.includes(key)&&!base.items.includes(key))balance+=cost;
 for(const [key,cost] of goods)if(local.items.includes(key)&&!a.items.includes(key)&&!base.items.includes(key)){
 if(balance>=cost){balance-=cost;a.items.push(key)}
 }
 for(const k of [...keys,'actor','placed','shift','skip'])if(local[k]!==base[k])a[k]=local[k];
 a.costume=Math.max(a.costume,local.costume);a.guideBits|=local.guideBits;
 n.coins=Math.max(0,balance);Object.assign(n,read(a))
 }
 function validSave(old,next,rank){
 if(!Array.isArray(next.items))return !Array.isArray(old.items);
 const p=read(next),b=read(old),rounds=num(next.games)-num(old.games);
 if(rounds<0||b.items.some(k=>!p.items.includes(k)))return false;
 const cost=goods.reduce((sum,[k,v])=>sum+(p.items.includes(k)&&!b.items.includes(k)?v:0),0);
 const earned=num(next.coins)+cost-num(old.coins);
 return earned<=rounds*610&&rank.progress(next).xp<=rank.progress(old).xp+rounds*1900
 }

 function loadout(p){
 const car=catalogue.car[p.car||0]?.[2];
 return {actor:[1,2].includes(p.actor)?p.actor:0,model:car??-1,paint:catalogue.paint[p.paint||0]?.[2]||'',kit:p.kit||0,style:p.style||0,hair:p.hair||0,face:p.face||0,shoes:p.shoes||0,dance:p.dance||0}
 }
 return {rewards,note,missions,validSave,catalogue,shift,mission,day,season,weekend,owned,read,buy,loadout,reward,merge,tier,prize,passCoins}
})();
if(typeof module!=='undefined')module.exports=life;
