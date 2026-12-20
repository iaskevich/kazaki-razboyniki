import * as T from 'three';
import {breeze,air} from './atmosphere.js';
import {texture} from './models.js';

// Sample the finish in metres. The existing layout map supplies only the
// path boundary, floor markings, and contact shadows under furniture.
export function floorFinish(material,p,upper=false,width=0,height=0){
 const lawn=[0,1,2,8].includes(p);
 const finish=['grass_ground','grass_ground','grass_ground','concrete_pavement','herringbone_parquet','pavement_03','concrete_wall_004','interior_tiles','grass_ground','terrazzo_tiles'][p];
 const span=[5,5,5,3.6,4.6,3.5,4.8,4.15,5,2.4][p];
 material.customProgramCacheKey=()=>['floor',p,upper,width,height].join('-');
 material.onBeforeCompile=s=>{
 s.uniforms.finishMap={value:texture(finish)};
 s.uniforms.pathMap={value:texture(p===3?'asphalt_02':'pavement_03')};
 s.vertexShader='varying vec3 tilePoint;\n'+s.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 tilePoint=${upper?'(instanceMatrix*vec4(position,1.)).xyz':'vec3(position.x,0.,-position.y)'};
 `);
 s.fragmentShader='uniform sampler2D finishMap,pathMap;varying vec3 tilePoint;\n'+s.fragmentShader.replace('#include <map_fragment>',`
 #include <map_fragment>
 vec2 meters=tilePoint.xz;
 vec2 floorUV=meters/${span.toFixed(2)};
 vec3 surface=texture2D(finishMap,floorUV).rgb;
 vec3 base=diffuseColor.rgb;
 ${lawn?`
 // A second, rotated sample breaks up the repeating patches in the turf.
 vec3 field=texture2D(finishMap,mat2(.63,-.49,.49,.63)*floorUV+.31).rgb;
 vec3 turf=pow(mix(surface,field,.34),vec3(2.1))*vec3(.78,1.52,.64);
 turf*=.7+.86*texture2D(finishMap,meters*.037).g;
 vec3 stones=texture2D(pathMap,meters*.255).rgb;
 float path=smoothstep(-.019,.041,base.r-base.g);
 float light=clamp(max(base.g*2.04,base.r*1.27),.29,1.);
 diffuseColor.rgb=mix(turf,stones*stones*vec3(1.16,1.19,1.25),path)*light;
 diffuseColor.rgb=mix(diffuseColor.rgb,base,smoothstep(.53,.77,base.b));
 `:p===3?`
 vec3 asphalt=texture2D(pathMap,meters*.208).rgb;
 float lane=1.-smoothstep(.095,.181,base.r);
 diffuseColor.rgb=base*mix(surface*surface*4.12,asphalt*asphalt*8.,lane);
 `:upper?`
 if(tilePoint.y>6.57)diffuseColor.rgb=surface*surface*vec3(.97,1.05,1.19);
 `:`
 diffuseColor.rgb=base*mix(vec3(.19),surface*surface*${({4:2.28,5:3.2,6:4.4,7:1.91,9:4.7}[p]||4).toFixed(2)},.88);
 `}
 `);
 if(![4,6,7,9].includes(p)){
 Object.assign(s.uniforms,air);
 s.fragmentShader='uniform float snowPack,waterLevel;\n'+s.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 float patchTone=texture2D(finishMap,meters*.077).r;
 float cover=snowPack*smoothstep(.19,.79,patchTone+snowPack*.66);
 diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.22*waterLevel),vec3(.82,.88,.95)*(.67+.56*patchTone),cover);
 `).replace('#include <roughnessmap_fragment>',`
 #include <roughnessmap_fragment>
 roughnessFactor=mix(roughnessFactor,.42,waterLevel);
 `)
 }
 if(p===4)s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
 vec2 boundary=(.5-abs(vMapUv-.5))*vec2(${width.toFixed(1)},${height.toFixed(1)});
 float border=min(boundary.x,boundary.y);
 vec3 sill=texture2D(pathMap,meters*.21).rgb;
 diffuseColor.rgb=mix(sill*sill,diffuseColor.rgb,smoothstep(1.38,1.41,border));
 diffuseColor.rgb*=1.-.49*(1.-smoothstep(.01,.07,abs(border-1.395)));
 #include <color_fragment>`);
 if(p===7||p===9)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
 vec2 ceiling=tilePoint.xz+ray.xz*5.9/max(.19,ray.y);
 vec2 light=abs(mod(ceiling+3.,6.)-3.);
 float streak=exp(-light.x*light.x*.54-light.y*light.y*3.7);
 outgoingLight+=vec3(.98,.88,.74)*streak*(.026+.12*pow(1.-abs(ray.y),2.))*smoothstep(.3,.96,ray.y);
 #include <opaque_fragment>`)
 }
}

