import * as T from 'three';

// Keep wheel hubs, silhouette, glass and lamp faces. Cull small trim by projected size.
export function trafficLevels(templates,root,model,source){
 const g=source.geometry,{position:p,surface}=g.attributes,idx=g.index.array;
 const levels=[[],[],[]],a=new T.Vector3(),b=a.clone(),c=a.clone();
 for(let i=0;i<idx.length;i+=3){
 const j=idx[i],k=idx[i+1],l=idx[i+2],kind=surface.getX(j);
 a.fromBufferAttribute(p,j);b.fromBufferAttribute(p,k);c.fromBufferAttribute(p,l);
 const area=b.sub(a).cross(c.sub(a)).length();
 const essential=kind===1||kind===2||kind===5||area>.056;
 for(let n=0;n<3;n++)if(essential||area>[.001,.012,.034][n])levels[n].push(j,k,l)
 }
 for(let n=0;n<3;n++){
 const geo=new T.BufferGeometry();
 for(const [name,attr] of Object.entries(g.attributes))geo.setAttribute(name,attr);
 geo.setIndex(levels[n]);
 const mesh=new T.InstancedMesh(geo,source.material,40);
 mesh.frustumCulled=false;mesh.receiveShadow=n===0;mesh.count=0;
 root.add(mesh);templates.set('lod'+n+model,[mesh])
 }
}

