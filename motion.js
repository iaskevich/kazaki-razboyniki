import * as T from 'three';

const clamp=x=>Math.max(0,Math.min(1,x));
const mix=(a,b,t)=>a+(b-a)*t;
const ease=(x,a,b)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const delta=a=>Math.atan2(Math.sin(a),Math.cos(a));
const pivot=new T.Vector3();

// Preserve the original bind pose. Share the new weights across instances.
export function articulate(g){
 if(g.userData.articulated)return;
 g.userData.articulated=true;
 const {position:p,skinIndex:b,skinWeight:w}=g.attributes;
 for(let i=0;i<p.count;i++){
 const y=p.getY(i);
 if(y>.23&&y<1.68)continue;
 const j=4*i;
 for(let k=j;k<j+4;k++){
 const id=b.array[k];
 if(!w.array[k]||(y<.23?id!==2&&id!==6:id!==0))continue;
 const share=y<.23?1-ease(y,.086,.215):ease(y,1.68,1.79);
 const next=y<.23?id===2?9:10:11;
 if(share===1)b.array[k]=next;
 else for(let l=j;l<j+4;l++)if(!w.array[l]){
 b.array[l]=next;w.array[l]=share*w.array[k];w.array[k]*=1-share;break
 }
 }
 }
}

export function stride(r,phase,move,run,turn,breath,duck=0,hero=false){
 const {torso,head}=r;
 const twist=Math.sin(phase)*move,down=Math.cos(phase*2);
 torso.rotation.set(.035+.19*run*move+.28*duck,
    turn*.24+twist*(.13+.12*run)+(hero?breath*.08:0),-.048*twist-.14*turn*move);
 head.rotation.set(-torso.rotation.x*.73+.024*breath,turn*.37-.62*torso.rotation.y,-torso.rotation.z*.65);
 // Swing the spine around the pelvis, keeping the feet grounded in stance.
 torso.position.set(.036*twist,1+.009*breath-.105*duck+move*(down*(.032+.033*run)-.035+.033*run),0)
   .sub(pivot.set(0,1,0).applyQuaternion(torso.quaternion));
 for(const {leg,boot,foot,arm,hand,s} of r.limbs){
 const swing=Math.sin(phase)*s,back=Math.max(0,-s*Math.cos(phase));
 const lift=back*back*(.85+.72*swing);
 const knee=.08+move*(.14+lift*(.85+.86*run))+.86*duck;
 leg.position.y=1-.105*duck;
 leg.rotation.set(move*swing*(.44+.37*run)-knee*.48+(hero?s*.18:0),s*.06,-.032*twist);
 boot.rotation.x=knee;
 foot.rotation.x=-(leg.rotation.x+knee)*.88+move*(back*.57+.19*swing);
 arm.rotation.set(-swing*(.36+.51*run)*move+.22*move+(hero?s*.33:0),-.06*s*run,-s*(.65-.12*run*move),'XZY');
 hand.rotation.set(-.22-move*(.31+.87*run-.17*swing)-(hero?.66:0),0,-s*.09);
 }
}

export function travel(r,p,x,z,dt,snap,hero,clock){
 const q=r.root,dx=x-q.position.x,dz=z-q.position.z,len=Math.hypot(dx,dz);
 const k=1-Math.exp(-16*dt),step=len*k;
 if(snap){
 q.position.set(x,0,z);q.rotation.y=hero?(p.r?-.69:.25)+Math.sin(clock*1.5+p.id)*.09:p.r?-.48:.56;
 r.walking=r.turn=r.run=0
 }else{
 q.position.x+=dx*k;q.position.z+=dz*k;
 const angle=len>.028?delta(Math.atan2(dx,dz)-q.rotation.y):0;
 q.rotation.y+=Math.sign(angle)*Math.min(Math.abs(angle)*k,dt*10);
 r.turn=mix(r.turn||0,Math.max(-1,Math.min(1,angle)),k);
 const speed=step/Math.max(.001,dt);
 r.walking=mix(r.walking,p.ride||p.slide?0:ease(speed,.08,1.5),k);
 r.run=mix(r.run||0,p.sneak?0:p.dashing?1:ease(speed,4.5,12),k*.65);
 r.phase+=Math.min(step*(p.sneak?3.9:3.46),dt*(p.sneak?6:p.dashing?14.7:10.3))
 }
 stride(r,r.phase,r.walking,r.run,r.turn,Math.sin(clock*2.7+p.id),p.sneak?1:0,hero)
}

