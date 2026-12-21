import {air} from './atmosphere.js';
import {headlights} from './night.js';
import {texture} from './models.js';
import {surface75} from './materials75.js';
import * as T from 'three';

function paving(material,mirror){
 // World scale keeps grain independent of the resolution of the road atlas.
 const data=new Uint8Array(256*256);
 let seed=713;
 for(let i=0;i<data.length;i++){seed=Math.imul(seed,1664525)+1013904223|0;data[i]=seed>>>24}
 const grit=new T.DataTexture(data,256,256,T.RedFormat);
 grit.generateMipmaps=true;grit.minFilter=T.LinearMipmapLinearFilter;grit.magFilter=T.LinearFilter;
 grit.wrapS=grit.wrapT=T.RepeatWrapping;grit.needsUpdate=true;
 material.addEventListener('dispose',()=>grit.dispose());
 material.onBeforeCompile=shader=>{
 Object.assign(shader.uniforms,mirror.uniforms,air);
 shader.uniforms.pavers=surface75('stone');
 shader.uniforms.roadMap=surface75('road');
 shader.uniforms.grit={value:grit};
 shader.vertexShader='varying vec3 street;\n'+shader.vertexShader.replace('#include <worldpos_vertex>',
 '#include <worldpos_vertex>\n street=(modelMatrix*vec4(transformed,1.)).xyz;');
 shader.fragmentShader='varying vec3 street;uniform sampler2D grit,roadMap,pavers,reflection;uniform mat4 reflectedVP;uniform float snowPack,windTime,hasMirror,wetness,dusk,storm,waterLevel;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
 #include <roughnessmap_fragment>
 float aggregate=texture2D(grit,street.xz*.184).r;
 roughnessFactor=clamp(mix(.78,.49-.23*wetness,dusk*.62+wetness*(1.-dusk*.62))+.21*(aggregate-.5),.17,.97);
 `).replace('#include <normal_fragment_maps>',`
 #include <normal_fragment_maps>
 // Reconstruct a fine surface gradient from the existing aggregate sample.
 vec2 micro100=vec2(dFdx(aggregate),dFdy(aggregate));
 normal=normalize(normal+vec3(micro100*(.28-.16*wetness),0.));
 `).replace('#include <opaque_fragment>',`
 vec2 blocks=abs(mod(street.xz-9.+vec2(61.5,43.5),vec2(123.,87.))-vec2(61.5,43.5));
 float edge=min(blocks.x,blocks.y);
 float road=1.-smoothstep(4.18,4.31,edge);
 vec2 uv=blocks.x>blocks.y?street.xz:street.zx;
 vec3 paving=texture2D(pavers,uv*vec2(.238,.28)).rgb;
 float grain=texture2D(grit,street.xz*.123).r-.5;
 float wear=texture2D(grit,street.xz*.008).r-.5;
 vec3 asphalt=texture2D(roadMap,street.xz*.21).rgb;
 float along80=mod(uv.x-9.,blocks.x>blocks.y?123.:87.);
 float lawn85=smoothstep(4.53,4.71,edge)* (1.-smoothstep(6.49,6.61,edge));
 float shoulder80=smoothstep(3.23,3.43,edge+.17*grain);
 float grass80=1.-smoothstep(4.24,4.68,abs(along80-20.5)+grain);
 float gravel80=1.-smoothstep(5.73,6.18,abs(along80-49.)+grain);
 asphalt=mix(asphalt,vec3(.102,.147,.068)+grain*.12,grass80*shoulder80);
 asphalt=mix(asphalt,vec3(.21,.193,.17)+grain*.24,gravel80*shoulder80);
 paving=mix(paving,vec3(.19,.259,.119)+grain*.23,lawn85*grass80);
 float track=abs(abs(edge-2.03)-.79);
 float rub=1.-smoothstep(.017,.31,track+.042*wear);
 float gutter=exp(-abs(edge-4.17)*4.6);
 float paint=smoothstep(.21,.63,diffuseColor.r);
 float scuffed=smoothstep(.14,.36,asphalt.r+grain*.36);
 vec3 tar=asphalt*asphalt*vec3(1.02,1.08,1.16)*(1.-.145*rub);
 float flake111=smoothstep(.14,.38,asphalt.g+.15*grain+.12*wear);
 vec3 stripe=mix(vec3(.61),vec3(1.),scuffed)*(.68+asphalt.r);
 stripe=mix(tar*7.9,stripe,.48+.52*flake111);
 outgoingLight*=mix(paving*paving*2.22,mix(tar*7.9,stripe,paint),road);
 outgoingLight*=(1.+grain*.26+wear*.25)*(1.-.39*gutter);
 // Staggered tar repairs, feathered edges and fine fissures beside the wheels.
 float seam100=abs(fract((uv.x+.32*wear+.043*grain)/7.7)-.5)*7.7;
 float dist100=length(cameraPosition-street);
 float near100=1.-smoothstep(8.,31.,dist100);
 float cut100=1.-smoothstep(.014,.05+.002*dist100,seam100);
 float crack100=1.-smoothstep(.008,.028+.001*dist100,abs(edge-2.99+wear*.64+grain*.092));
 float patch100=near100*road*(1.-paint)*smoothstep(.13,.43,edge);
 outgoingLight*=1.-patch100*(.28*cut100+.41*crack100*smoothstep(-.18,.13,wear));
 outgoingLight+=patch100*vec3(.032,.027,.022)*smoothstep(.48,.65,asphalt.r+grain*.44)*(1.-dusk);
 float cloud=texture2D(grit,street.xz*.00013+windTime*vec2(.00034,-.00017)).r;
 outgoingLight*=1.-.24*smoothstep(.43,.76,cloud+.065*sin(dot(street.xz,vec2(.055,.071))-windTime*.24))*(1.-dusk);
 float joint=min(abs(fract(street.x*.77)-.5),abs(fract(street.z*.77)-.5));
 outgoingLight*=1.-.19*(1.-road)*(1.-smoothstep(.001,.016,joint));
 // Keep hard reflections off paint stripes and give wet tarmac a softer shoulder.
 float intensity=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
 outgoingLight*=1./(1.+.59*max(intensity-.38,0.));
 float snow=snowPack*smoothstep(-.63,.36,wear+.17*grain+.46*(1.-road)+gutter-.57*rub);
 outgoingLight=mix(outgoingLight,vec3(.61,.72,.81)*(.91+.18*grain)*(1.-.76*dusk),snow*mix(.83,.48,road));
 outgoingLight*=1.-.23*wetness;
 vec2 basin95=vec2((along80-51.)/5.,(edge-2.08)/1.28);
 float hollow95=max(0.,1.-dot(basin95,basin95));
 float angle=1.-abs(normalize(cameraPosition-street).y);
 outgoingLight=mix(outgoingLight,vec3(.24,.37,.48)*(.53+angle*.62+grain*.19)*(1.-.71*dusk),snowPack*smoothstep(.02,.52,hollow95+grain*.074)*.82);
 // Low-angle sodium glow at kerbs, modulated by rain.
 float lamp75=abs(mod(uv.x-21.,24.)-12.);
 float strip75=exp(-lamp75*.69-abs(edge-3.9)*1.06);
 outgoingLight+=vec3(.118,.066,.022)*dusk*strip75*(.37+wetness*angle);
 float gloss=pow(angle,4.);
 outgoingLight+=mix(vec3(.045,.058,.08),vec3(.006,.013,.023),dusk)*gloss*road*(1.+wear*.66);
 // Low basins fill first and are last to dry. Break the pool edge
 // with asphalt grain. Raindrop rings expand at independent phases.
 float wet=0.,ring=0.;
 if(wetness>.01){
 float basin=texture2D(grit,street.xz*.0019).r-.5+wear*.39+.055*grain;
 float level=basin-.46+(.24*wetness+.27*waterLevel)+.105*gutter+.57*hollow95;
 level+=.037*sin(street.x*2.4+street.z*1.35)*gutter;
 level+=.081*(1.-smoothstep(.10,.26,track))*wetness;
 wet=wetness*smoothstep(-.027,.035,level)*mix(.34,1.,road)*(1.-snow);
 if(wet>.09&&storm>.5&&distance(street,cameraPosition)<23.){
 vec2 cell=street.xz*1.47;
 float id=fract(52.982*fract(dot(floor(cell),vec2(.06711,.00584))));
 float age=fract(windTime*(1.03+id)+id*17.);
 float radius=length(fract(cell)-.36-vec2(id,fract(id*23.))*.28);
 ring=(1.-smoothstep(.008,.034,abs(radius-age*.235)))*(1.-age);
 ring+=.34*(1.-smoothstep(.004,.021,abs(radius-age*.157)))*(1.-age);
 }
 vec3 viewRay=normalize(cameraPosition-street);
 float skyBand=smoothstep(.11,.39,viewRay.y+wear*.25+grain*.045);
 vec3 tint=mix(vec3(.23,.35,.49),vec3(.024,.058,.114),dusk);
 outgoingLight=mix(outgoingLight,outgoingLight*.46+tint*(.34+.53*gloss)*skyBand,wet);
 outgoingLight+=wet*(.065*ring+.039*(1.-smoothstep(.0,.026,abs(level))) * gloss);
 }
 if(hasMirror>.5){
 vec4 projected=reflectedVP*vec4(street,1.);
 vec2 p=projected.xy/projected.w*.5+.5;
 float ripple=asphalt.g-.27+grain*.22+ring*.26;
 vec2 jitter=vec2(grain*.007,ripple*.12+wear*.017);
 p+=jitter*(1.-wet*.76);
 vec2 blur=vec2(.0018,.019)*(1.-wet*.81);
 vec3 sceneLight=texture2D(reflection,p).rgb*.32;
 sceneLight+=.22*(texture2D(reflection,p+blur).rgb+texture2D(reflection,p-blur).rgb);
 sceneLight+=.12*(texture2D(reflection,p+blur*2.).rgb+texture2D(reflection,p-blur*2.).rgb);
 float sheen=(.065+.22*gloss+.68*wet)*mix(.26+.41*wet,1.,road);
 vec3 flare=max(sceneLight-.19,vec3(0.));
 sceneLight+=flare*(.6+wet);
 float fade=1.-smoothstep(28.,64.,distance(street,cameraPosition));
 outgoingLight*=1.-wet*.52;
 outgoingLight+=sceneLight*sheen*fade*(1.+grain*.54);
 }
 #include <opaque_fragment>`);
 };
}

