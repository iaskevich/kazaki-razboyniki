import * as T from 'three';
export {climate} from './climate.js';

// Shared across instanced street trees and the grass of each streamed district.
export const air={wake85:{value:new T.Vector4(-100,-100,0,0)},wetFilm:{value:0},petals:{value:0},waterLevel:{value:0},foot:{value:new T.Vector2(-100,-100)},windTime:{value:0},seasonTint:{value:new T.Color()},storm:{value:0},snowPack:{value:0}};
export function breeze(shader,grass=false){
 Object.assign(shader.uniforms,air);
 shader.vertexShader='uniform vec4 wake85;uniform float windTime,storm;uniform vec2 foot;varying float leafTone;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 leafTone=1.;
 #ifdef USE_INSTANCING
 vec2 loc=(modelMatrix*instanceMatrix[3]).xz;
 float wave=dot(loc,vec2(.32,.19))-windTime*(1.62+.7*storm);
 float front107=.5+.5*sin(windTime*.56-loc.x*.049-loc.y*.033);
 float gust=(.54+.42*sin(wave*.36))*(.79+.58*front107*front107);
 float ripple=sin(wave+.9*position.y)+.41*sin(wave*1.67-windTime+position.x*3.);
 vec2 flow=vec2(.82,.49)*(.39+ripple*gust)*(1.+storm);
 ${grass?`
 vec2 diff=loc-foot;
 float press=1.-smoothstep(.07,.89,dot(diff,diff));
 vec2 velocity98=wake85.zw;
 vec2 axis98=velocity98/max(.01,length(velocity98));
 vec2 track98=loc-wake85.xy;
 float axle98=abs(dot(track98,vec2(axis98.y,-axis98.x)));
 float along98=dot(track98,axis98);
 float rut98=(1.-smoothstep(.12,.43,abs(axle98-.8)))*(1.-smoothstep(1.4,4.,abs(along98+.92)))*smoothstep(.02,.3,length(velocity98));
 press=max(press,rut98);
 flow=flow*.34+diff*min(press,1.-smoothstep(.1,1.,dot(diff,diff)))*2.3-axis98*rut98;
 transformed.y*=1.-press*.56;
 float flex=position.y;
 leafTone=.91+.14*sin(loc.x*1.42+loc.y)+position.y*1.8+.08*ripple;
 `:`
 float flex=smoothstep(1.3,7.,position.y)*.19;
 float rain98=storm*(.63+.37*sin(1.8*windTime+loc.x));
 transformed.y-=rain98*flex*.84;
 flow.y+=.22*sin(position.z*4.+wave*2.2);
 flow.x+=.19*sin(position.x*6.4+wave*2.7)*gust;
 transformed.y+=.04*sin(wave+position.z)*gust*flex;
 leafTone=.73+.36*smoothstep(1.,6.,position.y)+.082*ripple;
 `}
 vec2 car=loc-wake85.xy;
 float slipstream=1.-smoothstep(1.,35.,dot(car,car));
 flow+=slipstream*(.66*car*length(wake85.zw)-wake85.zw)*(.75+.28*ripple);
 // Project the prevailing wind into the local axes of each rotated clump.
 transformed.xz+=flex*vec2(dot(flow,instanceMatrix[0].xz),dot(flow,instanceMatrix[2].xz));
 #endif`);
 shader.fragmentShader='varying float leafTone;uniform vec3 seasonTint;uniform float snowPack,petals;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 diffuseColor.rgb*=seasonTint*leafTone;
 ${grass?'':'diffuseColor.rgb+=vec3(.27,.061,.006)*max(0.,seasonTint.r-1.38)*smoothstep(.71,1.2,leafTone);'}
 ${grass?'':'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.97,.53,.62),petals*smoothstep(.878,1.12,leafTone)*.85);'}
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.79,.84,.88),snowPack*${grass?'.85':'.57'});`)

}

export function weatherRig(scene,sky){
 let exposure=1,previousInside,adaptation=0;
 const blue=new T.Color(0x91a8bd),cold=new T.Color(0xc7d4db),daySky=new T.Color(0xabc9e0);
 const rose=new T.Color(0xdf927b),nightSky=new T.Color(0x1a283f);
 const amber=new T.Color(0xffad68),noon=new T.Color(0xfff5de);
 const hemi=scene.children[0],u=sky.material.uniforms;
 return function update(clock,dt,match,rules,inside,sun,active,rim,state){
 const {dim,height,angle,rain,season,night,water,film,pack}=state;
 air.windTime.value=clock;air.storm.value=rain?1:0;
 air.snowPack.value=pack;air.petals.value=season===3?1:0;
 air.wetFilm.value=film;air.waterLevel.value=water;
 air.seasonTint.value.setRGB(...[[.93,1,.85],[2.42,.57,.13],[.79,.88,1.1],[1.18,1.27,.77]][season]);
 u.dim.value=dim;u.storm.value=rain?1:0;u.noon.value=height*(1-dim);
 // Keep a single directional shadow map. Change the casting body in twilight.
 const direction=u.orbit.value;
 direction.set(-Math.cos(angle),.105+height*(night?.74:1.17),-.44-.41*height).normalize();
 sky.userData.orbit=direction;
 const strike=(clock+(rules.key||0)%19)%23;
 const flash=rain&&strike<.55?.56*Math.exp(-strike*9)+.22*Math.exp(-Math.abs(strike-.24)*44):0;
 u.flash75.value=flash;
 if(active&&!inside){
 const weatherFront=.5+.5*Math.sin(state.time*.091+1.7);
 const cloud=rain?.5+.28*weatherFront:rules.weather===2?.31+.28*weatherFront:season===2?.19:weatherFront*.14;
 u.storm.value=rain?.64+.36*weatherFront:cloud*.57;
 const noonMix=Math.min(1,height*1.34);
 scene.fog.color.copy(rose).lerp(daySky,noonMix).lerp(nightSky,dim);
 scene.fog.color.lerp(season===2?cold:blue,cloud*(1-dim*.93)).addScalar(flash*.45);
 sun.position.copy(sun.target.position).addScaledVector(direction,69);
 sun.color.copy(amber).lerp(noon,noonMix).lerp(cold,dim);
 const moon=.19+.39*height;
 sun.intensity=((1.19+1.64*height)*(1-dim)+moon*dim)*(1-cloud*.73)*T.MathUtils.smoothstep(height,0,.105)+flash*3;
 if(match.black)sun.intensity*=.44;
 hemi.color.copy(daySky).lerp(blue,dim);
 hemi.groundColor.setHex(0xd2ac98).lerp(nightSky,dim*.61);
 hemi.intensity=match.black?.36:1.49-.81*dim;
 rim.intensity=.64-.4*dim;
 }
 if(previousInside!==undefined&&previousInside!==inside){
 adaptation=(inside?-.19:.24)*(1-.75*dim)*(rain?.63:1)
 }
 previousInside=inside;
 adaptation*=Math.exp(-dt*2.9);
 exposure=T.MathUtils.damp(exposure,(inside?1.19:rain?.98:1.03)+adaptation,4.2,dt);
 return exposure
 }
}

// Footprints and paired wheel tracks are reused as a circular buffer.
export function snowTrail(scene){
 const mesh=new T.InstancedMesh(new T.CircleGeometry(1,9),new T.MeshBasicMaterial({color:0x889bad,transparent:true,opacity:.52,depthWrite:false}),120);
 mesh.frustumCulled=false;mesh.count=0;scene.add(mesh);
 const dummy=new T.Object3D();let x,z,index=0;
 let last=0,wasWet=false;
 return (on,p,wet=false,time=0)=>{
 if(wasWet!==wet||time<last){mesh.count=index=0;x=z=undefined;wasWet=wet}
 mesh.material.color.setHex(wet?0x16202b:0x889bad);
 mesh.material.opacity=wet?.34*Math.max(0,1-(time-last)/4):.52;
 if(wet&&time-last>=4){mesh.count=index=0;x=z=undefined;last=time}
 mesh.visible=on;if(!on){mesh.count=index=0;x=z=undefined;return}
 const a=p.auto?.x??p.x/16,b=p.auto?.z??p.y/16;
 if(x===undefined){x=a;z=b;return}
 const d=Math.hypot(a-x,b-z);
 if(d<.53)return;
 const yaw=Math.atan2(a-x,b-z);x=a;z=b;
 if(d>4)return;
 last=time;
 for(const side of p.auto?[-1,1]:[index%2?1:-1]){
 const delta=side*(p.auto?.79:.107);
 dummy.position.set(x+delta*Math.cos(yaw),.044,z-delta*Math.sin(yaw));
 dummy.rotation.set(-Math.PI/2,yaw,0,'YXZ');dummy.scale.set(p.auto?.12:.077,p.auto?d*.81:.152,1);
 dummy.updateMatrix();mesh.setMatrixAt(index++%(wet?12:120),dummy.matrix);
 mesh.count=Math.min(wet?12:120,index);mesh.instanceMatrix.needsUpdate=true
 }
 }
}
