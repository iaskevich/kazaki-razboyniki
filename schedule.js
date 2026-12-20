// One city day is two 55-second lighting phases. Precompute local paths
// (u along the pavement, b across it), then sample the shared match clock.
export const DAY=110;
const point=(u,b)=>({u,b});
function route(person,start,home){
 const legs=[];
 let from=home,at=0;
 function go(to,activity,duration,angle){
 const seconds=duration??Math.hypot(to.u-from.u,to.b-from.b)/person.speed;
 if(seconds>0){
 legs.push({from,to,begin:at,end:at+seconds,activity,angle:angle??Math.atan2(person.axis?to.b-from.b:to.u-from.u,person.axis?to.u-from.u:to.b-from.b)});
 at+=seconds
 }
 from=to
 }
 person.start=(start+DAY)%DAY;
 person.legs=legs;
 return go
}

// Prefer a clear approach to a facade, otherwise use a path into the district.
function entrance(p,u){
 const sign=Math.sign(p.refuge-p.side),edge=Math.round(p.refuge+sign*.74);
 const s=p.sector;
 if(!s)return point(u,edge+sign*7);
 let fallback;
 for(const delta of [0,-1,1,-2,2]){
 const column=Math.floor((u-p.origin)/3)+delta;
 if(column<0||column>=p.length/3)continue;
 const center=p.origin+column*3+1.5;
 for(let i=0;i<3;i++){
 const row=sign>0?i:(p.axis?s.w:s.h)-1-i;
 const cell=s.data[p.axis?column*s.w+row:row*s.w+column];
 if(cell!=='.'){
 if(cell==='H')return point(center,edge+sign*(3*i+.45));
 break
 }
 if(i===2)fallback??=point(center,edge+sign*8)
 }
 }
 return fallback||point(u,edge-sign*.42)
}
export function plan(p,index){
 const n=p.phase%1,sign=n<.5?-1:1;
 const dog=index===2||index===6,delivery=index===1||index===7;
 const night=index===8,evening=index===5||index===7;
 const start=(night?53:evening?31:index===6?42:index===2?-5:0)+n*10;
 const distance=dog?14:delivery?21:17;
 const u=p.origin+4+(p.length-distance-8)*(p.phase*7%1);
 const home=entrance(p,u+(sign<0?distance:0));
 const job=entrance(p,u+(sign>0?distance:0));
 const a=point(home.u,p.side),b=point(job.u,p.side);
 const rest=point((a.u+b.u)/2,p.side);
 const go=route(p,start,home);
 p.role=dog?'dog':delivery?'courier':night?'night':'worker';
 go(a,'leave');
 if(dog){
 go(b,'walk');go(b,'sniff',4,Math.PI*n);go(a,'walk')
 }else{
 if(delivery)go(a,'pickup',2,Math.PI*n);
 go(b,delivery?'deliver':'commute');go(job,delivery?'deliver':'commute');
 go(job,'inside',delivery?3:9);
 go(b,'leave');
 if(!delivery){
 go(rest,'lunch');go(rest,'phone',5,n*Math.PI);go(b,'return');go(job,'return');
 go(job,'inside',7);go(b,'leave')
 }
 go(a,'home')
 }
 go(home,'home')
}

export function stopPlan(x,z,n,slot,block){
 const seated=slot<2,sign=slot%2?1:-1;
 const place=point(x+[.73,-1.1,2.95,4.19][slot],z+[-.37,-.39,-.55,-.4][slot]);
 const approach=point(x+sign*(12+slot),z-1.97);
 const p={axis:0,model:n,size:1,side:approach.b,refuge:z+.36,origin:x-18,length:36,speed:1.62,role:'passenger'};
 const home=block?entrance(block,approach.u):point(approach.u,z+6);
 const gate=point(home.u,approach.b);
 const travel=(Math.abs(home.b-gate.b)+Math.abs(gate.u-place.u)+Math.abs(place.b-gate.b))/p.speed;
 const go=route(p,(seated?slot*35+1:26)-travel,home);
 go(gate,'leave');
 // Approach from the kerb, not through the bench.
 const front=point(place.u,gate.b);
 go(front,'commute');go(place,'approach');
 go(place,seated?slot?'sit':'read':'chat',seated?14:10,[Math.PI,Math.PI,1.28,-1.79][slot]);
 go(front,'leave');go(gate,'home');go(home,'home');
 return p
}
export function sample(p,time){
 const t=(time+DAY-p.start)%DAY,legs=p.legs;
 if(t>=legs[legs.length-1].end)return false;
 for(const l of legs){
 if(t>=l.end)continue;
 if(l.activity==='inside')return false;
 const f=(t-l.begin)/(l.end-l.begin);
 p.u=l.from.u+(l.to.u-l.from.u)*f;
 p.b=l.from.b+(l.to.b-l.from.b)*f;
 p.activity=l.activity;p.angle=l.angle;p.moving=l.from!==l.to;
 return true
 }
 return false
}