// Two batches for all nearby lights and contact shadows, including traffic.
export function streetLighting(root,ground,cam,renderer,mirror){
 paving(ground.material,mirror);
 const rig=headlights(root,renderer);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 const g=canvas.getContext('2d'),grad=g.createRadialGradient(64,64,0,64,64,64);
 for(const [r,a] of [[0,1],[.25,.74],[.55,.32],[.82,.06],[1,0]])grad.addColorStop(r,'rgba(255,255,255,'+a+')');
 g.fillStyle=grad;g.fillRect(0,0,128,128);
 const map=new T.CanvasTexture(canvas),plane=new T.PlaneGeometry(),m=new T.Matrix4();
 const flat=new T.Matrix4().makeRotationX(-Math.PI/2),size=new T.Vector3(),color=new T.Color();
 function batch(glow){
 const mesh=new T.InstancedMesh(plane,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,fog:false,
 color:glow?0xffffff:0x08091a,opacity:glow?1:.76,blending:glow?T.AdditiveBlending:T.NormalBlending}),glow?650:256);
 mesh.frustumCulled=false;mesh.count=0;mesh.renderOrder=glow?-1:-2;
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(mesh);return mesh
 }
 const lights=batch(true),shade=batch(false);
 let night,power;
 function mark(x,z,w,l,yaw,col,gain,y=0){
 const mesh=col?lights:shade,i=mesh.count;
 if(i>=mesh.instanceMatrix.count)return;
 if(col)gain*=1-T.MathUtils.smoothstep(Math.hypot(cam.position.x-x,cam.position.z-z),21,60);
 if(y)m.makeRotationFromQuaternion(cam.quaternion);
 else m.makeRotationY(yaw).multiply(flat);
 m.scale(size.set(w,l,1));m.setPosition(x,y||.022,z);
 mesh.setMatrixAt(i,m);mesh.count++;
 if(col)mesh.setColorAt(i,color.set(col).multiplyScalar(gain))
 }
 function gleam(x,z,col,k){
 const a=Math.atan2(cam.position.x-x,cam.position.z-z);
 mark(x+Math.sin(a)*1.75,z+Math.cos(a)*1.75,1.32,8,a,col,k)
 }
 return {
 begin(match,pos,driver){
 night=match.dark||match.black>0||cam.userData.lamps>.08;
 power=!match.black&&cam.userData.lamps>.08;
 rig.start(pos,driver,night||cam.userData.storm);lights.count=shade.count=0
 },
 beacon(x,y,z,color){
 mark(x,z,6.4,6.4,0,color,night?.24:.092);
 mark(x,z,.84,.66,0,color,.64,y);gleam(x,z,color,night?.41:.26)
 },
 shadow(x,z,yaw){
 mark(x,z,1.56,1.2,yaw);
 if(!cam.userData.low75&&(cam.position.x-x)**2+(cam.position.z-z)**2<81){
 const dx=.136*Math.cos(yaw),dz=.136*Math.sin(yaw);
 mark(x+dx,z-dz,.39,.62,yaw);mark(x-dx,z+dz,.39,.62,yaw)
 }
 },
 lamp(x,z){
 if(!power)return;
 rig.light(x,z);
 mark(x,z,13,13,0,0xffb063,.044);
 mark(x,z,2.35,2.35,0,0xffc473,.23,5.04);
 gleam(x,z,0xffb762,.055)
 },
 shop(x,z){if(power){rig.light(x,z,true);mark(x,z,10,10,0,0x34ffe7,.08)}},
 stop(x,y,z,yaw,blink){
 const col=blink?0xff990c:0xff2312;
 if((cam.position.x-x)*Math.sin(yaw)+(cam.position.z-z)*Math.cos(yaw)<0){
 mark(x,z,.48,.26,0,col,1.9,y);
 mark(x,z,1.12,.67,0,col,.37,y)
 }
 if(night)mark(x-.43*Math.sin(yaw),z-.43*Math.cos(yaw),1.36,2.48,yaw,col,.26)
 },
 car(c){
 const {x,z,yaw,hp}=c;
 mark(x,z,3.9,7,yaw);
 if((cam.position.x-x)**2+(cam.position.z-z)**2<169){
 const u=Math.sin(yaw),v=Math.cos(yaw);
 for(let i=0;i<4;i++){
 const a=i<2?1.45:-1.36,b=i%2?.81:-.81;
 mark(x+a*u+b*v,z+a*v-b*u,.61,.93,yaw)
 }
 }
 if((!night&&!cam.userData.storm)||hp===0)return;
 rig.car(c);
 const f=Math.sin(yaw),d=Math.cos(yaw);
 for(const s of [-.74,.74]){
 const a=x+s*d,b=z-s*f;
 const aim=yaw+(c.rack||0)*-.09+(s<0?-.036:.036);
 const beam=(night?.118:.049)*(1-.43*Math.min(1,(c.panels?.[0]?.depth||0)/44));
 mark(a+5.8*Math.sin(aim),b+5.8*Math.cos(aim),2.9,9.6,aim,0xffe6b6,beam);
 if(cam.userData.film>.1)mark(a+4*f,b+4*d,.59,6.2,yaw,0xffefc9,.12*cam.userData.film);
 mark(a+2.4*f,b+2.4*d,1.2,.95,0,0xffefc9,.32,.81);
 const rear=c.model===6?2.35:c.model===1?2.33:2.36;
 mark(a-rear*f,b-rear*d,.98,.64,0,0xff2518,.39,c.model===1?.81:.97);
 gleam(a-2.4*f,b-2.4*d,0xff2417,.093)
 }
 },
 end(){
 rig.update();
 for(const mesh of [shade,lights])if(mesh.count){
 mesh.instanceMatrix.needsUpdate=true;
 if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
 }
 }
 }
}
