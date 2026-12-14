import * as T from 'three';

// Elliptical sections, from the bottom up. Each ring shares its normals
// with the next one. Keep limbs separate so the existing rig can bend.
export function sculpt(shape){
 const unit=new T.SphereGeometry(1,12,8);
 const oval=(...args)=>shape(unit,...args);
 function form(color,rows,x=0,z=0,n=12){
 const pos=[],indices=[];
 for(const [y,w,d,offset=0] of rows){
 const base=pos.length/3;
 for(let i=0;i<n;i++){
 const a=i*2*Math.PI/n;
 pos.push(x+w*Math.sin(a),y,z+offset+d*Math.cos(a));
 const j=base+i,k=base+(i+1)%n;
 if(base)indices.push(j-n,k-n,j,k-n,k,j)
 }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(indices);geo.computeVertexNormals();
 shape(geo,0,0,0,1,1,1,color)
 }
 function jacket(c,trim){
 form(c,[[.824,0,0],[.84,.225,.15],[.92,.232,.159],[1.05,.208,.146],[1.27,.255,.174],[1.39,.282,.156],[1.45,.213,.128],[1.49,.08,.097],[1.49,0,0]]);
 form(trim,[[.84,.215,.141],[.85,.229,.156],[.907,.234,.161],[.92,.22,.155]]);
 }
 function face(skin,hair,cap,detailed){
 oval(0,1.503,0,.098,.136,.093,skin);
 form(skin,[[1.533,0,0,.071],[1.558,.082,.097,.058],[1.61,.133,.144,.032],[1.724,.166,.169,.018],[1.83,.161,.167],[1.907,.116,.129],[1.94,0,0]],0,0,16);
 oval(0,1.796,-.044,.182,.183,.181,hair);
 for(const s of [-1,1]){
 oval(.164*s,1.694,.005,.032,.054,.035,skin);
 oval(.154*s,1.78,.056,.026,.083,.048,hair);
 oval(.068*s,1.716,.174,.029,.018,.009,'#f6eadb');
 oval(.067*s,1.716,.182,.014,.017,.008,'#211a26');
 oval(.069*s,1.757,.171,.044,.009,.01,hair,0,0,s*.11);
 if(detailed)oval(.063*s,1.721,.19,.004,.004,.003,'#fff')
 }
 oval(0,1.678,.189,.023,.037,.023,skin,-.21);
 oval(0,1.615,.176,.042,.006,.006,'#874641');
 for(let j=-2;j<=2;j++)oval(j*.057,1.846,.126-.014*j*j,.056,.071,.046,hair,.05,0,-.49);
 if(cap){
 form(cap,[[1.808,.188,.208],[1.842,.195,.216],[1.931,.165,.187],[1.99,.089,.113],[2.005,0,0]],0,-.015,20);
 oval(0,1.823,.176,.193,.018,.151,cap,.095);
 oval(0,2.003,-.015,.023,.013,.023,cap)
 }
 }
 return {oval,form,jacket,face}
}

// Deform body, glass, seals and trim in the same coordinate space before
// applying impact damage. Preserve all original wheel and axle positions.
export function coachwork(group,model,paint){
 const van=model===6,wagon=model===2||model===4;
 const height=van?2.19:wagon?1.79:1.61;
 const rear=van?-2.32:wagon?-2.14:-1.63;
 const sat=a=>Math.max(0,Math.min(1,a));
 for(const mesh of group.children){
 const geo=mesh.geometry,p=geo.attributes.position;
 if(!mesh.material.isMeshBasicMaterial)mesh.material=paint;
 for(let i=0;i<p.count;i++){
 const x=p.getX(i),y=p.getY(i),z=p.getZ(i),ax=Math.abs(x),az=Math.abs(z);
 const upper=sat((y-1.13)/(height-1.13));
 const slope=z>0?-(van?.34:.63)*sat(z/1.09):(van?.04:wagon?.22:.58)*sat(z/rear);
 const tip=sat((az-1.78)/.65);
 const shoulder=1-(van?.068:.158)*upper-.093*tip*tip;
 const nose=sat((z-1.1)/1.27);
 const edge=sat((ax-.62)/.45);
 p.setXYZ(i,x*shoulder,y-(.12*nose*nose+.043*edge*edge)*sat((y-.53)/.58)+.039*upper*(1-x*x),
 z+slope*upper-Math.sign(z)*.12*edge*edge*tip)
 }
 geo.computeVertexNormals()
 }
}
export function enamel(){
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.29,metalness:.23});
 mat.onBeforeCompile=s=>{
 s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 refl=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
 float fres=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),3.);
 float line=exp(-abs(refl.y-.13)*19.);
 vec3 lacquer=mix(vec3(.03,.053,.092),vec3(.52,.73,.98),smoothstep(.03,.29,refl.y));
 float glazing=1.-smoothstep(.001,.009,distance(diffuseColor.rgb,vec3(.01938,.05781,.11697)));
 float skyline=sin(28.*refl.x+18.*refl.z)*.082+.019*cos(67.*refl.z);
 vec3 glass=mix(vec3(.014,.033,.064),vec3(.164,.269,.375),smoothstep(.12,.16,refl.y+skyline));
 outgoingLight=mix(outgoingLight,glass*(.43+fres)+.084*line,glazing);
 outgoingLight+=lacquer*(.055+.21*fres)+vec3(.115,.15,.19)*line;
 #include <opaque_fragment>`)
 };
 return mat
}
