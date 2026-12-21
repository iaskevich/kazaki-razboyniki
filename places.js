import {floorFinish,verge} from './terrain.js';
import {building,sycamore,prop} from './models.js';
import {frontage} from './fronts.js';
import {cladding} from './architecture.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const rounded=new RoundedBoxGeometry(1,1,1,1,.105);
const leaves=new T.SphereGeometry(1,9,6);
import * as T from 'three';
export function makePlace({scene,cam,layout,W,H,settings,box:B,ball,shape,flush,cylinder,cone,lit,ground,sun,renderer,rim}){
 const p=settings.place,indoor=[4,6,7,9].includes(p),w=W*3,h=H*3,cx=w/2,cz=h/2;
 const coal='#202d41',iron='#445771',snow='#f7f3e5',brass='#edb24c',timber='#8f4e36',aqua='#52dbd2',sides=[-1,1];
 const L=(x,y,z,a,b,c,col)=>B(x,y,z,a,b,c,col,0,0,0,true);
 const post=(x,y,z,r,len,c)=>shape(cylinder,x,y,z,r,len,r,c);
 const tube=(x,y,z,r,len,c)=>shape(cylinder,x,y,z,r,len,r,c,0,0,Math.PI/2);
 const hash=n=>{let k=Math.imul(n^settings.key,0x45d9f3b);return ((k^(k>>>16))>>>0)%10007/10007};
 const templates=new Map(),matrix=new T.Matrix4(),temp=new T.Matrix4(),scaleVector=new T.Vector3(),root=new T.Group();root.visible=false;scene.add(root);
 let decals=[];
 const style=({0:'court',1:'old',3:'glass',6:'works'})[p];
 const cityPart=style&&frontage(style);
 const facade=cladding(p),soft=(...a)=>shape(rounded,...a);
 const foliage=(...a)=>shape(leaves,...a);
 function sign(str,x,y,z,width,height,bg,fg=snow,angle=0){
 const c=document.createElement('canvas');c.width=512;c.height=Math.max(64,Math.round(512*height/width));const g=c.getContext('2d');
 g.fillStyle=bg;g.fillRect(0,0,512,c.height);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font='900 '+Math.min(180,c.height*.72)+'px Arial';g.fillText(str,256,c.height*.535,466);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
 const plane=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:t}));
 plane.position.set(x,y,z);plane.rotation.y=angle;plane.updateMatrix();decals.push(plane)
 }
 function save(id,capacity=160,asset=null){
 const group=flush(root);
 if(asset?.children.length)group.add(...asset.children.slice());
 for(const plane of decals)group.add(plane);decals=[];
 templates.set(id,group.children.map(m=>{
 const wall=!m.geometry.attributes.panel&&!m.material.map&&p!==9&&/^(H[0-3]|upper|highWindow|[WLKD]$)/.test(id)&&m.material.isMeshStandardMaterial;
 const mesh=new T.InstancedMesh(m.geometry,wall?facade:m.material,capacity);
 if(id==='slab'){
 mesh.material=m.material.clone();mesh.material.roughness=.34;floorFinish(mesh.material,7,true)
 }
 mesh.count=0;mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.castShadow=m.material!==lit&&(!m.material.map||m.material.isMeshStandardMaterial)&&id!=='ceiling';
 scene.add(mesh);return {mesh,offset:m.matrix.clone()}
 }))
 }
 function stamp(id,x,y,z,angle=0,scale=1){
 matrix.makeRotationY(angle);matrix.scale(scaleVector.set(1,scale,1));matrix.setPosition(x,y,z);
 for(const {mesh,offset} of templates.get(id))if(mesh.count<mesh.instanceMatrix.count)mesh.setMatrixAt(mesh.count++,temp.multiplyMatrices(matrix,offset))
 }
 const metro=p===9&&layout.includes('R');
 const doors106=new Map();
 let updateGrass;
 function pave(){
 const paths=new Set(),grass=new Set(),snowy=(settings.weather===3||window.visuals?.seasonView==='2')&&!indoor;
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d'),s=Math.min(80,Math.floor(4000/Math.max(W,H)));
 canvas.width=W*s;canvas.height=H*s;
 g.fillStyle=['#9cbd6a','#98a45e','#81ae55','#7a8796','#c5c3bf','#dc9781','#848890','#e6dfda','#8ca650','#7f8995'][p];g.fillRect(0,0,canvas.width,canvas.height);g.scale(s,s);
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 const mx=W>>1,my=H>>1,mod=(v,k)=>(v%k+k)%k;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 const n=y*W+x,dx=x-mx,dy=y-my;
 if(p===4){
 if(mod(dy,8)===0)for(let k of [.05,.88])rect(x,y+k,1,.055,'#317e83');
 if(mod(dx,5)===2)rect(x+.4,y,.18,1,'#fff8c950')
 }else if(p===7){
 if(mod(dy,7)===6){rect(x,y,1,1,'#738daf60');for(let k of [.04,.94])rect(x,y+k,1,.028,'#d9ad56')}
 if(mod(dx,6)===2)rect(x+.15,y,.7,1,'#5793ad33')
 }else if(p===9){
 if(!metro&&(mod(dy,8)===6||mod(dy,8)===3)){
 const v=y+(mod(dy,8)===6?.13:.76);rect(x,v,1,.14,'#ffd150');rect(x,v-.04,1,.022,snow);
 for(let k=0;k<8;k++)rect(x+k/8,v+.01,.04,.12,'#af792a88')
 }
 if(mod(dx,5)===1)rect(x+.45,y,.1,1,'#f6de884c')
 }else if(p===6){
 if(mod(dy,6)===0){rect(x,y+.18,1,.09,'#f0b441');for(let k=0;k<4;k++)rect(x+k*.25,y+.18,.11,.09,'#2d3442')}
 if(mod(dx,8)===2)rect(x+.5,y,.055,1,'#eec762')
 }else if(p===3){
 if(mod(dx,6)===3||mod(dy,7)===6){rect(x,y,1,1,'#28354caa');if(mod(dx,6)===3&&mod(dy,7)===6)for(let k=0;k<6;k++)rect(x+k/6,y+.06,.085,.88,'#f2ead9');else if(mod(dx,6)===3)rect(x+.49,y,.04,.48,brass);else rect(x,y+.49,1,.04,brass)}
 }else{
 const interval=[8,9,9,6,5,7,8,6,8][p],row=[7,8,9,7,5,8,6,7,9][p];
 if(mod(dx,interval)===interval-3||mod(dy,row)===row-1||dx===0||dy===0){
 paths.add(n);rect(x,y,1,1,p===8?'#b48c5f':p===5?'#ffd493':'#e7c68d');
 }else if(!snowy&&p!==5&&layout[n]==='.')grass.add(n)
 }}
 if(style&&p!==6)for(let n=0;n<W*H;n++){
 if(layout[n]!=='H'||layout[n-W]==='H'||layout[n-1]==='H')continue;
 const x=n%W,y=Math.floor(n/W);
 for(const row of [y-1,y+2])for(let i=0;i<3;i++){
 const j=row*W+x+i;
 if(layout[j]!=='.')continue;
 grass.delete(j);
 if(p!==3){paths.add(j);rect(x+i,row,1,1,'#d9bc9c')}
 }
 }
 // Dark stone edging is continuous through intersections.
 if(!snowy)for(const n of paths){
 const x=n%W,y=Math.floor(n/W);
 for(const k of sides){
 if(!paths.has(n+k))rect(x+(k>0?.944:0),y,.056,1,'#a57c54');
 if(!paths.has(n+k*W))rect(x,y+(k>0?.944:0),1,.056,'#a57c54')
 }
 }
 const shade=document.createElement('canvas');shade.width=shade.height=96;const q=shade.getContext('2d'),gr=q.createRadialGradient(48,48,0,48,48,48);
 gr.addColorStop(0,'#142336ab');gr.addColorStop(.52,'#1d254458');gr.addColorStop(1,'#12192600');q.fillStyle=gr;q.fillRect(0,0,96,96);
 for(let n=0;n<W*H;n++)if(layout[n]!=='.'){
 const x=n%W,y=Math.floor(n/W),r=layout[n]==='H'?1.3:layout[n]==='T'?1:.72;
 g.drawImage(shade,x+.5-r,y+.5-r,r*2,r*2)
 }
 if(p===0||p===4&&!layout.includes('L')){
 g.translate(mx+.5,my+.5);g.strokeStyle='#fff5c9';g.lineWidth=.048;
 g.strokeRect(-2.45,-1.25,4.9,2.5);g.beginPath();g.arc(0,0,.59,0,Math.PI*2);g.moveTo(0,-1.25);g.lineTo(0,1.25);g.stroke()
 }
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 ground.material.map.dispose();ground.material.dispose();ground.material=new T.MeshStandardMaterial({map:tex,roughness:p===7?.24:p===9?.38:.88,metalness:p===7?.13:0});
 floorFinish(ground.material,p,false,w,h);
 updateGrass=verge(scene,W,H,grass,hash);
 }
 pave();
 function lockers(x,z,count,col){
 for(let j=0;j<count;j++){
 const u=x+(j-(count-1)/2)*.57;
 B(u,1.06,z,.55,2.1,.55,col);B(u,.13,z+.28,.53,.1,.03,iron);
 for(let k=0;k<3;k++)B(u,1.76+k*.08,z+.284,.25,.033,.028,coal);
 B(u+.17,1,z+.29,.048,.27,.06,snow)
 }}
 function plant(x,y,z){
 post(x,y+.31,z,.47,.62,'#c87b5c');post(x,y+.62,z,.5,.11,'#f3be89');
 for(let j=0;j<7;j++){const a=j*.9;ball(x+.32*Math.cos(a),y+.96+.16*(j%3),z+.32*Math.sin(a),.21,.58,.2,['#207463','#69a74b','#498657'][j%3],.34,a)}
 }
