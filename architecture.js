import * as T from 'three';

// Keep local coordinates through instancing so the texture follows the
// window frames when a section is rotated or lowered behind the player.
export function cladding(place){
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.64});
 mat.customProgramCacheKey=()=> 'facade-'+place;
 mat.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 wallPoint,wallNormal;\n'+s.vertexShader.replace('#include <begin_vertex>',
 '#include <begin_vertex>\nwallPoint=position;wallNormal=normal;');
 s.fragmentShader='varying vec3 wallPoint,wallNormal;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
 vec2 faceUV=vec2(abs(wallNormal.x)>.6?wallPoint.z:wallPoint.x,wallPoint.y);
 vec2 unitSize=${place===7||place===3?'vec2(1.46,.77)':place===4?'vec2(.47,.22)':'vec2(.53,.235)'};
 vec2 grid=faceUV/unitSize;
 vec2 feather=max(fwidth(grid),vec2(.001));
 grid.x+=mod(floor(grid.y),2.)*${[3,7].includes(place)?'0.':'0.5'};
 vec2 seam=abs(fract(grid+.5)-.5);
 vec2 grout=(1.-smoothstep(vec2(.008),vec2(.021)+feather,seam))*min(vec2(1.),.038/feather);
 vec2 cell=floor(grid);
 float variation=fract(sin(dot(cell,vec2(13.1,71.3)))*763.13);
 float distanceFade=1.-smoothstep(.12,.67,feather.y);
 float patina=.95+.105*variation;
 float edge=max(grout.x,grout.y);
 vec3 paneColor=diffuseColor.rgb;
 if(abs(wallNormal.y)<.1){
 if(paneColor.b>paneColor.r*1.32&&paneColor.g>.105&&paneColor.b>.175){
 vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
 float skyline=sin(ray.x*47.+ray.z*28.)*.025+sin(ray.x*23.-ray.z*34.)*.036;
 float sky=smoothstep(.03,.057,ray.y+skyline);
 float stripe=pow(max(0.,cos(faceUV.x*3.-faceUV.y*1.46)),14.);
 outgoingLight=outgoingLight*(.53+.39*sky)+vec3(.061,.098,.129)*(.24+sky+stripe*.47);
 }else if((paneColor.r>.27&&paneColor.g>.10&&paneColor.b>.063)||paneColor.g>.51){
 outgoingLight*=mix(1.,patina-.29*edge,distanceFade);
 }
 }
 #include <opaque_fragment>`)
 };
 return mat
}
