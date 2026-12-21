import {stream75} from './materials75.js';
import {frontage} from './fronts.js';
import {seasonal} from './seasonal.js';
import {climate,air,weatherRig,snowTrail} from './atmosphere.js';
import {cabin} from './cabin.js';
import {kit} from './interior.js';
import {vehicleShape,enamel,sycamore,prop} from './models.js';
import {travel,transfer} from './motion.js';
import {roadMirror} from './night.js';
import {citizen,animateCitizen} from './cast.js';
import {streets} from './streets.js';
import {interiors112} from './rooms112.js';
import {makePlace} from './places.js';
import * as T from 'three';
import {horizon,finishFrame} from './lighting.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

let engine;
window.makeWorld=function(canvas,terrain,layout,W,H,settings){
 const width=W*3,depth=H*3,cx=width/2,cz=depth/2;
 const renderer=engine??=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
 // Do not walk the bones of invisible pooled actors or dormant neighbourhoods.
 const visibleMatrices=function(force){
 if(!this.visible)return;
 if(this.matrixAutoUpdate)this.updateMatrix();
 if(this.matrixWorldNeedsUpdate||force){
 if(this.matrixWorldAutoUpdate){
 if(!this.parent)this.matrixWorld.copy(this.matrix);
 else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)
 }
 this.matrixWorldNeedsUpdate=false;force=true
 }
 for(const child of this.children){
 if(!child.visible)continue;
 if(child.updateMatrixWorld===T.Object3D.prototype.updateMatrixWorld)visibleMatrices.call(child,force);
 else child.updateMatrixWorld(force)
 }
 };
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(53,1,.12,170);
 const vec=(x,y,z)=>new T.Vector3(x,y,z);
 scene.fog=new T.FogExp2(0xfaa389,.022);
 const touch=matchMedia("(pointer:coarse)").matches;
 scene.updateMatrixWorld=visibleMatrices;
 const useShadows=!(touch&&['auto','balanced'].includes(window.visuals?.quality))&&renderer.capabilities.maxTextureSize>=2048&&window.visuals?.quality!=='eco';
 renderer.shadowMap.enabled=useShadows;
 renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.shadowMap.autoUpdate=false;
 renderer.shadowMap.needsUpdate=true;
 scene.add(new T.HemisphereLight(0xd5dbff,0xd59acc,1.36));
 const sun=new T.DirectionalLight(0xffcd8e,2.58);
 sun.position.set(cx-45,50,cz-40);sun.target.position.set(cx,0,cz);scene.add(sun,sun.target);
 sun.castShadow=useShadows;sun.shadow.mapSize.setScalar(touch?1024:2048);
 const span=Math.hypot(width,depth)*.515;
 Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:.5,far:145});sun.shadow.camera.updateProjectionMatrix();
 sun.shadow.bias=-.00023;sun.shadow.normalBias=.036;
 const rim=new T.DirectionalLight(0xc8dcff,1.05);rim.position.set(5,4,4);scene.add(rim);
 const sky=horizon(),finish=finishFrame(renderer);
 scene.add(sky,cam);
 const outdoor=seasonal(scene,cam);
 const updateSky=weatherRig(scene,sky),tracks=snowTrail(scene),dashboard=cabin(cam,scene,renderer);
 let seed=347;function R(){return (seed=seed*16807%2147483647)/2147483647}
 const pick=a=>a[Math.floor(R()*a.length)];
 const sphere=new T.SphereGeometry(1,14,10),softBox=new RoundedBoxGeometry(1,1,1,3,.295),crown=new T.IcosahedronGeometry(1,1);
 const cube=new T.BoxGeometry(),orb=new T.DodecahedronGeometry(1,0),round=new RoundedBoxGeometry(1,1,1,2,.16),cone=new T.ConeGeometry(1,1,9),cylinder=new T.CylinderGeometry(1,1,1,10);
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.84,metalness:.035}),lit=new T.MeshBasicMaterial({vertexColors:true});
 let batch=[[],[]],obstacles=[];
 function shape(geo,x,y,z,w,h,d,color,rx=0,ry=0,rz=0,glow=false){
 let a=geo.index?geo.toNonIndexed():geo.clone();a.deleteAttribute('uv');a.clearGroups();
 a.scale(w,h,d);a.rotateZ(rz);a.rotateX(rx);a.rotateY(ry);a.translate(x,y,z);
 let co=new T.Color(color),data=new Float32Array(a.attributes.position.count*3);
 for(let i=0;i<data.length;i+=3)co.toArray(data,i);
 a.setAttribute('color',new T.BufferAttribute(data,3));batch[+glow].push(a);
 }
 const box=(...args)=>shape(cube,...args),ball=(...args)=>shape(orb,...args);
 function flush(parent=scene){
 let group=new T.Group();
 batch.forEach((list,i)=>{if(!list.length)return;const mesh=new T.Mesh(mergeGeometries(list),i?lit:material);mesh.castShadow=!i&&parent===scene;mesh.receiveShadow=!i&&parent===scene;group.add(mesh);list.length=0});
 parent.add(group);return group
 }
 function obstacle(x,z,w,d,h){
 const group=flush();obstacles.push({group,bounds:new T.Box3(vec(x-w,0,z-d),vec(x+w,h,z+d))})
 }
 const glowTex=document.createElement('canvas');glowTex.width=glowTex.height=64;
 let ctx=glowTex.getContext('2d'),grad=ctx.createRadialGradient(32,32,0,32,32,32);
 grad.addColorStop(0,'#fff');grad.addColorStop(.22,'#ffffff88');grad.addColorStop(1,'#ffffff00');ctx.fillStyle=grad;ctx.fillRect(0,0,64,64);
 const glowMap=new T.CanvasTexture(glowTex);
 function glow(x,y,z,size,color,opacity,parent=scene){
 const p=new T.Sprite(new T.SpriteMaterial({map:glowMap,color,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 p.scale.set(size,size,1);p.position.set(x,y,z);parent.add(p);return p
 }
 const grass=['#80ad56','#79a950','#648e4b','#74a259'],pine=['#26745b','#195c54','#3c8860'],leaf=['#447f50','#669844','#91ac43','#488f5e'];
 const themed=settings.kind!=='hub'&&(W>=27||settings.place!==0);let insideVenue=themed&&[4,6,7,9].includes(settings.place);
 const wood='#673e39',dark='#373049',gold='#ffbe46';
 // Дальний план и границы двора
 box(cx,-.5,cz,width+145,.85,depth+145,'#548558');
 if(!settings.atlas)for(let i=0;i<52;i++){
 const a=i*2.4,x=cx+Math.cos(a)*(cx+17+R()*16),z=cz+Math.sin(a)*(cz+22+R()*17),h=(5+R()*16)*(settings.place===3?2:1);
 ball(x,-4,z,12,h,12,'#635a79');
 if(i%2)continue;
 let color=pick(['#95718a','#cc8b73','#797599','#aa7266']);
 box(x,h*.38,z,7,h*.76,6,color);
 box(x,h*.76,z,7.4,.4,6.4,dark);
 for(let m=1;m<h*.76-1;m+=2)for(let j=-2;j<=2;j+=2)for(const side of [-1,1])
 box(x+j,m,z+3.03*side,1,.9,.06,R()<.6?'#ffc574':'#4e4d71',0,0,0,true)
 }
 const perimeter=flush();
 const borders=[],nursery=Array.from({length:3},(_,i)=>sycamore(i));
 const grove=[];
 function plantTree(x,z,h,i){
 const tree=nursery[i%3].clone();tree.position.set(x,0,z);tree.scale.setScalar(h/6.4);tree.rotation.y=x*2+z;
 scene.add(tree);grove.push(tree)
 }
 if(!insideVenue&&!settings.atlas)for(const side of [0,1]){
 for(let i=0;i<2;i++){
 let len=i?depth:width,pos=side?(i?width:depth):0;
 for(let u=0;u<len;u+=W>=80?12:3){
 const x=i?pos:u+1.5,z=i?u+1.5:pos;
 box(x,.5,z,i?.2:W>=80?12:3,1,i?W>=80?12:3:.2,'#a57156');box(x,1,z,i?.34:3,.14,i?3:.34,'#75413c');
 box(i?x:x-1.45,.63,i?z-1.45:z,.33,1.26,.33,wood);
 borders.push({mesh:flush(),side,i});for(let k=0;k<2;k++){
 let xx=x+(i?(side?1:-1)*(3+R()*5):R()*3-1.5),zz=z+(i?R()*3-1.5:(side?1:-1)*(3+R()*5)),h=2+R()*4;
 if(k===0&&u%2===0)plantTree(xx,zz,h*1.48,Math.floor(u/3))
 }
 }
 }}
 flush();
 const groundTex=new T.CanvasTexture(terrain);groundTex.colorSpace=T.SRGBColorSpace;groundTex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const ground=new T.Mesh(new T.PlaneGeometry(width,depth),new T.MeshLambertMaterial({map:groundTex,color:0xe1e1e1}));
 ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;ground.position.set(cx,0,cz);scene.add(ground);
 const split=layout.length===W*H*2;
 function level(p){
 if(p.bridge95)return p.bridge95.h;
 if(p.floor70===1&&p.inside>=0)return 3.26;
 if(!split||settings.atlas&&p.deck&&p.y<528)return 0;
 if(!p.lift)return 6.6*(p.deck||0);
 // Leave half a tile at each end for the flat landings.
 const progress=Math.max(0,Math.min(1,(p.lift.t*4-.5)/3));
 return 6.6*(p.deck?1-progress:progress)
 }
  const large=W>=80;
 const atlas=settings.atlas,cache=new Map();
 if(atlas)stream75(renderer);
 const mirror=atlas&&roadMirror(renderer,ground);
 const doors=new Map();
 // Cull instances before submitting the batches. Leave a margin for nearby shadows.
 const bounds=new T.Frustum(),projector=new T.Matrix4(),sphereTest=new T.Sphere();
 const onScreen=(x,y,z,r)=>{
 if(!cam.userData.light)return true;
 sphereTest.center.set(x,y,z);sphereTest.radius=r;
 return bounds.intersectsSphere(sphereTest)
 };
 // Coarse occlusion for small street actors. Only reject a sphere if an
 // entire projected section fits behind a solid exterior wall.
 const facades=[];
 if(atlas)for(const s of atlas.sectors)if([0,1,3].includes(s.place)){
 for(let i=0;i<s.w*s.h;i++)if(s.data[i]==='H'&&s.data[i-1]!=='H'&&s.data[i-s.w]!=='H'){
 facades.push({sector:s,n:i,x:(s.x+i%s.w)*3+4.5,z:(s.y+Math.floor(i/s.w))*3+3})
 }
 }
 // One batch fills the gap between full buildings and the skyline.
 const skyline80=atlas?new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),facades.length):null;
 const matrix80=new T.Matrix4(),tint80=new T.Color();
 if(skyline80){
 const sheet=document.createElement('canvas');sheet.width=sheet.height=128;
 const ctx=sheet.getContext('2d');ctx.fillStyle='#ded8ce';ctx.fillRect(0,0,128,128);
 for(let j=0;j<3;j++)for(let i=0;i<5;i++){
 const x=6+25*i,y=6+42*j;
 ctx.fillStyle='#515e6c';ctx.fillRect(x,y,15,25);
 ctx.fillStyle='#95a4ae';ctx.fillRect(x+1,y+2,6,21);ctx.fillRect(x+8,y+2,6,21);
 ctx.fillStyle='#ab9e91';ctx.fillRect(x-2,y+25,19,3)
 }
 const texture=new T.CanvasTexture(sheet);texture.colorSpace=T.SRGBColorSpace;
 skyline80.material.map=texture;skyline80.count=0;skyline80.frustumCulled=false;scene.add(skyline80)
 }
 const masks=[];
 const streetVisible=(x,y,z,r)=>{
 if(!onScreen(x,y,z,r))return false;
 if(!cam.userData.light||r>3)return true;
 const a=cam.position;
 for(const b of masks){
 const u=((b.x-a.x)*(x-a.x)+(b.z-a.z)*(z-a.z))/((x-a.x)**2+(z-a.z)**2||1);
 if(u<=0||u>=.88||a.y+(y+r-a.y)*u>5.9)continue;
 if(Math.abs(a.x+u*(x-a.x)-b.x)+r*u<4.32&&Math.abs(a.z+u*(z-a.z)-b.z)+r*u<2.87)return false
 }
 return true
 };
 const drawTraffic=atlas&&streets({onScreen:streetVisible,doors,scene,ground,mirror,atlas,settings,box,ball,shape,flush,cylinder,renderer,cam});
 const drawPlace=atlas?drawAtlas:themed?makePlace({scene,cam,layout,W,H,settings,box,ball,shape,flush,cylinder,cone,orb,lit,ground,sun,renderer,rim}):null;
 let current=null;
 let pending80=0,closed80=false;
 function loadSector(s){
 const x=s.x*3,z=s.y*3;
 const group=new T.Group();group.position.set(x,0,z);scene.add(group);
 group.fog=scene.fog;group.hemi=scene.children[0];
 const plane=new T.Mesh(new T.PlaneGeometry(s.w*3,s.h*3),new T.MeshLambertMaterial({map:new T.Texture()}));
 plane.rotation.x=-Math.PI/2;plane.receiveShadow=true;plane.position.set(s.w*1.5,.01,s.h*1.5);group.add(plane);
 const local={position:new T.Vector3(),inView:(u,v,r)=>onScreen(x+u,r*.5,z+v,r),light:false};
 const update=makePlace({scene:group,cam:local,layout:s.data,W:s.w,H:s.h,settings:{...settings,place:s.place,sector:s},box,ball,shape,flush,cylinder,cone,orb,lit,ground:plane,sun,renderer,rim});
 cache.set(s,{group,update,local})
 group.visible=false
 }
 function drawAtlas(pos,match,clock,room,railway,player,all,effects,visible){
 cam.updateMatrixWorld();
 bounds.setFromProjectionMatrix(projector.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
 const under=current.place===9;
 masks.length=0;
 if(cam.userData.light&&!under)for(const b of facades){
 const d=(b.x-cam.position.x)**2+(b.z-cam.position.z)**2;
 if(d>81&&d<1296&&(b.x-pos.x)**2+(b.z-pos.z)**2>100)masks.push(b)
 }
 let parked109;
 for(const p of all)if(p.hidden&&p.auto?.hide109&&p.auto.driver===p.id&&!visible(p)){
 const {id,x,z,yaw,model,paint,hp,kit,panels}=p.auto;
 (parked109??={...match.cars})[id]={id,x,z,yaw,model,paint,hp,kit,panels,v:0}
 }
 drawTraffic(pos,parked109?{...match,cars:parked109}:match,under,all.filter(visible),effects,player);
 for(const [s,v] of cache)v.group.visible=false;
 for(const s of atlas.sectors){
 if((s.place===9)!==under)continue;
 const x=s.x*3,z=s.y*3;
 const dx=Math.max(0,x-pos.x,pos.x-x-s.w*3),dz=Math.max(0,z-pos.z,pos.z-z-s.h*3);
 const reach=cam.userData.low75?24:cam.userData.light?44:53;
 if(dx*dx+dz*dz>reach*reach){
 const c=player.auto;
 if(c&&!pending80&&!cache.has(s)&&(!cam.userData.low75||Math.abs(c.v)>9)&&window.requestIdleCallback){
 const px=pos.x+Math.sin(c.yaw)*c.v*1.65,pz=pos.z+Math.cos(c.yaw)*c.v*1.65;
 if(Math.hypot(Math.max(0,x-px,px-x-s.w*3),Math.max(0,z-pz,pz-z-s.h*3))<reach){
 pending80=requestIdleCallback(deadline=>{
 pending80=0;
 if(!closed80&&!cache.has(s)&&deadline.timeRemaining()>(cam.userData.low75?13:8))loadSector(s)
 })
 }
 }
 continue
 }
 if(cam.userData.light&&s!==current&&!onScreen(x+s.w*1.5,5,z+s.h*1.5,Math.hypot(s.w*1.5,s.h*1.5,19)))continue;
 if(!cache.has(s))loadSector(s);
 const {group,local,update}=cache.get(s);
 group.visible=true;group.main=s===current;
 local.shoppers80=cam.userData.shoppers80;
 local.wake107=player.auto;local.storm107=cam.userData.storm;
 local.low75=cam.userData.low75;local.scatter=cam.userData.scatter;local.lamps=cam.userData.lamps;local.light=cam.userData.light;local.position.copy(cam.position).sub(group.position);
 const top=room?.top,tx=top%W-s.x,ty=Math.floor(top/W)%H-s.y;
 const localRoom=tx>=0&&tx<s.w&&ty>=0&&ty<s.h?{...room,top:ty*s.w+tx+(room.deck||0)*s.w*s.h}:null;
 update(pos.clone().sub(group.position),match,clock,localRoom,railway,player);
 if(group.main)cam.position.y=local.position.y
 }
 skyline80.count=0;
 if(!under)for(const {x,z,sector:s,n} of facades){
 const d=(x-pos.x)**2+(z-pos.z)**2;
 if(d>cam.userData.reach105**2||!onScreen(x,7,z,17))continue;
 const span=cam.userData.low75?9:18;
 if(cache.get(s)?.group.visible&&d<=2600&&Math.abs(Math.floor(pos.x/3)-s.x-n%s.w)<=span&&Math.abs(Math.floor(pos.z/3)-s.y-Math.floor(n/s.w))<=span)continue;
 const k=Math.imul(n^settings.key,0x45d9f3b),v=Math.floor(((k^(k>>>16))>>>0)%10007/10007*4);
 const h=s.place===3?11+4*v:6.12;
 matrix80.makeScale(8.94,h,5.94).setPosition(x,h/2,z);
 skyline80.setMatrixAt(skyline80.count,matrix80);
 skyline80.setColorAt(skyline80.count++,tint80.setHex(s.place===3?0x83a4bb:s.place===1?0xc58f78:0xddcdb8))
 }
 skyline80.visible=skyline80.count>0;
 if(skyline80.visible)skyline80.instanceMatrix.needsUpdate=skyline80.instanceColor.needsUpdate=true
 }
 if(!themed)for(let n=0;n<layout.length;n++){
 const x=(n%W+.5)*3,z=(Math.floor(n/W)+.5)*3,t=layout[n];
 if(t==='H'&&layout[n-1]!=='H'&&layout[n-W]!=='H'){
 const a=x+3,b=z+1.5,blue=(a>cx)!=(b>cz),roof=blue?'#36547b':'#ac403a',trim=blue?'#4e7992':'#dc6340',wall=settings.place>=4?['#cc795e','#ec98ab','#7e7980','#5099aa','#a27254','#537891'][settings.place-4]:settings.place===3?'#667b9a':settings.place===1?'#ad7549':settings.place===2?'#7dafa3':blue?'#e2a05e':'#f6cb8e';
 if(settings.place>=4){
 const sign=tag(scene,4.4);sign.position.set(a,3.43,b+3.14);
 sign.print(['ШКОЛА','ПАРК','ЦЕХ 07','МАРКЕТ','ЛАГЕРЬ','МЕТРО'][settings.place-4],'#83ffde')
 }
 box(a,1.97,b,8.7,3.94,5.7,wall);box(a,.27,b,8.84,.54,5.84,'#846269');
 for(let s of [-1,1]){
 for(let j=-4;j<=4;j++){
 box(a+j,.37,b+2.93*s,.92,.36,.09,j%2?'#826458':'#997365')
 }
 for(let u of [-3,3]){
 box(a+u,.83,b+3.04*s,1.42,.33,.45,'#724338');
 for(let j=0;j<8;j++)ball(a+u+R()*1.33-.665,1.07+R()*.14,b+s*3.05,.117,.137,.144,pick(['#ef5345','#ffd057','#68a24e','#f6b2bc']))
 }
 for(let k=-4;k<=4;k+=2)box(a+k,3.59,b+3*s,.14,.37,.52,wood,s*-.14);
 }
 for(let j=0;j<12;j++)box(a,4.02+j*.143,b,8.63,.16,5.7-j*.47,wall);
 for(const s of [-1,1]){
 box(a,4.82,b+s*1.64,9.44,.24,3.91,roof,s*.52);
 for(let j=-4.5;j<=4.5;j+=.5)box(a+j,4.94,b+s*1.64,.065,.08,3.9,trim,s*.52);
 for(let j=0;j<6;j++)box(a,4.04+.31*j,b+s*(3.24-j*.54),9.46,.06,.09,trim);
 box(a,3.72,b+s*2.9,9,.26,.23,wood);
 for(const k of [-1,1]){
 box(a+k*4.26,2,b+s*2.83,.26,3.85,.24,wood);
 const u=a+k*2.55,v=b+s*2.91;
 box(u,2,v,1.68,1.99,.16,wood);box(u,2,v+s*.1,1.39,1.65,.06,'#ffdc80',0,0,0,true);
 for(let j of [-1,1])box(u+j*.92,2,v,.29,1.83,.23,roof);
 box(u,2,v+s*.16,.094,1.72,.08,wood);box(u,2.15,v+s*.16,1.52,.1,.08,wood);box(u,1,v,2,.15,.48,'#fff1b8');
 box(a+s*4.37,2,b+k*1.22,.18,1.96,1.44,wood);
 box(a+s*4.48,2,b+k*1.22,.06,1.64,1.13,'#ffe395',0,0,0,true);
 box(a+s*4.53,2,b+k*1.22,.08,.1,1.25,wood);
 box(a+s*4.53,2,b+k*1.22,.08,1.72,.12,wood);
 }
 box(a,1.45,b+s*2.92,1.54,2.9,.18,wood);box(a,1.35,b+s*3,1.2,2.64,.1,roof);
 box(a,2.14,b+s*3.07,.72,.58,.04,'#ffd16a',0,0,0,true);ball(a+.41,1.1,b+s*3.11,.09,.09,.09,gold);
 box(a,.11,b+s*3.06,1.85,.22,.65,'#b59882');
 }
 for(const side of [-1,1]){
 for(let j=-4;j<4;j++){
 const z=b+side*(.4+R()*2.6),y=5.94-Math.abs(z-b)*.57;
 box(a+j+.25,y,z,.4,.045,.4,trim,side*.52)
 }
 }
 box(a,5.89,b,9.6,.23,.34,trim);box(a+2.6,5.74,b+.74,.92,2,.88,'#804446');box(a+2.6,6.76,b+.74,1.12,.26,1.06,'#582e39');
 obstacle(a,b,4.65,3.2,5.8)
 }else if(t==='T'){
 plantTree(x,z,6.5,n);
 }else if(t==='B'){
 const shrub=new T.Group();shrub.add(prop('shrub',0,0,0,.42,.41,.42),prop('twigs',0,0,0,.42,.41,.42));
 shrub.position.set(x,0,z);scene.add(shrub);grove.push(shrub);
 }else if(t==='f'){
 for(let j=-1.25;j<=1.25;j+=.5){
 box(x+j,.66,z,.43,1.32+R()*.15,.18,'#b56a40');box(x+j,1.35,z,.44,.12,.21,'#e6a55d')}
 for(let k of [.35,1])box(x,k,z,3,.19,.26,wood);
 obstacle(x,z,1.5,.22,1.42)
 }}

 const pixels=themed?null:terrain.getContext('2d').getImageData(0,0,terrain.width,terrain.height).data;
 const blades=[],pigments=[];
 if(!themed)for(let i=0;i<width*depth*(W>26?1:5);i++){
 const x=R()*width,z=R()*depth;
 if((Math.abs(x-cx)<3&&Math.abs(z-cz)<2)||layout[Math.floor(z/3)*W+Math.floor(x/3)]!=='.'||pixels[(Math.floor(x*32)+terrain.width*Math.floor(z*32))*4]>144)continue;
 const color=new T.Color(pick(grass));
 for(let k=0;k<4;k++){
 const u=x+R()*.23,v=z+R()*.23,l=.11+R()*.21;
 blades.push(u,.002,v,u+.052,.002,v+.038,u+R()*.19-.07,l,v+R()*.11);
 pigments.push(color.r*.27,color.g*.34,color.b*.22,color.r*.35,color.g*.44,color.b*.29,color.r*1.15,color.g*1.22,color.b)
 }
 if(i%27===1){
 const col=pick(['#fff4b0','#ffa4aa','#ffbb39']);
 for(let j=0;j<4;j++)ball(x+R()*.24,.175+R()*.11,z+R()*.23,.059,.052,.058,col)
 }
 }
 const patch=new T.BufferGeometry();
 patch.setAttribute('position',new T.Float32BufferAttribute(blades,3));patch.setAttribute('color',new T.Float32BufferAttribute(pigments,3));
 scene.add(new T.Mesh(patch,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})));

 if(!insideVenue&&!atlas)for(const sx of [-1,1]){
 let x=cx+sx*2.5;
 shape(cylinder,x,1.85,cz-1.17,.074,3.7,.074,dark);
 box(x,3.75,cz-1.17,.46,.62,.46,'#ffe674',0,0,0,true);
 shape(cone,x,4.21,cz-1.17,.49,.38,.49,wood);glow(x,3.7,cz-1.17,3,0xffaa43,.7);
 for(let j=0;j<8;j++){
 let step=j*.3125;
 box(cx+sx*step,3.45+.045*step*step,cz-1.17,.34,.025,.04,wood,0,0,sx*.09*step);
 ball(cx+sx*step,3.35+.045*step*step,cz-1.17,.08,.11,.08,j%2?'#fffba2':'#ff9547',0,0,0,true)
 }
 }
 // Фонари на границе площадки
 if(!insideVenue&&!atlas)for(const z of [1,depth-1])for(let x of [9,cx-6.5,cx+6.5,width-9]){
 shape(cylinder,x,1.64,z,.08,3.28,.08,dark);
 box(x,3.35,z,.46,.65,.46,'#fff7ae',0,0,0,true);shape(cone,x,3.85,z,.48,.4,.48,wood);glow(x,3.35,z,3,0xffbd5d,.66)
 }
 flush();
 if(!insideVenue&&!atlas)for(const side of [-1,1]){
 const lamp=new T.PointLight(0xffac4b,11,6,2);lamp.position.set(cx+side*2.5,3.45,cz-1.17);scene.add(lamp)
 }
 const sign=document.createElement('canvas');sign.width=256;sign.height=76;
 const ink=sign.getContext('2d');ink.fillStyle='#152944';ink.fillRect(0,0,256,76);ink.strokeStyle='#69d4ff';ink.lineWidth=6;ink.strokeRect(4,4,248,68);ink.font='900 52px Arial';ink.textAlign='center';ink.fillStyle='#fff';ink.fillText('ШТАБ',128,57);
 const signMap=new T.CanvasTexture(sign);signMap.colorSpace=T.SRGBColorSpace;
 const banner=new T.Sprite(new T.SpriteMaterial({map:signMap,depthWrite:false}));banner.scale.set(themed?1.42:2.65,themed?.42:.79,1);banner.position.set(cx,2.85,cz-1.17);scene.add(banner);
 const rideMesh=frontage('street');
 function runner(i){
 const root=new T.Group();scene.add(root);
 const actor=citizen(root);
 const ring=new T.Mesh(new T.RingGeometry(.56,.64,36),new T.MeshBasicMaterial({color:'#fff574',side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.033;root.add(ring);
 const shadow=new T.Mesh(new T.PlaneGeometry(1.96,1.58),new T.MeshBasicMaterial({map:glowMap,color:'#1c102b',transparent:true,opacity:.89,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.022;root.add(shadow);
 const marker=new T.Mesh(new T.OctahedronGeometry(.155),new T.MeshBasicMaterial({color:'#ffffc1'}));root.add(marker);marker.userData.noMirror=ring.userData.noMirror=true;
 const cast=new T.Mesh(new T.PlaneGeometry(1.25,3.4),new T.MeshBasicMaterial({map:glowMap,color:'#21163c',transparent:true,opacity:.66,depthWrite:false}));
 cast.rotation.order='YXZ';cast.rotation.x=-Math.PI/2;cast.rotation.y=.84;scene.add(cast);
 return {...actor,marker,ring,cast,phase:0,walking:0}
 }

 function tag(parent,w=3){
 const paper=document.createElement('canvas');paper.width=384;paper.height=80;
 const map=new T.CanvasTexture(paper);map.colorSpace=T.SRGBColorSpace;
 const s=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false}));s.scale.set(w,w/4.8,1);parent.add(s);
 s.print=(text,color)=>{
 if(s.last===text+color)return;s.last=text+color;
 const g=paper.getContext('2d');g.clearRect(0,0,384,80);g.font='bold 44px Arial';g.textAlign='center';
 const width=Math.min(382,g.measureText(text).width+46);
 g.fillStyle='#101a32e6';g.beginPath();g.roundRect(192-width/2,4,width,72,29);g.fill();
 g.fillStyle=color;g.fillText(text,192,55,340);map.needsUpdate=true
 };return s
 }
 const hub=settings.kind==='hub',festival=settings.place===5;
 const signs=[];
 if(hub){
 for(const [title,x,z] of window.stationList){
 const a=cx+x*3,b=cz+z*3;
 const portal=new T.Mesh(new T.TorusGeometry(1.24,.065,8,40),new T.MeshBasicMaterial({color:x<0?0x82fff1:0xffc86c}));portal.rotation.x=Math.PI/2;portal.position.set(a,.11,b);scene.add(portal);
 const label=tag(scene,4);label.position.set(a,2.5,b);label.print(title,x<0?'#82fff1':'#ffda79');signs.push(label);
 for(let s of [-1,1]){
 box(a+1.25*s,.77,b,.12,1.54,.12,dark);ball(a+1.25*s,1.58,b,.17,.2,.17,gold,0,0,0,true);
 glow(a+1.25*s,1.58,b,1.3,0xffbb55,.68)
 }
 }
 for(let i=0;i<Math.min(8,settings.base||0);i++)box(cx+10+i*.6,2,cz-1.4,.25,.6,.25,gold,0,0,0,true);
 flush()
 }
 const landmark=new T.Group();scene.add(landmark);
 if(hub||festival||atlas){
 const fair=atlas?.sectors.find(s=>s.place===5);
 const wz=fair?(fair.y+5)*3:hub?-5:cz-23,wx=fair?(fair.x+17)*3:cx+5;landmark.position.set(wx,hub?8:10,wz);
 const rim=new T.Mesh(new T.TorusGeometry(6,.14,8,48),new T.MeshBasicMaterial({color:0xffbd53}));landmark.add(rim);
 for(let i=0;i<12;i++){
 const a=i*Math.PI/6;box(0,0,0,.1,12,.1,'#ffdd85',0,0,a);
 box(Math.sin(a)*6,Math.cos(a)*6,0,1.4,1,.95,i%2?'#ff5863':'#3ee8ef')
 }flush(landmark);for(let s of [-1,1])box(wx+s*1.45,hub?4:5,wz,.35,hub?9:11,.35,'#654567',0,0,s*.34);flush()
 }else if(settings.place===9&&!layout.includes('R')){
 for(let j=0;j<5;j++){
 box(j*7,1.35,0,6.8,2.6,2.4,'#388ab9');box(j*7,1.6,1.22,6.3,.79,.04,'#ffe69b',0,0,0,true);
 for(let k=-2;k<=2;k++)box(j*7+k,1.6,1.26,.12,.8,.06,dark)
 }
 flush(landmark)
 }
 const puddles=[];
 if(!atlas&&!insideVenue&&settings.weather===1){
 for(let j=0;j<28;j++){
 const n=Math.floor(R()*layout.length);if(layout[n]!=='.')continue;
 const p=new T.Mesh(new T.CircleGeometry(1,20),new T.MeshPhongMaterial({color:0x789fc5,shininess:90,specular:0xfff7d2,transparent:true,opacity:.6}));
 p.position.set((n%W+.5)*3,.02,(Math.floor(n/W)+.5)*3);p.rotation.x=-Math.PI/2;p.scale.x=1.65;scene.add(p);puddles.push(p)
 }
 }
 const zone=new T.Mesh(new T.CylinderGeometry(1,1,4,80,1,true),new T.MeshBasicMaterial({color:0xff6847,transparent:true,opacity:.3,side:T.DoubleSide,depthWrite:false}));
 scene.add(zone);zone.position.set(cx,2,cz);

 const props=[],puffs=[];
 const names={key:'Ключ',gem:'Кристалл',bank:'Тайник',exit:'Ворота',tunnel:'Тоннель',power:'Щиток',door:atlas?'Войти':['Дом','Изба','Кафе','Вход','Класс','Вход','Цех','Магазин','Домик','Вагон'][settings.place],roof:'Наверх',bin:'Бак',closet:'Шкаф'};
 function makeProp(o){
 const t=o.type;
 if(t==='roof'){
 // The climbable side is resolved per instance below.
 }else if(t==='tunnel'){
 shape(cylinder,0,.06,0,1,.1,1,'#292942');for(let j=-3;j<=3;j++)box(0,.13,j*.22,1.45,.035,.07,'#80b4c8')
 }else if(t==='key'){
 ball(0,0,0,.29,.29,.14,gold);box(0,-.47,0,.14,.85,.14,gold);box(.14,-.77,0,.3,.13,.13,gold)
 }else if(t==='gem')shape(new T.OctahedronGeometry(1),0,0,0,.46,.66,.46,'#50ffef',0,0,0,true);
 else if(t==='bank'||t==='exit'){
 for(let s of [-1,1])box(1.22*s,1.5,0,.21,3,.27,'#243150');
 box(0,3,0,2.7,.23,.27,gold,0,0,0,true)
 }else if(t!=='door'){
 const h=t==='closet'?2.3:1.24;
 box(0,h/2,0,1.25,h,1,t==='bin'?'#29826d':t==='power'?'#e79630':'#934d39');
 box(0,h,0,1.38,.17,1.12,'#293c4f');box(0,h*.6,.52,.73,.12,.06,'#ffe8ac')
 }
 const obj=flush(),label=tag(obj);
 if(t==='roof')obj.add(rideMesh('ladder106'));obj.traverse(m=>m.castShadow=false);
 label.position.y=t==='door'||t==='tunnel'?1:t==='gem'||t==='key'?.95:t==='exit'||t==='bank'?3.5:t==='roof'||t==='closet'?2.75:1.84;
 label.print(names[t]+(o.group?' '+o.group:''),'#ffe699');
 return {obj,label}
 }
 if(!atlas){
 if(insideVenue){
 const tile=[,,,, '#d6ab74',,'#645b58','#f3eedc',,'#728899'][settings.place];
 box(0,.04,0,8.8,.09,5.85,tile);
 for(let j=-4;j<=4;j++)box(j,.09,0,.021,.01,5.85,'#585f69');
 for(let j=-2;j<=2;j++)box(0,.09,j,8.8,.01,.021,'#585f69');
 }else{
 box(0,.02,0,8.8,.08,5.85,'#bd865d');box(0,.09,0,4,.05,2.8,'#863956');
 for(let s of [-1,1]){box(4.2*s,.43,0,.36,.85,5.8,'#854630');box(0,.33,2.8*s,8.5,.65,.22,'#854630')}
 box(-3,.52,-1.6,1.45,1,1,'#356184');box(-3,1.18,-1.6,1.6,.36,1.2,'#edd397');
 }
 if(settings.place===9){
 for(let s of [-1,1]){
 box(0,1.06,s*2.47,8.2,2.17,.23,'#c3d6e5');
 for(let j=-3;j<=3;j++){
 box(j,.54,s*2,.93,.28,.83,'#2687ba');
 box(j,1.02,s*2.3,.93,.92,.2,'#2676a3');
 box(j,1.87,s*2.35,.88,.62,.06,'#2d4462')
 }
 for(let j=-3;j<=3;j+=2)shape(cylinder,j,1.42,s*1.44,.04,2.84,.04,'#f5cd57');
 }
 }else if(settings.place===4){
 box(0,1.6,-2.81,8.8,3.15,.13,'#efdfc1');
 for(let i of [-3,-1.5,1.5,3])for(let z of [-.35,1.32]){
 box(i,.84,z,1.32,.11,.61,'#d99c56');
 for(let side of [-1,1])box(i+side*.54,.43,z,.055,.82,.085,dark);
 box(i,.51,z+.52,.65,.14,.46,'#338daf');
 box(i,.87,z+.74,.65,.74,.09,'#287998');
 box(i-.16,.92,z,.43,.055,.31,'#fff6df',0,.17)
 }
 box(0,1.7,-2.68,5,2.2,.1,'#23554f');
 for(let i=-2;i<=2;i++){box(i,1.6+R()*.5,-2.6,.7,.05,.04,'#a4dfd0')}
 }else if(settings.place===6||settings.place===7){
 for(let s of [-1,1])for(let y=0;y<4;y++){
 box(3.7*s,.57*y+.25,0,.52,.09,4.9,'#456187');
 for(let j=-2;j<3;j++)box(3.7*s,.57*y+.53,j,.45,.46,.76,settings.place===6?'#9c6941':pick(['#e1644f','#71ccc7','#faab32']))
 }
 }else if(settings.place===8){
 for(let s of [-1,1])for(let h of [.42,1.58]){box(3.66*s,h,0,.98,.26,3.8,'#3b6045');box(3.66*s,h+.19,-1,.85,.19,.62,'#fff5da')}
 }else{
 box(3.1,1,-2.32,1.7,2.1,.57,wood);
 for(let j=0;j<3;j++)for(let b=0;b<6;b++)box(2.48+b*.23,.42+j*.62,-1.97,.2,.48,.15,pick(['#c4d383','#62b1a5','#c27939']));
 box(0,.6,2.27,3,.78,.78,'#33728d');box(0,1,2.64,3,.8,.25,'#305579')
 }
 }
 const interior=flush();
 let show112;
 let selected=0,inRoom=false;
 const floors=[interior];
 function elevator95(){
 const frame=rideMesh('lift90');frame.name='elevator95';
 for(const side of [-1,1]){
 const leaf=rideMesh('liftDoor95');leaf.position.x=side*.584;frame.add(leaf)
 }
 return frame
 }
 if(atlas){
 const elevator=elevator95();elevator.position.set(0,.08,-2.53);interior.add(elevator)
 }
 for(let j=1;j<3;j++){
 const office=j===1;
 box(0,.038,0,8.8,.12,5.86,office?'#967053':'#545859');
 box(0,1.49,-2.83,8.76,3,.14,office?'#dad3c1':'#807d75');
 for(const side of [-1,1]){
 const x=side*3.55;
 box(.42*side,1.19,-2.72,.804,2.39,.12,'#829294');
 box(.86*side,1.2,-2.64,.067,2.4,.086,'#333e45');
 box(x,1.5,0,.29,3,.34,'#535653');
 if(office){
 box(x,.78,-1.26,1.41,.086,.69,'#dfc39a');
 box(x,1.21,-1.36,.81,.48,.07,'#27363d');
 box(x,1.04,-1.36,.061,.37,.06,'#42454b');
 for(let k=0;k<4;k++)box(side*(1.54+.751*k),1.67,-2.728,.69,1.68,.066,'#7d9daa')
 }else{
 box(side*2.01,.105,0,.09,.012,5.4,'#ffd972');
 for(let k=0;k<4;k++)box(x,.4+k*.29,0,.32,.139,.36,'#f8bf46')
 }
 }
 box(0,2.52,-2.66,1.8,.073,.081,'#ffde93');
 const floor=flush();
 const elevator=elevator95();elevator.position.set(0,.096,-2.47);floor.add(elevator);
 if(!office){
 const stairs=rideMesh('stairs90');stairs.position.set(2.84,.097,-.69);floor.add(stairs)
 }
 if(office){
 const desk=rideMesh('counter800');desk.position.set(0,.11,1.94);floor.add(desk)
 }
 if(!office){
 const parked=new T.Mesh(vehicleShape(5,'#3b677e'),enamel());
 parked.position.set(-3,.093,.09);floor.add(parked)
 }
 floors.push(floor)
 }
 const sublevel=floors[2].clone();
 sublevel.children.at(-1).geometry=vehicleShape(2,'#b78a4a');
 sublevel.children.at(-1).rotation.y=Math.PI;scene.add(sublevel);floors.push(sublevel);
 const torch=new T.SpotLight(0xffefba,170,23,.64,.55,1.25);scene.add(torch,torch.target);
 const drops=new T.BufferGeometry(),particles=new Float32Array(2400);
 for(let i=0;i<particles.length;i++)particles[i]=R()*28-14;
 drops.setAttribute('position',new T.BufferAttribute(particles,3));
 const weather=new T.Points(drops,new T.PointsMaterial({size:settings.weather===3?.083:.045,color:0xe4f6ff,transparent:true,opacity:.78,depthWrite:false}));
 const streaks=new T.BufferGeometry(),ends=new Float32Array(particles.length*2);
 streaks.setAttribute('position',new T.BufferAttribute(ends,3).setUsage(T.DynamicDrawUsage));
 const shower=new T.LineSegments(streaks,new T.LineBasicMaterial({color:0xc9d5dc,transparent:true,opacity:.19,depthWrite:false}));
 shower.frustumCulled=false;shower.userData.noMirror=true;
 scene.add(weather,shower);
 const activeProps=[];
 // Compile the first visible material variants together when the context supports it.
 let prepared=false;
 function decorate(player,objects,effects,clock,dt,round,rules){
 if(festival||hub||atlas)landmark.rotation.z=clock*.125;
 if(settings.place===9)landmark.position.set((clock*12)%(width+56)-37,0,-3);
 zone.visible=!!round.zone;zone.scale.set(round.zone/16,1,round.zone/16);
 signs.forEach((s,i)=>s.position.y=2.5+Math.sin(clock*2+i)*.14);
 for(const o of obstacles)if(o.bounds.max.y===6.35)o.group.position.x=.095*Math.sin(clock*1.5+o.bounds.min.x);
 const night=round.dark||round.black>0;
 sky.material.uniforms.dim.value=night?1:0;sky.material.uniforms.phase.value=clock;
 scene.fog.color.set(night?0x223051:rules.weather===2?0xc8bbbf:0xfaa389);
 scene.fog.density=round.event==='Туман'||rules.weather===2?.064:night?.034:.022;
 sun.intensity=round.black?.09:night?.35:2.58;rim.intensity=night?.53:1.05;scene.children[0].intensity=round.black?.36:night?.68:1.36;
 for(const l of scene.children)if(l.isPointLight)l.intensity=round.black?0:11;
 lit.color.set(round.black?'#68698c':'#ffffff');
 torch.visible=!!player.flash;torch.position.set(player.x/16,player.roof?7.5:1.5+level(player),player.y/16);
 torch.target.position.copy(torch.position).add(vec(10*Math.sin(player.face),-1,10*Math.cos(player.face)));
 shower.visible=!insideVenue&&(round.event==='Ливень'||rules.weather===1);
 if(window.visuals)window.visuals.raining=shower.visible;
 weather.visible=!insideVenue&&!shower.visible&&rules.weather===3;
 if(weather.visible||shower.visible){
 weather.position.copy(focus);shower.position.copy(focus);
 const count=cam.userData.low75?144:cam.userData.light?356:particles.length/3;
 streaks.setDrawRange(0,count*2);drops.setDrawRange(0,count);
 for(let i=0;i<count*3;i+=3){
 particles[i+1]-=(window.visuals?.photo?0:dt)*(shower.visible?21:2.1);if(particles[i+1]<-14)particles[i+1]+=28;
 if(weather.visible){
 particles[i]+=(Math.sin(clock*1.72+i*.78)*.57+.35)*(window.visuals?.photo?0:dt);
 if(particles[i]>14)particles[i]-=28
 }
 if(shower.visible){
 const j=i*2;
 ends[j]=particles[i];ends[j+1]=particles[i+1];ends[j+2]=particles[i+2];
 ends[j+3]=ends[j]+.036;ends[j+4]=ends[j+1]-.24;ends[j+5]=ends[j+2]-.017
 }
 }
 if(shower.visible)streaks.attributes.position.needsUpdate=true;
 else drops.attributes.position.needsUpdate=true
 }
 const room=objects[player.inside];inRoom=room?.type==='door';
 selected=player.floor70===1?1:player.floor70===-1?(player.lower90?3:2):0;
 floors.forEach((floor,i)=>{
 floor.visible=inRoom&&selected===i;
 if(floor.visible){
 floor.position.set(room.hx/16,level(player),room.hy/16);
 if(atlas&&!i){
 show112??=interiors112(interior);
 show112(room,current.place,round.transit,round.rooms112?.[room.id]||0,round.black>0,cam.userData.low75)
 }
 const lift=floor.getObjectByName('elevator95');
 if(lift){
 const t=.82-Math.max(0,(player.nextFloor||0)-round.transit);
 const open=T.MathUtils.smoothstep(t,0,.22)*(1-T.MathUtils.smoothstep(t,.54,.82));
 for(const leaf of lift.children)leaf.position.x=Math.sign(leaf.position.x)*(.584+.91*open)
 }
 }
 });
 for(const obj of activeProps)obj.visible=false;
 activeProps.length=0;
 for(const o of objects){
 if(split&&o.deck!==player.deck||o.taken||hub||themed&&o.type==='roof'&&Math.hypot(o.x-player.x,o.y-player.y)>(cam.userData.low75?148:305))continue;
 const limit=cam.userData.low75?368:700;
 const dist2=(player.x-o.x)**2+(player.y-o.y)**2;if(dist2>limit*limit)continue;
 const d=Math.sqrt(dist2);
 const slot=large?(o.n%W%42+42*(Math.floor(o.n/W)%42)):o.id;
 const {obj,label}=props[slot*16+Object.keys(names).indexOf(o.type)]??=makeProp(o);
 const loot=o.type==='key'||o.type==='gem';
 activeProps.push(obj);obj.visible=true;obj.position.set(o.x/16,level(o)+(loot?1.45+Math.sin(clock*3)*.22:0),o.y/16);
 if(loot)obj.rotation.y=clock*2;
 if(o.type==='roof'){
 const side=Math.sign(o.hx-o.x);
 obj.position.x+=side*1.46;obj.rotation.y=-side*Math.PI/2
 }
 if(rules.kind==='vault'&&loot)label.print('Сейф '+(round.sequence.indexOf(o.id)+1),round.sequence[round.sent]===o.id?'#8dffda':'#ffcf9e');
 label.visible=!window.visuals?.photo&&(d<108||d<390&&(loot||o.type==='exit'||o.type==='bank'));
 if(o.type==='exit')label.print(round.sent===3?'Открыто':'Ворота','#57ffd9')
 }
 for(const q of puffs)q.group.visible=false;
 effects.forEach((e,i)=>{
 if(!puffs[i]){
 const group=new T.Group();scene.add(group);const label=tag(group,4);label.position.y=3.6;
 const cloud=new T.Mesh(crown,new T.MeshBasicMaterial({transparent:true,depthWrite:false,color:0xc6d6eb}));
 const ring=new T.Mesh(new T.RingGeometry(.93,1,32),new T.MeshBasicMaterial({color:0xffdc75,side:T.DoubleSide}));
 ring.rotation.x=-Math.PI/2;box(0,1,0,.72,1.4,.6,'#fa5340');ball(0,1.84,0,.43,.42,.43,'#ffbf86');const clone=flush(group);
 group.add(cloud,ring);puffs[i]={group,cloud,ring,label,clone}
 }
 const {group,cloud,ring,label}=puffs[i];group.visible=(!split||e.deck===player.deck)&&(e.team==null||e.team===player.r);group.position.set(e.x/16,.18+level(e),e.y/16);
 label.print(e.txt,'#ffed9f');label.visible=!!e.txt;puffs[i].clone.visible=e.type==='clone';cloud.visible=e.type==='smoke';ring.visible=!cloud.visible&&!puffs[i].clone.visible;
 ring.scale.setScalar(e.r/16*(.3+(clock*1.6)%1));cloud.material.opacity=Math.min(.81,e.life*.7);
 cloud.scale.set(e.r/16,3,e.r/16);cloud.rotation.y=clock*.6
 })
 }

 const runners=Array.from({length:10},(_,i)=>{
 const r=runner(i);r.label=tag(r.root,3.25);r.label.position.y=2.78;
 // Keep the personalised colour on a fitted wrist cuff.
 r.band=new T.Mesh(cylinder,new T.MeshStandardMaterial());
 r.band.position.set(.152,-.155,.053);r.band.scale.set(.062,.058,.062);r.band.rotation.z=.785;
 r.band.position.set(0,0,0);r.band.rotation.z=0;r.bandSocket.add(r.band);
 r.teamBand=new T.Mesh(cylinder,new T.MeshStandardMaterial({roughness:.68}));
 r.teamBand.position.set(0,.138,0);
 r.teamBand.scale.set(.078,.06,.078);
 const hat=new T.MeshStandardMaterial({roughness:.86});
 const dome=new T.Mesh(sphere,hat),visor=new T.Mesh(sphere,hat);
 dome.scale.set(.117,.098,.145);dome.position.set(0,1.937,-.051);
 visor.scale.set(.112,.011,.103);visor.position.set(0,1.935,.086);visor.rotation.x=.117;
 r.torso.add(dome,visor);r.hat=hat;
 r.body=[...r.root.children];r.extras=[null];
 box(0,.72,0,1.3,1.4,1.3,'#916045');for(let j of [.12,1.31])box(0,j,0,1.42,.15,1.42,'#cf935d');
 r.crate=flush(r.root);r.rides=[null];
 for(let j=1;j<=3;j++){
 if(j<3){
 const ride=rideMesh(j===1?'cycle65':'kick65');r.root.add(ride);r.rides.push(ride);continue
 }
 const rad=[0,.34,.19,.095][j];
 for(let s of [-1,1])shape(cylinder,0,rad,.53*s,rad,.13,rad,'#1b2039',0,0,1.57);
 box(0,.16,0,.43,.105,1.45,j===3?'#76e8ce':'#ffac44');
 if(j!==3){box(0,.67,.58,.07,1.1,.09,dark);box(0,1.2,.58,.82,.07,.09,gold)}
 if(j===1){box(0,.45,-.32,.07,.67,.07,dark);box(0,.8,-.32,.37,.1,.37,'#152239')}
 r.rides.push(flush(r.root))
 }
 const moto=rideMesh('moto70');r.root.add(moto);r.rides.push(moto)
 box(0,1.845,.072,.207,.048,.034,'#1c2645');r.extras.push(flush(r.torso));
 // Keep wardrobe slot 2 for existing owners.
 for(const s of [-1,1]){
 shape(round,s*.043,1.86,.117,.077,.055,.009,'#30212a',0,s*.17);
 shape(round,s*.043,1.86,.122,.068,.046,.006,'#c45a19',0,s*.17);
 box(s*.082,1.872,.048,.006,.008,.13,'#402931',0,-s*.07)
 }
 box(0,1.87,.124,.02,.008,.006,'#442826');r.extras.push(flush(r.torso));
 for(const s of [-1,1])ball(s*.108,1.815,-.041,.047,.081,.063,'#91fffa');r.extras.push(flush(r.torso));
 // Mastery cosmetics use the same head attachment as the base wardrobe.
 for(const s of [-1,1]){
 ball(s*.121,1.826,-.026,.048,.09,.072,'#162139');
 ball(s*.16,1.826,-.026,.015,.064,.05,'#48ffe5',0,0,0,true);
 box(s*.119,1.913,-.024,.027,.14,.039,'#142036')
 }
 box(0,1.997,-.024,.25,.03,.038,'#48ffe5');r.extras.push(flush(r.torso));
 box(0,1.846,.083,.232,.067,.038,'#0c1833');
 box(0,1.855,.104,.201,.016,.006,'#ff7441',0,0,0,true);r.extras.push(flush(r.torso));
 for(const s of [-1,1]){
 ball(s*.115,1.85,-.021,.04,.064,.06,'#e3faff');
 for(let j=0;j<3;j++)box(s*(.14+j*.023),1.904+j*.033,-.039,.026,.116,.046,'#7bdfff',-.42,0,-s*.55)
 }
 r.extras.push(flush(r.torso));
 for(let j=0;j<10;j++){
 const a=j*Math.PI/5,x=.121*Math.sin(a),z=.122*Math.cos(a)-.035;
 box(x,1.993,z,.082,.074,.021,'#ffc544',0,a);
 shape(cone,x,2.068,z,.042,j%2?.087:.148,.042,'#ffd368');
 if(j%2===0)ball(x*1.11,2.003,z*1.11,.021,.024,.021,'#22e7dc',0,0,0,true)
 }
 r.extras.push(flush(r.torso));
 r.cap=[dome,visor];r.hair=[];r.faces=[];
 for(let j=0;j<2;j++){
 for(let i=0;i<12;i++){
 const t=i*Math.PI/6;ball(Math.sin(t)*.09,1.942-.033*Math.cos(t),-.048+Math.cos(t)*.094,.065,.076,.07,j?'#502e21':'#281b19')
 }
 ball(0,1.98,-.05,.126,.078,.125,j?'#502e21':'#281b19');
 if(j)ball(0,2.03,-.14,.095,.094,.09,'#502e21');
 r.hair.push(flush(r.torso))
 }
 for(const s of [-1,1])box(s*.067,1.804,.073,.05,.013,.01,'#36283e',0,0,s*.15);
 r.faces.push(flush(r.torso));ball(0,1.749,.041,.092,.071,.053,'#38211b');r.faces.push(flush(r.torso));
 r.light=new T.Mesh(cone,new T.MeshBasicMaterial({color:0xffe59d,transparent:true,opacity:.115,depthWrite:false}));
 scene.add(r.light);
 for(const o of [dome,visor,...r.extras.slice(1),...r.hair,...r.faces]){
 r.head.add(o);o.position.y-=1.72
 }
 return r
 });
 const arrows=Array.from({length:44},()=>{
 box(0,0,0,1.14,.016,.12,'#ffffe6',0,0,0,true);
 for(let s of [-1,1])box(.37,0,s*.17,.61,.016,.135,'#ffffe6',0,s*.7,0,true);
 return flush()
 });
 const dust=new T.BufferGeometry(),dots=[];
 for(let i=0;i<205;i++)dots.push(R()*width,R()*3.2+.25,R()*depth);
 dust.setAttribute('position',new T.Float32BufferAttribute(dots,3));
 const motes=new T.Points(dust,new T.PointsMaterial({color:'#ffed9a',size:.065,transparent:true,opacity:.83,depthWrite:false}));scene.add(motes);
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let bank=0,pull=0,driveSpeed=0,heave=0,rate65=0;
 const ray=new T.Ray(),hit=new T.Vector3(),focus=new T.Vector3();let prevId=-1,ratio=0,pitch=.53,zoom=1;
 let quality=touch?.86:1,slowFrames=0,fastFrames=0,wasMenu;
 let pressure95=0,seconds95=0,limit95=false,shade95=0;
 let displayCar,displayId;
 function showroom(gear,x){
 const model=Math.max(0,gear?.model??0),paint=gear?.model>=0?gear.paint:null;
 const id=[model,paint,gear?.kit].join('/');
 if(displayId!==id){
 if(displayCar){
 scene.remove(displayCar);
 displayCar.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
 }
 displayId=id;
 displayCar=new T.Mesh(vehicleShape(model,paint||['#df4120','#ffbd23','#3494ac','#ffffff','#41736e','#673e61','#eeeeee'][model]),enamel());
 displayCar.castShadow=displayCar.receiveShadow=true;
 if(gear?.kit)kit(displayCar,gear.kit,new T.MeshStandardMaterial({color:gear.kit===2?'#55fff7':'#172839'}),model);
 displayCar.rotation.y=-.91;
 scene.add(displayCar)
 }
 displayCar.position.set(x,0,cz+5.52)
 }
 function draw({cinema=false,railway,all,player,marks,clock,dt,yaw,active,visible,seats,wide,inShade,menu,time,tilt,lean=0,round,rules,objects,effects,tints}){
 const options=window.visuals||{},photo=options.photo&&!cinema;
 const state=climate(round,rules,+options.seasonView||0);
 cam.userData.lamps=state.lamps;
 cam.userData.film=state.film;
 const eye=active&&!player.commute&&!cinema&&!photo&&+options.lens===2;
 cam.userData.cabin=eye&&!!player.auto;
 if(photo){clock=options.still;yaw=options.angle;tilt=options.tilt;wide=false}
 const preset=options.quality,eco=preset==='eco',ultra=preset==='ultra';
 const light=eco||preset==='balanced'||(touch&&preset==='auto');
 if(atlas){
 const place=player.deck&&player.y<528?9:atlas.index(player.x/48,player.y/48);
 current=atlas.sectors[place]||atlas.sectors[4];
 insideVenue=place===9||(!atlas.road(player.x/48,player.y/48)&&[4,6,7].includes(current.place));
 landmark.visible=place!==9;perimeter.visible=current.place!==9
 }
 const w=canvas.clientWidth,h=canvas.clientHeight;
 if(!h||!w)return;
 // Skip draws only, never the simulation, touch processing or network ticks.
 // Carry fractional frame time across draws on 60, 90 and 120 Hz displays.
 if(eco&&!photo&&!cinema){
 const due=cam.userData.next95??clock;
 if(clock>cam.userData.lastDraw&&clock+.001<due)return;
 cam.userData.next95=(clock>cam.userData.lastDraw&&clock-due<.018?due:clock)+1/30
 }else cam.userData.next95=undefined;
 dt=Math.min(.12,Math.max(dt,clock-(cam.userData.lastDraw??clock)));
 cam.userData.lastDraw=clock;
 // Sustained pressure cuts the detail radius before reducing screen resolution again.
 if(active&&light&&!photo&&dt>0&&dt<.11){
 pressure95+=(Math.min(dt,.06)-pressure95)*(1-Math.exp(-dt*2.4));
 if(pressure95>.028){limit95=true;seconds95=0}
 else if(pressure95<.019){seconds95+=dt;if(seconds95>3)limit95=false}
 else seconds95=0
 }
 if(active&&dt>(eco?.046:light?.032:.025)){slowFrames++;fastFrames=0}
 else if(active&&dt<.020){fastFrames++;slowFrames=Math.max(0,slowFrames-1)}
 if(slowFrames>=10){quality=Math.max(.56,quality-.12);slowFrames=0}
 if(fastFrames>=105){quality=Math.min(1,quality+.075);fastFrames=0}
 const budget=eco?430000:light?900000:ultra?4100000:2200000;
 const pixel=Math.min(devicePixelRatio,eco?1:light?1.32:ultra?2:1.55,ultra?2560/w:1800/w,Math.sqrt(budget/(w*h)))*(active&&!photo?quality:1);
 cam.userData.budget105=eco&&!photo;
 cam.userData.reach105=photo?160:eco?45:light?85:ultra?160:95;
 cam.userData.low75=!photo&&(eco||quality<=.63||light&&limit95);
 const detail=eco?.58:light?Math.min(.77,quality):quality;
 cam.userData.light=!photo&&(light||quality<.8);
 if(ratio!==w/h||canvas.width!==Math.floor(w*pixel)){
 ratio=w/h;cam.aspect=ratio;cam.updateProjectionMatrix();renderer.setPixelRatio(pixel);renderer.setSize(w,h,false)
 }
 let k=1-Math.exp(-dt*16);
 banner.visible=!menu&&!hub&&!player.deck;
 if(menu){
 rim.color.set(0xfff1e7);rim.position.set(2,3,6);rim.intensity=2.24
 }
 if(menu!==wasMenu){sun.shadow.needsUpdate=true;renderer.shadowMap.needsUpdate=true;wasMenu=menu}
 for(const piece of borders)piece.mesh.visible=!(menu&&piece.side&&!piece.i);
 const portrait=w<=740&&ratio<1.13;
 const anchor=cx-1.75+(portrait?-.46:ratio*.51);
 for(const tree of grove)tree.visible=!menu||tree.position.z<cz+4;
 if(menu)showroom(all[0]?.gear,anchor+(portrait?.69:1.02));
 if(displayCar)displayCar.visible=menu&&document.body.dataset.mode!=='lobby';
 const pace=player.auto?Math.min(1,Math.abs(player.auto.v||0)/19):runners[player.id]?.run||0;
 const dynamic=active&&!photo&&!cinema&&!eye&&!player.scope&&options.motionView!=='still'&&
 (options.motionView==='film'||!reduce.matches);
 const cDrive=player.auto;
 if(!dynamic||prevId!==player.id)bank=pull=driveSpeed=0;
 if(dynamic){
 const rush=cDrive?T.MathUtils.smoothstep(Math.abs(cDrive.v),4,17):.26*pace;
 driveSpeed=T.MathUtils.damp(driveSpeed,rush,6,dt);
 const leanTarget=cDrive?((cDrive.rack||0)+.61*(cDrive.slip||0))*rush*(cDrive.model===6?1.17:cDrive.model===5?.78:1):(runners[player.id]?.turn||0)*pace*.31;
 bank=T.MathUtils.damp(bank,leanTarget,6,dt);
 pull=T.MathUtils.damp(pull,cDrive?.braking?-.29:rush*(cDrive?.chasing?.68:.43),8,dt)
 }
 if(dynamic&&(cDrive||player.ride||player.commute)){
 const road=atlas?.surface(player.x/16,player.y/16)||0;
 const judder110=cDrive?.flat108?.013*Math.sin(clock*36)*driveSpeed:0;
 const target=road*.57+(cDrive?.braking?-.083:0)+judder110;
 const count=Math.max(1,Math.ceil(dt*90)),h=dt/count;
 for(let j=0;j<count;j++){
 rate65+=h*(152*(target-heave)-17*rate65);heave+=h*rate65
 }
 }else heave=rate65=0;
 cam.userData.speed=options.blurView==='off'?0:driveSpeed;

 cam.userData.storm=rules.weather===1||round.event==='Ливень';
 const dawn95=Math.max(0,1-(state.time%110)/16)**2*(1-state.dim);
 cam.userData.mist=!active||insideVenue?0:round.event==='Туман'||rules.weather===2?.032:cam.userData.storm?.009:.0035+.018*dawn95;
 air.foot.value.set(player.x/16,player.y/16);
 const wake=player.auto;
 if(wake)air.wake85.value.set(wake.x,wake.z,Math.sin(wake.yaw)*wake.v/14,Math.cos(wake.yaw)*wake.v/14);
 else air.wake85.value.set(-100,-100,0,0);
 const aim=photo?+document.getElementById('focal').value:menu?(portrait?55:44):player.scope?32:cinema?48:eye?77:themed?60+(dynamic?pace*4+driveSpeed*5:0):53;
 const fov=menu||photo||Math.abs(aim-cam.fov)<.04?aim:T.MathUtils.damp(cam.fov,aim,8,dt);
 if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}

 doors.clear();
 for(const p of all){
 const r=runners[p.id],q=r.root;
 r.light.visible=false;if((atlas&&active&&p!==player&&cam.userData.light&&((p.x-player.x)**2+(p.y-player.y)**2>(cam.userData.low75?420:750)**2))||!visible(p)||p.x<0){r.seen=false;q.visible=r.cast.visible=false;continue}

 r.cast.visible=true;
 r.cloth.color.set(!menu&&inShade(p)?'#adbffd':'#ffffff');
 const party=menu&&document.body.dataset.mode==='lobby'?window.team124:null;
 const hero=menu&&(party?p.id<party.length:p.id===0);
 const x=hero?party?cx-1.75+(p.id-(party.length-1)/2)*.90:anchor:p.x/16,z=hero?cz+7.85+(p.r?.17:-.06):p.y/16;
 q.visible=!(menu&&!hero)&&(!(p.inside>=0&&p.inside===player.inside)||(p.floor70||0)===(player.floor70||0)&&(p.floor70!==-1||!!p.lower90===!!player.lower90));
 r.throw70=Math.max(0,(p.throw70||0)-round.transit);
 if(!q.visible){r.cast.visible=false;continue}

 // Remove the previous pose offset before travel estimates the next stride.
 if(r.greet101){
 q.position.x-=r.greetDX101;q.position.z-=r.greetDZ101
 }
 r.greetDX101=r.greetDZ101=0;
 const snap=p.trip||p.lift||p.commute||Math.hypot(x-q.position.x,z-q.position.z)>3||!active;
 if(!p.auto&&!r.car&&!r.transfer)travel(r,p,x,z,dt,snap,hero,clock);
 q.position.y=level(p)+(p.trip?.52:0)+(p.roof?6.02-Math.abs(p.y/16-objects[p.inside].hy/16)*.54:p.jump&&p.vault?(p.hood103?1.24:.93)*Math.sin(p.jump/.39*Math.PI):p.jump?1.5*Math.sin(p.jump/.55*Math.PI):0);
 if(p.over96&&p.jump){
 const u=T.MathUtils.smoothstep(1-p.jump/.39,0,1);
 q.position.x=T.MathUtils.lerp(p.over96.x/16,x,u);
 q.position.z=T.MathUtils.lerp(p.over96.y/16,z,u);
 q.rotation.y=Math.atan2(x-p.over96.x/16,z-p.over96.y/16)
 }
 const climb=p.climbing||p.leap||p.drop65;
 if(climb){
 const u=T.MathUtils.clamp((round.transit-climb.start)/(p.climbing?1.62:p.leap?.85:.88),0,1);
 const f=p.climbing?T.MathUtils.smoothstep(u,.74,1):u;
 q.position.x=T.MathUtils.lerp(climb.x/16,x,f);q.position.z=T.MathUtils.lerp(climb.y/16,z,f);
 q.position.y=level(p)+(p.climbing?6.02*Math.min(1,u*1.3):p.leap?6.02+1.89*4*u*(1-u):6.02*(1-u*u));
 q.rotation.y=Math.atan2(x-climb.x/16,z-climb.y/16);
 r.climbPhase=u;
 r.rollPhase=p.drop65?T.MathUtils.clamp((round.transit-climb.start-.88)/.42,0,1):0;
 r.cast.visible=false
 }else r.rollPhase=0;
 r.greet101=0;r.hug101=false;r.look95=0;
 if(!menu&&!p.auto&&!p.fall&&!p.jump&&!p.ride&&!p.moving&&!p.slide&&!climb){
 let best=54;
 for(const other of all){
 if(other===p||other.r!==p.r||other.auto||other.inside!==p.inside||other.caught||!other.emote||!!other.deck!==!!p.deck)continue;
 const dx=other.x-p.x,dz=other.y-p.y,d=Math.hypot(dx,dz);
 if(d>=best||d<1)continue;
 best=d;
 const face=Math.atan2(dx,dz);
 r.look95=Math.sin(face-q.rotation.y);
 const hug=p.emotion==='Обнять';
 if(p.emote&&other.emotion===p.emotion&&(hug||p.emotion==='Привет!')&&d<=(hug?16:23)&&!other.moving){
 const age=3.5-Math.min(other.emote,p.emote);
 const t=T.MathUtils.smoothstep(age,0,.33)*(1-T.MathUtils.smoothstep(age,1.34,1.88));
 r.greet101=t;r.hug101=hug;
 q.rotation.y+=Math.atan2(Math.sin(face-q.rotation.y),Math.cos(face-q.rotation.y))*t;
 const step=T.MathUtils.clamp((d/16-(hug?.44:.91))*.5,-.24,.24)*t;
 r.greetDX101=dx/d*step;r.greetDZ101=dz/d*step;
 q.position.x+=r.greetDX101;q.position.z+=r.greetDZ101;
 r.meetX101=x+dx/32;r.meetZ101=z+dz/32;
 r.meetY101=q.position.y+1.15+.032*Math.sin(age*12);
 break
 }
 }
 }
 q.rotation.z=p.ride?p.lean65||0:0;
 r.dye.set(p.camo?'#468c67':p.r?'#ea3120':'#1266f7');
 r.hat.color.copy(r.dye).multiplyScalar(.56);const style=p.gear?.style||0;
 if(style){r.hat.color.set(['','#232437','#4dd5ad','#cc346b','#ffc346','#66edff'][style]);r.dye.lerp(r.hat.color,.22)}
 const gear=p.gear||{};
 r.teamBand.visible=active&&!p.prop;r.teamBand.material.color.set(p.r?0xff3528:0x208dff);
 r.cap.forEach(m=>m.visible=false);r.hair.forEach((m,i)=>m.visible=i+1===gear.hair);r.faces.forEach((m,i)=>m.visible=i+1===gear.face);
 r.shoe.set([0xffffff,0x457dff,0xff4835,0xbcff22][gear.shoes||0]);
 r.band.material.color.set(tints[p.tint]);r.extras.forEach((e,i)=>{if(e)e.visible=i===p.look});
 r.label.visible=active&&(p!==player||p.emote||p.carry>=0);
 if(r.label.visible)r.label.print((p.carry>=0?'◆ ':p.badge?'✦ ':'')+(p.emote&&(!p.privateCall||p.r===player.r)?p.emotion:p.name),p.r?'#ffada7':'#95e8ff');
 r.crate.visible=!!p.prop;r.rides.forEach((m,i)=>{if(m)m.visible=i===p.ride&&!p.prop});
 for(const m of r.body)if(m!==r.label)m.visible=!p.prop;
 if(p.prop&&p.r!==player.r)r.label.visible=false;
 if(p.ride){
 q.position.y+=p.ride===4?0:p.ride===1?.068:.11;
 if(Number.isFinite(p.heading65)&&p.spinSpeed>.05)q.rotation.y=p.heading65
 }
 if(p.ride===4)for(const a of r.limbs)a.leg.rotation.x=-1.06;
 if(p.ride===1)for(const a of r.limbs)a.leg.rotation.x=-.77+.32*Math.sin(clock*9+a.s*1.6);

 r.light.visible=active&&p.flash>0;
 if(r.light.visible){
 r.light.position.copy(q.position).add(vec(Math.sin(p.face)*4,1,Math.cos(p.face)*4));r.light.rotation.order='YXZ';
 r.light.rotation.set(-Math.PI/2-.09,p.face,0);r.light.scale.set(2.65,8,2.65)
 }
 // Cheap directional penumbra follows the sun even without shadow maps.
 const heading=insideVenue?.84:Math.atan2(Math.cos(state.angle),.44+.41*state.height);
 const reach=insideVenue?.47:1.29-.88*state.height;
 r.cast.rotation.y=heading;
 r.cast.scale.y=(p.crawl113?.86:reach)*(1.21-.45*(p.land103||0))*(p.jump?.82:1);
 r.cast.position.set(q.position.x+Math.sin(heading)*reach,.024+level(p),q.position.z+Math.cos(heading)*reach);
 r.cast.material.opacity=useShadows?.07:insideVenue||inShade(p)?.16:(.18+.27*state.height)*(state.rain?.54:1)*(p.jump?.52:1);
 r.ring.material.color.set(p.hidden?'#64ffc0':'#fff373');
 r.ring.visible=active&&p===player;
 if(p.ride===3)r.torso.rotation.y=.63;
 if(p.dance){r.torso.rotation.z=Math.sin(clock*9)*.34;r.torso.position.y+=.14*Math.abs(Math.sin(clock*7));for(const a of r.limbs)a.arm.rotation.x=-2.6+Math.sin(clock*6)*.4}
 if(p.dance&&gear.dance===1)for(const l of r.limbs){l.arm.rotation.z=l.s*(.62+.63*Math.sin(clock*8+l.s));l.hand.rotation.x=-.62}
 if(p.dance&&gear.dance===2){q.position.y+=.42*Math.abs(Math.sin(clock*6));for(const l of r.limbs)l.leg.rotation.z=l.s*Math.sin(clock*6)*.42}
 if(p.slide)r.torso.rotation.x=-.89;
 if(p.jump)for(const a of r.limbs){a.leg.rotation.x=a.s*.56;a.arm.rotation.z=a.s*.52}

 r.marker.visible=!p.prop&&active&&(p===player||seats.includes(p.id));r.marker.material.color.set(p===player?'#fff052':'#faffff');r.marker.position.y=2.29+.07*Math.sin(clock*4);r.marker.rotation.y=clock*2;
 const movingSeat=transfer(r,p,round.transit,doors,active);
 if(!movingSeat&&p.auto){q.position.set(p.x/16,0,p.y/16);q.visible=r.cast.visible=false}
 else if(movingSeat)r.cast.position.set(q.position.x+.63,.024,q.position.z+.56);
 else if(r.justMoved||r.wasSeated)travel(r,p,x,z,dt,snap,hero,clock);
 r.leftStep=r.rightStep=0;
 if(active&&atlas&&!p.deck&&!p.auto&&!p.jump&&!p.lift&&!p.trip&&p.inside<0&&(p===player||Math.hypot(x-player.x/16,z-player.y/16)<(touch?4:8))){
 const a=q.rotation.y,stride85=.226*Math.sin(r.phase||0)*(r.walking||0);
 const dx=.138*Math.cos(a)+stride85*Math.sin(a),dz=-.138*Math.sin(a)+stride85*Math.cos(a);
 const step95=z=>Math.min(27,Math.max(0,Math.ceil((7.55-Math.abs(z-p.bridge95.z))/.24)))*4.95/27;
 const l=p.bridge95?step95(z+dz):atlas.surface(x+dx,z+dz),b=p.bridge95?step95(z-dz):atlas.surface(x-dx,z-dz);
 const ground=Math.max(0,Math.min(l,b));
 if(atlas.road(x/3,z/3)>0){
 q.position.y+=ground-(p.bridge95?.h||0);r.leftStep=l-ground;r.rightStep=b-ground
 }
 }
 if(p.floor70===-1&&p.inside>=0){
 const room=objects[p.inside];
 if(room&&p.x-room.hx>32){
 const i=T.MathUtils.clamp(Math.floor((room.hy+14-p.y)/4.6),0,9);
 q.position.y+=i*.141;r.leftStep=.066*Math.max(0,Math.sin(r.phase));r.rightStep=.066*Math.max(0,-Math.sin(r.phase))
 }
 }
 if(p.lift){
 q.rotation.y=p.lift.end%(W*H)>p.lift.start%(W*H)?0:Math.PI;
 const progress=Math.max(0,Math.min(1,(p.lift.t*4-.5)/3));
 const u=progress*24-round.transit*16;
 if(progress>0&&progress<1){
 const offset=.275*(Math.round(u)-u)*(p.deck?-1:1);
 q.position.y+=offset;
 const step=.125*Math.sin(Math.PI*progress);
 r.leftStep=step;r.rightStep=step*.24
 }
 }
 if(p.commute){
 q.position.set(p.x/16,0,p.y/16);q.visible=r.cast.visible=false
 }
 if(q.visible)r.reduced=p!==player&&Math.hypot(x-player.x/16,z-player.y/16)>(touch?4:6);
 r.support80=null;
 if(q.visible&&atlas&&p===player&&!movingSeat&&!p.auto&&!p.deck&&!p.jump&&!p.ride&&p.inside<0&&p.moving){
 for(const b of facades){
 const u=Math.max(-4.48,Math.min(4.48,x-b.x)),v=Math.max(-3,Math.min(3,z-b.z));
 const dx=b.x+u-x,dz=b.z+v-z,a=q.rotation.y,side=dx*Math.cos(a)-dz*Math.sin(a);
 if(Math.abs(side)<.22||dx*dx+dz*dz>.57||Math.abs(v)>2.98&&Math.abs(u)<1.28)continue;
 r.support80={side:Math.sign(side),handleX:b.x+u,handleZ:b.z+v,handleY:1.09,grip:Math.min(.78,(.76-Math.hypot(dx,dz))*3)};
 break
 }
 }
 r.peek113=p===player&&p.sneak&&!p.crawl113?lean:0;
 if(q.visible)animateCitizen(r,p,clock,active&&p!==player&&Math.hypot(x-player.x/16,z-player.y/16)>(touch?7:11),!!movingSeat);
 r.wasSeated=!!p.auto;
 r.justMoved=!!movingSeat;
 }
 if(active){
 const lead=runners[player.id],pos=lead.root.position;
 const door=eye?null:lead.transfer;
 const blend=door?door.view:0;
 if(blend){
 const a=door.car.yaw+door.side*2.22-yaw;
 yaw+=Math.atan2(Math.sin(a),Math.cos(a))*blend
 }
 if(player.id!==prevId||focus.distanceTo(pos)>5)focus.copy(pos);
 if(player.auto&&dynamic){
 focus.lerp(pos,1-Math.exp(-dt*21));
 const lead95=Math.min(1,Math.abs(player.auto.v)/16)*.027*(player.auto.slip||0);
 focus.x+=Math.cos(player.auto.yaw)*lead95*dt*60;
 focus.z-=Math.sin(player.auto.yaw)*lead95*dt*60
 }
 else if(player.auto||player.trip||player.lift||player.commute)focus.copy(pos);
 else if(player.bridge95&&!photo){
 const height=focus.y;
 focus.lerp(pos,1-Math.exp(-dt*15));
 focus.y=height+(pos.y-height)*(1-Math.exp(-dt*8))
 }else focus.lerp(pos,1-Math.exp(-dt*12));
 prevId=player.id;
 zoom+=((player.commute?1.76:player.auto?1.56:wide?1.75:1)*(1-blend)+.68*blend-zoom)*(1-Math.exp(-7*dt));pitch+=((player.auto?.51:themed?Math.max(.14,tilt-.13):tilt)*(1-blend)+.19*blend-pitch)*k;
 const distance=cinema?5.4:photo?(player.auto?9:5.2):6.85*zoom+(time>round.total-1.4?(time-round.total+1.4)*3:0);
 if(photo)pitch=tilt;
 if(cinema)pitch=.19;
 const impulse=Math.max(0,1-(round.transit-Math.max(cDrive?.hit??-1,cDrive?.bump??-1))/.32);
 const shake=dynamic&&cDrive?impulse*.055*Math.sin(53*round.transit)+.017*impulse*Math.sin(29*round.transit):0;
 const back=Math.cos(pitch)*distance+pull;
 const stance113=active&&!photo&&!cinema&&!cDrive?(player.crawl113?.68:player.sneak?.21:0):0;
 cam.userData.stance113=T.MathUtils.damp(cam.userData.stance113||0,stance113,10,dt);
 cam.position.set(focus.x+Math.sin(yaw)*back+Math.cos(yaw)*(.73+lean*1.65),focus.y+1.55-cam.userData.stance113+Math.sin(pitch)*distance+shake+heave-(dynamic&&player.fall?.22*Math.sin(player.fall*4):0),focus.z+Math.cos(yaw)*back-Math.sin(yaw)*(.73+lean*1.65));
 if(dynamic){
 const look100=cDrive?1.34:.81;
 cam.lookAt(focus.x-Math.sin(yaw)*(2.4+pull)+Math.cos(yaw)*bank*look100,focus.y+1.14-cam.userData.stance113,focus.z-Math.cos(yaw)*(2.4+pull)-Math.sin(yaw)*bank*look100);
 cam.rotateZ(-bank*.032+shake*.08)
 }else cam.lookAt(focus.x-Math.sin(yaw)*2.4,focus.y+1.14-cam.userData.stance113,focus.z-Math.cos(yaw)*2.4);
 if(photo){
 cam.position.y=Math.max(focus.y+.28,cam.position.y);
 cam.lookAt(focus.x,focus.y+1,focus.z)
 }

 if(atlas&&player.inside>=0&&!player.roof&&!eye&&!photo&&!cinema){
 const room=objects[player.inside];
 if(room?.type==='door'){
 cam.position.set(focus.x+Math.sin(yaw)*3.66,focus.y+2.34+pitch,focus.z+Math.cos(yaw)*3.66);
 cam.lookAt(focus.x,focus.y+1.05,focus.z)
 }
 }
 if(eye){
 const car=player.auto,bob=.026*Math.sin(lead.phase*2)*lead.walking;
 const forward=car?.19:.085;
 const bump=car&&atlas&&options.motionView!=='still'&&!reduce.matches?atlas.surface(car.x,car.z)*.48:0;
 cam.position.set(pos.x-forward*Math.sin(yaw),(car?0:pos.y)+(car?((car.model===6?1.55:1.23)+bump):[1.79,1.68,1.85][player.gear?.actor||0]+bob-(player.crawl113?1.22:player.sneak?.34:0)),pos.z-forward*Math.cos(yaw));
 cam.rotation.set(car?-.077:Math.max(-.85,Math.min(.46,.34-tilt)),yaw,0,'YXZ');
 lead.root.visible=lead.cast.visible=false
 }
 ray.origin.copy(pos);ray.origin.y+=1.13;ray.direction.subVectors(cam.position,ray.origin).normalize();
 if(atlas&&!photo&&!cinema&&!eye&&!player.deck&&!player.roof&&player.inside<0&&!player.bridge95){
 // Retract immediately at walls and ease out when the line of sight clears.
 const far=ray.origin.distanceTo(cam.position);
 let reach=far;
 for(let d=.33;d<far;d+=.32){
 const a=Math.floor((ray.origin.x+ray.direction.x*d)/3);
 const b=Math.floor((ray.origin.z+ray.direction.z*d)/3);
 if(a>=0&&a<W&&b>=0&&b<H&&layout[a+b*W]==='H'){
 reach=Math.max(.55,d-.27);break
 }
 }
 const old=cam.userData.arm96??far;
 const len=cam.userData.arm96=Math.min(reach,T.MathUtils.damp(old,far,7,dt));
 if(len<far-.015){
 cam.position.copy(ray.origin).addScaledVector(ray.direction,len);
 cam.lookAt(focus.x-Math.sin(yaw)*Math.min(1,len*.42),focus.y+1.13,focus.z-Math.cos(yaw)*Math.min(1,len*.42))
 }
 }else cam.userData.arm96=null
 }else{
 prevId=-1;
 if(menu){
 cam.position.set(cx-1.75+Math.sin(clock*.28)*.08,portrait?1.48:1.18,cz+7.85+(portrait?Math.max(3.8,3.12/ratio):Math.max(3.86,5.15/ratio)));
 if(document.body.dataset.mode==='lobby')cam.position.z=cz+7.85+Math.max(3.1,(window.team124?.length||1)*1.22/ratio);
 cam.lookAt(cx-1.75,portrait?1.23:1.13,cz+7.85);
 }else{
 cam.position.set(cx+4,13,cz+19);cam.lookAt(cx,1,cz)
 }
 }

 decorate(player,objects,effects,clock,dt,round,rules);
 for(const o of obstacles){
 const blocked=active&&(o.bounds.distanceToPoint(cam.position)<3.55||o.bounds.distanceToPoint(cam.position)<1.7||ray.intersectBox(o.bounds,hit)&&hit.distanceTo(ray.origin)<cam.position.distanceTo(ray.origin));
 const cut=menu&&o.bounds.min.z>cz+4;
 o.group.visible=!cut&&!(inRoom&&o.bounds.max.y===5.8&&o.bounds.containsPoint(floors[selected].position));
 if(active&&o.bounds.distanceToPoint(cam.position)>66)o.group.visible=false;
 o.group.scale.y=blocked&&!player.roof?(o.bounds.max.y<1.6?.28:.085):1
 }
 for(let j=0;j<arrows.length;j++){
 let a=arrows[j],m=marks[j];a.visible=!!m&&(!split||Number(m.n>=W*H)===player.deck)&&(player.scan||m.t-time<6);
 if(m){a.position.set((m.n%W+.5)*3,.045+level(player),(Math.floor(m.n/W)%H+.5)*3);a.rotation.y=-m.angle;a.scale.setScalar(player.scan?1.4:Math.min(1,7-m.t+time))}
 }
 outdoor.begin(state,focus,active&&!insideVenue&&!inRoom&&!player.deck,player.auto);
 if(drawPlace){
 drawPlace(active?focus:vec(cx,0,cz),round,clock,objects[player.inside],railway,player,all,effects,visible);
 if(insideVenue&&!inRoom&&active&&!eye&&!photo)cam.lookAt(focus.x-Math.sin(yaw)*2.4,focus.y+1.14-cam.userData.stance113,focus.z-Math.cos(yaw)*2.4);
 motes.visible=!insideVenue&&!inRoom;
 }
 outdoor.end(all,runners);
 sky.visible=!insideVenue;scene.background=insideVenue?scene.fog.color:null;sky.position.copy(cam.position);motes.position.y=.19*Math.sin(clock);motes.position.x=.58*Math.cos(clock*.67);
 cam.userData.film70=photo?Number(document.getElementById('film70').value):0;
 cam.userData.rain70=shower.visible&&!inRoom&&!cam.userData.cabin?clock:0;
 cam.userData.depth70=cam.position.distanceTo(focus);
 let exposure=updateSky(clock,dt,round,rules,insideVenue,sun,active,rim,state);
 if(active){
 // Cheap adaptation on phones which skip the final full-screen colour pass.
 const enclosed=insideVenue||inRoom;
 if(inRoom&&atlas){
 shower.visible=weather.visible=false;
 if(!selected&&(round.rooms112?.[player.inside]&1))exposure*=.71
 }
 const shaded=!enclosed&&!player.bridge95&&inShade(player);
 shade95=T.MathUtils.damp(shade95,enclosed?1:shaded?.47:0,3,dt);
 const adapt95=(shade95-(enclosed?1:shaded?.47:0))*(1-.64*state.dim);
 if(detail<.8&&!photo){
 scene.children[0].intensity*=1+.22*adapt95+.068*shade95;
 }else exposure*=1+.15*adapt95+.042*shade95;
 if(!enclosed){
 scene.fog.color.lerp(sun.color,dawn95*.21);
 scene.fog.density+=dawn95*.006;
 if(!insideVenue&&cam.userData.budget105)scene.fog.density=Math.max(.054,scene.fog.density);
 sun.intensity*=1-.18*dawn95
 }
 }
 cam.userData.orbit=sky.userData.orbit;
 cam.userData.water=state.water;
 // The mobile path skips the full-screen depth pass.
 if(detail<.8&&cam.userData.mist&&!photo){
 scene.fog.density*=1+cam.userData.mist*4.5*Math.exp(-Math.max(0,cam.position.y)*.18)
 }
 const snowy=rules.weather===3||+options.seasonView===2;
 tracks(active&&!insideVenue&&!player.deck&&!player.bridge95&&!player.auto&&(snowy||air.wetFilm.value>.18&&!player.auto&&!player.jump),player,!snowy,round.transit);
 dashboard(cam.userData.cabin?player.auto:null,clock,shower.visible,dt);
 if(photo||cinema)for(const a of arrows)a.visible=false;
 if(photo||cinema)for(const r of runners)r.ring.visible=r.label.visible=r.marker.visible=false;
 if(active&&themed&&!eye){
 cam.updateMatrixWorld();
 const center=runners[player.id].root.position.clone();center.y+=1.2;
 const ahead=center.distanceToSquared(cam.position);
 center.project(cam);
 for(const p of all){
 const r=runners[p.id];
 if(p===player||!r.root.visible||p.r!==player.r)continue;
 const pt=r.root.position.clone();pt.y+=1.4;
 if(pt.distanceToSquared(cam.position)>=ahead)continue;
 pt.project(cam);
 if(Math.abs(pt.x-center.x)*ratio<.34&&Math.abs(pt.y-center.y)<.72)r.root.visible=r.cast.visible=false;
 else if(Math.abs(pt.x-center.x)*ratio<.58)r.label.visible=false;
 }
 }
 if(!prepared&&active&&atlas&&renderer.extensions.has('KHR_parallel_shader_compile')){
 prepared=true;
 const stage=new T.Group(),seen=new Set();
 scene.traverseVisible(o=>{
 if(o.isInstancedMesh&&o.count&&o.material?.onBeforeCompile&&!seen.has(o.material)&&stage.children.length<8){
 seen.add(o.material);const proxy=new T.InstancedMesh(o.geometry,o.material,1);stage.add(proxy)
 }
 });
 renderer.compileAsync(stage,cam,scene).catch(()=>{}).finally(()=>{for(const p of stage.children)p.dispose()})
 }
 mirror?.capture(scene,cam,active&&!insideVenue,!!(round.dark||round.black),state.water,photo?1:detail);
 finish(scene,cam,!!(round.dark||round.black),active&&!photo?detail:eco?.58:1,exposure)
 if(photo&&options.snap){
 options.snap=false;
 canvas.toBlob(blob=>{
 if(!blob)return;
 const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='Город-'+Date.now()+'.png';link.click();
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 })
 }
 }
 draw.dispose=()=>{
 closed80=true;if(pending80)cancelIdleCallback(pending80);
 const resources=new Set();
 scene.traverse(part=>{
 if(part.isSpotLight)part.shadow.dispose();
 if(part.isSkinnedMesh)part.skeleton.dispose();if(part.isInstancedMesh)part.dispose();if(part.geometry)resources.add(part.geometry);
 if(part.material){resources.add(part.material);if(part.material.map)resources.add(part.material.map);if(part.material.normalMap)resources.add(part.material.normalMap)}
 });
 for(const object of resources)object.dispose();
 cam.userData.releaseDebris?.();sky.material.uniforms.city.value.dispose();mirror?.dispose();dashboard.dispose();finish.dispose();sun.shadow.dispose();renderer.renderLists.dispose()
 };
 return draw
}
