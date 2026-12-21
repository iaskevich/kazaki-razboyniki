import * as T from 'three';
import {air} from './atmosphere.js';
import {surface75} from './materials75.js';
import kit,{palette} from './city-kit.js';
import {texture} from './models.js';

export const passing90=Array.from({length:3},()=>new T.Vector4(-500,-500,0,0));
const shapes=new Map();
const displays={court:[4,5,6,7],old:[5,5,9,9],glass:[4,9,8,8]};
const tones=palette.map(s=>new T.Color('#'+s));
export function unpack(name){
 if(shapes.has(name))return shapes.get(name);
 const data=Uint8Array.from(atob(kit[name]),s=>s.charCodeAt(0));
 const raw=new DataView(data.buffer),n=data.length/8;
 const g=new T.BufferGeometry(),pos=new Float32Array(n*3),info=new Uint8Array(n*4),color=new Uint8Array(n*3),idx=[];
 for(let i=0;i<n;i++){
 const type=data[i*8+6],c=tones[type],ao=data[i*8+7];
 const k=i%4;
 for(let j=0;j<3;j++)pos[3*i+j]=raw.getInt16(i*8+j*2,true)/1200;
 // A constant ID per pane prevents lights changing across a single window.
 const glass=type>=16&&type<=19;
 info.set([type,+(k===1||k===2),+(k>1),type>=18&&type<=19?displays[name.slice(0,-1)][+name.slice(-1)]:glass?((i-k)/4*73)%251:0],i*4);
 color.set([c.r*ao,c.g*ao,c.b*ao],i*3);
 if(!k)idx.push(i,i+1,i+2,i,i+2,i+3)
 }
 g.setAttribute('position',new T.BufferAttribute(pos,3));
 g.setAttribute('color',new T.BufferAttribute(color,3,true));
 g.setAttribute('panel',new T.BufferAttribute(info,4));
 g.setIndex(idx);g.computeVertexNormals();shapes.set(name,g);return g
}