function school(v){
 const col=['#34818e','#ca6344','#4684b7','#e3a936'][v];
 B(0,2.95,0,8.87,5.9,5.8,'#f7e3bd');B(0,1,0,8.9,2,5.86,col);
 B(0,2,0,8.95,.12,5.9,timber);B(0,4.85,0,8.95,.3,5.96,col);
 for(const k of sides){
 B(4.46*k,2.6,0,.09,1.38,4.65,'#6dacc0');for(let j=-2;j<=2;j++)B(4.53*k,2.6,j,.09,1.5,.09,snow)
 }
 for(const s of sides){
 for(const k of sides){
 B(k*2.88,2.86,s*2.97,2.29,1.33,.15,'#639aad');
 for(let j of [-1,0,1])B(k*2.88+j*1.09,2.86,3.06*s,.082,1.5,.09,snow);
 for(let y of [2.15,3.12,3.57])B(k*2.88,y,3.08*s,2.3,.09,.12,snow)
 }
 B(0,1.52,3*s,1.76,3.04,.19,timber);B(0,1.47,3.11*s,1.55,2.94,.09,'#c3894c');B(0,2.04,3.17*s,1.17,.98,.04,'#41667a');B(.54,1.21,3.19*s,.32,.09,.12,brass);
 sign(['101  •  ФИЗИКА','202  •  ИСТОРИЯ','СПОРТЗАЛ','БИБЛИОТЕКА'][v],0,3.7,3.08*s,3.9,.7,col,snow,s>0?0:Math.PI);
 sign(['E = mc²','1812','5 : 3','А Б В'][v],2.94,1.09,3.13*s,1.88,1.05,'#205f54',snow,s>0?0:Math.PI);
 shape(cylinder,0,4.92,3*s,.54,.16,.54,coal,Math.PI/2);shape(cylinder,0,4.92,3.1*s,.46,.04,.46,snow,Math.PI/2);
 B(0,5.11,3.15*s,.044,.38,.04,coal);B(.1,4.85,3.15*s,.25,.054,.05,coal,0,0,-.6);
 L(0,5.74,3.04*s,7.8,.07,.21,'#fffce1')
 }
 lockers(-3,3.05,5,col);lockers(-3,-3.05,5,'#59799e')
 }
 function mall(v,upper=false){
 const col=upper?['#6d459c','#125957','#982e59','#aa5919'][v]:['#ba366a','#173e65','#228b82','#be5626'][v];
 soft(0,2.94,0,8.8,5.88,5.62,'#faf3df');
 for(const k of sides){
 for(const s of sides){
 post(4.14*k,2.9,2.54*s,.37,5.82,snow);
 for(const y of [.16,3.81,5.19])post(4.14*k,y,2.54*s,.399,.122,brass)
 }
 for(const y of [.251,4.08,5.47])soft(4.41*k,y,0,.268,.163,5.87,iron);
 for(const j of [-1,1])B(4.489*k,2.19,2.19*j,.145,3.78,.128,brass)
 }
 for(const s of sides){
 B(0,2.08,2.84*s,8.3,3.98,.1,coal);
 soft(0,4.41,2.93*s,8.86,1.09,.24,col);
 soft(0,3.919,3.137*s,8.93,.122,.705,iron);
 L(0,3.849,3.429*s,8.61,.036,.064,'#ffe3ad');
 for(const k of sides){
 B(2.624*k,3.216,3.19*s,2.962,.061,.079,brass);
 B(3.985*k,1.991,3.18*s,.086,3.62,.093,brass)
 }
 sign((upper?['АТЕЛЬЕ','ИГРОТЕКА','ФЛОРА','КОФЕЙНЯ']:['ЛИНИЯ','ОРБИТА','МЯТА','ПЕКАРНЯ'])[v],0,4.42,3.07*s,5.3,.83,col,snow,s<0?Math.PI:0);
 L(0,3.84,3.04*s,8.82,.071,.15,'#ffedc2');B(0,5.68,3*s,8.93,.21,.1,brass);
 for(let j=-3;j<=3;j++)B(j*1.26,5.39,3*s,.055,.76,.08,iron);
 for(const k of sides){
 const x=2.58*k;
 B(x,1.92,2.91*s,2.88,3.39,.09,['#eebc98','#71bed5','#abd8c2','#ffce7d'][v]);
 B(x,.45,3*s,2.9,.6,.3,snow);
 for(let j=-1;j<=1;j++){
 const u=x+j*.84;
 if(v===0){post(u,1.24,3.05*s,.05,.98,coal);ball(u,2.53,3.04*s,.18,.21,.18,snow);B(u,1.98,3.06*s,.55,.77,.23,[coal,'#e75679',snow][j+1]);shape(cone,u,1.54,3.06*s,.41,.81,.28,'#b53e6f')}
 if(v===1){B(u,1.81,3*s,.77,.6,.12,coal);L(u,1.82,3.08*s,.64,.45,.02,'#3b76c9');B(u,1.33,3*s,.11,.42,.1,iron)}
 if(v===2)plant(u,.72,3*s);
 if(v===3)for(let q=0;q<3;q++){B(u,.87+q*.68,3*s,.89,.08,.35,timber);ball(u,1.08+q*.68,3.09*s,.34,.18,.21,'#b76626')}
 }
 B(1.1*k,1.9,3.04*s,.1,3.8,.14,brass);B(4.17*k,2.51,3*s,.35,5.1,.44,snow);
 B(.52*k,1.7,2.95*s,.95,3.3,.1,'#486174');B(.13*k,1.41,3.05*s,.06,.76,.13,brass)
 }}
 for(let s of sides){B(4.45*s,2.11,0,.11,3.64,4.6,col);sign('−30%',4.53*s,2.31,0,3,1.95,col,snow,s*Math.PI/2)}
 }
 function train(v){
 const band=['#257ba8','#dd5840','#168a87','#296b96'][v];
 B(0,.25,0,8.94,.48,5.8,coal);
 B(0,2.19,0,8.84,3.48,5.35,'#cadce0');B(0,3.97,0,8.57,.3,5.12,iron);
 B(0,1,0,8.91,1.09,5.44,band);B(0,2.53,0,8.92,1.37,5.43,'#19314a');
 for(const s of sides){
 B(0,1.52,2.74*s,8.87,.09,.1,snow);
 for(const k of sides){
 const x=2.61*k;
 for(const j of sides){
 B(x+j*.74,2.53,2.73*s,1.34,1.12,.05,'#92cdd8');L(x+j*.74,2.99,2.77*s,1.24,.06,.025,'#fff2be');
 B(x+j*.74,2.14,2.78*s,1.23,.18,.04,'#427ba1')
 }
 B(.49*k,1.84,2.78*s,.94,2.78,.12,band);B(.49*k,2.47,2.86*s,.65,1.13,.08,coal);L(.49*k,2.47,2.92*s,.51,.98,.04,'#ffe2a2');
 B(4.46*k,2.58,1.09*s,.04,1.38,2.04,'#29536b');L(4.48*k,1.13,1.83*s,.08,.27,.43,'#ffe6ab')
 }
 L(0,.13,2.94*s,8.98,.08,.09,'#ffd361');
 sign(settings.sector?'М  •  КОЛЬЦЕВАЯ':['01  •  ПАРК','02  •  ЦЕНТР','03  •  РЕЧНАЯ','04  •  ВОКЗАЛ'][v],0,3.57,2.82*s,3.49,.5,'#0b2134','#ffbc44',s===1?0:Math.PI)
 }
 for(let j=-4;j<=4;j++)B(j,4.22,0,.56,.2,2.65,iron)
 }
 function factory(v){
 const c=['#9f4731','#3c7d83','#c18236','#356082'][v];
 B(0,2.85,0,8.9,5.7,5.85,'#474854');
 for(let k of sides){
 for(let j=-4;j<=4;j++)B(j,3.03,2.95*k,.86,5.8,.12,c);
 for(let j=0;j<3;j++)tube(0,4.99+j*.32,3*k,.123,9.1,j===2?brass:iron);
 B(0,1.87,3.05*k,4.2,3.73,.14,iron);
 for(let j=0;j<10;j++)B(0,.25+j*.36,3.14*k,4.15,.055,.09,coal);
 sign('ЦЕХ 0'+(v+1),0,4.18,3.13*k,3.96,.81,brass,coal,k===1?0:Math.PI);
 for(const s of sides)for(let j=0;j<9;j++)B(2.32*s,.3+j*.39,3.11*k,.28,.42,.15,j%2?coal:brass);
 for(let j=-1;j<2;j++)post(4.39*k,2.8,j*1.5,.23,5.85,iron)
 }
 B(0,5.86,0,9,.28,6,iron)
 }