export function responseScene({atlas,save,stamp,part,cam,onScreen,lights,pedestrian}){
 for(const id of ['engine90','patrol90','repair90','span90','access95','crane90','jib104','swing90','bus90','fence900','fence901','fence902'])save(id,12,part(id));
 for(const [name,color] of [['fire90',0xff6b19],['gold90',0xffce55],['red90',0xff182e],['spray90',0xbadeea]]){
 const mesh=new T.Mesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color}));
 if(name==='fire90')mesh.geometry.scale(.53,1.63,.48);
 save(name,64,mesh)
 }
 const spots=[],staff=new Map(),busRiders=new Map();
 const beamGeo=new T.ConeGeometry(1.14,8,8,1,true);
 beamGeo.rotateX(-Math.PI/2);beamGeo.translate(0,.67,4);
 const beamMat=new T.ShaderMaterial({
 transparent:true,blending:T.AdditiveBlending,depthWrite:false,
 vertexShader:`varying float dist;
 void main(){dist=position.z/8.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
 fragmentShader:`varying float dist;
 void main(){gl_FragColor=vec4(.94,.91,.75,.057*(1.-dist)*(1.-dist));}`
 });
 save('beam90',14,new T.Mesh(beamGeo,beamMat));
 for(const s of atlas.sectors){
 if(s.place===6)spots.push(['crane90',s.x*3+12,s.y*3+10,0]);
 if(s.place===2||s.place===0){
 for(let i=2*s.w+3;i<s.w*(s.h-2);i++){
 if(i%s.w<3||i%s.w>s.w-4||![0,1,-1,s.w,-s.w].every(j=>s.data[i+j]==='.'))continue;
 spots.push(['swing90',(s.x+i%s.w+.5)*3,(s.y+Math.floor(i/s.w)+.5)*3,.23]);break
 }
 }
 }
 for(const {x,z} of atlas.bridges95){
 for(const side of [-1,1]){
 const yaw=side===1?0:Math.PI;
 spots.push(['span90',x+side*5.26,z,yaw],['access95',x+side*6.2,z+4.32*side,yaw])
 }
 }
 return (match,pos,hazards)=>{
 const t=match.transit,low=cam.userData.low75;
 for(const [id,x,z,angle] of spots){
 const crane=id==='crane90',reach=crane?78:low?25:49;
 if((x-pos.x)**2+(z-pos.z)**2<reach*reach&&onScreen(x,crane?9:3,z,crane?16:9)){
 stamp(id,x,0,z,angle);
 if(crane)stamp('jib104',x,0,z,1.36*Math.sin(Math.min(55,t%110)*Math.PI/13.75))
 }
 }
 for(let row=0;row<4;row++)for(const offset of [0,26]){
 const bus=atlas.bus(row,t,offset);
 if(!bus.open||bus.yaw<0||(pos.x-bus.x)**2+(pos.z-bus.z)**2>(low?100:441))continue;
 const key=row*2+offset/26;
 if(!busRiders.has(key))busRiders.set(key,{run:0,turn:0});
 const r=busRiders.get(key),f=T.MathUtils.clamp((bus.eta-20)/2,0,1);
 r.walking=1;r.pace=-f*12;
 if(f>.07)pedestrian(bus.x+1.97,bus.z+1+3.39*f,Math.PI,key+2,1,r,t)
 }
 for(const o of atlas.response90(match)){
 const {x,z,yaw,kind,call,age,parked}=o;
 if((x-pos.x)**2+(z-pos.z)**2>(low?1024:3025))continue;
 hazards.push({x,z,radius:parked?3:5,contact:!parked});
 if(!onScreen(x,1,z,8))continue;
 const sn=Math.sin(yaw),cs=Math.cos(yaw),fire=kind==='engine90',repair=kind==='repair90',cop=kind==='patrol90';
 stamp(kind,x,.02,z,yaw);lights.car(o);
 const h=fire?2.882:repair?2.47:cop?1.81:2.64;
 const front=fire?2.54:repair||!cop?1.84:0;
 const flash=Math.floor(t*6)%2?1:-1;
 const sx=x+sn*front+cs*.49*flash,sz=z+cs*front-sn*.49*flash;
 stamp(repair?'gold90':flash>0?'blue65':'red90',sx,h,sz,yaw,repair||flash<0?.151:1);
 lights.beacon(sx,h,sz,repair?0xffab21:flash>0?0x286fff:0xff2621);
 if(!parked)continue;
 if(cop&&age<17){
 const dx=call.axis?call.side*1.09:0,dz=call.axis?0:call.side*1.09;
 for(let i=0;i<3;i++)stamp('cone',x+dx-sn*(3.17+i*.81),0,z+dz-cs*(3.17+i*.81),yaw)
 }
 const d=Math.min(1,Math.max(0,age-(cop?5.7:fire?8:repair?15:6.7))*.46);
 const px=x+(call.x-x)*d*.63+(call.axis?call.side*2.2:0),pz=z+(call.z-z)*d*.63+(call.axis?0:call.side*2.2);
 const key=kind+call.start;
 let r=staff.get(key);
 if(!r){r={run:0,turn:0};staff.set(key,r)}
 r.uniform90=fire?0xf09114:cop?0x1c3053:repair?0xf7c11e:0x209fa1;
 r.end=call.start+27;r.pace=d*21;r.walking=d<1?1:0;r.call85=r.phone=cop&&d===1;r.sitting=!fire&&!cop&&d===1;
 if((!low||cop||fire)&&onScreen(px,1,pz,2))pedestrian(px,pz,Math.atan2(call.x-px,call.z-pz),fire?3:cop?6:2,1,r,t);
 if(cop||repair){
 stamp(repair?'fence902':'fence900',x-sn*3.41,0,z-cs*3.41,yaw+Math.PI);
 for(let j=0;j<3;j++)stamp('cone',x-sn*(4+j*1.3)+cs*.39*j,0,z-cs*(4+j*1.3)-sn*.39*j,yaw)
 }
 if(fire&&age>10&&age<14)for(let j=0;j<(low?9:22);j++){
 const f=(t*1.68+j*.361)%1;
 stamp('spray90',px+(call.x-px)*f,1.29+4.31*f*(1-f),pz+(call.z-pz)*f+.09*Math.sin(j+t),0,.068)
 }
 }
 for(const [key,r] of staff)if(t>r.end||t<r.end-27)staff.delete(key)
 }
}