// One shared atlas. The top quarter contains shop fascia strips, the rest
// contains room back walls, displays and the two faces of a street ad.
let sheet;
function atlas(){
 if(sheet)return sheet;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;
 const g=canvas.getContext('2d');
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function label(x,y,w,size,t,color,font='Arial'){
 g.font='bold '+size+'px '+font;g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y,w)
 }
 const titles=['КОФЕ   /   07','СВЕЖИЙ  ХЛЕБ','ЛИСТВА   •   ЦВЕТЫ','КНИЖНЫЙ','КОНДИТЕРСКАЯ','БУЛОЧНАЯ','АНТИКВАРЪ','АТЕЛЬЕ','NORTH   /   КОФЕ','ГАЛЕРЕЯ   24','БЮРО  ФОРМ','МЕРИДИАН'];
 titles.forEach((t,i)=>{
 const x=i%2*512,y=Math.floor(i/2)*42;
 rect(x,y,512,42,['#1a5145','#803c29','#283946','#66482d'][i%4]);
 label(x+256,y+21,452,32,t,'#fff1c6',i>=4&&i<8?'Georgia':'Arial')
 });
 function ellipse(x,y,w,h,c,a=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,a,0,Math.PI*2);g.fill()}
 for(let i=0;i<10;i++){
 g.save();g.translate(i%4*256,256+Math.floor(i/4)*256);
 const gradient=g.createRadialGradient(134,52,9,128,92,177);
 gradient.addColorStop(0,'#fff0bd');gradient.addColorStop(1,['#845741','#53666a','#72594e'][i%3]);
 rect(0,0,256,256,gradient);rect(0,218,256,38,'#604438');
 if(i<4){
 rect(24,53,68,73,'#574235');rect(28,57,60,65,'#ded5c1');
 rect(34,63,48,53,i%2?'#667d83':'#b88156');
 rect(33,97,50,19,'#5e5446');
 rect(110,0,2,43,'#422e20');rect(89,43,44,19,'#fffadc');
 rect(171,32,64,172,'#56392a');
 for(let j=0;j<5;j++)for(let k=0;k<7;k++)rect(175+k*8,41+j*33+k%3*3,6,24-k%3*3,['#ad6841','#ded0a9','#616564'][(k+j)%3]);
 rect(12,167,140,54,i%2?'#39504c':'#733c31');
 rect(19,157,58,38,'#876451');rect(81,157,65,38,'#ae8766');
 rect(38,197,113,7,'#4e3728');rect(45,204,6,25,'#483528');rect(139,204,6,25,'#483528')
 }else{
 const ink='#282624',wood='#79503a',gold='#e7bd72';
 if(i===4){
 rect(18,41,114,88,wood);rect(21,44,108,82,'#26332c');
 label(74,63,92,16,'КОФЕ','#fff1c7','Georgia');
 for(let n=0;n<5;n++){rect(31,81+n*8,42+n%2*15,2,'#efd7ba');rect(99,81+n*8,16,2,'#fff2da')}
 rect(126,130,117,49,ink);rect(129,132,110,14,'#989693');
 for(let j=0;j<5;j++){rect(136+j*20,116,14,14,'#f0e9db');ellipse(143+j*20,116,7,3,'#422819')}
 for(let j=0;j<3;j++){rect(139+j*35,149,21,11,'#bfb9a8');rect(142+j*35,164,15,12,'#fbf3e8')}
 for(let j=0;j<7;j++){rect(8+j*15,152-j%2*13,11,28+j%2*13,j%2?'#344537':'#713c29')}
 }else if(i===5){
 for(let j=0;j<3;j++){
 rect(7,46+j*43,242,39,'#56321d');
 for(let k=0;k<7;k++){
 ellipse(25+k*34,72+j*43,15,10,j%2?'#ae5729':'#e7a856',-.25);
 for(let d=0;d<3;d++)ellipse(18+k*34+d*6,70+j*43,1.5,6,'#ffd787',-.32)
 }
 rect(12,84+j*43,232,3,gold)
 }
 }else if(i===6){
 for(let j=0;j<6;j++){
 const x=22+41*j;rect(x-14,133,28,51,wood);
 for(let k=0;k<13;k++){
 const a=k*2.4,y=106-k*4+(j%2)*12;
 ellipse(x+18*Math.sin(a),y,6,31,k%2?'#4d682a':'#234728',Math.sin(a)*.6);
 ellipse(x+20*Math.sin(a),y-19,6,6,['#cc5342','#ffda91','#e39062'][j%3])
 }
 }
 }else if(i===7){
 for(let j=0;j<4;j++){
 rect(6,32+j*39,244,35,'#583e31');
 for(let k=0;k<19;k++){
 const h=15+(k*17+j*5)%18;
 rect(11+k*12,67+j*39-h,9,h,['#ece1b1','#bb6644','#738c82','#dca444'][(j+k)%4])
 }
 }
 }else{
 for(let j=0;j<3;j++){
 rect(17+j*81,44,62,81,ink);rect(19+j*81,46,58,77,'#eee4d7');
 rect(23+j*81,50,50,69,['#89413a','#294e58','#bd9058'][j]);
 ellipse(45+j*81,81,18,24,'#dcd098',j)
 }
 if(i===8){rect(50,141,98,33,ink);rect(87,172,7,15,ink);rect(179,127,4,60,ink);ellipse(181,131,21,9,gold)}
 }
 rect(0,191,256,65,'#66412d');rect(0,184,256,8,'#f1dfb3');
 for(let x=0;x<256;x+=6)rect(x,193,2,63,'#956344');
 for(const x of [42,192]){rect(x,0,2,44,ink);ellipse(x,48,17,8,'#ffeda0');ellipse(x,44,22,7,ink)}
 }
 g.restore()
 }
 rect(512,768,512,256,'#123636');
 for(let i=0;i<2;i++){
 const x=512+256*i;rect(x,768,256,256,i?'#622f2e':'#153d43');
 g.fillStyle='#efb76f';g.beginPath();g.arc(x+128,860,62,0,7);g.fill();
 for(let j=0;j<10;j++)rect(x+17+22*j,907-j*13%67,21,82,'#17222c');
 label(x+128,940,220,41,i?'ДЖАЗ':'ВЫСТАВКА','#fff0d1');
 label(x+128,988,221,24,i?'ПТ  •  20:00':'ГОРОД И СВЕТ','#efd398')
 }
 sheet=new T.CanvasTexture(canvas);sheet.colorSpace=T.SRGBColorSpace;sheet.flipY=false;sheet.anisotropy=4;return sheet
}

