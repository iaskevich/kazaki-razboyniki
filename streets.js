import * as T from 'three';

// Road centres in metres. Each block has an 8 m carriageway and two 5 m sidewalks.
export function streets({scene,ground,atlas,settings,box,ball,shape,flush,cylinder,renderer,cam}){
 const X=[9,132,255,378],Z=[9,96,183,270],w=atlas.width*3,h=atlas.height*3;
 const root=new T.Group(),library=new T.Group();library.visible=false;
 scene.add(root);root.add(library);
 const mod=(x,m)=>((x%m)+m)%m,pi=Math.PI;
 let seed=settings.key>>>0;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const ink='#233344',glass='#365368',white='#fffaec',steel='#6c8090',rubber='#1c2432';
 const lit=(x,y,z,a,b,c,col)=>box(x,y,z,a,b,c,col,0,0,0,true);
 const post=(x,y,z,r,l,col)=>shape(cylinder,x,y,z,r,l,r,col);
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d'),unit=10;
 canvas.width=w*unit;canvas.height=h*unit;g.scale(unit,unit);
 function rect(x,z,a,b,col){g.fillStyle=col;g.fillRect(x,z,a,b)}
 rect(0,0,w,h,'#b7ac9e');
 for(let z=0;z<h;z+=1.5)for(let x=0;x<w;x+=1.5)
 rect(x+.04,z+.04,1.41,1.41,['#d4cabe','#dcd2c5','#d1c6b7','#cfc7bb'][Math.floor(rand()*4)]);
 function road(centers,len,other){
 for(const z of centers){
 rect(0,z-4.4,len,8.8,'#717989');rect(0,z-4.18,len,8.36,'#495465');
 for(const side of [-1,1]){
 rect(0,z+side*3.83,len,.12,'#e6e2cf');
 rect(0,z+side*4.59,len,.24,'#fff1ca');
 for(let x=0;x<len;x+=2.8)rect(x,z+side*4.59,1.4,.24,'#bfa899');
 for(const k of [1.2,2.78])rect(0,z+side*k,len,.39,'#29374a36')
 }
 for(let x=0;x<len;x+=4.5)rect(x,z-.08,2.1,.16,'#fff2be');
 for(const x of other)for(let side of [-1,1]){
 for(let j=-3.5;j<=3.5;j++)rect(x+side*6.5-1.36,z+j-.29,2.72,.58,'#fff9df');
 rect(x+side*8.75,z-side*1.95-1.78,.24,3.56,white);
 rect(x+side*6.5-1.4,z+4.87,2.8,.41,'#e8a449');rect(x+side*6.5-1.4,z-5.28,2.8,.41,'#e8a449')
 }
 }}
 road(Z,w,X);g.save();g.transform(0,1,1,0,0,0);road(X,h,Z);g.restore();
 for(const x of X)for(const z of Z){
 rect(x-4.45,z-4.45,8.9,8.9,'#495465');
 for(const a of [-1,1])for(const b of [-1,1]){
 rect(x+4.32*a-.15,z+4.32*b-.15,.3,.3,white);
 rect(x+8.8*a-.2,z+3.42*b-.34,.48,.67,ink)
 }}
 for(let i=0;i<85000;i++)rect(rand()*w,rand()*h,.13,.11,i%2?'#04091b1f':'#ffebd225');
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 ground.material.map.dispose();ground.material.dispose();ground.material=new T.MeshStandardMaterial({map:tex,roughness:.9});
 const templates=new Map(),mat=new T.Matrix4(),axis=new T.Matrix4(),size=new T.Vector3();
 function save(id,count=100){
 const group=flush(library);
 templates.set(id,group.children.map(m=>{
 const mesh=new T.InstancedMesh(m.geometry,m.material,count);
 mesh.frustumCulled=false;mesh.castShadow=m.castShadow||!m.material.isMeshBasicMaterial;mesh.receiveShadow=true;
 mesh.count=0;root.add(mesh);return mesh
 }))
 }
 function stamp(id,x,y,z,yaw=0,s=1,pitch=0){
 mat.makeRotationY(yaw);if(pitch)mat.multiply(axis.makeRotationX(pitch));
 mat.scale(size.setScalar(s));mat.setPosition(x,y,z);
 for(const m of templates.get(id))if(m.count<m.instanceMatrix.count)m.setMatrixAt(m.count++,mat)
 }
 // Compact sedans, cabs, family cars and delivery vans.
 const paint=['#ee5246','#ffd043','#2d8bba','#efe6cd','#436b6e','#78487d','#e6e9ef'];
 for(let i=0;i<paint.length;i++){
 const col=paint[i],van=i===6,wagon=i===4||i===2,roof=van?2.19:wagon?1.79:1.61;
 box(0,.46,0,2.02,.32,4.51,rubber);
 box(0,.82,0,2.12,.67,4.64,col);
 box(0,1.11,.14,2.04,.16,4.12,col);
 const rear=van||wagon?-2.14:-1.63;
 box(0,(roof+1.1)/2,(rear+1.1)/2,1.92,roof-1.1,1.1-rear,glass);
 box(0,roof+.02,(rear+1.03)/2,1.94,.14,1.13-rear,col);
 box(0,(roof+1.07)/2,1.21,1.89,roof-.94,.11,glass,-.38);
 if(van){box(0,1.48,-.96,2.12,1.53,2.69,col);box(0,1.58,-2.32,.05,1.14,.03,steel)}
 if(i===1){lit(0,roof+.21,0,.75,.29,.46,'#ffcf4e');for(let k=-2;k<=2;k++)box(k*.13,roof+.21,.235,.07,.12,.03,ink)}
 for(const s of [-1,1]){
 box(0,.52,2.34*s,2.04,.21,.14,ink);
 box(0,.65,2.42*s,.61,.17,.035,white);
 for(const z of [rear+.08,-.26,1.04])box(.96*s,(roof+1.1)/2,z,.08,roof-1.05,.13,col);
 box(1.12*s,1.23,.89,.3,.15,.24,col);
 box(1.07*s,.92,.06,.05,.07,.32,steel);
 box(1.07*s,.92,-1.14,.05,.07,.32,steel);
 lit(.73*s,.91,2.345,.5,.22,.08,'#fff6c9');
 lit(.78*s,.94,-2.345,.41,.25,.09,'#ff4632');
 for(const k of [-1,1]){
 shape(cylinder,1.01*s,.44,k*1.44,.44,.28,.44,rubber,0,0,pi/2);
 shape(cylinder,1.16*s,.44,k*1.44,.265,.045,.265,'#a5b2b6',0,0,pi/2);
 shape(cylinder,1.19*s,.44,k*1.44,.12,.05,.12,ink,0,0,pi/2)
 }}
 box(0,.86,2.34,.78,.23,.07,ink);
 save('car'+i,64)
 }
 // A separate mesh for each moving limb keeps feet on the pavement.
 const skin=['#d99b70','#a1644b','#f5c197','#854d38'],coat=['#e2733c','#459b8a','#e7bc42','#a969a5','#6174a3','#dd807b','#448198','#78864d'];
 for(let i=0;i<8;i++){
 const c=coat[i],face=skin[i%4],hair=['#392733','#643b29','#c88243','#23283c'][i%4];
 box(0,1.1,0,.58,.73,.39,c);
 box(0,1.47,0,.48,.09,.41,i%2?white:ink);
 ball(0,1.76,0,.33,.36,.33,face);
 ball(0,1.94,-.05,.36,.23,.36,hair);
 for(const s of [-1,1])box(.13*s,1.78,.297,.052,.075,.031,ink);
 if(i%3===0){ball(0,2,0,.36,.24,.38,c);box(0,1.96,.29,.51,.055,.34,c)}
 if(i%2)box(0,1.15,-.29,.49,.58,.24,'#6e4335');
 if(i===2||i===6)ball(0,1.67,-.31,.17,.31,.17,hair);
 save('person'+i);
 box(0,-.24,0,.168,.5,.195,c);ball(0,-.55,0,.108,.15,.121,face);
 save('arm'+i)
 }
 box(0,-.34,0,.202,.67,.24,ink);box(0,-.693,.05,.234,.16,.36,'#382e35');box(0,-.759,.056,.24,.047,.373,white);save('leg',320);
 // Furniture, planted verges, crossing lights.
 post(0,2.63,0,.085,5.26,ink);post(0,.42,0,.17,.84,steel);
 box(0,5.25,.66,.12,.13,1.41,ink);box(0,5.16,1.45,.58,.18,1.19,steel);
 lit(0,5.04,1.45,.48,.09,1.02,'#fff0b8');save('lamp');
 for(let i=0;i<3;i++){
 box(0,.16,0,1.3,.32,1.28,'#948377');box(0,.32,0,1.14,.06,1.14,'#70553c');
 post(0,1.65,0,.21,3.15,'#865941');
 for(let j=0;j<7;j++){
 const a=j*2.4;
 ball(.72*Math.cos(a),3.18+j*.24,.72*Math.sin(a),1.2,1.31,1.19,[['#418061','#5e9c63','#78b168'],['#a95033','#dc7940','#ffc257'],['#3f755c','#69a54e','#94be65']][i][Math.floor(j/3)])
 }
 save('tree'+i)
 }
 for(let i=0;i<3;i++){
 post(0,1.83,0,.083,3.66,ink);box(0,3.59,0,.63,1.67,.43,rubber);
 for(let j=0;j<3;j++)ball(0,4.09-j*.51,.244,.197,.197,.08,i===j?['#ff443c','#ffcd3c','#33ef9c'][j]:'#384548',0,0,0,true);
 box(0,4.45,.06,.75,.09,.69,ink);save('signal'+i)
 }

 const labels=[];
 for(const s of atlas.sectors.slice(0,9)){
 const xx=s.x*3,zz=s.y*3;
 for(const [x,z,yaw] of [[xx+52.5,zz-.37,pi],[xx+52.5,zz+69.37,0],[xx-.37,zz+34.5,-pi/2],[xx+105.37,zz+34.5,pi/2]]){
 const c=document.createElement('canvas');c.width=512;c.height=96;
 const a=c.getContext('2d');a.fillStyle=['#354781','#137367','#994454'][s.place%3];a.fillRect(0,0,512,96);
 a.strokeStyle='#fff7df';a.lineWidth=4;a.strokeRect(6,6,500,84);a.fillStyle='#fff7df';a.textAlign='center';a.font='900 51px Arial';a.fillText(atlas.labels[s.place].toUpperCase(),256,67,476);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const m=new T.Mesh(new T.PlaneGeometry(6.4,1.2),new T.MeshBasicMaterial({map}));
 m.rotation.y=yaw;m.position.set(x,4.32,z);root.add(m);labels.push(m)
 }}
 for(const side of [-1,1])post(side*3,2,0,.085,4,steel);
 box(0,4.32,-.11,6.48,1.26,.19,ink);save('sign');
 const items=[];
 for(let axis=0;axis<=1;axis++){
 const roads=axis?X:Z;
 for(const center of roads)for(const side of [-1,1]){
 const yaw=axis?-side*pi/2:side<0?0:pi;
 for(let i=0;i<3;i++){
 const span=axis?87:123,begin=i*span+9;
 for(let j=0;j<5;j++){
 const d=begin+12+(span-24)*j/4;
 const offset=center+side*4.93;
 items.push({x:axis?offset:d,z:axis?d:offset,yaw,id:j%2?'tree'+Math.floor(rand()*3):'lamp'})
 }}
 }}
 // Cars on each axis start in waves. Braking and acceleration share the same ramp.
 const cycle=26,pedestrians=[];
 for(let axis=0;axis<=1;axis++){
 const roads=axis?X:Z,span=axis?87:123;
 for(const lane of roads)for(const dir of [-1,1]){
 for(let i=0;i<3;i++){
 const origin=9+i*span;
 for(let j=0;j<9;j++)pedestrians.push({axis,refuge:lane+dir*8.26,side:lane+dir*(5.85+1.92*rand()),origin:origin+9,length:span-18,phase:rand()*span*2,speed:1.28+rand()*.7,model:Math.floor(rand()*8),size:.79+rand()*.18})
 }
 }}
 let refresh=-1;
 const near=(x,z,pos,r=57)=>(x-pos.x)**2+(z-pos.z)**2<r*r;
 function pedestrian(x,z,yaw,i,s,phase,motion){
 const swing=.56*Math.sin(phase)*motion,y=.79*s+.043*Math.abs(Math.sin(phase))*motion;
 stamp('person'+i,x,y-.79*s,z,yaw,s);
 for(const dir of [-1,1]){
 const dx=Math.cos(yaw)*dir*s,dz=-Math.sin(yaw)*dir*s;
 stamp('arm'+i,x+.357*dx,y+.584*s,z+.357*dz,yaw,s,dir*swing*.84);
 stamp('leg',x+.143*dx,y,z+.143*dz,yaw,s,-dir*swing)
 }}
 // Keep each walker on its own pavement or crossing. Remember the retreat
 // target briefly so the walker does not oscillate when the danger passes.
 const walkers=new Map();
 for(const [i,color] of ['#62cbff','#ff5647'].entries()){
 lit(0,.085,0,.59,.17,.29,color);save('beacon'+i)
 }
 lit(0,2.42,0,.085,.32,.085,'#ffb432');lit(0,2.16,0,.095,.09,.095,'#ffb432');save('alert');
 for(const [id,col] of [['driver','#fff166'],['ally','#55e6e4'],['other','#fa8368']]){
 box(0,0,0,.37,.37,.37,col,0,0,pi/4,true);save(id)
 }
 function react(id,x,z,yaw,i,s,phase,motion,axis,start,end,side,cross,time,hazards){
 let r=walkers.get(id);
 const u=axis?z:x,b=axis?x:z;
 if(!r||time<r.t||time-r.t>.6){
 r={t:time,u,b,angle:yaw,until:-1,pace:phase};walkers.set(id,r)
 }
 const dt=Math.min(.1,time-r.t);r.t=time;
 let risk=0;
 for(const h of hazards){
 const dx=(axis?r.b:r.u)-h.x,dz=(axis?r.u:r.b)-h.z;
 const score=1-(dx*dx+dz*dz)/(h.radius*h.radius);
 if(score<=risk)continue;
 risk=score;
 const sign=cross?(r.u<(start+end)/2?-1:1):(axis?dz:dx)>=0?1:-1;
 r.goal=cross?(sign<0?start:end):Math.max(start,Math.min(end,r.u+sign*4.5));
 r.until=time+1.15;r.warn=time+.58
 }
 const panic=time<r.until,target=panic?r.goal:u;
 const advance=(a,b,v)=>a+Math.max(-v,Math.min(v,b-a));
 const before=r.u,prev=r.b;
 r.u=advance(r.u,target,dt*(panic?5.4:2.65));
 r.b=advance(r.b,panic&&!cross?side:b,dt*3.4);
 const du=r.u-before,db=r.b-prev,walk=Math.hypot(du,db);
 if(walk>.0001)r.angle=Math.atan2(axis?db:du,axis?du:db);
 else if(!panic&&motion)r.angle=yaw;
 r.pace+=walk*4.2;
 const a=axis?r.b:r.u,d=axis?r.u:r.b;
 pedestrian(a,d,r.angle,i,s,r.pace,walk>.0001?(panic?1.4:1):0);
 if(r.warn>time)stamp('alert',a,.08*Math.sin(time*13),d,0,s)
 }
 // Sparks expand from the shared contact point, then fall under gravity.
 lit(0,0,0,.079,.084,.53,'#ffcb5b');save('spark',256);
 for(const [k,color] of ['#a9a6a3','#515563','#282733'].entries()){
 ball(0,0,0,.51,.48,.55,color);save('soot'+k,180)
 }
 for(const s of [-1,1]){
 box(s*1.076,.79,.6,.026,.09,1.28,'#544e53',s*.17);
 box(s*1.078,.7,.38,.027,.035,.88,'#b5a698',s*.17)
 }
 box(-.38,1.2,1.81,.72,.046,.46,'#393947');save('scrape');
 box(0,1.24,1.92,1.84,.18,1.08,'#453f46',-.24);
 box(0,.52,2.49,1.94,.24,.28,'#262732',.32);save('wreck');
 function vehicle(c,time){
 const {x,z,yaw,model,hp=100}=c;
 const age=time-(c.hit??-3),jolt=Math.max(0,1-age*3);
 stamp('car'+model,x,hp===0?-.17:0,z,yaw,1,hp===0?.082:.069*jolt*Math.sin(age*31));
 if(hp<85)stamp('scrape',x,0,z,yaw);
 if(!hp)stamp('wreck',x,0,z,yaw);
 if(hp>=65)return;
 const density=hp===0?10:hp<35?7:4;
 for(let i=0;i<density;i++){
 const f=mod(time*(hp===0?.71:.97)+i/density,1),angle=i*3.81+c.id;
 const a=x+Math.sin(yaw)*1.72+Math.sin(angle+f*4)*(.19+f*.27)+f*.56;
 const b=z+Math.cos(yaw)*1.72+Math.cos(angle+f*4)*.26;
 stamp('soot'+(hp===0?2:hp<35?1:0),a,1.28+f*(hp===0?3.4:1.9),b,angle+time,(.36+Math.sin(f*pi)*.72)*(1-f*f)*(hp===0?1.32:.72))
 }
 }

 return function drawStreets(pos,match,below,actors,effects,player){
 const time=match.transit,hazards=[];
 root.visible=!below;
 if(below)return;
 if(time<refresh||time-refresh>.12){refresh=time;renderer.shadowMap.needsUpdate=true}
 for(const group of templates.values())for(const mesh of group)mesh.count=0;
 for(const p of actors){
 if(p.deck||p.x<0||p.caught||p.inside>=0)continue;
 if(p.auto){
 const c=p.auto;
 if(c.driver!==p.id)continue;
 if(near(c.x,c.z,pos,65)){
 vehicle(c,time);
 stamp(player.auto?.id===c.id?'driver':p.r===player.r?'ally':'other',c.x,2.88+.09*Math.sin(time*4),c.z,time*2);
 if(c.chasing){
 const side=Math.floor(time*5)%2;
 stamp('beacon'+side,c.x+(side-.5)*.77*Math.cos(c.yaw),[1.72,2.03,1.91,1.72,1.91,1.72,2.29][c.model],c.z-(side-.5)*.77*Math.sin(c.yaw),c.yaw)
 }
 if(c.horn>1||Math.abs(c.v)>1){
 hazards.push({x:c.x,z:c.z,radius:c.horn>1?14:5});
 hazards.push({x:c.x+Math.sin(c.yaw)*c.v*.58,z:c.z+Math.cos(c.yaw)*c.v*.58,radius:6})
 }
 }
  }else if(p.dashing||p.noise>0||p.slide||p.ride&&p.moving||
 p.moving&&actors.some(q=>q.r!==p.r&&!q.caught&&q.deck===p.deck&&Math.hypot(q.x-p.x,q.y-p.y)<150))
 hazards.push({x:p.x/16,z:p.y/16,radius:p.dashing?5:3.6})
 }
 for(const e of effects)if(!e.deck&&['smoke','pulse','stone','decoy','crash'].includes(e.type))
 hazards.push({x:e.x/16,z:e.y/16,radius:Math.max(5,e.r/16+3)});
 for(const e of effects)if(e.type==='crash'){
 const t=e.dur-e.life;
 for(let i=0;i<21;i++){
 const angle=i*2.4+e.id,speed=4+(i%6)*1.76;
 const y=.91+t*(3.2+i%5)-11*t*t;
 if(y>0)stamp('spark',e.x/16+Math.sin(angle)*speed*t,y,e.y/16+Math.cos(angle)*speed*t,angle,Math.max(.1,1-t*1.36),Math.atan2(22*t-3.2-i%5,speed))
 }
 }
 for(const base of atlas.fleet(match,actors)){
 const car=match.cars?.[base.id]??base;
 if(car===true||!near(car.x,car.z,pos,68))continue;
 const {x,z,yaw,model}=car;
 if(x<0||z<0||x>w||z>h)continue;
 if(car.v>1)hazards.push({x:x+Math.sin(yaw)*car.v*.58,z:z+Math.cos(yaw)*car.v*.58,radius:4.35})
 if(Math.hypot(x-cam.position.x,z-cam.position.z)<2.1&&cam.position.y<2.7)continue;
 vehicle(car,time)
 }
 for(const item of items)if(near(item.x,item.z,pos)){
 if(player.auto){
 const dx=cam.position.x-pos.x,dz=cam.position.z-pos.z;
 const t=Math.max(0,Math.min(1,((item.x-pos.x)*dx+(item.z-pos.z)*dz)/(dx*dx+dz*dz||1)));
 if(Math.hypot(item.x-pos.x-t*dx,item.z-pos.z-t*dz)<3.4)continue
 }
 stamp(item.id,item.x,0,item.z,item.yaw)
 }
 for(const m of labels){
 const {x,z}=m.position;m.visible=near(x,z,pos)&&Math.hypot(cam.position.x-x,cam.position.z-z)>3.5;
 if(m.visible)stamp('sign',x,0,z,m.rotation.y)
 }
 const clock=mod(time,cycle);
 for(const x of X)for(const z of Z)if(near(x,z,pos)){
 const signal=t=>t<6.8?2:t<8?1:0;
 for(const dir of [-1,1]){
 stamp('signal'+signal(clock),x+dir*8.78,0,z-dir*4.78,dir*pi/2);
 stamp('signal'+signal(mod(clock-9,cycle)),x+dir*4.78,0,z+dir*8.78,dir===1?0:pi);
 for(const axis of [0,1]){
 const phase=clock-18.16,progress=Math.min(1,Math.max(0,phase/7.45));
 const way=dir*(Math.floor(time/cycle)%2?-1:1),d=way*(progress*13-6.5);
 const a=x+(axis?dir*7.35:d),b=z+(axis?d:-dir*5.9);
 const i=mod(Math.floor(x+z)+axis*2+dir,8);
 const mid=axis?z:x;
 if(near(a,b,pos,42))react([x,z,axis,dir].join(),a,b,axis?(way>0?0:pi):way*pi/2,i,.9,progress*53,phase>0&&phase<7.45?1:0,axis,mid-6.5,mid+6.5,0,true,time,hazards)
 }
 }}
 for(const p of pedestrians){
 const u=mod(p.phase+time*p.speed,p.length*2),dir=u<p.length?1:-1;
 const d=p.origin+Math.min(u,p.length*2-u),x=p.axis?p.side:d,z=p.axis?d:p.side;
 if(near(x,z,pos,38))
 react(p,x,z,p.axis?(dir>0?0:pi):dir*pi/2,p.model,p.size,(time*p.speed+p.phase)*4,1,p.axis,p.origin,p.origin+p.length,p.refuge,false,time,hazards)
 }
 for(const group of templates.values())for(const mesh of group)if(mesh.count)mesh.instanceMatrix.needsUpdate=true;
 }
}
