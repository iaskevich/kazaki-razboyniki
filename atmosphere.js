import * as T from 'three';

// Shared across instanced street trees and the grass of each streamed district.
export const air={foot:{value:new T.Vector2(-100,-100)},windTime:{value:0},seasonTint:{value:new T.Color()},storm:{value:0},snowPack:{value:0}};
export function breeze(shader,grass=false){
 Object.assign(shader.uniforms,air);
 shader.vertexShader='uniform float windTime,storm;uniform vec2 foot;varying float leafTone;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 leafTone=1.;
 #ifdef USE_INSTANCING
 vec2 loc=(modelMatrix*instanceMatrix[3]).xz;
 float wave=dot(loc,vec2(.32,.19))-windTime*(1.62+.7*storm);
 float gust=.58+.42*sin(wave*.36);
 float ripple=sin(wave+.9*position.y)+.41*sin(wave*1.67-windTime+position.x*3.);
 vec2 flow=vec2(.82,.49)*(.39+ripple*gust)*(1.+storm);
 ${grass?`
 vec2 diff=loc-foot;
 float press=1.-smoothstep(.07,.89,dot(diff,diff));
 flow=flow*.34+diff*press*2.3;
 transformed.y*=1.-press*.56;
 float flex=position.y;
 leafTone=.91+.14*sin(loc.x*1.42+loc.y)+position.y*1.8+.08*ripple;
 `:`
 float flex=smoothstep(1.3,7.,position.y)*.19;
 flow.y+=.22*sin(position.z*4.+wave*2.2);
 leafTone=.73+.36*smoothstep(1.,6.,position.y)+.082*ripple;
 `}
 // Project the prevailing wind into the local axes of each rotated clump.
 transformed.xz+=flex*vec2(dot(flow,instanceMatrix[0].xz),dot(flow,instanceMatrix[2].xz));
 #endif`);
 shader.fragmentShader='varying float leafTone;uniform vec3 seasonTint;uniform float snowPack;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 diffuseColor.rgb*=seasonTint*leafTone;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.79,.84,.88),snowPack*${grass?'.85':'.57'});`)

}

export function weatherRig(scene,sky){
 let dim,exposure=1;
 const blue=new T.Color(0x91a8bd),cold=new T.Color(0xc7d4db);
 return function update(clock,dt,match,rules,inside,sun,active){
 const snow=rules.weather===3,season=snow?2:Number(window.visuals?.seasonView||0);
 const rain=rules.weather===1||match.event==='Ливень',night=+(!!(match.dark||match.black));
 dim=dim==null||match.black?night:T.MathUtils.damp(dim,night,1.36,dt);
 sky.material.uniforms.storm.value=rain?1:0;air.windTime.value=clock;air.storm.value=rain?1:0;
 air.snowPack.value=season===2?1:0;
 air.seasonTint.value.setRGB(...[[.93,1,.85],[2.15,.66,.22],[.79,.88,1.1],[1.24,1.23,.81]][season]);
 sky.material.uniforms.dim.value=dim;
 const strike=(clock+(rules.key||0)%19)%23;
 const flash=rain&&strike<.55?.56*Math.exp(-strike*9)+.22*Math.exp(-Math.abs(strike-.24)*44):0;
 if(active&&!inside){
 const cloud=rain?.68:rules.weather===2?.46:season===2?.2:0;
 scene.fog.color.lerp(season===2?cold:blue,cloud*(1-dim*.82));
 scene.fog.color.addScalar(flash*.45);
 sun.intensity*=1-cloud*.67;
 sun.intensity+=flash*3;
 if(!match.black)sun.intensity=Math.max(.14,sun.intensity+1.1*(night-dim));
 }
 exposure=T.MathUtils.damp(exposure,inside?1.19:rain?.94:1.03,2.4,dt);
 return exposure
 }
}

// Footprints and paired wheel tracks are reused as a circular buffer.
export function snowTrail(scene){
 const mesh=new T.InstancedMesh(new T.CircleGeometry(1,9),new T.MeshBasicMaterial({color:0x889bad,transparent:true,opacity:.52,depthWrite:false}),120);
 mesh.frustumCulled=false;mesh.count=0;scene.add(mesh);
 const dummy=new T.Object3D();let x,z,index=0;
 return (on,p)=>{
 mesh.visible=on;if(!on){mesh.count=index=0;x=z=undefined;return}
 const a=p.auto?.x??p.x/16,b=p.auto?.z??p.y/16;
 if(x===undefined){x=a;z=b;return}
 const d=Math.hypot(a-x,b-z);
 if(d<.53)return;
 const yaw=Math.atan2(a-x,b-z);x=a;z=b;
 if(d>4)return;
 for(const side of p.auto?[-1,1]:[index%2?1:-1]){
 const delta=side*(p.auto?.79:.107);
 dummy.position.set(x+delta*Math.cos(yaw),.044,z-delta*Math.sin(yaw));
 dummy.rotation.set(-Math.PI/2,yaw,0,'YXZ');dummy.scale.set(p.auto?.12:.077,p.auto?d*.81:.152,1);
 dummy.updateMatrix();mesh.setMatrixAt(index++%120,dummy.matrix);
 mesh.count=Math.min(120,index);mesh.instanceMatrix.needsUpdate=true
 }
 }
}
