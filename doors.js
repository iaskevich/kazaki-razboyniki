import * as T from 'three';

// Cut the existing painted shell, including the glass and damaged panels.
// Only build separate parts while a door is moving.
export function splitDoors(group,model,open){
 const source=group.children[0],g=source.geometry;
 const {position,normal,color,surface}=g.attributes;
 const van=model===6,front=van?1.49:.68,rear=van?.64:-.39;
 const parts=[[],[],[]];
 function vertex(i){
 return [position.getX(i),position.getY(i),position.getZ(i),
 normal.getX(i),normal.getY(i),normal.getZ(i),
 color.getX(i),color.getY(i),color.getZ(i),surface.getX(i)]
 }
 function emit(list,poly){
 for(let i=2;i<poly.length;i++)list.push(...poly[0],...poly[i-1],...poly[i])
 }
 const idx=g.index.array;
 for(let j=0;j<idx.length;j+=3){
 let poly=[vertex(idx[j]),vertex(idx[j+1]),vertex(idx[j+2])];
 const right=poly[0][0]+poly[1][0]+poly[2][0]>0?1:0;
 if(open[right]){
 for(const [axis,sign,d] of [[0,right?1:-1,.59],[1,1,.34],[1,-1,van?-1.74:-1.44],[2,1,rear],[2,-1,-front]]){
 const inside=[],outside=[];
 let a=poly.at(-1),u=a[axis]*sign-d;
 for(const b of poly){
 const v=b[axis]*sign-d;
 if((u>=0)!==(v>=0)){
 const edge=a.map((x,k)=>x+(b[k]-x)*u/(u-v));
 inside.push(edge);outside.push(edge)
 }
 (v>=0?inside:outside).push(b);a=b;u=v
 }
 emit(parts[0],outside);poly=inside;if(poly.length<3)break
 }
 }
 emit(parts[open[right]?right+1:0],poly)
 }
 group.remove(source);g.dispose();
 parts.forEach((data,i)=>{
 if(!data.length)return;
 const geom=new T.BufferGeometry(),buf=new T.InterleavedBuffer(new Float32Array(data),10);
 for(const [name,n,offset] of [['position',3,0],['normal',3,3],['color',3,6],['surface',1,9]])
 geom.setAttribute(name,new T.InterleavedBufferAttribute(buf,n,offset));
 const mesh=new T.Mesh(geom,source.material);mesh.castShadow=mesh.receiveShadow=true;
 if(i){
 const side=i===1?-1:1;
 mesh.userData.side=side;mesh.position.set(side*.87,0,front);
 geom.translate(-mesh.position.x,0,-front)
 }
 group.add(mesh)
 })
}
