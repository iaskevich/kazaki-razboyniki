import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {citizen,animateCitizen} from './cast.js';
import {vehicleShape,enamel} from './models.js';
import {travel} from './motion.js';

export function kit(group,n,mat,model=0){
 if(n===1){
 for(const x of [-.55,.55,0]){
 const bar=new T.Mesh(new T.BoxGeometry(x?.065:1.73,x?.23:.07,x?.08:.3),mat);
 bar.position.set(x,(x?1.16:1.29)+(model===6?.89:[2,4].includes(model)?.43:0),-1.88);group.add(bar)
 }
 }else if(n===2){
 for(const x of [-.94,.94]){
 const strip=new T.Mesh(new T.BoxGeometry(.035,.045,2.28),mat);
 strip.position.set(x,.32,0);group.add(strip)
 }
 }
}
window.flatView=(canvas,walk)=>{
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});
 renderer.setPixelRatio(Math.min(1.6,devicePixelRatio));renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=T.PCFSoftShadowMap;
 const camera=new T.PerspectiveCamera(40,1,.1,100),scene=new T.Scene();
 scene.background=new T.Color('#101f35');
 const sun=new T.DirectionalLight(0xffedc8,2.4);sun.position.set(-3,9,6);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-9,right:9,top:8,bottom:-8});sun.shadow.normalBias=.025;sun.shadow.mapSize.set(1024,1024);
 scene.add(sun,new T.HemisphereLight(0xfffaff,0xd6cbd4,1.6));
 const lamp=new T.PointLight(0xffb966,14,6);scene.add(lamp);
 const root=new T.Group();scene.add(root);
 const cube=new RoundedBoxGeometry(1,1,1,2,.05),mats=new Map(),actors=[],ray=new T.Raycaster();
 function mat(color){
 if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.62}));
 return mats.get(color)
 }
 function box(x,y,z,w,h,d,color){
 const m=new T.Mesh(cube,mat(color));m.position.set(x,y,z);m.scale.set(w,h,d);
 m.castShadow=m.receiveShadow=true;root.add(m);return m
 }
 let floor,car,garage,span=4,targets=[],localGear,frame,last=0,blocks=[];
 function build(p,show){
 if(car){car.geometry.dispose();car.material.dispose();car.children.forEach(m=>m.geometry.dispose())}car=null;root.clear();garage=show;blocks=[];localGear=life.loadout(p);
 const tier=p.home||0,a=span=4+tier*.63;
 floor=box(0,-.14,0,a*2,.28,7,show?'#485666':'#a37352');
 const wall=['#6b8581','#405c76','#7d594f','#537a65','#383556'][tier];
 if(show){
 camera.position.set(4.5,2.85,6.7);camera.lookAt(0,.72,0);
 box(0,.01,0,5.7,.024,5.7,'#293947');
 for(const x of [-2.55,2.55])box(x,.03,0,.045,.02,5.22,'#ffd481');
 const shape=localGear;
 car=new T.Mesh(vehicleShape(Math.max(0,shape.model),shape.paint||['#d33325','#ffbd23','#3494ac','#ffffff','#41736e','#673e61','#eeeeee'][Math.max(0,shape.model)]),enamel());
 car.castShadow=true;root.add(car);kit(car,shape.kit,mat(shape.kit===2?'#55fff7':'#172839'),shape.model);
 lamp.position.set(1,4,2);return
 }
 camera.position.set(3.1,6.6,10.4+tier*.49);camera.lookAt(0,.7,0);
 for(let i=-6;i<=6;i++)box(0,.003,i*.52,a*2,.008,.013,'#654232');
 box(0,1.75,-3.5,a*2,3.5,.16,wall);box(-a,1.75,0,.15,3.5,7,wall);
 box(0,.1,-3.39,a*2,.2,.08,'#edd9b6');
 box(0,1.94,-3.38,3.9,2.36,.09,tier>=3?'#f3b083':'#7cc5e4');
 for(let i=-5;i<=5;i++){
 const h=.48+Math.cos(i*5)*.36;
 box(i*.33,.8+h/2,-3.29,.31,h,.052,'#31536b');
 for(let j=0;j<h*4;j++)box(i*.33,.85+j*.22,-3.24,.15,.065,.02,'#ffe5a6')
 }
 for(const x of [-1.93,0,1.93])box(x,1.94,-3.22,.07,2.4,.08,'#f3e2cb');
 box(0,.019,.4,4.5,.03,3,'#153846');box(0,.04,.4,4.21,.02,2.75,'#28756e');
 const wood='#643c2e',cream='#ffe6c3';
 function solid(x,z,w,d){blocks.push([x,z,w/2+.23,d/2+.23])}
 box(a-1.28,.27,-2.14,2.2,.54,2.39,wood);box(a-1.28,.63,-2.14,2.11,.28,2.34,cream);
 box(a-1.28,.79,-1.91,2.13,.17,1.59,'#395172');solid(a-1.28,-2.14,2.2,2.4);
 for(const x of [-.5,.5])box(a-1.28+x,.88,-2.93,.89,.2,.47,'#fff3e5');
 box(-a+.76,.39,-2.65,1.35,.78,1.05,wood);lamp.position.set(-a+.78,1.67,-2.64);
 box(-a+.75,1.17,-2.65,.07,.79,.07,cream);box(-a+.75,1.58,-2.65,.58,.52,.58,'#ffcc7d');solid(-a+.76,-2.65,1.36,1.05);
 if(tier){box(-.26,.53,-2.72,2.8,1.05,.72,wood);box(-.26,1.11,-2.72,2.92,.12,.81,cream);solid(-.26,-2.72,2.8,.72)}
 if(tier>=2){box(-a+2.35,1.35,-2.7,.14,2.7,1.5,wall);box(a-2.53,1.25,-2.2,.13,2.5,2.56,wall);solid(a-2.53,-2.2,.15,2.56)}
 if(tier>=3)for(let i=0;i<6;i++)box(-a+.32,.15+i*.3,2.95-i*.45,.65,.29,.46,wood);
 const has=i=>life.owned(p,'decor',i)&&((p.placed??63)&1<<i);
 if(has(0)){
 box(-a+.71,.4,.21,1.26,.68,2.95,'#ce6b47');box(-a+.21,.89,.21,.38,.92,3,'#b85538');
 for(let i=-1;i<=1;i++)box(-a+.84,.78,.21+i*.93,1,.22,.89,'#f79263');
 solid(-a+.71,.21,1.26,3)
 }
 if(has(1)){box(-a+.76,.32,2.51,.52,.64,.52,cream);for(let i=0;i<9;i++)box(-a+.76,.94,2.51,.18,1.1,.19,'#47a96b').rotation.set(Math.sin(i),0,Math.cos(i))}
 if(has(2)){box(-1.41,.39,2.73,1.55,.78,.53,wood);for(const x of [-1.88,-1])box(x,.47,3.01,.3,.32,.08,'#202634');box(-1.45,.84,2.73,.5,.08,.42,'#182736');solid(-1.41,2.73,1.55,.53)}
 if(has(3)){box(-a+.1,2.24,.4,.15,1.44,1.93,cream);for(let i=0;i<7;i++)box(-a+.19,2.24,.4+(i-3)*.24,.04,1.1-.45*Math.sin(i),.22,i%2?'#19486a':'#eb9051')}
 if(has(4)){box(a-1,.39,2.5,1.7,.78,.68,wood);box(a-1,1.21,2.5,1.7,.87,.66,'#25adb7');for(let i=0;i<5;i++)box(a-1.55+i*.28,1.2+Math.sin(i)*.2,2.85,.15,.09,.04,'#ffc05b');solid(a-1,2.5,1.7,.68)}
 if(has(5)){box(a-.45,.77,.48,.71,1.53,2.35,'#171525');for(let i=0;i<26;i++)box(a-.98,.85,i*.08-.55,.48,.09,.071,cream);solid(a-.65,.48,1.2,2.35)}
 }
 canvas.onpointerdown=e=>{
 if(garage)return;const b=canvas.getBoundingClientRect();
 ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera);
 const hit=ray.intersectObject(floor)[0];if(!hit)return;
 const {x,z}=hit.point;
 if(!blocks.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d))walk(Math.max(-span+.35,Math.min(span-.35,x)),Math.max(-3,Math.min(3,z)))
 };
 function draw(now){
 frame=requestAnimationFrame(draw);
 if(!canvas.isConnected||!canvas.clientWidth)return;
 const dt=Math.min(.07,(now-last)/1000);last=now;
 const w=canvas.clientWidth,h=canvas.clientHeight;
 if(camera.aspect!==w/h||canvas.width!==Math.floor(w*renderer.getPixelRatio())){camera.aspect=w/h;camera.fov=Math.max(40,Math.min(90,80/camera.aspect));camera.updateProjectionMatrix();renderer.setSize(w,h,false)}
 if(car)car.rotation.y=-.48+Math.sin(now*.00038)*.55;
 actors.forEach(a=>a.root.visible=false);
 if(!garage)targets.forEach((p,i)=>{
 let a=actors[i];if(!a){a={...citizen(new T.Group()),phase:0,walking:0};scene.add(a.root);actors.push(a)}
 a.root.visible=true;a.dye.set(i?0xe54533:0x2964e7);
 const delta=new T.Vector3(p.x,0,p.z).sub(a.root.position).clampLength(0,Math.max(.02,dt*4/(1-Math.exp(-dt*16)||1)));
 travel(a,{id:i},a.root.position.x+delta.x,a.root.position.z+delta.z,dt,false,false,now/1000);animateCitizen(a,{id:i,gear:p.gear||localGear},now/1000)
 });
 renderer.render(scene,camera)
 }
 frame=requestAnimationFrame(draw);
 return {build,people(list){targets=list},close(){
 cancelAnimationFrame(frame);canvas.onpointerdown=null;
 for(const a of actors)a.root.traverse(o=>{o.skeleton?.dispose();o.material?.dispose()});
 car?.children.forEach(m=>m.geometry.dispose());car?.geometry.dispose();car?.material.dispose();cube.dispose();for(const m of mats.values())m.dispose();sun.shadow.dispose();renderer.dispose()
 }}
}