function outdoor(v){
 const village=p===1||p===8,park=p===2,fun=p===5,city=p===3;
 const wall=city?['#454d72','#284066','#326479','#55386a'][v]:village?['#ac6142','#965133','#ad7247','#805539'][v]:['#edb374','#ec916b','#82b9ba','#e6cd93'][v];
 const accent=fun?['#d13e65','#2aabb2','#8459ab','#ce3b36'][v]:village?'#365954':['#376392','#b5473c','#428271','#68577f'][v];
 const height=city?11+v*4:village||park||fun?3.85:5.8;
 soft(0,height/2,0,8.75,height,5.73,wall);
 for(const s of sides){
 for(const k of sides){
 post(s*4.23,height/2,k*2.72,.197,height,city?iron:timber);
 post(s*4.23,height-.18,k*2.72,.236,.29,city?brass:snow);
 }
 if(city){
 for(let j=-2;j<=2;j++)B(4.48*s,height/2,j, .12,height,.09,iron);
 for(let j=1;j*2.34<height;j++)B(4.42*s,.41+j*2.34,0,.23,.19,5.72,coal);
 }else{
 for(const k of sides){
 B(4.51*s,1.16,k*1.28,.32,.127,1.73,snow);
 B(4.51*s,2.73,k*1.28,.21,.12,1.73,accent);
 B(4.495*s,1.93,k*1.28,.074,1.47,.062,snow);
 for(const j of sides)B(4.465*s,1.93,k*1.28+j*.758,.15,1.5,.084,timber)
 }
 }
 }
 soft(0,height-.14,0,9.09,.27,6.03,accent);
 if(city||p===0){
 soft(1.31,height+.55,-.39,4.18,1.07,3.45,iron);
 for(let j=-4;j<=4;j++)B(1.31+.406*j,height+.59,1.36,.21,.76,.086,coal);
 for(let k of sides)post(-2.34,height+.31,k*1.3,.82,.64,coal)
 }
 B(0,.31,0,8.92,.62,5.9,iron);
 if(village)for(let y=.35;y<3.8;y+=.34)B(0,y,0,8.86,.064,5.88,timber);
 for(const s of sides){
 for(let j=0;j<(city?Math.floor(height/2.36):village||fun||park?1:2);j++){
 if(city){
 B(0,1.61+j*2.34,s*2.9,8.6,1.73,.1,coal);
 for(let k=-3;k<=3;k++)L(k*1.18,1.57+j*2.34,2.98*s,1,1.38,.06,(k+j+v)%4===0?'#ffce7b':'#497499');
 B(4.39*s,1.61+j*2.34,0,.12,1.65,5.46,'#739fc1')
 }else{
 for(const k of sides){
 const x=k*2.76,y=1.93+j*2.29;
 B(x,y,s*2.92,1.91,1.55,.16,coal);if(j)L(x,y,s*3.03,1.77,1.4,.06,'#ffd795');
 else B(x,y,s*3.03,1.77,1.4,.06,'#6398ae');
 for(const edge of sides)B(x+edge*.942,y,s*3.062,.107,1.63,.178,timber);
 B(x,y+.795,s*3.06,2.08,.123,.26,snow);
 B(x,y,s*3.08,.075,1.45,.09,snow);B(x,y+.27,s*3.08,1.85,.07,.08,snow);B(x,y-.78,s*3.08,2.13,.11,.28,snow);
 B(s*4.41,y,k*1.28,.12,1.44,1.46,'#96c4d0');
 if(p===0&&j){
 B(x,3.56,s*3.12,2.33,.14,.72,accent);
 for(let b=-3;b<=3;b++)B(x+b*.33,3.98,s*3.43,.055,.89,.05,coal);
 B(x,4.43,s*3.43,2.29,.06,.07,coal)
 }
 }}}
 B(0,1.39,s*2.97,1.57,2.77,.22,accent);B(0,1.86,s*3.1,1.18,1.18,.07,'#709fab');
 B(-.556,1.065,s*3.152,.218,.057,.132,brass);
 for(const k of sides){
 B(.846*k,1.41,s*3.07,.119,2.82,.215,timber);
 B(.352*k,.69,s*3.09,.48,.71,.066,iron)
 }
 B(0,.14,3.11*s,1.86,.26,.58,timber);
 if(fun||park||city){
 for(let j=-7;j<=7;j++){
 const c=j%2?snow:accent;
 for(let t=0;t<6;t++){
 const a=(t+.5)*Math.PI/12;
 B(j*.55,2.796+.653*Math.cos(a),s*(3+.942*Math.sin(a)),.55,.069,.272,c,s*Math.atan2(.653*Math.sin(a),.942*Math.cos(a)))
 }
 shape(cylinder,j*.55,2.79,3.935*s,.274,.076,.199,c,Math.PI/2)
 }
 soft(0,3.997,3.294*s,5.09,1.109,.475,coal);
 sign((fun?['БИЛЕТЫ','ИГРЫ','ЛИМОНАД','КАРУСЕЛЬ']:park?['ЧАЙ','ПРОКАТ','ЦВЕТЫ','МОРОЖЕНОЕ']:['НЕОН','ОТЕЛЬ','КОФЕ','МУЗЫКА'])[v],0,3.997,3.545*s,4.82,.964,city?coal:accent,city?aqua:snow,s===1?0:Math.PI)
 }
 if(village||fun||park){
 B(0,4.86,1.53*s,9.32,.26,3.87,accent,s*.56);
 for(let j=-4;j<=4;j++)B(j,5.01,1.53*s,.07,.09,3.84,fun?brass:timber,s*.56)
 }else B(0,height,0,9.12,.25,6.02,accent);
 }
 if(village){B(2.9,5.45,1,.71,2.21,.73,timber);B(2.9,6.61,1,.96,.24,.97,coal)}
 if(p===0)sign('ДОМ '+(v+1),0,3.34,3.06,1.73,.59,accent);
 if(city)for(let k of sides)L(4.37*k,height/2,3,.07,height,.06,v%2?'#ff6591':aqua)
 }
 for(let v=0;v<4;v++){
 if(style&&p!==6){
 save('H'+v,64,new T.Group().add(cityPart(style+v)));
 continue
 }
 if(p===2&&v===1){
 const asset=new T.Group().add(building('shop'));
 for(const s of sides){
 B(0,3.38,s*3.18,6.84,.84,.21,coal);
 sign('БОТАНИКА',0,3.38,s*3.297,6.56,.69,coal,'#ffe8ba',s===1?0:Math.PI);
 B(0,2.91,s*3.54,6.96,.082,.99,'#365457',s*.11);
 for(let j=-3;j<=3;j++)B(j,2.839,s*4.023,.98,.13,.055,j%2?'#e4d2ae':'#bb9b75')
 }
 save('H'+v,96,asset);continue
 }
 if(p===4)school(v);else if(p===7)mall(v);else if(p===9)train(v);else if(p===6)factory(v);else outdoor(v);
 save('H'+v,96);if(p===7&&layout.length===2*W*H){mall(v,true);save('upper'+v,96)}
 }
 if(style){
 if(p!==6){
 for(let i=0;i<4;i++)save('shop85'+i,14,new T.Group().add(cityPart('shop85'+i)));
 for(const name of ['balcony1060','balcony1061','balcony1062','tuft107','litter107'])
 save(name,24,new T.Group().add(cityPart(name)));
 save('side85',20,new T.Group().add(cityPart('return85'+(p===0?0:p===1?1:2))));
 const pane=new T.Mesh(new T.PlaneGeometry(1.49,1.92),new T.MeshBasicMaterial({transparent:true,opacity:.165,color:0x8dbacf,depthWrite:false}));
 save('pane85',60,new T.Group().add(pane))
 }
 save('yard85',12,new T.Group().add(cityPart(p===6?'works85':'sort85')));
 if(p!==6)for(let i=0;i<8;i++)save('street75'+i,10,new T.Group().add(cityPart(style+'Street'+i)));
 if(p===6)save('renovation',12,new T.Group().add(cityPart('scaffold75')));
 if(p!==6)save('dining75',12,new T.Group().add(cityPart('bistro75')));
 if(p!==6)for(let i=0;i<4;i++)save('crown'+i,28,new T.Group().add(cityPart(style+'Crown'+i)));
 save('detail',64,new T.Group().add(cityPart(p===6?'works':style+'Trim')));
 if(p!==6){
 // Irregular shards left around the opening, plus thin radial cracks.
 const chips=[];
 for(let j=0;j<24;j++){
 const a=j*Math.PI/12,b=(j+1)*Math.PI/12;
 const rim=t=>1/Math.max(Math.abs(Math.cos(t)),Math.abs(Math.sin(t)));
 const push=(t,r)=>chips.push(Math.cos(t)*r*1.5,Math.sin(t)*r*.958,0);
 push(a,rim(a));push(b,rim(b));push(a+(b-a)*(.47+.41*Math.sin(j*42)),.72+.231*Math.sin(j*2.49));
 push(a,rim(a));push(a+.009,rim(a));push(a+.03,.34)
 }
 const paneGeo=new T.BufferGeometry();
 paneGeo.setAttribute('position',new T.Float32BufferAttribute(chips,3));
 save('fracture',32,new T.Group().add(new T.Mesh(paneGeo,new T.MeshBasicMaterial({color:0xb2deea,opacity:.41,transparent:true,depthWrite:false,side:T.DoubleSide}))));
 const pane=new T.Mesh(new T.BoxGeometry(.76,2.22,.022),new T.MeshBasicMaterial({color:0xa1def5,transparent:true,opacity:.14,depthWrite:false}));
 pane.position.y=1.24;pane.updateMatrix();
 save('slider',32,new T.Group().add(cityPart('slider'),pane))
 }
 if(p!==6)save('cafe',32,new T.Group().add(cityPart('terrace')))
 }
 function tree(v){
 post(0,1.68,0,.23,3.36,timber);
 if(p===8||p===1&&v===1){
 for(let k=0;k<4;k++)shape(cone,0,2+k*1.08,0,1.86-k*.29,2.84,1.86-k*.29,['#164b46','#21655b','#2e7c64','#539968'][k])
 }else{
 const colors=p===5?['#df5684','#ffad70','#e689ac']:v===1?['#cc592a','#dd8132','#f8c142']:['#28765d','#509945','#8abf53'];
 for(let j=0;j<9;j++){
 const a=j*2.4;foliage(Math.cos(a)*1.05,3.1+j*.22,Math.sin(a)*1.05,1.21,1.25,1.23,colors[Math.floor(j/3)])
 }
 for(let j=0;j<12;j++){const a=j*2.4;foliage(Math.cos(a)*1.78,3.45+j*.14,Math.sin(a)*1.78,.45,.51,.49,colors[j%3])}
 }}
 function street(v){
 if(p===4){
 if(v<2)lockers(0,0,4,v?'#2e92ad':'#dc5e43');
 else{post(0,1.52,0,.09,3.04,iron);B(0,3,0,2,1.33,.1,snow);B(0,2.89,.065,.91,.71,.05,'#e95a32');B(0,2.89,.1,.79,.59,.04,snow);shape(cylinder,0,2.59,.47,.39,.07,.39,'#ff751b')}
 }else if(p===9){
 B(0,4.68,0,1.24,9.35,1.25,'#bcc6d4');
 for(let k of [.25,.52,2.5,7.68,8.9])B(0,k,0,1.34,.14,1.34,iron);
 B(0,2.21,0,1.29,.37,1.29,v?'#186591':'#ce5533');
 B(0,9,0,2.1,.83,2.1,iron);sign('М',0,3.3,.68,1.13,1.13,'#cc392d')
 }else if(p===7){
 if(v){post(0,4.6,0,.61,9.22,'#f6e7de');for(const y of [.25,3.75,5.55,7.5])post(0,y,0,.67,.13,brass);plant(.53,0,.41)}
 else{B(0,1.62,0,1.85,3.24,.47,coal);sign('−50%',0,1.79,.26,1.62,2.63,'#c93672','#fffcd5')}
 }else if(p===6){
 if(!v)for(let y of [0,1.2]){B(0,y+.57,0,1.15,1.13,1.13,timber);for(let s of sides)B(.4*s,y+.57,0,.078,1.16,1.17,coal)}
 else{post(0,2,0,1,4,iron);for(let k=0;k<4;k++)post(0,.28+k*1.13,0,1.05,.1,brass);tube(0,4,0,.17,2.5,'#ad4c37')}
 }else if(p===3&&v){
 post(0,2.43,0,.094,4.86,iron);B(0,4.88,.45,.18,.17,1.08,iron);L(0,4.76,.84,.56,.11,.71,'#8cecff');sign('P',0,2.73,.14,.96,1.09,'#205eae')
 }else if(p===5&&v){
 post(0,1.5,0,.07,3,timber);
 for(let j=0;j<8;j++)ball(.52*Math.cos(j*2.4),2.4+j*.18,.52*Math.sin(j*2.4),.36,.49,.36,['#ff7667','#ffbf3a','#5fbee4'][j%3])
 }else tree(v)
 }
 for(let v=0;v<3;v++){
 if(!indoor&&(!(p===3||p===5)||!v))save('T'+v,350,sycamore(v));
 else{street(v);save('T'+v,350)}
 }
 if([4,7,9].includes(p))save('B',470,new T.Group().add(prop('planter',0,0,0,.57,.72,.57)));
 else if(p===6){post(0,.54,0,.51,1.08,'#b75132');post(0,.49,0,.53,.14,brass);save('B',470)}
 else save('B',470,new T.Group().add(prop('shrub',0,0,0,.411,.36,.41),prop('twigs',0,0,0,.411,.36,.41)));
 if([4,7,9,2,5].includes(p))save('f',420,new T.Group().add(prop(p===9?'metroSeat':p===7?'mallSeat':'parkSeat',0,.012,0,1.24,1.18,1.18)));
 else{
 for(let k=0;k<6;k++)B(-1.25+.5*k,.68,0,.44,1.36,.16,p===6||p===3?k%2?brass:coal:timber);
 B(0,1.22,0,3,.14,.24,iron);B(0,.23,0,3,.14,.24,iron);save('f',420)
 }
 if(!indoor){
 const detail98=frontage('street');
 if(p===8||p===2)save('conifer98',128,new T.Group().add(detail98('spruce65')));
 for(let i=0;i<3;i++)save('undergrowth'+i,42,new T.Group().add(detail98('undergrowth'+i)))
 }
 const split=p===7&&layout.length===2*W*H;
 if(p===4&&layout.includes('L')){
 for(const id of ['W','L','K']){
 const side=id==='W',wide=side?1.16:3.01,deep=side?3.02:1.16;
 B(0,3,0,wide,6,deep,'#ffebcb');B(0,1,0,wide+.02,2,deep+.02,'#558090');B(0,2,0,wide+.05,.11,deep+.05,timber);
 for(const s of sides){
 if(side){
 for(const y of [2.15,4.041])B(.678*s,y,0,.208,.096,2.94,timber);
 B(.681*s,3.611,0,.09,.061,2.67,snow);
 B(.61*s,3.09,0,.08,1.82,2.67,'#85bed0');
 for(const k of [-1,0,1])B(.68*s,3.09,k*1.29,.09,1.91,.09,snow)
 }else if(id==='K'){
 B(0,2.21,.62*s,2.94,2.27,.12,timber);
 shape(cylinder,0,4.32,.63*s,.47,.13,.47,coal,Math.PI/2);shape(cylinder,0,4.32,.72*s,.42,.06,.42,snow,Math.PI/2);
 B(0,4.46,.79*s,.042,.32,.04,coal);B(.12,4.32,.79*s,.24,.054,.05,coal);
 sign('a² + b² = c²',0,2.25,.7*s,2.77,2,'#20594d',snow,s<0?Math.PI:0);
 B(0,1.08,.79*s,2.84,.085,.25,snow)
 }else{
 for(const y of [2.34,3.696])B(0,y,.672*s,2.799,.09,.224,timber);
 B(0,3.293,.681*s,2.67,.058,.087,snow);
 B(0,3.02,.6*s,2.69,1.26,.12,'#80adbb');
 for(let k of [-1,0,1])B(k*1.27,3.02,.68*s,.07,1.36,.08,snow);
 B(0,.1,s*.597,3,.19,.072,iron);
 B(0,4.52,s*.641,3,.112,.1,snow);
 }}
 const row=new T.Group();
 if(id==='L')for(const side of sides)row.add(prop('lockers',side*.693,0,.54,1.145,1,.98));
 save(id,450,row)
 }
 for(let i=0;i<4;i++){
 for(const s of sides){
 B(s*1.4,1.77,0,.2,3.54,1.24,timber);
 sign(['101 • ФИЗИКА','102 • ИСТОРИЯ','103 • АЛГЕБРА','БИБЛИОТЕКА'][i],0,4.05,s*.66,2.96,.68,'#235578',snow,s<0?Math.PI:0)
 }
 B(0,4.75,0,3.02,2.54,1.2,'#ffe7bd');L(0,3.49,0,2.83,.09,.38,'#ffedc0');save(String(i))
 }
 soft(0,.96,0,2.49,.107,1.05,'#b18a68');
 B(0,.766,-.36,2.27,.267,.045,'#72553b');
 for(let i=0;i<3;i++)B(.72,.996+i*.046,.095,.49,.045,.36,['#833e33','#364f59','#d0ba97'][i],0,.16*i);
 for(const s of sides){
 for(const k of sides)B(s*1,.49,.41*k,.08,.98,.09,iron);
 soft(s*.62,.572,.95,.69,.084,.61,'#416070');
 for(const j of sides)for(const k of sides)B(s*.62+j*.254,.277,.95+k*.217,.047,.58,.045,iron,k*.09,0,-j*.1);
 for(const j of sides)B(s*.62+j*.256,.847,1.229,.045,.64,.046,iron,.116);
 soft(s*.62,1.04,1.27,.694,.376,.084,'#375a6a',.12);B(s*.61,1.05,0,.59,.06,.42,snow,0,.28)
 }
 save('D',250);
 const bookcases=new T.Group();
 for(const k of sides)for(const j of [-1,0,1])bookcases.add(prop('shelf',j*.87,0,k*.239,.93,1.31,1.58,k===1?0:Math.PI));
 save('S',160,bookcases)
 }
 if(split){
 // Tile the slab around true openings. The underside is the ground-floor ceiling.
 B(0,6.37,0,3,.44,3,'#ebdbcc');
 B(0,6.594,0,2.97,.012,2.97,'#eedfcd');
 B(0,6.608,1.43,3,.013,.032,'#b49d7c');
 B(1.43,6.608,0,.032,.013,3,'#b49d7c');
 save('slab',1600);
 B(0,6.1,0,2.6,.09,.41,iron);L(0,6.036,0,2.48,.044,.33,'#fff8df');
 save('strip',450);
 // Guard rails and amber light strips along the two long sides of the atrium.
 for(const s of sides){
 B(s*4.5,6.29,0,.21,.58,9,brass);
 L(s*4.5,6.02,0,.24,.1,9,'#ffbf63');
 B(s*4.5,7.73,0,.15,.12,9,coal);
 for(let i=-4;i<=4;i+=2)B(s*4.5,7.14,i,.08,1.15,.09,iron);
 for(let i=0;i<2;i++)B(s*4.5,6.89+i*.43,0,.05,.04,9,brass)
 }
 B(0,7.73,4.5,9,.14,.12,coal);
 for(let i=-4;i<=4;i+=2)B(i,7.16,4.5,.08,1.16,.09,iron);
 for(const s of sides){
 B(3,7.73,s*4.5,3,.14,.12,coal);
 B(3,7.14,s*4.5,.1,1.17,.12,iron)
 }
 B(3,3.1,0,.44,6.2,.44,'#366579');
 for(const s of sides){
 sign('01   ↑   02',3,3.9,s*.27,2.79,.79,'#106b6c',snow,s>0?0:Math.PI);
 sign('02   ↓   01',3,7.3,4.51*s,2.82,.76,'#94335d',snow,s>0?0:Math.PI)
 }
 sign('↑',-3,.55,4.61,.86,.77,'#146967',snow);
 sign('↓',0,7.12,-4.59,.86,.77,'#933762',snow,Math.PI);
 save('atrium');
 for(const s of sides){
 const slope=Math.atan2(6.6,9);
 B(1.39*s,3.8,0,.17,1.39,11.2,'#659cae',slope);
 B(1.39*s,4.62,0,.2,.16,11.36,coal,slope);
 B(s*1.25,3.53,0,.09,.07,11.17,'#ffeaab',slope,0,0,true)
 }
 save('rail');
 B(0,-.18,0,2.64,.36,.48,iron);L(0,.008,.19,2.6,.025,.04,'#ffce44');save('step',960);
 }

 if(metro){
 // Back-wall bays line the two outside edges, beyond the boarding areas.
 const bay=new T.Group();
 bay.add(prop('stationWall',0,0,4,1,1.48,1),prop('pillar',-2.83,0,.39,1.1,1.19,1.1));
 tube(0,4.77,.33,.115,6,iron);tube(0,5.09,.33,.073,6,timber);
 B(0,5.42,.34,6,.36,.73,iron);
 L(0,5.209,.648,5.07,.088,.148,'#f7f3d4');
 B(0,3.65,.183,6,.43,.184,'#1d574f');
 L(0,3.42,.29,5.99,.033,.067,'#94e7ce');
 save('platformBay',120,bay);
 save('platformSeats',48,new T.Group().add(prop('metroSeat',0,0,.94,1.22,1.13,1.16),prop('bin',1.97,0,.91)));
 B(0,.024,0,3.01,.05,6,coal);
 for(let j=-1;j<=1;j++)B(j,.09,0,.22,.1,4.85,timber);
 for(let s of sides){
 B(0,.15,s*1.67,3,.19,.17,iron);B(0,.258,s*1.67,3,.041,.123,'#a3aeb6');
 B(0,.04,s*3.25,3,.07,.34,'#d69e2b');
 for(let j=-8;j<=8;j++)for(const k of sides)post(j*.174,.084,s*3.25+.077*k,.036,.029,'#f0c34f')
 }
 for(const k of sides){
 B(0,.37,k*2.9,3,.14,.12,coal);
 L(0,.456,k*2.89,2.54,.042,.082,'#8abada')
 }
 save('track',300);
 for(let i=0;i<(settings.sector?9:3);i++){
 B(0,.063,0,2.97,.09,1.73,'#ffb82f');
 for(let x of [-.73,0,.73])B(x,.13,0,.36,.04,1.14,coal);
 B(0,5.42,0,4.14,.85,.14,coal);
 sign(settings.sector?settings.atlas.stops[i].name.toUpperCase():['ПАРК','ЦЕНТР','РЕЧНАЯ'][i],0,5.42,.09,4.02,.76,coal,snow);
 for(const s of sides)post(s*1.68,7,0,.036,2.9,iron);
 save('station'+i)
 }
 B(0,.26,0,8.9,.5,5.6,'#6e8995');
 for(let s of sides){
 for(let j=-3;j<=3;j++){
 B(j,.99,2.18*s,.97,.32,.83,'#227bb0');B(j,1.54,2.49*s,.97,1,.18,'#3a96b8');
 if(j%2)post(j,1.96,1.68*s,.05,2.94,brass)
 }
 B(4.4*s,1.73,0,.12,2.57,5.48,'#b9d5dd')
 }
 save('cabin');
 // Hide only the camera-facing side so passengers can see the platform through the opposite windows.
 B(0,1,-2.74,8.82,1.99,.15,'#b5deea');B(0,3.71,-2.74,8.82,.95,.16,'#d6eff6');
 L(0,3.31,-2.61,8.74,.08,.16,'#fff3cb');
 for(let j=-4;j<=4;j+=2)B(j,2.6,-2.74,.16,1.49,.18,iron);
 tube(0,3.36,-1.68,.065,8.74,brass);
 for(let j=-3;j<=3;j+=2){
 post(j,3.07,-1.68,.036,.56,coal);tube(j,2.8,-1.68,.05,.34,brass)
 }
 sign(settings.sector?'М  •  КОЛЬЦЕВАЯ  →':'ПАРК   •   ЦЕНТР   •   РЕЧНАЯ',0,3.79,-2.6,5.46,.63,coal,snow);
 save('windows');
 B(0,1.87,2.96,1.96,2.96,.08,'#213245');L(0,3.35,3,.06,.09,.04,'#85ff95');
 for(const s of sides){B(.94*s,1.87,3,.09,2.97,.09,brass);L(.79*s,2.57,3,.052,1.48,.04,'#ffe7b7')}
 save('doorway');
 B(0,1.87,3.05,.93,2.96,.11,'#34769b');B(0,2.42,3.12,.61,1.05,.08,'#91d2eb');
 save('panel')
 }
 if(settings.sector){
 for(const st of metro?settings.atlas.stops:[settings.sector.stop]){
 const accent=metro?'#087364':'#ce3247';
 for(const side of sides){
 B(1.36*side,1.72,0,.15,3.44,.19,coal);
 L(1.36*side,1.76,.11,.055,3.24,.034,'#ffebcc');
 B(0,3.42,0,3.65,.95,.28,accent);
 sign((metro?'↑  ':'М  ')+st.name.toUpperCase(),0,3.42,side*.16,3.5,.79,accent,snow,side>0?0:Math.PI)
 }
 B(0,.045,0,2.7,.085,2.58,accent);
 for(let k of [-1,0,1])L(0,.1,k*.67,2.1,.035,.1,'#fff3c2');
 save('gate'+st.i,1)
 }
 }

 // Repeated ceiling bays and overhead wayfinding.
 if(indoor){
 const roof=p===6?13:p===7?20:10;
 // An open arcade below the clerestory preserves every street entrance.
 if(settings.sector&&!metro){
 const sill=p===7?12.5:p===6?6.6:5.35,span=roof-sill;
 const frame=p===7?'#eee7de':p===4?'#a4563d':iron;
 B(0,sill+span/2,0,3,span,.44,frame);
 for(const s of sides){
 B(0,sill+span*.51,.245*s,2.77,span*.58,.081,coal);
 for(let j=-1;j<=1;j++)B(j*.891,sill+span*.51,.306*s,.827,span*.523,.069,p===4?'#65899b':'#477590');
 B(0,sill+span*.623,.359*s,2.74,.072,.054,iron);
 B(0,sill+span*.19,.34*s,2.83,.137,.27,snow);
 }
 B(0,roof,0,3,.33,1.13,iron);
 B(0,sill,0,3,.3,.94,coal);
 L(0,sill-.14,0,2.76,.081,.6,p===7?'#9cffff':'#ffd7a5');
 save('highWindow',2*(W+H));
 post(0,sill/2,0,.243,sill,frame);
 for(const y of [.21,sill-.237])post(0,y,0,.341,.469,iron);
 save('pier',2*(W+H))
 }
 const ceiling=new T.Mesh(new T.PlaneGeometry(settings.sector&&!metro?w:w+30,settings.sector&&!metro?h:h+30),new T.MeshStandardMaterial({color:p===4?'#e6dfcc':p===7?'#c5dfef':'#354056',side:T.DoubleSide}));
 ceiling.rotation.x=Math.PI/2;ceiling.position.set(cx,roof,cz);scene.add(ceiling);
 if(p===9){
 for(let j=0;j<10;j++){
 const a=(j-4.5)*.24;
 B(0,2.84+7*Math.cos(a),7*Math.sin(a),15.03,.31,1.77,'#8491a4',a);
 B(-7.37,2.62+7*Math.cos(a),7*Math.sin(a),.32,.42,1.81,'#41516c',a)
 }
 for(const s of sides){L(0,7.52,4.74*s,14.98,.13,.22,'#e1fbff');B(0,7.68,4.74*s,15,.19,.41,coal)}
 }else if(p===6){
 for(let j=0;j<3;j++)tube(0,10.9,j-.8,.31,15,['#bc5831',iron,brass][j]);
 for(let k=0;k<6;k++)B(-6.21+2.5*k,10,0,.19,3.9,.19,iron,0,0,k%2?.74:-.74);
 for(const y of [8.64,11.44])B(0,y,0,15,.27,.36,'#bc702e');
 for(let k of sides){post(k*4.3,7.6,0,.05,2,iron);shape(cone,k*4.3,6.66,0,.84,.63,.84,coal);L(k*4.3,6.33,0,1.3,.1,1.32,'#ffbc62')}
 }else if(p===7){
 B(0,10.22,0,15,.46,.36,snow);B(0,10.25,0,.4,.52,15,snow);
 if(!split){B(0,7.55,0,15,.66,2.63,'#e2c8c2')}
 L(0,12.78,0,13.9,.16,13.9,'#c9efff')
 }else{
 for(let k=-2;k<=2;k++){B(k*3,9.88,0,.072,.19,15,'#aaaba4');B(0,9.86,k*3,15,.18,.08,'#aaaba4')}
 for(const k of sides)for(const j of sides){B(3*k,7.45,3*j,3.7,.24,.85,iron);L(3*k,7.29,3*j,3.62,.1,.75,'#fffae6');post(3*k,8.65,3*j,.05,2.4,coal)}
 }
 save('ceiling',150);
 const boards={4:['←  СТОЛОВАЯ','СПОРТЗАЛ  →','↑  АКТОВЫЙ ЗАЛ'],6:['СКЛАД  03','ПОГРУЗКА  →','ЦЕХ  01'],7:['←  КИНО','ФУД-КОРТ  ↑','ГАЛЕРЕЯ  02'],9:['①  ЦЕНТР  →','↑  ВЫХОД','←  ПЕРЕСАДКА']};
 for(let v=0;v<3;v++){
 for(const s of sides){post(s*2,7,0,.035,3.41,coal);
 sign(boards[p][v],0,4.95,s*.134,5.22,.86,p===9&&v===1?'#177057':coal,p===6?'#ffda66':snow,s>0?0:Math.PI)}
 B(0,4.95,0,5.4,1,.22,coal);L(0,4.41,0,5.3,.075,.16,p===7?'#ff8799':'#ffe79b');
 save('board'+v)
 }
 for(let s of sides){
 if(settings.sector&&!metro)continue;
 const wall=new T.Mesh(new T.BoxGeometry(w,roof,.4),new T.MeshStandardMaterial({color:iron}));
 wall.position.set(cx,roof/2,cz+h*.5*s);scene.add(wall);
 const side=wall.clone();side.rotation.y=Math.PI/2;side.scale.x=h/w;side.position.set(cx+w*.5*s,roof/2,cz);scene.add(side)
 }
 }
 const hemi=scene.hemi||scene.children[0];
 const lights=[new T.PointLight(0xffffff,0,14,1.8),new T.PointLight(0xffffff,0,14,1.8)];
 scene.add(...lights);
 const moods=[
 [0xffcb93,0xf6b79c,0xabcfff],[0xffb65b,0xffbd80,0xffd2a2],[0xffefad,0xaccfaf,0xb3eff5],
 [0xef8bcf,0x645484,0x8c99ff],[0xffedca,0xf2dec2,0xfff3db],[0xffaa99,0xe79aa5,0xffd0de],
 [0xf4af68,0x525c6b,0xbacada],[0xffe6df,0xc6daed,0xe5f6ff],[0xffbc73,0x81ada9,0x9cceeb],[0xb7e2ff,0x273954,0xc1e5ff]
 ][p];
 const mood=()=>{sun.color.setHex(moods[0]);hemi.color.setHex(moods[2]);hemi.groundColor.setHex(indoor?0xe1cad3:0xbd879c)};
 Object.assign(sun.shadow.camera,{left:-38,right:38,top:38,bottom:-38,far:160});sun.shadow.camera.updateProjectionMatrix();
 sun.shadow.normalBias=.03;sun.shadow.bias=-.00014;
 // All nearby light pools share one transparent batch. The footprint
 // uses local metres and stays fixed as the camera moves.
 let pools;
 const glowColor=new T.Color();
 if(style||metro){
 const plate=document.createElement('canvas');plate.width=plate.height=64;
 const ctx=plate.getContext('2d'),rad=ctx.createRadialGradient(32,32,0,32,32,32);
 rad.addColorStop(0,'white');rad.addColorStop(.48,'#ffffff67');rad.addColorStop(1,'#ffffff00');
 ctx.fillStyle=rad;ctx.fillRect(0,0,64,64);
 const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(plate),depthWrite:false,transparent:true,blending:T.AdditiveBlending});
 pools=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),mat,84);
 pools.frustumCulled=false;pools.count=0;pools.userData.noMirror=true;scene.add(pools)
 }
 function pool(x,y,z,w,d,color,amount){
 if(pools.count>=84)return;
 matrix.makeScale(w,1,d);matrix.setPosition(x,y,z);
 pools.setMatrixAt(pools.count,matrix);
 pools.setColorAt(pools.count++,glowColor.setHex(color).multiplyScalar(amount))
 }
 const aabb=new T.Box3(),ray=new T.Ray(),hit=new T.Vector3(),eye=new T.Vector3();
 let lastX=-1e3,lastZ=-1e3;
 return (pos,round,clock,room,railway,player)=>{
 updateGrass?.(pos);
 if(pools)pools.count=0;
 const night=round.dark||round.black>0;
 const main=!settings.sector||scene.main;
 const outside=settings.sector&&!metro&&(pos.x<0||pos.z<0||pos.x>w||pos.z>h);
 if(main&&outside){
 scene.fog.color.setHex(night?0x192636:0xc58f93);
 scene.fog.density=round.event==='Туман'||settings.weather===2?.066:night?.022:.0205;
 hemi.color.setHex(night?0xa5bfe3:0xb9daff);hemi.groundColor.setHex(night?0x786959:0xcea1aa);sun.color.setHex(night?0xa3bfdd:0xffcc91);
 sun.intensity=night?.65:2.73;hemi.intensity=round.black?.34:night?.63:1.42;rim.intensity=night?.15:.42
 }else if(main){mood();
 scene.fog.color.setHex(night?0x162535:moods[1]);scene.fog.density=round.event==='Туман'||settings.weather===2?.07:night?.031:p===9?.042:indoor?.024:.025;
 sun.intensity=night?indoor?.47:.64:indoor?1.27:p===3?1.43:2.42;
 hemi.intensity=round.black?.27:night?.61:indoor?1.46:1.34;
 rim.intensity=night?.13:indoor?.48:.65;}
 if(main&&night&&!outside){
 hemi.color.setHex(indoor?0xffecd5:0x9fb9d5);hemi.groundColor.setHex(indoor?0x827062:0x615d62);
 sun.color.setHex(indoor?0xece8d9:0xa2bedf)
 }
 for(let j=0;j<2;j++){
 // A fixed light count avoids recompiling every material at district borders.
 const l=lights[j];l.visible=main;l.color.setHex(p===7?(j?0xffd2a1:0xb9e1ff):p===6?0xffbb72:p===9?0xc3e6ff:0xffe5c8);
 l.intensity=round.black||outside?0:indoor?31:night?17:0;
 l.position.set(Math.round(pos.x/9)*9+(j?4:-4),4.3+pos.y,Math.round(pos.z/9)*9-3)
 }
 if(indoor&&!outside)cam.position.y=Math.min(cam.position.y,p===9?7.06:p===4?8.45:split?player.deck||player.lift?15.5:5.55:9.66);
  for(const group of templates.values())for(const {mesh} of group){
 mesh.count=0;
 if(mesh.material.userData.hours)mesh.material.userData.hours.value=round.transit;
 if(mesh.material.userData.power)mesh.material.userData.power.value=cam.lamps??(night&&!round.black?1:0)
 }
 const ax=Math.floor(pos.x/3),az=Math.floor(pos.z/3);
 eye.copy(pos);eye.y+=1.15;ray.origin.copy(eye);ray.direction.subVectors(cam.position,eye).normalize();
 const cameraDistance=eye.distanceTo(cam.position);
 if(indoor&&settings.sector&&!metro){
 for(const s of sides)for(const side of [0,1]){
 const count=side?H:W;
 for(let j=0;j<count;j++){
 const u=side?cx*(1+s):3*j+1.5,v=side?3*j+1.5:cz*(1+s);
 if(Math.hypot(u-pos.x,v-pos.z)>59||Math.hypot(u-cam.position.x,v-cam.position.z)<3.8)continue;
 stamp('highWindow',u,0,v,side?Math.PI/2:0);
 if(j%3===1&&Math.hypot(u-pos.x,v-pos.z)>4.5)stamp('pier',u,0,v)
 }
 }
 }
 if(indoor){
 for(let z=Math.floor((az-(H>>1))/5)-4;z<=Math.floor((az-(H>>1))/5)+4;z++)
 for(let x=Math.floor((ax-(W>>1))/5)-4;x<=Math.floor((ax-(W>>1))/5)+4;x++){
 const u=((W>>1)+x*5+.5)*3,v=((H>>1)+z*5+.5)*3;
 if(settings.sector&&!metro&&(u<7||u>w-7||v<7||v>h-7))continue;
 const lift=split?6.6:0;
 stamp('ceiling',u,lift,v);
 if(!metro&&(!split||player.deck)&&(x+z)%2===0&&Math.hypot(u-cam.position.x,v-7-cam.position.z)>5)stamp('board'+Math.abs((x+2*z)%3),u,lift,v-7)
 }
 }
 if(metro){
 for(let i=Math.max(0,Math.floor(pos.x/6)-9);i<Math.min(Math.ceil(w/6),pos.x/6+9);i++){
 for(const side of sides){
 const u=3+i*6,v=side>0?.22:h-.22,angle=side>0?0:Math.PI;
 if(Math.abs(cam.position.z-v)<1.9&&Math.abs(cam.position.x-u)<5)continue;
 stamp('platformBay',u,0,v,angle);
 if(!round.black)pool(u,.04,v+side*2.5,8.4,6.8,i%3?0x9ce9ff:0xffddab,.102);
 if(i%2===0)stamp('platformSeats',u,0,v,angle)
 }
 }
 }
 if(metro&&settings.sector){
 for(const origin of [0,3,6]){
 const t=railway(round.transit,origin),u=(t.x+.5)*3,v=12;
 if(Math.abs(u-pos.x)>60)continue;
 const inside=player.trip?.origin===origin;
 const cut=Math.abs(cam.position.z-v)<3.1&&Math.abs(cam.position.x-u)<4.8||
 (cam.position.z-v)*(eye.z-v)<0&&Math.abs(eye.x-u)<5;
 stamp(inside||cut?'cabin':'H'+origin/3,u,0,v);
 if(inside)stamp('windows',u,0,v,cam.position.z<v?Math.PI:0);
 if(!inside&&!cut){
 const slide=Math.max(0,Math.min(1,t.phase*3,(3.5-t.phase)*3));
 stamp('doorway',u,0,v);
 for(const s of sides)stamp('panel',u+s*(.48+slide*.93),0,v)
 }
 }
 for(const st of settings.atlas.stops)if(Math.abs((st.x+.5)*3-pos.x)<52)stamp('gate'+st.i,(st.x+.5)*3,0,22.5)
 }else if(settings.sector){
 const st=settings.sector.stop;
 stamp('gate'+st.i,((st.entrance%settings.atlas.width)-settings.sector.x+.5)*3,0,(Math.floor(st.entrance/settings.atlas.width)-settings.sector.y+.5)*3)
 }

 if(metro&&!settings.sector){
 for(let y=(H>>1)-3-10*Math.floor(((H>>1)-4)/10);y+3<H;y+=10){
 if(Math.abs(y-az)>19)continue;
 const gap=W===19?6:8;
 for(let x=(W>>1)-24*Math.floor(((W>>1)-gap-3)/24);x+gap+2<W-1;x+=24){
 if(Math.abs(x-ax)>29)continue;
 const t=railway(round.transit,x),u=(t.x+.5)*3,v=(y+1)*3;
 const inside=player.trip?.origin===x&&player.trip.y===y+2;
 const cut=Math.abs(cam.position.z-v)<3.1&&Math.abs(cam.position.x-u)<4.8||
 (cam.position.z-v)*(eye.z-v)<0&&Math.abs(eye.x-u)<5;
 stamp(inside||cut?'cabin':'H'+(1+(t.to-x)/gap),u,0,v);
 if(inside)stamp('windows',u,0,v,cam.position.z<v?Math.PI:0);
 if(!inside&&!cut){
 const slide=Math.max(0,Math.min(1,t.phase*3,(5-t.phase)*3));
 stamp('doorway',u,0,v);
 for(const s of sides)stamp('panel',u+s*(.48+slide*.93),0,v)
 }
 }}
 }

 const span75=cam.low75&&!split&&!metro?9:18;
 for(let y=Math.max(0,az-span75);y<Math.min(H,az+span75+1);y++)for(let x=Math.max(0,ax-span75);x<Math.min(W,ax+span75+1);x++){
 const n=y*W+x,t=layout[n];
 if(cam.light&&!metro&&!split&&(t==='.'||!cam.inView(x*3+1.5,y*3+1.5,t==='H'?17:8)))continue;
 if(split){
 // Cut away only those ceiling tiles that would cross the camera during a ride.
 const u=x*3+1.5,v=y*3+1.5;
 if('UVM'.includes(t)){
 if(layout[n-W]!==t||layout[n+W]!==t)continue;
 if(t==='M'){stamp('atrium',u-3,0,v);continue}
 const dir=t==='U'?1:-1;
 stamp('rail',u,0,v);
 for(let j=0;j<24;j++){
 const k=(j+((round.transit*16*dir)%1+1)%1)/24;
 stamp('step',u,k*6.6,v+4.5-k*9)
 }
 continue
 }
 aabb.min.set(u-1.52,6,v-1.52);aabb.max.set(u+1.52,6.62,v+1.52);
 if(!player.lift||!(aabb.distanceToPoint(cam.position)<1.6||ray.intersectBox(aabb,hit)&&eye.distanceTo(hit)<cameraDistance)){
 stamp('slab',u,0,v);
 if(x%2===0&&y%2===0)stamp('strip',u,0,v)
 }
 }


 if(settings.sector?.fountain===n)continue;
 if(t==='.'||t==='H'&&(layout[n-1]==='H'||layout[n-W]==='H'))continue;
 const house=t==='H',u=x*3+(house?4.5:1.5),v=y*3+(house?3:1.5);
 if((u-pos.x)**2+(v-pos.z)**2>(cam.light&&!house?1296:2600))continue;
 if(!split&&house&&room?.type==='door'&&room.top===n)continue;
 if(t==='R'){
 stamp('track',u,0,v+1.5);
 if(metro&&!round.black&&x%4===0)pool(u,.073,v+1.5,11,7,0x8cacdc,.069);
 continue
 }
 if(t==='r')continue;
 if(t==='P'){const delta=x-(W>>1);stamp('station'+(settings.sector?(x-12)/13:1+(delta-24*Math.round(delta/24))/(W===19?6:8)),u,0,v);continue}
  if(p===4&&'WLKD0123S'.includes(t)){
 const desk=t==='D',door='0123'.includes(t);
 aabb.min.set(u-1.5,0,v-1.5);aabb.max.set(u+1.5,desk?1.2:6,v+1.5);
 const hide=ray.intersectBox(aabb,hit)&&eye.distanceTo(hit)<cameraDistance;
 if(!hide||!door)stamp(t,u,0,v,t==='D'&&y>(H>>1)?Math.PI:0,hide?.05:1);
 continue
 }

 for(let layer=0;layer<=(split?1:0);layer++){
 if(split&&house&&room?.type==='door'&&room.top===n+layer*W*H)continue;
 const height=layer*6.6;
 const radius=house?4.65:t==='T'?1.48:1.21,depth=house?3.4:radius;
 aabb.min.set(u-radius,height,v-depth);aabb.max.set(u+radius,height+(house?(p===3?24:6.5):t==='T'?9:1.61),v+depth);
 let cut=aabb.distanceToPoint(cam.position)<1.17||ray.intersectBox(aabb,hit)&&eye.distanceTo(hit)<cameraDistance;
 if(t==='T'&&!indoor){
 // Only hide a trunk if it really crosses the view, not just because the
 // player stepped beneath the outer leaves.
 const dx=cam.position.x-eye.x,dz=cam.position.z-eye.z;
 const f=T.MathUtils.clamp(((u-eye.x)*dx+(v-eye.z)*dz)/(dx*dx+dz*dz||1),0,1);
 const radius98=eye.y+f*(cam.position.y-eye.y)>2.48?1.45:.39;
 cut=f>.015&&(u-eye.x-f*dx)**2+(v-eye.z-f*dz)**2<radius98*radius98;
 if(cut)continue
 }
 const top=house&&room?.type==='roof'&&room.top===n;
 const scale=top?(p===3?6/(11+Math.floor(hash(n)*4)*4):p===9?1.4:1):cut?.036:1;
 if(t==='T'&&!indoor&&!cut){
 const kind=Math.floor(hash(n)*3);
 if((p===8&&kind!==1)||(p===2&&kind===2&&hash(n+415)>.47)){
 stamp('conifer98',u,0,v,hash(n)*6.28,.82+hash(n+4)*.34);
 if((u-pos.x)**2+(v-pos.z)**2<(cam.light?64:196))stamp('undergrowth0',u,.012,v,hash(n)*4);
 continue
 }
 if(!(p===3||p===5)||kind===0){
 if(style&&p!==6&&(u-pos.x)**2+(v-pos.z)**2<(cam.low75?21:cam.light?64:170)){
 const t=round.transit,a=hash(n)*6.28,c=cam.wake107;
 const x0=u+scene.position.x,z0=v+scene.position.z;
 const gust=c?Math.min(1,Math.abs(c.v)*.085)*Math.max(0,1-((x0-c.x)**2+(z0-c.z)**2)/31):0;
 const sway=Math.sin(t*1.8+a)*(cam.storm107?.44:.16);
 stamp('tuft107',u,.009,v,a+sway*.34,Math.min(1,Math.hypot(pos.x-u,pos.z-v)*.93));
 if(!cam.low75)stamp('litter107',u+Math.cos(a)*(1+gust)+sway,.013+gust*(.39+.34*Math.sin(t*7+a)),v+Math.sin(a)*(1+gust),a+sway+gust*4)
 }
 if(cam.scatter)cam.scatter(u+scene.position.x,v+scene.position.z);
 if((u-pos.x)**2+(v-pos.z)**2<(cam.low75?36:cam.light?100:289))stamp('undergrowth'+kind,u,.009,v,hash(n)*6.28)
 }
 }
 if(house&&style&&!cut&&!top){
 const range=(cam.position.x-u)**2+(cam.position.z-v)**2;
 if(range<(cam.low75?100:cam.light?260:680)){
 if(p!==6){
 stamp('side85',u,height,v);
 const shop=Math.floor(hash(n)*4);
 const kind=p===1&&shop>1?3:p===3&&shop>0?3:shop;
 for(const dir of sides){
 if((cam.position.z-v)*dir<2.92)continue;
 const yaw=dir===1?0:Math.PI;
 stamp('shop85'+kind,u,height,v,yaw);
 if(p!==3&&range<(cam.low75?77:cam.light?193:494))
 stamp('balcony106'+(p===1?0:p===2?2:Math.floor(hash(n+57)*3)),u,height,v,yaw);
 if(cam.low75)continue;
 const first=settings.sector?(settings.sector.y+y)*settings.atlas.width+settings.sector.x+x:n;
 for(const j of sides)if(!round.broken?.['pane/'+first+'/'+dir+'/'+j])
 for(const edge of sides)stamp('pane85',u+2.55*j+.768*edge,height+1.48,v+dir*2.981,yaw)
 }
 }
 if(hash(n+71)<.49&&layout[n-W]==='.'&&layout[n-W+1]==='.')stamp('yard85',u-2.48,height,v-3.64,Math.PI)
 }
 if(range<(cam.light?400:1089)){
 stamp('detail',u,height,v);
 if(p!==6){
 if(!cam.low75||range<160)stamp('crown'+Math.floor(hash(n)*4),u,height,v);
 if(range<(cam.low75?72:cam.light?239:675))stamp('street75'+Math.floor(hash(n+371)*8),u,height,v)
 }else if(hash(n)>.53&&range<460)stamp('renovation',u,height,v+3.57);
 if(p!==6&&range<(cam.light?121:324))for(const side of sides){
 if((cam.position.z-v)*side<0)continue;
 if(settings.sector&&round.broken){
 const first=(settings.sector.y+y)*settings.atlas.width+settings.sector.x+x;
 for(const k of sides)if(round.broken['pane/'+first+'/'+side+'/'+k])
 stamp('fracture',u+2.55*k,1.48,v+side*2.983)
 }
 const z=v+side*3.124;
 let distance80=Math.hypot(pos.x-u,pos.z-z);
 if(cam.shoppers80)for(const a of cam.shoppers80)distance80=Math.min(distance80,Math.hypot(a.x-scene.position.x-u,a.z-scene.position.z-z));
 const target106=1-T.MathUtils.smoothstep(distance80,.85,2.84);
 const key106=n*2+(side>0?1:0),door106=doors106.get(key106);
 const elapsed106=round.transit-(door106?.time??-10);
 const open=elapsed106<0||elapsed106>.44?target106:T.MathUtils.damp(door106.open,target106,target106>door106.open?14:4,elapsed106);
 if(open>.001||target106)doors106.set(key106,{time:round.transit,open});else doors106.delete(key106);
 for(const k of sides)stamp('slider',u+k*(.397+open*.77),height,z,k===1?Math.PI:0)
 }
 const glow=cam.lamps??(night&&!round.black?1:0);
 if(glow>0){
 const index=Math.floor(hash(n)*4);
 const tint=p===6?0xff9844:[0x48d8cc,0xffa969,0xf478bd,0x72bcff][index];
 for(const side of sides){
 if((cam.position.z-v)*side<-1)continue;
 pool(u,.105,v+side*3.44,10,6,tint,.108*glow);
 if(p!==6)for(const a of sides){
 pool(u+a*2.4,.11,v+side*3.2,3.25,4.7,0xffc380,.095*glow);
 if(!cam.light&&range<160)pool(u+a*2.4,.115,v+side*4.09,1.32,3.86,0xffc27a,.066*glow)
 }
 }
 }
 if(p!==6&&Math.floor(hash(n)*4)===0){
 const clear=row=>[0,1,2].every(i=>layout[n+row*W+i]==='.');
 const terrace=hash(n+88)>.46?'cafe':'dining75';
 if(clear(2))stamp(terrace,u,height,v+4.46);
 else if(clear(-1))stamp(terrace,u,height,v-4.46,Math.PI)
 }
 }
 }
 stamp(house?(layer?'upper':'H')+Math.floor(hash(n+layer*W*H)*4):t==='T'?'T'+Math.floor(hash(n)*3):t,u,height,v,0,scale)
 }
 }
 if(pools&&pools.count){pools.instanceMatrix.needsUpdate=true;pools.instanceColor.needsUpdate=true}
 for(const group of templates.values())for(const {mesh} of group){
 mesh.visible=mesh.count>0;
 if(mesh.count){mesh.instanceMatrix.clearUpdateRanges();mesh.instanceMatrix.addUpdateRange(0,mesh.count*16);mesh.instanceMatrix.needsUpdate=true}
 }
 if(main&&(Math.abs(lastX-ax)+Math.abs(lastZ-az)>=3||!scene.wasMain)){
 lastX=ax;lastZ=az;sun.position.set(pos.x+scene.position.x-32,37,pos.z+scene.position.z-47);sun.target.position.set(pos.x+scene.position.x,0,pos.z+scene.position.z);renderer.shadowMap.needsUpdate=true
 }
 scene.wasMain=main
 };
}
