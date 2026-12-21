import * as T from 'three';

// One worker per page, one simulation per active match. Keep input authoritative on the server.
export function startImpacts(){
 function fallback(){
 const script=document.createElement('script');script.async=true;script.src='physics70.min.js';
 document.head.append(script)
 }
 if(!window.Worker||location.protocol==='file:')return fallback();
 try{
 const worker=new Worker('physics70.min.js');
 let serial=0;const receivers=new Map();
 worker.onerror=()=>{worker.terminate();fallback()};
 worker.onmessage=({data})=>{
 if(data.error)return worker.onerror();
 if(data.draws){receivers.get(data.id)?.(data.draws);return}
 window.fall75=data.fall;window.roll75=data.roll;
 window.createDebris70=limit=>{
 let rows=[],until=-1,last=-1;
 const id=++serial;
 receivers.set(id,data=>rows=data);
 function frame(time,events,pos,stamp){
 const crashes=events.filter(e=>e.type==='crash').map(({id,x,y,deck})=>({id,x,y,deck,type:"crash"}));
 if(time<last){rows=[];until=-1;worker.postMessage({id,reset:true})}
 if(crashes.length)until=time+2.6;
 if(time>until){rows=[];return}
 if(time-last>=1/48||time<last){
 last=time;worker.postMessage({id,time,events:crashes,limit,pos:{x:pos.x,z:pos.z}})
 }
 for(const args of rows)stamp(...args)
 }
 frame.dispose=()=>{receivers.delete(id);worker.postMessage({id,reset:true})};
 return frame
 }
 }
 }catch{fallback()}
}

