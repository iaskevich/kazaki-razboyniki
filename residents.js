import * as T from 'three';
import hair from './hair-data.js';

// Head width, jaw, nose projection, eye spacing, shoulder width, waist, depth, height.
const features=[
 [1.02,1.12,1.22,.95,1.16,1.04,1.08,1.02],
 [.97,.88,.82,1.06,.92,.87,.92,.94],
 [1.04,1.06,.86,1.04,1.05,1.23,1.21,.96],
 [1.06,.96,1.09,1.08,1.07,1.28,1.18,.93],
 [1.03,1.14,.76,.94,.99,1.17,1.13,1.02],
 [.95,.87,1.28,.97,.88,.83,.89,1.04],
 [.94,.9,.93,1.03,.93,.88,.91,1.06],
 [1.05,1.03,1.24,1.04,1.12,1.02,1.05,.98],
 [1.01,1.17,1.1,.92,1.14,.96,1.12,.98],
 [1.01,1.04,.78,.91,1.02,1.09,1.03,.99],
 [.96,.93,1.08,.95,.96,.92,.95,1.05],
 [1.05,.92,.74,1.08,.97,1.12,1.07,.93]
];
const styles=['short03','bob01','afro01','short04','bob02','short03','short01','braid01','short04','','',''];
const colors=['#553221','#291c18','#241b19','#96918a','#692d19','#271811','#38251a','#191412','#77706b','#3b2418','#704028','#241917'];
const skin=[0xf3dbca,0xffeee7,0xfff0e6,0xfff1ec,0xf7e1d3,0xc4a79d,0xe5c6b2,0xe2c6ad,0xffeddb,0xf9ebe3,0xfff4ef,0xd4c0b4];
export const residents=features.map((spec,id)=>({
 id,spec,skin:new T.Color(skin[id]),cut:styles[id],hairColor:new T.Color(colors[id]),height:spec[7],gear:{actor:id%3,style:1},
 noBag:![2,6,11].includes(id),cache:[null,null]
}));
let atlas;
export function hairAtlas(){
 if(!atlas){
 atlas=new T.TextureLoader().load('data:image/webp;base64,'+hair.texture);
 atlas.flipY=false;atlas.colorSpace=T.SRGBColorSpace
 }
 return atlas
}
const read=(s,C)=>new C(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
function haircut(key,far){
 const [p,n,u,i]=hair.cuts[key][far&&!key.endsWith("braid01")?1:0],position=Float32Array.from(read(p,Int16Array),x=>x/15000);
 // Clear the eyes while keeping the outer strands at the temples.
 const top=[1.81,1.71,1.88][+key[0]];
 const sweep=key.endsWith('short03')?.038:key.includes('bob')?.081:key.endsWith('braid01')?.013:0;
 if(sweep)for(let j=0;j<position.length;j+=3){
 const t=T.MathUtils.smoothstep(position[j+2],.091,.144)*(1-T.MathUtils.smoothstep(Math.abs(position[j]),.042,.086));
 const f=T.MathUtils.smoothstep(top-position[j+1],.025,.144);
 if(key.endsWith('bob01'))position[j]-=.024*f*t;
 position[j+1]+=sweep*f*t
 }
 const size=position.length/3,skinIndex=new Uint8Array(size*4),skinWeight=new Uint8Array(size*4);
 for(let j=0;j<size;j++){skinIndex[j*4]=2;skinWeight[j*4]=255}
 return {position,normal:read(n,Int8Array),uv:read(u,Uint16Array),index:read(i,Uint16Array),
 skinIndex,skinWeight,fabric:new Uint8Array(size).fill(5)}
}
const bell=t=>Math.exp(-t*t);
function sculpt(v,spec,top){
 const [width,jaw,nose,eyes,shoulder,waist,depth]=spec;
 for(let i=0;i<v.length;i+=3){
 const x=v[i],y=v[i+1],z=v[i+2],h=y/top,d=top-y;
 const head=T.MathUtils.smoothstep(h,.855,.9);
 const chin=bell((d-.177)/.045),front=T.MathUtils.smoothstep(z,.082,.14);
 const socket=bell((d-.111)/.032)*front*bell((Math.abs(x)-.033)/.026);
 const tip=bell((d-.144)/.023)*front*bell(x/.018);
 // Cheek, brow ridge and nasal bridge in bind space. Preserve lip closure.
 if(head>.5&&front>.01&&d<.23){
 const cheek=bell((d-.136)/.023)*bell((Math.abs(x)-.044)/.024);
 const brow=bell((d-.092)/.016)*bell((Math.abs(x)-.034)/.028);
 const ridge=bell((d-.117)/.034)*bell(x/.012);
 v[i]+=x*(jaw-width)*.17*cheek*front;
 v[i+2]+=.004*front*(cheek*(1+(width-1)*4)+brow*(1+(jaw-1)*3)+ridge*(nose-1)*3);
 }
 const trunk=1+(shoulder-1)*bell((h-.786)/.102)+(waist-1)*bell((h-.583)/.143);
 v[i]=x*T.MathUtils.lerp(trunk,width+(jaw-1)*chin+(eyes-1)*socket,head);
 v[i+2]+=(depth-1)*(z-.012)*bell((h-.63)/.23)*(1-head)+head*((nose-1)*.047*tip+.018*(jaw-1)*chin*front);
 v[i+1]+=head*(.029*(jaw-1)*chin-.03*(width-1)*socket)
 }
}
// One indexed mesh per resident. Clothing, skin and hair deform together in bind space.
export function residentMesh(g,p,far,reduced){
 const lod=+far+(reduced?2:0);
 if(p.cache[lod])return p.cache[lod];
 const out=new T.BufferGeometry(),id=p.gear.actor,extra=p.cut?haircut(id+p.cut,far):null;
 const fabric=g.attributes.fabric.array,base=g.index.array.filter(i=>!(extra&&fabric[i]===3||p.noBag&&fabric[i]===4));
 for(const [key,a] of Object.entries(g.attributes)){
 if(!extra&&key!=='position'){out.setAttribute(key,a);continue}
 const src=a.array,tail=extra?.[key],array=new src.constructor(src.length+(tail?.length||0));
 array.set(src);if(tail)array.set(tail,src.length);
 if(key==='position')sculpt(array,p.spec,[1.81,1.71,1.88][id]);
 out.setAttribute(key,new T.BufferAttribute(array,a.itemSize,a.normalized))
 }
 // The upper left atlas tile contains only the skin. Keep eyes and brows untouched.
 const coords=out.attributes.position.array,uv=out.attributes.uv.array;
 const regions=out.attributes.fabric.array.slice(),top=[1.81,1.71,1.88][id];
 const beard=[.55,0,.82,.18,0,0,0,0,.34,.89,0,.64][p.id];
 for(let j=0;j<fabric.length;j++){
 if(uv[2*j]>=32768||uv[2*j+1]>=32768)continue;
 const x=Math.abs(coords[3*j]),d=top-coords[3*j+1],z=coords[3*j+2];
 const line=.192-.047*T.MathUtils.smoothstep(.025,.077,x);
 const jaw=T.MathUtils.smoothstep(d,line-.012,line+.008);
 const lip=bell((d-.16)/.006)*bell(x/.026);
 const mask=Math.max(jaw,lip)*(1-T.MathUtils.smoothstep(d,.218,.257))*T.MathUtils.smoothstep(z,.051,.118);
 regions[j]=6+Math.round(100*beard*mask)
 }
 out.setAttribute('fabric',new T.BufferAttribute(regions,1));
 const index=new Uint16Array(base.length+(extra?.index.length||0));index.set(base);
 if(extra)index.set(extra.index.map(i=>i+fabric.length),base.length);
 out.setIndex(new T.BufferAttribute(index,1));
 p.cache[lod]=out;return out
}
