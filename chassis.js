import * as T from 'three';

// Track, hub height, front and rear axle positions measured on each mesh.
const sedan=[.859,.347,1.475,-1.355],wagon=[.848,.343,1.43,-1.37];
const axles=[sedan,[.772,.317,1.4875,-1.1925],wagon,sedan,wagon,sedan,[.739,.293,1.604,-1.324]];

// Classify whole triangles so the rims and tyres turn as one piece.
// Indices refer to the original attributes, even when paint changes.
export function partition(g,model){
 const [track,r,f,b]=axles[model],p=g.attributes.position,k=g.attributes.surface;
 const shell=[],wheel=[],idx=g.index.array;
 for(let j=0;j<idx.length;j+=3){
 const a=idx[j],d=idx[j+1],e=idx[j+2];
 const x=(p.getX(a)+p.getX(d)+p.getX(e))/3;
 const y=(p.getY(a)+p.getY(d)+p.getY(e))/3;
 const z=(p.getZ(a)+p.getZ(d)+p.getZ(e))/3;
 const rim=k.getX(a)===0&&Math.abs(Math.abs(x)-track)<.142&&Math.hypot(y-r,z-(z>0?f:b))<r*.82;
 if(k.getX(a)===5||rim){
 if(x>0&&z>0)wheel.push(a,d,e)
 }else shell.push(a,d,e)
 }
 return {wheel,shell}
}
export function chassis(templates,root,paint){
 const parts=new Map(),dummy=new T.Object3D();
 function prepare(model){
 if(parts.has(model))return parts.get(model);
 const g=templates.get('car'+model)[0].geometry;
 const {wheel,shell}=partition(g,model);
 const [track,r,f]=axles[model];
 const geo=g.clone();geo.setIndex(wheel);geo.translate(-track,-r,-f);
 const m=new T.InstancedMesh(geo,paint,128);
 m.frustumCulled=false;m.receiveShadow=true;m.count=0;
 templates.set('wheels'+model,[m]);root.add(m);
 const part={m,shell};parts.set(model,part);return part
 }
 return {
 strip(g,model){g.setIndex(prepare(model).shell)},
 loose(c,age,sign,axle){
 const {m}=prepare(c.model),[track,r,f,b]=axles[c.model];
 const t=Math.min(2.4,Math.max(0,age)),along=(axle>0?f:b)+t*(2.7-.54*t),across=sign*(track+1.66*t-.31*t*t);
 const bounce=Math.abs(Math.sin(8*t))*Math.exp(-2.5*t);
 const tilt=T.MathUtils.smoothstep(t,1.19,2.32);
 dummy.position.set(c.x+Math.sin(c.yaw)*along+Math.cos(c.yaw)*across,r+.67*bounce-tilt*(r-.115),c.z+Math.cos(c.yaw)*along-Math.sin(c.yaw)*across);
 dummy.rotation.set(sign*along/r,c.yaw+sign*.34,sign*tilt*1.57,'YZX');dummy.scale.setScalar(1);
 dummy.updateMatrix();if(m.count<m.instanceMatrix.count)m.setMatrixAt(m.count++,dummy.matrix)
 },
 draw(c,state){
 const {m}=prepare(c.model),[track,r,f,b]=axles[c.model];
 const sn=Math.sin(c.yaw),cs=Math.cos(c.yaw);
 let index=0;
 for(const axle of [f,b])for(const sign of [-1,1]){
 const x=c.x+sn*axle+sign*track*cs,z=c.z+cs*axle-sign*track*sn;
 const steer=axle===f?Math.atan(Math.tan(state.steer)/(1-sign*track*Math.tan(state.steer)/(f-b))):0;
 const damaged=c.panels?.[sign===1?3:2];
 const loss=sign===c.flat108&&axle===f?.094:damaged?.depth>=28&&axle*damaged.pos>=0?.076:0;
 dummy.scale.set(1,1-loss/r,1-loss/r);
 const camber=loss?sign*Math.max(.018,Math.min(.23,((damaged?.depth||28)-28)*.012)):0;
 const rise=state.contact?.[index++]??-loss;
 dummy.position.set(x,r+Math.max(-loss-.052,rise)+(state.lift90||0),z);
 dummy.rotation.set(sign*(state.travel?.[index-1]??state.distance)/r,c.yaw+steer+camber*.36+(sign<0?Math.PI:0),camber,'YZX');
 dummy.updateMatrix();
 if(m.count<m.instanceMatrix.count)m.setMatrixAt(m.count++,dummy.matrix)
 }
 }
 }
}

