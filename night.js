import * as T from 'three';

// Reuse a fixed light budget as cars and the camera move. Keep the first
// light on the same fixture near a tie so its shadow doesn't alternate.
export function headlights(root,renderer){
 const rig=new T.Group();root.add(rig);
 function spot(color,range,angle,soft){
 const lamp=new T.SpotLight(color,0,range,angle,soft,2);
 rig.add(lamp,lamp.target);
 lamp.position.y=5;
 return lamp
 }
 const lamps=Array.from({length:4},()=>spot(0xffd195,15,1.19,.63));
 const beams=Array.from({length:2},()=>spot(0xfff0d1,18,.47,.71));
 const tails=beams.map(()=>{const bulb=new T.PointLight(0xff2010,0,4,2);rig.add(bulb);return bulb});
 const sources=[],traffic=[];
 const key=lamps[0];
 key.castShadow=renderer.shadowMap.enabled;
 key.shadow.mapSize.set(1024,1024);key.shadow.camera.near=.22;
 key.shadow.bias=-.00048;key.shadow.normalBias=.024;
 const focus=new T.Vector3();
 let preferred,active;
 function start(pos,driver,on){
 sources.length=traffic.length=0;focus.copy(pos);preferred=driver;
 if(active!==on)renderer.shadowMap.needsUpdate=true;
 // Changing visible changes every shader's light count at dawn.
 // Leave the rig registered, with no lamp passes while it is off.
 if(!on&&active!==on)for(const l of [...lamps,...beams,...tails])l.intensity=0;
 key.shadow.autoUpdate=!!on;
 active=on
 }
 function light(x,z,shop=false){
 const d=(focus.x-x)**2+(focus.z-z)**2;
 if(d<625)sources.push({x,z,shop,d:d*(x===key.position.x&&z===key.position.z?.78:1)})
 }
 function car(c){
 const f=Math.sin(c.yaw),d=Math.cos(c.yaw),x=c.x+f*3,z=c.z+d*3;
 const score=preferred?.id===c.id?-1:(x-focus.x)**2+(z-focus.z)**2;
 if(score<400)traffic.push({c,f,d,score})
 }
 function update(){
 if(!active)return;
 sources.sort((a,b)=>a.d-b.d);
 lamps.forEach((l,i)=>{
 const a=sources[i];
 if(!a){l.intensity=0;return}
 if(!i&&(l.position.x!==a.x||l.position.z!==a.z))renderer.shadowMap.needsUpdate=true;
 l.position.set(a.x,a.shop?3.7:4.875,a.z);l.target.position.set(a.x,0,a.z+.001);
 l.color.setHex(a.shop?0x98ffee:0xffce91);
 l.intensity=(a.shop?42:94)*(1-T.MathUtils.smoothstep(a.d,196,625))
 });
 traffic.sort((a,b)=>a.score-b.score);
 beams.forEach((b,i)=>{
 const tail=tails[i],o=traffic[i];
 if(!o){b.intensity=tail.intensity=0;return}
 const {c,f,d,score}=o,gain=1-T.MathUtils.smoothstep(score,144,400);
 const height=c.model===6?1.04:c.model===5?.65:.831;
 b.position.set(c.x+2.42*f,height,c.z+2.42*d);
 const steer=(c.rack||0)*1.28+(c.slip||0)*.56;
 b.target.position.set(c.x+10.4*f-steer*d,-.24,c.z+10.4*d+steer*f);
 b.intensity=117*gain*(c.panels?.[0]?.depth>29?.64:1);
 tail.position.set(c.x-2.82*f,.53,c.z-2.82*d);tail.intensity=(c.braking?5.96:2.28)*gain
 })
 }
 return {start,light,car,update}
}

// Reflect the scene across street level. Projection through the reflected
// camera keeps geometry registered even during turns and camera zooms.
export function roadMirror(renderer,ground){
 const view=new T.PerspectiveCamera(),dir=new T.Vector3(),res=new T.Vector2();
 const buffer=new T.WebGLRenderTarget(1,1,{colorSpace:T.SRGBColorSpace});
 // Share the road capture, detaching the sampler while this target is bound.
 const uniforms={coach110:{value:null},reflection:{value:buffer.texture},reflectedVP:{value:new T.Matrix4()},
 hasMirror:{value:0},wetness:{value:0},dusk:{value:0}};
 const lastPosition=new T.Vector3(),lastFacing=new T.Quaternion();
 let last=-Infinity,wasNight;
 function capture(scene,cam,active,night,rain,quality){
 uniforms.dusk.value=night?1:0;
 uniforms.wetness.value=rain;
 uniforms.hasMirror.value=0;
 if(!active||!(night||rain)||quality<.8||cam.position.y>12){last=-Infinity;return}
 // Keep the reflection and its matching projection together until the next capture.
 const now=performance.now(),prefs=window.visuals;
 if(!prefs?.photo&&prefs?.quality!=='ultra'&&night===wasNight&&now-last<31&&
 lastPosition.distanceToSquared(cam.position)<.12&&lastFacing.angleTo(cam.quaternion)<.034&&
 Math.abs(view.projectionMatrix.elements[0]-cam.projectionMatrix.elements[0])<.03){
 uniforms.hasMirror.value=1;return
 }
 last=now;wasNight=night;lastPosition.copy(cam.position);lastFacing.copy(cam.quaternion);
 renderer.getDrawingBufferSize(res);
 const width=Math.min(prefs?.quality==="ultra"?896:608,Math.ceil(res.x*.46));
 buffer.setSize(width,Math.max(1,Math.round(width*res.y/res.x)));
 view.projectionMatrix.copy(cam.projectionMatrix);
 view.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
 view.position.copy(cam.position);view.position.y*=-1;
 cam.getWorldDirection(dir);dir.y*=-1;view.lookAt(dir.add(view.position));view.updateMatrixWorld();
 uniforms.reflectedVP.value.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse);
 const prev=renderer.getRenderTarget(),hidden=[];
 scene.traverseVisible(o=>{
 if(o===ground||o.isSprite||o.isPoints||o.userData.noMirror){hidden.push(o);o.visible=false}
 });
 try{
 uniforms.coach110.value=null;
 renderer.setRenderTarget(buffer);renderer.render(scene,view);
 uniforms.hasMirror.value=1
 }finally{
 renderer.setRenderTarget(prev);uniforms.coach110.value=buffer.texture;for(const o of hidden)o.visible=true
 }
 }
 return {uniforms,capture,dispose:()=>buffer.dispose()}
}
