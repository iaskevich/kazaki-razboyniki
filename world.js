import {streets} from './streets.js';
import {makePlace} from './places.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

let engine;
window.makeWorld=function(canvas,terrain,layout,W,H,settings){
 const width=W*3,depth=H*3,cx=width/2,cz=depth/2;
 const renderer=engine??=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(53,1,.12,170);
 const vec=(x,y,z)=>new T.Vector3(x,y,z);
 scene.fog=new T.FogExp2(0xfaa389,.022);
 const useShadows=renderer.capabilities.maxTextureSize>=2048;
 renderer.shadowMap.enabled=useShadows;
 renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.shadowMap.autoUpdate=false;
 renderer.shadowMap.needsUpdate=true;
 scene.add(new T.HemisphereLight(0xd5dbff,0xd59acc,1.36));
 const sun=new T.DirectionalLight(0xffcd8e,2.58);
 sun.position.set(cx-45,50,cz-40);sun.target.position.set(cx,0,cz);scene.add(sun,sun.target);
 sun.castShadow=useShadows;sun.shadow.mapSize.set(2048,2048);
 const span=Math.hypot(width,depth)*.515;
 Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:.5,far:145});sun.shadow.camera.updateProjectionMatrix();
 sun.shadow.bias=-.00023;sun.shadow.normalBias=.036;
 const rim=new T.DirectionalLight(0xc8dcff,1.05);rim.position.set(5,4,4);scene.add(rim);
 const sky=new T.Mesh(new T.SphereGeometry(125,32,20),new T.ShaderMaterial({
 uniforms:{dim:{value:0}},side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform float dim;varying vec3 v;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){
 vec2 q=floor(p),k=fract(p);k=k*k*(3.-2.*k);
 return mix(mix(hash(q),hash(q+vec2(1,0)),k.x),mix(hash(q+vec2(0,1)),hash(q+1.),k.x),k.y);}
 void main(){
 vec3 d=normalize(v);float t=max(0.,d.y);
 vec3 sky=mix(vec3(1.,.405,.16),vec3(.38,.15,.39),smoothstep(.04,.46,t));
 sky=mix(sky,vec3(.045,.08,.235),smoothstep(.26,.76,t));
 vec2 uv=d.xz/(.25+t)*vec2(3.2,8.);
 float f=noise(uv)*.6+noise(uv*2.4)*.27+noise(uv*5.4)*.13;
 float s=distance(d,normalize(vec3(.245,.301,-1.)));
 sky=mix(sky,vec3(1.,.69,.43),smoothstep(.48,.8,f)*.44);
 sky+=vec3(1.,.49,.2)*(.56*exp(-3.4*s)+1.05*exp(-12.*s))+vec3(1.,.95,.67)*(1.-smoothstep(.071,.073,s));
 gl_FragColor=vec4(mix(sky,sky*vec3(.035,.068,.23),dim),1.);
 #include <colorspace_fragment>
 }`}));

 scene.add(sky);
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
 for(let i=0;i<52;i++){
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
 const borders=[];
 if(!insideVenue&&!settings.atlas)for(const side of [0,1]){
 for(let i=0;i<2;i++){
 let len=i?depth:width,pos=side?(i?width:depth):0;
 for(let u=0;u<len;u+=W>=80?12:3){
 const x=i?pos:u+1.5,z=i?u+1.5:pos;
 box(x,.5,z,i?.2:W>=80?12:3,1,i?W>=80?12:3:.2,'#a57156');box(x,1,z,i?.34:3,.14,i?3:.34,'#75413c');
 box(i?x:x-1.45,.63,i?z-1.45:z,.33,1.26,.33,wood);
 borders.push({mesh:flush(),side,i});for(let k=0;k<2;k++){
 let xx=x+(i?(side?1:-1)*(3+R()*5):R()*3-1.5),zz=z+(i?R()*3-1.5:(side?1:-1)*(3+R()*5)),h=2+R()*4;
 shape(cylinder,xx,1,zz,.2,2,.2,wood);
 for(let j=0;j<3;j++)shape(cone,xx,h*(.48+j*.22),zz,h*(.47-j*.08),h*.7,h*(.47-j*.08),pine[j]);obstacle(xx,zz,h*.43,h*.43,h*1.3)
 }
 }
 }}
 flush();
 const groundTex=new T.CanvasTexture(terrain);groundTex.colorSpace=T.SRGBColorSpace;groundTex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const ground=new T.Mesh(new T.PlaneGeometry(width,depth),new T.MeshLambertMaterial({map:groundTex,color:0xe1e1e1}));
 ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;ground.position.set(cx,0,cz);scene.add(ground);
 const split=layout.length===W*H*2;
 function level(p){
 if(!split||settings.atlas&&p.deck&&p.y<528)return 0;
 if(!p.lift)return 6.6*(p.deck||0);
 // Leave half a tile at each end for the flat landings.
 const progress=Math.max(0,Math.min(1,(p.lift.t*4-.5)/3));
 return 6.6*(p.deck?1-progress:progress)
 }
  const large=W>=80;
 const atlas=settings.atlas,cache=new Map();
 const drawTraffic=atlas&&streets({scene,ground,atlas,settings,box,ball,shape,flush,cylinder,renderer,cam});
 const drawPlace=atlas?drawAtlas:themed?makePlace({scene,cam,layout,W,H,settings,box,ball,shape,flush,cylinder,cone,orb,lit,ground,sun,renderer,rim}):null;
 let current=null;
 function drawAtlas(pos,match,clock,room,railway,player,all,effects,visible){
 const under=current.place===9;
 drawTraffic(pos,match,under,all.filter(visible),effects,player);
 for(const [s,v] of cache)v.group.visible=false;
 for(const s of atlas.sectors){
 if((s.place===9)!==under)continue;
 const x=s.x*3,z=s.y*3;
 const dx=Math.max(0,x-pos.x,pos.x-x-s.w*3),dz=Math.max(0,z-pos.z,pos.z-z-s.h*3);
 if(Math.hypot(dx,dz)>43)continue;
 if(!cache.has(s)){
 const group=new T.Group();group.position.set(x,0,z);scene.add(group);
 group.fog=scene.fog;group.hemi=scene.children[0];
 const plane=new T.Mesh(new T.PlaneGeometry(s.w*3,s.h*3),new T.MeshLambertMaterial({map:new T.Texture()}));
 plane.rotation.x=-Math.PI/2;plane.receiveShadow=true;plane.position.set(s.w*1.5,.01,s.h*1.5);group.add(plane);
 const local={position:new T.Vector3()};
 const update=makePlace({scene:group,cam:local,layout:s.data,W:s.w,H:s.h,settings:{...settings,place:s.place,sector:s},box,ball,shape,flush,cylinder,cone,orb,lit,ground:plane,sun,renderer,rim});
 cache.set(s,{group,update,local})
 }
 const {group,local,update}=cache.get(s);
 group.visible=true;group.main=s===current;
 local.position.copy(cam.position).sub(group.position);
 const top=room?.top,tx=top%W-s.x,ty=Math.floor(top/W)%H-s.y;
 const localRoom=tx>=0&&tx<s.w&&ty>=0&&ty<s.h?{...room,top:ty*s.w+tx+(room.deck||0)*s.w*s.h}:null;
 update(pos.clone().sub(group.position),match,clock,localRoom,railway,player);
 if(group.main)cam.position.y=local.position.y
 }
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
 shape(cylinder,x,1.48,z,.32,3.04,.32,wood);
 const fall=R()<.29,tones=fall?['#ba4b2e','#e7792a','#ffb434','#ffcf61']:['#164444','#237259','#58a454','#a2bf4c'];
 for(let j=0;j<7;j++){
 const angle=j*2.39,u=Math.cos(angle),v=Math.sin(angle);
 shape(cylinder,x+u*.49,2.38,z+v*.49,.13,2,.13,wood,0,-angle,-.71);
 const r=1.27+R()*.39;
 shape(crown,x+u*r*.7,3.49+j*.27,z+v*r*.7,r,r*.93,r,tones[1+(j%2)],0,angle)
 }
 for(let j=0;j<(W>26?20:72);j++){
 const angle=j*2.399,v=j/(W>26?10:36)-1,r=(2.03+R()*.47)*Math.sqrt(1-v*v),sz=.26+R()*.42;
 ball(x+Math.cos(angle)*r,4.14+v*1.88,z+Math.sin(angle)*r,sz,sz*.79,sz,tones[Math.min(3,Math.floor((v+1)*1.52+R()))],0,angle)
 }
 for(let j=0;j<7;j++){let a=j*.91;ball(x+Math.sin(a)*.65,.19,z+Math.cos(a)*.65,.45,.31,.47,pick(leaf))}

 obstacle(x,z,2.55,2.55,6.35)
 }else if(t==='B'){
 for(let j=0;j<8;j++)ball(x+.82*Math.cos(j),.5+R()*.38,z+.82*Math.sin(j),.86,.88,.86,pick(leaf));
 for(let k=0;k<10;k++)ball(x+R()*2-1,1.25+R()*.35,z+R()*2-1,.12,.13,.12,pick([gold,'#f7978a']));
 obstacle(x,z,1.44,1.44,1.55);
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
 function runner(i){
 const root=new T.Group(),torso=new T.Group();scene.add(root);root.add(torso);
 const red=[2,3,4,8,9].includes(i),shirt=red?'#e7342c':'#1961dc',cap=red?'#ff5038':'#327efe',pants='#212842',skin='#ffbc88',shoe='#15223d',hair=red?'#4e2529':'#342235',accent=red?'#ffcc52':'#65eeff';
 const soft=(...a)=>shape(softBox,...a),oval=(...a)=>shape(sphere,...a);
 // Куртка, воротник, молния и рюкзак
 soft(0,.976,0,.609,.655,.435,shirt);
 soft(0,.709,0,.57,.118,.437,pants);
 soft(0,.975,.221,.026,.49,.018,'#ffecbd');
 soft(0,1.24,0,.69,.15,.56,accent);
 oval(0,1.21,-.18,.365,.169,.24,cap);
 soft(0,.943,-.273,.5,.499,.234,red?'#8c2033':'#152d63');
 soft(0,.86,-.393,.417,.24,.092,cap);soft(0,.932,-.44,.33,.026,.013,'#fff9cd');
 for(const s of [-1,1]){
 soft(s*.23,1.01,.18,.074,.418,.081,pants,0,0,-s*.12);
 soft(s*.174,.855,.197,.135,.048,.031,cap,0,0,-s*.35);
 }
 // Лицо и волосы
 soft(0,1.568,.014,.688,.625,.626,skin);
 soft(0,1.64,-.085,.746,.573,.546,hair);
 for(let s of [-1,1]){
 oval(s*.344,1.487,.018,.083,.1,.078,skin);
 oval(s*.145,1.548,.324,.045,.072,.026,'#211829');
 oval(s*.144-.012,1.578,.35,.013,.017,.009,'#ffffff');
 soft(s*.152,1.659,.324,.119,.028,.021,hair,0,0,s*.124);
 oval(s*.217,1.46,.298,.06,.024,.013,'#fc8967');
 oval(s*.322,1.67,.129,.066,.16,.142,hair);
 }
 oval(0,1.473,.329,.045,.031,.039,'#ec9365');
 for(let j=-2;j<=2;j++)oval(j*.025,1.403+j*j*.004,.324,.019,.011,.012,'#76372e');
 for(let j=-2;j<3;j++)oval(j*.125,1.766+.02*Math.sin(j*4),.22,.105,.085,.094,hair,.15,0,-.42);
 if(red){
 oval(0,1.848,-.015,.419,.299,.398,shirt);
 soft(0,1.814,0,.859,.21,.812,cap);
 soft(0,1.826,.403,.176,.124,.025,'#ffdfa4');
 soft(0,1.826,.42,.084,.028,.012,shirt,0,0,.49);
 oval(-.06,2.132,-.062,.127,.117,.129,accent);
 soft(-.31,1.18,-.275,.155,.445,.087,accent,.37,0,-.6);
 }else{
 oval(0,1.811,-.024,.415,.287,.389,shirt);
 soft(0,1.786,0,.815,.145,.771,shirt);
 oval(0,1.759,.318,.408,.047,.279,cap,.07);
 soft(0,1.92,.342,.149,.149,.048,'#ffed97',0,0,.785);
 oval(0,2.094,-.03,.057,.037,.057,cap);
 }
 flush(torso);
 const limbs=[];
 for(let s of [-1,1]){
 soft(0,-.165,0,.248,.393,.27,pants);
 const leg=flush(root);leg.position.set(s*.155,.695,0);
 soft(0,-.104,0,.218,.294,.224,'#303758');
 soft(0,-.2,.025,.23,.062,.217,accent);
 soft(0,-.27,.058,.263,.166,.399,shoe);
 soft(0,-.34,.059,.275,.073,.425,'#fff4d4');
 soft(0,-.253,.165,.251,.055,.103,cap);
 const boot=flush(leg);boot.position.y=-.32;
 soft(0,-.122,0,.214,.32,.255,shirt);
 soft(0,-.161,0,.228,.052,.26,accent);
 const arm=flush(torso);arm.position.set(s*.369,1.153,0);arm.rotation.z=s*.094;
 soft(0,-.078,0,.205,.227,.229,cap);
 soft(0,-.165,0,.212,.073,.218,pants);
 oval(0,-.242,.009,.1,.122,.105,skin);
 const hand=flush(arm);hand.position.y=-.264;
 limbs.push({leg,boot,arm,hand,s})
 }


 const ring=new T.Mesh(new T.RingGeometry(.56,.64,36),new T.MeshBasicMaterial({color:'#fff574',side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.033;root.add(ring);
 const shadow=new T.Mesh(new T.PlaneGeometry(1.96,1.58),new T.MeshBasicMaterial({map:glowMap,color:'#1c102b',transparent:true,opacity:.89,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.022;root.add(shadow);
 const marker=new T.Mesh(new T.OctahedronGeometry(.155),new T.MeshBasicMaterial({color:'#ffffc1'}));root.add(marker);
 const cast=new T.Mesh(new T.PlaneGeometry(1.25,3.4),new T.MeshBasicMaterial({map:glowMap,color:'#21163c',transparent:true,opacity:.66,depthWrite:false}));
 cast.rotation.order='YXZ';cast.rotation.x=-Math.PI/2;cast.rotation.y=.84;scene.add(cast);
 const cloth=material.clone();cloth.roughness=.59;cloth.metalness=.015;
 for(const part of [torso,...limbs.flatMap(t=>[t.leg,t.arm,t.hand,t.boot])])for(const m of part.children)if(m.material===material)m.material=cloth;
 return {root,limbs,torso,marker,ring,cast,cloth,phase:0,walking:0}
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
 if(!insideVenue&&settings.weather===1){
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
 for(let s of [-1,1])box(.46*s,2,0,.09,4,.1,'#273b59');
 for(let j=0;j<11;j++)box(0,.23+j*.37,0,1,.08,.12,'#ffc062')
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
 const obj=flush(),label=tag(obj);obj.traverse(m=>m.castShadow=false);
 label.position.y=t==='door'||t==='tunnel'?1:t==='gem'||t==='key'?.95:t==='exit'||t==='bank'?3.5:t==='roof'||t==='closet'?2.75:1.84;
 label.print(names[t]+(o.group?' '+o.group:''),'#ffe699');
 return {obj,label}
 }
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
 const interior=flush();
 const torch=new T.SpotLight(0xffefba,170,23,.64,.55,1.25);scene.add(torch,torch.target);
 const drops=new T.BufferGeometry(),particles=new Float32Array(2400);
 for(let i=0;i<particles.length;i++)particles[i]=R()*28-14;
 drops.setAttribute('position',new T.BufferAttribute(particles,3));
 const weather=new T.Points(drops,new T.PointsMaterial({size:settings.weather===3?.083:.045,color:0xe4f6ff,transparent:true,opacity:.78,depthWrite:false}));
 scene.add(weather);
 function decorate(player,objects,effects,clock,dt,round,rules){
 if(festival||hub||atlas)landmark.rotation.z=clock*.125;
 if(settings.place===9)landmark.position.set((clock*12)%(width+56)-37,0,-3);
 zone.visible=!!round.zone;zone.scale.set(round.zone/16,1,round.zone/16);
 signs.forEach((s,i)=>s.position.y=2.5+Math.sin(clock*2+i)*.14);
 for(const o of obstacles)if(o.bounds.max.y===6.35)o.group.position.x=.095*Math.sin(clock*1.5+o.bounds.min.x);
 const night=round.dark||round.black>0;
 sky.material.uniforms.dim.value=night?1:0;
 scene.fog.color.set(night?0x223051:rules.weather===2?0xc8bbbf:0xfaa389);
 scene.fog.density=round.event==='Туман'||rules.weather===2?.064:night?.034:.022;
 sun.intensity=round.black?.09:night?.35:2.58;rim.intensity=night?.53:1.05;scene.children[0].intensity=round.black?.36:night?.68:1.36;
 for(const l of scene.children)if(l.isPointLight)l.intensity=round.black?0:11;
 lit.color.set(round.black?'#68698c':'#ffffff');
 torch.visible=!!player.flash;torch.position.set(player.x/16,player.roof?7.5:1.5+level(player),player.y/16);
 torch.target.position.copy(torch.position).add(vec(10*Math.sin(player.face),-1,10*Math.cos(player.face)));
 weather.visible=!insideVenue&&(round.event==='Ливень'||rules.weather===1||rules.weather===3);
 if(weather.visible){
 weather.position.copy(focus);for(let i=1;i<particles.length;i+=3){
 particles[i]-=dt*(rules.weather===1?21:2.1);if(particles[i]<-14)particles[i]+=28
 }drops.attributes.position.needsUpdate=true
 }
 const room=objects[player.inside];interior.visible=room?.type==='door';
 if(interior.visible)interior.position.set(room.hx/16,level(room),room.hy/16);
 for(const v of props)if(v)v.obj.visible=false;
 for(const o of objects){
 if(split&&o.deck!==player.deck||o.taken||hub||themed&&o.type==='roof'&&Math.hypot(o.x-player.x,o.y-player.y)>148)continue;
 const d=Math.hypot(player.x-o.x,player.y-o.y);if(d>700)continue;
 const slot=large?(o.n%W%42+42*(Math.floor(o.n/W)%42)):o.id;
 const {obj,label}=props[slot*16+Object.keys(names).indexOf(o.type)]??=makeProp(o);
 const loot=o.type==='key'||o.type==='gem';
 obj.visible=true;obj.position.set(o.x/16,level(o)+(loot?1.45+Math.sin(clock*3)*.22:0),o.y/16);
 if(loot)obj.rotation.y=clock*2;
 if(o.type==='roof'){
 obj.position.x+=Math.sign(o.hx-o.x)*1.33;obj.rotation.y=Math.PI/2
 }
 if(rules.kind==='vault'&&loot)label.print('Сейф '+(round.sequence.indexOf(o.id)+1),round.sequence[round.sent]===o.id?'#8dffda':'#ffcf9e');
 label.visible=d<108||d<390&&(loot||o.type==='exit'||o.type==='bank');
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
 r.band=new T.Mesh(round,new T.MeshStandardMaterial());r.band.position.set(0,1.29,0);r.band.scale.set(.71,.145,.65);r.torso.add(r.band);
 r.body=[...r.root.children];r.extras=[null];
 box(0,.72,0,1.3,1.4,1.3,'#916045');for(let j of [.12,1.31])box(0,j,0,1.42,.15,1.42,'#cf935d');
 r.crate=flush(r.root);r.rides=[null];
 for(let j=1;j<=3;j++){
 const rad=[0,.34,.19,.095][j];
 for(let s of [-1,1])shape(cylinder,0,rad,.53*s,rad,.13,rad,'#1b2039',0,0,1.57);
 box(0,.16,0,.43,.105,1.45,j===3?'#76e8ce':'#ffac44');
 if(j!==3){box(0,.67,.58,.07,1.1,.09,dark);box(0,1.2,.58,.82,.07,.09,gold)}
 if(j===1){box(0,.45,-.32,.07,.67,.07,dark);box(0,.8,-.32,.37,.1,.37,'#152239')}
 r.rides.push(flush(r.root))
 }
 box(0,1.65,.37,.79,.145,.095,'#1c2645');r.extras.push(flush(r.torso));
 for(const s of [-1,1])shape(cone,s*.28,2.05,0,.17,.45,.17,'#ed8130',0,0,-s*.27);r.extras.push(flush(r.torso));
 for(const s of [-1,1])ball(s*.41,1.65,0,.14,.21,.18,'#91fffa');r.extras.push(flush(r.torso));
 r.light=new T.Mesh(cone,new T.MeshBasicMaterial({color:0xffe59d,transparent:true,opacity:.115,depthWrite:false}));
 scene.add(r.light);return r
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
 const ray=new T.Ray(),hit=new T.Vector3(),focus=new T.Vector3();let prevId=-1,ratio=0,pitch=.53,zoom=1;
 let quality=1,slowFrames=0,fastFrames=0,wasMenu;
 function draw({railway,all,player,marks,clock,dt,yaw,active,visible,seats,wide,inShade,menu,time,tilt,lean=0,round,rules,objects,effects,tints}){
 if(atlas){
 const place=player.deck&&player.y<528?9:atlas.index(player.x/48,player.y/48);
 current=atlas.sectors[place]||atlas.sectors[4];
 insideVenue=place===9||(!atlas.road(player.x/48,player.y/48)&&[4,6,7].includes(current.place));
 landmark.visible=place!==9;perimeter.visible=current.place!==9
 }
 const w=canvas.clientWidth,h=canvas.clientHeight;
 if(!h||!w)return;
 if(active&&dt>.045){slowFrames++;fastFrames=0}
 else if(active&&dt<.022){fastFrames++;slowFrames=0}
 if(slowFrames>=15){quality=Math.max(.62,quality-.16);slowFrames=0}
 if(fastFrames>=180){quality=Math.min(1,quality+.1);fastFrames=0}
 const pixel=Math.min(devicePixelRatio,1.55,1720/w)*(active?quality:1);
 if(ratio!==w/h||canvas.width!==Math.floor(w*pixel)){
 ratio=w/h;cam.aspect=ratio;cam.updateProjectionMatrix();renderer.setPixelRatio(pixel);renderer.setSize(w,h,false)
 }
 let k=1-Math.exp(-dt*16);
 banner.visible=!menu&&!hub&&!player.deck;
 if(menu!==wasMenu){sun.shadow.needsUpdate=true;renderer.shadowMap.needsUpdate=true;wasMenu=menu}
 for(const piece of borders)piece.mesh.visible=!(menu&&piece.side&&!piece.i);
 const portrait=ratio<1.03;
 const fov=menu?(portrait?55:44):player.scope?32:themed?60:53;
 if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}

 for(const p of all){
 const r=runners[p.id],q=r.root;
 r.light.visible=false;if(!visible(p)||p.x<0){q.visible=r.cast.visible=false;continue}
 if(p.auto){q.position.set(p.x/16,0,p.y/16);q.visible=r.cast.visible=false;continue}
 r.cast.visible=true;
 r.cloth.color.set(!menu&&inShade(p)?'#adbffd':'#ffffff');
 const hero=menu&&(p.id===0||p.id===2);
 const offset=portrait?0:Math.min(2.45,ratio*.81);
 const x=hero?cx-1.75+offset+(p.r?.704:-.644):p.x/16,z=hero?cz+7.85+(p.r?.17:-.06):p.y/16;
 q.visible=!(menu&&p.id!==0&&p.id!==2);
 if(!q.visible){r.cast.visible=false;continue}

 const dx=x-q.position.x,dz=z-q.position.z,len=Math.hypot(dx,dz);
 const snap=p.trip||p.lift||len>3||!active;q.visible=true;
 if(snap){q.position.set(x,0,z);q.rotation.y=hero?(p.r?-.69:.25)+Math.sin(clock*1.5+p.id)*.09:p.r?-.48:.56;r.walking=0}
 else{
 q.position.lerp(vec(x,0,z),k);
 if(len>.038){let da=Math.atan2(dx,dz)-q.rotation.y;q.rotation.y+=Math.atan2(Math.sin(da),Math.cos(da))*k}
 r.walking+=(Math.min(1,len*3)-r.walking)*k;r.phase+=len*k*2.23
 }
 q.position.y=level(p)+(p.trip?.52:0)+(p.roof?6.02-Math.abs(p.y/16-objects[p.inside].hy/16)*.54:p.jump?1.5*Math.sin(p.jump/.55*Math.PI):0);
 if(p.startRed&&r.converted!==!p.r){
 r.converted=!p.r;
 r.root.traverse(m=>{
 if(!m.geometry?.attributes.color||m.material!==material&&m.material!==r.cloth)return;
 const a=m.geometry.attributes.color;
 if(!m.original)m.original=a.array.slice();
 a.array.set(m.original);
 if(!p.r)for(let j=0;j<a.count;j++)if(a.getX(j)>.65&&a.getY(j)<.1&&a.getZ(j)<.05)a.setXYZ(j,.02,.17,.94);
 a.needsUpdate=true
 })
 }
 r.band.material.color.set(tints[p.tint]);r.extras.forEach((e,i)=>{if(e)e.visible=i===p.look});
 r.label.visible=active&&(p!==player||p.emote||p.carry>=0);
 if(r.label.visible)r.label.print((p.carry>=0?'◆ ':p.badge?'✦ ':'')+(p.emote&&(!p.privateCall||p.r===player.r)?p.emotion:p.name),p.r?'#ffada7':'#95e8ff');
 if(p.r&&!p.startRed)r.cloth.color.set('#ff6354');else if(p.camo)r.cloth.color.set('#5ba379');else if(!p.r&&p.startRed)r.cloth.color.set('#59abff');
 r.crate.visible=!!p.prop;r.rides.forEach((m,i)=>{if(m)m.visible=i===p.ride&&!p.prop});
 for(const m of r.body)if(m!==r.label)m.visible=!p.prop;
 if(p.prop&&p.r!==player.r)r.label.visible=false;
 if(p.ride)q.position.y+=.08;
 if(p.ride===1)for(const a of r.limbs)a.leg.rotation.x=-.77+.32*Math.sin(clock*9+a.s*1.6);

 r.light.visible=active&&p.flash>0;
 if(r.light.visible){
 r.light.position.copy(q.position).add(vec(Math.sin(p.face)*4,1,Math.cos(p.face)*4));r.light.rotation.order='YXZ';
 r.light.rotation.set(-Math.PI/2-.09,p.face,0);r.light.scale.set(2.65,8,2.65)
 }
 for(const {leg,arm,s,hand,boot} of r.limbs){
 const wave=Math.sin(r.phase)*s,run=r.walking;
 leg.rotation.x=wave*.77*run+(hero?s*.18:0)-(p.sneak?.52:0);
 boot.rotation.x=Math.max(0,-Math.cos(r.phase)*s)*.9*run+(p.sneak?.82:0);
 arm.rotation.x=-wave*.73*run-.075+(hero?s*.33:0);
 hand.rotation.x=-.14-.86*run-(hero?.66:0)
 }

 r.cast.position.set(q.position.x+.63,.024+level(p),q.position.z+.56);
 r.cast.material.opacity=inShade(p)?.16:.65;
 r.ring.material.color.set(p.hidden?'#64ffc0':'#fff373');
 r.torso.position.y=Math.abs(Math.sin(r.phase))*.064*r.walking+Math.sin(clock*3+p.id)*.015-(p.sneak?.19:0);
 r.torso.rotation.x=.09*r.walking+(p.sneak?.18:0);r.torso.rotation.y=hero?Math.sin(clock*1.5)*.08:Math.sin(r.phase)*.12*r.walking;r.ring.visible=active&&p===player;
 if(p.ride===3)r.torso.rotation.y=.63;
 if(p.dance){r.torso.rotation.z=Math.sin(clock*9)*.34;r.torso.position.y+=.14*Math.abs(Math.sin(clock*7));for(const a of r.limbs)a.arm.rotation.x=-2.6+Math.sin(clock*6)*.4}
 else r.torso.rotation.z=0;
 if(p.slide)r.torso.rotation.x=-.89;
 if(p.jump)for(const a of r.limbs){a.leg.rotation.x=a.s*.56;a.arm.rotation.z=a.s*1.13}
 else for(const a of r.limbs)a.arm.rotation.z=a.s*.09;
 r.marker.visible=!p.prop&&active&&(p===player||seats.includes(p.id));r.marker.material.color.set(p===player?'#fff052':'#faffff');r.marker.position.y=2.29+.07*Math.sin(clock*4);r.marker.rotation.y=clock*2;
 }
 if(active){
 const pos=runners[player.id].root.position;
 if(player.id!==prevId||focus.distanceTo(pos)>5)focus.copy(pos);
 if(player.auto||player.trip||player.lift)focus.copy(pos);else focus.lerp(pos,1-Math.exp(-dt*12));prevId=player.id;
 zoom+=((player.auto?1.56:wide?1.75:1)-zoom)*(1-Math.exp(-7*dt));pitch+=((player.auto?.51:themed?Math.max(.14,tilt-.13):tilt)-pitch)*k;
 const distance=6.85*zoom+(time>round.total-1.4?(time-round.total+1.4)*3:0);
 const back=Math.cos(pitch)*distance;
 cam.position.set(focus.x+Math.sin(yaw)*back+Math.cos(yaw)*(.73+lean*1.65),focus.y+1.55+Math.sin(pitch)*distance,focus.z+Math.cos(yaw)*back-Math.sin(yaw)*(.73+lean*1.65));
 cam.lookAt(focus.x-Math.sin(yaw)*2.4,focus.y+1.14,focus.z-Math.cos(yaw)*2.4);

 ray.origin.copy(pos);ray.origin.y+=1.13;ray.direction.subVectors(cam.position,ray.origin).normalize()
 }else{
 prevId=-1;
 if(menu){
 cam.position.set(cx-1.75+Math.sin(clock*.28)*.08,portrait?1.48:1.18,cz+7.85+(portrait?Math.max(4.2,2.95/ratio):Math.max(4.45,5.95/ratio)));
 cam.lookAt(cx-1.75,portrait?1.25:1.18,cz+7.85);
 }else{
 cam.position.set(cx+4,13,cz+19);cam.lookAt(cx,1,cz)
 }
 }

 decorate(player,objects,effects,clock,dt,round,rules);
 for(const o of obstacles){
 const blocked=active&&(o.bounds.distanceToPoint(cam.position)<3.55||o.bounds.distanceToPoint(cam.position)<1.7||ray.intersectBox(o.bounds,hit)&&hit.distanceTo(ray.origin)<cam.position.distanceTo(ray.origin));
 const cut=menu&&o.bounds.min.z>cz+4;
 o.group.visible=!cut&&!(interior.visible&&o.bounds.max.y===5.8&&o.bounds.containsPoint(interior.position));
 if(active&&o.bounds.distanceToPoint(cam.position)>66)o.group.visible=false;
 o.group.scale.y=blocked&&!player.roof?(o.bounds.max.y<1.6?.28:.085):1
 }
 for(let j=0;j<arrows.length;j++){
 let a=arrows[j],m=marks[j];a.visible=!!m&&(!split||Number(m.n>=W*H)===player.deck)&&(player.scan||m.t-time<6);
 if(m){a.position.set((m.n%W+.5)*3,.045+level(player),(Math.floor(m.n/W)%H+.5)*3);a.rotation.y=-m.angle;a.scale.setScalar(player.scan?1.4:Math.min(1,7-m.t+time))}
 }
 if(drawPlace){
 drawPlace(active?focus:vec(cx,0,cz),round,clock,objects[player.inside],railway,player,all,effects,visible);
 if(insideVenue&&active)cam.lookAt(focus.x-Math.sin(yaw)*2.4,focus.y+1.14,focus.z-Math.cos(yaw)*2.4);
 motes.visible=!insideVenue;
 }
 sky.visible=!insideVenue;scene.background=insideVenue?scene.fog.color:null;sky.position.copy(cam.position);motes.position.y=.19*Math.sin(clock);motes.position.x=.58*Math.cos(clock*.67);
 if(active&&themed){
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
 renderer.render(scene,cam)
 }
 draw.dispose=()=>{
 const resources=new Set();
 scene.traverse(part=>{
 if(part.isInstancedMesh)part.dispose();if(part.geometry)resources.add(part.geometry);
 if(part.material){resources.add(part.material);if(part.material.map)resources.add(part.material.map)}
 });
 for(const object of resources)object.dispose();
 sun.shadow.dispose();renderer.renderLists.dispose()
 };
 return draw
}
