import * as T from 'three';

// A seamless panorama beyond the playable streets. The green channel stores
// window light separately so the same silhouettes work at dusk and at night.
export function horizon(){
 const canvas=document.createElement('canvas');canvas.width=4096;canvas.height=512;
 const g=canvas.getContext('2d');
 let seed=21;const rnd=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296);
 function rect(x,y,w,h,r,l=0){
 g.fillStyle='rgb('+r+','+l+',0)';
 for(const offset of [-4096,0,4096])g.fillRect(x+offset,y,w,h)
 }
 for(let layer=0;layer<3;layer++){
 for(let x=0;x<4096;){
 const w=18+Math.floor(rnd()*43),h=Math.round(40+(1-layer*.24)*(70*rnd()+rnd()**4*158)),y=512-h;
 const r=58+69*layer+Math.floor(rnd()*27);
 rect(x,y,w,h,r);
 rect(x+w*.7,y,w*.3,h,r+21);
 if(rnd()<.58){
 rect(x+w*.14,y-8,w*.58,9,r+5);
 if(rnd()>.51){rect(x+w*.34,y-32,2,28,r);rect(x+w*.34-1,y-33,4,4,r,240)}
 }
 for(let j=5;j<h;j+=9)for(let k=3;k<w-5;k+=7)
 if(rnd()<.43)rect(x+k,y+j,4,3,r+10,95+Math.floor(rnd()*160));
 if(rnd()<.25)rect(x,y+4,w,2,r,220);
 x+=w+Math.floor(rnd()*13)
 }
 }
 const skyline=new T.CanvasTexture(canvas);skyline.wrapS=T.RepeatWrapping;
 return new T.Mesh(new T.SphereGeometry(128,40,28),new T.ShaderMaterial({
 uniforms:{storm:{value:0},dim:{value:0},city:{value:skyline},phase:{value:0}},side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform float storm,dim,phase;uniform sampler2D city;varying vec3 v;
 float hash(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float noise(vec2 p){
 vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),u.x),u.y);}
 void main(){
 vec3 d=normalize(v);float h=max(d.y,0.);
 vec3 sky=mix(vec3(1.,.55,.33),vec3(.65,.32,.52),smoothstep(.0,.22,h));
 sky=mix(sky,vec3(.075,.29,.67),smoothstep(.1,.48,h));
 sky=mix(sky,vec3(.025,.08,.28),smoothstep(.4,.96,h));
 vec3 twilight=mix(vec3(.025,.043,.065),vec3(.001,.005,.016),smoothstep(0.,.34,h));
 vec2 star=d.xz/(.5+h)*330.;float spark=hash(floor(star));
 twilight+=smoothstep(.992,1.,spark)*exp(-20.*dot(fract(star)-.5,fract(star)-.5))*smoothstep(.06,.29,h);
 sky=mix(sky,twilight,dim);
 vec2 uv=d.xz/(.14+h)*vec2(1.45,3.2)+phase*.005;
 float f=noise(uv)*.51+noise(uv*2.25)*.28+noise(uv*5.)*.14+noise(uv*11.)*.07;
 float clouds=smoothstep(.45,.68,f)*smoothstep(.01,.2,h);
 sky=mix(sky,mix(mix(vec3(1.,.56,.43),vec3(.86,.73,.92),h),vec3(.043,.059,.086),dim),clouds*.59);
 float s=distance(d,normalize(vec3(-.68,.48,-1.)));
 sky+=mix(vec3(1.,.48,.14),vec3(.042,.079,.141),dim)*(.49*exp(-3.6*s)+1.4*exp(-19.*s));
 sky+=mix(vec3(1.,.9,.58),vec3(.79,.93,1.),dim)*(1.-smoothstep(.045,.047,s));
 float rays=pow(noise(normalize(d.xz)*15.+phase*.011),3.)*.25*exp(-3.*s);
 sky+=vec3(1.,.71,.39)*rays*(1.-dim);
 sky=mix(sky,vec3(.19,.24,.32)*(1.-.86*dim),storm*(.56+.3*f));
 vec4 buildings=texture2D(city,vec2(atan(d.x,d.z)/6.283185+.5,clamp((d.y+.02)*2.08,0.,1.)));
 vec3 facade=mix(mix(vec3(.75,.41,.37),vec3(.195,.155,.275),buildings.r),mix(vec3(.026,.042,.067),vec3(.004,.011,.021),buildings.r),dim);
 facade+=buildings.g*mix(vec3(.25,.13,.06),vec3(.79,.51,.26),dim);
 sky=mix(sky,facade,buildings.a*.94);
 sky=mix(sky,mix(vec3(.63,.32,.32),vec3(.011,.021,.035),dim),.75*(1.-smoothstep(-.04,.058,d.y)));
 sky=mix(sky,vec3(.008,.015,.026),dim*(1.-smoothstep(-.026,.034,d.y))*.89);
 gl_FragColor=vec4(sky,1.);
 #include <colorspace_fragment>
 }`
 }))
}

// A single full-screen pass for depth-based contact shadows, soft highlights
// and colour grading. Opposite taps cancel gradients on flat sloping surfaces.
export function finishFrame(renderer){
 const depth=new T.DepthTexture(1,1,T.UnsignedIntType);
 const target=new T.WebGLRenderTarget(1,1,{depthTexture:depth,samples:Math.min(matchMedia("(pointer:coarse)").matches?0:2,renderer.capabilities.maxSamples),colorSpace:T.SRGBColorSpace});
 const res=new T.Vector2(),pass=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const uniforms={sunAt:{value:new T.Vector3()},frame:{value:target.texture},depthMap:{value:depth},px:{value:new T.Vector2()},exposure:{value:1},night:{value:0}};
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms,depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 at;void main(){at=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform sampler2D frame,depthMap;uniform vec2 px;uniform vec3 sunAt;uniform float night,exposure;varying vec2 at;
 float distAt(vec2 p){return 20.4/(170.-texture2D(depthMap,p).r*169.88);}
 float occlusion(float dz){return clamp(dz*3.2,-1.,1.)*(1.-smoothstep(.21,1.3,abs(dz)));}
 void main(){
 vec3 base=texture2D(frame,at).rgb;
 float z=distAt(at),shade=0.;
 vec3 halo=vec3(0.);
 float spin=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*3.14159;
 vec2 dir=vec2(sin(spin),cos(spin));
 for(int i=0;i<6;i++){
 float t=(float(i)+.6)/6.;
 vec2 stepUV=dir*px;
 if(z<52.){
 vec2 r=stepUV*(1.6+t*min(18.,.22/(px.y*z)));
 float a=occlusion(z-distAt(at+r)),b=occlusion(z-distAt(at-r));
 shade+=max(0.,a+b-.07)*.5;
 }
 vec2 spread=stepUV*(1.7+8.*t*t);
 vec3 c=texture2D(frame,at+spread).rgb;
 vec3 d=texture2D(frame,at-spread).rgb;
 halo+=max(c-.62,vec3(0.))+max(d-.62,vec3(0.));
 dir=mat2(.362,.932,-.932,.362)*dir;
 }
 base*=1.-min(.47,shade*.14)*(1.-smoothstep(26.,52.,z));
 base+=halo*mix(.029,.081,night);
 // Integrate sky visibility towards the sun, stopping at foreground silhouettes.
 if(sunAt.z>0. && z>2.){
 vec2 delta=sunAt.xy-at;
 float radius=length(delta);
 if(radius<.68){
 float trans=0.;
 for(int i=0;i<7;i++){
 vec2 sampleUV=at+delta*(float(i)+spin*.2)*.116;
 trans+=smoothstep(.997,.9999,texture2D(depthMap,sampleUV).r);
 }
 base+=vec3(.022,.014,.005)*trans*sunAt.z*(1.-smoothstep(.02,.68,radius))*smoothstep(2.,24.,z);
 }
 }
 float lum=dot(base,vec3(.2126,.7152,.0722));
 base=mix(vec3(lum),base,mix(1.025,.947,night));
 base=max(vec3(0.),base*1.055-vec3(.019,.013,.005)*(1.-night*.68));
 base+=vec3(.002,.003,.004)*exp(-lum*6.);
 base*=exposure;
 base*=1.-.31*dot(at-.5,at-.5);
 gl_FragColor=vec4(base,1.);
 #include <colorspace_fragment>
 }`
 }));
 quad.frustumCulled=false;pass.add(quad);
 function draw(scene,cam,night,quality,exposure=1){
 uniforms.exposure.value=exposure;
 const at=uniforms.sunAt.value;
 at.set(-.68,.48,-1).applyQuaternion(cam.quaternion.clone().invert());
 if(night||scene.background||at.z>-.12)at.z=0;
 else{at.applyMatrix4(cam.projectionMatrix);at.set(at.x*.5+.5,at.y*.5+.5,1)}
 renderer.getDrawingBufferSize(res);
 if(quality<.8||res.x*res.y>2700000){renderer.render(scene,cam);return}
 target.setSize(res.x,res.y);uniforms.px.value.set(1/res.x,1/res.y);uniforms.night.value=+night;
 renderer.setRenderTarget(target);renderer.render(scene,cam);
 renderer.setRenderTarget(null);renderer.render(pass,ortho)
 }
 draw.dispose=()=>{target.dispose();quad.geometry.dispose();quad.material.dispose()};
 return draw
}
