import * as T from 'three';

// A single curved leaf mesh, reused for airborne petals and ground litter.
export function seasonal(scene,cam){
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute([
 0,0,-1,-.49,.12,-.29,.49,.12,-.29,0,-.14,0,-.38,.23,.54,.38,.23,.54,0,.48,1
 ],3));
 geo.setIndex([0,1,3,0,3,2,1,4,3,2,3,5,3,4,6,3,6,5]);
 geo.computeVertexNormals();
 const leaves=new T.InstancedMesh(geo,new T.MeshLambertMaterial({side:T.DoubleSide}),384);
 const drops=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xc5e2ff,transparent:true,opacity:.74,depthWrite:false}),128);
 for(const m of [leaves,drops]){
 m.frustumCulled=false;m.count=0;m.visible=false;m.userData.noMirror=true;scene.add(m)
 }
 const dummy=new T.Object3D(),color=new T.Color();
 const steps=new WeakMap(),splashes=[];
 const autumn=[0xd4812e,0x924128,0xe5b845,0xa55928],spring=[0xffeee1,0xf9c0d6,0xffe2ea,0xf7a4ae];
 let wake95,t,enabled,flower,focus,budget,prev=-1,pointer=0;
 const fract=x=>x-Math.floor(x);
 function put(mesh,x,y,z,rx,ry,rz,w,h,d){
 dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(w,h,d);dummy.updateMatrix();
 mesh.setMatrixAt(mesh.count++,dummy.matrix)
 }
 function tree(x,z){
 if(!enabled||leaves.count>=budget||(x-focus.x)**2+(z-focus.z)**2>324)return;
 const seed=fract(Math.sin(x*41.2+z*18.3)*9371);
 for(let i=0;i<(cam.userData.light?10:19)&&leaves.count<budget;i++){
 const n=fract(seed+i*.618034),a=seed*31+i*2.4;
 const age=i<5?fract(n*7+t*(.2+.082*n)):1;
 const fall=1-age;
 const u=x+Math.sin(a)*n*2.13+age*1.25+Math.sin(8*age+a)*fall;
 const v=z+Math.cos(a)*n*2.39+.52*age;
 const r=(flower?.046:.091)*(.75+.57*n);
 let lift=0,dx=0,dz=0;
 if(wake95){
 const h=u-wake95.x,k=v-wake95.z;
 const sx=Math.sin(wake95.yaw),sz=Math.cos(wake95.yaw);
 const tail=(h*sx+k*sz)*Math.sign(wake95.v),cross=h*sz-k*sx;
 lift=Math.max(0,1-(tail+2)**2/36-cross*cross/23)*Math.min(1,Math.abs(wake95.v)/11);
 dx=lift*(sz*Math.sign(cross)+sx*.61);dz=lift*(sz*.61-sx*Math.sign(cross))
 }
 put(leaves,u+dx,.047+fall*(4.4+n*2)+lift*(.42+n),v+dz,(fall+lift)*Math.sin(t*4+a),a+fall*7+lift*12,fall*Math.cos(a+t*3),r,r,r);
 leaves.setColorAt(leaves.count-1,color.setHex((flower?spring:autumn)[i%4]))
 }
 }
 function foot(key,x,z,yaw,phase){
 const step=Math.floor((phase+.28)/Math.PI);
 const old=steps.get(key);steps.set(key,step);
 if(step===old||old==null||Math.abs(step-old)>2)return;
 const side=step%2?.107:-.107;
 splashes[pointer]={x:x+Math.cos(yaw)*side,z:z-Math.sin(yaw)*side,t,yaw};
 pointer=(pointer+1)%(cam.userData.light?8:16)
 }
 return {
 begin(state,pos,outside,car){
 wake95=car;
 t=state.time;focus=pos;leaves.count=drops.count=0;
 enabled=outside&&[1,3].includes(state.season);
 budget=cam.userData.light?144:384;flower=state.season===3;
 const wet=outside&&state.water>.19;
 if(!wet||t<prev)splashes.length=pointer=0;
 prev=t;
 cam.userData.scatter=enabled?tree:null;
 cam.userData.splash=wet?foot:null
 },
 end(actors,runners){
 if(cam.userData.splash){
 for(const p of actors){
 const r=runners[p.id];
 if(!r?.root.visible||!p.moving||p.deck||p.auto||p.ride||p.jump||p.bridge95||p.inside>=0)continue;
 const {x,z}=r.root.position;
 if((x-focus.x)**2+(z-focus.z)**2<100)foot(r,x,z,r.root.rotation.y,r.phase)
 }
 for(const s of splashes){
 const age=t-s.t;
 if(age<0||age>.34)continue;
 for(let i=0;i<8;i++){
 const a=s.yaw+2.4*i,h=.037+age*(.71+i*.129-5.8*age);
 if(h<.027)continue;
 const d=age*(.72+.16*(i%4));
 put(drops,s.x+Math.sin(a)*d,h,s.z+Math.cos(a)*d,age*7,a,0,.013,.034,.013)
 }
 }
 }
 for(const m of [leaves,drops]){
 m.visible=m.count>0;if(!m.visible)continue;
 m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true
 }
 }
 }
}
