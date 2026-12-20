import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// Camera-space cockpit. The dashboard uses one canvas for both dials.
export function cabin(cam){
 const rig=new T.Group();cam.add(rig);rig.userData.noMirror=true;
 const rubber=new T.MeshStandardMaterial({color:0x21252c,roughness:.79});
 const steel=new T.MeshStandardMaterial({color:0x667481,metalness:.4});
 const box=(parent,x,y,z,w,h,d,m=rubber)=>{
 const part=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,.012),m);
 part.position.set(x,y,z);parent.add(part);return part
 };
 box(rig,0,-.44,-.83,3,.33,.61);
 box(rig,0,-.305,-.61,.48,.19,.17);
 box(rig,.341,-.237,-.63,.312,.122,.045);
 box(rig,.31,.334,-.87,.243,.078,.042);
 box(rig,.31,.334,-.846,.225,.061,.012,steel);
 for(const side of [-1,1]){
 box(rig,side*.704,.04,-.612,.061,1.36,.1).rotation.z=side*.22;
 box(rig,side*.364,-.283,-.536,.16,.053,.025,steel);
 for(let i=0;i<4;i++)box(rig,side*.364,-.301+i*.012,-.518,.146,.007,.017)
 }
 const wheel=new T.Group();wheel.position.set(0,-.227,-.425);wheel.rotation.x=-.34;rig.add(wheel);
 wheel.add(new T.Mesh(new T.TorusGeometry(.153,.015,9,52),rubber));
 box(wheel,0,0,0,.286,.038,.023,steel);
 box(wheel,0,-.076,0,.036,.14,.023,steel);
 box(wheel,0,0,.012,.113,.089,.042);
 const screen=document.createElement('canvas');screen.width=512;screen.height=128;
 const ctx=screen.getContext('2d'),map=new T.CanvasTexture(screen);map.colorSpace=T.SRGBColorSpace;
 box(rig,.341,-.229,-.604,.279,.079,.008,new T.MeshBasicMaterial({map}));
 const blades=[-.25,.26].map(x=>{
 const axis=new T.Group();axis.position.set(x,-.39,-1.09);rig.add(axis);
 box(axis,0,.36,0,.011,.57,.011);return axis
 });
 let last,previous;
 return (car,t,rain,dt)=>{
 rig.scale.x=Math.min(1,cam.aspect*1.54);
 rig.visible=!!car;if(!car){previous=undefined;return}
 const diff=car.yaw-(previous??car.yaw);previous=car.yaw;
 wheel.rotation.z=T.MathUtils.damp(wheel.rotation.z,T.MathUtils.clamp(Math.sin(diff)/Math.max(.006,dt),-1,1),8,dt);
 for(const arm of blades)arm.rotation.z=rain?-1.49+1.94*(.5-.5*Math.cos(t*5)):-1.54;
 const speed=Math.round(Math.abs(car.v||0)*3.6);
 if(last===speed)return;last=speed;
 ctx.fillStyle='#091221';ctx.fillRect(0,0,512,128);ctx.lineWidth=8;
 for(const c of [88,424]){
 ctx.beginPath();ctx.arc(c,72,53,.8*Math.PI,2.2*Math.PI);ctx.strokeStyle='#445569';ctx.stroke();
 ctx.beginPath();ctx.arc(c,72,53,.8*Math.PI,(.8+1.4*Math.min(1,speed/105))*Math.PI);ctx.strokeStyle='#68e2dc';ctx.stroke()
 }
 ctx.fillStyle='white';ctx.textAlign='center';ctx.font='bold 72px Arial';ctx.fillText(speed,256,78);ctx.font='22px Arial';ctx.fillText('КМ/Ч',256,110);map.needsUpdate=true
 }
}
