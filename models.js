import {air,breeze} from './atmosphere.js';
import {articulate} from './motion.js';
import * as T from 'three';
import original from './meshes.js';
import surfaces from './surfaces.js';
const models={...original,...surfaces};

// Bundled models work offline too. Decode each shared mesh only once.
const maps=new Map(),geometries=new Map();
export function texture(id){
 if(!maps.has(id)){
 const t=new T.TextureLoader().load((id==='leaves'||id==='shrub'?'data:image/webp;base64,':'data:image/jpeg;base64,')+(models[id].tex||models[id]),map=>{
 const {width,height}=map.image,scale=limit/Math.max(width,height);
 if(scale>=1)return;
 const canvas=document.createElement('canvas');
 canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
 const ctx=canvas.getContext('2d');ctx.imageSmoothingQuality='high';
 ctx.drawImage(map.image,0,0,canvas.width,canvas.height);
 map.image=canvas;map.needsUpdate=true
 });
 t.flipY=false;t.wrapS=t.wrapT=T.RepeatWrapping;const preset=window.visuals?.quality;
 const limit=preset==='eco'?512:preset==='ultra'?2048:1024;
 t.anisotropy=preset==='eco'?2:preset==='ultra'?8:4;
 t.addEventListener('dispose',()=>maps.delete(id));
 if(models[id].tex||id==='env')t.colorSpace=T.SRGBColorSpace;
 maps.set(id,t)
 }
 return maps.get(id)
}
function bytes(str,type=Uint8Array){
 return new type(Uint8Array.from(atob(str),c=>c.charCodeAt(0)).buffer)
}
function geometry(id){
 if(geometries.has(id))return geometries.get(id);
 const a=models[id],g=new T.BufferGeometry();
 const put=(name,data,n,normalized=false)=>g.setAttribute(name,new T.BufferAttribute(data,n,normalized));
 put('position',Float32Array.from(bytes(a.pos,Int16Array),x=>x/4000),3);
 put('normal',bytes(a.norm,Int8Array),3,true);
 g.setIndex(new T.BufferAttribute(bytes(a.idx,Uint16Array),1));
 if(a.uv)put('uv',Float32Array.from(bytes(a.uv,Int16Array),x=>x/4096),2);
 if(a.kind){
 put('surface',bytes(a.kind),1);
 put('color',Float32Array.from(bytes(a.color),x=>(x/255)**2),3)
 }
 if(a.bones){
 put('skinIndex',bytes(a.bones),4);
 put('skinWeight',Float32Array.from(bytes(a.weights),x=>x/255),4)
 }
 geometries.set(id,g);
 return g
}