let streetArt;
function graphics65(){
 if(streetArt)return streetArt;
 const c=document.createElement('canvas');c.width=512;c.height=256;
 const g=c.getContext('2d');
 g.fillStyle='#132127';g.fillRect(0,0,512,64);
 g.font='bold 46px Arial';g.fillStyle='#ffce64';g.fillText('11   ГОРОДСКАЯ',24,50,458);
 for(let i=0;i<8;i++){
 const x=i*64;
 g.fillStyle='#17355b';g.fillRect(x,64,64,64);
 g.strokeStyle='#d9e5df';g.strokeRect(x+4,68,56,56);
 g.font='bold 32px Georgia';g.fillStyle='#f5ead2';g.fillText(String(11+i*4),x+13,107)
 }
 g.save();g.translate(9,228);g.transform(1,-.09,-.22,1,0,0);
 g.lineJoin='round';g.font='italic 900 78px Arial';
 for(const [width,ink] of [[14,'#202836'],[8,'#ffbc65'],[4,'#3d3243']]){
 g.lineWidth=width;g.strokeStyle=ink;g.strokeText('ВЕТЕР',0,0,220)
 }
 g.fillStyle='#65e2d3';g.fillText('ВЕТЕР',0,0,220);g.restore();
 for(let k=0;k<5;k++){
 g.save();g.translate(280+k*43,182+(k%2)*27);g.rotate(.15*Math.sin(k*41));
 g.fillStyle=['#efdebf','#93bab7','#ce6d4f'][k%3];g.fillRect(-25,-45,52,87);
 g.fillStyle='#273044';g.font='bold 14px Arial';g.fillText(k%2?'КИНО':'КЛУБ',-21,-23);
 for(let j=0;j<6;j++)g.fillRect(-20,-14+j*7,39-j%3*4,3);
 g.restore()
 }
 streetArt=new T.CanvasTexture(c);streetArt.colorSpace=T.SRGBColorSpace;streetArt.flipY=false;
 return streetArt
}

