import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

window.makeWorld=function(canvas,terrain,layout){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(53,1,.12,170);
 const vec=(x,y,z)=>new T.Vector3(x,y,z);
 scene.fog=new T.FogExp2(0xffb08d,.021);
 scene.add(new T.HemisphereLight(0xdce1ff,0xc598ff,1.45));
 const sun=new T.DirectionalLight(0xffdb99,2.25);
 sun.position.set(-9,10,-8);scene.add(sun);
 const sky=new T.Mesh(new T.SphereGeometry(125,32,20),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 v;
 void main(){
 vec3 d=normalize(v);float t=max(0.,d.y);
 vec3 sky=mix(vec3(1.,.54,.27),vec3(.34,.24,.54),smoothstep(0.,.36,t));
 sky=mix(sky,vec3(.055,.12,.34),smoothstep(.21,.82,t));
 float s=distance(d,normalize(vec3(-.54,.231,-1.)));
 sky+=vec3(1.,.57,.18)*(.44*exp(-4.*s)+.95*(1.-smoothstep(.055,.058,s)));
 gl_FragColor=vec4(sky,1.);
 #include <colorspace_fragment>
 }`}));
 scene.add(sky);
 let seed=347;function R(){return (seed=seed*16807%2147483647)/2147483647}
 const pick=a=>a[Math.floor(R()*a.length)];
 const cube=new T.BoxGeometry(),orb=new T.DodecahedronGeometry(1,0),round=new RoundedBoxGeometry(1,1,1,2,.16),cone=new T.ConeGeometry(1,1,9),cylinder=new T.CylinderGeometry(1,1,1,10);
 const material=new T.MeshLambertMaterial({vertexColors:true,flatShading:true}),lit=new T.MeshBasicMaterial({vertexColors:true});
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
 batch.forEach((list,i)=>{if(!list.length)return;const mesh=new T.Mesh(mergeGeometries(list),i?lit:material);group.add(mesh);list.length=0});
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
 const wood='#673e39',dark='#373049',gold='#ffbe46';
 // Дальний план и границы двора
 box(28,-.5,16,180,.85,160,'#548558');
 for(let i=0;i<52;i++){
 const a=i*2.4,x=28+Math.cos(a)*(44+R()*16),z=16+Math.sin(a)*(36+R()*17),h=5+R()*16;
 ball(x,-4,z,12,h,12,'#635a79');
 if(i%2)continue;
 let color=pick(['#95718a','#cc8b73','#797599','#aa7266']);
 box(x,h*.38,z,7,h*.76,6,color);
 box(x,h*.76,z,7.4,.4,6.4,dark);
 for(let m=1;m<h*.76-1;m+=2)for(let j=-2;j<=2;j+=2)for(const side of [-1,1])
 box(x+j,m,z+3.03*side,1,.9,.06,R()<.6?'#ffc574':'#4e4d71',0,0,0,true)
 }
 flush();
 for(const side of [0,1]){
 for(let i=0;i<2;i++){
 let len=i?33:57,pos=side?(i?57:33):0;
 for(let u=0;u<len;u+=3){
 const x=i?pos:u+1.5,z=i?u+1.5:pos;
 box(x,.5,z,i?.2:3,1,i?3:.2,'#a57156');box(x,1,z,i?.34:3,.14,i?3:.34,'#75413c');
 box(i?x:x-1.45,.63,i?z-1.45:z,.33,1.26,.33,wood);
 flush();for(let k=0;k<2;k++){
 let xx=x+(i?(side?1:-1)*(3+R()*5):R()*3-1.5),zz=z+(i?R()*3-1.5:(side?1:-1)*(3+R()*5)),h=2+R()*4;
 shape(cylinder,xx,1,zz,.2,2,.2,wood);
 for(let j=0;j<3;j++)shape(cone,xx,h*(.48+j*.22),zz,h*(.47-j*.08),h*.7,h*(.47-j*.08),pine[j]);obstacle(xx,zz,h*.43,h*.43,h*1.3)
 }
 }
 }}
 flush();
 const groundTex=new T.CanvasTexture(terrain);groundTex.colorSpace=T.SRGBColorSpace;groundTex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const ground=new T.Mesh(new T.PlaneGeometry(57,33),new T.MeshBasicMaterial({map:groundTex}));
 ground.rotation.x=-Math.PI/2;ground.position.set(28.5,0,16.5);scene.add(ground);
 for(let n=0;n<layout.length;n++){
 const x=(n%19+.5)*3,z=(Math.floor(n/19)+.5)*3,t=layout[n];
 if(t==='H'&&layout[n-1]!=='H'&&layout[n-19]!=='H'){
 const a=x+3,b=z+1.5,blue=(a>28)!=(b>16),roof=blue?'#36547b':'#ac403a',trim=blue?'#4e7992':'#dc6340',wall=blue?'#e2a05e':'#f6cb8e';
 box(a,1.97,b,8.7,3.94,5.7,wall);box(a,.27,b,8.84,.54,5.84,'#846269');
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
 box(a,5.89,b,9.6,.23,.34,trim);box(a+2.6,5.74,b+.74,.92,2,.88,'#804446');box(a+2.6,6.76,b+.74,1.12,.26,1.06,'#582e39');
 obstacle(a,b,4.65,3.2,5.8)
 }else if(t==='T'){
 shape(cylinder,x,1.55,z,.32,3.1,.32,wood);
 for(let j=0;j<5;j++){
 let a=j*1.57;ball(x+Math.cos(a)*.84,3.05+R()*.8,z+Math.sin(a)*.84,1.52,1.65,1.46,leaf[j%4],0,a);
 }
 ball(x,4.82,z,1.7,1.43,1.7,pick(['#a6b643','#73ad48','#ec9741']));
 obstacle(x,z,2,2,6)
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

 for(let i=0;i<900;i++){
 const x=R()*57,z=R()*33;
 if((Math.abs(x-28.5)<3&&Math.abs(z-16.5)<2)||layout[Math.floor(z/3)*19+Math.floor(x/3)]!=='.'||terrain.getContext('2d').getImageData(Math.floor(x*32),Math.floor(z*32),1,1).data[0]>150)continue;
 shape(cone,x,.11,z,.08,.22,.09,pick(grass),0,0,R()-.5);
 if(i%4===1)ball(x,.24,z,.11,.11,.11,pick(['#ffe567','#ffbfc4','#fff6a2']));
 }
 for(const sx of [-1,1]){
 let x=28.5+sx*2.5;
 shape(cylinder,x,1.85,15.33,.074,3.7,.074,dark);
 box(x,3.75,15.33,.46,.62,.46,'#ffe674',0,0,0,true);
 shape(cone,x,4.21,15.33,.49,.38,.49,wood);glow(x,3.7,15.33,3,0xffaa43,.7);
 for(let j=0;j<8;j++){
 let step=j*.3125;
 box(28.5+sx*step,3.45+.045*step*step,15.33,.34,.025,.04,wood,0,0,sx*.09*step);
 ball(28.5+sx*step,3.35+.045*step*step,15.33,.08,.11,.08,j%2?'#fffba2':'#ff9547',0,0,0,true)
 }
 }
 // Фонари на границе площадки
 for(const z of [1,32])for(let x of [9,22,35,48]){
 shape(cylinder,x,1.64,z,.08,3.28,.08,dark);
 box(x,3.35,z,.46,.65,.46,'#fff7ae',0,0,0,true);shape(cone,x,3.85,z,.48,.4,.48,wood);glow(x,3.35,z,3,0xffbd5d,.66)
 }
 flush();
 const sign=document.createElement('canvas');sign.width=256;sign.height=76;
 const ink=sign.getContext('2d');ink.fillStyle='#152944';ink.fillRect(0,0,256,76);ink.strokeStyle='#69d4ff';ink.lineWidth=6;ink.strokeRect(4,4,248,68);ink.font='900 52px Arial';ink.textAlign='center';ink.fillStyle='#fff';ink.fillText('ШТАБ',128,57);
 const signMap=new T.CanvasTexture(sign);signMap.colorSpace=T.SRGBColorSpace;
 const banner=new T.Sprite(new T.SpriteMaterial({map:signMap,depthWrite:false}));banner.scale.set(2.65,.79,1);banner.position.set(28.5,2.85,15.33);scene.add(banner);
 function runner(i){
 let root=new T.Group();scene.add(root);
 const red=i>1,shirt=red?'#e03029':'#1552d9',cap=red?'#ff4931':'#2974ff',pants='#242345',skin='#ffb07a',shoe='#211f34';
 const torso=new T.Group();root.add(torso);
 const rounded=(...a)=>shape(round,...a);
 rounded(0,.9,0,.59,.73,.43,shirt);
 rounded(0,1.47,.015,.65,.61,.58,skin);
 rounded(0,1.59,-.07,.69,.5,.54,'#442c38');
 rounded(0,1.74,0,.75,.28,.72,cap);
 rounded(0,1.66,.36,.69,.088,.37,shirt);
 rounded(0,1.16,0,.69,.16,.56,red?'#ffb721':'#89ebff');
 rounded(0,.87,-.27,.47,.53,.24,red?'#8d243c':'#24357c');
 rounded(0,.81,-.408,.37,.23,.07,cap);
 box(0,.86,-.452,.25,.042,.02,'#fff9d6');
 if(red){rounded(-.32,1.65,-.26,.22,.17,.28,shirt);rounded(-.4,1.49,-.34,.14,.35,.1,cap,0,0,-.42)}
 else box(0,1.765,.36,.13,.13,.025,gold,0,0,.79,true);
 for(let s of [-1,1]){
 box(s*.146,1.44,.315,.073,.124,.026,'#321d2b');
 rounded(s*.33,1.41,.01,.1,.16,.13,skin);
 }
 flush(torso);
 const limbs=[];
 for(let s of [-1,1]){
 rounded(0,-.235,0,.225,.49,.265,pants);
 rounded(0,-.48,.05,.264,.19,.407,shoe);rounded(0,-.56,.06,.28,.081,.415,'#fff6da');
 const leg=flush(root);leg.position.set(s*.16,.61,0);
 rounded(0,-.18,0,.215,.45,.28,shirt);rounded(0,-.433,.05,.209,.21,.24,skin);
 const arm=flush(torso);arm.position.set(s*.39,1.11,0);limbs.push({leg,arm,s})
 }
 const ring=new T.Mesh(new T.RingGeometry(.56,.64,36),new T.MeshBasicMaterial({color:'#fff574',side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.033;root.add(ring);
 const shadow=new T.Mesh(new T.PlaneGeometry(1.96,1.58),new T.MeshBasicMaterial({map:glowMap,color:'#1c102b',transparent:true,opacity:.89,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.022;root.add(shadow);
 const marker=new T.Mesh(new T.OctahedronGeometry(.155),new T.MeshBasicMaterial({color:'#ffffc1'}));root.add(marker);
 const cast=new T.Mesh(new T.PlaneGeometry(1.25,3.4),new T.MeshBasicMaterial({map:glowMap,color:'#21163c',transparent:true,opacity:.66,depthWrite:false}));
 cast.rotation.order='YXZ';cast.rotation.x=-Math.PI/2;cast.rotation.y=.84;scene.add(cast);
 const cloth=material.clone();
 for(const part of [torso,...limbs.flatMap(t=>[t.leg,t.arm])])for(const m of part.children)if(m.material===material)m.material=cloth;
 return {root,limbs,torso,marker,ring,cast,cloth,phase:0,walking:0}
 }
 const runners=[0,1,2,3,4].map(runner);
 const arrows=Array.from({length:44},()=>{
 box(0,0,0,1.14,.016,.12,'#ffffe6',0,0,0,true);
 for(let s of [-1,1])box(.37,0,s*.17,.61,.016,.135,'#ffffe6',0,s*.7,0,true);
 return flush()
 });
 const dust=new T.BufferGeometry(),dots=[];
 for(let i=0;i<205;i++)dots.push(R()*57,R()*3.2+.25,R()*33);
 dust.setAttribute('position',new T.Float32BufferAttribute(dots,3));
 const motes=new T.Points(dust,new T.PointsMaterial({color:'#ffed9a',size:.065,transparent:true,opacity:.83,depthWrite:false}));scene.add(motes);
 const ray=new T.Ray(),hit=new T.Vector3(),focus=new T.Vector3();let prevId=-1,ratio=0;
 function draw({all,player,marks,clock,dt,yaw,active,visible,seats,wide,inShade,menu,time}){
 const w=canvas.clientWidth,h=canvas.clientHeight;
 if(!h||!w)return;
 const pixel=Math.min(devicePixelRatio,1.65,1550/w);
 if(ratio!==w/h||canvas.width!==Math.floor(w*pixel)){
 ratio=w/h;cam.aspect=ratio;cam.updateProjectionMatrix();renderer.setPixelRatio(pixel);renderer.setSize(w,h,false)
 }
 let k=1-Math.exp(-dt*16);
 for(const p of all){
 const r=runners[p.id],q=r.root;
 if(!visible(p)){q.visible=r.cast.visible=false;continue}
 r.cast.visible=true;
 r.cloth.color.set(inShade(p)?'#a9b2e5':'#ffffff');
 const x=menu&&p.id===2?25.1:p.x/16,z=menu&&p.id===2?21.84:p.y/16;
 const dx=x-q.position.x,dz=z-q.position.z,len=Math.hypot(dx,dz);
 const snap=!q.visible||len>3||!active;q.visible=true;
 if(snap){q.position.set(x,0,z);q.rotation.y=p.r?-.48:.56;r.walking=0}
 else{
 q.position.lerp(vec(x,0,z),k);
 if(len>.038){let da=Math.atan2(dx,dz)-q.rotation.y;q.rotation.y+=Math.atan2(Math.sin(da),Math.cos(da))*k}
 r.walking+=(Math.min(1,len*3)-r.walking)*k;r.phase+=len*k*2.23
 }
 for(const {leg,arm,s} of r.limbs){
 leg.rotation.x=Math.sin(r.phase)*s*.81*r.walking;
 arm.rotation.x=-leg.rotation.x*.86-.09
 }
 r.cast.position.set(q.position.x+.63,.024,q.position.z+.56);
 r.cast.material.opacity=inShade(p)?.16:.65;
 r.ring.material.color.set(p.hidden?'#64ffc0':'#fff373');
 r.torso.position.y=Math.abs(Math.sin(r.phase))*.064*r.walking+Math.sin(clock*3+p.id)*.015-(p.sneak?.19:0);
 r.torso.rotation.x=.12*r.walking+(p.sneak?.23:0);r.ring.visible=active&&p===player;
 r.marker.visible=active&&(p===player||seats.includes(p.id));r.marker.material.color.set(p===player?'#fff052':'#faffff');r.marker.position.y=2.29+.07*Math.sin(clock*4);r.marker.rotation.y=clock*2;
 }
 if(active){
 const pos=runners[player.id].root.position;
 if(player.id!==prevId||focus.distanceTo(pos)>5)focus.copy(pos);
 focus.lerp(pos,1-Math.exp(-dt*12));prevId=player.id;
 const factor=wide?1.72:1,back=8.1*factor;
 cam.position.set(focus.x+Math.sin(yaw)*back,6.05*factor,focus.z+Math.cos(yaw)*back);
 cam.lookAt(focus.x-Math.sin(yaw)*2,.9,focus.z-Math.cos(yaw)*2);
 ray.origin.copy(pos);ray.origin.y=1.13;ray.direction.subVectors(cam.position,ray.origin).normalize()
 }else{
 prevId=-1;
 cam.position.set(30.6+Math.sin(clock*.13)*.7,6.05,30.4);
 cam.lookAt(27.4,3.25,16.5);
 }
 for(const o of obstacles){
 const blocked=active&&(o.bounds.distanceToPoint(cam.position)<1.7||ray.intersectBox(o.bounds,hit)&&hit.distanceTo(ray.origin)<cam.position.distanceTo(ray.origin));
 o.group.scale.y=blocked?.085:1
 }
 for(let j=0;j<arrows.length;j++){
 let a=arrows[j],m=marks[j];a.visible=!!m;
 if(m){a.position.set((m.n%19+.5)*3,.045,(Math.floor(m.n/19)+.5)*3);a.rotation.y=-m.angle;a.scale.setScalar(Math.min(1,7-m.t+time))}
 }
 sky.position.copy(cam.position);motes.position.y=.19*Math.sin(clock);motes.position.x=.58*Math.cos(clock*.67);
 renderer.render(scene,cam)
 }
 return draw
}

