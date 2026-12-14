import {sculpt,coachwork,enamel} from './models.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {streetLighting} from './street-light.js';
import * as T from 'three';

// Road centres in metres. Each block has an 8 m carriageway and two 5 m sidewalks.
export function streets({scene,ground,atlas,settings,box,ball,shape,flush,cylinder,renderer,cam}){
 const X=[9,132,255,378],Z=[9,96,183,270],w=atlas.width*3,h=atlas.height*3;
 const root=new T.Group(),library=new T.Group();library.visible=false;
 scene.add(root);root.add(library);
 const mod=(x,m)=>((x%m)+m)%m,pi=Math.PI;
 let seed=settings.key>>>0;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const ink='#233344',glass='#264457',white='#fffaec',steel='#6c8090',rubber='#1c2432';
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
 const lights=streetLighting(root,ground,cam);
 const templates=new Map(),mat=new T.Matrix4(),axis=new T.Matrix4(),size=new T.Vector3();
 const lacquer=enamel(),wheel=new T.CylinderGeometry(1,1,1,28);
 function save(id,count=100){
 const group=flush(library);
 if(id.startsWith('car'))coachwork(group,Number(id.slice(3)),lacquer);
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
const sheet=new T.BoxGeometry(1,1,1,9,3,15);
 const shard=new T.BufferGeometry();
 shard.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,.16,1,0,.16,1,0,.5,0,0,-.5,0,0],3));
 shard.computeVertexNormals();
 function pane(x,y,z,width,height,angle,hit){
 const cs=Math.cos(angle),sn=Math.sin(angle);
 function part(u,v,d,w,h,rot,color,geo){
 const args=[x+u*cs+d*sn,y+v,z-u*sn+d*cs,w,h,.04,color,0,angle,rot,true];
 if(geo)shape(geo,...args);else box(...args)
 }
 if(hit?.broken!=null){
 // Retain irregular pieces at the edges, leaving a real hole in the middle.
 for(let j=0;j<10;j++){
 const u=width*((j+.5)/10-.5),len=height*(.06+.24*((j*7)%11)/11);
 part(u,-height/2,0,width*.103,len,0,j%2?'#b8e8ef':'#80b5c8',shard);
 if(j%3)part(u,height/2,0,width*.11,len*.7,pi,'#91cdd7',shard)
 }
 return
 }
 box(x,y,z,width,height,.06,glass,0,angle);
 if(hit?.depth>=7){
 const cx=Math.min(.31,Math.max(-.31,hit.pos/3))*width;
 for(let j=0;j<8;j++){
 const a=j*pi/4+.16,l=Math.min(height*.46,width*.26)*(j%2?.69:1);
 part(cx+Math.cos(a)*l/2,Math.sin(a)*l/2,.038,l,.014,a,'#c0e7ec')
 }
 }
 }
 function cabin(i,roof,rear,col,panels){
 const van=i===6,y=(roof+1.12)/2,h=roof-1.1;
 box(0,1.12,0,1.88,.09,2,ink);
 for(const side of [-1,1]){
 box(side*.44,1.25,.04,.64,.4,.2,ink);
 box(side*.44,1.46,.04,.4,.19,.16,'#19202f');
 const damage=panels?.[side<0?2:3],angle=side*pi/2;
 if(van)pane(side*.94,y,.74,.72,h,angle,damage);
 else{
 pane(side*.94,y,.41,1.32,h,angle,damage?.pos<-.26?null:damage);
 pane(side*.94,y,(rear-.26)/2,-rear-.26,h,angle,damage?.pos<-.26?damage:null)
 }
 }
 pane(0,y,1.085,1.87,h,0,panels?.[0]);
 pane(0,y,van?-2.32:rear,1.86,h,pi,panels?.[1]);
 smooth(0,roof+.02,(rear+1.1)/2,1.96,.14,1.19-rear,col);
 box(0,1.23,.95,1.79,.14,.22,ink)
 }
 // Build a private mesh only for damaged cars. The undamaged traffic shares
 // instanced models. Always start from the pristine shape, including on replay.
 const damaged=new Map();
 function crush(mesh,panels){
 const geo=mesh.geometry,vert=geo.attributes.position,color=geo.attributes.color;
 for(let i=0;i<vert.count;i++){
 const x=vert.getX(i),y=vert.getY(i),z=vert.getZ(i);
 if(y<.37)continue;
 let dx=0,dy=0,dz=0,shade=1;
 for(const key in panels){
 const n=+key,{pos,depth}=panels[key],end=n<2,sign=n===0||n===3?1:-1;
 const edge=(end?z:x)*sign,along=(end?x:z)-pos;
 const reach=Math.min(1,Math.max(0,end?(edge-.91)/1.34:(edge-.29)/.75));
 const falloff=Math.max(0,1-(along/(end?1.42:1.76))**2);
 const k=Math.sqrt(depth/64)*reach*falloff*Math.min(1,(y-.37)*4)*Math.min(1,Math.max(0,(1.55-y)*3));
 const amount=k*((end?.76:.43)+.11*Math.cos(12*along+5*y));
 if(end)dz-=amount*sign;else dx-=amount*sign;
 dy+=k*(.15*Math.sin(7*along+edge*5)+.05);shade-=.56*k
 }
 vert.setXYZ(i,x+dx,y+dy,z+dz);
 color.setXYZ(i,color.getX(i)*shade,color.getY(i)*shade,color.getZ(i)*shade)
 }
 geo.computeVertexNormals()
 }
 function discard(id,entry){
 root.remove(entry.group);
 for(const mesh of entry.group.children)mesh.geometry.dispose();
 damaged.delete(id)
 }
 function bentCar(c,y,pitch){
 const key=c.model+JSON.stringify(c.panels);
 let entry=damaged.get(c.id);
 if(entry?.key!==key){
 if(entry)discard(c.id,entry);
 buildCar(c.model,c.panels);
 const group=flush(root);
 coachwork(group,c.model,lacquer);
 for(const m of group.children){
 crush(m,c.panels);m.castShadow=!m.material.isMeshBasicMaterial;m.receiveShadow=true
 }
 entry={key,group};damaged.set(c.id,entry)
 }
 entry.group.visible=true;
 entry.group.position.set(c.x,y,c.z);entry.group.rotation.set(pitch,c.yaw,0,'YXZ')
 }
 const bevel=new RoundedBoxGeometry(1,1,1,1,.125);
 const smooth=(...args)=>shape(bevel,...args);
 function buildCar(i,panels){
 const metal=panels?(...args)=>shape(sheet,...args):smooth;
 const col=paint[i],van=i===6,wagon=i===4||i===2,roof=van?2.19:wagon?1.79:1.61;
 box(0,.46,0,2.02,.32,4.51,rubber);
 metal(0,.82,0,2.12,.67,4.64,col);
 metal(0,1.11,.14,2.04,.16,4.12,col);
 const rear=van||wagon?-2.14:-1.63;
 cabin(i,roof,rear,col,panels);
 if(van){
 box(0,.97,-.96,2.12,.53,2.6,col);
 for(const side of [-1,1])box(side*1.005,1.7,-.96,.1,1.06,2.6,col);
 box(0,2.19,-.96,2.12,.1,2.6,col);
 box(0,1.58,-2.32,.05,1.14,.03,steel)
 }
 if(i===1){lit(0,roof+.21,0,.75,.29,.46,'#ffcf4e');for(let k=-2;k<=2;k++)box(k*.13,roof+.21,.235,.07,.12,.03,ink)}
 for(const s of [-1,1]){
 metal(0,.52,2.34*s,2.04,.21,.14,ink);
 box(0,.65,2.42*s,.61,.17,.035,white);
 for(const z of [rear+.08,-.26,1.04])box(.96*s,(roof+1.1)/2,z,.08,roof-1.05,.13,col);
 smooth(1.12*s,1.23,.89,.3,.15,.24,col);
 smooth(1.07*s,.92,.06,.05,.07,.32,steel);
 smooth(1.07*s,.92,-1.14,.05,.07,.32,steel);
 box(1.064*s,.735,-.26,.014,.43,.024,ink);
 box(1.068*s,.57,0,.03,.06,2.1,steel);
 lit(.98*s,.91,2.354,.07,.17,.08,'#ff9c1a');
 smooth(.717*s,.921,2.328,.574,.209,.083,ink);
 lit(.73*s,.94,2.38,.47,.082,.064,'#fff6c9');
 lit(.78*s,.94,-2.345,.41,.125,.09,'#ff4632');
 for(const k of [-1,1]){
 for(let j=0;j<10;j++){
 const a=(j+.5)*pi/10;
 box(1.062*s,.442+.465*Math.sin(a),k*1.44+.465*Math.cos(a),.059,.065,.161,rubber,pi/2-a)
 }
 shape(wheel,1.01*s,.44,k*1.44,.44,.28,.44,rubber,0,0,pi/2);
 shape(wheel,1.16*s,.44,k*1.44,.293,.045,.293,'#263248',0,0,pi/2);
 shape(wheel,1.19*s,.44,k*1.44,.105,.05,.105,steel,0,0,pi/2);
 for(let j=0;j<5;j++)box(1.19*s,.44,k*1.44,.03,.059,.535,'#c6d3e2',j*pi/5)
 }}
 box(0,.86,2.34,.87,.26,.07,ink);
 for(const y of [.8,.88,.96])box(0,y,2.38,.8,.018,.025,steel);
 lit(0,.97,-2.337,1.21,.042,.04,'#ca2439');
 }
 for(let i=0;i<paint.length;i++){buildCar(i);save('car'+i,64)
 }
 // A separate mesh for each moving limb keeps feet on the pavement.
 const skin=['#d99b70','#a1644b','#f5c197','#854d38'],coat=['#e2733c','#459b8a','#e7bc42','#a969a5','#6174a3','#dd807b','#448198','#78864d'];
 const human=sculpt(shape);
 for(let i=0;i<8;i++){
 const c=coat[i],hair=['#392733','#643b29','#c88243','#23283c'][i%4];
 human.jacket(c,ink);human.face(skin[i%4],hair,i%3===0?c:null,false);
 if(i%2)smooth(0,1.16,-.197,.36,.46,.178,'#6e4335');
 if(i===2||i===6)human.oval(0,1.715,-.207,.098,.185,.096,hair);
 save('person'+i);
 human.form(c,[[-.6,0,0],[-.566,.061,.071],[-.343,.081,.093,.039],[-.12,.095,.108],[0,.099,.104],[.076,0,0]]);
 human.oval(0,-.639,.016,.059,.096,.072,skin[i%4]);
 save('arm'+i)
 }
 human.form(ink,[[-.82,0,0],[-.79,.069,.075],[-.613,.088,.102,-.027],[-.426,.081,.094],[-.191,.115,.129],[.022,.112,.14],[.064,0,0]]);
 human.oval(0,-.811,.048,.101,.086,.176,'#302b3a');smooth(0,-.881,.048,.201,.052,.351,white);save('leg',320);
 // Furniture, planted verges, crossing lights.
 post(0,2.63,0,.085,5.26,ink);post(0,.42,0,.17,.84,steel);
 box(0,5.25,.66,.12,.13,1.41,ink);box(0,5.16,1.45,.58,.18,1.19,steel);
 const canopy=new T.SphereGeometry(1,10,7);
 lit(0,5.04,1.45,.48,.09,1.02,'#fff0b8');save('lamp');
 for(let i=0;i<3;i++){
 box(0,.16,0,1.3,.32,1.28,'#948377');box(0,.32,0,1.14,.06,1.14,'#70553c');
 post(0,1.65,0,.21,3.15,'#865941');
 for(let j=0;j<7;j++){
 const a=j*2.4;
 shape(canopy,.72*Math.cos(a),3.18+j*.24,.72*Math.sin(a),1.2,1.31,1.19,[['#418061','#5e9c63','#78b168'],['#a95033','#dc7940','#ffc257'],['#3f755c','#69a54e','#94be65']][i][Math.floor(j/3)])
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
 if(atlas.garages.some(g=>Math.hypot(g.x-x,g.z-z)<8))continue;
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
 if(j===2&&atlas.garages.some(g=>Math.hypot(g.x-(axis?offset:d),g.z-(axis?d:offset))<7))continue;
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
 lights.shadow(x,z,yaw);
 const swing=.56*Math.sin(phase)*motion,y=.91*s+.043*Math.abs(Math.sin(phase))*motion;
 stamp('person'+i,x,y-.91*s,z,yaw,s);
 for(const dir of [-1,1]){
 const dx=Math.cos(yaw)*dir*s,dz=-Math.sin(yaw)*dir*s;
 stamp('arm'+i,x+.281*dx,y+.451*s,z+.281*dz,yaw,s,dir*swing*.84);
 stamp('leg',x+.115*dx,y,z+.115*dz,yaw,s,-dir*swing)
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
 let a=axis?r.b:r.u,d=axis?r.u:r.b;
 if(!cross)for(const g of atlas.garages){
 if(g.axis!==axis||Math.abs((axis?g.x:g.z)-r.b)>3)continue;
 const delta=Math.abs((axis?g.z:g.x)-r.u);
 if(delta>=11)continue;
 const t=Math.min(1,(11-delta)/4);
 const detour=r.b+t*((axis?g.x:g.z)-g.side*1.75-r.b);
 if(axis)a=detour;else d=detour
 }
 pedestrian(a,d,r.angle,i,s,r.pace,walk>.0001?(panic?1.4:1):0);
 if(r.warn>time)stamp('alert',a,.08*Math.sin(time*13),d,0,s)
 }
 // Sparks expand from the shared contact point, then fall under gravity.
 lit(0,0,0,.079,.084,.53,'#ffcb5b');save('spark',256);
 for(const [k,color] of ['#a9a6a3','#515563','#282733'].entries()){
 ball(0,0,0,.51,.48,.55,color);save('soot'+k,180)
 }
// Drive-through workshops. Local +Z faces traffic, the long axis follows the curb.
 const mint='#4bfad6',teal='#12685f',navy='#1c303f';
 box(0,.025,0,12,.06,4.85,navy);
 for(const sign of [-1,1]){
 lit(0,.067,sign*2.25,11.9,.02,.11,mint);
 box(0,.071,sign*.84,10,.07,.48,steel);
 for(let j=0;j<6;j++)box(sign*(3.25+j*.48),.085,0,.19,.025,1.28,'#ffba53',0,-sign*.44);
 }
 save('shopBase');
 for(const sign of [-1,1]){
 box(sign*5.72,2,-2.16,.46,4,.47,teal);
 lit(sign*5.72,2,-1.91,.16,3.9,.06,mint);
 box(sign*4.47,.67,-2,1.55,1.28,.67,'#c04934');
 for(let j=0;j<4;j++)box(sign*4.47,.31+j*.26,-1.65,1.13,.056,.055,steel);
 for(let j=0;j<3;j++)shape(cylinder,sign*2.89,.24+j*.38,-1.93,.52,.34,.52,rubber);
 }
 box(0,1.97,-2.39,11.8,3.9,.16,navy);
 for(let j=-8;j<=8;j++)box(j*.67,1.95,-2.26,.06,3.8,.06,steel);
 box(0,2.24,-2.13,4.44,1.84,.14,teal);
 for(const s of [-1,1]){
 lit(0,2.24+s*.82,-2,4.2,.054,.055,mint);
 lit(s*2.1,2.24,-2,.054,1.64,.055,mint)
 }
 save('shopWall');
 for(const side of [-1,1]){
 box(side*5.74,3.93,0,.22,.26,4.7,teal);
 lit(side*5.74,3.78,0,.16,.055,4.18,'#fff1c4')
 }
 box(0,4.05,0,12.6,.32,5.34,navy);box(0,4.5,0,12.52,.73,5.26,teal);
 smooth(0,4.905,0,12.61,.195,5.321,steel);
 for(const s of [-1,1]){
 lit(0,4.865,s*2.684,12.56,.076,.065,mint);
 lit(s*6.29,4.865,0,.049,.076,5.29,mint);
 shape(wheel,3.71*s,5.095,0,.924,.239,.924,navy);
 for(let j=-3;j<=3;j++)box(3.71*s+.215*j,5.226,0,.095,.035,1.754-j*j*.07,steel)
 }
 for(let j=-8;j<=8;j++)box(.664*j,5.016,0,.059,.038,5.115,navy);
 for(let j=-2;j<=2;j++)lit(j*2.36,3.86,0,.25,.08,4.1,'#fff8df');
 save('shop');
 const logo=document.createElement('canvas');logo.width=768;logo.height=128;
 const ctx=logo.getContext('2d');ctx.fillStyle=teal;ctx.fillRect(0,0,768,128);
 ctx.fillStyle=white;ctx.textBaseline='middle';ctx.font='900 93px Arial';ctx.textAlign='center';ctx.fillText('ГАРАЖ',418,71);
 ctx.save();ctx.translate(136,64);ctx.rotate(.72);ctx.fillStyle=mint;ctx.fillRect(-10,-26,20,81);
 ctx.beginPath();ctx.arc(0,-24,28,0,pi*2);ctx.fill();ctx.fillStyle=teal;ctx.fillRect(-12,-58,24,36);ctx.restore();
 const logoMap=new T.CanvasTexture(logo);logoMap.colorSpace=T.SRGBColorSpace;
 const signMat=new T.MeshBasicMaterial({map:logoMap}),plane=new T.PlaneGeometry(6,.99);
 const shops=atlas.garages.map(g=>{
 const group=new T.Group();root.add(group);group.position.set(g.x,0,g.z);
 group.rotation.y=g.axis?-g.side*pi/2:g.side>0?pi:0;
 const signs=[];
 for(const [x,y,z,yaw,scale] of [[0,4.49,2.72,0,1],[-6.34,4.51,0,-pi/2,.81],[6.34,4.51,0,pi/2,.81],[0,2.26,-1.99,0,.68]]){
 const m=new T.Mesh(plane,signMat);m.position.set(x,y,z);m.scale.setScalar(scale);m.rotation.y=yaw;group.add(m);signs.push(m)
 }
 return {group,signs,g}
 });
 lit(0,.16,0,4.9,.038,.1,mint);save('scanner');
 lit(0,0,0,.056,.083,.11,'#fff7ad');save('glint',220);
 shape(shard,0,0,0,.13,.29,.05,'#b3edff',0,0,0,true);save('splinter',240);
 function drawShops(pos,actors,time){
 for(const {group,signs,g} of shops){
 group.visible=near(g.x,g.z,pos,69);
 if(!group.visible)continue;
 lights.shop(g.x,g.z);
 const dx=cam.position.x-pos.x,dz=cam.position.z-pos.z;
 const t=Math.max(0,Math.min(1,((g.x-pos.x)*dx+(g.z-pos.z)*dz)/(dx*dx+dz*dz||1)));
 const lateral=(g.axis?cam.position.x-g.x:cam.position.z-g.z)*g.side;
 const over=Math.abs(g.axis?pos.z+dz*t-g.z:pos.x+dx*t-g.x)<7.3;
 const cut=over&&Math.abs(g.axis?pos.x+dx*t-g.x:pos.z+dz*t-g.z)<3.8;
 const wall=!cut||lateral<1.28;
 const yaw=group.rotation.y;
 stamp('shopBase',g.x,0,g.z,yaw);
 if(wall)stamp('shopWall',g.x,0,g.z,yaw);
 if(!cut)stamp('shop',g.x,0,g.z,yaw);
 signs.forEach((m,i)=>m.visible=i===3?wall:!cut);
 }
 for(const p of actors){
 const c=p.auto;if(!c?.repair||c.driver!==p.id)continue;
 const a=(3-c.repair)*6;
 stamp('scanner',c.x,1.1+Math.sin(a),c.z,c.yaw+pi/2);
 for(let i=0;i<16;i++){
 const angle=i*2.4+a*.33;
 stamp('glint',c.x+Math.sin(angle)*2.36,mod(a*.56+i*.31,2.4),c.z+Math.cos(angle)*2.36,angle)
 }
 }
 }
 function vehicle(c,time){
 lights.car(c);
 const {x,z,yaw,model,hp=100}=c;
 const age=time-(c.hit??-3),jolt=Math.max(0,1-age*3);
 const drop=hp===0?-.17:0,pitch=hp===0?.082:.069*jolt*Math.sin(age*31);
 if(c.panels)bentCar(c,drop,pitch);else stamp('car'+model,x,drop,z,yaw,1,pitch);
 for(const k in c.panels){
 const panel=c.panels[k],t=time-panel.broken;
 if(!(t>=0&&t<.71))continue;
 const side=+k>1,sign=+k===0||+k===3?1:-1;
 for(let j=0;j<22;j++){
 const angle=j*2.4,len=t*(2+j%7*.72),height=1.45+(1.4+j%5)*t-11*t*t;
 if(height<=0)continue;
 const dx=(side?sign:panel.pos)+Math.sin(angle)*len,dz=(side?panel.pos:sign*1.12)+Math.cos(angle)*len;
 stamp('splinter',x+dx*Math.cos(yaw)+dz*Math.sin(yaw),height,z+dz*Math.cos(yaw)-dx*Math.sin(yaw),angle+t*9,1,t*15+j)
 }
 }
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
 lights.begin(match);
 if(time<refresh||time-refresh>.12){refresh=time;renderer.shadowMap.needsUpdate=true}
 for(const group of templates.values())for(const mesh of group)mesh.count=0;
 for(const d of damaged.values())d.group.visible=false;
 drawShops(pos,actors,time);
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
 if(item.id==='lamp')lights.lamp(item.x+Math.sin(item.yaw)*1.45,item.z+Math.cos(item.yaw)*1.45);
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
 lights.end();
 for(const [id,d] of damaged)if(!d.group.visible)discard(id,d);
 for(const group of templates.values())for(const mesh of group)if(mesh.count)mesh.instanceMatrix.needsUpdate=true;
 }
}