export function frontage(style){
 const district=['court','old','glass'].indexOf(style);
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.74});
 const power={value:0},hours={value:0};
 mat.userData={power,hours};
 mat.onBeforeCompile=s=>{
 Object.assign(s.uniforms,{passing90:{value:passing90},hours,power,signs65:{value:graphics65()},snowPack:air.snowPack,neighborhood:{value:district},interiors:{value:atlas()},timber:{value:texture('wood_table_001')},masonry:style==='court'?surface75('brick'):{value:texture(style==='old'?'painted_plaster_wall':'concrete_wall_004')}});
 s.vertexShader='attribute vec4 panel;varying vec3 plate,site,window90;varying vec2 unitSeed;\n'+s.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 window90=(modelMatrix*vec4(position,1.)).xyz;plate=panel.xyz;site=position;unitSeed=vec2(0.,panel.x>=18.&&panel.x<20.?panel.w:panel.w/251.);
 #ifdef USE_INSTANCING
 window90=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
 vec3 center=instanceMatrix[3].xyz;
 unitSeed.x=fract(dot(center.xz,vec2(.2147,.4121)));
 #endif`);
 s.fragmentShader='varying vec3 window90;uniform vec4 passing90[3];uniform float hours,power,neighborhood,snowPack;uniform sampler2D interiors,masonry,timber,signs65;varying vec3 plate,site;varying vec2 unitSeed;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
 float type=floor(plate.x+.5);
 vec2 uv=plate.yz;

 if(type>=16.&&type<=19.){
 vec3 V=normalize(vViewPosition);
 vec3 N=normalize(vNormal);
 vec3 localRay=inverseTransformDirection(V,viewMatrix);
 vec3 wall=inverseTransformDirection(N,viewMatrix);
 vec2 slope=vec2(dot(localRay,cross(vec3(0.,1.,0.),wall)),localRay.y)/max(.22,dot(V,N));
 float room=fract(unitSeed.x+unitSeed.y);
 bool shop=type>17.5;
 float phase=hours*.14+room*16.;
 float evening106=smoothstep(51.,63.,mod(hours,110.))*(1.-smoothstep(82.,105.,mod(hours,110.)));
 float lit=power*(shop?.94:smoothstep(.33,.43,room+.13*sin(phase)+.18*evening106));
 float frame=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
 vec3 inside=mix(vec3(.083,.118,.129),vec3(.88,.55,.25),lit);
 if(length(vViewPosition)<32.){
 // Intersect the refracted viewing ray with a recessed box. Back, side
 // walls and floor retain their own depth as the viewer passes the window.
 vec2 ray=-slope*(type==19.?vec2(1.23,.89):vec2(shop?.35:.57,.54));
 vec2 edge=abs(step(vec2(0.),ray)-uv)/max(abs(ray),vec2(.0001));
 float depth=clamp(min(edge.x,edge.y),0.,1.);
 vec2 back=uv+ray*depth;
 float tile=type==19.?8.:shop?unitSeed.y:floor(room*4.);
 vec2 tileUV=vec2(mod(tile,4.),1.+floor(tile*.25));
 vec3 roomColor=texture2D(interiors,(tileUV+clamp(vec2(back.x,1.-back.y),.012,.988))*.25).rgb;
 if(depth<.999)roomColor=mix(vec3(.22,.163,.117),vec3(.62,.5,.37),back.y)*(.44+.56*depth);
 // Partly lowered blinds at a different depth from the room and window glass.
 if(!shop&&room<.52){
 vec2 glass95=uv+ray*.086;
 float bottom95=.37+.41*room+.15*sin(phase*.37);
 float blind95=smoothstep(bottom95-.008,bottom95+.008,glass95.y);
 float slit95=abs(fract(glass95.y*18.)-.5);
 float band95=smoothstep(.28,.4,slit95)*clamp(1.-fwidth(glass95.y)*21.,0.,1.);
 roomColor=mix(roomColor,vec3(.49,.43,.35)*(.63+.22*room),blind95*(.88-.53*band95));
 }
 if(lit>.3&&room>.58){
 vec2 q=uv+ray*.49-vec2(.5+.61*sin(phase*1.9),.59+.013*sin(phase*23.));
 float head=length(q*vec2(1.37,1.))-.068;
 float body=length((q+vec2(0.,.264))*vec2(2.21,1.))-.215;
 roomColor*=.24+.76*smoothstep(-.009,.016,min(head,body));
 }
 inside=roomColor*mix(shop?vec3(.56,.56,.51):vec3(.27,.32,.4),vec3(1.34,1.11,.84),lit);
 if(!shop){
 float cool95=step(.73,room);
 inside*=mix(vec3(1.07,.96,.87),vec3(.73,.97,1.37),cool95);
 inside+=lit*vec3(.036,.054,.105)*smoothstep(.68,.91,room)*(.5+.5*sin(5.8*hours+room*27.));
 }
 if(type==19.){
 // Recessed lobby, tiled threshold and downlights behind the sliding panes.
 if(depth<.999){
 float seam=step(.954,fract(depth*5.));
 if(back.y<.001){
 float tileX=fract(back.x*3.);
 inside=mix(vec3(.187,.128,.092),vec3(.064,.055,.045),max(seam,step(.95,tileX)));
 }else if(back.y>.999){
 inside=vec3(.135,.105,.074)+vec3(.91,.73,.52)*(1.-smoothstep(.041,.066,length(vec2(back.x-.5,fract(depth*3.)-.5))));
 }else inside*=1.-.52*seam;
 }
 inside*=.65+.25*depth;
 }
 // Mullion shadows, a ceiling valance and a second plane of glass.
 inside*=.55+.45*smoothstep(.0,.144,frame);
 // Warm reflected light beneath the ceiling and around each recessed display.
 inside+=vec3(.116,.069,.034)*lit*pow(max(0.,1.-abs(uv.x-.5)*1.7),2.)*smoothstep(.45,1.,uv.y);
 inside+=vec3(.078,.082,.083)*smoothstep(.974,.998,cos(uv.x*4.-uv.y*2.1+slope.x*.76))*(1.-power);
 if(shop&&type==18.&&uv.y>.77)inside*=.75;
 vec2 mid=uv+ray*.51;
 if(!shop&&lit>.1&&room>.52&&abs(mid.x-.55)<.24&&abs(mid.y-.49)<.135)
 inside=mix(inside,vec3(.1,.31,.56)*(.68+.2*sin(hours*8.+room)),.86);
 if(!shop&&room>.42&&room<.77){
 vec2 q=mid-vec2(.49+.63*sin(phase*1.7),.31);
 float silhouette=min(length(q-vec2(0.,.12))-.065,length(vec2(q.x*.91,(q.y+.16)*.34))-.109);
 inside*=.22+.78*smoothstep(-.006,.014,silhouette);
 }
 if(!shop){
 float fabric=min(uv.x,1.-uv.x);
 float curtain=1.-smoothstep(.09,.115,fabric-room*.095+.029*sin(uv.y*4.));
 inside=mix(inside,vec3(.73,.54,.4)*(.2+lit)*(.68+.26*sin(uv.x*128.)),curtain*.92);
 }
 }
 vec3 refl=reflect(-localRay,wall);
 float horizon=smoothstep(.025,.12,refl.y+.042*sin(refl.x*35.));
 float fres=pow(1.-abs(dot(V,N)),3.);
 float reflectedBlock=floor((refl.x+refl.z)*19.);
 float silhouette=1.-smoothstep(.01,.04,refl.y-.29*fract(sin(reflectedBlock*72.41)*431.));
 inside*=1.-.22*silhouette;
 float ribbon115=smoothstep(.952,.993,cos(36.*refl.x+9.*refl.z))*(1.-smoothstep(.04,.36,abs(refl.y-.085)));
 inside+=vec3(.074,.109,.143)*ribbon115*fres*(1.-.65*power);
 inside+=power*silhouette*vec3(.135,.087,.034)*step(.78,fract(refl.y*42.))*step(.46,fract(refl.x*130.));
 outgoingLight=inside+vec3(.085,.134,.197)*(.18+horizon+fres)*mix(1.,.17,power);
 if(shop&&length(vViewPosition)<15.){
 for(int n=0;n<3;n++){
 vec4 car=passing90[n];
 float d=dot(car.xy-window90.xz,refl.xz);
 vec3 h=window90+refl*d;
 float dist=length(h.xz-car.xy);
 float top=1.46-.59*smoothstep(.97,1.91,dist);
 float mask=step(.1,d)*step(d,23.)*(1.-smoothstep(1.83,2.03,dist))*smoothstep(.09,.23,h.y)*(1.-smoothstep(top-.1,top,h.y));
 outgoingLight=mix(outgoingLight,mix(vec3(.095,.134,.16),vec3(.241,.103,.065),car.z),mask*.34);
 outgoingLight+=mask*smoothstep(1.43,1.78,dist)*(1.-smoothstep(.0,.17,abs(h.y-.75)))*vec3(.51,.151,.048)*(.17+.54*power);
 }
 }
 if(frame<.029||(!shop&&abs(uv.x-.5)<.015))outgoingLight=vec3(.022,.029,.034);
 }else if(type>=20.&&type<=23.){
 float signId=type-20.+4.*max(0.,neighborhood);
 vec2 coord=vec2(.5*mod(signId,2.)+.5*uv.x,(floor(signId*.5)*42.+2.+38.*(1.-uv.y))/1024.);
 vec3 signColor=texture2D(interiors,coord).rgb;
 vec3 neon=type<20.5?vec3(.13,1.,.78):type<21.5?vec3(1.,.45,.16):type<22.5?vec3(1.,.18,.52):vec3(.27,.63,1.);
 float tube=1.-smoothstep(.012,.06,abs(abs(uv.y-.5)-.446));
 outgoingLight=mix(signColor*.89,signColor*.45+neon*(tube*.69+signColor.r*1.49+.053),power);
 }else if(type==28.){
 outgoingLight=texture2D(interiors,(vec2(2.+step(.5,unitSeed.x),3.)+clamp(vec2(uv.x,1.-uv.y),.012,.988))*.25).rgb*(.85+.46*power);
 }else if(type==27.||type==3.){
 vec3 grain=texture2D(timber,site.xz*vec2(.24,.93)+site.y*.61).rgb;
 outgoingLight*=.55+grain*1.38;
 if(type==27.||site.y<.12)outgoingLight+=power*vec3(.11,.063,.024)*exp(-abs(site.z)*1.84);
 }else if(type>=8.&&type<=15.){
 vec3 worldN=inverseTransformDirection(normalize(vNormal),viewMatrix);
 vec2 masonryUV=vec2(abs(worldN.x)>.6?site.z:site.x,-site.y);
 vec3 detail=texture2D(masonry,masonryUV*vec2(.32,.29)).rgb;
 float age=fract(unitSeed.x*7.13+.15*neighborhood);
 // Darken mortar joints at grazing angles. Fade subpixel brickwork with distance.
 float near100=1.-smoothstep(8.,26.,length(vViewPosition));
 vec2 brick100=masonryUV*vec2(2.44,6.9);
 brick100.x+=.5*mod(floor(brick100.y),2.);
 vec2 seam100=abs(fract(brick100)-.5);
 float mortar100=smoothstep(.438,.495,max(seam100.x,seam100.y));
 float relief100=clamp(dFdx(detail.g)-dFdy(detail.r),-.17,.17);
 outgoingLight*=1.+near100*(relief100*.79-.21*mortar100*step(.21,age));
 float drip=smoothstep(.38,.72,detail.r+age*.2)*exp(-abs(site.y-3.)*1.12);
 float drainage106=exp(-abs(abs(site.x)-4.26)*8.)*exp(-abs(site.y-2.8)*.41);
 float grime=.15*drainage106+.076*near100*smoothstep(.31,.67,detail.g+age*.17)+exp(-max(site.y-.16,0.)*2.3)*(.31+age*.34)+drip*.21;
 outgoingLight*=mix(vec3(.49),vec3(1.59),detail)*(1.-grime)*mix(vec3(.94,.96,.98),vec3(1.11,1.04,.94),age);
 }
 if(type==40.){
 outgoingLight=texture2D(signs65,vec2(uv.x,.246*(1.-uv.y))).rgb*(1.12+.53*power);
 }else if(type==41.){
 outgoingLight=texture2D(signs65,vec2((floor(unitSeed.x*8.)+.02+.96*uv.x)/8.,.255+.238*(1.-uv.y))).rgb*(.79-.52*power);
 }else if(type==42.){
 vec4 ink=texture2D(signs65,vec2(.5*(step(.5,unitSeed.x)+uv.x),.507+.486*(1.-uv.y)));
 if(ink.a<.46)discard;
 outgoingLight=ink.rgb*(.58-.39*power);
 }else if(type==39.){
 vec3 ray=reflect(-normalize(vViewPosition),normalize(vNormal));
 outgoingLight=vec3(.019,.037,.058)+vec3(.125,.226,.32)*smoothstep(-.14,.67,ray.y)*(.94-.76*power);
 outgoingLight+=vec3(.24,.151,.072)*power*smoothstep(.54,.76,cos(site.z*5.));
 float stripe=cos(ray.x*21.+ray.z*7.);
 float cabin=abs(cos(3.31*site.z+1.21*site.x));
 float seats=1.-smoothstep(.034,.051,length(vec2(cabin*.16,site.y-1.771)));
 seats+=step(site.y,1.68)*step(.38,cabin);
 outgoingLight+=vec3(.048,.057,.063)*(.5+.5*power)*min(1.,seats);
 outgoingLight+=vec3(.14,.16,.173)*smoothstep(.981,1.,cos(ray.x*4.+ray.y*5.+site.z*.31))*(1.-power);
 outgoingLight+=vec3(.066,.091,.13)*smoothstep(.36,.52,ray.y+.25*stripe)*(1.-power);
 outgoingLight*=.46+.54*smoothstep(.011,.14,abs(site.y-1.305));
 }
 if(neighborhood>=0.&&type<16.&&length(vViewPosition)<23.){
 float runoff=texture2D(masonry,vec2((site.x+site.z)*.81,site.y*.068)).g;
 float grime=1.-smoothstep(.18,1.67,site.y+runoff*.65);
 outgoingLight*=1.-.23*grime-.095*(1.-smoothstep(.09,.41,runoff));
 }
 if(type==11.||type==15.){
 vec3 n100=normalize(vNormal);
 float rim100=1.-abs(dot(n100,normalize(vViewPosition)));
 float shine100=rim100*rim100+.36*smoothstep(.34,.85,n100.y);
 outgoingLight+=vec3(.074,.101,.13)*shine100*(1.-.6*power);
 }
 if(type>=36.&&type<=38.)outgoingLight=mix(outgoingLight,vec3(.65,.739,.8),snowPack*.72);
 if(snowPack>.02&&type<16.){
 float top=inverseTransformDirection(normalize(vNormal),viewMatrix).y;
 outgoingLight=mix(outgoingLight,vec3(.67,.77,.9)*mix(1.,.19,power),snowPack*smoothstep(.6,.98,top));
 }
 #include <opaque_fragment>`)
 };
 return name=>new T.Mesh(unpack(name),mat)
}
