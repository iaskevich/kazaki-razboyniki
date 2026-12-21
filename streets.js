import {boulevard} from './boulevard.js';
import {responseScene,trafficLevels} from './response90.js';
import {blocks,startImpacts} from './block80.js';
import {frontage,passing90} from './fronts.js';
import {chassis,suspension} from './chassis.js';
import {tyreEffects} from './tyre-effects.js';
import {plan,stopPlan,sample,DAY} from './schedule.js';
import {kit} from './interior.js';
import {residents} from './residents.js';
import {citizen,animateCitizen} from './cast.js';
import {splitDoors} from './doors.js';
import {prop,sycamore,vehicleShape,enamel,breakWindows} from './models.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {streetLighting} from './street-light.js';
import * as T from 'three';

// Road centres in metres. Each block has an 8 m carriageway and two 5 m sidewalks.
export function streets({onScreen,doors,scene,ground,atlas,settings,box,ball,shape,flush,cylinder,renderer,cam,mirror}){
 const X=[9,132,255,378],Z=[9,96,183,270],w=atlas.width*3,h=atlas.height*3;
 const root=new T.Group(),library=new T.Group();library.visible=false;
 scene.add(root);root.add(library);
 const mod=(x,m)=>((x%m)+m)%m,pi=Math.PI;
 let seed=settings.key>>>0;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const ink='#233344',white='#fffaec',steel='#6c8090',rubber='#1c2432';
 const lit=(x,y,z,a,b,c,col)=>box(x,y,z,a,b,c,col,0,0,0,true);
 const post=(x,y,z,r,l,col)=>shape(cylinder,x,y,z,r,l,r,col);
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d'),unit=10;
 canvas.width=w*unit;canvas.height=h*unit;g.scale(unit,unit);
 function rect(x,z,a,b,col){g.fillStyle=col;g.fillRect(x,z,a,b)}
 rect(0,0,w,h,'#d4d2ca');
 for(let z=0;z<h;z+=1.5)for(let x=0;x<w;x+=1.5)
 rect(x+.04,z+.04,1.41,1.41,['#d2d2d0','#dad8d1','#d1ceca','#cecfc9'][Math.floor(rand()*4)]);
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
 // Bake repaired patches, cracks, bay stripes and fallen leaves once per map.
 g.save();g.lineWidth=.072;
 for(let axis=0;axis<2;axis++){
 if(axis)g.transform(0,1,1,0,0,0);
 for(const lane of axis?X:Z)for(let j=0;j<3;j++){
 const length=axis?87:123,origin=9+j*length;
 for(let k=0;k<13;k++){
 let a=origin+11+rand()*(length-22),b=lane+rand()*7-3.5;
 if(k%3===0)rect(a,b,1+rand()*3,.7+rand(),k%2?'#17192250':'#e3d7b423');
 g.beginPath();g.moveTo(a,b);g.strokeStyle='#14182097';
 for(let n=0;n<11;n++){a+=rand()*.4;b+=rand()*.46-.23;g.lineTo(a,b)}g.stroke()
 }
 for(let s of [-1,1]){
 const x=origin+(axis?24:40),y=lane+3.16*s;
 for(const dx of [-3,3])rect(x+dx,y-.82,.1,1.64,'#efecd99a');
 for(let k=0;k<90;k++)rect(origin+10+rand()*(length-20),lane+s*(4.11+rand()*1.61),.08+rand()*.16,.106,k%2?'#a76b38a6':'#68533093')
 }
 }
 }
 g.restore();
 for(let i=0;i<85000;i++)rect(rand()*w,rand()*h,.13,.11,i%2?'#04091b1f':'#ffebd225');
 // Independent seed so pavement wear never changes pedestrian assignments.
 let wearSeed=settings.key|1;
 const wear=()=>((wearSeed=Math.imul(wearSeed,1664525)+1013904223)>>>0)/4294967296;
 g.save();
 for(let axis=0;axis<2;axis++){
 if(axis)g.transform(0,1,1,0,0,0);
 for(const lane of axis?X:Z)for(let i=0;i<3;i++){
 const span=axis?87:123,start=9+span*i;
 for(const side of [-1,1]){
 for(let j=0;j<7;j++){
 const x=start+12+wear()*(span-24),y=lane+side*(.63+wear()*2.6);
 const size=.44+wear()*1.36;
 g.beginPath();g.moveTo(x,y);
 for(let k=0;k<14;k++){
 g.lineTo(x+k*.22,y+Math.sin(k*.6)*.21+wear()*.24)
 }
 g.lineWidth=.089;g.strokeStyle='#16212b9a';g.stroke();
 if(j%3===0){
 rect(x,y,size*1.72,size*.51,'#27334199');
 rect(x+.093,y+.06,size*1.72-.18,size*.51-.12,'#455164bb')
 }
 }
 for(let j=0;j<95;j++){
 const a=start+wear()*span;
 rect(a,lane+side*3.83,.12+.45*wear(),.06+wear()*.064,'#4954659a');
 rect(a,lane-.081,wear()*.28,wear()*.17,'#49546580')
 }
 for(const x of [start+6.5,start+span-6.5])for(let j=0;j<150;j++){
 rect(x+wear()*2.63-1.35,lane+side*wear()*3.92,.09+wear()*.23,.041+wear()*.079,'#47536589')
 }
 g.beginPath();g.moveTo(start+2,lane+side*1.4);
 g.bezierCurveTo(start+8,lane+side*1.4,start+16,lane+side*2.66,start+29,lane+side*2.53);
 g.lineWidth=.19;g.strokeStyle='#10192238';g.stroke()
 }
 }
 }
 g.restore();
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 ground.material.map.dispose();ground.material.dispose();ground.material=new T.MeshStandardMaterial({map:tex,roughness:.9});
 const lights=streetLighting(root,ground,cam,renderer,mirror);
 const templates=new Map(),mat=new T.Matrix4(),axis=new T.Matrix4(),size=new T.Vector3();
 const lacquer=enamel(mirror),wheel=new T.CylinderGeometry(1,1,1,28);
 function save(id,count=100,part=null){
 const group=flush(library);if(part)group.add(part);
 if(id.startsWith('tree')){
 for(const part of sycamore(Number(id.slice(-1))).children.slice()){
 part.position.y=.3;part.updateMatrix();group.add(part)
 }
 }

 templates.set(id,group.children.map(m=>{
 const mesh=new T.InstancedMesh(m.geometry,m.material,count);mesh.position.copy(m.position);
 mesh.userData.noMirror=['driver','ally','other','alert'].includes(id);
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

 const shard=new T.BufferGeometry();
 shard.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,.16,1,0,.16,1,0,.5,0,0,-.5,0,0],3));
 shard.computeVertexNormals();
 for(let i=0;i<paint.length;i++){
 const mesh=new T.InstancedMesh(vehicleShape(i,paint[i]),lacquer,64);
 mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;mesh.count=0;
 templates.set('car'+i,[mesh]);root.add(mesh);trafficLevels(templates,root,i,mesh)
 }
 // Build a private mesh only for damaged cars. The undamaged traffic shares
 // instanced models. Always start from the pristine shape, including on replay.
 const spoiler=new T.MeshStandardMaterial({color:0x172839}),neon=new T.MeshBasicMaterial({color:0x55fff7});
 const wiperMat=new T.MeshBasicMaterial({color:0x14181c});
 let sweep80=0;
 const glazing=enamel(mirror);
 glazing.transparent=true;glazing.depthWrite=false;glazing.opacity=.53;glazing.side=T.FrontSide;
 glazing.userData= lacquer.userData;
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
 const fold=Math.sin(23*along-9*y)*Math.sin(13*y+along);
 const amount=k*((end?.76:.43)+.11*Math.cos(12*along+5*y)+.043*fold);
 if(end)dz-=amount*sign;else dx-=amount*sign;
 // Accordion folds concentrate where the bonnet meets a crushed panel.
 const crease=Math.max(0,depth-31)/33*reach*falloff;
 dy+=k*(.15*Math.sin(7*along+edge*5)+.05)+crease*(end?.155:.072)*Math.sin(18*edge+along*3)*Math.min(1,(y-.37)*3);
 if(end)dx+=crease*.083*Math.sin(13*y+along*4);else dz+=crease*.055*Math.sin(11*y);shade-=k*(.53+.24*fold)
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
 const runningGear=chassis(templates,root,lacquer),tyres=tyreEffects(root,cam);
 function bentCar(c,y,pitch,roll,detail){
 const open=doors.get(c.id)||[0,0];
 if(c.hp===0&&c.panels){
 for(let j=0;j<2;j++)if(c.panels[j+2]?.depth>31&&c.panels[j+2].depth<49)open[j]=.57
 }
 const dirt=Math.floor(c.dirt102||0);
 const key=dirt+':'+Number(!!c.repair)+':'+Number(c.hp===0)+':'+Number(detail)+':'+c.model+(c.paint||"")+":"+c.kit+JSON.stringify(c.panels)+open.map(Boolean).join();
 let entry=damaged.get(c.id);
 if(entry?.key!==key){
 if(entry)discard(c.id,entry);
 const group=new T.Group(),geo=c.paint?vehicleShape(c.model,c.paint):templates.get('car'+c.model)[0].geometry.clone();
 if(detail)runningGear.strip(geo,c.model);
 if(c.panels){
 breakWindows(geo,c.panels);
 if(c.hp===0){
 const kept=[],idx=geo.index.array,p=geo.attributes.position;
 for(let j=0;j<idx.length;j+=3){
 const i=idx[j],x=p.getX(i),z=p.getZ(i),side=c.panels[x>0?3:2];
 if(side?.depth>=48&&side.pos*z>=0&&Math.abs(x)>.59&&Math.hypot(p.getY(i)-.34,Math.abs(z)-1.4)<.525)continue;
 kept.push(i,idx[j+1],idx[j+2])
 }
 geo.setIndex(kept)
 }
 const dropMirror=[2,3].map(k=>c.panels[k]?.depth>=26&&c.panels[k].pos>-.38);
 if(dropMirror.some(Boolean)){
 const kept=[],indices=geo.index.array,pos=geo.attributes.position;
 const belt=[.925,.97,.998,1.07,1.09,.826,1.21][c.model];
 for(let j=0;j<indices.length;j+=3){
 const i=indices[j],x=pos.getX(i);
 const mirror=dropMirror[x>0?1:0]&&Math.abs(x)>.786&&Math.abs(pos.getY(i)-belt-.132)<.085&&Math.abs(pos.getZ(i)-(c.model===6?1.76:.85))<.26;
 if(!mirror)kept.push(i,indices[j+1],indices[j+2])
 }
 geo.setIndex(kept)
 }
 }
if(dirt||c.panels){
 const {position:v,color:rgb,surface}=geo.attributes;
 for(let i=0;i<v.count;i++){
 if(surface.getX(i)===2||v.getY(i)>1.09)continue;
 const x=v.getX(i),y=v.getY(i),z=v.getZ(i);
 const grit=Math.sin(z*51+x*74+y*29);
 const stain=dirt*.084*Math.max(0,1-y+.19*grit);
 const scrape=c.panels?.[x>0?3:2];
 const scratch=scrape&&Math.abs(z-scrape.pos)<.81&&Math.abs(x)>.83&&Math.abs(y-.54)<.094?.31:0;
 rgb.setXYZ(i,...[rgb.getX(i),rgb.getY(i),rgb.getZ(i)].map((c,k)=>c*(1-stain)+stain*[.19,.124,.072][k]+scratch))
 }
 }
 group.add(new T.Mesh(geo,lacquer));root.add(group);
 for(const m of group.children){
 if(c.panels)crush(m,c.panels);m.castShadow=!m.material.isMeshBasicMaterial;m.receiveShadow=true
 }
 if(open.some(Boolean))splitDoors(group,c.model,open);
 else if(detail){
 const solid=[],windows=[],idx=geo.index.array;
 for(let i=0;i<idx.length;i+=3){
 const target=geo.attributes.surface.getX(idx[i])===2?windows:solid;
 target.push(idx[i],idx[i+1],idx[i+2])
 }
 if(windows.length){
 const panes=geo.clone();panes.setIndex(windows);geo.setIndex(solid);
 group.add(new T.Mesh(panes,glazing))
 }
 }
 if(detail&&!c.panels?.[0]?.broken){
 const [belt,top,front,nose]=[[.925,1.493,1.22,.68],[.97,1.54,1.25,.661],[.998,1.665,1.21,.59],[1.07,1.81,1.21,.49],[1.09,1.8,1.24,.554],[.826,1.32,1.12,.72],[1.21,2.19,2.11,.21]][c.model];
 for(const side of [-1,1]){
 const g=new T.BoxGeometry(.526,.022,.021);g.translate(.267,0,0);
 const blade=new T.Mesh(g,wiperMat);
 blade.position.set(side*.312-.245,belt+.047,front+.016);
 blade.userData.blade=true;blade.rotation.x=-Math.atan2(nose*.806,top-belt-.137);
 group.add(blade)
 }
 }
 if(c.model!==6&&(c.repair||c.hp===0)){
 const front=c.hp!==0||!c.panels?.[1],sign=front?1:-1;
 const length=front?.86:.52;
 const lid=new T.BoxGeometry(1.58,.049,length);lid.translate(0,0,length*.5*sign);
 const tint=new T.Color(c.paint||paint[c.model]);
 const n=lid.attributes.position.count,col=new Float32Array(n*3);
 for(let i=0;i<n;i++)tint.toArray(col,i*3);
 lid.setAttribute('color',new T.BufferAttribute(col,3));
 lid.setAttribute('surface',new T.BufferAttribute(new Uint8Array(n).fill(1),1));
 const m=new T.Mesh(lid,lacquer);m.userData.hinge=sign;
 m.position.set(0,[.93,.975,1.005,1.09,1.09,.83][c.model],front?1.22:-1.54);
 group.add(m)
 }
 if(c.kit)kit(group,c.kit,c.kit===1?spoiler:neon,c.model);
 entry={key,group};damaged.set(c.id,entry)
 }
 for(const m of entry.group.children){
 if(m.userData.blade)m.rotation.z=.026+sweep80;
 if(m.userData.hinge)m.rotation.x=-m.userData.hinge*(c.repair?1.05*Math.min(1,c.repair*3,(3-c.repair)*3):.32);
 const side=m.userData.side;if(side)m.rotation.y=-side*1.13*open[side>0?1:0]
 }
 entry.group.visible=true;
 entry.group.position.set(c.x,y,c.z);entry.group.rotation.set(pitch,c.yaw,roll,'YXZ')
 }
 const bevel=new RoundedBoxGeometry(1,1,1,1,.125);
 const smooth=(...args)=>shape(bevel,...args);
 // Cycle racks, bins and sheltered stops.
 const hoop=new T.TorusGeometry(1,.065,5,24);
 for(const side of [-1,1]){
 shape(hoop,side*.55,.35,0,.34,.34,.34,rubber);
 for(let j=0;j<6;j++)box(side*.55,.35,0,.645,.009,.011,steel,0,0,j*pi/6)
 }
 for(const [x,y,len,angle] of [[0,.69,.78,.12],[-.29,.515,.68,.57],[.24,.53,.74,-.48],[.47,.62,.7,.26],[-.14,.66,.52,.23]]){
 box(x,y,0,len,.041,.044,'#c65c30',0,0,angle)
 }
 box(.46,.77,0,.033,.49,.038,steel,0,0,.31);box(.4,.985,0,.047,.041,.45,rubber);
 box(-.14,.812,0,.22,.055,.11,rubber);save('bike');
 for(const x of [-.48,.48])shape(hoop,x,.124,0,.116,.116,.13,rubber);
 box(0,.174,0,1.01,.085,.226,ink);
 box(.42,.683,0,.067,1.06,.067,'#e7a328',0,0,.114);
 box(.36,1.194,0,.054,.05,.54,ink);
 save('scooter114',12);
 post(0,.46,0,.32,.92,ink);post(0,.89,0,.34,.086,steel);post(0,.945,0,.233,.026,rubber);
 for(let i=0;i<12;i++)box(.31*Math.cos(i*pi/6),.46,.31*Math.sin(i*pi/6),.058,.78,.056,'#81634d');
 save('bin');
 for(const s of [-1,1]){
 post(s*2.27,1.39,0,.056,2.78,steel);box(s*1.04,.24,.3,.08,.46,.5,ink)
 }
 box(0,2.78,.5,4.96,.135,1.66,ink);lit(0,2.685,.68,4.44,.038,.084,'#fff2cc');
 for(let i=0;i<4;i++)box(0,.47,i*.148+.1,3.55,.076,.139,'#a37047');
 box(0,.91,.065,3.57,.31,.069,'#9e724b');
 box(-1.84,1.78,.05,.64,1.02,.061,'#e9e3ce');
 for(let i=0;i<7;i++)box(-1.84,2.14-i*.114,.096,.51,.04,.012,i%2?ink:'#2f7597');
 save('shelter');
 const lampOffsets=[[.72,.997,-2.381],[.69,.81,-2.332],[.73,.967,-2.292],[.6,.89,-2.21],[.6,.91,-2.21],[.6,.65,-2.21],[.6,1.03,-2.21]];
 const lampPoint=new T.Vector3(),lampRotation=new T.Euler();

 // Pool by skeleton so crossing a block never forces a rig swap.
 const crowd=Array.from({length:3},()=>({used:0,actors:[]}));
 const outfits=['#b86e46','#477870','#c59b56','#77455b','#435871','#b25d57','#39616d','#727651','#e6d5b7','#252f49'].map((color,i)=>({
 coat:new T.Color(color),shoe:new T.Color([0xf3ede2,0x676269,0x38373d][i%3])
 }));
 const combinations=residents.length*outfits.length;
 // Furniture, planted verges, crossing lights.
 post(0,2.63,0,.085,5.26,ink);post(0,.42,0,.17,.84,steel);
 box(0,5.25,.66,.12,.13,1.41,ink);box(0,5.16,1.45,.58,.18,1.19,steel);

 lit(0,5.04,1.45,.48,.09,1.02,'#fff0b8');save('lamp');
 post(0,2.63,0,.085,5.26,ink);post(0,.42,0,.17,.84,steel);
 box(0,5.25,.66,.12,.13,1.41,ink);box(0,5.16,1.45,.58,.18,1.19,steel);
 save('cold97',20);
 for(let i=0;i<3;i++){
 box(0,.16,0,1.3,.32,1.28,'#948377');box(0,.32,0,1.14,.06,1.14,'#70553c');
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
 // Low bevelled kerbs stop before crossings. Drain covers are flush with the road.
 smooth(0,.044,0,1.465,.109,.262,'#a6a5a0');
 box(0,.036,0,1.494,.074,.25,'#65645f');save('curb',660);
 save('drain',80,prop('drain'));save('cover',60,prop('cover'));
 // A small terrier, trotting in diagonal pairs. Body, legs and tail are instanced separately.
 const tan='#ab7041',cream='#e4d1b4';
 ball(0,.405,0,.143,.166,.325,tan);
 ball(0,.474,.203,.148,.198,.16,cream);
 ball(0,.625,.297,.153,.15,.154,tan);
 ball(0,.595,.426,.092,.068,.118,cream);
 ball(0,.62,.524,.053,.038,.036,rubber);
 for(const s of [-1,1]){
 ball(.119*s,.648,.247,.057,.133,.083,'#68402b',-.36,0,-s*.25);
 ball(s*.074,.66,.413,.023,.022,.027,rubber)
 }
 shape(cylinder,0,.546,.249,.149,.037,.149,'#953531');save('hound');
 ball(0,-.146,0,.042,.171,.052,tan);ball(0,-.288,.021,.047,.042,.072,cream);save('paw',80);
 ball(0,.126,-.089,.035,.166,.036,tan,-.61);save('tail');
 // Roadside props use the same catalogue and impact times as the server.
 for(const side of [-1,1]){
 box(side*1.15,.46,0,.075,.92,.075,steel);
 box(side*1.15,.06,0,.21,.12,.23,ink);
 box(side*1.17,.76,0,.17,.115,.13,'#ffab34')
 }
 for(const y of [.4,.78])box(0,y,0,2.77,.1,.09,steel);
 for(let j=-4;j<=4;j++)box(j*.23,.585,0,.027,.33,.027,ink);
 save('rail');
 // Two pieces use a local pivot on the torn edge.
 for(const sign of [-1,1]){
 box(sign*1.15,.46,0,.075,.92,.075,steel);
 box(sign*1.15,.06,0,.21,.12,.23,ink);
 box(sign*1.17,.76,0,.17,.115,.13,'#ffab34');
 for(const y of [.4,.78])box(sign*.697,y,0,1.385,.1,.09,steel);
 for(let j=1;j<=4;j++)box(sign*j*.23,.585,0,.027,.33,.027,ink);
 save('half'+sign)
 }
 post(0,.45,0,.104,.9,'#d24823');post(0,.05,0,.194,.1,ink);
 for(const y of [.56,.77])post(0,y,0,.109,.091,white);
 save('bollard');
 post(0,1,0,.045,2,steel);
 box(0,1.87,0,.052,.78,.78,'#ffe053');
 for(const side of [-1,1])for(const j of [-1,1])box(.03*side,1.87+j*.134,.01,.025,.14,.435,ink,j*.77);
 save('chevron');
 post(0,.93,0,.045,1.86,steel);save('bentPost');
 box(0,0,0,.052,.78,.78,'#ffe053');
 for(const side of [-1,1])for(const j of [-1,1])box(.03*side,j*.134,.01,.025,.14,.435,ink,j*.77);
 save('plate');
 box(0,0,0,.046,.027,.16,'#e4b55d');save('flake');
 const streetPart=frontage('street');
 for(const id of ['iron111','grate111','paving111','crack111'])save(id,60,streetPart(id));
 const wires111=[];
 for(const a of atlas.furniture.filter(o=>o.id==='lamp')){
 const span=a.axis?31.5:49.5;
 const b=atlas.furniture.find(o=>o.id==='lamp'&&o.axis===a.axis&&(a.axis?o.x===a.x&&o.z===a.z+span:o.z===a.z&&o.x===a.x+span));
 if(b)wires111.push({a,b,span})
 }
 for(const span of [31.5,49.5]){
 for(let j=0;j<12;j++){
 const sag=u=>4.95-2.8*u*(1-u);
 const l=sag(j/12),r=sag((j+1)/12);
 box((j+.5)*span/12,(l+r)*.5,0,Math.hypot(span/12,r-l),.028,.028,rubber,0,0,Math.atan2(r-l,span/12))
 }
 save('wire'+span,40)
 }
 for(const id of ['lid102','engine102','refuse104','bin104','guitar104','delivery104','grit108'])save(id,10,streetPart(id));
 const facade85=streetPart('edge850').material.userData;
 for(const name of ['repair','poster','paper','cone','kiosk','wicket','hump','bag','coffee','umbrella'])save(name,48,streetPart(name));
 const glass=new T.MeshBasicMaterial({color:0x89cbdf,opacity:.16,transparent:true,depthWrite:false});
 save('glazing',24,new T.Mesh(new T.BoxGeometry(1.16,1.58,.401),glass));
 const dent=new T.CircleGeometry(1,13);dent.rotateX(-pi/2);dent.scale(.79,1,.46);
 save('dip',48,new T.Mesh(dent,new T.MeshBasicMaterial({color:0x14181c,opacity:.43,transparent:true,depthWrite:false})));
 const palm=new T.Vector3();
 save('detour97',10,streetPart('detour97'));
 const puddle97=new T.PlaneGeometry(2,2);puddle97.rotateX(-Math.PI/2);
 const jetTime={value:0};
 // A continuous turbulent core and an irregular feathered wet edge. Both
 // shaders only run on small, nearby accident meshes, never on the screen.
 const water97=(jet)=>new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
 uniforms:{t:jetTime},
 vertexShader:`uniform float t;varying vec2 tex;
 void main(){tex=uv;vec3 p=position;
 ${jet?'p.xz*=1.+.19*sin(uv.y*34.-t*15.+uv.x*6.283);p.x+=.16*uv.y*uv.y*sin(t*3.+uv.y);':''}
 gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);}`,
 fragmentShader:`uniform float t;varying vec2 tex;
 void main(){
 ${jet?`
 float a=tex.x*6.283;
 float f=.5+.5*sin(a*8.+tex.y*11.+sin(tex.y*27.-t*17.));
 float m=.5+.5*cos(a*23.-tex.y*51.+t*19.);
 float opacity=(1.-smoothstep(.4,1.,tex.y))*(.24+.47*f+.23*m);
 gl_FragColor=vec4(mix(vec3(.47,.71,.86),vec3(.98),.37*f+.42*m),opacity);
 `:`
 vec2 q=tex-.5;
 float r=length(q)*2.;
 float edge=r+.067*sin(q.x*34.)+.046*cos(q.y*43.)+.035*sin(q.x*144.+q.y*77.);
 float rings=pow(.5+.5*sin(r*65.-t*11.+sin(q.y*25.)),6.);
 gl_FragColor=vec4(vec3(.092,.17,.225)+rings*.19*(1.-r),.41*(1.-smoothstep(.54,.88,edge)));
 `}
 }`
 });
 save('pool97',16,new T.Mesh(puddle97,water97(false)));
 const jet=new T.CylinderGeometry(.46,.066,2.84,12,15,true);jet.translate(0,1.42,0);
 save('jet97',12,new T.Mesh(jet,water97(true)));
 const droplet=new T.OctahedronGeometry(.018);droplet.scale(1,3.6,1);
 save('drop97',256,new T.Mesh(droplet,new T.MeshBasicMaterial({color:0xe0f4ff,transparent:true,opacity:.72,depthWrite:false})));
 const spark97=new T.OctahedronGeometry(.032);spark97.scale(1,3.9,1);
 save('spark97',60,new T.Mesh(spark97,new T.MeshBasicMaterial({color:0xffcb71})));
 const items=[...atlas.furniture],stops=[];
 // Keep a clear path along the pavement and the garage entrances.
 for(const [row,z] of Z.entries())for(let block=0;block<3;block++){
 const start=9+123*block;
 for(const side of [-1,1]){
 const baySide=(row+block)%2?-1:1;
 if(side!==baySide)items.push({x:start+61.5-8,z:z+side*8.18,id:'repair',yaw:side===1?pi:0});
 items.push({x:start+31,z:z+side*5.18,id:'poster',yaw:.16*pi*side});
 for(const d of [19,47,92])items.push({x:start+d,z:z+side*4.68,id:'paper',yaw:0})
 }
 }
 for(const axis of [0,1]){
 const span=axis?87:123,angle=axis?pi/2:0;
 for(const center of axis?X:Z)for(let i=0;i<3;i++){
 const start=9+i*span;
 const add=(id,d,k)=>items.push({id,yaw:angle,x:axis?center+k:start+d,z:axis?start+d:center+k});
 for(const s of [-1,1]){
 for(let d=9;d<span-8.5;d+=1.5)add('curb',d,4.34*s);
 for(let d=11;d<span-9;d+=22.5)add('drain',d,3.93*s)
 }
 for(const side of [-1,1]){
 add('hump',39,side*1.555);add('dip',51,side*1.88)
 }
 add('cover',span*.303,.86);add('cover',span*.723,-.7)
 }
 }
 for(let axis=0;axis<=1;axis++){
 const roads=axis?X:Z;
 for(const center of roads)for(const side of [-1,1]){
 const yaw=axis?-side*pi/2:side<0?0:pi;
 for(let i=0;i<3;i++){
 const span=axis?87:123,begin=i*span+9;
 for(let j=0;j<5;j++){
 const d=begin+12+(span-24)*j/4;
 const offset=center+side*4.93;
 if(j===3){
 items.push({x:axis?offset:d+2,z:axis?d+2:offset,yaw,id:'bike'})
 }
 if(j===2&&side===1&&!axis){
 const stop={...atlas.shelters[Z.indexOf(center)*3+i],yaw,id:'shelter'};
 items.push(stop,{id:'poster',x:stop.x-2.48,z:stop.z-.5,yaw:pi/2});stops.push(stop)
 }
 if(j===2&&atlas.garages.some(g=>Math.hypot(g.x-(axis?offset:d),g.z-(axis?d:offset))<7))continue;
 if(j%2){
 const id='tree'+Math.floor(rand()*3);
 const shift=axis&&j===1&&side===1&&atlas.bridges95.some(b=>b.x===center&&b.z===begin+18)?4:0;
 items.push({x:axis?offset:d,z:axis?d+shift:offset,yaw,id})
 }
 }}
 }}
 // Cars on each axis start in waves. Braking and acceleration share the same ramp.
 save('mirror85',12,new T.Mesh(new RoundedBoxGeometry(.252,.14,.164,2,.06),spoiler));
 const district=blocks({X,Z,atlas,cam,root,items,save,stamp,streetPart,onScreen,lights});
 const response=responseScene({atlas,save,stamp,part:streetPart,cam,onScreen,lights,pedestrian});
 const extras=boulevard({atlas,cam,save,stamp,lights,onScreen});
 const cycle=26,pedestrians=[];
 for(let axis=0;axis<=1;axis++){
 const roads=axis?X:Z,span=axis?87:123;
 for(const lane of roads)for(const dir of [-1,1]){
 for(let i=0;i<3;i++){
 const origin=9+i*span,available=residents.map(p=>p.id);
 // One draw per person, as before, so the rest of the seeded city stays unchanged.
 function nextLook(){
 const n=Math.floor(rand()*available.length*outfits.length);
 const person=available.splice(Math.floor(n/outfits.length),1)[0];
 return person+residents.length*(n%outfits.length)
 }
 const sector=atlas.sectors.slice(0,9).find(s=>(axis?s.y:s.x)*3===origin+9&&
 (axis?s.x:s.y)*3+(dir<0?(axis?s.w:s.h)*3:0)===lane+dir*9);
 for(let j=0;j<9;j++)pedestrians.push({sector,axis,refuge:lane+dir*8.26,side:lane+dir*(5.85+1.92*rand()),origin:origin+9,length:span-18,phase:rand()*span*2,speed:1.62+rand()*.56,model:nextLook(),size:.97+rand()*.06})
 }
 }}
 pedestrians.forEach((p,i)=>plan(p,i%9));
 // Friends leave together, walk abreast, then turn towards one another over coffee.
 for(let i=0;i<pedestrians.length;i+=9){
 const a=pedestrians[i],b=pedestrians[i+3];
 if(!a.sector||![0,1,3,7].includes(a.sector.place))continue;
 const offset=a.side>a.refuge-.98&&a.side<a.refuge+.98?Math.sign(a.side-a.refuge||1)*.77:Math.sign(a.refuge-a.side)*.77;
 b.start=a.start;b.speed=a.speed;b.side=a.side+offset;
 const move=q=>({...q,b:q.b+offset*Math.max(0,1-Math.abs(q.b-a.side)*.49)});
 b.legs=a.legs.map(l=>{
 const from=move(l.from);
 return {...l,from,to:l.from===l.to?from:move(l.to)}
 });
 for(const [p,dir] of [[a,offset],[b,-offset]])for(const l of p.legs)if(l.activity==='phone'){
 l.activity='chat';l.angle=p.axis?Math.sign(dir)*pi/2:dir>0?0:pi
 }
 }
 for(const {x,z} of stops){
 const n=mod(Math.floor(x*11+z),combinations);
 const block=pedestrians.find(p=>!p.axis&&p.length===105&&Math.abs(p.refuge-z)<.5&&p.origin<x&&p.origin+p.length>x);
 [0,31,7,14].forEach((offset,j)=>pedestrians.push(stopPlan(x,z,mod(n+offset,combinations),j,block)))
 }
const boards111=new Map();
 function timetable(stop,time){
 let sign=boards111.get(stop.id);
 if(!sign){
 const c=document.createElement('canvas');c.width=384;c.height=72;
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 const mesh=new T.Mesh(new T.PlaneGeometry(2.37,.448),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));
 mesh.position.set(stop.x,2.301,stop.z-.29);mesh.rotation.y=Math.PI;
 root.add(mesh);sign={mesh,tex,ctx:c.getContext('2d'),witness:{pace:0,turn:0,run:0,walking:0}};
 boards111.set(stop.id,sign)
 }
 sign.mesh.visible=true;
 const tick=Math.floor(time);
 if(sign.last!==tick){
 sign.last=tick;
 let eta=104;
 for(const offset of [0,26]){
 const bus=atlas.bus(stop.row,time,offset);
 if(bus.from===stop.id&&bus.open)eta=0;
 if(bus.from===stop.id&&bus.eta>20)eta=Math.min(eta,Math.max(0,bus.eta-22));
 for(let i=0;i<4;i++){
 const leg=atlas.bus(stop.row,time+bus.eta+i*26+.01,offset);
 if(leg.from===stop.id)eta=Math.min(eta,bus.eta+i*26+(leg.open?0:4))
 }
 }
 const g=sign.ctx;
 g.fillStyle='#101f26';g.fillRect(0,0,384,72);
 g.font='bold 33px Arial';g.fillStyle='#ffc25e';
 g.fillText('11   •   '+(eta>0?'через '+Math.ceil(eta)+' с':'Посадка'),16,48);
 sign.tex.needsUpdate=true
 }
 return sign.witness
 }
 const riders114=Array.from({length:12},()=>({pace:0,walking:0,turn:0,run:0}));
 let refresh=-1,close110=0;
 const near=(x,z,pos,r=57)=>(x-pos.x)**2+(z-pos.z)**2<r*r;
 function pedestrian(x,z,yaw,i,s,r,time){
 if(!onScreen(x,1,z,3))return;
 lights.shadow(x,z,yaw);
 const person=residents[i%residents.length],outfit=outfits[Math.floor(i/residents.length)],pool=crowd[person.gear.actor];
 let actor=pool.actors[pool.used++];
 if(!actor){
 actor=citizen(new T.Group());root.add(actor.root);pool.actors.push(actor)
 }
 const size=person.height*s*.98;
 actor.root.visible=true;actor.root.position.set(x,0,z);
 actor.root.rotation.y=yaw;actor.root.scale.set(size,size,size);
 actor.cycle114=r.cycle114||0;
 actor.guitar104=!!r.guitar104;
 actor.uniform90=r.uniform90;
 actor.look95=time<r.until?Math.sin((r.threat95??yaw)-yaw):0;
 actor.startle95=Math.min(1,Math.max(0,((r.warn||0)-time)*2));
 actor.impact95=r.impact95;actor.strength95=r.strength95;
 if(r.uniform90)actor.dye.setHex(r.uniform90);else actor.dye.copy(outfit.coat);
 actor.shoe.copy(outfit.shoe);
 actor.fall=Math.max(0,(r.down||0)-time);actor.identity=r;actor.alert=r.until>time;
 actor.cold75=!!(settings.weather===3&&!r.walking&&!r.sitting);
 actor.call85=!!r.call85&&!actor.alert;
 actor.camera75=!actor.alert&&(!!r.photo85||!!(!r.call85&&r.phone&&!r.walking&&i%3===1&&!cam.userData.storm));
 const sn=Math.sin(yaw),cs=Math.cos(yaw),stride=.19*r.walking*Math.sin(r.pace);
 const l=atlas.surface(x+.146*cs+sn*stride,z-.146*sn+cs*stride);
 const b=atlas.surface(x-.146*cs-sn*stride,z+.146*sn-cs*stride);
 const sole=Math.max(0,Math.min(l,b));
 actor.root.position.y=sole+(r.cycle114===2?.163:0);actor.leftStep=l-sole;actor.rightStep=b-sole;
 if(r.guitar104||r.courier){
 const d=(r.guitar104?.29:-.287)*size;
 stamp(r.guitar104?'guitar104':'delivery104',x+sn*d,sole+size*(r.guitar104?.84:.94),z+cs*d,yaw,size)
 }
 actor.sitting=!!r.sitting;actor.chat=!!r.chat;actor.phone=!!r.phone&&!actor.alert;
 if(r.walking>.4&&cam.userData.splash&&cam.position.distanceToSquared(actor.root.position)<115)
 cam.userData.splash(r,x,z,yaw,r.pace);
 const accessory=!r.cycle114&&!r.guitar104&&!actor.phone&&!actor.sitting&&!actor.alert&&!r.courier&&!r.pet&&actor.fall===0&&cam.position.distanceToSquared(actor.root.position)<(cam.userData.light?81:210);
 actor.held=accessory?(cam.userData.storm?'umbrella':r.chat?'coffee':i%4===0?'coffee':i%4===2?'bag':null):null;
 if(!r.pet&&!actor.fall)district.breath(x,z,yaw,(r.sitting?1.11:1.56)*size);
 actor.phase=r.pace;actor.walking=r.walking;actor.run=r.run;actor.turn=r.turn;
 const distance=cam.position.distanceToSquared(actor.root.position);
 const cap110=cam.userData.low75?8:cam.userData.light?16:32;
 const far=(distance>9&&++close110>cap110)||distance*(1+(cam.userData.speed||0)*.65)>(cam.userData.budget105?24:actor.pose80===r&&actor.far105?42:55);
 actor.far105=far;
 actor.reduced=distance>(far?196:16);
 const bucket=Math.floor(time*(cam.userData.low75?10:cam.userData.speed>.56?14:20));
 if(!far||!cam.userData.light||actor.pose80!==r||actor.tick80!==bucket){
 animateCitizen(actor,person,time,far);actor.pose80=r;actor.tick80=bucket
 }
 if(actor.held){
 actor.bones[5].getWorldPosition(palm);
 const cover=actor.held==='umbrella';
 stamp(actor.held,palm.x,cover?size*1.995:palm.y,palm.z,yaw,1,cover?0:.08*Math.sin(r.pace))
 }
 if(actor.phone&&!actor.mobile){
 actor.mobile=new T.Mesh(new RoundedBoxGeometry(.081,.147,.016,1,.006),new T.MeshStandardMaterial({color:0x203147}));
 actor.mobile.position.set(0,.095,.024);actor.mobile.rotation.x=1.23;actor.bones[5].add(actor.mobile)
 }
 if(actor.mobile)actor.mobile.visible=actor.phone;
 if(r.courier&&!actor.parcel){
 actor.parcel=new T.Mesh(parcel,paper);actor.parcel.position.set(0,1.29,-.24);
 actor.root.add(actor.parcel)
 }
 if(actor.parcel)actor.parcel.visible=!!r.courier;
 if(r.pet&&cam.position.distanceToSquared(actor.root.position)<289){
 const dx=Math.sin(yaw),dz=Math.cos(yaw),u=x+dx*.58+dz*.65,v=z+dz*.58-dx*.65;
 const hop=Math.abs(Math.cos(r.pace*1.6))*.042*r.walking;
 stamp('hound',u,hop,v,yaw);stamp('tail',u-.27*dx,.45+hop,v-.27*dz,yaw+.64*Math.sin(time*6));
 for(const a of [-1,1])for(const b of [-1,1]){
 const step=Math.sin(r.pace*1.6)*a*b*r.walking;
 stamp('paw',u+.198*a*dx+.086*b*dz,.314+hop,v+.198*a*dz-.086*b*dx,yaw,1,step*.59)
 }
 lights.shadow(u,v,yaw)
 }

 if(!actor.model.frustumCulled){
 actor.model.boundingSphere=new T.Sphere(new T.Vector3(0,.9,0),1.25);
 actor.model.frustumCulled=true
 }
 }
 // Keep each walker on its own pavement or crossing. Remember the retreat
 // target briefly so the walker does not oscillate when the danger passes.
 const walkers=new Map();
 const stages104=pedestrians.filter((p,i)=>!p.axis&&i%27===0).map(p=>({
 x:p.origin+p.length*.41,z:p.refuge,dir:Math.sign(p.side-p.refuge),
 people:Array.from({length:4},(_,i)=>({walking:0,run:0,turn:0,pace:0,guitar104:i===0,chat:i>0}))
 }));
 const visits114=new Map();
 const motorists=new Map(),errands=[],shoppers80=cam.userData.shoppers80=[];
 // Find actual shop entrances with a clear approach on both sides of a trip.
 for(const s of atlas.sectors){
 if(![0,2,3,5].includes(s.place))continue;
 for(let n=0;n<s.w*s.h;n++){
 if(s.data[n]!=='H'||s.data[n-1]==='H'||s.data[n-s.w]==='H')continue;
 for(const dir of [-1,1]){
 const front=n+1+(dir>0?2:-1)*s.w;
 if(s.data[front]!=='.'||s.data[front+dir*s.w]!=='.')continue;
 errands.push({x:(s.x+n%s.w+1.5)*3,z:(s.y+Math.floor(n/s.w)+1)*3,dir,seed:n,turn:0,run:0});
 break
 }
 }
 }
 const parcel=new RoundedBoxGeometry(.36,.32,.22,1,.04);
 const paper=new T.MeshStandardMaterial({color:0xdb923a});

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
 if(h.crash&&!cross&&i%4!==0&&dx*dx+dz*dz<132){
 r.scene85=h;r.watch85=time+3.9+i%3
 }
 if(h.contact&&dx*dx+dz*dz<1.28&&!(r.down+2>time)){
 r.down=time+.78;r.impact95=Math.atan2(dx,dz);r.strength95=Math.min(1,(h.speed||9)/14)
 }
 if(score<=risk)continue;
 risk=score;r.threat95=Math.atan2(-dx,-dz);
 const sign=cross?(r.u<(start+end)/2?-1:1):(axis?dz:dx)>=0?1:-1;
 r.goal=cross?(sign<0?start:end):Math.max(start,Math.min(end,r.u+sign*4.5));
 r.until=time+1.15;r.warn=time+.58
 }
 const wet=cam.userData.storm&&!cross;
 const panic=time<r.until;
 const watch=!panic&&!cross&&time<r.watch85&&!r.sitting&&!r.pet;
 const target=panic?r.goal:watch?r.u:u;
 const advance=(a,b,v)=>a+Math.max(-v,Math.min(v,b-a));
 const before=r.u,prev=r.b;
 r.u=advance(r.u,target,dt*(r.down>time?.72:panic?5.4:2.65));
 r.b=advance(r.b,watch?r.b:panic&&!cross?side:b+(wet&&motion?district.avoid(axis,u,b):0),dt*3.4);
 const du=r.u-before,db=r.b-prev,walk=Math.hypot(du,db);
 if(walk>.0001)r.angle=Math.atan2(axis?db:du,axis?du:db);
 else if(!panic&&(motion||!cross))r.angle=yaw;
 if(watch)r.angle=Math.atan2(r.scene85.x-(axis?r.b:r.u),r.scene85.z-(axis?r.u:r.b));
 const da=r.angle-(r.facing??r.angle);
 r.facing=(r.facing??r.angle)+Math.atan2(Math.sin(da),Math.cos(da))*(1-Math.exp(-13*dt));
 r.pace+=walk*(panic?2.22:4.2)*(.927+.025*(i%7));
 let a=axis?r.b:r.u,d=axis?r.u:r.b;
 if(!cross)for(const g of atlas.garages){
 if(g.axis!==axis||Math.abs((axis?g.x:g.z)-r.b)>3)continue;
 const delta=Math.abs((axis?g.z:g.x)-r.u);
 if(delta>=11)continue;
 const t=Math.min(1,(11-delta)/4);
 const detour=r.b+t*((axis?g.x:g.z)-g.side*1.75-r.b);
 if(axis)a=detour;else d=detour
 }
 if(axis&&!cross){
 for(const bridge of atlas.bridges95){
 const side=a>bridge.x?1:-1;
 const q=(d-bridge.z)*side;
 if(q< -1||q>9.6||Math.abs(a-bridge.x)>8.1)continue;
 const blend=T.MathUtils.smoothstep(q,-1,1.1)*(1-T.MathUtils.smoothstep(q,7.45,9.6));
 a+=side*Math.max(0,7.76-Math.abs(a-bridge.x))*blend
 }
 }
 const blend=1-Math.exp(-12*dt);
 r.walking=(r.walking??motion)*(1-blend)+(walk>.0001?1:0)*blend;
 r.run=(r.run||0)*(1-blend)+(panic?1:wet?.23:0)*blend;
 r.turn=Math.sin(da)*.65;
 const task=id.activity,arrived=!panic&&Math.hypot(r.u-u,r.b-b)<.19;
 r.pet=id.role==='dog';
 r.sitting=arrived&&(task==='sit'||task==='read');
 r.chat=arrived&&task==='chat';
 r.courier=task==='deliver';
 r.call85=watch&&i%3===1;r.photo85=watch&&!r.call85;
 r.phone=watch||!panic&&(task==='read'||task==='phone'||task==='pickup'||(cross&&!wet&&i%7===2));
 pedestrian(a,d,r.facing,i,s,r,time);
 if(!window.visuals?.photo&&r.warn>time)stamp('alert',a,.08*Math.sin(time*13),d,0,s)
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
 const shops=atlas.garages.map((g,i)=>{
 const group=new T.Group();root.add(group);group.position.set(g.x,0,g.z);
 const bay=streetPart('bay70'+i%3);bay.position.z=1.76;group.add(bay);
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
 const debrisPaint=new T.MeshStandardMaterial({color:0x495360,metalness:.61,roughness:.29});
 save('bumper75',4,new T.Mesh(new RoundedBoxGeometry(1.46,.218,.242,1,.072),debrisPaint));
 save('door75',4,new T.Mesh(new RoundedBoxGeometry(.158,.716,.88,1,.052),debrisPaint));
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
 const history=new Map();
 function vehicle(c,time,crew){
 const pickup=c.hp===0?T.MathUtils.smoothstep(time-c.hit,19.3,21.4):0;
 if(pickup&&!c.pickup85){
 const travel=3.49*pickup+Math.max(0,time-c.hit-21.4)**2*3.68;
 c={...c,x:c.x+travel*Math.sin(c.yaw),z:c.z+travel*Math.cos(c.yaw)}
 }
 lights.car(c);
 const {x,z,yaw,model,hp=100}=c;
 const age=time-(c.hit??-3),jolt=Math.max(0,1-age*3);
 if(!cam.userData.low75&&Math.abs(c.v)>.5){
 const dist=(x-cam.position.x)**2+(z-cam.position.z)**2;
 if(dist<529){
 let far=passing90[0];for(const v of passing90)if(v.w>far.w)far=v;
 if(dist<far.w)far.set(x,z,model%2,dist)
 }
 }
 if(hp>0&&!cam.userData.light&&cam.userData.mist>.006&&cam.userData.lamps>.34&&Math.hypot(cam.position.x-x,cam.position.z-z)<22){
 for(const s of [-.68,.68])stamp('beam90',x+2.16*Math.sin(yaw)+s*Math.cos(yaw),0,z+2.16*Math.cos(yaw)-s*Math.sin(yaw),yaw)
 }
 district.vehicle(c,age,crew);
 const detail=(c.driver!=null||crew>0)&&hp>0&&Math.hypot(cam.position.x-x,cam.position.z-z)<(cam.userData.light?18:30);
 if(hp>0&&(c.repair||c.boot102>time)&&Math.abs(c.v)<1){
 const repair=!!c.repair,left=repair?c.repair:c.boot102-time;
 const up=T.MathUtils.smoothstep(Math.min(left,(repair?3:7)-left),0,.37);
 const dir=repair?1:-1,base=[.925,.97,.998,1.07,1.09,.826,1.21][model];
 const hinge=repair?1.23:model===6?2.21:model===4?2.04:1.48;
 const lift=repair?base+.04:model===6?1.84:[2,3].includes(model)?base+.58:base+.06;
 const a=x+dir*hinge*Math.sin(yaw),b=z+dir*hinge*Math.cos(yaw),angle=yaw+(repair?0:pi);
 if(up>.01){
 stamp('lid102',a,lift,b,angle,1,-up*1.22);
 if(repair&&up>.25)stamp('engine102',a,lift-.016,b,angle)
 }
 }
 const tail=suspension(c,time,history.get(c.id),detail?atlas.surface:null);
 if(!hp&&age<18)for(const side of [-1,1]){
 const panel=c.panels?.[side>0?3:2];
 if(panel?.depth>=48)runningGear.loose(c,age,side,panel.pos>=0?1:-1)
 }
 const wreck=hp===0&&(c.panels?.[2]?.depth>=49||c.panels?.[3]?.depth>=49);
 const u=wreck?T.MathUtils.clamp(age/.93,0,1):0;
 const trajectory=wreck&&window.roll75;
 const frame=Math.min(90,Math.max(0,age*45)),a=trajectory?.[Math.floor(frame)],b=trajectory?.[Math.ceil(frame)];
 const angle=a?T.MathUtils.lerp(a[0],b[0],frame%1):u*(2-u)*Math.PI;
 const roll=angle*(c.panels?.[2]?.depth>=49?1:-1);
 const height=[1.55,1.57,1.63,1.81,1.8,1.32,2.65][model];
 const drop=pickup?1.04*pickup+(wreck?height:-.17)+.17*Math.sin(pi*pickup):a?T.MathUtils.lerp(a[1],b[1],frame%1)*Math.max(1,height/1.54)-height*.5*Math.cos(roll):wreck?height*(1-Math.cos(roll))*.5+Math.abs(Math.sin(roll))*1.23:hp===0?-.17:detail?tail.heave+(tail.lift90||0):0,pitch=hp===0?.082*(1-pickup)-.245*Math.sin(pi*pickup):.069*jolt*Math.sin(age*31)+(detail?tail.pitch:0);
 if(c.flat108&&hp>0&&Math.abs(c.v)>2&&!cam.userData.low75){
 const sn=Math.sin(yaw),cs=Math.cos(yaw),u=c.flat108*.81;
 for(let j=0;j<3;j++){
 const t=mod(time*3+j/3,1),v=1.38-t*1.48;
 stamp('grit108',x+u*cs+v*sn,drop+.028+.17*t*(1-t),z-u*sn+v*cs,yaw+t,.51*(1-t),t*7)
 }
 }
 if(detail){
 runningGear.draw(c,tail);
 tyres.car(c,tail)
 }
 const previous105=history.get(c.id)?.lod105;
 history.set(c.id,tail);
 if(c.indicator114){tail.blink=time+.14;tail.side=c.indicator114}
 if(!wreck&&(tail.stop>time||tail.blink>time||hp===0)){
 for(const k of [-1,1]){
 const flashing=(hp===0||tail.side===k&&tail.blink>time)&&time%1<.48;
 if(!flashing&&tail.stop<=time)continue;
 const [width,height,back]=lampOffsets[model];
 lampRotation.set(pitch,yaw,detail?tail.roll:0,'YXZ');
 lampPoint.set(width*k,height,back).applyEuler(lampRotation);
 lights.stop(x+lampPoint.x,drop+lampPoint.y,z+lampPoint.z,yaw,flashing)
 }
 }
 if(detail||c.paint||c.kit||c.panels||doors.has(c.id))bentCar(c,drop,pitch,detail?tail.roll:roll,detail);else{
 const distance=Math.hypot(cam.position.x-x,cam.position.z-z)*(cam.userData.low75?1.47:1);
 const band=distance<10?0:distance<23?1:distance<40?2:3;
 const old=previous105;
 const level=old!=null&&Math.abs(band-old)===1&&Math.abs(distance-[10,23,40][Math.min(old,band)])<1.65?old:band;
 tail.lod105=level;
 const id=['car','lod0','lod1','lod2'][level];
 stamp(id+model,x,drop,z,yaw,1,pitch)
 }
 for(const k in c.panels){
 const panel=c.panels[k],t=time-panel.broken;
 if(+k>=2&&panel.depth>=26&&panel.pos>-.38&&t>=0&&t<2.6){
 const side=+k===3?1:-1,a=Math.min(1,t/1.16),v=1+1.7*a*(2-a);
 const y=Math.max(.096,1.19+1.38*t-5*t*t)+Math.max(0,.32*Math.sin((t-.646)*9))*Math.max(0,1-t);
 stamp('mirror85',x+side*v*Math.cos(yaw)+.85*Math.sin(yaw),y,z-side*v*Math.sin(yaw)+.85*Math.cos(yaw),yaw+9*a,1,a*12.6)
 }
 if(!(t>=0&&t<.71))continue;
 const side=+k>1,sign=+k===0||+k===3?1:-1;
 for(let j=0;j<(cam.userData.low75?8:22);j++){
 const angle=j*2.4,len=t*(2+j%7*.72),height=1.45+(1.4+j%5)*t-11*t*t;
 if(height<=0)continue;
 const dx=(side?sign:panel.pos)+Math.sin(angle)*len,dz=(side?panel.pos:sign*1.12)+Math.cos(angle)*len;
 stamp('splinter',x+dx*Math.cos(yaw)+dz*Math.sin(yaw),height,z+dz*Math.cos(yaw)-dx*Math.sin(yaw),angle+t*9,1,t*15+j)
 }
 }
 if(hp>=65)return;
 if(!hp&&age<13.94){
 const fire=Math.min(1,age*2,(14-age)*.4);
 const fx=x+Math.sin(yaw)*1.63,fz=z+Math.cos(yaw)*1.63;
 for(let j=0;j<(cam.userData.low75?4:9);j++){
 const a=mod(time*1.83+j*.371,1);
 stamp(j%2?'fire90':'gold90',fx+.31*Math.sin(4*j+a),.94+.91*a,fz+.31*Math.cos(7*j+a),a,fire*(1-a)*.44)
 }
 lights.beacon(fx,1.1,fz,0xff6924)
 }
 const density=cam.userData.budget105?3:hp===0?(age>14?2:9):hp<35?7:4;
 for(let i=0;i<density;i++){
 const f=mod(time*(hp===0?.71:.97)+i/density,1),angle=i*3.81+c.id;
 const a=x+Math.sin(yaw)*1.72+Math.sin(angle+f*4)*(.19+f*.27)+f*(.49+.23*Math.sin(time*.86)-Math.sin(yaw)*c.v*.095);
 const b=z+Math.cos(yaw)*1.72+Math.cos(angle+f*4)*.26-f*Math.cos(yaw)*c.v*.095;
 stamp('soot'+(hp===0?2:hp<35?1:0),a,1.28+f*(hp===0?3.4:1.9),b,angle+time,(.36+Math.sin(f*pi)*.72)*(1-f*f)*(hp===0?1.32:.72))
 }
 }

 let debris;
 cam.userData.releaseDebris=()=>debris?.dispose();
 return function drawStreets(pos,match,below,actors,effects,player){
 close110=0;shoppers80.length=0;
 const time=match.transit,hazards=[];
 for(const v of passing90)v.w=999;
 root.visible=!below;
 if(below)return;
 const wet=settings.weather===1||match.event==='Ливень'||window.visuals?.raining;
 lacquer.userData.wet.value=cam.userData.film||0;
 sweep80=wet?.68*(1-Math.cos(time*7.9)):0;
 for(const group of templates.values())for(const mesh of group)mesh.count=0;
 facade85.power.value=cam.userData.lamps||0;facade85.hours.value=time;
 jetTime.value=time;district.begin(pos,time,settings.weather===3,wet);
 if(!player.auto&&!player.deck&&player.inside<0)district.breath(player.x/16,player.y/16,player.face||0,1.56);
 tyres.begin(time,wet,settings.weather===3||+window.visuals?.seasonView===2);
 lights.begin(match,pos,player.auto);lacquer.userData.dark.value=match.dark||match.black>0?1:0;
 for(const pool of crowd){
 for(let j=0;j<pool.used;j++)pool.actors[j].root.visible=false;
 pool.used=0
 }
 if(time<refresh||time-refresh>(cam.userData.light?.13:match.dark?.045:.085)){refresh=time;renderer.shadowMap.needsUpdate=true}
 for(const d of damaged.values())d.group.visible=false;
 drawShops(pos,actors,time);
 for(const p of actors){
 if(p.deck||p.x<0||p.caught||p.inside>=0)continue;
 if(p.auto){
 const c=p.auto;
 if(c.driver!==p.id)continue;
 if(near(c.x,c.z,pos,65)){
 if(!cam.userData.cabin||player.auto?.id!==c.id)vehicle(c,time,actors.filter(q=>q.auto?.id===c.id).length);else lights.car(c);
 if(!window.visuals?.photo&&!c.hide109)stamp(player.auto?.id===c.id?'driver':p.r===player.r?'ally':'other',c.x,2.88+.09*Math.sin(time*4),c.z,time*2);
 if(c.chasing){
 const side=Math.floor(time*5)%2;
 stamp('beacon'+side,c.x+(side-.5)*.77*Math.cos(c.yaw),[1.5,1.79,1.56,1.5,1.56,1.5,2.12][c.model],c.z-(side-.5)*.77*Math.sin(c.yaw),c.yaw)
 }
 if(c.horn>1||Math.abs(c.v)>1){
 hazards.push({x:c.x,z:c.z,radius:c.horn>1?14:5,speed:Math.abs(c.v),contact:Math.abs(c.v)>5});
 hazards.push({x:c.x+Math.sin(c.yaw)*c.v*.58,z:c.z+Math.cos(c.yaw)*c.v*.58,radius:6})
 }
 }
  }else if(p.dashing||p.noise>0||p.slide||p.ride&&p.moving||
 p.moving&&actors.some(q=>q.r!==p.r&&!q.caught&&q.deck===p.deck&&Math.hypot(q.x-p.x,q.y-p.y)<150))
 hazards.push({x:p.x/16,z:p.y/16,radius:p.dashing?5:3.6})
 }
 for(const e of effects)if(!e.deck&&['smoke','pulse','stone','decoy','crash'].includes(e.type))
 hazards.push({crash:e.type==='crash',x:e.x/16,z:e.y/16,radius:Math.max(5,e.r/16+3)});
 // Separate download and heap. Thin clients keep the existing ballistic effects.
 if(!window.physicsLoading&&!window.createDebris70&&!window.inlinePhysics70&&navigator.deviceMemory!==2&&time>2){
 window.physicsLoading=true;
 startImpacts()
 }
 if(!debris&&window.createDebris70&&effects.some(e=>e.type==='crash'))debris=window.createDebris70(cam.userData.low75?10:cam.userData.light?24:window.visuals?.quality==="ultra"?64:28);
 debris?.(time,effects,pos,stamp);
 for(const e of effects)if(e.type==='crash'){
 const t=e.dur-e.life;
 for(let i=0;i<21;i++){
 const angle=i*2.4+e.id,speed=4+(i%6)*1.76;
 const y=.91+t*(3.2+i%5)-11*t*t;
 if(y>0)stamp('spark',e.x/16+Math.sin(angle)*speed*t,y,e.y/16+Math.cos(angle)*speed*t,angle,Math.max(.1,1-t*1.36),Math.atan2(22*t-3.2-i%5,speed))
 }
 }
 for(const key in match.broken){
 if(!key.startsWith('pane/'))continue;
 const [start,x,z,side]=match.broken[key],t=time-start;
 if(t<0||t>9||!near(x,z,pos,cam.userData.low75?11:21))continue;
 for(let i=0;i<(cam.userData.light?12:27);i++){
 const v=i%6*.58,land=(v+Math.sqrt(v*v+28.06))/9.81;
 const elapsed=Math.max(0,t-land),u=Math.min(t,land)+.22*(1-Math.exp(-elapsed*4));
 const y=t<land?1.43+t*v-4.905*t*t:.047+.27*Math.exp(-elapsed*5)*Math.abs(Math.sin(elapsed*18));
 stamp('splinter',x+u*2*Math.cos(i*4),y,z+side*u*(.5+i%5*.28),i+u*6,1.36*Math.min(1,9-t),t<land?i+11*t:pi/2)
 }
 }
 extras(pos,match,player,hazards);
 response(match,pos,hazards);
 for(const sign of boards111.values())sign.mesh.visible=false;
 for(const stop of stops){
 if(!near(stop.x,stop.z,pos,cam.userData.low75?11:28)||!onScreen(stop.x,1,stop.z,5))continue;
 const r=timetable(stop,time);
 const age=time-(match.witness114?.[stop.id]??-10);
 r.call85=age<4;r.phone=age<4;r.photo85=!r.phone&&time%11<2;
 pedestrian(stop.x+1.37,stop.z-.94,pi+.29*Math.sin(time),2,1,r,time)
 }
 if(!cam.userData.low75)for(const {a,b,span} of wires111){
 if(match.broken[a.key]||match.broken[b.key]||!near((a.x+b.x)/2,(a.z+b.z)/2,pos,cam.userData.light?35:62))continue;
 stamp('wire'+span,a.x,0,a.z,a.axis?-pi/2:0)
 }
 for(let i=0;i<12;i++){
 const r=riders114[i],t=mod(time+i*11,48),dir=t<24?1:-1;
 const x=22+123*(i%3)+97*(1-Math.cos(pi*t/24))*.5,z=9+87*Math.floor(i/3)-5.89;
 if(!near(x,z,pos,cam.userData.low75?8:27)||!onScreen(x,1,z,3))continue;
 const yaw=dir*pi/2;
 r.cycle114=i%2?2:1;r.courier=i%2===1;r.pace=x*1.9;
 stamp(r.courier?'scooter114':'bike',x,.095,z,yaw-pi/2);
 pedestrian(x,z,yaw,i+1,1,r,time)
 }
 const fleet=atlas.fleet(match,actors);
 let reserved=null,best=5.25;
 if(player.gear?.model>=0&&!player.usedCar&&!player.auto&&!player.deck){
 for(const base of fleet){
 const c=match.cars?.[base.id]??base;
 if(c===true||c.medic||c.ownerTag||c.hp===0||c.slideAxis||c.v>.45)continue;
 const d=Math.hypot(c.x-player.x/16,c.z-player.y/16);
 if(d<best){best=d;reserved=c}
 }
 }
 for(const base of fleet){
 const car=match.cars?.[base.id]??base;
 if(car===true||!near(car.x,car.z,pos,cam.userData.low75?26:Math.min(cam.userData.reach105||68,cam.userData.light?46:68)))continue;
 const {x,z,yaw,model}=car;
 if(x<0||z<0||x>w||z>h)continue;
 if(car.v>5)hazards.push({x,z,radius:2.4,speed:car.v,contact:true});
 if(car.braking&&car.route&&car.v<.4&&near(x,z,pos,22)){
 for(const s of [-1,1])stamp('red90',x-1.89*Math.sin(yaw)+s*.69*Math.cos(yaw),.69,z-1.89*Math.cos(yaw)-s*.69*Math.sin(yaw),yaw,.063)
 }
 if(car.v>1)hazards.push({x:x+Math.sin(yaw)*car.v*.58,z:z+Math.cos(yaw)*car.v*.58,radius:4.35})
 if(!onScreen(x,1,z,5)&&!near(x,z,pos,cam.userData.budget105?6:14))continue;
 if(Math.hypot(x-cam.position.x,z-cam.position.z)<2.1&&cam.position.y<2.7)continue;
 if(car.medic){
 stamp('medic65',x,0,z,yaw);
 const k=Math.sin(time*17)>.12?.54:-.54;
 stamp('blue65',x+Math.cos(yaw)*k+Math.sin(yaw)*1.84,2.65,z+Math.cos(yaw)*1.84-Math.sin(yaw)*k,yaw);
 lights.car(car);continue
 }
 // Morning collection follows the same stop phases and collision body as the van.
 if(model===6&&car===base&&car.route&&time%DAY<31){
 const sn=Math.sin(yaw),cs=Math.cos(yaw);
 stamp('refuse104',x,0,z,yaw);
 if(Math.abs(car.v)<.15){
 const peak=Math.max(0,1-Math.min(Math.abs(time%DAY-11),Math.abs(time%DAY-55))/12);
 const phase=mod(time-car.route.axis*9-car.route.j*(.54+peak*.51)-(car.id*37%13)/13*.14,26);
 const lift=Math.sin(pi*T.MathUtils.smoothstep(phase,15,24));
 const d=2.92-lift*.43;
 stamp('bin104',x-sn*d,.02+1.75*lift,z-cs*d,yaw,1,-lift*2.12)
 }
 }
 // Meet the same parked car as it manoeuvres on the shared 68 s schedule.
 let boarded=false;
 if(car.evacuated&&near(x,z,pos,19)){
 const elapsed=time-car.hit;
 const sign=Math.cos(yaw),forward=Math.sin(yaw);
 const t=T.MathUtils.clamp((elapsed-.98)/.98,0,1);
 const open=Math.min(1,Math.max(0,Math.min(elapsed-.68,2.45-elapsed)*3));
 if(open>0&&!doors.has(car.id))doors.set(car.id,[open,0]);
 if(elapsed>.98&&elapsed<11){
 const d=.69+t*.88+Math.min(2.24,Math.max(0,elapsed-1.98)*1.44);
 const u=Math.max(0,elapsed-7)*1.1;
 const a=x-sign*d+forward*u,b=z+forward*d+sign*u;
 if(!motorists.has(car.id))motorists.set(car.id,{turn:0,run:0});
 const person=motorists.get(car.id);
 person.pace=elapsed*5;person.walking=elapsed<3.52||elapsed>7?1:0;
 person.sitting=t<.52;person.phone=person.call85=!person.walking;
 pedestrian(a,b,elapsed<3.52?yaw-pi/2:elapsed<7?yaw+pi/2:yaw,car.id%combinations,1,person,time)
 }
 }
 if(car.bay&&car===base&&near(x,z,pos,18)){
 const t=mod(time+car.id*3+6,68)-6;
 boarded=t>=-.42&&t<=8.42;
 const step=t<0?-t:t-8;
 if(!visits114.has(car.id)){
 const dest=errands.filter(e=>Math.abs(e.x-x)<9&&Math.abs(e.z+e.dir*3-z)<14&&
 (z-e.z)*e.dir>3&&Math.abs(Math.cos(yaw))<.05).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];
 visits114.set(car.id,dest||null)
 }
 const dest=visits114.get(car.id);
 if((t<0||t>8)&&step<(dest?9.9:3.8)){
 const f=T.MathUtils.clamp((step-.39)/.86,0,1);
 const side=.41+f*.99+Math.max(0,step-1.25)*1.31;
 const door=Math.max(0,Math.min(1,(1.84-step)*2,step*2.6));
 if(door>0&&!doors.has(car.id))doors.set(car.id,[door,0]);
 if(!boarded){
 if(!motorists.has(car.id))motorists.set(car.id,{turn:0,run:0});
 const person=motorists.get(car.id);
 person.pace=step*5;person.walking=f;person.sitting=f<.58;
 const reach=dest?Math.min(side,4.76):side;
 let px=x-reach*Math.cos(yaw)+.18*Math.sin(yaw),pz=z+reach*Math.sin(yaw)+.18*Math.cos(yaw);
 let facing=yaw+(t<0?1:-1)*pi/2;
 if(dest&&step>3.81){
 const u=T.MathUtils.smoothstep(step,3.81,6.61),v=T.MathUtils.smoothstep(step,6.61,9.9);
 facing=(step<6.61?Math.sign(dest.x-px)*pi/2:dest.dir>0?pi:0)+(t<0?pi:0);
 px+=(dest.x-px)*u;pz+=(dest.z+dest.dir*2.27-pz)*v;
 if(v>.56)shoppers80.push({x:px,z:pz})
 }
 pedestrian(px,pz,facing,car.id%combinations,1,person,time)
 }
 }
 }
 vehicle(car===reserved?{...car,model:player.gear.model,paint:player.gear.paint,kit:player.gear.kit}:car,time,boarded?1:0)
 }
 for(const original of items)if(near(original.x,original.z,pos,cam.userData.low75?25:cam.userData.light?46:57)){
 const moved=match.pushes?.[original.key];
 const item=moved?{...original,x:moved.x,z:moved.z}:original;
 if(!onScreen(item.x,2.5,item.z,item.id==='curb'?2:7)&&!near(item.x,item.z,pos,10))continue;
 if(['paper','poster','repair'].includes(item.id)){
 if(!near(item.x,item.z,pos,item.id==='paper'?14:cam.userData.light?26:41))continue;
 templates.get(item.id)[0].material.userData.power.value=cam.userData.lamps||0
 }
 if((item.id==='hump'||item.id==='dip')&&!near(item.x,item.z,pos,cam.userData.light?29:47))continue;
 const impact=item.key!=null&&match.broken?.[item.key];
 if(impact){
 const [when,heading,force]=impact,t=Math.max(0,time-when);
 const u=Math.min(1,t/.58),roll=Math.min(1,4.8*t*t),speed=(.55+1.56*force)*(1-(1-u)**3);
 const x=item.x+Math.sin(heading)*speed,z=item.z+Math.cos(heading)*speed;
 if(item.id.startsWith('hydrant')){
 const flow=Math.min(1,t*3,Math.max(0,(19-t)/2));
 const drops=cam.userData.low75?28:cam.userData.light?46:104;
 if(flow>0)stamp('jet97',item.x,.05,item.z,0,flow);
 if(t<23)stamp('pool97',item.x,.043,item.z,0,.1+3.98*Math.min(1,t/3,(23-t)/5));
 if(flow>0)for(let j=0;j<drops;j++){
 const a=j*2.4,v=(time*.72+j/drops)%1,r=.087+v*v*(.65+j%9*.21);
 stamp('drop97',item.x+r*Math.sin(a),.09+flow*(10.8+1.1*Math.sin(a))*v*(1-v),item.z+r*Math.cos(a),a,.58+.35*Math.sin(j*4),Math.atan2(r*2*v,(10.8+1.1*Math.sin(a))*(1-2*v)))
 }
 if(t>14&&t<21)stamp('detour97',item.x-.9*Math.sin(item.yaw),.03,item.z-.9*Math.cos(item.yaw),item.yaw+pi/2)
 }
 if(item.id==='lamp'){
 if(t<2.6&&Math.sin(t*17)>-.25)for(let j=0;j<12;j++){
 const f=(t*2.4+j/12)%1,a=j*2.4;
 stamp('spark97',item.x+Math.sin(a)*f,.1+f*(2.4+j%4*.27-2.38*f),item.z+Math.cos(a)*f,a,.63,2.64*f)
 }
 const fall=Math.min(1,t/.97);
 stamp('cold97',item.x,.097*fall,item.z,heading,1,1.547*fall*fall-.091*Math.abs(Math.sin(t*14))*Math.exp(-4*Math.max(0,t-.97)));
 continue
 }
 const lift=item.id==='bin'?.323:item.id==='chevron'?.39:.13;
 const y=lift*roll+force*(.58*Math.sin(u*pi)+.09*Math.abs(Math.sin(3*pi*u)));
 const angle=roll*pi/2-.16*Math.abs(Math.sin(Math.max(0,t-.46)*16))*Math.exp(-7*Math.max(0,t-.46));
 if(item.id==='kiosk'){
 stamp('kiosk',x,.19*roll,z,heading,1,angle);
 if(t<.91)for(let j=0;j<(cam.userData.light?10:26);j++){
 const a=j*2.4+t,b=1.54+t*(j%6*.55)-6.1*t*t;
 if(b>0)stamp('splinter',x+Math.sin(a)*t*2.3,b,z+Math.cos(a)*t*2.3,a,1.4,t*13+j)
 }
 }else if(item.id==='rail'&&force>.55){
 for(const sign of [-1,1]){
 const spread=sign*u*force;
 stamp('half'+sign,x+Math.cos(item.yaw)*spread*.48,y+.18*(1+sign)*Math.sin(u*pi),z-Math.sin(item.yaw)*spread*.48,
 item.yaw+spread*.74,1,angle)
 }
 }else if(item.id==='chevron'&&force>.55){
 stamp('bentPost',x,.053*roll,z,heading,1,angle);
 const flight=Math.min(1,t/.84);
 stamp('plate',x+Math.sin(heading)*flight*1.47,1.87*(1-flight)+.87*Math.sin(flight*pi)+.398*flight,z+Math.cos(heading)*flight*1.47,item.yaw+flight*5.1,1,flight*pi*2)
 }else stamp(item.id,x,y,z,item.id==='rail'?item.yaw:heading,1,angle);
 if(t<.68)for(let j=0;j<6;j++){
 const h=.56+t*(j*.37+1.36)-8*t*t;
 if(h>0)stamp('flake',item.x+Math.sin(heading+j*2.4)*t*3,h,item.z+Math.cos(heading+j*2.4)*t*3,j+8*t,1,t*16)
 }
 continue
 }
 if(item.id==='kiosk'&&near(item.x,item.z,pos,23))stamp('glazing',item.x,.96,item.z,item.yaw);
 if(item.id==='wicket'){
 const gate=match.gates109?.[item.key];
 const age=gate?Math.max(0,time-gate[0]):0,release=gate?Math.max(0,time-gate[1]-.24):0;
 const swing=1-Math.exp(-age*10)*(Math.cos(age*10)+Math.sin(age*10));
 const open=gate?gate[2]*swing*Math.exp(-release*3.9)*(Math.cos(6*release)+.65*Math.sin(6*release)):0;
 stamp('wicket',item.x,0,item.z,item.yaw+open*1.46);continue
 }
 if(item.id==='paper'){
 if(!player.auto&&Math.sin(time*1.62-item.x*.32-item.z*.19)>.4){
 const gust=Math.max(0,Math.sin(time*1.62-item.x*.32-item.z*.19)-.4);
 stamp('paper',item.x+gust*.31,.056*gust,item.z+.17*gust,gust*.5);continue
 }
 const car=player.auto;
 if(car&&Math.abs(car.v)>5&&Math.hypot(car.x-item.x,car.z-item.z)<5&&
 (item.gust==null||time<item.gust||time-item.gust>1.24))item.gust=time;
 const age=time-(item.gust??-5);
 if(age<1.24&&age>=0){
 const f=Math.sin(pi*age/1.24);
 stamp('paper',item.x+f*.74,.69*f,item.z+f*.28,age*5,1,f*2.3);continue
 }
 }
 if(!cam.userData.budget105&&near(item.x,item.z,pos,cam.userData.low75?8:17)){
 const id=item.id==='cover'?'iron111':item.id==='drain'?'grate111':item.id==='curb'&&Math.floor(item.x+item.z)%5===0?'paving111':null;
 if(id){stamp(id,item.x,.005,item.z,item.yaw);continue}
 if(item.id==='hump')stamp('crack111',item.x+1.34,.008,item.z+1.26,item.yaw)
 }
 if(item.id==='dip'){stamp('dip',item.x,.019,item.z,item.yaw);continue}
 if(player.auto&&item.key==null&&item.id!=='hump'&&item.id!=='curb'&&item.id!=='drain'&&item.id!=='cover'){
 const dx=cam.position.x-pos.x,dz=cam.position.z-pos.z;
 const t=Math.max(0,Math.min(1,((item.x-pos.x)*dx+(item.z-pos.z)*dz)/(dx*dx+dz*dz||1)));
 if(Math.hypot(item.x-pos.x-t*dx,item.z-pos.z-t*dz)<3.4)continue
 }
 if(cam.userData.scatter&&item.id.startsWith('tree'))cam.userData.scatter(item.x,item.z);
 if(item.id==='lamp')lights.lamp(item.x+Math.sin(item.yaw)*1.45,item.z+Math.cos(item.yaw)*1.45);
 stamp(item.id,item.x,item.id==='drain'||item.id==='cover'?.009:0,item.z,item.yaw)
 }
 for(const m of labels){
 const {x,z}=m.position;m.visible=near(x,z,pos)&&Math.hypot(cam.position.x-x,cam.position.z-z)>3.5;
 if(m.visible)stamp('sign',x,0,z,m.rotation.y)
 }
 const clock=mod(time,cycle);
 for(const x of X)for(const z of Z)if(near(x,z,pos)){
 const signal=t=>t<6.8?2:t<8?1:0;
 for(const dir of [-1,1]){
 stamp(clock>18.16&&clock<25.61?'walk65':'wait65',x+dir*8.78,2.54,z-dir*4.78,0);
 stamp(clock>18.16&&clock<25.61?'walk65':'wait65',x+dir*4.78,2.54,z+dir*8.78,0);
 stamp('signal'+signal(clock),x+dir*8.78,0,z-dir*4.78,dir*pi/2);
 stamp('signal'+signal(mod(clock-9,cycle)),x+dir*4.78,0,z+dir*8.78,dir===1?0:pi);
 for(const axis of [0,1]){
 const phase=clock-18.16,progress=Math.min(1,Math.max(0,phase/7.45));
 // Keep the same walker at the kerb when the signal changes.
 const way=dir*(Math.floor(time/cycle)%2?-1:1),d=way*(progress*13-6.5);
 const a=x+(axis?dir*7.35:d),b=z+(axis?d:-dir*5.9);
 const i=mod(Math.floor(x*17+z*31)+axis*19+dir*7,combinations);
 const mid=axis?z:x;
 if(near(a,b,pos,cam.userData.low75?19:cam.userData.light?32:42))react([x,z,axis,dir].join(),a,b,axis?(way>0?0:pi):way*pi/2,i,1,progress*53,phase>0&&phase<7.45?1:0,axis,mid-6.5,mid+6.5,0,true,time,hazards)
 }
 }}
 for(const p of pedestrians){
 const radius=cam.userData.budget105?10:cam.userData.low75?12:cam.userData.light?25:38;
 const along=p.axis?pos.z:pos.x,across=p.axis?pos.x:pos.z;
 if(Math.abs(across-p.side)>radius+12||along<p.origin-radius||along>p.origin+p.length+radius||!sample(p,time))continue;
 const x=p.axis?p.b:p.u,z=p.axis?p.u:p.b;
 if(near(x,z,pos,radius))
 react(p,x,z,p.angle,p.model,p.size,(time*p.speed+(p.phase||0))*4,p.moving?1:0,p.axis,p.origin,p.origin+p.length,p.refuge,false,time,hazards)
 }
 const hour104=mod(time,DAY);
 if(hour104>43&&hour104<78&&!cam.userData.storm)for(const {x,z,dir,people} of stages104){
 if(!near(x,z,pos,cam.userData.low75?10:22)||!onScreen(x,1,z,4))continue;
 pedestrian(x,z,dir>0?0:pi,3,1,people[0],time);
 for(let i=1;i<=(cam.userData.low75?1:3);i++){
 const u=(i-2)*1.13,v=dir*(i===2?2.25:1.72);
 pedestrian(x+u,z+v,Math.atan2(-u,-v),i*5,1,people[i],time)
 }
 }

 for(const resident of errands){
 const {x,z,dir,seed}=resident;
 if(!near(x,z,pos,cam.userData.light?17:28))continue;
 const courier=seed%2===0;
 const t=mod(time-seed%25-(courier?6:32),DAY);
 if(t>12)continue;
 const out=t<6,walk=Math.min(t,12-t,4);
 if(walk<1.73)shoppers80.push({x,z:z+dir*(1.96+1.55*walk)});
 if(walk<.61)continue;
 if(!courier&&walk===4&&!cam.userData.low75&&near(x,z,pos,14)){
 const line=resident.line104??=Array.from({length:2},()=>({pace:0,walking:0,turn:0,run:0,phone:true}));
 for(let i=0;i<2;i++)pedestrian(x+.12*i,z+dir*(6.85-i*1.21),dir>0?pi:0,5+i,1,line[i],time)
 }
 resident.pace=(out?walk:8-walk)*5.1;resident.walking=walk<4?1:0;
 resident.courier=out&&courier;resident.phone=!resident.walking&&!courier;
 pedestrian(x,z+dir*(1.96+1.55*walk),out===(dir>0)?0:pi,courier?3+12*(seed%8):seed%combinations,1,resident,time)
 }
 for(const v of passing90)if(v.w===999)v.set(-500,-500,0,999);
 district.end();tyres.end();lights.end();
 for(const [id,d] of damaged)if(!d.group.visible)discard(id,d);
 for(const group of templates.values())for(const mesh of group){
 mesh.visible=mesh.count>0;
 if(mesh.count){mesh.instanceMatrix.clearUpdateRanges();mesh.instanceMatrix.addUpdateRange(0,mesh.count*16);mesh.instanceMatrix.needsUpdate=true}
 }
 }
}
