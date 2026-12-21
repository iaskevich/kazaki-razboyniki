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
 uniforms:{orbit:{value:new T.Vector3()},noon:{value:0},storm:{value:0},dim:{value:0},city:{value:skyline},phase:{value:0},flash75:{value:0}},side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform vec3 orbit;uniform float storm,dim,phase,noon,flash75;uniform sampler2D city;varying vec3 v;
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
 sky=mix(sky,mix(vec3(.65,.79,.93),vec3(.063,.284,.63),smoothstep(.0,.54,h)),noon);
 sky=mix(sky,twilight,dim);
 vec2 drift=vec2(.013,.006)*phase*(1.+storm);
 vec2 uv=d.xz/(.14+h)*vec2(1.45,3.2)+drift;
 float high=noise(uv*vec2(1.15,3.5)-drift*.65);
 float f=noise(uv)*.51+noise(uv*2.25+drift*.38)*.28+noise(uv*5.)*.14+noise(uv*11.)*.07;
 float front80=smoothstep(-.48,.59,sin(phase*.075)+.29*uv.x+.36*high);
 f+=storm*(front80-.44)*.24;
 float clouds=smoothstep(.41-.075*storm,.69,f)*smoothstep(.01,.19,h);
 float edge=smoothstep(.35,.73,f-noise(uv+vec2(.12,.06))*.38+.18);
 vec3 vapor=mix(vec3(.61,.35,.4),vec3(1.,.82,.72),edge);
 sky=mix(sky,vec3(.83,.64,.61),smoothstep(.57,.87,high)*.19*(1.-dim)*smoothstep(.08,.35,h));
 vapor=mix(vapor,vec3(.81,.865,.97)*(.73+.27*edge),noon);
 sky=mix(sky,mix(vapor,vec3(.043,.059,.086)*(.65+edge),dim),clouds*.77);
 float s=distance(d,orbit);
 float haze100=exp(-max(h,0.)*7.)*(1.-dim);
 float light100=max(0.,dot(d,orbit));
 float lining100=clouds*(1.-edge)*(.52+.48*front80);
 sky*=1.-lining100*(.13+.15*storm);
 sky+=vec3(.82,.388,.14)*haze100*light100*light100*(.49-.29*noon)*(1.-storm);
 sky=mix(sky,vec3(.52,.63,.76),haze100*noon*.21);
 float ember=(1.-dim)*(1.-noon)*(1.-storm)*exp(-4.2*abs(d.y-.12));
 sky+=ember*vec3(.32,.112,.047)*(.3+.7*(1.-clouds));
 float silver=pow(1.-abs(clouds*2.-1.),3.)*exp(-4.5*s);
 sky+=silver*vec3(.54,.39,.21)*(1.-dim);
 float stars=step(.9986,hash(floor(d.xz*420.)))*smoothstep(.19,.38,h);
 sky+=vec3(.48,.59,.7)*stars*dim*(1.-storm)*(1.-clouds);
 if(flash75>.008&&d.y>0.&&d.y<.63){
 float bolt=abs(d.x+.39-d.y*.20+.073*(noise(vec2(d.y*35.,2.))-.5)+.019*(noise(vec2(d.y*142.,.4))-.5));
 sky+=vec3(.76,.85,1.)*flash75*(.6+3.6*exp(-bolt*225.)+5.*exp(-bolt*1170.))*(1.-smoothstep(.29,.63,d.y));
 }
 sky+= (1.-.78*clouds)*mix(vec3(1.,.48,.14),vec3(.042,.079,.141),dim)*(.49*exp(-3.6*s)+1.4*exp(-19.*s));
 float disk=1.-smoothstep(.026,.029,s);
 float craters=1.-dim*(.32*noise(d.xz*202.)+.21*noise(d.xy*78.));
 sky+=(1.-.95*clouds)*mix(vec3(2.3,1.75,.97),vec3(.81,.89,.97),dim)*disk*craters;
 sky+=vec3(.52,.66,.88)*dim*exp(-45.*s)*(1.-clouds);
 float rays=pow(noise(normalize(d.xz)*15.+phase*.011),3.)*.25*exp(-3.*s);
 sky+=vec3(1.,.71,.39)*rays*(1.-dim);
 sky=mix(sky,vec3(.19,.24,.32)*(1.-.86*dim),storm*(.56+.3*f));
 vec4 buildings=texture2D(city,vec2(atan(d.x,d.z)/6.283185+.5,clamp((d.y+.02)*2.08,0.,1.)));
 vec3 facade=mix(mix(vec3(.75,.41,.37),vec3(.195,.155,.275),buildings.r),mix(vec3(.026,.042,.067),vec3(.004,.011,.021),buildings.r),dim);
 facade+=buildings.g*mix(vec3(.25,.13,.06),vec3(.79,.51,.26),dim);
 facade=mix(facade,vec3(.335,.435,.53)*(.6+.55*buildings.r),noon);
 float haze=(1.-smoothstep(.01,.23,d.y))*(.26+.31*storm);
 sky=mix(sky,facade,buildings.a*(.96-haze));
 sky+=dim*(1.-storm)*exp(-13.*abs(d.y-.022))*vec3(.043,.025,.016);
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
 const uniforms={film70:{value:new T.Vector3()},speed:{value:0},mist:{value:0},up:{value:new T.Vector3()},eyeY:{value:0},sunAt:{value:new T.Vector3()},frame:{value:target.texture},depthMap:{value:depth},px:{value:new T.Vector2()},exposure:{value:1},night:{value:0}};
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms,depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 at;void main(){at=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform sampler2D frame,depthMap;uniform vec2 px;uniform vec3 sunAt,film70;uniform float night,exposure,speed,mist,eyeY;uniform vec3 up;varying vec2 at;
 float distAt(vec2 p){return 20.4/(170.-texture2D(depthMap,p).r*169.88);}
 float occlusion(float dz){return clamp(dz*3.2,-1.,1.)*(1.-smoothstep(.21,1.3,abs(dz)));}
 void main(){
 vec3 base=texture2D(frame,at).rgb;
 float z=distAt(at),shade=0.;
 // Same render target for near-edge smoothing, focus and rain.
 vec2 slope=vec2(dFdx(z),dFdy(z));
 if(film70.x==1.&&z>film70.z+1.5){
 vec2 r=px*smoothstep(1.5,12.,z-film70.z)*3.;
 vec3 soft=texture2D(frame,at+r).rgb+texture2D(frame,at-r).rgb+
 texture2D(frame,at+vec2(r.x,-r.y)).rgb+texture2D(frame,at+vec2(-r.x,r.y)).rgb;
 base=mix(base,soft*.25,.67);
 }else if(dot(slope,slope)>.014){
 vec2 edge=normalize(slope)*px*mix(.58,.91,smoothstep(12.,46.,z));
 vec3 aa110=(texture2D(frame,at+edge).rgb+texture2D(frame,at-edge).rgb)*.5;
 base=mix(base,aa110,mix(.32,.56,smoothstep(9.,39.,z)));
 }
 if(film70.y>0.){
 vec2 grid=at*vec2(26.,16.);
 float lane105=fract(sin(floor(grid.x)*71.22)*317.);
 grid.y+=film70.y*(.31+lane105*.82)+.11*sin(film70.y*2.+lane105*17.);
 float seed=fract(sin(dot(floor(grid),vec2(42.31,77.77)))*196.11);
 vec2 d=fract(grid)-.5;
 d.x+=.31*(seed-.5)+.014*sin(grid.y*9.);d.y*=.54+.21*seed;
 float trail105=(1.-smoothstep(.005,.026,abs(d.x)))*smoothstep(.02,.08,d.y)*(1.-smoothstep(.09,.23,d.y))*step(.895,seed);
 base+=vec3(.027,.031,.035)*trail105;
 float bead=(1.-smoothstep(.042,.077,length(d)))*step(.895,seed)*smoothstep(.08,.32,distance(at,vec2(.5)));
 if(bead>0.)base=mix(base,texture2D(frame,at+d*.13).rgb+.11+.94*d.y,.59*bead);
 }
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
 // Extra contact occlusion with a short world-space radius.
 if(z<16.){
 vec2 r=px*clamp(.042/(px.y*z),1.2,7.);
 float crossShade=0.;
 for(int i=0;i<2;i++){
 vec2 offset=i==0?vec2(r.x,0.):vec2(0.,r.y);
 vec2 dz=z-vec2(distAt(at+offset),distAt(at-offset));
 crossShade+=max(0.,dot(clamp(dz*14.,-1.,1.)*(1.-smoothstep(vec2(.06),vec2(.32),abs(dz))),vec2(1.)));
 }
 base*=1.-.051*crossShade*(1.-smoothstep(9.,16.,z));
 }
 base*=1.-min(.47,shade*.14)*(1.-smoothstep(26.,52.,z));
 base+=halo*mix(.029,.081,night);
 // Integrate an exponential ground layer along the visible ray up to scene depth.
 if(mist>0.&&z>3.){
 float dy=dot(vec3(at*2.-1.,-1.),up)*min(z,62.);
 float density=exp(-max(eyeY,0.)*.32);
 float column=abs(dy)<.04?density:(density-exp(-max(eyeY+dy,0.)*.32))/(dy*.32);
 float depth=clamp(column,0.,1.)*mist*min(50.,z-3.);
 base=mix(base,mix(vec3(.57,.64,.71),vec3(.07,.11,.18),night),1.-exp(-depth));
 }
 // Integrate sky visibility towards the sun, stopping at foreground silhouettes.
 if(sunAt.z>0. && z>2.){
 vec2 delta=sunAt.xy-at;
 float radius=length(delta);
 if(radius<.68){
 float trans=0.,weight=1.;
 for(int i=0;i<7;i++){
 vec2 sampleUV=at+delta*(float(i)+spin*.2)*.116;
 float clear=smoothstep(.997,.9999,texture2D(depthMap,sampleUV).r);
 trans+=clear*weight;weight*=.71+.28*clear;
 }
 base+=vec3(.041,.029,.016)*trans*sunAt.z*(1.-smoothstep(.02,.68,radius))*smoothstep(2.,24.,z);
 }
 }
 // Diffuse shoulder and a restrained bloom around bright lamps.
 if(night>.25&&max(max(base.r,base.g),base.b)>.26){
 vec3 halo=texture2D(frame,at+px*vec2(2.,1.)).rgb+texture2D(frame,at-px*vec2(2.,1.)).rgb;
 halo+=texture2D(frame,at+px*vec2(1.,-2.)).rgb+texture2D(frame,at-px*vec2(1.,-2.)).rgb;
 base+=max(halo*.25-.49,vec3(0.))*.14;
 }
 float lum=dot(base,vec3(.2126,.7152,.0722));
 base=mix(vec3(lum),base,mix(1.025,.947,night));
 base=max(vec3(0.),base*1.055-vec3(.019,.013,.005)*(1.-night*.68));
 base+=vec3(.002,.003,.004)*exp(-lum*6.);
 // Keep the sky neutral while gently warming sunlit masonry.
 vec3 curve=base*base*(3.-2.*clamp(base,0.,1.));
 base=mix(base,curve,.097*(1.-night*.57));
 base/=1.+max(lum-.69,0.)*.17;
 // Soft highlight shoulder and a cooler toe without crushing near-black detail.
 float sun100=smoothstep(.36,1.32,lum);
 base=mix(base,base/(1.+.12*max(base-.66,vec3(0.))),sun100);
 base+=vec3(.001,.003,.006)*night*(1.-smoothstep(.02,.16,lum));
 base*=exposure*mix(vec3(.971,1.,1.034),vec3(1.032,1.008,.984),smoothstep(.08,.69,lum));
 float rim=dot(at-.5,at-.5);
 if(speed>.04&&rim>.09){
 vec2 delta=(at-.5)*speed*(rim-.09)*.055;
 base=mix(base,(texture2D(frame,at-delta).rgb+texture2D(frame,at-2.*delta).rgb)*.5,.23*speed*smoothstep(.09,.33,rim));
 }
 base*=1.-(.31+.21*speed)*rim;
 if(film70.x==2.){
 base=mix(base,vec3(dot(base,vec3(.25,.65,.1))),.24);
 base=base*vec3(1.08,1.,.86)+vec3(.009,.014,.027);
 base+=.012*(spin-1.57);
 }
 gl_FragColor=vec4(base,1.);
 #include <colorspace_fragment>
 }`
 }));
 quad.frustumCulled=false;pass.add(quad);
 function draw(scene,cam,night,quality,exposure=1){
 uniforms.exposure.value=exposure;
 uniforms.speed.value=cam.userData.speed||0;
 uniforms.film70.value.set(cam.userData.film70||0,cam.userData.rain70||0,cam.userData.depth70||6);
 uniforms.mist.value=scene.background?0:cam.userData.mist||0;
 uniforms.eyeY.value=cam.position.y;
 const m=cam.matrixWorld.elements,p=cam.projectionMatrix.elements;
 uniforms.up.value.set(m[1]/p[0],m[5]/p[5],m[9]);
 const at=uniforms.sunAt.value;
 at.copy(cam.userData.orbit).applyQuaternion(cam.quaternion.clone().invert());
 if(night||scene.background||at.z>-.12||cam.userData.storm)at.z=0;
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
