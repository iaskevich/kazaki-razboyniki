// Generated from the shared game rules by server/build-engine.py
module.exports=function(plan,members,send,onEnd){
const life=require('../life.js');
const S=48,c={},bg={},net={id:0,host:true},seats=[...members.keys()],profile={},$=()=>({replaceChildren(){}}),activeGame=()=>true,hud=()=>{},input=()=>({x:0,y:0});
let yaw=0,elapsedServer=0,lastStep,lastBeat,radioLines=[],sent=-100;
const original=[
'T..B..T.....T..B..T',
'..HHH...ff....HHH..',
'B.HHH.T....TB.HHH.B',
'......T..B..T......',
'.ff.B...f.f...B.ff.',
'T.................T',
'.ff.B...f.f...B.ff.',
'......T..B..T......',
'B.HHH.TB...T..HHH.B',
'..HHH....ff...HHH..',
'T..B..T.....T..B..T'].join('');
let atlas=null,mall=false,stairs=new Map(),reverseStairs=new Map();
const deckOf=n=>mall&&n>=W*H?1:0;
const X=n=>n%W*S+24,Y=n=>Math.floor(n/W%H)*S+24,cell=p=>(p.deck||0)*W*H+Math.floor(p.y/S)*W+Math.floor(p.x/S),walk=n=>'.B0123P'.includes(map[n]||'!');
const sizes={metro:[80,80],capital:[120,120],region:[200,200],small:[27,17],medium:[35,23],large:[45,29],classic:[19,11]};
let W=19,H=11,base=104,map=original,floor=[],graph={},paths={},mask,spawns=[],cols=[],rows=[];
const jpos={x:456,y:264};
let planKey='',planName='classic';

// Создаём одинаковую планировку у всех игроков. Каждый новый барьер проверяем обходом графа.
function generate(w,h,key){
 let state=key>>>0;
 function random(n){state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(state*n/4294967296)}
 const cells=new Array(w*h).fill('.'),center=(w*h-1)/2;
 const starts=[w+1,(h-1)*w-2,(h-2)*w+1];
 const locked=new Set(starts);
 for(let x=-2;x<=2;x++)for(let y=-1;y<=1;y++)locked.add(center+x+y*w);
 for(let i of starts){locked.add(i-w);locked.add(i+w);locked.add(i+1);locked.add(i-1)}
 function connected(){
 let open=0;
 for(const t of cells)if(t==='.')open++;
 const queue=[center],visited=new Set(queue);
 for(const n of queue){
 let exits=0;
 for(let m of [n-1,n+1,n-w,n+w]){
 if(cells[m]!=='.'||Math.abs(n%w-m%w)>1)continue;
 exits++;if(!visited.has(m)){visited.add(m);queue.push(m)}
 }
 if(!exits||exits===1&&locked.has(n))return false
 }
 return queue.length===open
 }
 function place(t,count,dx,dy){
 let placed=0;
 for(let attempt=0;attempt<380&&placed<count;attempt++){
 const pad=t==='H'?1:0,x=pad+random(w-dx+1-2*pad),y=pad+random(h-dy+1-2*pad);
 let ids=[];
 for(let v=0;v<dy;v++)for(let u=0;u<dx;u++)ids.push((y+v)*w+x+u);
 if(ids.some(i=>cells[i]!=='.'||locked.has(i)))continue;
 if(t==='H'&&ids.some(i=>[i-w,i+w,i-1,i+1].some(m=>cells[m]==='H')))continue;
 for(let n of ids)cells[n]=t;
 if(t!=='B'&&!connected()){for(let n of ids)cells[n]='.';continue}
 placed++;
 }
 }
 place('H',Math.round(w*h/[68,91,156,53,60,110,52,58,122,80][rules.place]),3,2);
 place('T',Math.round(w*h*[.056,.068,.088,.035,.04,.065,.02,.025,.1,.025][rules.place]),1,1);
 place('f',Math.round(w*h*.025),2,1);
 place('f',Math.round(w*h*.022),1,1);
 place('B',Math.round(w*h*.061),1,1);
 cells[starts[0]]='B';
 return cells.join('')
}
function loadPlan(plan){
 if(!plan||!Object.hasOwn(sizes,plan.size)||!Number.isInteger(plan.key))plan={size:'classic',key:0};
 const name=plan.size,id=name+'-'+(plan.key>>>0)+'-'+rules.place+'-'+rules.weather+'-'+rules.kind+'-'+(rules.base||0);
 if(id===planKey&&!rules.custom&&!planKey.includes('edit'))return;
 planKey=id+(rules.custom?'edit':'');planName=name;atlas=null;[W,H]=rules.place===10?[129,93]:sizes[name];base=Math.floor(H/2)*W+Math.floor(W/2);
 map=rules.place===10?buildAtlas(plan.key):rules.custom?.length===W*H?rules.custom:W>=27||[4,7,9].includes(rules.place)?buildCity(W,H,plan.key):name==='classic'?original:generate(W,H,plan.key);
 mall=map.length===2*W*H;
 c.width=W*S;c.height=H*S;
 jpos.x=c.width/2;jpos.y=c.height/2;
 spawns=[base-1,base+1,W+1,(H-1)*W-2,(H-2)*W+1];
 if(name==='classic')spawns[4]=153;
 rows=[0,(H-1)/2-2,(H-1)/2,(H-1)/2+2,H-1];
 cols=[1,Math.round(W*.26),(W-1)/2,W-1-Math.round(W*.26),W-2];
 if(H>12){for(let i=2;i<H;i+=4)rows.push(i);for(let i=3;i<W;i+=5)cols.push(i)}
 floor=[...map].map((_,i)=>i).filter(walk);graph={};paths={};
 stairs=new Map();reverseStairs=new Map();
 const area=W*H;
 for(const n of floor){
 graph[n]=[n-W,n+W,n-1,n+1].filter(m=>walk(m)&&Math.abs(X(n)-X(m))<=S&&deckOf(n)===deckOf(m));
 if(atlas?.gates.has(n))graph[n].push(atlas.gates.get(n));
 if(!mall)continue;
 const dy=n<area?-W:W;
 if(map[n+dy]!== (n<area?'U':'V'))continue;
 const dest=n+4*dy+(n<area?area:-area);
 if(!walk(dest))throw Error('Нет выхода с эскалатора');
 stairs.set(n,dest);reverseStairs.set(dest,n);graph[n].push(dest)
 }
 indexTrees(plan.key);
 if(W>=80||mall)paths=pathCache();else for(const n of floor){const q=[n],d=paths[n]=new Uint16Array(W*H);d.fill(65535);d[n]=0;for(const m of q)for(const u of graph[m])if(d[u]===65535){d[u]=d[m]+1;q.push(u)}}

}
let seed=100;function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
const dist=(a,b)=>mall&&(a.deck||0)!==(b.deck||0)?Infinity:Math.hypot(a.x-b.x,a.y-b.y);
let mode,red,player,all,cops,gang,time,secret,reveal,energy,marks,keys={},pointer,notice,clock=0;
function inShade(p){return map[cell(p)]==='B'||((W>=80||rules.public)?map[cell(p)-1]==='H':mask[4*(Math.floor(p.x)+c.width*Math.floor(p.y))+3]>120)}
function clearView(a,b){
 if(mall&&a.deck!==b.deck&&dist(a,b)===Infinity)return false;
 const steps=Math.ceil(dist(a,b)/6);
 for(let j=1;j<steps;j++){
 const x=a.x+(b.x-a.x)*j/steps,y=a.y+(b.y-a.y)*j/steps,n=cell({x,y});
 if('HLWKMRrUV#'.includes(map[n]||'!')||(map[n]==='T'&&Math.hypot(X(n)-x,Y(n)-y)<10))return false
 }
 return true
}

function move(p,x,y,s){
 const len=Math.hypot(x,y);if(!len||!s)return;
 const deck=(p.deck||0)*W*H;
 function open(a,b,cx,cy){
 const n=deck+Math.floor(b/S)*W+Math.floor(a/S);
 if(map[n]==='H'){
 // Round the player's footprint at exterior building corners.
 const dx=Math.max(0,Math.abs(cx-X(n))-S/2),dy=Math.max(0,Math.abs(cy-Y(n))-S/2);
 return dx*dx+dy*dy>=100
 }
 return walk(n)||treeExit.has(n)
 }
 function ok(a,b){
 return a>=12&&a<=c.width-12&&b>=14&&b<=c.height-12&&
 open(a-10,b-10,a,b)&&open(a+10,b-10,a,b)&&open(a-10,b+10,a,b)&&open(a+10,b+10,a,b)
 }
 // 16 units/m. A 24 cm trunk and 32 cm player fit inside a 9-unit radius.
 // Substeps prevent fast riders crossing the trunk between samples.
 const count=Math.ceil(Math.abs(s)/6),dx=x*s/len/count,dy=y*s/len/count;
 for(let i=0;i<count;i++){
 let a=p.x,b=p.y;
 if(ok(a+dx,b))a+=dx;
 if(ok(a,b+dy))b+=dy;
 const n=deck+Math.floor(b/S)*W+Math.floor(a/S);
 if(treeExit.has(n)){
 const u=a-X(n),v=b-Y(n),r=Math.hypot(u,v);
 if(r<9){
 // Project outward, keeping the tangential component of an oblique approach.
 if(!r)break;
 a=X(n)+9*u/r;b=Y(n)+9*v/r;
 if(!ok(a,b))break
 }
 }
 p.x=a;p.y=b
 }
 if(x)p.dir=Math.sign(x);p.step+=s*.18
}

// Keep spawn points and path nodes off trunks. Trees share the T symbol with
// solid indoor furniture, the fountain and several outdoor street props.
const treeExit=new Map();
function indexTrees(key){
 treeExit.clear();
 const trees=new Set(),queue=[];
 const sectors=atlas?.sectors||[{x:0,y:0,w:W,h:H,place:rules.place,data:map}];
 for(const sector of sectors){
 const {place,x,y,w,h,data}=sector;
 if([4,6,7,9].includes(place))continue;
 for(let i=0;i<w*h;i++){
 if(data[i]!=='T'||i===sector.fountain)continue;
 if((place===3||place===5)&&W>=27){
 const k=Math.imul(i^key,0x45d9f3b);
 if(((k^(k>>>16))>>>0)%10007/10007>=1/3)continue
 }
 const n=(y+Math.floor(i/w))*W+x+i%w;
 if(map[n]==='T')trees.add(n)
 }
 }
 // Multi-source flood through neighbouring trees lets a replacement bot
 // return to its normal route if a player disconnects in a grove.
 for(const n of trees){
 for(const m of [n-1,n+1,n-W,n+W])if(walk(m)&&Math.abs(X(n)-X(m))<=S){
 treeExit.set(n,m);queue.push(n);break
 }
 }
 for(const n of queue)for(const m of [n-1,n+1,n-W,n+W]){
 if(trees.has(m)&&!treeExit.has(m)&&Math.abs(X(n)-X(m))<=S){
 treeExit.set(m,n);queue.push(m)
 }
 }
}

const blueIds=[0,1,5,6,7],redIds=[2,3,4,8,9],isRed=i=>redIds.includes(i);
const modes={
 hub:['Город','Подойди к вывеске и нажми F. Танец — G, транспорт — V.'],
 prop:['Маскировка','Замри на секунду, чтобы превратиться в ящик. Казаки проверяют предметы касанием.'],
 solo9:['Один против девяти','Единственный ловец быстрее бегает. Поймай всех до конца раунда.'],
 mole:['Предатель','Тайный сообщник каждые 12 с выдаёт позицию товарища. На 32-й секунде разбойники голосуют.'],
 vault:['Большое дело','Вскрывай сейфы по порядку, задержись у каждого на 2 с и отнеси добычу в тайник.'],
 classic:['Классика','Поймайте всех или удерживайте пленника 36 секунд. Разбойники спасают друзей у штаба.'],
 night:['Ночная охота','В темноте ищите лучи фонарей. У щитка можно выключить или вернуть свет. Победа по правилам классики.'],
 heist:['Ограбление','Неси кристаллы ◆ в тайник ★. Для захвата и доставки задержись у цели на 2 с. Казаки мешают доставке.'],
 escape:['Побег','Стой у ключа (К) 2 с. Собери три ключа и удерживай ворота (→) 5 с. Казаки охраняют выход.'],
 hide:['Прятки','Разбойникам даётся 30 секунд на укрытие. Спасений нет. Найдите всех до конца раунда.'],
 virus:['Заражение','Пойманные переходят к ловцам. Продержись до конца, чтобы выжить.']
};
const places=['Двор','Старый город','Парк','Мегаполис'],weatherNames=['Ясно','Дождь','Туман','Снег'];
const skins=['Искра','Ветер','Лис · янтарные очки','Север'],tints=['#ffd36a','#72e9da','#fa9ccc','#b498ff','#9cdc52'];
const clean=(s,max=16)=>String(s||'').replace(/[<>\x00-\x1f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,max);
const identity=()=>({name:profile.name,title:profile.title130||0,look:profile.look,tint:profile.tint,job:+profile.job||0,gear:life.loadout(profile),boost:profile.boost});
const fit=g=>({actor:[1,2].includes(g?.actor)?g.actor:0,model:[0,1,2,3,4,5,6].includes(g?.model)?g.model:-1,paint:/^#[0-9a-f]{6}$/i.test(g?.paint)?g.paint:'',kit:[1,2].includes(g?.kit)?g.kit:0,style:[1,2,3,4,5].includes(g?.style)?g.style:0,...Object.fromEntries(['hair','face','shoes','dance'].map(k=>[k,[1,2,3].includes(g?.[k])?g[k]:0]))});
const validate=u=>({name:clean(u?.name)||'Гость',gear:fit(u?.gear),look:[0,1,2,3,4,5,6,7].includes(u?.look)?u.look:0,tint:tints[u?.tint]?Number(u.tint)||0:0,job:[0,1,2,3,4].includes(u?.job)?u.job:0,boost:!!u?.boost});
const jobNames=[['Следопыт','Спринтер','Наблюдатель','Капитан','Искатель'],['Ниндзя','Акробат','Хамелеон','Иллюзионист','Спасатель']];
const happenings=['Блэкаут','Туман','Ливень','Последний поезд','Лунная ночь','Тайник','Перехват','Смена сторон'];
function buildCity(w,h,key,p=rules.place){
 let z=(key^Math.imul(7919,p+1))>>>0;
 const rand=()=>((z=(Math.imul(z,1664525)+1013904223)>>>0)/4294967296);
 const a=Array(w*h).fill('.'),mx=w>>1,my=h>>1;
 if(p===4){
 // Classroom wings on both sides of the central hallway.
 const depth=h===11?3:5;
 for(const s of [-1,1])for(let front=my+2*s;front+depth*s>=0&&front+depth*s<h;front+=s*8){
 for(let x=mx-3-8*Math.floor((mx-3)/8);x+6<w;x+=8){
 const room=Math.floor(rand()*4),door=rand()<.5?2:4;
 for(let j=0;j<=depth;j++)for(let i=0;i<7;i++){
 const n=(front+j*s)*w+x+i;
 if(!j)a[n]=i===door?String(room):'L';
 else if(!i||i===6)a[n]='W';
 else if(j===depth)a[n]=i===3?'K':'L';
 else if((j===2||j===4)&&(i===1||i===5||i===3&&j===2))a[n]=room===3?'S':'D'
 }
 }}
 return a.join('')
 }
 if(p===9){
 // Independent shuttles share a timetable. Concourses at the ends cross the tracks.
 for(let y=my-3-10*Math.floor((my-4)/10);y+3<h;y+=10){
 const gap=w===19?6:8;
 for(let x=mx-24*Math.floor((mx-gap-3)/24);x+gap+2<w-1;x+=24){
 for(let i=-gap-2;i<=gap+2;i++){
 a[y*w+x+i]='R';a[(y+1)*w+x+i]='r';
 if(i%gap===0)a[(y+2)*w+x+i]='P';
 }
 for(let i of [-9,-6,-3,3,6,9])if(y+5<h&&Math.abs(i)<=gap+1)a[(y+5)*w+x+i]=rand()<.55?'T':'f';
 }}
 return a.join('')
 }
 if(p===7){
 // Both decks share structural bays and open wells. Each cell has its own node on each deck.
 const centers=[];
 for(let mid=my-3-14*Math.floor((my-5)/14);mid<=h-3;mid+=14){
 centers.push(mid);
 for(let x=mx-1-12*Math.floor((mx-1)/12);x+1<w;x+=12){
 if(x<1||x+2>=w)continue;
 for(let j=-1;j<=1;j++){
 const n=(mid+j)*w+x;
 a[n]='U';a[n+1]='V';a[n+2]='M'
 }
 }}
 for(let y=0;y<h-1;){
 if(centers.some(m=>y<=m+3&&y+1>=m-2)){y++;continue}
 for(let x=1;x+3<w;x+=5){
 if(x>1&&rand()<.12){a[y*w+x+1]='T';continue}
 for(let j=0;j<2;j++)for(let i=0;i<3;i++)a[(y+j)*w+x+i]='H';
 if(x+4<w&&rand()<.65)a[(y+1)*w+x+4]='T'
 }
 y+=4
 }
 return a.join('').repeat(2)
 }
 const [sx,sy]=[[8,7],[9,8],[9,9],[6,7],[5,5],[7,8],[8,6],[6,7],[8,9],[5,8]][p];
 const put=(x,y,t)=>{
 if(x<1||y<1||x>=w-1||y>=h-1||Math.abs(x-mx)<3&&Math.abs(y-my)<2)return;
 const n=y*w+x;if(a[n]==='.')a[n]=t
 };
 // Blocks line up across the main concourse. Every room has at least one exit.
 for(let y=my-4-sy*Math.ceil(h/2/sy);y<h-2;y+=sy){
 for(let x=mx-(p===4?1:2)-sx*Math.ceil(w/2/sx);x<w-2;x+=sx){
 if(x<1||y<1||x>w-4||y>h-3)continue;
 const hub=Math.abs(x-mx)<8&&Math.abs(y-my)<6;
 let X=x+((sx>6||p===7)&&!hub?Math.floor(rand()*2):0),Y=y+([1,2,8].includes(p)&&!hub?Math.floor(rand()*2):0);
 if(Y===my+1)Y++;if(X>w-4||Y>h-3)continue;
 const house=hub&&Math.abs(x-mx)<6||rand()<[.86,.64,.24,.92,.86,.7,.8,.89,.56,.85][p];
 if(house&&!((Y>=my-2&&Y<=my+1)&&X<mx+3&&X+2>mx-3)){
 for(let j=0;j<2;j++)for(let k=0;k<3;k++)put(X+k,Y+j,'H')
 }else{
 for(const [dx,dy] of [[0,0],[2,1],[1,2],[4,0],[3,3]])put(x+dx,y+dy,rand()<.67?'T':'B')
 }
 if(p===6){put(x+5,y,'T');put(x+5,y+1,'T');put(x+5,y+3,'B');put(x,y+4,'f');put(x+1,y+4,'f');continue}
 if(p===3){put(x+4,y,'T');put(x+4,y+2,'B');put(x,y+4,'f');continue}
 for(let k=0;k<([2,8].includes(p)?12:4);k++)put(x+Math.floor(rand()*(sx-1)),y+3+Math.floor(rand()*(sy-4)),rand()<.6?'T':'B');
 put(x+sx-2,y+1,'T');put(x+1,y+3,'f');put(x+2,y+3,'f')
 }}
 // Remove isolated trees and railings from any sealed pocket.
 const n0=my*w+mx,seen=new Set([n0]);
 for(const n of seen)for(const m of [n-w,n+w,n+1,n-1])if((a[m]==='.'||a[m]==='B')&&Math.abs(n%w-m%w)<2)seen.add(m);
 if(seen.size<a.filter(t=>t==='.'||t==='B').length){
 for(let n=0;n<a.length;n++)if(!seen.has(n)&&a[n]!=='H'){
 for(const m of [n-w,n+w,n+1,n-1])if(a[m]==='T'||a[m]==='f')a[m]='.'
 }
 }
 return a.join('')
}
// Nine walkable districts, one upper gallery and a separate underground concourse.
function buildAtlas(key){
 const order=[1,8,2,0,4,7,6,3,5],free=[0,1,3,6,7,8];
 let seed=key>>>0;
 for(let i=free.length-1;i>0;i--){
 seed=(Math.imul(1664525,seed)+1013904223)>>>0;
 const a=free[i],b=free[seed%(i+1)];[order[a],order[b]]=[order[b],order[a]]
 }
 const line=[4,5,2,1,0,3,6,7,8].map(i=>order[i]);
 const index=(x,y)=>Math.max(0,Math.min(2,Math.floor((x-3)/41)))+3*Math.max(0,Math.min(2,Math.floor((y-3)/29)));
 const road=(x,y)=>{
 const distance=Math.min(Math.abs(x-3-41*Math.round((x-3)/41)),Math.abs(y-3-29*Math.round((y-3)/29)));
 return distance<1.5?2:distance<3?1:0
 };

 const area=W*H,a=Array(2*area).fill('#'),sectors=[],stops=[],gates=new Map();
 a.fill('.',0,area);
 const labels=['Двор','Старый город','Парк','Мегаполис','Школа','Аттракционы','Завод','Торговый центр','Лагерь'];
 for(const [i,place] of order.entries()){
 const x=6+i%3*41,y=6+Math.floor(i/3)*29;
 const data=buildCity(35,23,key+i*7883,place);
 const sector={x,y,w:35,h:23,place,data};sectors.push(sector);
 for(let n=0;n<data.length;n++){
 const j=n%(35*23);
 a[(n>=805?area:0)+(y+Math.floor(j/35))*W+x+j%35]=data[n]
 }
 }
 const track=Array(W*11).fill('.');
 for(let x=1;x<W-1;x++){
 track[3*W+x]='R';track[4*W+x]='r';
 if(x%13===4)track[8*W+x]='T'
 }
 for(const [i,place] of line.entries()){
 const s=sectors[order.indexOf(place)],x=12+13*i;
 const below=area+5*W+x,exit=below+2*W;
 let entrance,score=Infinity;
 for(let j=0;j<805;j++){
 if(s.data[j]!=='.')continue;
 const u=j%35,v=Math.floor(j/35);
 if('UV'.includes(s.data[j-35]||'!')||'UV'.includes(s.data[j+35]||'!'))continue;
 const d=(u-19)**2+(v-11)**2;
 if(d<score){score=d;entrance=(s.y+v)*W+s.x+u}
 }
 track[5*W+x]='P';
 const st={i,place,name:labels[place],x,below,exit,entrance};
 stops.push(st);s.stop=st;
 gates.set(entrance,exit);gates.set(exit,entrance)
 }
 sectors.push({x:0,y:0,w:W,h:11,data:track.join(''),place:9});
 for(let j=0;j<track.length;j++)a[area+j]=track[j];
 const bridges95=[];
 for(const x of [9,132,255,378])for(const z of [9,96,183]){
 if((x+z)%2===0)bridges95.push({x,z:z+18})
 }
 atlas={bridges95,response90,garages:serviceBays(),fleet:trafficPlan(rules.key),sectors,stops,gates,labels,index,road,width:W,height:H};
 installFurniture(atlas);routes65(atlas);
 return a.join('')
}
function underground(p){return !!atlas&&p.deck===1&&p.y<11*S}
function district(p){
 if(!atlas)return rules.place;
 if(underground(p))return 9;
 return atlas.sectors[atlas.index(p.x/S,p.y/S)]?.place??0
}
function stationNear(p){
 if(!atlas||p.deck&&!underground(p))return null;
 let best=null,d=Infinity;
 for(const s of atlas.stops){
 const n=p.deck?s.exit:s.entrance,range=Math.hypot(X(n)-p.x,Y(n)-p.y);
 if(range<d){best=s;d=range}
 }
 return best
}
function cityTrain(t,origin){
 const leg=Math.floor(t/6),phase=t-6*leg,i=(origin+leg)%9;
 const from=atlas.stops[i].x,to=atlas.stops[(i+1)%9].x;
 const u=Math.max(0,(phase-3.5)/2.5);
 const pos=from+13*u*u*(3-2*u);
 return {leg,phase,from,to,open:phase<3.5,x:pos>122.5?pos-117:pos}
}
function cityPlatform(p){
 if(!underground(p)||p.trip)return;
 const s=stationNear(p);
 if(Math.abs(p.x-X(s.below))>59||Math.abs(p.y-Y(s.below))>40)return;
 const leg=Math.floor(round.transit/6);
 for(let k=0;k<=3;k++){
 const origin=(s.i-(leg+k)%9+9)%9;
 if(origin%3!==0)continue;
 const t=cityTrain(round.transit,origin);
 if(!k&&!t.open)continue;
 return {type:'train',origin,y:5,...t,ready:!k,arrival:(leg+k)*6,stop:s.x}
 }
}
// Coordinates here are metres, actor coordinates are 16 units per metre.
// Shared by the offline game, room host, match server and street renderer.
// All route positions come from match time. The client never sends coordinates.
function routes65(city){
 const park=city.sectors.find(s=>s.place===2);
 const trees=Array.from(park.data,(_,n)=>n).filter(n=>park.data[n]==='T');
 const n=trees.sort((a,b)=>Math.abs(a-403)-Math.abs(b-403))[0];
 if(n!=null){
 park.fountain=n;city.garden={x:(park.x+n%35+.5)*3,z:(park.y+Math.floor(n/35)+.5)*3}
 }
 // Reserve a clear 3 x 3 patch for the park swimming pool.
 const center=Array.from(park.data,(_,i)=>i).find(i=>i%35>3&&i%35<31&&i>=105&&i<560&&[-36,-35,-34,-1,0,1,34,35,36].every(j=>park.data[i+j]==='.'));
 if(center!=null)city.pool={x:(park.x+center%35+.5)*3,z:(park.y+Math.floor(center/35)+.5)*3};
 const stops=city.shelters=[];
 for(let row=0;row<4;row++)for(let i=0;i<3;i++){
 const x=77.5+123*i+((row+i)%2?0:19),z=9+row*87+7.9;
 stops.push({row,i,x,z,id:row*3+i})
 }
 const smooth=t=>t*t*(3-2*t);
 city.bus=(row,time,offset=0)=>{
 const phase=time+offset+13+26*row,leg=Math.floor(phase/26)%4,t=phase%26;
 const n=[0,1,2,1,0],a=stops[3*row+n[leg]],b=stops[3*row+n[leg+1]];
 const dir=Math.sign(b.x-a.x),u=Math.max(0,(t-6)/20);
 const turn=leg%2===0?smooth(Math.min(1,t/4)):1;
 return {x:a.x+(b.x-a.x)*smooth(u)-dir*4*Math.sin(turn*Math.PI),
 z:9+87*row+dir*2.01*(turn*2-1),yaw:dir*(turn-.5)*Math.PI,
 offset,from:a.id,to:b.id,open:t<6&&turn===1,eta:26-t,v:Math.abs(a.x-b.x)*6*u*(1-u)/20}
 };
 city.taxi=(call,time)=>{
 const a=stops[call.from],b=stops[call.to],dir=Math.sign(b.x-a.x);
 const age=time-call.time,u=Math.max(0,Math.min(1,(age-4)/12));
 return {x:a.x-dir*23*Math.max(0,1-age/3)**2+(b.x-a.x)*smooth(u),
 z:a.z-7.9+dir*1.21,yaw:dir*Math.PI/2,v:age<3?15.33*(1-age/3):Math.abs(b.x-a.x)*u*(1-u)/2}
 }
}
function nextBus(s,now){
 const first=atlas.bus(s.row,now),second=atlas.bus(s.row,now,26);
 if(first.from===s.id&&first.open)return first;
 if(second.from===s.id&&second.open)return second;
 return first.to===s.id?first:second
}
function stop65(p){
 if(!atlas||p.deck||p.auto||p.lift||p.trip||p.inside>=0||p.caught||p.commute)return;
 return atlas.shelters.find(s=>Math.abs(s.x-p.x/16)<3&&Math.abs(s.z-p.y/16)<2.8)
}
function transit65(p,s,key){
 const now=round.transit,b=nextBus(s,now);
 if(key==='d'){
 if(p.taxiUntil>now||round.cabs.some(c=>c.from===s.id))return;
 const call={from:s.id,to:s.i===2?s.id-1:s.id+1,time:now,owner:p.id};
 round.cabs.push(call);p.taxiUntil=now+32;return
 }
 if(!b.open||b.from!==s.id)return;
 p.commute={offset:b.offset,row:s.row,to:b.to,end:now+b.eta};
 boardStreet(p)
}
function boardStreet(p){
 p.strideSpeed=p.jump=p.slide=p.dance=p.ride=p.prop=p.progress=p.charge=0;
 p.dashing=p.moving=p.hidden=false;p.noise=1
}
function commute65(p){
 const c=p.commute,s=atlas.shelters[c.to];
 if(round.transit>=c.end){
 delete p.commute;warp(p,{x:s.x*16,y:(s.z-1.35)*16});return
 }
 const v=c.call?atlas.taxi(c.call,round.transit):atlas.bus(c.row,round.transit,c.offset);
 p.x=v.x*16;p.y=v.z*16;p.face=v.yaw;p.next=cell(p)
}

// Server records the call once. Clients reconstruct the convoy from the match clock.
function dispatch90(x,z,fire=false,repair=false){
 const calls=round.calls90??=[];
 const existing=calls.find(q=>Math.hypot(x-q.x,z-q.z)<23&&round.transit-q.start<17);
 if(existing){existing.fire||=fire;existing.repair||=repair;return}
 if(calls.length>=4)return;
 const col=9+123*Math.round((x-9)/123),row=9+87*Math.round((z-9)/87);
 const axis=Math.abs(col-x)<Math.abs(row-z),lane=axis?col:row;
 const along=axis?z:x;
 const side=(axis?x:z)>lane?1:-1;
 calls.push({x,z,start:round.transit,axis,lane,along,side,fire,repair})
}
function response90(match){
 const vehicles=[];
 for(const call of match.calls90||[]){
 const age=match.transit-call.start,{axis,lane,along,side}=call;
 const max=axis?279:387;
 const dir=along<40?-1:along>max-40?1:axis?-side:side;
 for(const [kind,delay,offset,stay] of [['patrol90',.7,12,21],['medic65',1.7,5.9,14],['engine90',3,19,16],['repair90',10,25,23]]){
 if(kind==='engine90'&&!call.fire||kind==='repair90'&&!call.repair)continue;
 const t=age-delay;
 if(t<0||age>stay+4)continue;
 const stop=along-dir*offset;
 const u=Math.min(1,t/5),v=Math.max(0,(age-stay)/4);
 const a=stop-dir*54*(1-u)**2+dir*58*v*v;
 if(a<2||a>max-2)continue;
 const merge=Math.max(Math.min(1,v*7),kind==='medic65'?Math.min(1,Math.max(0,(5-t)*1.6)):0);
 const b=lane+side*(2.92-2.69*merge);
 vehicles.push({id:-vehicles.length-1,x:axis?b:a,z:axis?a:b,yaw:axis?(dir>0?0:Math.PI):dir*Math.PI/2,
 v:21.6*(1-u)+29*v,kind,call,age,parked:u===1&&v===0,pickup85:true})
 }
 }
 return vehicles
}
// The server holds a pair at its stop line. Both clients reconstruct the
// departure from the same clock even when the pedestrian goes out of sight.
function yield99(match,actors,dt){
 const now=match.transit;
 const waits=match.waits99??={};
 for(const key in waits)if(now-waits[key][0]>23)delete waits[key];
 const urgent=match.calls90?.length?response90(match):[];
 // A shop-side witness reports a noisy sprint, not the runner's live position.
 if(!match.wait&&rules.kind!=='hub'&&now>=(match.check114||0)){
 match.check114=now+.24;
 for(const a of actors){
 if(!a.r||a.caught||a.auto||a.inside>=0||a.deck||a.commute||a.trip||!a.dashing||a.hidden||a.silent||a.safe||a.report114>now)continue;
 const stop=atlas.shelters.find(s=>Math.hypot(a.x/16-s.x-1.37,a.y/16-s.z+.94)<5.8);
 if(!stop)continue;
 a.report114=now+18;
 const at={x:stop.x*16,y:stop.z*16};
 effect('call',at,4,50,'Свидетель · остановка '+(stop.id+1),false);
 effect('call',at,2,30,'Тебя заметили у остановки',true);
 (match.witness114??={})[stop.id]=now;
 }
 }
 for(const k in match.witness114)if(now-match.witness114[k]>5)delete match.witness114[k];
 for(let axis=0;axis<2;axis++){
 const elapsed=now-9*axis,cycle=Math.floor(elapsed/26),t=elapsed-26*cycle;
 if(t>2.5)continue;
 const span=axis?87:123,across=axis?123:87;
 function hold(x,z,r){
 const lane=Math.round(((axis?x:z)-9)/across);
 if(lane<0||lane>3||Math.abs((axis?x:z)-9-lane*across)>r)return;
 const u=(axis?z:x)-9,col=Math.round(u/span);
 if(col<0||col>3)return;
 const offset=u-col*span;
 if(Math.abs(Math.abs(offset)-7.35)>2.1&&r<7)return;
 if(Math.abs(offset)>9.52)return;
 const dir=offset<0?1:-1;
 const i=((col-dir*cycle)%4+4)%4;
 const id=axis*32+lane*8+i*2+(dir>0?1:0);
 const prev=waits[id]?.[1]||0;
 if(t-prev>.42)return;
 waits[id]=[now,Math.min(2.5,t+dt+.14)]
 }
 for(const a of actors)if(!a.auto&&!a.deck&&!a.bridge95&&!a.trip&&!a.commute&&a.inside<0&&!a.caught)hold(a.x/16,a.y/16,5.35);
 for(const car of urgent)if(!car.parked)hold(car.x,car.z,8);
 for(const q of match.calls90||[])if(now-q.start<16)hold(q.x,q.z,7.1)
 }
}
function trafficPlan(key){
 const cars=[],pi=Math.PI,mod=(a,b)=>((a%b)+b)%b;
 function add(x,z,yaw,route){
 const id=cars.length,model=mod((key|0)+id*31,7);
 cars.push({id,model,x,z,yaw,v:0,route,medic:!!route&&id%44===0})
 }
 for(let axis=0;axis<2;axis++){
 const span=axis?87:123;
 for(let row=0;row<4;row++){
 const lane=9+row*(axis?123:87);
 for(const dir of [-1,1]){
 const yaw=axis?(dir>0?0:pi):dir*pi/2;
 for(let i=0;i<4;i++)for(let j=0;j<2;j++)add(0,0,yaw,{axis,lane,span,dir,i,j});
 for(let i=0;i<3;i++){
 const d=9+i*span+(axis?(dir>0?24:span-24):dir<0?40:span-40);
 add(axis?lane-dir*3.23:d,axis?d:lane+dir*3.23,yaw);
 const parked=cars[cars.length-1];
 if(i===1&&row%2===0)parked.bay={x:parked.x,z:parked.z,yaw}
 }
 }
 }
 }
 let lastTime,lastRound;
 return function fleet(match,actors=[]){
 const time=match.transit;
 if(lastRound!==match||lastTime!==time){
 lastTime=time;lastRound=match;
 // A subset of parked cars reverse gently into their own spaces and return.
 // Their positions are part of the shared fleet for boarding and contact checks.
 for(const c of cars)if(c.bay&&!match.cars?.[c.id]){
 const b=c.bay,t=mod(time+c.id*3,68);
 const u=t<3?t/3:t<5?1:t<8?(8-t)/3:0;
 const k=u*u*(3-2*u),side=.46*k,forward=1.17*k;
 c.x=b.x+Math.sin(b.yaw)*forward-Math.cos(b.yaw)*side;
 c.z=b.z+Math.cos(b.yaw)*forward+Math.sin(b.yaw)*side;
 c.yaw=b.yaw-.24*Math.sin(Math.PI*k);c.v=2.34*u*(1-u)*(t<5?1:-1)
 }
 const hour=time%110,peak=Math.max(0,1-Math.min(Math.abs(hour-11),Math.abs(hour-55))/12);
 const obstacles=actors.filter(p=>p.auto&&!isRider(p)&&(Math.abs(p.auto.v)<1||p.auto.chasing||p.auto.horn>0)).map(p=>p.auto);
 if(atlas?.bus){
 for(let row=0;row<4;row++)obstacles.push(atlas.bus(row,time),atlas.bus(row,time,26));
 for(const cab of match.cabs||[])obstacles.push(atlas.taxi(cab,time))
 }
 for(const base of cars){
 const o=match.cars?.[base.id]??base;
 if(o!==true&&!o.route)obstacles.push(o)
 }
 const convoy=response90(match);
 obstacles.push(...convoy);
 const lanes=Array.from({length:8},()=>[]);
 for(const o of obstacles){
 const x=Math.round((o.x-9)/123),z=Math.round((o.z-9)/87);
 if(x>=0&&x<4&&Math.abs(o.x-9-x*123)<=5)lanes[4+x].push(o);
 if(z>=0&&z<4&&Math.abs(o.z-9-z*87)<=5)lanes[z].push(o)
 }
 for(const c of cars){
 if(!c.route)continue;
 const {axis,lane,span,dir,i,j}=c.route;
 const temperament=(c.id*37%13)/13;
 const queue=match.waits99?.[axis*32+Math.round((lane-9)/(axis?123:87))*8+i*2+(dir>0?1:0)];
 const delay=queue?queue[1]:0;
 const dt=time-axis*9-j*(.54+peak*.51)-temperament*.14,lap=Math.floor(dt/26);
 const phase=mod(dt,26);
 // Leave extra room to clear the last stripe before the walk signal.
 const scale=14/(14-Math.max(0,delay-1.3));
 const t=Math.max(0,phase-delay)*scale;
 c.braking=delay>0&&phase<delay||t>12&&t<14;
 const ramp=1.92+temperament*.36,cruise=span/(14-ramp);
 const distance=t<ramp?t*t/(2*ramp):t<14-ramp?t-ramp/2:t<14?14-ramp-(14-t)**2/(2*ramp):14-ramp;
 const along=9+mod((i+dir*lap)*span+dir*(cruise*distance-11.7-j*7.25)+span/2,4*span)-span/2;
 // Ease around cars parked or driven along this lane. Scale the
 // deviation with the distance to the obstacle, then rejoin the lane.
 let offset=2.65,closest=13;
 // Keep the passing lane free if the lead car is already changing lanes.
 const advance=j?Math.max(0,Math.sin(Math.PI*Math.min(1,t/14)))**2:0;
 // At rush hour the following car waits and pulls out only on a clear approach.
 const leader=cars[c.id-1];
 const clearance=j&&leader&&!match.cars?.[leader.id]?Math.abs((axis?leader.z:leader.x)-along):25;
 offset-=advance*(1.42+.41*temperament)*(1-peak)*Math.min(1,Math.max(0,(clearance-6)/3));
 for(const o of lanes[axis*4+(lane-9)/(axis?123:87)]){
 const gap=Math.abs((axis?o.z:o.x)-along);
 if(gap>=closest)continue;
 const side=((axis?o.x:o.z)-lane)*(axis?-dir:dir);
 if(o.call&&!o.parked&&side>-.5&&gap<12){
 // Moving emergency vehicles take the inside lane as they pull away.
 const weight=Math.min(1,(12-gap)/8);
 offset+=((side>1.86?.84:3.19)-offset)*weight*weight*(3-2*weight);
 closest=gap;continue
 }
 if(side<-.28||side>4.6)continue;
 const t=Math.min(1,(13-gap)/8);
 const pass=side<1.9?3.28:Math.max(.86,side-2.55);
 offset=2.65+(pass-2.65)*t*t*(3-2*t);closest=gap
 }
 // Heading follows the lane-change tangent at match time, independent of frame rate.
 c.indicator114=closest<12&&Math.abs(offset-2.65)>.21?Math.sign(offset-2.65):j&&t>0&&t<14&&peak<.75?(t<7?-1:1):0;
 const lean=j&&t>0&&t<14?Math.sin(2*Math.PI*t/14)*.058*(1-peak):0;
 c.yaw=(axis?(dir>0?0:pi):dir*pi/2)+lean;
 c.x=axis?lane-dir*offset:along;c.z=axis?along:lane+dir*offset;
 c.v=scale*cruise*Math.max(0,Math.min(1,t/ramp,(14-t)/ramp))
 }
 }
 return cars
 }
}
function nearbyCar(p){
 if(!atlas||p.deck||p.caught||p.inside>=0)return;
 let best,range=5.25;
 for(const base of atlas.fleet(round,all)){
 const c=round.cars[base.id]??base;
 if(c===true||c.medic||c.hp===0||c.slideAxis||c.v>.45||c.x<3||c.z<3||c.x>W*3-3||c.z>H*3-3)continue;
 const d=Math.hypot(c.x-p.x/16,c.z-p.y/16);
 if(d<range){range=d;best=c}
 }
 return best
}
// One drive-through bay per block, parallel to the road. The longer apron
// lets cars merge back into the traffic lane from either direction.
function serviceBays(){
 const bays=[];
 for(let axis=0;axis<2;axis++)for(let row=0;row<4;row++)for(let i=0;i<3;i++){
 const side=(row+i)%2?-1:1,lane=9+row*(axis?123:87),along=9+(i+.5)*(axis?87:123);
 bays.push({axis,side,x:axis?lane+side*6.45:along,z:axis?along:lane+side*6.45})
 }
 return bays
}
function inBay(g,x,z,apron=false){
 const a=Math.abs(g.axis?g.z-z:g.x-x),b=Math.abs(g.axis?g.x-x:g.z-z);
 return apron?a<15&&b<2.32:a<4.65&&b<1.98
}
function garageAt(c){return atlas.garages.find(g=>inBay(g,c.x,c.z))}
function repairStep(p,a,dt){
 const c=p.auto;
 if(!c.repair)return;
 if(Math.hypot(a.x,a.y)>.2||Math.abs(c.v)>.15||!garageAt(c)){
 c.repair=0;return
 }
 c.v=0;c.repair=Math.max(0,c.repair-dt);
 if(!c.repair){
 delete c.dirt102;delete c.flat108;delete c.rack108;delete c.hide109;
 c.hp=100;delete c.panels;delete c.hit;delete c.stun;
 c.fixed=round.transit;effect('service',p,1.8,36,'Ремонт завершён')
 }
}
// Panels are ordered front, rear, left, right in car-local coordinates.
// Record the point along each panel, accumulated crush and first glass failure.
function impactPanels(c,contact,damage){
 const dx=contact.x-c.x,dz=contact.z-c.z,s=Math.sin(c.yaw),k=Math.cos(c.yaw);
 const x=dx*k-dz*s,z=dx*s+dz*k;
 const end=Math.abs(z)>1.72&&Math.abs(z)>Math.abs(x)*1.68;
 const index=end?(z>0?0:1):(x<0?2:3),limit=end?.87:1.85;
 const at=Math.max(-limit,Math.min(limit,end?x:z));
 const panels={...c.panels},prev=panels[index],depth=Math.min(64,(prev?.depth||0)+damage);
 const pos=prev?(prev.pos*prev.depth+at*damage)/(prev.depth+damage):at;
 panels[index]={pos:Math.round(pos*100)/100,depth};
 if(depth>=22){
 panels[index].broken=prev?.broken??round.transit;
 if(prev?.broken==null)effect('glass',{x:contact.x*16,y:contact.z*16},.68,0)
 }
 return panels
}
const capacity=4;
function crew(c){return all.filter(a=>a.auto?.id===c.id)}
function human(a){return net?members.has(a.id):a===player}
function isRider(p){return !!p.auto&&p.auto.driver!==p.id}
function seatOffer(p){
 if(!atlas||p.deck||p.caught||p.inside>=0||p.auto)return;
 return all.find(a=>a.auto&&a.auto.driver===a.id&&a.r===p.r&&Math.abs(a.auto.v)<1&&
 dist(a,p)<88&&crew(a.auto).length<capacity)
}
function sit(p,c){
 p.strideSpeed=0;
 delete p.crawl113;p.auto=c;p.engineTrail=null;p.brokenUntil=0;p.face=c.yaw;p.x=c.x*16;p.y=c.z*16;
 p.ride=p.dance=p.jump=p.slide=p.prop=p.silent=p.camo=p.scope=p.cover=p.charge=p.progress=0;
 p.sneak=p.hidden=p.dashing=false;p.noise=1;p.next=cell(p)
}
function syncRiders(c){
 for(const q of crew(c))if(isRider(q)){
 q.x=c.x*16;q.y=c.z*16;q.face=c.yaw;q.next=cell(q);q.moving=Math.abs(c.v)>.01;
 q.noise=2;q.hidden=false
 }
}
function boardCar(p,c){
 if(!c||c.medic||c.hp===0||p.auto||round.cars[c.id]===true)return;
 const {id,x,z,yaw,model}=c;
 round.cars={...round.cars,[id]:true};
 const personal=!p.usedCar&&p.gear?.model>=0&&!c.ownerTag;
 if(personal)p.usedCar=true;
 const custom=personal?{model:p.gear.model,paint:p.gear.paint,kit:p.gear.kit,ownerTag:p.id+1}:{model,paint:c.paint,kit:c.kit,ownerTag:c.ownerTag};
 sit(p,{id,x,z,yaw,...custom,v:0,horn:0,driver:p.id,hp:c.hp??100,hit:c.hit,flat108:c.flat108,rack108:c.rack108,dirt102:c.dirt102,panels:c.panels})
}
function leaveCar(p){
 const c=p.auto;if(!c)return;
 if(!isRider(p)){
 const next=crew(c).find(q=>q!==p);
 if(next){
 c.driver=next.id;c.v=c.horn=c.request=c.repair=0;c.chasing=c.cutting=false;
 next.interact=.55;syncRiders(c)
 }else round.cars={...round.cars,[c.id]:{id:c.id,x:c.x,z:c.z,yaw:c.yaw,model:c.model,paint:c.paint,kit:c.kit,ownerTag:c.ownerTag,v:0,hp:c.hp,hit:c.hit,flat108:c.flat108,rack108:c.rack108,dirt102:c.dirt102,panels:c.panels}}
 }
 delete c.hide109;p.auto=null;p.engineTrail=null;p.interact=.55;p.moving=false;p.motor=null;p.search=null;p.footUntil=round.transit+5;
 const dx=Math.cos(c.yaw)*34,dy=-Math.sin(c.yaw)*34;
 exitSeat: for(const offset of [0,25,-25])for(const sign of [1,-1]){
 const x=p.x+sign*dx+Math.sin(c.yaw)*offset,y=p.y+sign*dy+Math.cos(c.yaw)*offset;
 if(x>14&&x<W*S-14&&y>14&&y<H*S-14&&walk(cell({x,y,deck:0}))&&!all.some(q=>q!==p&&!q.deck&&!q.auto&&Math.hypot(x-q.x,y-q.y)<19)){
 p.x=x;p.y=y;break exitSeat
 }
 }
 p.next=p.trail=p.aim=cell(p)
}
// Each body uses two circles. Compare relative speed along the contact
// normal, so a glancing scrape costs less than a head-on collision.
function carContact(c,o,x,z,yaw){
 if(!o||o.id===c.id||Math.abs(o.x-x)>5||Math.abs(o.z-z)>5)return false;
 const ux=Math.sin(yaw),uz=Math.cos(yaw),vx=Math.sin(o.yaw),vz=Math.cos(o.yaw);
 let best=null;
 for(const a of [-1.22,1.22])for(const b of [-1.22,1.22]){
 const ox=o.x+b*vx,oz=o.z+b*vz;
 const dx=ox-x-a*ux,dz=oz-z-a*uz,d2=dx*dx+dz*dz;
 if(d2>=2.28**2)continue;
 const before=Math.hypot(c.x+a*Math.sin(c.yaw)-ox,c.z+a*Math.cos(c.yaw)-oz);
 const gap=Math.sqrt(d2)||.001;
 const nc=(dx*ux+dz*uz)/gap,no=(dx*vx+dz*vz)/gap;
 const closing=c.v*nc-o.v*no;
 if(gap>=before&&(!o.route||closing<=0))continue;
 if(!best||closing>best.closing)best={closing,nc,no,x:ox-dx/2,z:oz-dz/2}
 }
 if(!best)return false;
 const {closing,nc,no}=best,now=round.transit;
 if(closing<1.75||o.pickup85){c.v=0;return true}
 atlas.impacts??=new Map();
 const pair=Math.min(c.id,o.id)*1024+Math.max(c.id,o.id);
 if(now-(atlas.impacts.get(pair)??-10)<.65){c.v=0;return true}
 atlas.impacts.set(pair,now);
 const damage=Math.min(85,Math.max(1,Math.round((closing-1.5)*2.8)));
 const mass=v=>[1.41,1.48,1.63,2.05,2.24,1.26,3.24][v.model]||1.41;
 const mc=mass(c),mo=mass(o),impulse=closing*1.36/(mc+mo);
 function hit(body,delta){
 if(body.hp===0)return;
 const hp=Math.max(0,(body.hp??100)-damage),panels=impactPanels(body,best,damage);
 if(body.driver!=null){
 body.hp=hp;body.hit=now;body.panels=panels;body.repair=0;body.v=hp?Math.max(-6,Math.min(10,(body.v+delta)*.62)):0;
 body.stun=now+Math.min(.55,.08+closing*.015)
 }else if(body.hp!==0){
 const {id,model,x,z,yaw}=body;
 // An impacted traffic car leaves its timetable and becomes a real parked car.
 const stopped={id,model,x,z,yaw,v:0,hp,hit:now,panels,paint:body.paint,kit:body.kit,ownerTag:body.ownerTag};
 if(body.route){
 stopped.evacuated=true;
 const {axis,lane,dir}=body.route;
 stopped.slideAxis=axis?'x':'z';
 stopped.curb=lane+(axis?-dir:dir)*3.18;
 const along=axis?z:x,span=axis?87:123;
 const cross=9+Math.round((along-9)/span)*span;
 if(Math.abs(along-cross)<6){
 stopped.slideAxis=axis?'z':'x';stopped.curb=cross+dir*6.8
 }
 }
 round.cars={...round.cars,[id]:stopped}
 }
 }
 hit(c,-impulse*mo*nc);hit(o,impulse*mc*no);
 if(damage>=18||c.hp===0||o.hp===0||round.cars[o.id]?.hp===0)dispatch90(best.x,best.z,c.hp===0||o.hp===0||round.cars[o.id]?.hp===0);
 effect('crash',{x:best.x*16,y:best.z*16},.72,39,'−'+damage+'%');
 return true
}
function clearWrecks(dt){
 for(const a of all){
 if(!a.auto||a.auto.hp!==0)continue;
 const car=a.auto;
 for(const q of crew(car)){
 leaveCar(q);q.brokenUntil=round.transit+3
 }
 }
 for(const car of Object.values(round.cars)){
 if(car.hp===0&&round.transit-car.hit>24)round.cars={...round.cars,[car.id]:true};
 else if(car.hp===0&&round.transit-car.hit>=19.3){
 // Move the wreck on the authoritative clock. Traffic sees the same occupied lane.
 const t=round.transit-car.hit,origin=car.pickup85||[car.x,car.z,car.yaw];
 const u=Math.min(1,(t-19.3)/2.1),load=u*u*(3-2*u);
 const dx=Math.abs(origin[0]-9-123*Math.round((origin[0]-9)/123));
 const dz=Math.abs(origin[1]-9-87*Math.round((origin[1]-9)/87));
 const axis=dx<dz;
 let heading=axis?(Math.cos(origin[2])<0?Math.PI:0):Math.sign(Math.sin(origin[2])||1)*Math.PI/2;
 const room=axis?(Math.cos(heading)>0?H*3-origin[1]:origin[1]):(heading>0?W*3-origin[0]:origin[0]);
 if(room<12)heading+=Math.PI;
 const yaw=origin[2]+Math.atan2(Math.sin(heading-origin[2]),Math.cos(heading-origin[2]))*load;
 const distance=3.49*load+Math.max(0,t-21.4)**2*3.68;
 const x=origin[0]+distance*Math.sin(heading),z=origin[1]+distance*Math.cos(heading);
 round.cars={...round.cars,[car.id]:{...car,x,z,yaw,pickup85:origin,towYaw:heading}}
 }
 else if(car.slideAxis){
 const k=car.slideAxis,delta=car.curb-car[k];
 const next={...car,[k]:car[k]+Math.sign(delta)*Math.min(Math.abs(delta),dt*5.5)};
 if(Math.abs(delta)<.05)delete next.slideAxis;
 round.cars={...round.cars,[car.id]:next}
 }
 }
}
// Keep the prop catalogue static. Only recent impacts travel in match frames.
function installFurniture(city){
 const list=city.furniture=[],cells=new Map();
 const bucket=(x,z)=>Math.floor(x/12)+64*Math.floor(z/12);
 for(const axis of [0,1])for(let lane=0;lane<4;lane++)for(let block=0;block<3;block++)for(const side of [-1,1]){
 const span=axis?87:123,start=9+span*block,centre=9+(axis?123:87)*lane;
 for(const [id,u] of [['bollard',16],['rail',22],['bin',14+(span-24)/4],['chevron',span-17],['cone',34],['kiosk',span-27],['wicket',span-35]]){
 const a=start+u,b=centre+side*(id==='bin'?4.93:id==='cone'?3.69:id==='kiosk'?4.61:id==='wicket'?6.62:4.42);
 const x=axis?b:a,z=axis?a:b;
 if(city.garages.some(g=>Math.hypot(x-g.x,z-g.z)<11))continue;
 const item={key:list.length,id,x,z,axis,yaw:axis?Math.PI/2:0};
 list.push(item);
 for(const i of [-4,4])for(const j of [-4,4]){
 const n=bucket(x+i,z+j);
 if(!cells.has(n))cells.set(n,new Set());
 cells.get(n).add(item)
 }
 }
 }
 // Road distances are in metres. Shared by the wheel solver and tyre contact.
 // Lamp placement matches the pavement lighting grid. Append after the original ids.
 for(let axis=0;axis<2;axis++)for(let row=0;row<4;row++)for(const side of [-1,1])for(let i=0;i<3;i++){
 const span=axis?87:123,start=9+i*span,b=9+row*(axis?123:87)+side*4.93;
 for(const j of [0,2,4]){
 if(j===2&&side===1&&!axis)continue;
 const a=start+12+(span-24)*j/4,x=axis?b:a,z=axis?a:b;
 if(j===2&&city.garages.some(g=>Math.hypot(g.x-x,g.z-z)<7))continue;
 const yaw=axis?-side*Math.PI/2:side<0?0:Math.PI;
 const item={key:list.length,id:'lamp',x,z,yaw,axis};
 list.push(item);
 for(const dx of [-4,4])for(const dz of [-4,4]){
 const n=bucket(x+dx,z+dz);
 if(!cells.has(n))cells.set(n,new Set());
 cells.get(n).add(item)
 }
 }
 }
 // Append hydrants so saved street fixture IDs stay stable.
 for(const axis of [0,1])for(let row=0;row<4;row++)for(let i=0;i<3;i++)for(const side of [-1,1]){
 const lane=9+row*(axis?123:87),along=23+i*(axis?87:123),edge=lane+side*4.94;
 const x=axis?edge:along,z=axis?along:edge;
 const item={x,z,key:list.length,id:'hydrant80'+(row+i+side+1)%3,axis,yaw:axis?Math.PI/2:0};
 list.push(item);
 for(const dx of [-4,4])for(const dz of [-4,4]){
 const n=bucket(x+dx,z+dz);
 if(!cells.has(n))cells.set(n,new Set());
 cells.get(n).add(item)
 }
 }
 city.surface=(x,z)=>{
 const dx=Math.abs(x-9-123*Math.round((x-9)/123)),dz=Math.abs(z-9-87*Math.round((z-9)/87));
 const axis=dx<dz,side=Math.min(dx,dz),span=axis?87:123;
 const along=(axis?z:x)-9;
 const u=along-span*Math.floor(along/span);
 if(side>4.18)return side<9?.095*Math.min(1,(side-4.18)*5):0;
 if(side>3.15)return 0;
 const hump=Math.abs(u-39);
 if(hump<.72)return .078*Math.min(1,(.72-hump)*2.3);
 return -.054*Math.max(0,1-((u-51)/.79)**2-((side-1.88)/.46)**2)
 };
 city.around=(x,z)=>cells.get(bucket(x,z))
}
function strikeFurniture(c){
 const nearby=atlas.around(c.x,c.z);
 if(!nearby||Math.abs(c.v)<3)return;
 const f=Math.sin(c.yaw),d=Math.cos(c.yaw);
 for(const item of nearby){
 if(round.broken[item.key])continue;
 const rail=item.id==='rail',radius=item.id==='bin'?.31:item.id==='kiosk'?.26:.13;
 const moved=round.pushes[item.key];
 const dx=(moved?.x??item.x)-c.x,dz=(moved?.z??item.z)-c.z;
 const reach=rail?1.36:item.id==='kiosk'?.61:0;
 const u=Math.max(-reach,Math.min(reach,item.axis?dz:dx));
 const a=dx-(item.axis?0:u),b=dz-(item.axis?u:0);
 if(Math.abs(a*d-b*f)>.98+radius||Math.abs(a*f+b*d)>2.31+radius)continue;
 const force=Math.min(1,Math.abs(c.v)/16);
 round.broken[item.key]=[+round.transit.toFixed(3),+Math.atan2(f*c.v,d*c.v).toFixed(3),+force.toFixed(2)];
 if(item.id.startsWith('hydrant')){
 effect('crash',{x:item.x*16,y:item.z*16},.58,32,'Гидрант');
 const jets=round.jets97??={};
 jets[item.key]=[item.x,item.z,round.transit]
 }
 if(rail||item.id==='kiosk'||item.id==='lamp'||item.id==='chevron'||item.id.startsWith('hydrant'))dispatch90(item.x,item.z,false,true);
 if(item.id==='lamp'){
 c.panels=impactPanels(c,{x:item.x,z:item.z},Math.ceil(24*force));
 c.hit=round.transit;c.hp=Math.max(0,c.hp-Math.ceil(21*force));
 effect('crash',{x:item.x*16,y:item.z*16},.72,39,'Фонарь');
 if(!c.hp)dispatch90(c.x,c.z,true,true);
 c.v=c.hp?c.v*.49:0
 }
 c.v*=rail?.83:item.id==="kiosk"?.72:item.id==="cone"?.985:.93;c.bump=round.transit
 }
}
function balance(p,x,y,dt){
 if(p.commute||p.auto||p.deck||p.caught||p.trip||p.lift||p.inside>=0||p.jump||p.slide||p.safe||p.prop||p.ride||p.balanceUntil>round.transit)return;
 const vx=(p.x-x)/dt/16,vz=(p.y-y)/dt/16;
 function trip(dx,dz,strength){
 p.strideSpeed=0;
 const len=Math.hypot(dx,dz)||1;
 p.fallForce=strength;p.fallYaw=Math.atan2(dx,dz);p.ride=0;p.fall=.78;p.balanceUntil=round.transit+2.8;
 p.pushX=dx/len*strength;p.pushZ=dz/len*strength;
 p.dashing=false;p.dance=0;p.noise=1.2
 }
 for(const other of all){
 if(other===p||other.deck||other.caught||other.inside>=0||other.trip||other.lift)continue;
 const car=other.auto;
 const dx=(p.x-other.x)/16,dz=(p.y-other.y)/16;
 if(Math.abs(dx)>3||Math.abs(dz)>3)continue;
 if(car){
 if(isRider(other)||Math.abs(car.v)<5)continue;
 const sn=Math.sin(car.yaw),cs=Math.cos(car.yaw);
 const across=dx*cs-dz*sn,along=dx*sn+dz*cs;
 if(Math.abs(across)<1.22&&Math.abs(along)<2.51&&along*car.v>0){
 const side=across<0?-1:1;
 return trip(cs*side+sn*Math.sign(car.v)*.46,-sn*side+cs*Math.sign(car.v)*.46,6)
 }
 }else if(dx*dx+dz*dz<.56&&!other.jump&&!other.slide&&!other.safe&&!other.fall&&
 (p.dashing||other.dashing)&&dx*vx+dz*vz< -3.8&&p.r===other.r){
 return trip(dx,dz,3)
 }
 }
 // Only contact with small loose props creates replicated state.
 if(human(p)&&vx*vx+vz*vz>.3)for(const o of atlas.around(p.x/16,p.y/16)||[]){
 if((o.id!=='bin'&&o.id!=='cone')||round.broken[o.key])continue;
 const old=round.pushes[o.key]||o,dx=old.x-p.x/16,dz=old.z-p.y/16;
 if(dx*dx+dz*dz>.81||dx*vx+dz*vz<=0)continue;
 const strength=o.id==='bin'?.64:1.07;
 const x=old.x+vx*dt*strength,z=old.z+vz*dt*strength;
 if(Math.hypot(x-o.x,z-o.z)<2&&x>1&&z>1&&x<W*3-1&&z<H*3-1)round.pushes[o.key]={x:+x.toFixed(3),z:+z.toFixed(3),t:round.transit}
 }
 if(!p.dashing||Math.hypot(vx,vz)<7)return;
 for(const o of atlas.around(p.x/16,p.y/16)||[]){
 if(round.broken[o.key])continue;
 const a=p.x/16-o.x,b=p.y/16-o.z;
 if(o.id==='wicket'||o.id==='cone'||round.pushes[o.key])continue;
 const extent=o.id==='rail'?1.39:o.id==='kiosk'?.62:0;
 if(o.id==='rail'&&Math.abs(o.axis?b:a)<1.51&&Math.abs(o.axis?a:b)<1.26&&(o.axis?a*vx:b*vz)<0&&Math.abs(o.axis?vx:vz)>6&&p.energy>.06){
 p.jump=.39;p.vault=true;p.energy-=.055;p.noise=.6;return
 }
 if(Math.abs(o.axis?b:a)<extent+.43&&Math.abs(o.axis?a:b)<.45&&a*vx+b*vz<0)return trip(-vx,-vz,3.4)
 }
}
// Normalised contact forces. All four patches use the same road coordinates as the shader.
function contact80(c,braking,gas){
 const sn=Math.sin(c.yaw),cs=Math.cos(c.yaw);
 const mass=[1460,1190,1570,1930,1840,1350,2490][c.model];
 const front=[1,1,.5,.5,0,0,0][c.model];
 const transfer=(braking?.134:-.064*Math.abs(gas))*Math.min(1,Math.abs(c.v)/5);
 const lateral=Math.min(1,Math.abs(c.v)/10)*(c.rack||0)*.133;
 let total=0,power=0,yawBias=0,skid=0;
 const rain=rules.weather===1||round.event==='Ливень';
 const speed=Math.abs(c.v);
 const water=rain?1:Math.max(0,1-(round.transit-(round.lastRain??-100))/31);
 let flood=0;
 if(round.jets97)for(const j in round.jets97){
 const [x,z,start]=round.jets97[j];
 const age=round.transit-start;
 flood=Math.max(flood,Math.min(1,age/3,(23-age)/5)*(1-((c.x-x)**2+(c.z-z)**2)/20))
 }
 for(let i=0;i<4;i++){
 const side=(i%2?1:-1),axle=i<2?1.46:-1.35;
 const x=c.x+sn*axle+side*.817*cs,z=c.z+cs*axle-side*.817*sn;
 const dx=Math.abs(x-9-123*Math.round((x-9)/123)),dz=Math.abs(z-9-87*Math.round((z-9)/87));
 const edge=Math.min(dx,dz),along=(dx<dz?z:x)-9,span=dx<dz?87:123;
 const u=along-span*Math.floor(along/span);
 const lawn=edge>4.22&&u>16&&u<25;
 const patch=edge<3.29?1:edge>4.22?(lawn?.54:.79):u>16&&u<25?.68:u>43&&u<55?.81:1;
 const load=(.5+(i<2?transfer:-transfer))*(.5+side*lateral);
 const tyre=c.panels?.[side>0?3:2];
 const puncture=side===c.flat108&&i<2||tyre?.depth>=28&&tyre.pos*axle>=0;
 // Low drainage strip on the approach to the culvert. See street-light.js.
 const strip=Math.max(0,1-((u-51)/5)**2-((edge-2.08)/1.28)**2);
 const ice=rules.weather===3?.52*strip:0;
 const lift=Math.max(flood,water*strip)*Math.min(.46,Math.max(0,speed-7)*.046);
 const bent=puncture?Math.min(1,Math.max(0,(tyre?.depth??28)-28)/17):0;
 const loss=Math.max(ice,lift);
 const contact=load*patch*(puncture?.54-.18*bent:1)*(1-loss)*(atlas.surface(x,z)<-.016?.75:1);
 skid=Math.max(skid,loss);
 yawBias+=side*load*((braking?.67:.23)*loss+.16*bent);
 total+=contact;power+=contact*(i<2?front:1-front)*2
 }
 return {yawBias,skid,grip:total,drive:Math.min(1.055,Math.sqrt(power)*(1+(1500-mass)*.000049))}
}
function driveCar(p,a,dt){
 const c=p.auto,clamp=x=>Math.max(-1,Math.min(1,x));
 const steer=clamp(a.x),gas=-clamp(a.y);
 c.horn=Math.max(0,c.horn-dt);
 if(c.hp===0)return;
 repairStep(p,a,dt);
 if(c.boot102&&(Math.abs(c.v)>=1||round.transit>=c.boot102))delete c.boot102;
 if(Math.abs(c.v)>1)c.dirt102=Math.min(8,(c.dirt102||0)+dt*Math.abs(c.v)*.012);
 if(Math.abs(c.v)>1&&!heard(p))p.engineTrail={x:c.x,z:c.z,until:round.transit+6};
 if(c.hide109&&(Math.abs(c.v)>.12||gas||c.horn||c.repair||c.boot102||c.hit>c.hide109-1.1))delete c.hide109;
 const stunned=c.stun>round.transit;
 const flat=(c.panels?.[2]?.depth>=28||c.flat108<0?1:0)-(c.panels?.[3]?.depth>=28||c.flat108>0?1:0);
 const damagedTyre=!!c.flat108||!!flat||c.panels?.[2]?.depth>=28;
 const goal=stunned?c.v:a.sprint?0:gas*(gas<0?6:damagedTyre?9:c.hp<35?11.5:17);
 // Traction is part of the match, independent of local visual settings.
 const van=c.model===6,sport=c.model===5,wagon=c.model===2||c.model===4;
 const wet=round.event==='Ливень'||rules.weather===1;
 const hydro=wet?Math.min(1,Math.max(0,(Math.abs(c.v)-11)/6))**2:0;
 const contact=contact80(c,a.sprint||gas*c.v<0,gas);
 const grip=contact.grip*(damagedTyre?.71:1)*(1-.21*hydro)*(round.event==='Ливень'||rules.weather===1?.76:rules.weather===3?.56:1);
 const braking=a.sprint||gas*c.v<0;
 const rate=braking?(a.sprint?24:18)*grip:gas?(van?6.85:sport?8.65:wagon?7.68:8)*contact.drive*Math.sqrt(grip):6;
 const speed=Math.abs(c.v);
 // A crushed front quarter limits steering travel even after the initial hit.
 const crushed=Math.max(c.panels?.[0]?.depth||0,c.panels?.[2]?.pos>0?c.panels[2].depth:0,c.panels?.[3]?.pos>0?c.panels[3].depth:0);
 const rackDamage=Math.max(0,Math.min(1,(crushed-22)/32));
 if(rackDamage)c.rack108=Math.round(rackDamage*100);
 const command=stunned?0:clamp(steer*(1-.33*rackDamage)+flat*.09*Math.min(1,speed/5));
 c.rack=(c.rack||0)+(command-(c.rack||0))*(1-Math.exp(-dt*(steer?13:21)));
 if(!steer&&Math.abs(c.rack)<.01)c.rack=0;
 // Limit lateral acceleration. Hard braking leaves less grip for turning.
 const demand=-c.rack*Math.sign(c.v)*Math.min(2.35,speed*.43)+contact.yawBias*Math.min(1,speed/7)*Math.sign(c.v);
 c.skid95=Math.round(contact.skid*100);
 const limit=(van?17.6:sport?20.6:wagon?19.5:20)*grip*(braking?.77:1)/Math.max(1,speed);
 const hand=a.sprint&&speed>5&&Math.abs(steer)>.28;
 const yawRate=clamp(demand/limit)*limit*(hand?1.24:1);
 const slip=clamp((demand-yawRate)*.17-(hand?.28*c.rack:0));
 c.handbrake=!!hand;
 c.slip=((c.slip||0)+(slip-(c.slip||0))*(1-Math.exp(-dt*9*grip)))*Math.min(1,speed/3);
 c.braking=!!braking&&speed>.2;
 c.v+=clamp((goal-c.v)/(rate*dt||1))*rate*dt;
 const responders=round.calls90?.length?response90(round):null;
 const n=Math.max(1,Math.ceil(Math.abs(c.v)*dt/.38));
 for(let i=0;i<n;i++){
 // Straighten small deviations when the steering control is released.
 const correction=Math.round(c.yaw/(Math.PI/2))*Math.PI/2-c.yaw;
 const align=!steer&&Math.abs(correction)<.35?correction*Math.min(5,Math.abs(c.v)):0;
 const turn=(align+yawRate)*dt/n;
 const yaw=c.yaw+turn;
 const heading=yaw-c.slip;
 let x=c.x+Math.sin(heading)*c.v*dt/n,z=c.z+Math.cos(heading)*c.v*dt/n;
 // Guide straight departures down the tapered apron. Steering always overrides it.
 if(!steer&&atlas.road(x/3,z/3)!==2){
 const bay=atlas.garages.find(g=>inBay(g,c.x,c.z,true));
 if(bay){
 const u=bay.axis?z-bay.z:x-bay.x,along=bay.axis?Math.cos(yaw):Math.sin(yaw);
 if(Math.abs(u)>4&&u*along*c.v>0&&Math.abs(along)>.94){
 const shift=bay.side*Math.abs(c.v)*dt/n*.53;
 if(bay.axis)x-=shift;else z-=shift
 }
 }
 }
 const onRoad=(x,z)=>{
 if(x<2||x>W*3-2||z<2||z>H*3-2)return false;
 if(stairSolid95(x,z,1.72))return false;
 if(atlas.road(x/3,z/3)===2||atlas.garages.some(g=>inBay(g,x,z,true)))return true;
 const dx=Math.abs(x-9-123*Math.round((x-9)/123)),dz=Math.abs(z-9-87*Math.round((z-9)/87));
 const span=dx<dz?87:123,along=(dx<dz?z:x)-9,u=along-span*Math.floor(along/span);
 // Only open stretches of verge. Keep station gates, trees and shops clear.
 return Math.min(dx,dz)<6.42&&(u<=26||(u>=42&&u<=49)||u>=span-19)
 };
 if(!onRoad(x,z)||![-1.75,1.75].every(d=>onRoad(x+d*Math.sin(yaw),z+d*Math.cos(yaw)))){c.v=0;break}
 if(responders?.some(o=>carContact(c,o,x,z,yaw))||all.some(q=>q.auto&&!isRider(q)&&carContact(c,q.auto,x,z,yaw))||atlas.fleet(round,all).some(base=>{
 const other=round.cars[base.id]??base;
 return other!==true&&Math.abs(other.x-x)<=5&&Math.abs(other.z-z)<=5&&carContact(c,other,x,z,yaw)
 }))break;
 const road=atlas.surface(x,z);
 if(!c.flat108&&Math.abs(c.v)>12&&road>.085&&atlas.surface(c.x,c.z)<.055){
 const cs=Math.cos(yaw),sn=Math.sin(yaw);
 c.flat108=atlas.surface(x+cs*.8,z-sn*.8)>atlas.surface(x-cs*.8,z+sn*.8)?1:-1;
 c.hp=Math.max(1,c.hp-6);c.bump=round.transit;
 effect('call',{x:x*16,y:z*16},.75,19,'Прокол')
 }
 if(road>.08&&Math.abs(c.v)>4)c.v*=Math.exp(-dt/n*.87);
 if(road>.03&&Math.abs(c.v)>8)c.v*=Math.exp(-dt/n*(van?.26:sport?.64:.48));
 c.x=x;c.z=z;c.yaw=yaw;strikeFurniture(c)
 }
 p.x=c.x*16;p.y=c.z*16;p.face=c.yaw;p.next=cell(p);p.noise=2;p.hidden=false;syncRiders(c)
}
function cityTravel(p){
 if(p.auto)return 'Прочность '+p.auto.hp+'% · '+crew(p.auto).length+'/'+capacity+' · '+(p.auto.v<-.1?'R · ':'')+Math.round(Math.abs(p.auto.v)*3.6)+' км/ч';
 if(p.trip)return 'Выход · '+stationName(p.trip.to)+' · '+Math.ceil((p.trip.leg+1)*6-round.transit)+' с';
 const s=stationNear(p);
 if(p.lift)return 'Эскалатор';
 if(!s)return '2 этаж';
 const train=cityPlatform(p);
 if(train)return train.ready?'F · В вагон · '+Math.ceil(3.5-train.phase)+' с':'Поезд через '+Math.ceil(train.arrival-round.transit)+' с';
 const n=p.deck?s.exit:s.entrance,d=Math.hypot(p.x-X(n),p.y-Y(n));
 if(d<55)return p.deck?'К жёлтой полосе · '+s.name:'F · Метро · '+s.name;
 const a=Math.atan2(X(n)-p.x,p.y-Y(n))+yaw;
 return 'М '+s.name+' '+('↑↗→↘↓↙←↖'[(Math.round(a*4/Math.PI)+8)%8])+' '+Math.round(d/16)+' м'
}
let platforms=[];
function railway(t,origin){
 if(atlas)return cityTrain(t,origin);
 const leg=Math.floor(t/9),phase=t-leg*9,gap=W===19?6:8,stops=[0,gap,0,-gap],from=origin+stops[leg%4],to=origin+stops[(leg+1)%4];
 const u=Math.max(0,(phase-5)/4),k=u*u*(3-2*u);
 return {leg,from,to,x:from+(to-from)*k,open:phase<5,phase}
}
function platform(p){
 if(atlas)return cityPlatform(p);
 if(rules.place!==9||p.trip)return;
 const n=cell(p),x=n%W,y=Math.floor(n/W);
 for(let i=-1;i<=1;i++){
 const stop=x+i;
 if(map[y*W+stop]!=='P'||Math.abs(p.x-X(y*W+stop))>54)continue;
 const origin=(W>>1)+Math.round((stop-(W>>1))/24)*24;
 const t=railway(round.transit,origin);
 return {type:'train',stop,origin,y,...t,ready:t.open&&t.from===stop}
 }
}
function board(p,o){
 p.strideSpeed=0;
 if(!o.ready||p.inside>=0)return;
 p.charge=p.progress=p.jump=p.slide=0;p.trip={origin:o.origin,y:o.y,leg:o.leg,to:o.to};p.dashing=p.ride=p.prop=false;
 passenger(p)
}
function chooseStation(p,key){
 const r=p.trip,t=railway(round.transit,r.origin);
 const idx=atlas?['a','b','c','d','stop5','stop6','stop7','stop8','stop9'].indexOf(key):['a','b','c'].indexOf(key);
 if(key==='use'&&t.open)return alight(p,t.from);
 if(idx<0)return;
 const goal=atlas?atlas.stops[idx].x:r.origin+(idx-1)*(W===19?6:8);
 if(goal===t.from&&t.open)return alight(p,goal);
 let arrival=t.leg+1;
 while(railway(arrival*(atlas?6:9),r.origin).from!==goal)arrival++;
 r.to=goal;r.leg=arrival-1
}
function alight(p,stop){
 warp(p,point(atlas?atlas.stops.find(s=>s.x===stop).entrance:p.trip.y*W+stop));p.trip=null;p.interact=.45
}
function passenger(p){
 const r=p.trip,t=railway(round.transit,r.origin);
 if(t.leg>r.leg)return alight(p,r.to);
 p.x=(t.x+.5)*48+(p.id%5-2)*19;p.y=(r.y-1)*48+(p.id<5?10:-10);
 p.next=p.trail=atlas?atlas.stops.find(s=>s.x===r.to).entrance:r.y*W+r.to;p.moving=false
}
function takeStairs(p,n){
 const end=stairs.get(n);
 if(end==null)return;
 p.lift={start:n,end,t:0};p.dashing=p.ride=p.prop=false;
 p.jump=p.slide=p.charge=p.progress=0;
 p.x=X(n);p.y=Y(n);p.next=p.trail=end
}
function climb(p,dt){
 const r=p.lift;
 r.t=Math.min(1,r.t+dt/2);
 p.y=Y(r.start)+(Y(r.end)-Y(r.start))*r.t;
 p.moving=false;
 if(r.t===1){
 const aim=p.aim;
 warp(p,point(r.end));p.lift=null;p.aim=aim;p.interact=.1
 }
}
function stationName(x){if(atlas)return atlas.stops.find(s=>s.x===x)?.name;return ['Парк','Центр','Речная'][1+Math.round((x-(W>>1)-24*Math.round((x-(W>>1))/24))/(W===19?6:8))]}
function travelText(p){
 if(p.caught)return '';
 if(atlas)return cityTravel(p);
 if(p.trip)return 'Выход · '+stationName(p.trip.to)+' · '+Math.ceil((p.trip.leg+1)*9-round.transit)+' с';
 const o=platform(p);
 if(o){
 if(o.ready)return 'F · Поезд до «'+stationName(o.to)+'» · '+Math.ceil(5-o.phase)+' с';
 let leg=o.leg+1;
 while(railway(leg*9,o.origin).from!==o.stop)leg++;
 return '«'+stationName(o.stop)+'» · поезд через '+Math.ceil(leg*9-round.transit)+' с'
 }
 if(mall)return p.lift?(p.deck?'Спуск на 1 этаж':'Подъём на 2 этаж'):p.deck?'2 этаж':'1 этаж';
 return ''
}
function pathCache(){
 // Compile reverse adjacency once. Destination distance fields are shared by bots.
 const size=map.length,start=new Uint32Array(size+1),links=[],queue=new Uint32Array(size);
 for(let m=0;m<size;m++){
 start[m]=links.length;
 if(!graph[m])continue;
 const from=atlas?.gates.get(m)??reverseStairs.get(m);
 for(const u of graph[m])if(u!==from&&deckOf(u)===deckOf(m))links.push(u);
 if(from!=null)links.push(from)
 }
 start[size]=links.length;
 const edges=Uint32Array.from(links),cache=new Map();
 return new Proxy({}, {get(_,key){
 const n=Number(key);if(!graph[n])return {};
 const known=cache.get(n);if(known)return known;
 const d=new Uint16Array(size);d.fill(65535);d[n]=0;queue[0]=n;
 for(let i=0,j=1;i<j;i++){
 const m=queue[i],cost=d[m]+1;
 for(let k=start[m],end=start[m+1];k<end;k++){
 const u=edges[k];if(d[u]===65535){d[u]=cost;queue[j++]=u}
 }
 }
 if(cache.size>=48)cache.delete(cache.keys().next().value);cache.set(n,d);return d
 }})
}
function startExtra(){
 round.event='';round.until=0;round.next=24;round.zone=0;
 if(rules.kind==='solo9'){
 const lead=net?blueIds.find(i=>seats.includes(i))??0:0;for(const p of all)p.r=p.startRed=p.id!==lead;
 regroup()
 }
 if(rules.kind==='mole'&&(!net||net.host)){
 const a=gang[Math.floor(Math.random()*gang.length)];a.spy=true;
 round.votes={};round.ballot=0;round.voted=false
 }
 if(rules.kind==='prop'){round.wait=18;round.total+=18;time+=18}
 if(rules.kind==='vault'){round.sequence=[0,1,2];if(rules.key%2)round.sequence.reverse()}
 if(rules.kind==='hub'){
 round.total=time=3600;
 for(const p of all){warp(p,point(base+(p.id%5-2)+(Math.floor(p.id/5)*W)));p.r=false}
 regroup()
 }
}
function stunt(p,key){
 if((key==='slide'&&p.sneak||key==='crawl113'||key==='slide'&&p.crawl113)&&!p.jump&&!p.ride&&!p.slide&&!p.swim70&&p.inside<0){
 if(p.crawl113)delete p.crawl113;else p.crawl113=true;
 return
 }
 if(key==='jump'||key==='ride')delete p.crawl113;
 if(key==='jump'){
 if(p.jump&&!(p.r&&p.job===1&&!p.double))return;
 if(p.inside>=0&&!p.roof)return;
 if(!p.jump)p.double=false;else {p.double=true;delete p.hood103}
 if(p.energy<.09)return;
 p.energy-=.09;p.jump=.55;p.vault=false;
 if(!p.double&&atlas&&!p.ride&&!p.slide&&!p.deck&&p.inside<0&&p.strideSpeed>.4){
 const x=p.x/16,z=p.y/16;
 for(const base of atlas.fleet(round,all)){
 const c=round.cars[base.id]??base;
 if(!c||c===true||c.driver!=null||c.model===6||c.hp===0||Math.abs(c.v)>.12||Math.abs(x-c.x)>4||Math.abs(z-c.z)>4)continue;
 const s=Math.sin(c.yaw),k=Math.cos(c.yaw),u=(x-c.x)*k-(z-c.z)*s,v=(x-c.x)*s+(z-c.z)*k;
 if(v<1.18||v>2.19||Math.abs(u)<.86||Math.abs(u)>1.93||!(Math.sign(u)*(p.travelX*k-p.travelY*s)<-.66))continue;
 p.jump=.39;p.vault=true;p.hood103=true;p.noise=.8;return
 }
 }
 const o=context(p);if(o?.type==='vault')use(p,o);
 if(p.roof){const a=objects[p.inside],b=objects.filter(o=>o.type==='roof'&&o!==a&&dist(o,a)<490).sort((u,v)=>dist(p,u)-dist(p,v))[0];if(b){p.leap={x:p.x,y:p.y,start:round.transit};p.inside=b.id;p.x=b.hx;p.y=b.hy;p.locked=10}}
 }else if(key==='slide'&&!p.slide&&p.energy>.27){p.slide=.53;p.energy-=.27}
 else if(key==='ride'&&!p.rideCD&&p.inside<0&&!p.jump){
 if(p.swim70)return;
 p.ride=p.ride?0:p.nextRide||1;
 if(p.ride)p.nextRide=p.ride%4+1;
 p.spinSpeed=p.lean65=0;p.rideCD=.45
 }
 else if(key==='dance')p.dance=4;
 else if(key==='class'&&!p.talent){
 p.talent=19;const j=p.job;
 if(p.r){
 if(j===0)p.silent=10;
 if(j===1){p.energy=1;p.speed=6}
 if(j===2)p.prop=10;
 if(j===3)effect('clone',p,5,40);
 if(j===4)p.rescue=10
 }else{
 if(!j)p.scan=14;
 if(j===1)p.speed=7;
 if(j===2)p.scope=12;
 if(j===3)for(const a of cops)if(dist(a,p)<280){a.speed=6;a.energy=1}
 if(j===4)for(const a of gang)if(a.inside>=0&&dist(p,objects[a.inside])<150)exitPlace(a)
 }
 }
}
function events(dt){
 for(const p of all){
 for(const k of ['speed','talent','slide','rideCD','dance','silent','prop','rescue'])p[k]=Math.max(0,(p[k]||0)-dt);
 if(p.moving)p.dance=p.prop=0;
 if(p.spy&&!p.caught&&!round.exposed&&Math.floor(elapsed/12)!==Math.floor((elapsed-dt)/12)){
 const a=gang.find(x=>!x.spy&&!x.caught);if(a)effect('call',a,3,50,'Наводка',false)
 }
 }
 if(rules.kind==='mole'&&!round.voted&&elapsed>=32){
 round.ballot=Math.max(0,49-elapsed);
 for(const p of gang)if(!members.has(p.id)&&p!==player&&!(p.id in round.votes))round.votes[p.id]=gang[(p.id+rules.key)%gang.length].id;
 if(!round.ballot){round.voted=true;
 const votes=Object.values(round.votes),winner=gang.slice().sort((a,b)=>votes.filter(x=>x===b.id).length-votes.filter(x=>x===a.id).length)[0];
 round.exposed=!!winner?.spy;tell(round.exposed?'Предатель раскрыт!':'Предатель продолжает давать наводки')
 }
 }
 if(round.until<=elapsed)round.event='';
 if(round.wait||rules.kind==='hub')return;
 if(elapsed>=round.next){
 round.event=happenings[(rules.key+Math.floor(round.next/36))%(rules.kind==='classic'?8:7)];round.next+=36;round.until=elapsed+16;
 if(round.event==='Блэкаут')round.black=16;
 if(round.event==='Перехват'){
 for(const a of gang)if(a.auto&&Math.abs(a.auto.v)>1&&!isRider(a))a.engineTrail={x:a.auto.x,z:a.auto.z,until:round.transit+12};
 tell('Перехват · патрули отслеживают шум двигателей')
 }
 if(round.event==='Тайник')effect('pulse',point(floor[rules.key%floor.length]),16,80,'+75 очков');
 if(round.event==='Последний поезд')for(const o of objects.filter(o=>o.type==='tunnel'))effect('pulse',o,15,42,'Экспресс к штабу');
 if(round.event==='Смена сторон'&&!gang.some(a=>a.caught)){for(const p of all){p.r=!p.r;p.hidden=false;p.cd.fill(0)}regroup();reveal=0}
 else if(round.event==='Смена сторон')round.event='Туман';
 if(round.event!=='Перехват')tell(round.event)
 }
 if(round.event==='Лунная ночь'){round.dark=true;for(const p of all)p.talent=Math.max(0,p.talent-dt*2)}
 for(const e of effects){
 if(e.type==='clone'){const m=nearestFree(e.x+35,e.y);if(walk(m))e.x+=dt*48}
 if(e.txt==='+75 очков'){const p=all.find(a=>dist(a,e)<42);if(p){p.score+=75;e.life=0;tell(p.name+' нашёл тайник')}}
 }
 if(time<60&&rules.kind!=='hide'&&!objective()){
 round.zone=Math.max(170,Math.hypot(c.width,c.height)*.53*time/60);
 for(const p of all)if(!p.caught&&!p.trip&&!p.lift&&!underground(p)&&Math.hypot(p.x-jpos.x,p.y-jpos.y)>round.zone){if(p.inside>=0)exitPlace(p);const k=.84*round.zone/Math.hypot(p.x-jpos.x,p.y-jpos.y);warp(p,point(nearestFree(jpos.x+(p.x-jpos.x)*k,jpos.y+(p.y-jpos.y)*k,[],p.deck)))}
 }
}
function vote(p,id){
 if(p.r&&round.ballot&&gang.some(a=>a.id===id)&&id!==p.id)round.votes[p.id]=id
}

const point=n=>({x:X(n),y:Y(n),n,deck:deckOf(n)});
let rules={kind:'classic',diff:1,place:0,weather:0},round,objects=[],effects=[],command='',coolNotice=0,uid=0,elapsed=0,vision=false;
function choose(){
 return {size:'medium',key:crypto.getRandomValues(new Uint32Array(1))[0],kind:$('kind').value,diff:+$('diff').value,place:10,weather:+$('weather').value}
}
function prep(plan){
 rules=plan||{size:'classic',key:0,kind:'classic',place:0,diff:1,weather:0};
 if(!Object.hasOwn(modes,rules.kind))rules.kind='classic';
 radioLines=[];$('comms').textContent=$('compass').textContent=$('phrase').value='';elapsed=0;command='';vision=false;effects=[];objects=[];uid=0;lastStep=0;lastBeat=0;
}
function nearestFree(x,y,used=[],deck=0,reserved=null){
 let best=-1,score=Infinity;
 for(const n of floor){if(atlas&&(atlas.gates.has(n)||n>=W*H&&n<W*(H+11)))continue;if(mall&&(deckOf(n)!==deck||stairs.has(n)||reverseStairs.has(n)))continue;const d=(X(n)-x)**2+(Y(n)-y)**2;if(d<score&&!reserved?.has(n)&&!used.includes(n)&&!('UVP0123'.includes(map[n]))){best=n;score=d}}
 return best
}
function populate(side){
 const used=[base,...(atlas?.gates.keys()||[])],slots=[];
 // Leave the workshop and its entrances clear of pickups and hiding spots.
 const reserved=new Set();
 if(atlas)for(const g of atlas.garages){
 for(let x=Math.floor(g.x/3)-6;x<=Math.ceil(g.x/3)+6;x++)
 for(let z=Math.floor(g.z/3)-6;z<=Math.ceil(g.z/3)+6;z++)
 if(x>=0&&z>=0&&x<W&&z<H&&inBay(g,x*3+1.5,z*3+1.5,true))reserved.add(z*W+x)
 }
 platforms=[];
 if(rules.place===9)for(let i=0;i<map.length;i++)if(map[i]==='P'&&(i%W-(W>>1))%24===0)platforms.push(i);
 const {kind,diff}=rules;
 const total=atlas?360:rules.public?110:W>=80?W*4:rules.size==='classic'?125:rules.size==='small'?150:rules.size==='large'?230:185;
 const wait=kind==='hide'?30:0;
 if(atlas)atlas.impacts=new Map();
 round={cabs:[],pushes:{},cars:{},broken:{},transit:0,total:total+wait,wait,black:0,power:0,dark:kind==='night',sent:0,alarm:null,report:'',reportTime:0};
 time=round.total;marks=[];const w=c.width,h=c.height;
 function put(type,x,y,group=0){
 const upstairs=['key','gem'].includes(type)?objects.length===1:type==='power'||(y>.65&&type!=='tunnel');
 const deck=mall&&upstairs?1:0;
 const n=nearestFree(x*w,y*h,used,deck,reserved);used.push(n);let obj={...point(n),type,group,id:objects.length};objects.push(obj);return obj
 }
 for(let i=0;i<5;i++){
 const blue=blueIds[i],r=redIds[i],n=atlas?nearestFree((82.5+(i%2)*.6)*S,(40.5+Math.floor(i/2)*2)*S,used):nearestFree(jpos.x+[-48,48,0,-48,48][i],jpos.y+[0,0,-48,48,48][i],used);
 slots[blue]=n;used.push(n);
 const pos=[[.06,.08],[.94,.91],[.07,.92],[.93,.07],[.5,.08]][i];
 slots[r]=atlas?nearestFree([16.5,112.5,57.5,71.5,98.5][i]*S,[29.5,63.5,87.5,5.5,63.5][i]*S,used):nearestFree(w*pos[0],h*pos[1],used,mall?i%2:0);used.push(slots[r])
 }
 if(kind==='heist'||kind==='vault'||kind==='escape'){
 for(const [x,y] of [[.28,.25],[.73,.28],[.56,.73]])put(['vault','heist'].includes(kind)?'gem':'key',x,y);
 put(['vault','heist'].includes(kind)?'bank':'exit',.13,.53)
 }
 put('power',.72,.56);
 if(!atlas){
 put('tunnel',.17,.22,1);put('tunnel',.82,.78,1);put('tunnel',.16,.8,2);put('tunnel',.85,.21,2);
 if(W>=80)for(let i=0;i<W/10;i++){
 const k=(i+.5)/(W/10);put('tunnel',k,.35,3+i);put('tunnel',1-k,.65,3+i)
 }
 }
 for(let i=0;i<W/3;i++)put(i%2?'bin':'closet',.08+rnd()*.84,.1+rnd()*.82);
 for(let i=0;i<map.length;i++)if(map[i]==='H'&&map[i-1]!=='H'&&map[i-W]!=='H'){
 const a=i+1+W*2,b=i+1-W;
 const door=[a,b].find(j=>walk(j)&&deckOf(j)===deckOf(i)&&!used.includes(j)&&!stairs.has(j)&&!reverseStairs.has(j));if(!door)continue;
 used.push(door);objects.push({...point(door),type:'door',id:objects.length,hx:X(i)+48,hy:Y(i)+24,top:i});
 const rail=[i-1,i+3,i+W-1,i+W+3].find(j=>walk(j)&&deckOf(j)===deckOf(i)&&!used.includes(j)&&!stairs.has(j)&&!reverseStairs.has(j));
 if(rail!=null&&(atlas?district(point(i)):rules.place)!==7){used.push(rail);objects.push({...point(rail),type:'roof',id:objects.length,hx:X(i)+48,hy:Y(i)+24,top:i})}
 }
 const names=['Яша','Луч','Зоя','Макс','Тень','Тим','Саша','Яна','Ника','Лёва'];
 all=slots.map((n,i)=>{
 const me=net?members.get(i)?.profile:(i===(side?2:0)?identity():null);
 return {...point(n),r:isRed(i),startRed:isRed(i),id:i,next:n,old:n,aim:n,caught:false,safe:0,step:0,trail:n,dir:1,face:0,energy:1,
 km:0,steps:0,activeSeconds:0,gear:fit(me?.gear||{actor:[0,2,1,0,2,0,2,1,1,0][i]}),badge:!!me?.badge,job:me?.job??i%5,name:me?.name||names[i],look:me?.look??0,tint:me?.tint??i%5,boost:me?.boost||false,
 score:0,caps:0,saves:0,jobs:0,cd:[0,0,0,0],flash:0,scan:0,camo:0,scope:0,noise:0,cover:0,inside:-1,roof:false,carry:-1,interact:0,blink:0,emotion:'',emote:0,jump:0,locked:0}
 });
 startExtra();regroup();player=all[net&&side!=null?net.id:side?2:0];red=player.r;spawns=slots;energy=1;
 // Place human teammates near the same curb after generating objectives,
 // so every client keeps identical object ids regardless of lobby membership.
 if(atlas&&net&&rules.startAt==null){
 for(const team of [gang,cops]){
 const friends=team.filter(a=>seats.includes(a.id));
 if(friends.length<2)continue;
 const lead=friends[0],car=nearbyCar(lead);if(!car)continue;
 const occupied=new Set(all.map(cell));
 for(const buddy of friends.slice(1,capacity)){
 if(Math.hypot(buddy.x/16-car.x,buddy.y/16-car.z)<5.4)continue;
 const n=floor.filter(k=>k<W*H&&!occupied.has(k)&&atlas.road(X(k)/S,Y(k)/S)&&Math.hypot(X(k)/16-car.x,Y(k)/16-car.z)<5.4)
 .sort((a,b)=>dist(point(a),lead)-dist(point(b),lead))[0];
 if(n==null)continue;
 occupied.add(n);Object.assign(buddy,point(n),{next:n,old:n,aim:n,trail:n});spawns[buddy.id]=n
 }
 }
 }
 if(atlas&&rules.startAt!=null){
 const stop=atlas.stops.find(s=>s.place===rules.startAt)||atlas.stops[0];
 warp(player,point(rules.startAt===9?stop.exit:stop.entrance))
 }
 yaw=atlas&&!red?-.38:player.y<jpos.y&&red?Math.PI:0;
 $('hint').textContent=({10:'На бегу можно перепрыгнуть ограду. Разбойник может разбить витрину броском камня. У остановки нажми F для посадки в автобус или 4 для вызова такси. Гаражи отмечены ключом. В гараже остановись и нажми 4 для ремонта. F у стоящей машины — за руль или в салон к товарищу. WASD — ехать, Shift — тормоз, 1 — сигнал. Для выхода остановись и нажми F. Иди к знаку М и нажми F. На жёлтой полосе нажми F при открытых дверях. Выбери район кнопкой или клавишами 1–9. Клавиша M или нажатие на мини-карту откроет схему.',4:'Входи в классы через открытые двери. ',7:'Подойди к эскалатору и нажми F или шагни вперёд. ',9:'Подойди к жёлтой метке на платформе и нажми F, когда поезд остановится. Выбери выход кнопкой или клавишами 1–3. '}[rules.place]||'')+modes[kind][1];
 $('results').replaceChildren();$('again').disabled=false;$('endExit').hidden=true;
}
function regroup(){cops=all.filter(a=>!a.r);gang=all.filter(a=>a.r)}
const objective=()=>['escape','heist','vault'].includes(rules.kind);
const active=()=>['run','guest','city'].includes(mode);
const flashOn=p=>p.flash>0;
const dark=()=>round?.dark||round?.black>0;
function tell(text){round.report=text;round.reportTime=2.7}
function effect(type,p,dur,r=0,txt='',team=null){
 effects.push({deck:p.deck||0,x:p.x,y:p.y,id:uid++,type,life:dur,dur,r,txt,team});if(effects.length>22)effects.shift()
}
function heard(p){
 return effects.some(e=>e.type==='smoke'&&dist(p,e)<e.r)
}
function canSee(p,a){
 if(p.trip||a.trip||p.lift||a.lift)return false;
 if(p.caught||p.safe>0||p.x<0||round.wait>0)return false;
 const d=dist(p,a),fog=round.event==='Туман'||rules.weather===2?.67:1;
 if(p.inside>=0&&!p.roof)return false;if(p.prop)return d<36;
 if(d>600||!p.roof&&!a.roof&&!clearView(a,p))return false;
 if(heard(a)||heard(p))return d<40;
 const beam=a.flash>0&&d<330&&((p.x-a.x)*Math.sin(a.face)+(p.y-a.y)*Math.cos(a.face))>d*.79;
 if(beam)return true;
 const bonus=a.scope>0?1.85:1;
 return d<(p.hidden?44:p.noise>0?340:p.crawl113?93:dark()?108:inShade(p)?151:285)*bonus*fog
}
function spot(p){
 if(mall&&p!==player&&p.deck!==player.deck)return false;
 if(mode==='city')return p.x>=0;
 if(!activeGame()||p===player||p.r===player.r||p.caught)return true;
 if(p.x<0||round.wait>0)return false;if(p.prop&&dist(p,player)<300)return true;
 return player.r?dist(player,p)<(dark()?245:395)||p.flash>0||p.emote>0&&!p.privateCall:cops.some(a=>canSee(p,a))
}
function context(p){
 if(p.lift||p.trip||p.commute||p.climbing||p.leap||p.drop65)return null;
 if(p.auto)return {type:'park'};
 const driver=seatOffer(p);if(driver)return {type:'joinCar',driver};
 if(p.inside>=0)return {type:'out'};
 if(stairs.has(cell(p)))return {type:'stairs'};
 const train=platform(p);if(train?.ready)return train;
 if(atlas){
 const s=stationNear(p),n=s&&(p.deck?s.exit:s.entrance);
 if(s&&dist(p,point(n))<55)return {type:'metro',n}
 }
 // A smashed storefront can be entered only from the pavement on its own side.
 if(atlas&&!p.deck&&!p.ride&&!p.bridge95){
 for(const key in round.broken){
 if(!key.startsWith('pane/'))continue;
 const [,x,z,side]=round.broken[key];
 const d=side*(p.y/16-z);
 if(d<0||d>2.35||Math.abs(p.x/16-x)>1.52)continue;
 const room=objects.find(o=>o.type==='door'&&o.top===Number(key.split('/')[1]));
 if(room)return {type:'window96',room,key}
 }
 }
 const by=objects.filter(o=>dist(o,p)<48&&!['bank','exit','gem','key'].includes(o.type)).sort((a,b)=>dist(a,p)-dist(b,p))[0];
 if(by)return by;
 const platform65=stop65(p);
 if(platform65){
 const b=nextBus(platform65,round.transit);
 return {type:b.open&&b.from===platform65.id?'shuttle':'stand',s:platform65}
 }
 const car=nearbyCar(p);if(car)return {type:'car',car};
 const n=cell(p);
 for(const step of [1,-1,W,-W])if(map[n+step]==='f'&&walk(n+2*step)&&dist(p,point(n+step))<66&&Math.abs(X(n+step)-p.x)<65&&Math.abs(X(n+2*step)-p.x)<130)return {...point(n+2*step),type:'vault'};
 return null
}
const verbs={window96:'Через окно',shuttle:'В автобус',stand:'Остановка',joinCar:'В салон',car:'За руль',park:'Выйти',metro:'В метро',stairs:'Эскалатор',train:'Сесть в поезд',out:'Выйти',door:'Войти',roof:'Наверх',power:'Щиток',bin:'В бак',closet:'В шкаф',vault:'Перелезть',tunnel:'В тоннель'};
function warp(p,o){
 p.bridge95=null;
 p.swim70=false;p.floor70=0;
 p.strideSpeed=0;
 delete p.commute;delete p.climbing;delete p.leap;delete p.drop65;
 if(p.auto)leaveCar(p);
 p.search=null;
 p.x=o.x;p.y=o.y;p.deck=o.deck||0;p.next=p.trail=cell(p);p.aim=p.next;p.cover=0;p.hidden=false;p.interact=.85
}
function exitPlace(p){
 delete p.climbing;delete p.leap;
 const obj=objects[p.inside];if(obj)warp(p,obj);p.inside=-1;p.floor70=0;p.roof=false;p.locked=0
}
function use(p,o){
 if(!o||p.interact>0||p.caught)return;
 p.interact=.75;
 if(o.type==='shuttle'||o.type==='stand')return transit65(p,o.s,o.type==='stand'?'d':'use');
 if(o.type==='joinCar'&&seatOffer(p)===o.driver)return sit(p,o.driver.auto);
 if(o.type==='car')return boardCar(p,o.car);
 if(o.type==='metro'){warp(p,point(atlas.gates.get(o.n)));p.interact=.32;return}
 if(o.type==='stairs')return takeStairs(p,cell(p));
 if(o.type==='train')return board(p,o);
 if(o.type==='out'){
 const drop=p.roof&&atlas&&human(p);
 const ox=p.x,oy=p.y;
 exitPlace(p);
 if(drop){p.drop65={x:ox,y:oy,start:round.transit};p.interact=1.3}
 return
 }
 if(o.type==='vault'){
 const from={x:p.x,y:p.y};
 warp(p,o);p.over96=from;p.jump=.39;p.vault=true;p.noise=1;return
 }
 if(o.type==='window96'){
 if(!round.broken[o.key]||p.ride||p.jump)return;
 p.over96={x:p.x,y:p.y};p.jump=.39;p.vault=true;p.noise=1;o=o.room
 }
 if(o.type==='power'){
 if(round.power>0)return;
 round.black=round.black?0:24;round.power=6;tell(round.black?'Свет отключён на 24 секунды':'Освещение восстановлено');effect('pulse',o,2,68);return
 }
 if(o.type==='tunnel'&&round.event==='Последний поезд'){warp(p,jpos);return}
 if(o.type==='tunnel'){warp(p,objects.find(a=>a.type==='tunnel'&&a.group===o.group&&a!==o));p.interact=2.5;return}
 const occupant=all.find(a=>a.inside===o.id&&!(o.type==='door'&&a.r===p.r&&human(a)&&human(p)));
 if(occupant){
 if(occupant.r!==p.r){exitPlace(occupant);occupant.safe=0;tell('Укрытие обнаружено!')}
 return
 }
 delete p.extend112;delete p.crawl113;p.inside=o.id;p.lower90=false;p.floor70=0;p.roof=o.type==='roof';p.locked=12;p.ride=0;
 if(p.roof&&atlas&&human(p)){
 p.climbing={x:o.x+Math.sign(o.hx-o.x)*16,y:o.y,start:round.transit};
 p.interact=1.65
 }
 if(o.hx){p.x=o.hx;p.y=o.hy}
}
const skills=[['Фонарик','Следы','Свисток','Бинокль'],['Дым','Ложный след','Камешек','Камуфляж']];
// The first solid tile stops the stone. Only the two glazed frontages break.
function hitWindow(p){
 if(!atlas||p.deck||p.inside>=0||p.auto)return false;
 const sn=Math.sin(p.face),cs=Math.cos(p.face);
 for(let d=3;d<=215;d+=3){
 const x=p.x+d*sn,y=p.y+d*cs,n=cell({x,y,deck:0});
 if(map[n]!=='H'){
 if(!walk(n))break;
 continue
 }
 const sector=atlas.sectors[atlas.index(x/S,y/S)];
 if(![0,1,3].includes(sector.place)||Math.abs(cs)<.06)break;
 let first=n;
 for(let k=0;k<2&&map[first-1]==='H';k++)first--;
 if(map[first-W]==='H')first-=W;
 const side=cs<0?1:-1;
 const z=(Math.floor(first/W)+(side>0?2:0))*S;
 const t=(z-p.y)/cs;
 const hit=p.x+t*sn,local=(hit-(first%W+1.5)*S)/16;
 if(t<=0||t>215||Math.abs(Math.abs(local)-2.55)>1.54)break;
 const key='pane/'+first+'/'+side+'/'+Math.sign(local);
 if(!round.broken[key]){
 round.broken[key]=[round.transit,hit/16,z/16,side];
 effect('stone',{x:hit,y:z,deck:0},4,90,'Звон стекла');
 return true
 }
 break
 }
 return false
}
function cone70(p){
 if(!atlas||p.ride||p.deck||p.auto||p.inside>=0||p.jump||p.trip||p.commute)return;
 for(const o of atlas.around(p.x/16,p.y/16)||[]){
 if(o.id!=='cone'||round.broken[o.key])continue;
 const q=round.pushes[o.key]||o;
 if(Math.hypot(q.x-p.x/16,q.z-p.y/16)<1.54)return o
 }
}
// Same stations as access95 in Blender, coordinates here are metres.
function stairSolid95(x,z,r){
 const lane=9+123*Math.round((x-9)/123),side=x>lane?1:-1;
 if(Math.abs(x-lane-side*6.2)>r)return false;
 const base=27+87*Math.round((z-27)/87),u=(z-base)*side;
 return base<=201&&base>=27&&(base+lane)%2===0&&u>1.08&&u<7.35
}
function crossing95(p){
 if(!atlas||p.auto||p.deck||p.inside>=0||p.caught||p.trip||p.commute||p.jump||p.slide||p.ride||p.prop||p.lift||p.fall||p.interact>0)return;
 for(const {x,z} of atlas.bridges95){
 const s=p.x/16>x?1:-1;
 if(Math.hypot(p.x/16-x-s*6.2,p.y/16-z-s*7.7)<1.85)return {x,z,s,u:0,h:0}
 }
}
function overpass95(p,dt){
 const b=p.bridge95;
 // Signed distance from the middle of the deck. Slow down on steps.
 b.u=Math.min(27.8,b.u+dt*(Math.abs(b.u-13.9)>6.2?3.15:5.55));
 const v=13.9-b.u,a=Math.abs(v),side=Math.sign(v)*b.s;
 p.x=16*(b.x+b.s*Math.max(-6.2,Math.min(6.2,v)));
 p.y=16*(b.z+side*Math.max(0,a-6.2));
 b.h=4.95*Math.min(1,Math.max(0,(13.75-a)/6.48));
 p.face=a>6.2?(b.s>0?Math.PI:0):-b.s*Math.PI/2;
 p.moving=true;p.dashing=a<6.2;p.hidden=false;
 if(b.u>=27.8){p.bridge95=null;p.interact=.75;p.next=p.trail=cell(p);p.dashing=false}
}
// Match-local equipment and contracts. Timers run on the simulation clock.
function kit128(p){
 return p.pack??={bag:[0,1,2,3],boot:[4,5],home:[0,1,2,3,4,5],cd:0,done:0,bits:0,points:[],offer:-1}
}
const contracts127=['Тайная доставка','По следам машины','Уличная гонка','Операция вдвоём','Капсула времени','Дело в банке','Погоня по кольцу','Просьба прохожего'];
const equip128=['Дым','Фонарь','Бинокль','Отмычка','Маячок','Ремкомплект'];
function jobs127(p,k){
 const seed=rules.key>>>0,slot=Math.floor(round.transit/90);
 const stations=atlas.stops.map(s=>({...point(s.entrance),name:s.name}));
 const pick=(arr,i)=>arr[(seed+slot*7+i)%arr.length];
 const at=(v,name)=>({x:v.x*16,y:v.z*16,name,deck:0});
 const cars=atlas.fleet(round,all).filter(c=>!c.route&&!c.medic&&!round.cars[c.id]);
 const doors=objects.filter(o=>o.type==='door');
 const base=pick(stations,0),last=pick(stations,3);
 const street=i=>at(pick(atlas.shelters,i),'Контрольная точка');
 const door=doors.length?pick(doors,2):base;
 if(k===1&&cars.length){const c=pick(cars,0);return [{...at(c,'Пропавшее авто'),missing:c.id},at(pick(atlas.garages,1),'Гараж')]}
 if(k===2)return [street(0),street(1),street(2)];
 if(k===3)return [base,last];
 if(k===4)return [base,pick(stations,1),last];
 if(k===5)return [{x:door.x,y:door.y,name:'Сейф · нужна отмычка'},last];
 if(k===6){const c=atlas.fleet(round,all).find(c=>c.route&&!c.medic&&!round.cars[c.id]);if(c)return [{...at(c,'Перехвати машину'),followCar:c.id},street(2)]}
 if(k===7)return [at(pick(atlas.shelters,3),'Прохожий'),last];
 return [base,last]
}
function event127(p){
 if(!atlas||!human(p)||rules.public||rules.custom||rules.kind==='hub')return;
 const b=kit128(p),now=round.transit;
 if(b.next>now)return;b.next=now+.2;
 if(b.tag!=null&&b.tagUntil>now){
 const c=all.find(a=>a.auto?.id===b.tag)?.auto||atlas.fleet(round,all).find(c=>c.id===b.tag);
 if(c)b.location={x:16*c.x,y:16*c.z,name:'Маячок'}
 }else delete b.location;
 if(b.live&&b.until<=now){b.live=false;b.tip='Время вышло';b.points=[]}
 const slot=Math.floor(now/90);
 if(!b.live&&b.offer!==slot&&b.done<2&&time>20){
 b.offer=slot;b.tip='';b.step=0;b.open=false;
 b.kind=((rules.key>>>0)+slot*3)%contracts127.length;
 if(b.kind===3&&(!net||![...members.keys()].some(i=>p.id!==i&&all[i].r===p.r)))b.kind=7;
 b.points=jobs127(p,b.kind);b.until=Math.min((slot+1)*90,now+time)
 }
 if(p.caught||p.deck||p.trip||p.inside>=0)return;
 const npc=atlas.shelters.find(s=>Math.hypot(p.x/16-s.x,p.y/16-s.z)<6);
 if(!b.live&&npc&&b.npc!==npc.id&&b.done<2&&time>25&&b.kind!==7){
 b.npc=npc.id;b.kind=7;b.points=jobs127(p,7);b.points[0]={x:npc.x*16,y:npc.z*16,name:'Прохожий'};b.tip='Прохожий просит помочь'
 }
 if(!b.live)return;
 const o=b.points[b.step];if(!o)return;
 if(o.followCar!=null||o.missing!=null){
 const id=o.followCar??o.missing;
 const c=all.find(a=>a.auto?.id===id)?.auto||round.cars[id]!==true&&round.cars[id]||atlas.fleet(round,all).find(c=>c.id===id);
 if(c){o.x=16*c.x;o.y=16*c.z}
 }
 const r=b.kind===2||b.kind===6?14:7;
 if(Math.hypot(p.x-o.x,p.y-o.y)>r*16)return;
 if(b.kind===2&&(!p.auto||isRider(p))){b.tip='Нужно быть за рулём';return}
 if(b.kind===1&&b.step===1&&(!p.auto||b.points[0].missing!=null&&p.auto.id!==b.points[0].missing)){b.tip='Приедь на пропавшей машине';return}
 if(b.kind===3&&![...members.keys()].some(i=>i!==p.id&&all[i].r===p.r&&!all[i].caught&&dist(all[i],p)<160)){b.tip='Дождись напарника в радиусе 10 м';return}
 if(b.kind===5&&!b.step&&!b.open){b.tip='Открой сейф отмычкой';return}
 if(b.kind===1&&b.step===0&&o.missing!=null&&p.auto?.id!==o.missing){b.tip='Сядь в пропавшую машину';return}
 if(b.kind===4)b.bits|=1<<Math.min(9,district(p));
 b.step++;b.tip='';
 if(b.step===b.points.length){
 b.done++;b.live=false;b.place=Math.min(9,district(p));b.points=[];b.tip='Выполнено · +30 монет и 60 XP в конце матча';
 effect('pulse',p,1,45)
 }
}
function kitAction128(p,key){
 if(!atlas||!human(p)||rules.public||rules.custom||rules.kind==='hub')return;
 const b=kit128(p),now=round.transit;
 const [,op,n,id]=key.split('/'),i=+n;
 if(op==='accept'&&!b.live&&b.points.length&&b.until>now&&b.done<2){
 b.live=true;b.until=now+Math.min(time,b.kind===2?75:135);b.tip='';return
 }
 if(op==='cancel'&&b.live){b.live=false;b.points=[];b.tip='Отменено';return}
 if(op==='car'&&!p.auto&&!p.usedCar&&p.gear?.model>=0&&!p.deck&&p.inside<0&&!p.trip){
 const parked=atlas.fleet(round,all).filter(c=>!c.route&&!round.cars[c.id]&&!c.medic).sort((a,c)=>Math.hypot(p.x/16-a.x,p.y/16-a.z)-Math.hypot(p.x/16-c.x,p.y/16-c.z))[0];
 if(parked){round.cars[parked.id]={...parked,model:p.gear.model,paint:p.gear.paint,kit:p.gear.kit,hp:100,ownerTag:p.id+1};p.usedCar=true;b.car={x:parked.x*16,y:parked.z*16,name:'Личная машина'}}
 return
 }
 if(!Number.isInteger(i)||i<0||i>5)return;
 const stash=p.auto?b.boot:p.inside>=0?b.home:null;
 if(op==='take'||op==='store'){
 if(!stash)return;
 const [from,to]=op==='take'?[stash,b.bag]:[b.bag,stash];
 if(from.includes(i)&&to.length<(to===b.bag?4:6)){from.splice(from.indexOf(i),1);to.push(i)}
 return
 }
 if(!b.bag.includes(i))return;
 if(op==='give'){
 const a=all[+id];
 if(!a||a===p||!human(a)||a.r!==p.r||a.caught||dist(a,p)>96||a.inside!==p.inside||kit128(a).bag.length>=4)return;
 kit128(a).bag.push(i)
 }else if(op==='use'&&b.cd<=now){
 if(i===0)effect('smoke',p,5,85);
 if(i===1)p.flash=12;
 if(i===2)p.scope=10;
 if(i===3){
 if(b.kind!==5||!b.live||b.step||Math.hypot(p.x-b.points[0].x,p.y-b.points[0].y)>112)return;
 b.open=true
 }
 if(i===4){
 const c=p.auto||nearbyCar(p);if(!c)return;
 b.tag=c.id;b.tagUntil=now+45
 }
 if(i===5){
 if(!p.auto||isRider(p)||Math.abs(p.auto.v)>1||p.auto.hp>=100)return;
 p.auto.hp=Math.min(100,p.auto.hp+40);delete p.auto.flat108
 }
 b.cd=now+10
 }else return;
 b.bag.splice(b.bag.indexOf(i),1)
}
function action(p,key){
 if(!p||p.over96||p.bridge95||p.commute||p.climbing||p.leap||p.drop65||p.fall>0||p.lift||p.caught||round.wait>0&&!p.r)return;
 if(typeof key==='string'&&key.startsWith('kit/'))return kitAction128(p,key);
 if(key==='use'){
 const b=crossing95(p);
 if(b){p.bridge95=b;p.hidden=false;p.sneak=false;p.charge=p.progress=0;return}
 }
 if(p.auto){
 if(key==='use'&&!p.interact&&Math.abs(p.auto.v)<1)return leaveCar(p);
 if(isRider(p)){
 if(key==='b')p.auto.request=round.transit+4;
 return
 }
 if(key==='d'){
 const c=p.auto;
 if(!c.repair&&c.hp>0&&c.hp<100&&Math.abs(c.v)<1&&garageAt(c)) {c.v=0;c.repair=3;delete c.boot102}
 else if(!c.repair&&c.hp>0&&Math.abs(c.v)<1){
 if(c.boot102)delete c.boot102;else c.boot102=round.transit+7
 }
 return
 }
 if(key==='b'){
 if(p.r&&Math.abs(p.auto.v)<.12&&p.auto.hp>0&&!p.auto.repair&&!p.auto.horn){
 if(p.auto.hide109)delete p.auto.hide109;else p.auto.hide109=round.transit+1.1
 }
 p.auto.v=0;p.auto.slip=0;p.auto.braking=true}
 if(key==='a'&&!p.auto.horn){p.auto.horn=1.6;p.noise=2}
 return
 }
 if(p.trip)return chooseStation(p,key);
 if(atlas&&objects[p.inside]?.type==='door'&&(key==='a'||key==='b')&&!p.floor70){
 if(p.switch112>round.transit)return;
 p.switch112=round.transit+.34;
 const rooms=round.rooms112??={},id=p.inside;
 const flags=(rooms[id]||0)^(key==='a'?1:2);
 if(flags)rooms[id]=flags;else delete rooms[id];
 if(key==='a'&&(flags&1)&&!p.extend112){p.locked+=3;p.extend112=true}
 return
 }
 if((key==='d'||key==='c')&&atlas&&objects[p.inside]?.type==='door'){
 if(p.nextFloor>round.transit)return;
 const floor=p.floor70||0;
 p.floor70=key==='d'?(floor===1?-1:floor===-1?0:1):(floor===1?0:floor===-1?1:-1);
 p.lower90=false;
 p.nextFloor=round.transit+.82;
 p.x=objects[p.inside].hx;p.y=objects[p.inside].hy;return
 }
 if(key==='c'&&cone70(p)){
 const o=cone70(p);
 round.broken[o.key]=[round.transit,p.face,1.52];p.throw70=round.transit+.48;
 effect('stone',{x:p.x+Math.sin(p.face)*45,y:p.y+Math.cos(p.face)*45},1,35,'Стук');return
 }
 if(key==='d'&&stop65(p))return transit65(p,stop65(p),key);
 if(['jump','slide','crawl113','ride','dance','class'].includes(key))return stunt(p,key);
 if(key==='use')return use(p,context(p));
 if(p.inside>=0&&!p.roof)return;
 const idx=['a','b','c','d'].indexOf(key);
 if(idx<0||p.cd[idx]>0)return;
 p.cd[idx]=([11,14,13,20][idx])*(p.boost&&!net?.arena&&!rules.public ? .92 : 1);
 if(!p.r){
 if(idx===0)p.flash=7;
 if(idx===1)p.scan=8;
 if(idx===2){effect('call',p,6,100,'Ко мне!',false);p.privateCall=true;p.emote=3;p.emotion='Свисток'}
 if(idx===3)p.scope=6;
 }else{
 if(idx===0)effect('smoke',p,5,85);
 if(idx===1){const n=cell(p),path=graph[n];if(path?.length){
 let cur=n;for(let j=0;j<4;j++){const to=graph[cur].slice().sort((a,b)=>paths[n][b]-paths[n][a])[0];marks.push({n:cur,t:time,angle:Math.atan2(Y(to)-Y(cur),X(to)-X(cur))});cur=to}
 effect('decoy',point(cur),5,25)
 }}
 if(idx===2&&!hitWindow(p)){const n=nearestFree(p.x+Math.sin(p.face)*215,p.y+Math.cos(p.face)*215,[],p.deck);effect('stone',point(n),4,75,'Шорох')}
 if(idx===3){p.camo=7;p.noise=0}
 }
}
let rearView=false;
function issue(key){
 if(!active())return;
 if(key==='slide'&&!player.auto&&(stealth||keys.KeyC||player.crawl113))key='crawl113';
 if(player.auto&&key==='c'){rearView=!rearView;return}
 if(net&&(!net.host||net.private129))send(net.conn,{type:'act',key});else action(player,key)
}
function signal(p,j){
 if(!p||p.emote>0||!Number.isInteger(j)||j<0||j>=calls.length)return;
 p.privateCall=j<4;p.emotion=calls[j];p.emote=3.5;
 effect('call',p,5,46,p.emotion,j<4?p.r:null)
}
const calls=['Ко мне!','Нужна помощь','За мной','Опасность','Привет!','Отлично!','Спасибо!','Обнять'];
function shiftRoom(p,a,dt){
 const o=objects[p.inside];if(!o)return;
 if(!o.hx)return;
 const len=Math.max(1,Math.hypot(a.x,a.y));
 const type=district(p),room=type===4?1:type===7?2:type===5?3:type===1?0:o.top%4;
 const width=!p.floor70&&room===1?24:!p.floor70&&room===3?29:48;
 p.x=Math.max(o.hx-(p.floor70===-1?26:width),Math.min(o.hx+width,p.x+a.x/len*86*dt));
 const prev=p.y;
 p.y=Math.max(o.hy-26,Math.min(o.hy+26,p.y+a.y/len*86*dt));
 if(p.floor70===-1&&p.x-o.hx>32&&prev>o.hy-19&&p.y<=o.hy-19){
 p.lower90=!p.lower90;p.x=o.hx;p.y=o.hy+15
 }
}
// Resolve movement against oriented vehicle bodies and solid furniture.
// Keep the tangential component of a step instead of cancelling both axes.
function slide96(p,px,py){
 if(!atlas||p.deck||p.jump||p.inside>=0||p.auto||!atlas.road(p.x/S,p.y/S))return;
 const x=px/16,z=py/16;
 let dx=(p.x-px)/16,dz=(p.y-py)/16;
 if(!dx&&!dz)return;
 function obstacle(cx,cz,angle,w,l){
 const s=Math.sin(angle),c=Math.cos(angle);
 const a=(x-cx)*c-(z-cz)*s,b=(x-cx)*s+(z-cz)*c;
 let u=a-Math.max(-w,Math.min(w,a)),v=b-Math.max(-l,Math.min(l,b));
 const len=Math.hypot(u,v);
 if(len<.001||len>.32+Math.hypot(dx,dz))return;
 const nx=(u*c+v*s)/len,nz=(v*c-u*s)/len;
 const into=dx*nx+dz*nz;
 if(into>=0)return;
 const push=Math.min(-into,.32-len-into);
 if(push>0){dx+=nx*push;dz+=nz*push}
 }
 for(const o of atlas.around(x,z)||[]){
 if(round.broken[o.key]||o.id==='wicket'||p.slide&&o.id==='rail'||o.id==='bin'||o.id==='cone')continue;
 if(Math.abs(o.x-x)>3||Math.abs(o.z-z)>3)continue;
 // At running speed balance() resolves a stumble or an automatic vault.
 if(p.dashing&&!p.safe&&p.strideSpeed>.5&&!p.ride)continue;
 obstacle(o.x,o.z,o.yaw,o.id==='rail'?1.36:o.id==='kiosk'?.65:.14,o.id==='kiosk'?.31:.105)
 }
 function body(c){
 if(!c||c===true||Math.abs(c.v)>1.5||Math.abs(c.x-x)>4||Math.abs(c.z-z)>4)return;
 obstacle(c.x,c.z,c.yaw,.92,c.model===6?2.71:2.13)
 }
 for(const a of all)if(a.auto&&!isRider(a))body(a.auto);
 for(const c of atlas.fleet(round,all))body(round.cars[c.id]??c);
 const xx=px+16*dx,yy=py+16*dz;
 if(Math.abs(xx-p.x)+Math.abs(yy-p.y)<.0001)return;
 p.x=px;p.y=py;move(p,dx,dz,16*Math.hypot(dx,dz))
}
function driveHuman(p,a,dt){
 p.face=Number.isFinite(a.face)?a.face:p.face;
 const n=cell(p);
 if(stairs.has(n)&&a.y*(p.deck?1:-1)>.25&&Math.abs(p.y-Y(n))<18)return takeStairs(p,n);
  if(p.inside>=0){shiftRoom(p,a,dt);return}
 const pool=atlas?.pool;
 p.swim70=!!(pool&&!p.deck&&!p.jump&&Math.hypot(p.x/16-pool.x,p.y/16-pool.z)<3.68);
 if(p.swim70){p.ride=0;p.slide=0}
 if(a.sprint||p.swim70||p.ride||p.jump)delete p.crawl113;
 p.sneak=!!(p.crawl113||a.sneak&&!a.sprint);
 p.dashing=!!(a.sprint&&p.energy>.025&&(a.x||a.y));p.energy=Math.max(0,Math.min(1,p.energy+dt*(p.dashing?-.31:.115)));
 if(p.slide&&!a.x&&!a.y)a={...a,x:Math.sin(p.face),y:Math.cos(p.face)};
 if(p.ride&&!p.slide){
 const magnitude=Math.hypot(a.x,a.y),bike=p.ride===1;
 const grip=rules.weather===3?.62:rules.weather===1||round.event==='Ливень'?.8:1;
 const phi=magnitude?Math.atan2(a.x,a.y):p.heading65||0;
 let angle=(p.spinSpeed||0)<.45?phi:p.heading65??phi;
 const diff=Math.atan2(Math.sin(phi-angle),Math.cos(phi-angle));
 const turn=(p.ride===4?2.75:bike?3.2:p.ride===2?5.4:4.2)*grip*dt;
 angle+=Math.max(-turn,Math.min(turn,diff));
 const top=p.ride===4?17:bike?15.1:p.ride===2?12.8:11.8;
 const desired=magnitude&&Math.abs(diff)<1.97?(a.sneak?3:top*(p.dashing?1:.84)):0;
 const speed=p.spinSpeed||0;
 p.spinSpeed=speed+Math.max(-19*grip*dt,Math.min(dt*(bike?8:12),desired-speed));
 p.heading65=angle;p.lean65=Math.max(-.28,Math.min(.28,-diff*speed*.04));
 const x=p.x,y=p.y;
 if(p.spinSpeed>.01)move(p,Math.sin(angle),Math.cos(angle),dt*16*p.spinSpeed);
 slide96(p,x,y);
 if(p.spinSpeed>2&&Math.hypot(p.x-x,p.y-y)<dt*4)p.spinSpeed=0;
 p.next=cell(p);return
 }
 const pace=p.crawl113?.43:p.swim70?.42:p.slide?2.3:p.speed?1.35:rules.kind==='solo9'&&!p.r?1.32:1;
 const len=Math.hypot(a.x,a.y);
 const ramp=len?Math.max(.25,p.strideSpeed||0):0;
 p.strideSpeed=len?Math.min(1,ramp+dt*9):Math.max(0,(p.strideSpeed||0)-dt*14);
 if(len){p.travelX=a.x/len;p.travelY=a.y/len}
 if(!len&&(p.slide||p.sneak||p.ride))p.strideSpeed=0;
 const oldX=p.x,oldY=p.y;
 move(p,len?a.x:p.travelX||0,len?a.y:p.travelY||0,dt*p.strideSpeed*pace*(p.dashing?(p.carry>=0?175:212):p.sneak?68:133));
 slide96(p,oldX,oldY);
 if(atlas&&!p.deck&&stairSolid95(p.x/16,p.y/16,1.04)&&!stairSolid95(oldX/16,oldY/16,1.04)){
 if(!stairSolid95(oldX/16,p.y/16,1.04))p.x=oldX;
 else if(!stairSolid95(p.x/16,oldY/16,1.04))p.y=oldY;
 else {p.x=oldX;p.y=oldY}
 }
 p.next=cell(p)
}

function targetCell(p){
 if(p.trip||p.lift)return p.next;
 if(p.inside>=0)return objects[p.inside].n;
 let n=cell(p);
 if(treeExit.has(n)){
 let best=Infinity,near;
 for(const m of [n-1,n+1,n-W,n+W])if(walk(m)){
 const d=(X(m)-p.x)**2+(Y(m)-p.y)**2;
 if(d<best){best=d;near=m}
 }
 if(near!=null)return near;
 while(treeExit.has(n))n=treeExit.get(n)
 }
 return n
}
// A centre-line graph independent of the pedestrian graph (no stairs or metro).
function streetsForBots(){
 const nodes=[],byPoint=new Map();
 function add(x,z){
 const key=z*512+x;if(byPoint.has(key))return;
 const node={x,z,key,links:[]};byPoint.set(key,node);nodes.push(node)
 }
 for(let i=0;i<4;i++){
 for(let x=9;x<=378;x+=3)add(x,9+i*87);
 for(let z=9;z<=270;z+=3)add(9+i*123,z)
 }
 for(const n of nodes)for(const d of [3,-3,1536,-1536]){
 const q=byPoint.get(n.key+d);if(q)n.links.push(q)
 }
 function closest(x,z){
 let best,score=Infinity;
 for(const n of nodes){
 const d=(n.x-x)**2+(n.z-z)**2;if(d<score){score=d;best=n}
 }
 return best
 }
 return (c,goal)=>{
 const start=closest(c.x,c.z),end=closest(goal.x,goal.z);
 const q=[start],prev=new Map([[start,null]]);
 for(const a of q){
 if(a===end)break;
 for(const b of a.links)if(!prev.has(b)){q.push(b);prev.set(b,a)}
 }
 const path=[];
 for(let a=end;a;a=prev.get(a))path.push(a);
 return path.reverse()
 }
}
function seekVehicle(p,dt){
 if(!atlas||p.inside>=0||p.deck||p.carry>=0||p.charge>0||p.footUntil>round.transit)return false;
 const pilots=(p.r?gang:cops).filter(a=>!human(a)&&!a.caught).slice(0,p.r?1:2);
 if(!pilots.includes(p))return false;
 if(round.transit<1.1+p.id*.1)return true;
 if(!p.r&&gang.some(a=>!a.auto&&canSee(a,p)&&dist(p,a)<165))return false;
 if(p.r&&objective()&&objects.some(o=>!o.taken&&['key','gem'].includes(o.type)&&dist(p,o)<330))return false;
 const n=cell(p);
 if(treeExit.has(n))return false;
 if(!p.search||p.search.until<round.transit||round.cars[p.search.id]===true){
 const reach=paths[n];let best=25,choice;
 const runner=!p.r&&gang.find(a=>human(a)&&a.auto&&!a.caught&&!a.hidden&&Math.abs(a.auto.v)>1);
 for(const base of atlas.fleet(round,all)){
 const car=round.cars[base.id]??base;
 if(car===true||car.medic||car.hp===0||car.slideAxis||car.v>.2||car.x<4||car.z<4||car.x>W*3-4||car.z>H*3-4)continue;
 if(all.some(a=>a!==p&&!a.auto&&human(a)&&!a.deck&&Math.hypot(car.x-a.x/16,car.z-a.y/16)<6))continue;
 if(all.some(a=>a!==p&&!a.auto&&a.search?.id===car.id&&a.search.until>round.transit))continue;
 const dest=cell({x:car.x*16,y:car.z*16,deck:0});
 // Prefer the first car in a queue, with a clear lane towards the pursuit.

 let bias=0;
 if(runner){
 const dx=runner.x/16-car.x,dz=runner.y/16-car.z;
 bias=-(Math.sign(dx)*Math.sin(car.yaw)+Math.sign(dz)*Math.cos(car.yaw))*4
 }
 const score=reach[dest]+(car.route?.j?6:0)+bias;
 if(score<best){best=score;choice={id:car.id,dest,until:round.transit+1}}
 }
 p.search=choice||{until:round.transit+1}
 }
 if(p.search.id==null)return false;
 const car=round.cars[p.search.id]??atlas.fleet(round,all)[p.search.id];
 if(car===true||car.hp===0||car.slideAxis||car.v>.45){p.search=null;return false}
 if(Math.hypot(car.x-p.x/16,car.z-p.y/16)<4.6){
 boardCar(p,car);p.search=null;
 p.motor={since:round.transit,replan:0,stuck:0};return true
 }
 const dest=p.search.dest;
 if(dist(p,point(p.next))<5||!graph[n].includes(p.next)&&p.next!==n){
 p.next=graph[n].reduce((a,b)=>paths[dest][a]<paths[dest][b]?a:b,n)
 }
 move(p,X(p.next)-p.x,Y(p.next)-p.y,Math.min(dist(p,point(p.next)),dt*132));
 return true
}
// Choose one interceptor using a sampled heading, not future player inputs.
// Other patrols follow the trail. A turn or a missed rendezvous cancels the block.
function planIntercept(p,m,now){
 const c=p.auto,t=m.trace;
 c.cutting=false;
 if(!t||!t.speed||t.speed<3||now-t.at>2.1)return;
 const alongX=Math.abs(t.dx)>Math.abs(t.dz);
 const step=alongX?123:87,across=alongX?87:123;
 const heading=alongX?t.dx:t.dz;
 if(Math.abs(heading)<.83)return;
 const u=(alongX?t.x:t.z)+(now-t.at)*heading*t.speed;
 const lateral=alongX?t.z:t.x;
 const lane=9+across*Math.round((lateral-9)/across);
 if(Math.abs(lateral-lane)>5)return;
 const units=cops.filter(q=>q.auto&&!isRider(q)&&!human(q)&&q.auto.hp>0&&
 (q===p||q.motor?.target===m.target&&q.auto.chasing));
 atlas.route??=streetsForBots();
 for(let i=0;i<4;i++){
 const junction=9+step*(heading>0?i:3-i);
 const eta=(junction-u)/(heading*t.speed);
 if(eta<-.3||eta>13)continue;
 const side=lane+Math.max(-2.2,Math.min(2.2,lateral-lane));
 const goal=alongX?{x:junction,z:side}:{x:side,z:junction};
 let winner,best=Infinity;
 for(const q of units){
 const car=q.auto;
 const path=atlas.route(car,goal);
 const length=(path.length-1)*3;
 const speed=[13,16,17][rules.diff]*(car.hp<35?.68:1);
 const arrival=length/speed+Math.max(0,1-Math.abs(car.v)/speed)*Math.min(1,length/9);
 if(arrival>eta+.85)continue;
 const cost=arrival+(q.auto.cutting?-.7:0)+q.id*.001;
 if(cost<best){best=cost;winner=q}
 }
 if(winner){
 if(winner!==p)return;
 c.cutting=true;return goal
 }
 }
}
function motorGoal(p,m){
 const c=p.auto,now=round.transit;
 if(!p.r){
 // Radio updates from sightings, plus intermittent engine noise. Never follow
 // a hidden player into a building or carry the trail into the subway.
 const targets=gang.filter(a=>!a.caught&&!a.deck&&!a.trip&&!a.lift&&a.inside<0&&!a.hidden&&!isRider(a)&&!a.safe);
 const score=a=>dist(a,p)-(a.auto?1800:0)-(human(a)?3600:0);
 const a=targets.filter(a=>canSee(a,p)||a.memory>0||a.auto&&(a.engineTrail?.until>now||Math.abs(a.auto.v)>1||now-a.auto.hit<2)&&!heard(a))
 .sort((a,b)=>score(a)-score(b))[0];
 if(a&&(canSee(a,p)||now>=(m.listen||0))&&(!m.trace||now>=m.until||a.id===m.target||human(a)||!human(all[m.target]))){
 const seen=canSee(a,p),noise=a.auto&&(Math.abs(a.auto.v)>1||now-a.auto.hit<2)&&!heard(a);
 const trail=!seen&&!noise&&a.engineTrail?.until>now;
 const last=seen||noise?a:trail?{x:a.engineTrail.x*16,y:a.engineTrail.z*16}:point(a.last);
 m.listen=now+(round.event==='Перехват'?.55:1.6);m.until=now+(noise||trail?26:7);m.target=a.id;
 m.trace={x:last.x/16,z:last.y/16,at:now};
 if(a.auto&&(seen||noise)){
 const sign=Math.sign(a.auto.v);
 Object.assign(m.trace,{speed:Math.abs(a.auto.v),dx:Math.sin(a.auto.yaw)*sign,dz:Math.cos(a.auto.yaw)*sign})
 }
 }
 if(m.trace&&now<m.until){
 c.chasing=true;
 if(now>=m.replan)m.block=planIntercept(p,m,now);
 return m.block||m.trace
 }
 }
 c.chasing=c.cutting=false;m.block=null;
 if(!m.destination||Math.hypot(c.x-m.destination.x,c.z-m.destination.z)<6){
 const items=objects.filter(o=>!o.taken&&o.deck===0&&['key','gem'].includes(o.type));
 const o=items[p.id%items.length];
 m.destination=o?{x:o.x/16,z:o.y/16}:{x:c.x<190?255:132,z:c.z<140?183:96}
 }
 return m.destination
}
function motorPilot(p,dt){
 const c=p.auto,m=p.motor??={since:round.transit,replan:0,stuck:0};
 const now=round.transit,goal=motorGoal(p,m);
 const gap=o=>Math.hypot(o.x-c.x,o.z-c.z);
 if(now>=m.replan){
 atlas.route??=streetsForBots();m.path=atlas.route(c,goal);m.replan=now+.45
 }
 const end=m.path[m.path.length-1];
 const target=all[m.target];
 const close=c.chasing&&target&&!target.deck&&!target.caught&&dist(p,target)<126&&canSee(target,p);
 if((c.request>now&&crew(c).length>1)||m.stuck>2.2||now-m.since>45||close&&(!target.auto||Math.abs(target.auto.v)<2)||
 gap(end)<4&&!c.cutting&&(!c.chasing||gap(goal)>5||!target?.auto)){
 c.v=0;leaveCar(p);return
 }
 if(c.chasing&&target&&dist(p,target)<320&&now>=(m.beep||0)){c.horn=1.6;m.beep=now+4}
 if(c.cutting&&gap(goal)<2.65){
 driveCar(p,{x:0,y:0,sprint:true},dt);m.stuck=0;return
 }
 // Follow a point several metres ahead. Back up if the next street is behind us.
 const look=Math.min(8,4+Math.abs(c.v)*.23);
 const next=c.cutting&&gap(goal)<9?goal:m.path.find(n=>gap(n)>look)||end;
 // Yield to a teammate already entering the same lane.
 for(const q of all){
 const ahead=q.auto;
 if(q===p||q.r!==p.r||!ahead||isRider(q)||human(q)||gap(ahead)>11)continue;
 const dx=ahead.x-c.x,dz=ahead.z-c.z;
 const front=dx*Math.sin(c.yaw)+dz*Math.cos(c.yaw);
 if(front<0||Math.abs(dx*Math.cos(c.yaw)-dz*Math.sin(c.yaw))>4.6)continue;
 if(front<5.38+Math.max(0,c.v-ahead.v)*.5&&Math.cos(c.yaw-ahead.yaw)>.25){
 driveCar(p,{x:0,y:0,sprint:true},dt);m.stuck=0;return
 }
 }
 const theta=Math.atan2(next.x-c.x,next.z-c.z)-c.yaw;
 const delta=Math.atan2(Math.sin(theta),Math.cos(theta));
 const reverse=Math.abs(delta)>(m.backing?1.92:2.35);
 m.backing=reverse;
 const angle=reverse?Math.sign(delta)*Math.PI-delta:delta;
 const turn=Math.max(-1,Math.min(1,angle*1.65));
 const limit=reverse?-6:c.cutting&&gap(goal)<10?6:Math.abs(delta)>.55?5:Math.abs(delta)>.24?9:(c.chasing?[13,16,17][rules.diff]:12);
 const x=c.x,z=c.z;
 driveCar(p,{x:-turn,y:limit<0?-limit/6:-limit/17},dt);
 m.stuck=Math.hypot(c.x-x,c.z-z)<dt*.3?m.stuck+dt:0
}
function hunt(p,dt){
 const n=cell(p),d=rules.diff,pro=d===2;
 if(!walk(n)&&!treeExit.has(n)){exitPlace(p);return}
 const rival=net||p.r!==player.r;
 const speed=(rules.kind==='solo9'&&!p.r?1.37:1)*(rival?[98,128,146][d]:120)*(p.r?.97:1)*(p.carry>=0?.89:1);
 if(p.r&&p.charge>0&&!cops.some(a=>dist(p,a)<65))return;
 const peers=p.r?cops:gang;
 const foes=peers.filter(a=>p.r?dist(a,p)<285&&clearView(p,a):canSee(a,p)).sort((a,b)=>dist(a,p)-dist(b,p));
 const target=foes[0],near=target&&dist(p,target);
 const check=objects.find(o=>dist(o,p)<45&&all.some(a=>a.r!==p.r&&a.inside===o.id));
 if(check&&p.interact<=0&&Math.random()<dt*(pro?2:.72))use(p,check);
 if(!p.r&&target&&near<54&&target.inside<0){move(p,target.x-p.x,target.y-p.y,dt*speed*1.07);p.next=cell(p);return}
 if(treeExit.has(n)){
 p.next=treeExit.get(n);
 const dx=X(p.next)-p.x,dy=Y(p.next)-p.y;
 const offset=dx*(p.y-Y(n))-dy*(p.x-X(n));
 if(Math.abs(offset)<9*S&&dx*(p.x-X(n))+dy*(p.y-Y(n))<0){
 move(p,-dy,dx,dt*speed);return
 }
 move(p,dx,dy,dt*speed);return
 }
 if(treeExit.has(p.next))p.next=n;
 if(dist(p,point(p.next))>Math.max(3,speed*dt)){
 move(p,X(p.next)-p.x,Y(p.next)-p.y,dt*speed);return
 }
 p.x=X(n);p.y=Y(n);
 const opts=graph[n];let aim=p.aim;
 const threats=p.r?foes.map(a=>paths[targetCell(a)]):[];
 const risk=m=>{let best=12;for(const field of threats)if(field[m]<best)best=field[m];return best};
 const order=effects.find(a=>a.type==='call'&&a.team===p.r&&a.txt!==calls[3]&&dist(a,p)<600);
 let loot=objects.filter(o=>['gem','key'].includes(o.type)&&!o.taken);if(rules.kind==='vault')loot=loot.filter(o=>o.id===round.sequence[round.sent]);
 const goal=objects.find(o=>['bank','exit'].includes(o.type));
 if(!p.r){
 if(dark()&&!p.cd[0])action(p,'a');
 const distraction=effects.find(e=>['stone','decoy'].includes(e.type)&&dist(e,p)<365);
 let clue,local;
 for(let i=marks.length-1;i>=0&&i>=marks.length-45;i--){
 const a=marks[i];if(a.n===n||Math.abs(X(a.n)-X(n))+Math.abs(Y(a.n)-Y(n))>6*S)continue;
 local??=paths[n];if(local[a.n]<7){clue=a;break}
 }
 const alerted=gang.filter(a=>!a.caught&&a.last!=null&&a.memory>0).sort((a,b)=>(local??=paths[n])[a.last]-local[b.last])[0];
 if(target){
 aim=targetCell(target);
 if(pro&&p.id%2&&near>125){
 const intercept=target.carry>=0?goal?.n:nearestFree(target.x+115*Math.sin(target.face),target.y+115*Math.cos(target.face),[],target.deck);
 if(walk(intercept))aim=intercept
 }
 }else if(distraction)aim=cell(distraction);
 else if(order&&dist(order,p)>42)aim=nearestFree(order.x,order.y,[],order.deck);
 else if(round.black>0&&p.id===1){
 const sw=objects.find(o=>o.type==='power');aim=sw.n;if(n===aim)use(p,sw)
 }else if(d>0&&alerted&&n!==alerted.last&&paths[n][alerted.last]<13)aim=alerted.last;
 else if(clue&&Math.random()<.66)aim=clue.n;
 else if(objective()&&[0,5,6].includes(p.id)&&Math.random()<.45)aim=(loot.length?loot[p.id%loot.length]:goal).n;
 else if(round.alarm&&pro&&p.id%2===1)aim=round.alarm.n;
 else if(n===aim||!walk(aim)||Math.random()<.055)aim=floor[Math.floor(Math.random()*floor.length)];
 }else{
 const saving=gang.some(a=>a.caught)&&rules.kind!=='hide'&&p.carry<0;
 if(near&&near<82&&!p.cd[0]&&d>0&&Math.random()<.25)action(p,'a');
 if(order&&!near&&dist(order,p)>42)aim=nearestFree(order.x,order.y,[],order.deck);
 else if(saving&&(p.id%2===0||gang.filter(a=>!a.caught).length<3))aim=base;
 else if(objective()){
 if(p.carry>=0||rules.kind==='escape'&&!loot.length)aim=goal.n;
 else if(loot.length)aim=loot[p.id%loot.length].n;
 else aim=base
 }else if(n===aim||!walk(aim)||Math.random()<.075)aim=floor[Math.floor(Math.random()*floor.length)];
 if(['hide','prop'].includes(rules.kind)&&!near&&inShade(p)&&!p.noise&&Math.random()>.004)return
 }
 if(!walk(aim))aim=base;
 if(aim===n&&!near&&objective()&&p.r&&objects.some(o=>o.n===n&&(!o.taken&&['gem','key'].includes(o.type)||o.type==='bank'&&p.carry>=0||o.type==='exit'&&round.sent===3)))return;
 const field=paths[aim];
 const weight=m=>-field[m]+(p.r&&foes.length?Math.min(5,risk(m))*(objective()?1.2:2.3):0)+(m===p.old?-.82:0)+Math.random()*(d===0?1.55:.32);
 const train=platform(p);
 if(train?.ready&&!near){
 if(atlas){
 const next=atlas.stops.find(s=>s.x===train.to);
 if(paths[aim][next.entrance]+4<paths[aim][n]){board(p,train);return}
 }else if(paths[aim][train.y*W+train.to]+5<paths[aim][n]){board(p,train);return}
 }
 const sorted=opts.map(m=>[m,weight(m)]).sort((a,b)=>b[1]-a[1]);
 p.old=n;p.next=sorted[0][0];p.aim=aim;
 if(atlas?.gates.get(n)===p.next){warp(p,point(p.next));p.aim=aim;return}
 if(deckOf(p.next)!==p.deck)return takeStairs(p,n);
 move(p,X(p.next)-p.x,Y(p.next)-p.y,Math.min(dt*speed,44))
}
function capture(a,p){
 a.bridge95=null;
 delete a.drop65;
 if(a.auto)leaveCar(a);
 if(a.carry>=0){const o=objects[a.carry];Object.assign(o,point(nearestFree(a.x,a.y,objects.filter(x=>x.type==='bank').map(x=>x.n),a.deck)),{taken:false});a.carry=-1}
 a.charge=a.progress=0;p.caps++;p.score+=120;a.hidden=false;a.camo=0;a.cover=0;
 effect('pulse',a,1.3,46);tell(p.name+' ловит '+a.name);
 if(rules.kind==='virus'){
 a.r=false;a.next=cell(a);a.cd=[0,0,0,0];a.flash=0;a.safe=1;regroup();
 }else{
 a.caught=true;a.deck=0;a.x=jpos.x+(redIds.indexOf(a.id)-2)*17;a.y=jpos.y+5;
 if(a===player&&!net&&rules.kind!=='mole'){player=gang.find(b=>!b.caught)||a;
 for(const k of ['name','look','tint','boost','jobs','caps','saves','score'])[a[k],player[k]]=[player[k],a[k]];
 if(player!==a)tell('Тебя поймали · играешь за другого разбойника');yaw=player.y<jpos.y?Math.PI:0;pointer=null}
 }
}
function tick(dt){
 elapsed+=dt;round.transit+=dt;events(dt);
 if(atlas)yield99(round,all,dt);
 if(rules.weather===1||round.event==='Ливень'){
 if(round.lastRain==null||round.transit-round.lastRain>31)round.rainStart=round.transit-dt;
 round.lastRain=round.transit;
 }
 time=Math.max(0,time-dt);
 for(let k of ['power','black','wait','reportTime'])round[k]=Math.max(0,round[k]-dt);
 round.dark=round.event==='Лунная ночь'||rules.kind==='night'||Math.floor(elapsed/55)%2===1;
 for(let e of effects)e.life-=dt;
 effects=effects.filter(e=>e.life>0);
 if(round.alarm&&(round.alarm.life-=dt)<=0)round.alarm=null;
 if(rules.diff===2&&Math.floor(elapsed/20)!==Math.floor((elapsed-dt)/20)){
 const a=gang.find(p=>!p.caught&&p.hidden);
 if(a){round.alarm={n:nearestFree(a.x+60,a.y+60,[],a.deck),life:5};tell('Поисковая группа проверяет укрытия')}
 }
 if(atlas&&round.cabs.length){
 round.cabs=round.cabs.filter(c=>{
 const age=round.transit-c.time;
 if(age>=3&&!c.arrived){
 c.arrived=true;const rider=all[c.owner];
 if(stop65(rider)?.id===c.from&&!rider.fall){
 rider.commute={call:c,to:c.to,end:c.time+16};boardStreet(rider)
 }
 }
 return age<16
 })
 }
 for(const p of all){
 event127(p);
 const airborne103=p.jump;
 for(const k of ['scan','safe','scope','flash','camo','noise','interact','jump','emote','memory','locked'])p[k]=Math.max(0,(p[k]||0)-dt);
 if(airborne103&&!p.jump&&!p.ride)p.land103=p.hood103?.83:p.vault?.57:1;
 if(p.land103){p.land103*=Math.exp(-dt*10);if(p.land103<.025)delete p.land103}
 if(!p.jump&&p.vault){delete p.vault;delete p.over96;delete p.hood103}
 p.cd=p.cd.map(t=>Math.max(0,t-dt));
 if(p.caught||(!p.r&&round.wait>0)||p.auto?.hp===0)continue;
 if(p.climbing&&round.transit-p.climbing.start>=1.62)delete p.climbing;
 if(p.leap&&round.transit-p.leap.start>=.85)delete p.leap;
 if(p.drop65&&round.transit-p.drop65.start>=1.3)delete p.drop65;
 if(p.climbing||p.leap||p.drop65)continue;
 if(p.over96&&p.jump){p.moving=true;continue}
 if(p.bridge95){overpass95(p,dt);continue}
 if(p.commute){commute65(p);continue}
 if(p.trip){passenger(p);continue}
 if(p.lift){climb(p,dt);continue}
 if(p.inside>=0&&p.locked<=0)exitPlace(p);
 let x=p.x,y=p.y;
 const member=net&&members.get(p.id);
 if(p.fall>0){
 p.fall=Math.max(0,p.fall-dt);
 const push=Math.max(0,(p.fall-.43)/.35);
 if(push){
 const ox=p.x,oy=p.y;
 move(p,p.pushX,p.pushZ,16*Math.hypot(p.pushX,p.pushZ)*dt*push);
 slide96(p,ox,oy);
 // Lose momentum when a shoulder hits a wall during a fall.
 if(Math.hypot(p.x-ox,p.y-oy)<dt*push*8*Math.hypot(p.pushX,p.pushZ)){
 p.pushX*=-.18;p.pushZ*=-.18;p.fallForce*=.72
 }
 }
 p.next=cell(p)
 }else if(member||!net&&p===player){
 let a=member?.conn?(performance.now()-member.last<650?member.input:null):input();
 if(isRider(p))syncRiders(p.auto);
 else if(p.auto)driveCar(p,a||{x:0,y:0},dt);
 else driveHuman(p,a||{x:0,y:0},dt)
 }else if(p.auto)motorPilot(p,dt);
 else if(!seekVehicle(p,dt))hunt(p,dt);
 if(atlas&&dt>0)balance(p,x,y,dt);
 if(atlas&&!p.deck&&p.inside<0&&!p.auto&&!p.caught&&!p.trip&&!p.lift&&!p.commute){
 for(const o of atlas.around(p.x/16,p.y/16)||[]){
 if(o.id!=='wicket'||round.broken[o.key])continue;
 const a=p.x/16-o.x,b=p.y/16-o.z;
 if(Math.abs(o.axis?b+.59:a-.59)>1.14||Math.abs(o.axis?a:b)>1.38)continue;
 const gates=round.gates109??={};
 const g=gates[o.key]??=[round.transit,round.transit,(o.axis?a:b)>0?-1:1];
 g[1]=round.transit
 }
 }
 const metres=Math.min(dt*20,Math.hypot(p.x-x,p.y-y)/16);
 if(metres>.015&&!isRider(p)||p.hidden&&p.sneak)p.activeSeconds+=dt;
 if(p.auto&&!isRider(p)){
 p.km+=metres;
 if(human(p)&&Number.isInteger(p.auto.model)){
 const rides=p.rides??={};rides[p.auto.model]=(rides[p.auto.model]||0)+metres
 }
 }
 if(!p.auto)p.steps+=metres;
 p.moving=Math.hypot(p.x-x,p.y-y)>.04;
 if(!member&&p!==player&&!p.auto&&p.moving)p.face=Math.atan2(p.x-x,p.y-y);
 if((p.dashing||p.ride)&&p.moving&&!p.silent&&round.event!=='Ливень'){p.noise=1.6;p.camo=0}
 if(p.r){
 const furniture109=atlas&&p.sneak&&!p.moving&&!p.deck&&!p.auto&&p.inside<0&&
 (atlas.around(p.x/16,p.y/16)||[]).some(o=>{
 if(!['bin','kiosk'].includes(o.id)||round.broken[o.key])return false;
 const at=round.pushes[o.key]||o;
 return Math.hypot(p.x/16-at.x,p.y/16-at.z)<1.06
 });
 p.cover=!p.noise&&(dark()||inShade(p)||furniture109)&&(p.sneak||!p.moving)?Math.min(.56,p.cover+dt):0;
 if(rules.kind==='prop'&&!p.moving&&!p.auto){p.still=(p.still||0)+dt;if(p.still>1)p.prop=1}else p.still=0;
 p.hidden=p.auto?!!(p.auto.hide109&&p.auto.hide109<round.transit&&Math.abs(p.auto.v)<.12):p.prop>0||p.silent>0||p.cover>=.55||p.camo>0||p.inside>=0||heard(p);
 if(p.hidden)p.trail=targetCell(p);
 if(!p.hidden&&dist(p,point(p.trail))>74){
 marks.push({n:p.trail,angle:Math.atan2(p.y-Y(p.trail),p.x-X(p.trail)),t:time});p.trail=cell(p)
 }
 if(cops.some(a=>canSee(p,a))){p.memory=3.5;p.last=targetCell(p)}
 let progress=false;
 if(!p.auto&&!p.fall&&p.inside<0&&objective()){
 for(const o of objects){
 if(dist(p,o)>33||o.taken||rules.kind==='vault'&&o.type==='gem'&&o.id!==round.sequence[round.sent])continue;
 const duration=o.type==='exit'&&round.sent===3?5:o.type==='bank'&&p.carry>=0?2:o.type==='key'||o.type==='gem'&&p.carry<0?1.65:0;
 if(!duration)continue;
 if(p.task!==o.id)p.charge=0;
 p.task=o.id;p.charge=(p.charge||0)+dt;progress=true;
 p.progress=Math.floor(100*p.charge/duration);
 if(p.charge===dt&&duration>=2){tell(o.type==='exit'?'Открывают ворота!':'Доставка в тайник!');effect('pulse',o,duration,64)}
 if(p.charge<duration)break;
 progress=false;
 if(o.type==='key'&&!o.taken){o.taken=true;round.sent++;p.jobs++;p.score+=135;tell(p.name+' находит ключ')}
 if(o.type==='gem'&&!o.taken&&p.carry<0){o.taken=true;p.carry=o.id;tell(p.name+' несёт кристалл')}
 if(o.type==='bank'&&p.carry>=0){p.carry=-1;p.score+=190;p.jobs++;round.sent++;tell('Доставка · '+round.sent+' из 3')}
 if(o.type==='exit'&&round.sent===3){p.score+=200;return finish(true,'Ворота открыты!')}
 break
 }
 }
 if(!progress){p.charge=0;p.progress=0}
 }
 }
 if(atlas){
 clearWrecks(dt);
 if(round.jets97)for(const key in round.jets97){
 if(!round.broken[key]||round.transit-round.jets97[key][2]>23)delete round.jets97[key]
 }
 if(round.calls90?.length){
 for(const q of round.calls90)if(q.repair&&round.transit-q.start>21){
 for(const item of atlas.around(q.x,q.z)||[]){
 const hit=round.broken[item.key];
 if(hit&&hit[0]<=q.start+14&&Math.hypot(item.x-q.x,item.z-q.z)<10)delete round.broken[item.key]
 }
 }
 if(round.transit-round.calls90[0].start>27)round.calls90=round.calls90.filter(q=>round.transit-q.start<=27)
 }
 for(const k in round.gates109)if(round.transit-round.gates109[k][1]>1.65)delete round.gates109[k];
 for(const k in round.pushes)if(!round.broken[k]&&round.transit-round.pushes[k].t>35)delete round.pushes[k];
 for(const key in round.broken)if(round.transit-round.broken[key][0]>32)delete round.broken[key]
 }
 marks=marks.filter(m=>m.t-time<12).slice(-70);
 if(round.wait>0)return hud();
 if(!['hide','prop','solo9'].includes(rules.kind)&&gang.some(a=>a.caught)){
 const helper=gang.find(a=>!a.caught&&a.safe<=0&&dist(a,jpos)<(a.rescue?125:46));
 if(helper){
 for(const p of gang)if(p.caught){p.caught=false;p.safe=3;p.next=p.trail=base;helper.saves++;helper.score+=90}
 tell(helper.name+' освобождает друзей!')
 }
 }
 for(const a of [...gang]){
 if(a.commute||a.lift||a.trip||a.caught||a.safe>0||a.inside>=0)continue;
 const p=cops.find(b=>!b.commute&&!b.lift&&!b.trip&&b.inside<0&&Math.abs((a.bridge95?.h||0)-(b.bridge95?.h||0))<1.1&&dist(a,b)<27&&clearView(a,b));
 if(p)capture(a,p)
 }
 if(gang.some(a=>a.caught)&&!objective()&&!['hide','prop','solo9'].includes(rules.kind))reveal+=dt;
 if(round.sent>=3&&['vault','heist'].includes(rules.kind))return finish(true,'Все кристаллы доставлены!');
 if(!gang.length||gang.every(p=>p.caught))return finish(false,'Все разбойники пойманы.');
 if(reveal>=36)return finish(false,'Пароль раскрыт.');
 if(!time)return finish(!objective(),objective()?'Казаки защитили цель.':'Разбойники продержались до конца.');
 hud()
}
function networkFrame(t){
 if(t-sent<55)return;sent=t;
 if(mode==='guest')send(0,input());
 if(mode!=='run')return;
 for(const [id,m] of members)if(m.conn){
 const viewer=all[id];
 let parked109;
 const actors=all.map(p=>{
 const full=p.r===viewer.r||p.caught||(!mall||p.deck===viewer.deck)&&(round.wait<=0&&p.prop&&dist(p,viewer)<300||round.wait<=0&&(viewer.r?(dist(p,viewer)<(dark()?245:395)||p.flash>0):cops.some(a=>canSee(p,a))));
 if(!full&&p.hidden&&p.auto?.hide109&&!isRider(p)){
 const {id,x,z,yaw,model,paint,hp,kit,panels}=p.auto;
 (parked109??={...round.cars})[id]={id,x,z,yaw,model,paint,hp,kit,panels,v:0}
 }
 if(!full)return {id:p.id,r:p.r,x:-999,y:-999,name:p.name,score:p.score,safe:0,caught:false};
 const {pack,rides,report114,next,aim,old,trail,last,memory,spy,motor,search,engineTrail,footUntil,strideSpeed,travelX,travelY,...rest}=p;if(p.id===id){rest.spy=spy;rest.pack=pack}
 if(p.privateCall&&viewer.r!==p.r){rest.emote=0;rest.emotion=''}
 return rest
 });
 const items=objects.filter(o=>o.type==='key'||o.type==='gem').map(o=>[o.id,o.n,o.taken]);
 send(m.conn,{type:'frame',actors,items,marks:marks.slice(-38),time,reveal,round:parked109?{...round,cars:parked109}:round,secret:secret.slice(0,Math.floor(reveal/9)),seats,effects:effects.filter(e=>e.team===null||e.team===viewer.r)})
 }
}

function finish(win,why){
 mode='result';
 const table=all.map(p=>({id:p.id,name:p.name,km:p.km,rides:p.rides,steps:p.steps,errands:p.pack?.done||0,finds:p.pack?.bits||0,area:p.pack?.place??district(p),activeSeconds:p.activeSeconds,start:p.startRed,r:p.r,caps:p.caps,saves:p.saves,jobs:p.jobs,score:p.score+(win===p.r&&!(rules.kind==='virus'&&p.startRed&&!p.r)?100:0)})).sort((a,b)=>b.score-a.score);
 onEnd({type:'end',win,why,secret,table})
}
prep(plan);loadPlan(plan);mode='run';reveal=0;secret=['ЛИСА','НОЧЬ','СОВА'][Math.floor(Math.random()*3)];seed=100+rules.key%1000000;populate(false);
return {all,step(dt){if(mode!=='run')return;tick(dt);elapsedServer+=dt*1000;networkFrame(elapsedServer)},act(id,d){
 const p=all[id],m=members.get(id);if(!p||!m)return;
 if(d.type==='input'&&Number.isFinite(d.x)&&Number.isFinite(d.y)&&Math.abs(d.x)<5&&Math.abs(d.y)<5){
 m.input={x:d.x,y:d.y,face:Number.isFinite(d.face)?d.face:0,sprint:!!d.sprint,sneak:!!d.sneak};m.last=performance.now()
 }
 if(d.type==='act'&&typeof d.key==='string'&&d.key.length<48)action(p,d.key);
 if(d.type==='signal')signal(p,d.j);
 if(d.type==='vote')vote(p,d.id);
},drop(id){const p=all[id];if(p.auto)leaveCar(p);if(p.inside>=0)exitPlace(p);p.next=cell(p);p.dashing=false;members.delete(id);seats.splice(seats.indexOf(id),1)}}
}
