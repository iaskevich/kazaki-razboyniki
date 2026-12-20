import * as T from 'three';
import {frontage} from './fronts.js';

import {breeze} from './atmosphere.js';
// Needle clusters drawn once on a small alpha-tested branch card.
// Each diamond runs from the branch base (0,0) towards its tip (1,1).
function fir(mesh){
 const c=document.createElement('canvas');c.width=c.height=192;
 const g=c.getContext('2d');
 g.lineCap='round';g.translate(0,192);g.rotate(-Math.PI/4);
 function line(x,y,a,b,r,color){
 g.strokeStyle=color;g.lineWidth=r;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()
 }
 line(0,0,269,0,7,'#7a8662');
 for(let i=1;i<66;i++){
 const x=i*4;
 for(let s=-1;s<=1;s+=2){
 const y=s*Math.min(x,266-x)*(.49+.29*Math.cos(i*7+s));
 const u=x+Math.abs(y)*.36;
 line(x,0,u,y,4,'#839573');
 for(let j=1;j<21;j++){
 const t=j/21,a=x+t*(u-x),b=y*t;
 line(a,b,a+17*(1-t*.47),b+(j%2?1:-1)*7,2.3,j%3?'#dcf7da':'#9ec397')
 }
 }
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const geo=mesh.geometry,uv=[];
 for(let i=0;i<geo.attributes.position.count;i++){
 const p=geo.attributes.panel;
 if(p.getX(i)<36)uv.push(.5,.5);else uv.push(p.getY(i),p.getZ(i))
 }
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 mesh.material=new T.MeshLambertMaterial({vertexColors:true,map,alphaTest:.33});
 mesh.material.onBeforeCompile=s=>breeze(s);
 return mesh
}


export function boulevard({atlas,cam,save,stamp,lights,onScreen}){
 const part=frontage('street');
 for(const key of ['bus','medic','bird','wings','cat','dog','basin','hedge','spruce']){
 const m=part(key+'65');if(key==='spruce')fir(m);
 save(key+'65',key==='bird'||key==='wings'?64:24,m)
 }
 const tint=new T.MeshBasicMaterial({color:0xb8edff,transparent:true,opacity:.64,depthWrite:false});
 save('water65',240,new T.Mesh(new T.OctahedronGeometry(.036),tint));
 for(const [name,color] of [['walk65',0x52f8a7],['wait65',0xff4436],['blue65',0x319cff],['hail65',0xffd25a]]){
 const mesh=new T.Mesh(new T.BoxGeometry(.28,.184,.28),new T.MeshBasicMaterial({color}));
 save(name,64,mesh)
 }
 const flocks=atlas.shelters.map(s=>({...s,start:-10}));

 const garden=atlas.garden,pool=atlas.pool,waveTime={value:0};
 if(pool){
 save('pool70',1,new T.Mesh(new T.CylinderGeometry(3.84,4,.72,36),new T.MeshStandardMaterial({color:0x647f85})));
 const water=new T.MeshStandardMaterial({color:0x318c98,metalness:.24,roughness:.21});
 water.onBeforeCompile=s=>{
 s.uniforms.phase70=waveTime;
 s.vertexShader='varying vec2 sheet70;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsheet70=position.xz;');
 s.fragmentShader='uniform float phase70; varying vec2 sheet70;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
 vec2 uv=sheet70;
 vec2 tile=abs(fract(uv*3.+.5)-.5);
 float grout=smoothstep(.468,.496,max(tile.x,tile.y));
 float wave=sin(uv.x*9.+sin(uv.y*6.+phase70)+phase70)*cos(uv.y*12.-phase70);
 wave=.49*wave+.32*sin(dot(uv,vec2(14.,7.))+phase70*1.81)+.19*cos(uv.x*35.-uv.y*14.-phase70*2.8);
 vec2 refracted=uv+vec2(wave,sin(uv.y*6.-phase70))*.041;
 tile=abs(fract(refracted*2.8+.5)-.5);
 grout=smoothstep(.452,.487,max(tile.x,tile.y));
 float caustic=1.-smoothstep(.01,.19,abs(sin(refracted.x*9.+phase70)+cos(refracted.y*9.2-phase70)));
 outgoingLight+=vec3(.018,.095,.091)*(caustic*.4+grout*.58);
 outgoingLight*=1.-.28*smoothstep(3.06,3.7,length(uv));
 float fres=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
 outgoingLight*=.78+.19*wave+.08*grout;
 outgoingLight+=vec3(.39,.65,.77)*(fres*(.88+wave*.65)+.63*pow(max(0.,wave),5.))*(.23+min(1.,length(outgoingLight)));
 outgoingLight+=.14*smoothstep(3.51,3.7,length(uv));
 #include <opaque_fragment>`)
 };
 save('surface70',1,new T.Mesh(new T.CylinderGeometry(3.78,3.78,.034,36),water));
 save('rings70',4,new T.Mesh(new T.RingGeometry(.95,1,28),new T.MeshBasicMaterial({color:0xb7f8fd,side:T.DoubleSide,transparent:true,opacity:.42})))
 }
 if(garden)flocks.push({...garden,id:15});
 const near=(x,z,d)=>Math.abs(cam.position.x-x)<d&&Math.abs(cam.position.z-z)<d&&onScreen(x,2,z,6);
 return (pos,match,player,hazards)=>{
 const t=match.transit,low=cam.userData.light;
 if(pool&&near(pool.x,pool.z,51)){
 waveTime.value=t;
 stamp('pool70',pool.x,.36,pool.z);
 stamp('surface70',pool.x,.744,pool.z);
 for(let i=0;i<4;i++){
 const swim=player.swim70&&Math.hypot(player.x/16-pool.x,player.y/16-pool.z)<2.75;
 stamp('rings70',swim?player.x/16:pool.x, .768,swim?player.y/16:pool.z,0,(.01+(t*.61+i*.25)%1)*(swim?.93:3.36),-Math.PI/2)
 }
 }
 if(garden&&near(garden.x,garden.z,low?31:46)){
 const {x,z}=garden;
 stamp('basin65',x,0,z,0,.86);
 const count=low?7:16;
 for(let j=0;j<count;j++)for(let k=0;k<12;k++){
 const a=6.283*j/count,age=(t*1.17+k/12+j*.37)%1;
 const radius=.12+age*1.24,h=1.52+age*2.69-3.89*age*age;
 stamp('water65',x+Math.sin(a)*radius,h,z+Math.cos(a)*radius,a,.72+.57*age);
 if(age>.83)stamp('water65',x+Math.sin(a)*1.42,.32+.208*Math.sin((age-.83)*18),z+Math.cos(a)*1.42,a,.75)
 }
 }
 for(const f of flocks){
 const x=f.x+(f.id===15?3.34:2.4),z=f.z-1.7;
 if(!near(x,z,low?20:35))continue;
 const sign=f.id%2?1:-1;
 const pace=t*.28+f.id*2,pet=x+Math.sin(pace)*(f.id===15?1.23:5);
 if(hazards.some(h=>h.contact&&(h.x-pet)**2+(h.z-z-.82)**2<18))f.flee85=t;
 const flight=T.MathUtils.clamp((t-(f.flee85??-10))/3,0,1);
 const safeZ=z+.82+sign*1.7*Math.sin(Math.sqrt(flight)*Math.PI);
 stamp(f.id%2?'cat65':'dog65',pet,.032*Math.abs(Math.sin(12*pace)),safeZ,Math.cos(pace)>0?1.57:-1.57,sign>0?.94:1.15);
 lights.shadow(pet,safeZ,0);
 if((t-f.start>5||t<f.start)&&(Math.hypot(x-pos.x,z-pos.z)<3.2||
 hazards.some(h=>h.contact&&Math.hypot(h.x-x,h.z-z)<5.5)))f.start=t;
 for(let k=0;k<(low?3:6);k++){
 const angle=f.id+2.4*k,u=T.MathUtils.clamp((t-f.start-k*.043)/4.35,0,1);
 const arc=Math.sin(u*Math.PI),lift=(3.35+.21*k)*Math.sqrt(arc);
 const dx=x+Math.cos(angle+u*6.283)*(.96+arc*4.8),dz=z+Math.sin(angle+u*6.283)*(.83+arc*4.4);
 const yaw=angle+u*6.28;
 stamp('bird65',dx,lift+.027,dz,yaw);
 if(lift>.04)stamp('wings65',dx,lift+.19,dz,yaw,1,Math.sin(t*32+k)*1.04)
 }
 }
 for(let row=0;row<4;row++)for(let offset=0;offset<=26;offset+=26){
 const bus=atlas.bus(row,t,offset);
 if(!near(bus.x,bus.z,low?43:63))continue;
 stamp('bus65',bus.x,0,bus.z,bus.yaw);
 if(near(bus.x,bus.z,low?12:25))stamp('bus90',bus.x,0,bus.z,bus.yaw);
 if(bus.open)stamp('walk65',bus.x,2.61,bus.z+1.14,0,.66);
 lights.shadow(bus.x,bus.z,bus.yaw);
 if(bus.v>2)hazards.push({x:bus.x,z:bus.z,radius:5,contact:true})
 }
 for(const cab of match.cabs||[]){
 const car=atlas.taxi(cab,t);
 if(!near(car.x,car.z,48))continue;
 stamp('car1',car.x,0,car.z,car.yaw);
 stamp('hail65',car.x,1.75,car.z,car.yaw);
 lights.car({...car,model:1,hp:100})
 }
 for(const s of atlas.shelters)if(near(s.x,s.z,low?24:38)){
 stamp('hedge65',s.x+3.9,0,s.z-.41);
 if(Math.hypot(s.x+5.23-cam.position.x,s.z-.38-cam.position.z)>2.12)
 stamp('spruce65',s.x+5.23,0,s.z-.38,0,.85)
 }
 }
}
