// Shared progression rules for guest profiles and account saves.
const career=(()=>{
 const week=()=>Math.floor((Date.now()/86400000+3)/7);
 const fields=['rounds','impact','score','party'];
 const safe=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e9?n:0;
 function stats(p){
 const out={};
 for(const k of ['week','contracts','together',...fields])out[k]=safe(p[k]);
 return out
 }
 function goals(p,w=week()){
 const names=['Сыграй 5 матчей','Поимки, спасения и цели','Набери 1 200 очков','Заверши 3 сетевых матча'];
 return fields.map((key,i)=>{
 const max=[5,8,1200,3][i],value=p.week===w?Math.min(max,safe(p[key])):0;
 return {key,name:names[i],max,value,done:value===max}
 })
 }
 const completed=p=>goals(p,p.week).filter(x=>x.done).length;
 function record(p,me,party,w=week()){
 const s=stats(p);
 if(s.week!==w){s.week=w;for(const k of fields)s[k]=0}
 const before=completed(s);
 s.rounds++;s.score+=me.score;s.impact+=me.jobs+me.caps+me.saves;
 if(party){s.party++;s.together++}
 s.contracts+=completed(s)-before;
 Object.assign(p,s)
 }
 // Count a threshold crossed on two devices only once.
 function merge(next,base,local){
 const a=stats(next),b=stats(base),c=stats(local);
 const w=Math.max(a.week,c.week);
 const bank=p=>p.contracts-completed(p);
 const merged={week:w,together:a.together+c.together-b.together};
 for(const k of fields)merged[k]=(a.week===w?a[k]:0)+(c.week===w?c[k]:0)-(b.week===w?b[k]:0);
 merged.contracts=Math.max(bank(a),bank(c))+completed(merged);
 Object.assign(next,merged)
 }
 function progress(p){
 const xp=Number.isSafeInteger(p.xp)?p.xp:p.points+50*p.games+75*p.wins+30*(p.caps+p.jobs+p.saves)+40*safe(p.together)+150*safe(p.contracts);
 const first=Math.max(5,safe(p.baseLevel)||1+Math.floor(xp/600));
 let level=Math.min(first,1+Math.floor(xp/600)),left=xp-(level-1)*600;
 let cost=600;
 while(level>=first&&level<first+30&&left>=cost){left-=cost;level++;cost+=60}
 if(left>=cost){level+=Math.floor(left/cost);left%=cost}
 const rank=['Новичок','Дворовый','Хитрец','Следопыт','Мастер побега','Гроза района','Легенда двора','Король города'][[5,10,20,35,50,75,99,Infinity].findIndex(v=>v>=level)];
 return {xp,level,rank,cost,rest:cost-left}
 }
 function rewards(p){
 const {level}=progress(p);
 return [
 [4,'Пульс','Уровень',level,2],
 [5,'Перехват','Поимки',p.caps,10],
 [6,'Полярная звезда','Спасения и цели',p.saves+p.jobs,8],
 [7,'Корона города','Уровень',level,15]
 ].map(([id,name,label,value,max])=>({id,name,label,value:Math.min(value,max),max,done:value>=max}))
 }
 return {stats,week,goals,progress,record,merge,rewards}
})();
if(typeof module!=='undefined')module.exports=career;
