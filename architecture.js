import {texture} from './models.js';
import * as T from 'three';

// Keep local coordinates through instancing so the texture follows the
// window frames when a section is rotated or lowered behind the player.
export function cladding(place){
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.64});
 mat.customProgramCacheKey=()=> 'facade-'+place;
 mat.onBeforeCompile=s=>{
 s.uniforms.wallMap={value:texture(place===4?'painted_plaster_wall':[3,7,9].includes(place)?'concrete_wall_004':'brick')};
 s.uniforms.woodMap={value:texture('wood_table_001')};
 s.vertexShader='varying vec3 wallPoint,wallNormal;\n'+s.vertexShader.replace('#include <begin_vertex>',
 '#include <begin_vertex>\nwallPoint=position;wallNormal=normal;');
 s.fragmentShader='uniform sampler2D wallMap,woodMap;varying vec3 wallPoint,wallNormal;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
 vec2 faceUV=vec2(abs(wallNormal.x)>.6?wallPoint.z:wallPoint.x,wallPoint.y);
 vec3 masonry=texture2D(wallMap,faceUV*vec2(.278,-.278)).rgb;
 vec3 paneColor=diffuseColor.rgb;
 if(paneColor.r>.12&&paneColor.r>1.55*paneColor.g&&paneColor.g>1.29*paneColor.b){
 vec2 timberUV=abs(wallNormal.y)>.7?wallPoint.xz:faceUV;
 outgoingLight*=.36+texture2D(woodMap,timberUV*vec2(.27,.52)).rrr*2.32;
 }else if(abs(wallNormal.y)<.1){
 if(paneColor.b>paneColor.r*1.32&&paneColor.g>.105&&paneColor.b>.175){
 vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
 float skyline=sin(ray.x*47.+ray.z*28.)*.025+sin(ray.x*23.-ray.z*34.)*.036;
 float sky=smoothstep(.03,.057,ray.y+skyline);
 float stripe=pow(max(0.,cos(faceUV.x*3.-faceUV.y*1.46)),14.);
 outgoingLight=outgoingLight*(.53+.39*sky)+vec3(.061,.098,.129)*(.24+sky+stripe*.47);
 }else if((paneColor.r>.27&&paneColor.g>.10&&paneColor.b>.063)||paneColor.g>.51){
 outgoingLight*=mix(vec3(.19),vec3(1.65),masonry);
 outgoingLight*=.59+.41*smoothstep(0.,.58,wallPoint.y);
 }
 }
 #include <opaque_fragment>`)
 };
 return mat
}
