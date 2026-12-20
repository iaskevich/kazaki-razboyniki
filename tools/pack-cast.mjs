import fs from 'node:fs';
import sharp from 'sharp';
import {MeshoptSimplifier as simpl, MeshoptEncoder as enc, MeshoptDecoder as dec} from 'meshoptimizer';
if(process.argv.length!==5)throw Error('node tools/pack-cast.mjs Ilya.glb Nika.glb Mark.glb');
await Promise.all([simpl.ready,enc.ready,dec.ready]);
function compress(array){
 const src=new Uint8Array(array.buffer);
 const buf=enc.encodeIndexBuffer(src,array.length,2);
 const check=new Uint16Array(array.length);
 dec.decodeIndexBuffer(new Uint8Array(check.buffer),array.length,2,buf);
 for(let i=0;i<array.length;i+=3){
 const a=array[i],b=array[i+1],c=array[i+2],x=check[i],y=check[i+1],z=check[i+2];
 if(!(a===x&&b===y&&c===z||a===y&&b===z&&c===x||a===z&&b===x&&c===y))throw Error('index mismatch')
 }
 return [array.length,encode(buf)]
}
const encode=v=>Buffer.from(v.buffer,v.byteOffset,v.byteLength).toString('base64');
const result=[];
for(const [id,file] of process.argv.slice(2).entries()){
 const b=fs.readFileSync(file),end=20+b.readUInt32LE(12),d=JSON.parse(b.toString('utf8',20,end)),start=end+8;
 function view(i){let v=d.bufferViews[i];return b.subarray(start+(v.byteOffset||0),start+(v.byteOffset||0)+v.byteLength)}
 function read(i){const a=d.accessors[i],v=view(a.bufferView),Type=({5126:Float32Array,5125:Uint32Array,5123:Uint16Array,5121:Uint8Array})[a.componentType];return new Type(v.buffer,v.byteOffset+(a.byteOffset||0),a.count*({VEC2:2,VEC3:3,VEC4:4,SCALAR:1,MAT4:16})[a.type])}
 const skin=d.skins[0],joints=skin.joints;
 const bones=joints.map((n,i)=>{
 const node=d.nodes[n],a=d.animations[0],track=type=>{const c=a.channels.find(c=>c.target.node===n&&c.target.path===type),s=a.samplers[c.sampler];if(read(s.input).length!==33)throw Error(node.name);return encode(read(s.output))};
 return {name:node.name,parent:joints.findIndex(m=>d.nodes[m].children?.includes(n)),pos:node.translation||[0,0,0],rotation:node.rotation||[0,0,0,1],turn:track('rotation'),move:i?null:track('translation')}
 });
 const pieces=[],layers=[];let small=0;
 for(const m of d.meshes)for(const p of m.primitives){
 const mat=d.materials[p.material],n=mat.name,f=mat.pbrMetallicRoughness,im=f.baseColorTexture;
 let rect=/^Body/.test(n)?[0,0,768]:/^(male|Red)/.test(n)?[768,0,768]:/^(ponytail|short)/.test(n)?[0,768,512]:/^(Jeans|Denim)/.test(n)?[512,768,512]:/shoes/.test(n)?[1024,768,384]:/high-poly/.test(n)?[0,1280,256]:/eyebrow/.test(n)?[256,1280,256]:/eyelash/.test(n)?[512,1280,256]:[768+64*small++,1280,64];
 let [x,y,size]=rect;let pic;
 if(im){pic=sharp(view(d.images[d.textures[im.index].source].bufferView)).resize(size-6,size-6,{fit:'fill'}).ensureAlpha();
 if(/^(Body|high-poly|short|ponytail|Denim|Jeans)/.test(n))pic=pic.sharpen({sigma:.82,m1:.52,m2:1.04});
 if(n==='male_casualsuit01')pic=pic.modulate({hue:-76,saturation:.7});
 if(n==='male_casualsuit05')pic=pic.modulate({saturation:.76});
 }else{
 const [r,g,b]=f.baseColorFactor.slice(0,3).map(v=>Math.round(v**.4545*255));pic=sharp({create:{width:size-6,height:size-6,channels:4,background:{r,g,b,alpha:1}}})
 }
 layers.push({input:await pic.extend({top:3,left:3,right:3,bottom:3,extendWith:'copy'}).png().toBuffer(),left:x,top:y});
 const att=p.attributes,pos=read(att.POSITION),uv=att.TEXCOORD_0!=null?read(att.TEXCOORD_0):null;
 if(uv){let min=1,max=0;for(let v of uv){min=Math.min(min,v);max=Math.max(max,v)}if(min<-.002||max>1.002)console.log(n,min,max)}
 pieces.push({x,y,size,n,pos,uv,idx:Uint32Array.from(read(p.indices)),norm:read(att.NORMAL),joint:read(att.JOINTS_0),wt:read(att.WEIGHTS_0)})
 }
 const texture=encode(await sharp({create:{width:1536,height:1536,channels:4,background:'#00000000'}}).composite(layers).webp({quality:85,alphaQuality:90}).toBuffer());
 function pack(far){
 const P=[],N=[],U=[],W=[],B=[],I=[],K=[];
 for(const {x,y,size,n,pos,uv,idx,norm,joint,wt} of pieces){
 if(far&&/eye(brow|lash)|Reflector|Binding/.test(n))continue;
 const target=(far?.24:1)*(/^Body/.test(n)?11000:/^male/.test(n)?8200:/Red|Denim/.test(n)?3250:/^Cotton/.test(n)?1000:/^high/.test(n)?800:/^shoes/.test(n)?1300:/short|pony/.test(n)?3200:400);
 let ii=idx;
 if(idx.length>target*3){
 const args=[Math.floor(target)*3,far?.06:.012,far?['Permissive']:[]];
 [ii]=uv?simpl.simplifyWithAttributes(idx,pos,3,uv,2,[.22,.22],null,...args):simpl.simplify(idx,pos,3,...args)
 }
 const map=new Map();
 for(const j of ii){
 if(!map.has(j)){
 map.set(j,P.length/3);
 for(let a=0;a<3;a++){P.push(Math.round(pos[3*j+a]*15000));N.push(Math.round(norm[3*j+a]*127))}
 for(let a=0;a<2;a++)U.push(Math.round(((a?y:x)+3+(size-6)*Math.max(0,Math.min(1,uv?.[2*j+a]??.5)))*65535/1536));
 for(let a=0;a<4;a++){W.push(Math.round(wt[j*4+a]*255));B.push(joint[j*4+a])}
 K.push(/^shoes/.test(n)?1:/^(Red|male|Crimson)/.test(n)?2:/short|pony/.test(n)?3:id!==1&&/^(Binding|Ballistic|Reflector)/.test(n)?4:0)
 }
 I.push(map.get(j))
 }
 }
 console.log(id,far,P.length/3,I.length/3);if(P.length>65535*3)throw Error('index');
 const [secondary]=simpl.simplify(Uint32Array.from(I),Float32Array.from(P,x=>x/15000),3,Math.floor(I.length*(far?.34:.53)/3)*3,far?.08:.025,['Permissive']);
 console.log('secondary',secondary.length/3);
 return [Int16Array.from(P),Int8Array.from(N),Uint16Array.from(U),Uint8Array.from(W),Uint8Array.from(B),Uint16Array.from(I),Uint8Array.from(K),Uint16Array.from(secondary)].map((v,k)=>k===5||k===7?compress(v):encode(v))
 }
 result.push({bones,texture,near:pack(false),far:pack(true)})
}
fs.writeFileSync('cast-data.js','export default '+JSON.stringify(result)+';\n')
