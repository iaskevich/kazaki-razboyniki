// Cosmetic rigid bodies only. Match state always comes from the shared engine.
import R from '@dimforge/rapier3d-compat';
import {bakeImpact} from './impact75.js';
const host=typeof window==='undefined'?self:window;
R.init().then(()=>{
 const window=host;
 const later=typeof self!=='undefined'&&typeof document==='undefined'?fn=>fn():window.requestIdleCallback||((fn)=>setTimeout(fn,150));
 later(()=>{window.fall75=bakeImpact(R,false);later(()=>{window.roll75=bakeImpact(R,true)})});
 window.createDebris70=limit=>{
 const w=new R.World({x:0,y:-9.81,z:0}),pool=[],seen=new Map();
 w.timestep=1/45;
 w.createCollider(R.ColliderDesc.cuboid(600,.25,600).setTranslation(0,-.22,0));
 let cursor=0,last=-1,carry=0;
 function emit(x,z,t){
 for(let j=0;j<limit/2;j++){
 const slot=cursor++%limit;
 if(!pool[slot]){
 const body=w.createRigidBody(R.RigidBodyDesc.dynamic());
 const size=j===0?[.73,.109,.121]:j===1?[.079,.358,.44]:[.086,.041,.126];
 w.createCollider(R.ColliderDesc.cuboid(...size).setRestitution(.43).setFriction(.72),body);
 pool[slot]={body,key:j===0?'bumper75':j===1?'door75':'splinter'}
 }
 const o=pool[slot],b=o.body,a=2.4*j+t;
 o.end=t+2.5;b.setEnabled(true);
 b.setTranslation({x:x+.42*Math.sin(a),y:.8+j*.04,z:z+.42*Math.cos(a)},true);
 b.setLinvel({x:Math.sin(a)*3,y:1.45+j%4,z:Math.cos(a)*3},true);
 b.setAngvel({x:j+6,y:8,z:3-j},true)
 }
 }
 function frame(t,effects,pos,stamp){
 if(last>t||t-last>3){seen.clear();for(const o of pool)o.end=-1}
 for(const [key,end] of seen)if(t>end)seen.delete(key);
 for(const e of effects)if(e.type==='crash'&&!e.deck&&Math.hypot(pos.x-e.x/16,pos.z-e.y/16)<22&&!seen.has(e.id)){
 seen.set(e.id,t+3);emit(e.x/16,e.y/16,t)
 }
 carry+=Math.max(0,Math.min(.066,t-last));last=t;
 if(!pool.some(o=>o.end>t)){carry=0;return}
 while(carry>=1/45){w.step();carry-=1/45}
 for(const o of pool)if(o.end>t){
 const {x,y,z}=o.body.translation(),q=o.body.rotation();
 stamp(o.key,x,y,z,Math.atan2(2*(q.w*q.y+q.z*q.x),1-2*(q.x*q.x+q.y*q.y)),Math.min(1.15,(o.end-t)*4),Math.asin(Math.max(-1,Math.min(1,2*(q.w*q.x-q.y*q.z)))))
 }else o.body.setEnabled(false)
 }
 frame.dispose=()=>w.free();return frame
 }
 if(typeof document==='undefined'&&typeof self!=='undefined'){
 const frames=new Map();
 self.onmessage=({data})=>{
 const {id,reset,time,events,pos,limit}=data;
 if(reset){frames.get(id)?.dispose();frames.delete(id);return}
 if(!frames.has(id))frames.set(id,window.createDebris70(limit));
 const draws=[];
 frames.get(id)(time,events,pos,(...args)=>draws.push(args));
 self.postMessage({id,draws})
 }
 self.postMessage({fall:window.fall75,roll:window.roll75})
 }
}).catch(()=>{host.physicsUnavailable=true;if(typeof window==="undefined")self.postMessage({error:true})})