const branches=new Map();
export function sycamore(variant){
 const tree=new T.Group();
 for(const id of ['bark','leaves']){
 const leaf=id==='leaves';
 const m=new T.MeshLambertMaterial({map:texture(id),side:T.DoubleSide,
 alphaTest:leaf?.45:0,color:leaf?[0xffffff,0xffc981,0xc3edab][variant]:0xffffff});
 if(leaf)m.onBeforeCompile=s=>breeze(s);
 else if(variant===1)m.onBeforeCompile=s=>{
 s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
 #include <map_fragment>
 float lenticel98=smoothstep(.18,.41,diffuseColor.r*3.1);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.77,.735,.67),lenticel98*.83);
 `)
 };
 const key=id+variant;
 if(!branches.has(key)){
 const geo=geometry(id).clone();
 geo.rotateY(variant*2.17);geo.scale([1.01,.76,1.09][variant],[1.04,1.22,.82][variant],[1,.75,1.08][variant]);geo.translate(0,-.02,0);
 // The same continuous deformation is applied to branches and leaf cards.
 const p=geo.attributes.position;
 for(let i=0;i<p.count;i++){
 const y=p.getY(i),crown=T.MathUtils.smoothstep(y,1.75,5.85);
 const radius=variant===1?1-.32*crown:variant===0?1+.17*crown:1-.13*crown;
 p.setXYZ(i,p.getX(i)*radius+(variant-1)*.17*crown,y*(1+(variant===0?-.08:.04)*crown),p.getZ(i)*radius)
 }
 geo.computeBoundingSphere();
 branches.set(key,geo)
 }
 tree.add(new T.Mesh(branches.get(key),m))
 }
 return tree
}

export function building(id){
 const m=new T.MeshStandardMaterial({map:texture(id),normalMap:texture(id+"Normal"),roughness:.71,side:T.DoubleSide});
 const geo=geometry(id);
 // The baked vertex ranges correspond to the lit primitives in each GLB.
 if(!geo.attributes.windowLight){
 const a=new Uint8Array(geo.attributes.position.count);
 if(id==='flat')a.fill(1,8762);else a.fill(1,0,108);
 geo.setAttribute('windowLight',new T.BufferAttribute(a,1))
 }
 m.userData.power={value:0};
 m.onBeforeCompile=s=>{
 s.uniforms.power=m.userData.power;
 s.vertexShader='attribute float windowLight;varying float glow;\n'+s.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 glow=windowLight;
 #ifdef USE_INSTANCING
 glow*=.43+.57*fract(sin(dot(instanceMatrix[3].xz,vec2(.18,.46)))*416.);
 #endif
 `);
 s.fragmentShader='uniform float power;varying float glow;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`
 #include <emissivemap_fragment>
 vec3 look=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
 vec3 coord=cameraPosition-look*length(vViewPosition);
 vec2 windowUV=vec2(coord.x+coord.z,coord.y)/vec2(2.36,3.2);
 float room=fract(sin(dot(floor(windowUV),vec2(15.13,37.72)))*7281.);
 vec2 pane=fract(windowUV+.15*look.xy);
 float curtain=.47+.53*smoothstep(.03,.14,min(pane.x,1.-pane.x));
 float bulb=1.-smoothstep(.01,.29,length(pane-vec2(.45,.72)));
 totalEmissiveRadiance+=glow*power*step(.28,room)*curtain*(diffuseColor.rgb*vec3(3.1,2.29,1.54)+bulb*vec3(.72,.44,.22));
 `)
 };
 return new T.Mesh(geo,m)
}

export function walker(root,crowd=false){
 const id=crowd?'crowd':'hero';
 const cloth=new T.MeshStandardMaterial({map:texture(id),normalMap:crowd?null:texture("heroNormal"),roughness:.78});
 const shoe={value:new T.Color(0xffffff)},dye={value:new T.Color(0x145adc)};
 cloth.onBeforeCompile=s=>{
 s.uniforms.shoe=shoe;s.uniforms.dye=dye;s.uniforms.weave={value:texture('denim_fabric')};
 s.vertexShader='varying vec3 rest;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrest=position;');
 s.fragmentShader='varying vec3 rest;uniform vec3 dye,shoe;uniform sampler2D weave;\n'+s.fragmentShader.replace('#include <map_fragment>',`
 #include <map_fragment>
 vec3 c=diffuseColor.rgb*mix(shoe,vec3(1.),smoothstep(.11,.16,rest.y));
 float clothMask=1.-smoothstep(.026,.085,max(abs(c.r-c.g),abs(c.b-c.g)));
 clothMask*=(1.-smoothstep(.34,.57,c.r))*smoothstep(.77,.89,rest.y)*(1.-smoothstep(1.67,1.74,rest.y));
 clothMask*=1.-smoothstep(.531,.572,abs(rest.x));
 vec3 fabric=texture2D(weave,vMapUv*9.).rgb;
 diffuseColor.rgb=mix(c,c*(.13+3.45*dye),clothMask)*(.83+.37*fabric.g);
 `)
 };
 const bone=(parent,x,y,z)=>{
 const o=new T.Bone();parent.add(o);o.position.set(x,y,z);return o
 };
 const torso=bone(root,0,0,0),bones=[torso],limbs=[];
 for(const s of [-1,1]){
 const leg=bone(root,s*.098,1,-.008),boot=bone(leg,s*.005,-.436,.016);
 const arm=bone(torso,s*.204,1.608,-.012),hand=bone(arm,s*.241,-.241,.021);
 arm.rotation.order='XZY';
 limbs.push({s,leg,boot,arm,hand});bones.push(leg,boot,arm,hand)
 }
 for(const l of limbs){l.foot=bone(l.boot,0,-.44,-.026);bones.push(l.foot)}
 const head=bone(torso,0,1.72,0);bones.push(head);
 articulate(geometry(id));
 const mesh=new T.SkinnedMesh(geometry(id),cloth);
 mesh.normalizeSkinWeights();root.add(mesh);root.updateMatrixWorld(true);
 mesh.bind(new T.Skeleton(bones));mesh.frustumCulled=false;
 mesh.castShadow=mesh.receiveShadow=true;
 return {root,torso,head,cloth,limbs,shoe:shoe.value,dye:dye.value}
}

import {unpack} from './fronts.js';
export function vehicleShape(model,paint){
 if(model>=0&&model<=6){
 const g=unpack('motor70'+model).clone(),{panel,color}=g.attributes;
 const body=new T.Color(paint),surface=new Uint8Array(panel.count);
 for(let j=0;j<panel.count;j++){
 const kind=surface[j]=Math.max(0,panel.getX(j)-42);
 if(kind===1)color.setXYZ(j,body.r,body.g,body.b)
 }
 g.deleteAttribute('panel');g.setAttribute('surface',new T.BufferAttribute(surface,1));
 return g
 }
 const id=['sedan','taxi','wagon','sedan','wagon','sedan','van'][model];
 const g=geometry(id).clone(),body=new T.Color(paint);
 const {surface,color}=g.attributes;
 for(let i=0;i<surface.count;i++)if(surface.getX(i)===1)color.setXYZ(i,body.r,body.g,body.b);
 return g
}
export function enamel(mirror){
 const m=new T.MeshStandardMaterial({vertexColors:true,metalness:.21,roughness:.265,side:T.DoubleSide});
 m.userData.dark={value:0};m.userData.wet={value:0};
 m.onBeforeCompile=s=>{
 s.uniforms.coach110=mirror?.uniforms.coach110??{value:null};
 s.uniforms.mirrorVP110=mirror?.uniforms.reflectedVP??{value:new T.Matrix4()};
 s.uniforms.live110=mirror?.uniforms.hasMirror??{value:0};
 s.uniforms.snow85=air.snowPack;s.uniforms.dark=m.userData.dark;s.uniforms.wet=m.userData.wet;s.uniforms.rubber={value:texture('asphalt_02')};s.uniforms.streetView={value:texture('env')};
 s.vertexShader='attribute float surface; varying float finish; varying vec3 local;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfinish=surface;local=position;');
 s.fragmentShader='uniform sampler2D coach110;uniform mat4 mirrorVP110;uniform float live110,dark,wet,snow85;uniform sampler2D streetView,rubber;varying float finish;varying vec3 local;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
 if(finish>.5&&finish<2.5){
 vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
 vec2 st=equirectUv(ray);st.y=1.-st.y;
 vec3 env=texture2D(streetView,st).rgb;
 float skyline=floor(st.x*94.);
 float roofline=.051+.27*fract(sin(skyline*93.42)*872.8);
 float block=(1.-smoothstep(roofline-.018,roofline+.018,ray.y))*smoothstep(-.12,-.03,ray.y);
 // Reflect a staggered strip of lit windows, filtering the pattern at a distance.
 vec2 panes=vec2(st.x*311.,ray.y*29.);
 float coverage=1.-smoothstep(.25,.78,max(fwidth(panes.x),fwidth(panes.y)));
 float room=fract(sin(dot(floor(panes),vec2(17.1,81.3)))*1142.);
 vec2 trim=smoothstep(vec2(.18),vec2(.28),fract(panes))*(1.-smoothstep(vec2(.79),vec2(.92),fract(panes)));
 env*=1.-.37*block;
 env+=dark*block*vec3(.72,.52,.24)*step(.62,fract(st.x*340.))*step(.65,fract(ray.y*21.));
 env=mix(env,env*vec3(.041,.071,.12)+vec3(.006,.013,.029)*max(ray.y,0.),dark);
 env+=block*coverage*trim.x*trim.y*step(.63,room)*mix(vec3(.065,.082,.1),vec3(.41,.25,.124),dark);
 float fres=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
 if(live110>.5&&length(vViewPosition)<22.&&ray.y>-.21){
 vec3 P110=cameraPosition-inverseTransformDirection(normalize(vViewPosition),viewMatrix)*length(vViewPosition);
 vec4 clip110=mirrorVP110*vec4(P110+ray*8.,1.);
 vec2 uv110=clip110.xy/max(.001,clip110.w)*.5+.5;
 vec2 edge110=min(uv110,1.-uv110);
 float blend110=smoothstep(0.,.14,min(edge110.x,edge110.y))*(1.-smoothstep(13.,22.,length(vViewPosition)));
 if(blend110>.0)env=mix(env,texture2D(coach110,uv110).rgb,blend110*(.28+.46*fres));
 }
 if(finish<1.5&&local.y<.69){
 float dirt=smoothstep(.18,.66,texture2D(rubber,local.xz*1.1+local.y).r);
 outgoingLight=mix(outgoingLight,vec3(.109,.078,.049)*(1.-.83*dark),.38*dirt*(1.-smoothstep(.19,.69,local.y)));
 }
 if(finish>1.5)outgoingLight=reflectedLight.directSpecular+vec3(.008,.016,.025)*(1.-.66*dark)+env*(.31+.47*fres)+smoothstep(.35,.37,vColor.g)*vec3(.17,.29,.31);
 else outgoingLight+=env*(.082+.32*fres);
 if(wet>.01){
 // A thin reflective film and beads fixed in vehicle space.
 vec2 uv=(local.xy+local.z*vec2(.69,-.83))*2.3;
 float beads=smoothstep(.45,.69,texture2D(rubber,uv).r);
 if(length(vViewPosition)<12.){
 vec2 st=uv*18.;
 vec2 cell=floor(st);
 vec2 offset=fract(cell*mat2(.47,.61,.31,.79));
 vec2 bead=fract(st)-.25-.5*offset;
 bead.y*=.69;
 float radius=.035+.123*offset.x;
 float coverage=1.-smoothstep(radius-.052,radius+.05,length(bead));
 beads+=coverage*(.19+smoothstep(-.06,.076,bead.y-bead.x)*1.28);
 }
 outgoingLight+=wet*(env*(.052+.11*fres+beads*.23)+reflectedLight.directSpecular*(.32+beads)+vec3(.053)*beads);
 }
 if(snow85>.01){
 float up=inverseTransformDirection(normal,viewMatrix).y;
 float cover=snow85*smoothstep(.47,1.,up)*smoothstep(.52,.91,local.y);
 float grit=texture2D(rubber,local.xz*.77).r;
 outgoingLight=mix(outgoingLight,vec3(.65,.75,.89)*(.77+.35*grit)*(1.-dark*.81),smoothstep(.08,.81,cover+.14*(grit-.5)));
 }
 float peak=max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b);
 outgoingLight/=1.+.94*max(peak-.54,0.);
 }else if(finish>2.5&&finish<3.5)outgoingLight=vec3(1.,.91,.69);
 else if(finish>3.5&&finish<4.5)outgoingLight=vec3(.94,.017,.009);
 else if(finish>4.5)outgoingLight+=.019*texture2D(rubber,local.zy*4.).rgb;
 #include <opaque_fragment>`)
 };
 return m
}

