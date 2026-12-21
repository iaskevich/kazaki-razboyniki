import * as T from 'three';
import {unpack} from './fronts.js';
import {texture} from './models.js';
import {citizen,animateCitizen} from './cast.js';

// Only the room that is currently occupied enters the render list.
export function interiors112(parent){
 const finish=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.78});
 const stock=document.createElement('canvas');stock.width=512;stock.height=256;
 const ctx=stock.getContext('2d');
 for(const [j,label] of ['МОЛОКО','КОФЕ','ЧАЙ','ХЛОПЬЯ','СОК','КАКАО','САХАР','КРУПА'].entries()){
 const x=j%4*128,y=Math.floor(j/4)*128;
 ctx.fillStyle=['#4588a6','#5a3831','#55744b','#be773b','#c44837','#522f24','#436881','#d8883e'][j];
 ctx.fillRect(x,y,128,128);ctx.fillStyle='#f5e6c3';ctx.fillRect(x+2,y+12,124,41);
 ctx.beginPath();ctx.arc(x+65,y+82,23,0,Math.PI*2);ctx.fill();
 ctx.font='bold 21px Arial';ctx.fillStyle='#342a2a';ctx.fillText(label,x+12,y+40,103);
 ctx.fillStyle='#faeacc';ctx.fillRect(x+16,y+114,96,3)
 }
 const labels=new T.CanvasTexture(stock);labels.colorSpace=T.SRGBColorSpace;labels.flipY=false;
 finish.onBeforeCompile=s=>{
 s.uniforms.labels112={value:labels};s.uniforms.wood112={value:texture('wood_table_001')};
 s.vertexShader='attribute vec4 panel; varying vec3 local112,uv112;\n'+s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nlocal112=position;uv112=panel.xyz;');
 s.fragmentShader='varying vec3 local112,uv112;uniform sampler2D wood112,labels112;\n'+s.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 float paint112=uv112.x;
 if(paint112==10.||paint112==27.||paint112==3.){
 vec2 plank=vec2(local112.x+local112.z*.37,local112.z+local112.y);
 diffuseColor.rgb*=.58+texture2D(wood112,plank*.71).rgb*1.65;
 }
 if(abs(local112.x)>3.54&&abs(local112.x)<3.93&&abs(local112.z)<2.17&&local112.y>.27&&local112.y<2.31&&(paint112==29.||paint112==30.||paint112==1.||paint112==16.||paint112==12.)){
 float id=mod(floor((local112.z+2.143)/.286)+floor(local112.y/.528)*3.,8.);
 vec2 uv=mix(vec2(.015),vec2(.985),vec2(uv112.z,1.-uv112.y));
 diffuseColor.rgb=texture2D(labels112,(uv+vec2(mod(id,4.),floor(id*.25)))*vec2(.25,.5)).rgb;
 }
 float edge112=min(4.32-abs(local112.x),local112.z+2.74);
 diffuseColor.rgb*=.69+.31*smoothstep(.0,.69,max(0.,edge112)+.52*local112.y);
 `)
 };
 const part=name=>new T.Mesh(unpack(name),finish),rooms=new Map(),sashes=[],guests=[];
 const glass=new T.MeshBasicMaterial({color:0x95bdd6,transparent:true,opacity:.21,side:T.DoubleSide,depthWrite:false});
 const pane=new T.PlaneGeometry(.94,1.64);
 for(const sign of [-1,1])for(const end of [-1,1]){
 const sash=part('sash112'),window=new T.Mesh(pane,glass);
 window.position.set(.49,.87,0);sash.add(window);
 sash.position.set(4.31*sign,1.01,end);parent.add(sash);
 sashes.push({sash,end,sign})
 }
 const dustGeo=new T.BufferGeometry(),pts=[];
 for(let j=0;j<68;j++)pts.push(Math.sin(j*13.9)*3.71,1.51+Math.sin(1.64*j)*1.12,Math.cos(j*1.53)*2);
 dustGeo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
 const dust=new T.Points(dustGeo,new T.PointsMaterial({color:0xffeab7,size:.014,transparent:true,opacity:.39,depthWrite:false}));
 parent.add(dust);
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=144;
 const g=canvas.getContext('2d'),tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
 const screen=new T.Mesh(new T.PlaneGeometry(2.26,1.28),new T.MeshBasicMaterial({map:tex}));
 screen.position.set(2.79,1.65,-2.62);parent.add(screen);
 let last=-1,angle=0,previous=-1;
 function broadcast(t){
 const frame=Math.floor(t*8);if(last===frame)return;last=frame;
 const h=t%110>55;
 g.fillStyle=h?'#152c55':'#6daace';g.fillRect(0,0,256,144);
 for(let i=0;i<16;i++){
 const y=35+Math.cos(7*i)*25;
 g.fillStyle=i%2?'#425777':'#344263';g.fillRect(17*i,y,16,100);
 g.fillStyle=h?'#ffc576':'#83a3bb';
 for(let j=y+5;j<99;j+=9)g.fillRect(17*i+4,j,6,4)
 }
 g.fillStyle='#282b40';g.fillRect(0,100,256,44);
 g.fillStyle='#eee';g.fillRect((frame*5)%300-40,93,39,12);
 g.fillStyle='#ae2934';g.fillRect(0,114,256,30);
 g.fillStyle='white';g.font='bold 17px Arial';g.fillText('ГОРОД   •   В ЭФИРЕ',12,135);tex.needsUpdate=true
 }
 return (room,place,t,flags,black,low)=>{
 const type=place===4?1:place===7?2:place===5?3:place===1?0:room.top%4;
 if(!rooms.has(type)){
 const mesh=part('room112'+type);rooms.set(type,mesh);parent.add(mesh);
 if(type){
 const c=document.createElement('canvas');c.width=512;c.height=256;
 const g=c.getContext('2d');
 g.fillStyle=['','#153e35','#394853','#322722'][type];g.fillRect(0,0,512,256);
 g.fillStyle='#fff4cd';g.font='bold 35px Georgia';
 g.fillText(['','Геометрия','ПРОДУКТЫ','МЕНЮ ДНЯ'][type],31,49);
 g.font='italic 29px Georgia';
 const lines=[[],['a² + b² = c²','S = a × b / 2','∠A + ∠B + ∠C = 180°'],['Молоко   •   Сок','Хлеб   •   Кофе','Открыто до 22⁰⁰'],['Сырники      250 ₽','Блины            190 ₽','Капучино      140 ₽']][type];
 lines.forEach((l,i)=>g.fillText(l,28,103+i*55));
 g.strokeStyle='#ecd79c';g.lineWidth=4;g.strokeRect(7,7,498,242);
 if(type===1){g.beginPath();g.moveTo(341,146);g.lineTo(341,42);g.lineTo(472,146);g.closePath();g.stroke()}
 const sign=new T.CanvasTexture(c);sign.colorSpace=T.SRGBColorSpace;
 const board=new T.Mesh(new T.PlaneGeometry(2.56,1.31),new T.MeshLambertMaterial({map:sign}));
 board.position.set(-2.844,1.82,-2.628);mesh.add(board)
 }
 }
 for(const [i,m] of rooms)m.visible=i===type;
 const lights=!black&&!(flags&1),body=rooms.get(type);

 if(body.children.length)body.children[0].material.color.setScalar(lights?1:.24);
 body.material.color.setHex(lights?0xfff4df:0x56617c);
 body.material.emissive.setHex(lights?0x241a0e:0x02030a);
 dust.visible=!low&&lights;
 dust.position.y=.131*Math.sin(.69*t);dust.position.x=.29*Math.sin(.4*t);
 screen.visible=type===0&&lights;
 if(screen.visible)broadcast(t);
 const dt=t-previous;previous=t;
 const target=flags&2?1.12:0;
 angle=dt<0||dt>.4?target:T.MathUtils.damp(angle,target,9,dt);
 for(const {sash,end,sign} of sashes)sash.rotation.y=end*(Math.PI/2+sign*angle);
 for(let i=0;i<3;i++){
 const visible=type===3&&(!low||i!==1);
 if(visible&&!guests[i]){
 const r=citizen(new T.Group());parent.add(r.root);
 guests[i]={r,p:{id:i+12,gear:{actor:i,style:1},energy:1}};
 r.indoor112=true;r.dye.setHex([0x305672,0xa04030,0xffffff][i]);r.shoe.setHex(0x303033);
 }
 if(!guests[i])continue;
 const {r,p}=guests[i];r.root.visible=visible;if(!visible)continue;
 const phase=t*1.11;
 r.sitting=i<2;r.chat=i<2;r.walking=i===2?Math.abs(Math.cos(phase)):0;
 r.root.position.set(i<2?(i?-2.86:2.86):-1.57,i<2?.325:.095,i<2?-1.39:1.47*Math.sin(phase));
 r.root.rotation.y=i<2?0:Math.PI*(.5-.5*Math.tanh(Math.cos(phase)*4));
 r.phase=6.4*Math.sin(phase);r.reduced=low;r.cloth.color.copy(body.material.color);
 animateCitizen(r,p,t,low)
 }
 }
}