// Each clump shares one fan of tapered blades. Only submit nearby clusters.
export function verge(scene,W,H,grass,hash){
 if(!grass.size)return null;
 const verts=[],tints=[],points=[],compact=matchMedia('(pointer:coarse)').matches;
 for(let j=0;j<32;j++){
 const angle=j*2.39996,d=.43*Math.sqrt(hash(j+312)),x=d*Math.sin(angle),z=d*Math.cos(angle);
 const h=.064+.153*hash(j+150),dx=.013*Math.sin(j),dz=.013*Math.cos(j);
 const lean=.12+.24*hash(j+453);
 const tip=.158+.103*hash(j+545);
 const a=[x-dx,0,z-dz],b=[x+dx,0,z+dz],end=[x+lean*z,h,z-lean*x];
 if(compact){
 verts.push(...a,...b,...end);
 tints.push(.067,.101,.024,.071,.109,.028,tip*.65,tip,tip*.28)
 }else{
 const l=[x-.62*dx+.24*lean*z,h*.61,z-.62*dz-.24*lean*x];
 const r=[x+.62*dx+.24*lean*z,h*.61,z+.62*dz-.24*lean*x];
 const base=[.054,.082,.024],mid=[.09,.144,.042];
 verts.push(...a,...b,...l,...l,...b,...r,...l,...r,...end);
 tints.push(...base,...base,...mid,...mid,...base,...mid,...mid,...mid,tip*.72,tip,tip*.28)
 }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('color',new T.Float32BufferAttribute(tints,3));
 // Blades share the lawn's up normal, also when viewed from behind.
 geo.computeVertexNormals();
 const grassMaterial=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 grassMaterial.onBeforeCompile=s=>{
 breeze(s,true);
 s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',
 '#include <normal_fragment_begin>\nnormal=normalize(viewMatrix[1].xyz);')
 };
 const budget=compact?800:1500;
 const tufts=new T.InstancedMesh(geo,grassMaterial,budget);
 tufts.count=0;tufts.frustumCulled=false;tufts.receiveShadow=true;scene.add(tufts);
 for(const n of grass){
 const u=n%W,v=Math.floor(n/W);
 const edge=(!grass.has(n-1)||!grass.has(n+1)||!grass.has(n-W)||!grass.has(n+W));
 for(let j=0;j<(edge?13:5);j++){
 const k=n*83+j*5;
 const x=u*3+.18+hash(k)*2.64,z=v*3+.18+hash(k+1)*2.64;
 if(x<=0||x>=W*3||z<=0||z>=H*3)continue;
 points.push([x,z,hash(k+2)*6.28,(.53+.77*hash(k+3))*(.91+.17*Math.sin(x*.83+z*.35))])
 }
 }
 const mat=new T.Matrix4(),scale=new T.Vector3();let lastX=-100,lastZ=-100;
 return pos=>{
 if(Math.hypot(pos.x-lastX,pos.z-lastZ)<.8)return;
 lastX=pos.x;lastZ=pos.z;tufts.count=0;
 for(const [x,z,yaw,s] of points){
 const d=(x-pos.x)**2+(z-pos.z)**2;
 if(d>(budget===800?175:340))continue;
 mat.makeRotationY(yaw).scale(scale.set(s,s*Math.min(1,budget===800?(175-d)/85:(340-d)/164),s)).setPosition(x,.012,z);
 tufts.setMatrixAt(tufts.count++,mat);
 if(tufts.count===tufts.instanceMatrix.count)break
 }
 tufts.instanceMatrix.needsUpdate=true
 }
}