// Identify each glass triangle before deforming the panel. A hard impact
// removes that pane, keeping the cockpit, other windows and mirrors intact.
export function breakWindows(g,panels){
 const indices=g.index.array,{position:p,surface,color}=g.attributes,keep=[];
 for(let j=0;j<indices.length;j+=3){
 const a=indices[j],b=indices[j+1],c=indices[j+2];
 if(surface.getX(a)===2){
 const x=(p.getX(a)+p.getX(b)+p.getX(c))/3,z=(p.getZ(a)+p.getZ(b)+p.getZ(c))/3;
 const across=Math.abs(p.getX(a)-p.getX(b))+Math.abs(p.getX(a)-p.getX(c));
 const along=Math.abs(p.getZ(a)-p.getZ(b))+Math.abs(p.getZ(a)-p.getZ(c));
 const side=Math.abs(x)>.63&&across<along*.7;
 const hit=panels[side?(x>0?3:2):(z>0?0:1)];
 if(hit?.broken!=null&&(!side||Math.sign(hit.pos+.26)===Math.sign(z+.26)))continue;
 if(hit?.depth>7&&j%11===0)for(const i of [a,b,c]){
 color.setXYZ(i,.38,.64,.73)
 }
 }
 keep.push(a,b,c)
 }
 g.setIndex(keep)
}

// Local offsets are copied into instance matrices by each district.
export function prop(id,x=0,y=0,z=0,w=1,h=w,d=w,yaw=0){
 const mat=new T.MeshStandardMaterial({map:texture(id),side:T.DoubleSide,roughness:.65,alphaTest:id==='shrub'?.42:0});
 if(id==='shrub')mat.onBeforeCompile=s=>breeze(s);
 const m=new T.Mesh(geometry(id),mat);
 m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.y=yaw;m.updateMatrix();
 return m
}