// Damped body modes. Integrate in small steps even after a delayed network frame.
export function suspension(c,time,s,surface){
 const v=c.v||0;
 if(!s||time<s.time||time-s.time>.3||Math.hypot(c.x-s.x,c.z-s.z)>5){
 s={heave:0,velocity:0,x:c.x,z:c.z,time,v,angle:c.yaw,distance:0,pitch:0,roll:0,dp:0,dr:0,steer:0,blink:0,stop:0}
 }
 let front=0,rear=0,bank=0;
 if(surface){
 const [track,,a,b]=axles[c.model],sn=Math.sin(c.yaw),cs=Math.cos(c.yaw);
 const w=s.contact??=new Float32Array(4);
 for(let i=0;i<4;i++){
 const side=i%2?track:-track,long=i<2?a:b;
 const panel=c.panels?.[i%2?3:2];
 const flat=(i%2?1:-1)===c.flat108&&i<2||panel?.depth>=28&&panel.pos*long>=0;
 const bend=flat?Math.min(1,Math.max(0,((panel?.depth||28)-28)/17)):0;
 const target=surface(c.x+sn*long+side*cs,c.z+cs*long-side*sn)-(flat?.076+.055*bend:0);
 const velocity=s.wheelRate??=new Float32Array(4);
 const steps=Math.max(1,Math.ceil((time-s.time)*120)),step=(time-s.time)/steps;
 for(let j=0;j<steps;j++){
 const compression=target-w[i];
 const bumpStop=Math.max(0,compression-.078);
 const damping=velocity[i]<0?57:43;
 velocity[i]+=step*((1380-bend*570)*compression+2550*bumpStop-(damping-bend*26)*velocity[i]);
 w[i]+=step*velocity[i]
 }
 }
 front=(w[0]+w[1])*.5;rear=(w[2]+w[3])*.5;
 bank=(w[1]+w[3]-w[0]-w[2])/(4*track)
 }else{s.contact=null;s.wheelRate=null}
 const dt=time-s.time;
 if(!dt)return s;
 const turn=Math.sin(c.yaw-s.angle),rate=turn/dt;
 const clamp=x=>Math.max(-1,Math.min(1,x));
 const stiffness=c.model===5?1.25:c.model===6?.8:1;
 const cg=[.92,.87,1.04,1.21,1.14,.72,1.39][c.model];
 if(surface&&front>.028&&(s.front90||0)<=.028&&Math.abs(v)>11&&!(s.land90>time)){
 s.launch90=time;s.up90=Math.min(1.98,(Math.abs(v)-10)*.276)/Math.sqrt(cg);
 s.land90=time+2*s.up90/9.81
 }
 s.front90=front;
 const air=Math.max(0,time-(s.launch90??time));
 s.lift90=surface?Math.max(0,(s.up90||0)*air-4.905*air*air):0;
 if(s.air90&&!s.lift90)s.velocity-=Math.min(1.7,s.up90||0);
 s.air90=s.lift90>0;
 const pitch=(rear-front)/2.78-.036*clamp((v-s.v)/dt/19)/stiffness;
 const roll=bank+cg*.049*clamp(rate*v/18)/stiffness;
 const count=Math.ceil(dt*90),h=dt/count;
 for(let i=0;i<count;i++){
 s.velocity+=h*(288*stiffness*((front+rear)*.5-s.heave)-18*s.velocity);
 s.heave+=h*s.velocity;
 s.dp+=h*(215*(pitch-s.pitch)-19*s.dp);
 s.dr+=h*(164*(roll-s.roll)-16*s.dr);
 s.pitch+=h*s.dp;s.roll+=h*s.dr
 }
 const rack=c.rack??0;
 const target=Math.abs(v)>.9?Math.atan(2.7*rate/v):-.49*rack;
 s.steer+=(clamp(target/.49)*.49-s.steer)*(1-Math.exp(-dt*18));
 const step=(c.x-s.x)*Math.sin(c.yaw)+(c.z-s.z)*Math.cos(c.yaw);
 s.distance+=step;
 const travel=s.travel??=[0,0,0,0];
 for(let i=0;i<4;i++){
 if(c.handbrake&&i>=2)continue;
 travel[i]+=step+(i%2?-1:1)*axles[c.model][0]*turn
 }
 if(c.braking||(Math.abs(s.v)-Math.abs(v))/dt>8)s.stop=time+.25;
 if(Math.abs(rate)>.28){s.side=Math.sign(rate);s.blink=time+.84}
 s.time=time;s.angle=c.yaw;s.v=v;s.x=c.x;s.z=c.z;
 return s
}