// Replay the same door motion in reverse for dismounts, using simulation
// time so pause, remote snapshots and low frame rates agree.
export function transfer(r,p,now,doors,active){
 const c=p.auto||r.car,q=r.root;
 if(!active||!r.seen||now<r.lastTime){r.transfer=null}
 else if(c&&!!p.auto!==!!r.car){
 const enter=!!p.auto;
 const x=enter?q.position.x:p.x/16,z=enter?q.position.z:p.y/16;
 const dx=x-c.x,dz=z-c.z;
 const side=Math.sign(Math.cos(c.yaw)*dx-Math.sin(c.yaw)*dz)||1;
 r.transfer=Math.hypot(dx,dz)<6&&!p.caught&&!p.deck&&p.inside<0?
 {enter,x,z,side,car:{...c},start:now,yaw:q.rotation.y}:null
 }
 r.car=p.auto||null;r.seen=active;r.lastTime=now;
 const a=r.transfer;if(!a)return;
 const car=p.auto||a.car;
 if(!a.enter&&Math.hypot(p.x/16-a.x,p.y/16-a.z)>1.25){r.transfer=null;return}
 const elapsed=(now-a.start)/(a.enter?1.14:.93);
 if(elapsed>=1||elapsed<0||car.id!==a.car.id||p.deck||p.caught||p.inside>=0){
 r.transfer=null;return
 }
 const t=a.enter?elapsed:1-elapsed,side=a.side,angle=car.yaw;
 a.view=ease(t,0,.29)*(1-ease(t,.69,1))*(1-ease(Math.abs(car.v),1.4,5));
 const open=ease(t,.17,.45)*(1-ease(t,.78,1));
 const key=car.id,flags=doors.get(key)||[0,0],i=side===1?1:0;
 flags[i]=Math.max(flags[i],open);doors.set(key,flags);
 a.grip=ease(t,.086,.225)*(1-ease(t,.325,.49));
 const hinge=car.model===6?1.49:.68,lever=car.model===6?.63:.88;
 const handleX=side*(.926+lever*Math.sin(open*1.13)),handleZ=hinge-lever*Math.cos(open*1.13);
 a.handleX=car.x+Math.cos(angle)*handleX+Math.sin(angle)*handleZ;
 a.handleZ=car.z-Math.sin(angle)*handleX+Math.cos(angle)*handleZ;
 a.handleY=[.95,.93,.94,.965,.965,.73,1.09][car.model];
 const sit=ease(t,.41,.78),swivel=ease(t,.61,.88),approach=ease(t,0,.34);
 const localX=side*mix(1.56,.43,sit),localZ=(car.model===6?.83:-.11)-.23*Math.sin(Math.PI*sit);
 const X=car.x+Math.cos(angle)*localX+Math.sin(angle)*localZ;
 const Z=car.z-Math.sin(angle)*localX+Math.cos(angle)*localZ;
 const x=a.enter?a.x:p.x/16,z=a.enter?a.z:p.y/16;
 q.position.set(mix(x,X,approach),0,mix(z,Z,approach));
 const face=angle+side*(-1.43+2.64*ease(t,.29,.59)-1.21*swivel);
 const initial=a.enter?a.yaw:Math.atan2(x-car.x,z-car.z);
 q.rotation.y=initial+delta(face-initial)*ease(t,0,.27);
 r.phase=t*18;
 stride(r,r.phase,1-ease(t,.17,.36),0,0,0);
 const bend=ease(t,.33,.57)*(1-ease(t,.68,.9));
 r.torso.rotation.x=.11+.58*bend;r.head.rotation.x=.18*bend;
 r.torso.position.set(0,1-.49*sit-.06*bend+(car.model===6?.24*sit:0),0)
   .sub(pivot.set(0,1,0).applyQuaternion(r.torso.quaternion));
 for(const l of r.limbs){
 // Solve the two-link chain to the floor, then raise each ankle over the sill.
 if(t>.36){
 const tuck=ease(t,.46+(l.s===side?.105:0),.79);
 const hip=1-.49*sit-.06*bend+(car.model===6?.24*sit:0);
 const along=.13*bend+.51*tuck,down=hip-.122-.13*tuck;
 const half=Math.acos(clamp(Math.hypot(along,down)/.876));
 l.leg.position.y=hip;
 l.leg.rotation.x=-Math.atan2(along,down)-half;
 l.boot.rotation.x=half*2;
 l.foot.rotation.x=-l.leg.rotation.x-l.boot.rotation.x
 }
 const reach=ease(t,.09,.2)*(1-ease(t,.37,.6));
 l.arm.rotation.x-=.75*sit+(l.s===side?.99:.13)*reach;
 l.hand.rotation.x-=.48*open;
 }
 r.walking=0;r.ring.visible=r.marker.visible=r.label.visible=false;
 q.visible=t<.88;r.cast.visible=q.visible&&sit<.64;
 return true
}
