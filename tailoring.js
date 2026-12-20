// Three elastic bands around the coat. Each sample has one radial degree
// of freedom. The shoulders are pinned and the body limits inward travel.
const sx=[],sz=[];
for(let j=0;j<8;j++){sx.push(Math.sin(j*Math.PI/4));sz.push(Math.cos(j*Math.PI/4))}
const states=new WeakMap();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function updateMotion(r,p,t,far,seated,run){
 const dst=r.folds,face=r.face;
 if(far){if(r.detailed){dst.fill(0);face.fill(0);r.detailed=false}return}
 r.detailed=true;
 const key=r.identity||r,{x,y,z}=r.root.position,yaw=r.root.rotation.y;
 let s=states.get(key);
 if(!s||t<s.t||t-s.t>.25||s.id!==p.id||Math.hypot(x-s.x,z-s.z)>3){
 s={t:t-1/60,x,y,z,yaw,id:p.id,vx:0,vy:0,vz:0,d:new Float32Array(24),v:new Float32Array(24),f:new Float32Array(4)};
 states.set(key,s)
 }
 const dt=t-s.t;
 if(dt>0){
 const scared=r.alert||p.caught||p.fall>0||r.fall>0,joy=!scared&&(p.dance||r.chat||p.emote);
 const f=s.f,k=1-Math.exp(-dt*(scared?18:9)),speech=t*16+p.id;
 // Smile, inner brow lift, jaw opening and eyelid tension.
 f[0]+=((scared?-.67:joy?.78:-run*.33)-f[0])*k;
 f[1]+=((scared?1:joy?.48:-run*.82)-f[1])*k;
 f[2]+=((scared?.92:r.chat?.55+.29*Math.sin(speech)+.16*Math.sin(speech*1.7):run*(.53+.2*Math.sin(t*7)))-f[2])*k;
 f[3]+=((scared?-.32:joy?.14:run*.26)-f[3])*k;
 const rate=1/Math.max(.004,dt),vx=(x-s.x)*rate,vz=(z-s.z)*rate,vy=(y-s.y)*rate;
 const c=Math.cos(yaw),a=Math.sin(yaw),spin=clamp(Math.atan2(Math.sin(yaw-s.yaw),Math.cos(yaw-s.yaw))*rate,-5,5);
 const wave=x*.32+z*.19-t*(globalThis.visuals?.raining?2.32:1.62);
 const gust=(.58+.42*Math.sin(.36*wave))*(.39+Math.sin(wave+.9)+.41*Math.sin(wave*1.67-t));
 const dx=gust-.46*vx-clamp((vx-s.vx)*rate*.064,-3,3);
 const dz=.36-.46*vz-clamp((vz-s.vz)*rate*.064,-3,3);
 const lift=clamp(-vy*.55-(vy-s.vy)*rate*.04,-2,2);
 const steps=Math.min(10,Math.ceil(dt*100)),h=Math.min(.1,dt)/steps;
 const wet=!!globalThis.visuals?.raining,d=s.d,v=s.v;
 const sway=Math.sin(r.phase)*(r.walking||0);
 for(let step=0;step<steps;step++){
 for(let j=0;j<8;j++){
 const pressure=seated||r.sitting?0:(sx[j]*(dx*c-dz*a+sway)+sz[j]*(dx*a+dz*c)+lift+spin*sx[j]*sz[j])*(wet?.68:1);
 for(let row=0;row<3;row++){
 const i=j*3+row;
 const lateral=d[(i+21)%24]+d[(i+3)%24]-2*d[i];
 const vertical=(row?d[i-1]:0)+(row===2?d[i]:d[i+1])-2*d[i];
 v[i]+=h*(pressure*(row+1)*.89+96*lateral+142*vertical-220*d[i]-(wet?22:14)*v[i])
 }
 }
 for(let i=0;i<24;i++){
 const next=d[i]+v[i]*h;
 d[i]=clamp(next,-.004,.037);
 if(next<-.004||next>.037)v[i]=0
 }
 }
 Object.assign(s,{x,y,z,yaw,vx,vy,vz,t})
 }
 dst.set(s.d);face.set(s.f)
}

export const deformation=`
float below=expression.x-position.y;
if(fabric==3.||fabric==5.){
 transformed.x+=expression.z*smoothstep(.08,.39,below);
}else if(expression.y>=0.&&below<.235&&position.z>.095){
 float u=abs(position.x);
 vec2 eye=vec2(u-.033,below-.112);
 float lid=(1.-smoothstep(.012,.024,abs(eye.x)))*(1.-smoothstep(.009,.02,abs(eye.y)));
 transformed.y+=eye.y*mix(face.w,1.,expression.y)*lid*.94;
 float brow=(1.-smoothstep(.012,.025,abs(below-.086)))*(1.-smoothstep(.019,.036,abs(eye.x)));
 transformed.y+=face.y*brow*(.005-.004*smoothstep(.016,.054,u));
 float lip=1.-smoothstep(.005,.021,length(vec2(u-.024,below-.177)));
 transformed.y+=face.x*.005*lip;
 transformed.x+=position.x*face.x*.107*lip;
 float jaw=smoothstep(.171,.19,below)*(1.-smoothstep(.029,.071,u));
 transformed.y-=face.z*.006*jaw;
 transformed.z-=face.z*.003*jaw;
}else if(expression.y>=0.&&fabric==2.){
 float height=position.y/expression.x;
 transformed.z+=.002*expression.w*smoothstep(.6,1.3,position.y);
 if(height>.42&&height<.82&&abs(position.x)<.29){
 float sector=atan(position.x,position.z+.00001)*1.27323954+4.;
 int j=int(floor(sector))%8;
 vec3 bands=mix(folds[j],folds[(j+1)%8],fract(sector));
 float row=clamp((.82-height)*10.,0.,3.);
 float offset=row<1.?bands.x*row:row<2.?mix(bands.x,bands.y,row-1.):mix(bands.y,bands.z,row-2.);
 offset*=smoothstep(.42,.51,height)*(1.-smoothstep(.175,.29,abs(position.x)));
 vec2 radial=position.xz/max(.09,length(position.xz));
 transformed+=vec3(radial.x,.46,radial.y)*offset;
 }
}
`;
