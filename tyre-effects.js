import * as T from 'three';

// Two fixed-size batches for all nearby cars. Record marks by distance,
// not frames, and sample droplets from the axle's path in match time.
export function tyreEffects(root,cam){
 const dummy=new T.Object3D(),tint=new T.Color();
 function batch(n,smoke){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
 const g=canvas.getContext('2d'),gradient=smoke?g.createRadialGradient(32,32,0,32,32,32):g.createLinearGradient(0,0,64,0);
 if(smoke){gradient.addColorStop(0,'#fff');gradient.addColorStop(.45,'#ffffff73')}
 else for(const stop of [0,.06,.29,.32,.37,.65,.69,.74,.94])gradient.addColorStop(stop,stop===0?'#fff0':stop===.32||stop===.69?'#ffffff50':'#fff');
 gradient.addColorStop(1,'#fff0');g.fillStyle=gradient;g.fillRect(0,0,64,64);
 const m=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({
 map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false,opacity:smoke?.25:.55,
 color:smoke?0xc5d6e3:0x0f1620
 }),n);
 m.setColorAt(0,tint);
 m.material.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','diffuseColor.a *= vColor.r;')
 };
 m.frustumCulled=false;m.count=0;m.userData.noMirror=true;root.add(m);return m
 }
 const marks=batch(224,false),mist=batch(144,true),records=[];
 let cursor=0,last=-1,wet,light,snow95;
 return {
 begin(time,rain,snow){
 if(snow95!==snow)records.length=cursor=0;
 snow95=snow;marks.material.color.setHex(snow?0x647482:0x0f1620);
 if(time<last)records.length=cursor=0;
 last=time;mist.count=marks.count=0;wet=rain;light=cam.userData.light
 },
 car(c,s){
 const speed=Math.abs(c.v||0),x=c.x,z=c.z,f=Math.sin(c.yaw),d=Math.cos(c.yaw);
 const sliding=speed>3&&(c.braking||Math.abs(c.slip||0)>.061);
 const active=sliding||snow95&&speed>.72;
 if(!active){s.line=null}else if(!s.line)s.line={x,z,f,d};
 const prev=s.line,delta=active?Math.hypot(prev.x-x,prev.z-z):0;
 if(active&&delta>.28){
 if(delta<2.6)for(const k of [-.78,.78]){
 const a=x-1.35*f+k*d,b=z-1.35*d-k*f;
 const dx=a-(prev.x-1.35*prev.f+k*prev.d),dz=b-(prev.z-1.35*prev.d-k*prev.f);
 records[cursor]={x:a-dx*.5,z:b-dz*.5,length:Math.hypot(dx,dz)+.035,yaw:Math.atan2(dx,dz),time:last,life:snow95?12:wet?2:8};
 cursor=(cursor+1)%224
 }
 Object.assign(prev,{x,z,f,d})
 }
 if(speed<5||(!wet&&!sliding))return;
 const n=light?7:15,amount=Math.min(1,speed/14)*(1+(c.skid95||0)*.012);
 for(let j=0;j<n*2&&mist.count<mist.instanceMatrix.count;j++){
 const t=(last*2.6+(j>>1)/n+(j%2)*.08)%1;
 const k=(j%2?1:-1)*(.77+t*(.29+.17*Math.sin(12.1*j)));
 const back=1.36+c.v*t*.24;
 dummy.position.set(x-f*back+d*k,.08+amount*t*(.36+.27*Math.sin(j*7.1)),z-d*back-f*k);
 dummy.quaternion.copy(cam.quaternion);dummy.scale.setScalar((.24+1.05*t)*amount);dummy.updateMatrix();
 mist.setMatrixAt(mist.count,dummy.matrix);
 mist.setColorAt(mist.count++,tint.setScalar((wet?.83:.54)*(1-t)))
 }
 },
 end(){
 for(const r of records){
 const t=(last-r.time)/r.life;if(t>=1)continue;
 dummy.position.set(r.x,.034,r.z);
 dummy.rotation.set(-Math.PI/2,r.yaw,0,'YXZ');dummy.scale.set(.222,r.length,1);dummy.updateMatrix();
 marks.setMatrixAt(marks.count,dummy.matrix);marks.setColorAt(marks.count++,tint.setScalar(.96*(1-t*t)))
 }
 for(const mesh of [marks,mist])if(mesh.count){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}
 }
 }
}