export function blocks({X,Z,atlas,cam,root,items,save,stamp,streetPart,onScreen,lights}){
 const props=[],drains=[],edge=[];
 const w=atlas.width*3,h=atlas.height*3;
 for(let j=0;j<3;j++)save('edge85'+j,46,streetPart('edge85'+j));
 const strip=new T.MeshLambertMaterial({color:0x888b82});
 for(const axis of [0,1])for(const end of [0,1]){
 const span=axis?h:w,side=end?1:-1,b=end?(axis?w:h):0;
 const mesh=new T.Mesh(new T.BoxGeometry(axis?20:span,.14,axis?span:20),strip);
 mesh.position.set(axis?b+side*10:w/2,-.09,axis?h/2:b+side*10);mesh.receiveShadow=true;root.add(mesh);
 const yaw=axis?-side*Math.PI/2:end?Math.PI:0;
 for(let i=0;i<Math.floor(span/11.64);i++){
 const u=7+11.64*i,v=b+side*(6.37+(i%4)*.66);
 edge.push({x:axis?v:u,z:axis?u:v,yaw,id:'edge85'+(i*i+axis+end+Math.floor(i/3))%3})
 }
 }
 for(const prefix of ['hydrant','relay','grove','bed','power','drain','rider','counter']){
 const n=['rider','counter'].includes(prefix)?2:['grove','bed'].includes(prefix)?6:3;
 for(let i=0;i<n;i++)save(prefix+'80'+i,16,streetPart(prefix+'80'+i))
 }
 for(const id of ['undergrowth0','undergrowth1','undergrowth2','service950','service951','service952','dash95','tow80','flyers80','winch85','cabin85'])save(id,12,streetPart(id));
 let k=0;
 for(const axis of [0,1])for(const center of axis?X:Z)for(let j=0;j<3;j++)for(const side of [-1,1]){
 k++;
 const yaw=(axis?Math.PI/2:0)+(side>0?Math.PI:0);
 const add=(id,d,r)=>{
 const u=9+(axis?87:123)*j+d,b=center+side*r;
 const x=axis?b:u,z=axis?u:b;
 if(atlas.garages.some(g=>Math.hypot(x-g.x,z-g.z)<10))return;
 if(!id.startsWith('drain')&&items.some(o=>o.id!=="curb"&&o.id!=="drain"&&(x-o.x)**2+(z-o.z)**2<2.56))return;
 const p={id,x,z,yaw,k};props.push(p);
 if(id.startsWith('drain'))drains.push(p)
 };

 add('drain80'+k%3,26,4.31);
 add('bed80'+k%6,24.5,5.1);
 add('grove80'+(k*5+j)%6,35,7.91);
 add('relay80'+(k+j)%3,42,7.89);
 add('flyers80',51,4.95);
 add('power80'+k%3,63,7.96);
 if(props.at(-1)?.k===k&&props.at(-1).id.startsWith('power'))props.at(-1).yaw=axis?0:Math.PI/2;
 add('bed80'+(k+2)%6,70,5.16);
 if(!axis){add('counter80'+k%2,81,7.97);add('grove80'+(k+3)%6,101,8)}
 }
 // One soft sprite batch for exhaust, condensation and drain vapour.
 const geo=new T.BufferGeometry(),points=new T.BufferAttribute(new Float32Array(96*3),3);
 geo.setAttribute('position',points);
 const fog=new T.Points(geo,new T.ShaderMaterial({
 transparent:true,depthWrite:false,
 vertexShader:`void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(178./max(1.,-p.z),2.,53.);}`,
 fragmentShader:`void main(){vec2 d=gl_PointCoord*2.-1.;float v=max(0.,1.-dot(d,d));gl_FragColor=vec4(.76,.81,.85,.15*v*v);}`
 }));
 fog.frustumCulled=false;root.add(fog);
 let used,time,pos,cold;
 function mist(x,y,z,count,h,dx=0,dz=0){
 if((pos.x-x)**2+(pos.z-z)**2>324)return;
 for(let i=0;i<count&&used<points.count;i++){
 const a=(time*1.23+i/count)%1;
 points.setXYZ(used++,x+a*(dx+.22*Math.sin(4*time+i)),y+a*h,z+a*(dz+.093*Math.cos(i+time)))
 }
 }
 function begin(p,t,snow,wet){
 time=t;pos=p;used=0;cold=snow;
 const reach=cam.userData.low75?35:cam.userData.light?58:83;
 if(Math.min(p.x,p.z,w-p.x,h-p.z)<reach)for(const o of edge){
 if((p.x-o.x)**2+(p.z-o.z)**2<reach*reach&&onScreen(o.x,8,o.z,15)){
 stamp(o.id,o.x,0,o.z,o.yaw);
 if((p.x-o.x)**2+(p.z-o.z)**2<(cam.userData.light?324:1156))stamp('service95'+o.id.slice(-1),o.x,0,o.z,o.yaw)
 }
 }
 const range=cam.userData.low75?11:cam.userData.light?23:36;
 for(const o of props){
 const {id,x,z,yaw,k}=o;
 if((x-p.x)**2+(z-p.z)**2>range*range||!onScreen(x,2,z,5))continue;
 if(id.startsWith('grove')&&(x-p.x)**2+(z-p.z)**2<(cam.userData.low75?81:324)){
 stamp('tree'+k%3,x,0,z,yaw,.87+.043*(k%5));
 if(!cam.userData.low75)stamp('undergrowth'+k%3,x,.018,z,yaw);
 continue
 }
 if(!id.startsWith('drain')&&id!=='flyers80')lights.shadow(x,z,yaw);
 if(id==='flyers80'){
 const gust=Math.sin(.91*t+k);
 stamp(id,x+.68*gust,.08+.11*gust**6,z+.28*Math.cos(t),gust,1,.31*gust)
 }else stamp(id,x,.026,z,yaw);
 if(id.startsWith('drain')&&(cold||wet))mist(x,.09,z,7,1.44,.4)
 }
 }
 function vehicle(c,age,crew){
 const {x,z,yaw,model}=c,s=Math.sin(yaw),a=Math.cos(yaw);
 if(c.hp===0){
 if(age>17&&age<=24){
 const heading=c.towYaw??yaw,tx=Math.sin(heading),tz=Math.cos(heading);
 const offset=5.56+Math.max(0,19.3-age)**2*2.4-3.49*T.MathUtils.smoothstep(age,19.3,21.4);
 stamp('tow80',x+tx*offset,.02,z+tz*offset,heading);
 stamp('winch85',x+tx*offset,.02,z+tz*offset,heading)
 }
 return
 }
 if(c.driver==null&&!c.v&&!crew)return;
 if(cold||Math.abs(c.v)<2)mist(x-2.32*s,.33,z-2.32*a,4,.51,-s,-a);
 if((pos.x-x)**2+(pos.z-z)**2>225)return;
 if(c.driver!=null&&model!==6&&nearDash95())stamp('dash95',x+s*.66,[.91,.82,.94,1.02,1.06,.78][model],z+a*.66,yaw);
 function nearDash95(){return (pos.x-x)**2+(pos.z-z)**2<64}
 if(c.driver!=null&&model!==6)stamp('cabin85',x,[.57,.61,.64,.71,.73,.48][model],z,yaw,model===1?.9:1);
 for(let j=0;j<Math.min(4,crew||1);j++){
 const side=j%2?.39:-.39,d=(model===6?.97:.21)-(j>1?.85:0);
 stamp('rider80'+j%2,x+a*side+s*d,[.76,.78,.8,.92,.92,.615,1.18][model],z+a*d-s*side,yaw,model===5?.86:1)
 }
 }
 function avoid(axis,u,b){
 for(const o of drains){
 const across=b-(axis?o.x:o.z);
 if(Math.abs(across)>2.2)continue;
 const du=Math.abs(u-(axis?o.z:o.x));
 if(du<3.5)return Math.sign(across||1)*.58*(1+Math.cos(du*.898))*.5
 }
 return 0
 }
 return {begin,vehicle,avoid,breath(x,z,yaw,h){
 if(cold)mist(x+.21*Math.sin(yaw),h,z+.21*Math.cos(yaw),3,.24,.37*Math.sin(yaw),.37*Math.cos(yaw))
 },end(){fog.visible=used>0;geo.setDrawRange(0,used);points.needsUpdate=true}}
}
