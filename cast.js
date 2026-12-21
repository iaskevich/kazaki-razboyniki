import * as T from 'three';
import {air} from './atmosphere.js';
import {residentMesh,hairAtlas} from './residents.js';
import {strideSample} from './sprint.js';
import {updateMotion,deformation} from './tailoring.js';
import source from './cast-data.js';
import {MeshoptDecoder} from './mesh-index.js';
function indices([count,packed]){
 const result=new Uint16Array(count);
 MeshoptDecoder.decodeIndexBuffer(new Uint8Array(result.buffer),count,2,decode(packed));
 return result
}

const decode=(s,Type=Uint8Array)=>new Type(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
const cache=[];
function geometry(data){
 const [p,n,uv,w,j,i,k]=data,g=new T.BufferGeometry();
 const attr=(name,array,size,norm=false)=>g.setAttribute(name,new T.BufferAttribute(array,size,norm));
 attr('position',Float32Array.from(decode(p,Int16Array),x=>x/15000),3);
 attr('normal',decode(n,Int8Array),3,true);attr('uv',decode(uv,Uint16Array),2,true);
 attr('skinIndex',decode(j),4);attr('skinWeight',decode(w),4,true);attr('fabric',decode(k),1);
 g.setIndex(new T.BufferAttribute(indices(i),1));const reduced=new T.BufferGeometry();
 for(const [key,a] of Object.entries(g.attributes))reduced.setAttribute(key,a);
 reduced.setIndex(new T.BufferAttribute(indices(data[7]),1));
 g.reduced=reduced;return g
}
function load(id){
 if(cache[id])return cache[id];
 const data=source[id],map=new T.TextureLoader().load('data:image/webp;base64,'+data.texture);
 map.flipY=false;map.colorSpace=T.SRGBColorSpace;
 const bones=data.bones.map(b=>({...b,turn:decode(b.turn,Float32Array)}));
 return cache[id]={map,bones,move:decode(bones[0].move,Float32Array),near:geometry(data.near),far:geometry(data.far)}
}

// The original stunt controls also drive bikes, dance variants and door transfers.
export function citizen(root){
 const torso=new T.Group(),head=new T.Group(),bandSocket=new T.Group();
 const limbs=[-1,1].map(s=>({s,leg:new T.Group(),boot:new T.Group(),foot:new T.Group(),arm:new T.Group(),hand:new T.Group()}));
 const cloth=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.76,alphaTest:.21});
 const soaked115={value:0};
 const expression=new T.Vector4(),skinTone=new T.Color(),tint=new T.Color(),shoe=new T.Color(),dye=new T.Color(),amount={value:0},hair={value:0};
 const folds=new Float32Array(24),face=new Float32Array(4);
 cloth.onBeforeCompile=shader=>{
 Object.assign(shader.uniforms,{wetFilm:soaked115,folds:{value:folds},face:{value:face},expression:{value:expression},skinTone:{value:skinTone},tint:{value:tint},cuts:{value:hairAtlas()},shoe:{value:shoe},dye:{value:dye},amount,hair});
 shader.vertexShader='uniform vec3 folds[8];uniform vec4 face;uniform vec4 expression;attribute float fabric;varying float region;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 region=fabric;
 ${deformation}
 `);
 shader.fragmentShader='uniform float wetFilm;varying float region;uniform sampler2D cuts;uniform vec3 shoe,dye,tint,skinTone;uniform float amount,hair;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
 #include <map_fragment>
 if(region>5.5){
 diffuseColor.rgb*=skinTone;
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.14+tint*.24,(region-6.)*.01);
 }else if(region>4.5)diffuseColor=texture2D(cuts,vMapUv);
 if(region>2.5 && region<3.5 && hair>.5)discard;
 if(hair<-.5 && ((region>4.5 && region<5.5) || (region>2.5 && region<3.5))){
 float luma=dot(diffuseColor.rgb,vec3(.299,.587,.114));
 diffuseColor.rgb=tint*clamp(.42+3.1*sqrt(luma),.42,2.4);
 }
 if(region>.5 && region<1.5)diffuseColor.rgb*=shoe;
 if(region>1.5 && region<2.5)diffuseColor.rgb=mix(diffuseColor.rgb,dye*(.34+1.65*dot(diffuseColor.rgb,vec3(.333))),amount);
 if(region>1.5&&region<2.5){
 float soak115=smoothstep(.0,.82,wetFilm)*(.88+.12*sin(72.*vMapUv.x+4.*sin(37.*vMapUv.y)));
 diffuseColor.rgb*=1.-soak115*.39;
 }
 if(region<3.5 && length(vViewPosition)<4.){
 vec2 thread=vMapUv*1740.;
 float weave=sin(thread.x+thread.y)*sin(thread.y-thread.x);
 float fade=1.-smoothstep(.45,2.,length(fwidth(thread)));
 if(region>1.5||vMapUv.y>.5) diffuseColor.rgb*=1.+.065*weave*fade;
 }
 `).replace('#include <roughnessmap_fragment>',`
 #include <roughnessmap_fragment>
 if(region>1.5&&region<2.5)roughnessFactor=mix(roughnessFactor,.34,wetFilm);
 if(region<.5&&vMapUv.x<.166&&vMapUv.y>.834)roughnessFactor=.18;
 if(region>2.5&&region<3.5)roughnessFactor=.52-.18*wetFilm;
 `).replace('#include <opaque_fragment>',`
 if(length(vViewPosition)<7.){
 float detail85=1.-smoothstep(1.6,6.,length(vViewPosition));
 float weave110=1.-smoothstep(.00031,.0014,max(fwidth(vMapUv.x),fwidth(vMapUv.y)));
 float fibers=(sin(vMapUv.x*2900.+6.*sin(vMapUv.y*91.))+.53*cos(vMapUv.y*1970.))*detail85*weave110;
 if(region>2.5&&region<5.5)outgoingLight*=1.+.064*fibers;
 if(region>.5&&region<1.5)outgoingLight+=vec3(.058,.047,.035)*detail85*wetFilm*pow(1.-max(0.,dot(normal,normalize(vViewPosition))),2.);
 float rim75=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
 if((region>2.5&&region<3.5)||(region>4.5&&region<5.5))outgoingLight+=rim75*vec3(.052,.042,.036);
 if(region>5.5||(region<.5&&vMapUv.x<.5&&vMapUv.y<.5)){
  float wrap110=clamp(.5+.5*normal.y,0.,1.);
 outgoingLight+=diffuseColor.rgb*vec3(.083,.034,.021)*detail85*(1.-wrap110);
 float warm85=1.-smoothstep(.14,.75,max(0.,dot(normal,normalize(vViewPosition))));
 outgoingLight+=diffuseColor.rgb*vec3(.18,.078,.046)*(rim75+.51*warm85*detail85);
 }
 }
 #include <opaque_fragment>
 `)
 };
 return {soaked115,root,torso,head,bandSocket,limbs,cloth,folds,face,expression,skinTone,tint,shoe,dye,amount,hairMask:hair,phase:0,walking:0}
}
function bind(r,id){
 if(r.model){r.model.skeleton.dispose();r.model.removeFromParent()}
 const data=load(id),bones=data.bones.map(b=>{
 const o=new T.Bone();o.name=b.name;o.position.fromArray(b.pos);o.quaternion.fromArray(b.rotation);return o
 });
 r.cloth.map=data.map;
 const mesh=new T.SkinnedMesh(data.near,r.cloth);mesh.name='CityActor'+id;
 data.bones.forEach((b,i)=>(b.parent<0?mesh:bones[b.parent]).add(bones[i]));
 mesh.updateMatrixWorld(true);mesh.bind(new T.Skeleton(bones));mesh.frustumCulled=false;
 const scale=1.06;
 mesh.scale.setScalar(scale);mesh.receiveShadow=true;r.root.add(mesh);
 if(r.teamBand){
 bones[3].add(r.teamBand);
 const radius=[.085,.077,.076][id];r.teamBand.scale.set(radius,.066,radius)
 }
 r.model=mesh;r.actorId=id;r.data=data;r.bones=bones;
 // Place old wardrobe attachments relative to the animated head and wrist.
 const socket=(parent,bone,offset)=>{
 const holder=new T.Group();holder.matrixAutoUpdate=false;holder.matrix.copy(mesh.skeleton.boneInverses[bone]);
 holder.matrix.setPosition(offset);bones[bone].add(holder);holder.add(parent)
 };
 const crown=new T.Vector3(0,[1.582,1.475,1.64][id],[.059,.052,.062][id]).applyMatrix4(mesh.skeleton.boneInverses[2]);
 socket(r.head,2,crown);r.head.scale.setScalar(.87);
 socket(r.bandSocket,5,new T.Vector3(0,-.022,0))
}
const other=new T.Quaternion(),limbVector=new T.Vector3(),tmp=new T.Quaternion(),globalQ=Array.from({length:15},()=>new T.Quaternion());
const X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0),Z=new T.Vector3(0,0,1);
const rotate=(i,axis,a)=>globalQ[i].premultiply(tmp.setFromAxisAngle(axis,a));
// Solve sagittal hip and knee angles for a planted ankle without scaling the rig.
function plant(bones,i,rise){
 const thigh=bones[i+1].position,shin=bones[i+2].position;
 limbVector.copy(thigh).applyQuaternion(globalQ[i]);
 const a=Math.hypot(limbVector.y,limbVector.z),ang=Math.atan2(-limbVector.z,-limbVector.y);
 limbVector.copy(shin).applyQuaternion(globalQ[i+1]);
 const b=Math.hypot(limbVector.y,limbVector.z),knee=Math.atan2(-limbVector.z,-limbVector.y);
 if(a*b<.001)return;
 const z=a*Math.sin(ang)+b*Math.sin(knee),y=a*Math.cos(ang)+b*Math.cos(knee)-rise;
 const d=T.MathUtils.clamp(Math.hypot(y,z),Math.abs(a-b)+.0001,a+b-.0001);
 const axis=Math.atan2(z,y);
 rotate(i,X,axis-Math.acos(T.MathUtils.clamp((a*a+d*d-b*b)/(2*a*d),-1,1))-ang);
 rotate(i+1,X,axis+Math.acos(T.MathUtils.clamp((b*b+d*d-a*a)/(2*b*d),-1,1))-knee)
}
// Two-link reach. Compute in actor space, retaining the original wrist twist.
const target70=new T.Vector3(),shoulder70=new T.Vector3(),axis70=new T.Vector3(),pole70=new T.Vector3();
function reachDoor(r,bones,t){
 const i=t.side>0?6:3;
 target70.set(t.handleX,t.handleY,t.handleZ).sub(r.root.position)
 .applyAxisAngle(Y,-r.root.rotation.y).divideScalar(r.model.scale.x);
 shoulder70.copy(bones[i].position).applyQuaternion(globalQ[1])
 .add(limbVector.copy(bones[1].position).applyQuaternion(globalQ[0])).add(bones[0].position);
 axis70.subVectors(target70,shoulder70);
 const a=bones[i+1].position.length(),b=bones[i+2].position.length();
 const d=T.MathUtils.clamp(axis70.length(),Math.abs(a-b)+.001,a+b-.001);
 axis70.normalize();
 pole70.set(-t.side*.45,-1,-.25);
 pole70.addScaledVector(axis70,-pole70.dot(axis70)).normalize();
 const along=(a*a+d*d-b*b)/(2*d),bend=Math.sqrt(Math.max(0,a*a-along*along));
 for(let j=0;j<2;j++){
 const q=globalQ[i+j];
 const direction=limbVector.copy(bones[i+j+1].position).applyQuaternion(q).normalize();
 target70.copy(axis70).multiplyScalar(j?d-along:along).addScaledVector(pole70,j?-bend:bend).normalize();
 tmp.setFromUnitVectors(direction,target70);
 other.identity().slerp(tmp,t.grip*.93);
 q.premultiply(other);
 if(j)globalQ[i+2].premultiply(other)
 }
}
export function animateCitizen(r,p,clock,far=false,seat=false){
 const gear=p.gear||{},id=gear.actor===1||gear.actor===2?gear.actor:0;
 if(r.actorId!==id)bind(r,id);
 const {model,bones,data}=r;
 model.visible=!p.prop;const full=far?data.far:data.near,body=r.reduced?full.reduced:full;model.geometry=p.spec?residentMesh(body,p,far,r.reduced):body;model.castShadow=!far;
 r.amount.value=r.uniform90?.96:p.camo?.89:gear.style?.72:0;r.hairMask.value=p.spec?-1:gear.hair?1:0;
 if(p.spec){r.tint.copy(p.hairColor);r.skinTone.copy(p.skin)}
 const remaining=seat?0:p.fall||r.fall||0;
 const fall=Math.min(1,(.78-remaining)/.21,remaining/.47);
 const brace=fall*fall*(3-2*fall);
 const moving=seat?Math.min(1,r.transfer?.start!=null?Math.max(0,1-r.phase/6):0):(r.walking||0)*(1-brace);
 const phase=r.phase,run=(r.run||0)*moving,turn=r.turn||0,fatigue=1-(p.energy??1);
 r.airPhase=((r.airPhase||0)+Math.min(.08,Math.max(0,clock-(r.lastAir??clock)))*(2.55+fatigue*2.9))%6.283185;
 const dt115=T.MathUtils.clamp(clock-(r.lastAir??clock),0,.25);
 const exposure115=seat||p.inside>=0||p.deck||r.indoor112?0:air.storm.value;
 const wet115=p.swim70?1:exposure115;
 if(r.lastAir==null||clock<r.lastAir)r.soaked115.value=wet115;
 r.soaked115.value=T.MathUtils.damp(r.soaked115.value,wet115,wet115?.84:.075,dt115);
 r.lastAir=clock;
 const breath=Math.sin(r.airPhase+p.id)*(1+.65*fatigue);
 const time=(phase/(2*Math.PI)%1+1)%1*32,a=Math.floor(time)+1,b=a%32+1,f=time%1;
 for(let i=0;i<15;i++){
 const spec=data.bones[i],q=bones[i].quaternion;
 q.fromArray(spec.turn,0);
 if(moving)q.slerp(tmp.fromArray(spec.turn,4*a).slerp(other.fromArray(spec.turn,4*b),f),moving);
 globalQ[i].copy(q);if(i)globalQ[i].premultiply(globalQ[spec.parent])
 }
 const sprint=run>.01&&!p.jump&&!p.slide&&!p.ride&&!seat?strideSample(phase):null;
 updateMotion(r,p,clock,far,seat,run);
 const blink=Math.max(0,1-Math.abs(((clock+p.id*.937)%3.93)-1.7)*11);
 r.expression.set([1.81,1.71,1.88][id],far?-1:Math.max(blink,.41*(r.startle95||0),brace*.85),.026*turn+.022*moving*Math.sin(phase-.6),breath*.35);
 const v=data.move,root=bones[0].position;
 for(let j=0;j<3;j++)root.setComponent(j,v[j]+moving*(v[3*a+j]*(1-f)+v[3*b+j]*f-v[j]));
 root.y+=.004*breath;
 if(sprint)root.y+=run*(sprint[0]-.028);
 if(!seat&&!p.ride&&!p.jump&&!r.sitting&&!brace){
 const load=Math.cos(phase)*moving;
 const shift=(id===1?.019:id===2?.029:.023)*load*(1.-.45*run);
 const tired=fatigue*moving;
 rotate(1,X,.135*tired);rotate(2,X,.064*tired+.026*breath*tired);
 root.y-=.023*tired;
 root.y+=.012*moving*Math.sin(2*phase-.6);
 rotate(0,Y,.036*load);rotate(1,Y,-.063*load);
 root.x+=shift;rotate(1,Z,-.042*load-.058*turn);
 rotate(2,Z,.021*load+.038*turn);
 rotate(2,Y,.13*turn);
 if(!far){
 // Turn the eyes and shoulders back towards a hazard while the hips keep moving.
 const glance=r.look95||0,flinch=r.startle95||0;
 rotate(2,Y,.58*glance+.065*Math.sin(clock*1.64+p.id)*(1-moving));
 rotate(1,Y,.22*glance);
 rotate(1,X,.21*flinch);rotate(2,X,-.16*flinch);
 root.y-=.073*flinch;
 if(p.bridge95&&Math.abs(p.bridge95.u-13.9)>7.27){
 const ascent=p.bridge95.u<13.9;
 rotate(1,X,ascent?.17:-.08);rotate(2,X,ascent?-.09:.17);
 root.y+=.016*Math.sin(phase*2)
 }
 }
 if(r.cold75)rotate(1,X,.13+.008*Math.sin(clock*28))
 }
 if(r.sitting)root.y-=.415;
 if(r.cycle114===1)root.y-=.18;
 const crawling=p.crawl113&&!seat&&!brace&&!p.jump&&!p.ride&&!p.slide&&!p.sitting&&!p.auto&&p.inside<0;
 const duck=p.sneak&&!seat&&!crawling?.37:0;
 root.y-=duck*.35;
 const brake113=Math.min(1,Math.max(-1,((r.lastWalk113??moving)-moving)*3));
 r.lastWalk113=moving;
 rotate(1,X,.13*run+duck+.014*breath-.112*brake113);
 rotate(2,Y,.19*turn*(1-moving*.44));rotate(1,Z,-turn*.13*moving);
 rotate(2,Y,.41*turn+.055*breath*(1-moving));rotate(2,X,.009*breath);
 if(p.slide||p.dance||seat||p.ride===3){
 rotate(1,X,r.torso.rotation.x);rotate(1,Z,r.torso.rotation.z);
 rotate(2,X,r.torso.rotation.x*.78);
 if(seat)root.y+=r.torso.position.y+Math.cos(r.torso.rotation.x)-1;
 if(p.dance)root.y+=.1*Math.abs(Math.sin(clock*7))
 }
 for(let h=0;h<2;h++){
 const arm=3+h*3,leg=9+h*3,l=r.limbs[1-h],s=l.s;
 const swing=s*Math.cos(phase);
 rotate(arm,X,(.42*swing-.16)*run+.024*breath);
 rotate(arm+1,X,(.41*swing-.89-(sprint?sprint[3+h*3]*.65:0))*run);
 rotate(arm+2,X,(.41*swing-.73)*run);
 if(sprint||r.sitting){
 // Retarget absolute segment angles, preserving each character's lengths and side swing.
 for(let j=0;j<2;j++){
 limbVector.copy(bones[leg+j+1].position).applyQuaternion(globalQ[leg+j]);
 const target=r.sitting?(j?.05:-1.53):sprint[1+h*3+j];
 rotate(leg+j,X,(target-Math.atan2(-limbVector.z,-limbVector.y))*(r.sitting?1:run))
 }
 if(sprint)rotate(leg+2,X,.38*run*Math.max(0,sprint[2+h*3]-.34))
 }
 rotate(leg,X,-duck*.99);rotate(leg+1,X,duck*.99);
 if(!crawling&&!far&&!seat&&!brace&&!p.jump&&!p.slide&&!p.ride&&!p.dance&&!r.sitting){
 const rise=h?r.rightStep:r.leftStep;
 if(rise>.002)plant(bones,leg,rise)
 }
 if(r.startle95>0&&!brace&&!r.held){
 rotate(arm,X,-.68*r.startle95);rotate(arm+1,X,-1.46*r.startle95);
 rotate(arm,Z,s*.34*r.startle95)
 }else if(r.call85&&h===0){
 rotate(arm,X,-.55);rotate(arm+1,X,-2.42);rotate(arm+1,Z,-.21);
 rotate(arm+2,X,-2.72);rotate(2,Z,-.19);rotate(2,Y,.11)
 }else if(r.camera75){
 const angle=.062*Math.sin(clock*1.9);
 rotate(arm,X,-1.13+angle);rotate(arm+1,X,-1.74);rotate(arm+2,X,-1.49);
 rotate(arm,Y,-s*.22);rotate(2,Y,angle)
 }else if(r.cold75&&!r.held&&!r.chat&&!r.phone){
 rotate(arm,X,-.58);rotate(arm+1,X,-1.72);rotate(arm+1,Y,-s*1.31);
 rotate(arm+2,Y,-s*.8)
 }else if(r.held&&h===0){
 const up=r.held==='umbrella';
 const bend=r.held==='bag'?-.12:up?-1.79:-1.33;
 rotate(arm,X,up?-.54:-.13);rotate(arm+1,X,bend);rotate(arm+2,X,bend)
 }else if(r.phone&&h===0){
 rotate(arm,X,-.41);rotate(arm+1,X,-1.72);rotate(arm+2,X,-1.42);
 rotate(2,X,.34);rotate(2,Y,.17)
 }else if(r.chat&&h===1){
 const wave=.13*Math.sin(clock*4+p.id);
 rotate(arm,X,-.23+wave);rotate(arm+1,X,-1.14+wave);rotate(arm+2,X,-1.05+wave);
 rotate(2,X,.08*Math.sin(clock*3))
 }else if(r.sitting){
 rotate(arm,X,-.25);rotate(arm+1,X,-.89);rotate(arm+2,X,-.95)
 }
 if(r.cycle114){
 const bike=r.cycle114===1,pedal=Math.sin(r.phase)*s;
 rotate(1,X,bike?.32:.1);rotate(2,X,-.09);
 rotate(arm,X,bike?-.96:-.71);rotate(arm+1,X,-1.22);rotate(arm+2,X,-1.21);
 if(bike){
 rotate(leg,X,-.87+.34*pedal);rotate(leg+1,X,.59-.33*pedal);
 rotate(leg+2,X,.21*pedal)
 }else rotate(leg,X,s*.22)
 }
 if(r.guitar104){
 const strum=Math.sin(clock*15)*.17;
 rotate(arm,X,s>0?-.55:-.26);rotate(arm+1,X,s>0?-1.62:-1.19+strum);
 rotate(arm+1,Z,-s*(s>0?.18:.72));rotate(2,X,.071*Math.sin(clock*3))
 }
 if(r.greet101&&(r.hug101||s<0)){
 const t=r.greet101;
 rotate(arm,X,-t*(r.hug101?1.46:.8));rotate(arm+1,X,-t*(r.hug101?1.65:1.35+.14*Math.sin(clock*12)));
 rotate(arm,Z,s*t*(r.hug101?.36:-.32));rotate(arm+1,Y,s*t*(r.hug101?.87:.16));
 rotate(2,Z,t*(r.hug101?.12:.04))
 }else if(!r.greet101&&p.emote>1.65&&p.emotion==='Привет!'&&s<0&&!seat&&!p.jump){
 const t=Math.min(1,(3.5-p.emote)*4,(p.emote-1.65)*4);
 rotate(arm,X,-.91*t);rotate(arm+1,X,-2.56*t);rotate(arm+1,Z,.38*t*Math.sin(clock*13))
 }
 if(p.land103&&!seat&&!p.jump){
 const weight=p.land103;
 root.y-=.074*weight;rotate(leg,X,-.53*weight);rotate(leg+1,X,.53*weight);
 rotate(arm,X,-.38*weight);rotate(1,X,.14*weight)
 }
 if(seat||p.ride||p.jump||p.slide){
 const tuck=p.jump&&p.vault?Math.sin(Math.PI*Math.min(1,p.jump/.39)):0;
 if(tuck){rotate(1,X,.18*tuck);rotate(leg,Z,s*.29*tuck)}
 const raised=p.slide?-.99:p.jump?-.6+s*.4-.73*tuck:p.ride===1||p.ride===4?l.leg.rotation.x:seat?l.leg.rotation.x:0;
 rotate(leg,X,raised);rotate(leg+1,X,seat?raised+l.boot.rotation.x:p.jump?.49+.52*tuck:p.ride===4?.64:p.ride===1?.36:0);
 if(p.ride||seat)rotate(leg+2,X,.07)
 }
 if(p.dance||p.jump||seat||p.ride){
 const reach=p.dance?l.arm.rotation.x:seat?l.arm.rotation.x-.18:p.ride?-.78:-.46;
 for(let j=0;j<3;j++){
 rotate(arm+j,X,reach+(p.ride&&j?-.44:0)+(j&&seat?l.hand.rotation.x+.22:0));
 if(p.jump||p.dance)rotate(arm+j,Z,p.jump?.51*s:l.arm.rotation.z*.48);
 if(p.vault&&p.jump){
 const contact=Math.sin(Math.PI*p.jump/.39)*(p.hood103?1.23:.91);
 rotate(arm+j,X,-contact*(j===0?.92:j===1?.67:.41));
 rotate(arm+j,Z,-.32*s*contact)
 }
 }
 }
 }
 if(p.swim70&&!seat&&!p.auto&&p.inside<0&&!p.deck){
 root.y-=.33;rotate(1,X,.92);rotate(2,X,-.41);
 for(let i=0;i<2;i++){
 const phase=clock*4.6+i*Math.PI;
 rotate(3+i*3,X,-1.31+Math.sin(phase)*1.16);
 rotate(3+i*3,Z,(i?1:-1)*(.56+.42*Math.cos(phase)));
 rotate(9+i*3,X,.56+.38*Math.sin(phase))
 }
 }
 if(r.peek113&&!seat){
 rotate(1,Z,-.32*r.peek113);rotate(2,Z,-.19*r.peek113);
 root.x+=.09*r.peek113
 }
 if(crawling){
 root.y=.275+.022*Math.sin(phase*2)*moving;
 rotate(0,X,1.38);rotate(1,X,1.29);rotate(2,X,.27);
 bones[0].quaternion.copy(globalQ[0]);
 for(let i=0;i<2;i++){
 const s=i?1:-1,stroke=s*Math.sin(phase)*moving,l=9+3*i,a=3+3*i;
 rotate(l,X,1.26+.25*stroke);rotate(l,Z,s*.34);
 rotate(l+1,X,1.79-.16*stroke);rotate(l+2,X,1.33);
 rotate(a,X,-.79-.42*stroke);rotate(a,Z,-s*.46);
 rotate(a+1,X,-1.46-.16*stroke);rotate(a+2,X,-1.45)
 }
 }
 if(r.throw70>0)rotate(3,X,-2.17*Math.sin(r.throw70*6.54));
 if(p.climbing){
 const u=r.climbPhase||0,pull=Math.sin(Math.PI*Math.max(0,(u-.68)/.32));
 const wave=Math.cos(u*18.85)*(1-pull);
 rotate(1,X,.61*pull);rotate(9,X,-1.1*pull);rotate(10,X,.82*pull);
 for(const j of [3,4,6,7])rotate(j,X,1.32*pull);
 for(let i=0;i<2;i++){
 const phase=i?wave:-wave;
 rotate(3+i*3,X,-2.42+phase*.49);rotate(4+i*3,X,-2.77+phase*.3);
 rotate(9+i*3,X,-.68-phase*.52);rotate(10+i*3,X,.44+phase*.24)
 }
 }
 if(r.rollPhase){
 const bend=Math.sin(r.rollPhase*Math.PI);
 root.y-=.49*bend;
 for(let i=0;i<2;i++){
 rotate(9+i*3,X,-bend*1.65);rotate(10+i*3,X,1.23*bend);
 rotate(3+i*3,X,-1.58*bend);rotate(4+i*3,X,-2.31*bend)
 }
 rotate(1,X,.81*bend);rotate(2,X,1.37*bend);
 for(let i=0;i<15;i++)rotate(i,X,r.rollPhase*6.283185);
 bones[0].quaternion.copy(globalQ[0])
 }
 // Brace on one knee, bring both hands out and rise through the hips.
 if(brace>0){
 const impact=p.fallYaw??r.impact95;
 const dir=Number.isFinite(impact)?impact-r.root.rotation.y:Math.PI*.5*(p.id%2?1:-1);
 const side=Math.sign(Math.sin(dir))||1;
 const impulse=Math.min(1,p.fallForce?p.fallForce/6:r.strength95??.5);
 // Blend the baked joint simulation with the direction of this collision.
 const rock=brace*impulse;
 // Outside hand reaches down first, then pushes back as balance returns.
 const catchArm=side>0?3:6,reach=brace*Math.min(1,remaining*4)*impulse;
 rotate(catchArm,Z,-side*.84*reach);rotate(catchArm+1,X,.83*reach);
 rotate(2,Y,side*.37*reach);
 rotate(0,Z,-.54*rock*Math.sin(dir));rotate(0,X,.43*rock*Math.cos(dir));
 rotate(1,Y,.31*side*rock);rotate(2,X,-.28*rock*Math.cos(dir));
 root.x+=.135*rock*Math.sin(dir);root.z+=.16*rock*Math.cos(dir);
 // Damped response of the torso and limbs to the shared impact impulse.
 const age=Math.max(0,.78-remaining),spring=(rate,lag)=>Math.sin(rate*Math.max(0,age-lag))*Math.exp(-5*age)*impulse;
 root.y-=brace*(.456+.08*impulse);
 const joints=window.fall75?.[Math.min(36,Math.floor(age*45))];
 if(joints){
 const weight=brace*impulse;
 rotate(2,X,joints[9]*.36*weight);
 rotate(1,Z,side*joints[0]*.44*weight);
 for(let j=0;j<2;j++){
 const k=1+4*j;
 rotate(3+3*j,X,joints[k]*weight*.76);
 rotate(4+3*j,X,(joints[k+1]-joints[k])*weight*.55);
 rotate(9+3*j,X,joints[k+2]*weight*.63);
 rotate(10+3*j,X,(joints[k+3]-joints[k+2])*weight*.48)
 }
 }
 rotate(1,Z,side*spring(17,0)*.51);rotate(2,Z,side*spring(19,.043)*.69);
 for(let i=0;i<2;i++){
 rotate(3+i*3,Z,(i?1:-1)*spring(16,.032)*.93);
 rotate(4+i*3,X,spring(18,.064)*.93);rotate(10+i*3,X,spring(13,.077)*.6)
 }
 rotate(1,X,brace*.88);rotate(1,Z,side*brace*.21);
 rotate(2,X,.44*brace);
 for(let h=0;h<2;h++){
 const leg=9+3*h,arm=3+3*h,sign=h?1:-1;
 rotate(leg,X,brace*(sign===side?-1.42:-.2));
 rotate(leg+1,X,brace*(sign===side?.27:1.54));
 rotate(leg+2,X,brace*(sign===side?0:1.05));
 rotate(arm,X,-.73*brace);rotate(arm+1,X,-1.02*brace);
 rotate(arm,Z,-sign*brace*.42)
 }
 }
 if(r.greet101&&!seat&&!brace){
 const yaw=r.root.rotation.y,sn=Math.sin(yaw),cs=Math.cos(yaw);
 for(const side of [-1,1]){
 if(!r.hug101&&side===-1)continue;
 const across=r.hug101?side*.236:0,along=r.hug101?.31:-.057;
 reachDoor(r,bones,{side,grip:r.greet101/.93,handleX:r.meetX101+cs*across+sn*along,
 handleZ:r.meetZ101-sn*across+cs*along,handleY:r.meetY101+(r.hug101?.24-side*.093:0)});
 if(!r.hug101){
 // Straight wrist at contact, independently of elbow angle.
 tmp.copy(globalQ[7]).multiply(other.fromArray(data.bones[8].turn,0));
 tmp.premultiply(other.setFromAxisAngle(X,-.79));
 globalQ[8].slerp(tmp,r.greet101)
 }
 }
 }
 if(!seat&&!brace&&!crawling&&r.support80)reachDoor(r,bones,r.support80);
 if(seat&&r.transfer?.grip>0)reachDoor(r,bones,r.transfer);
 // Convert world-axis adjustments back to parent space, preserving bind lengths.
 for(let i=1;i<15;i++)bones[i].quaternion.copy(globalQ[data.bones[i].parent]).invert().multiply(globalQ[i]);
}
