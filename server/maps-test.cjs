const fs=require('fs'),assert=require('assert'),s=fs.readFileSync(require('node:path').join(__dirname,'..','play.js'),'utf8');
const build=Function('rules',s.slice(s.indexOf('function buildCity'),s.indexOf('function pathCache'))+';return buildCity');
let count=0,broken=0,error=0,missing=0;
for(let place=0;place<10;place++)for(const [w,h] of [[19,11],[27,17],[35,23],[45,29],[80,80],[120,120],[200,200]])for(let key=0;key<20;key++){
if(w===19&&![4,7,9].includes(place))continue;let a=build({place})(w,h,key),n=(h>>1)*w+(w>>1),free=k=>'.B0123P'.includes(a[k]||'!');
const q=new Set([n]),area=w*h;
for(const i of q){
 for(const j of [i-w,i+w,i-1,i+1])if(free(j)&&Math.floor(i/area)===Math.floor(j/area)&&Math.abs(i%w-j%w)<2)q.add(j);
 if(place===7){
 const d=i<area?-w:w;
 if(a[i+d]===(i<area?'U':'V')){
 const landing=i+4*d+(i<area?area:-area);
 assert.ok(free(landing));q.add(landing)
 }
 }
}
if(place===7){
 assert.equal(a.length,2*area);
 assert.ok(a.slice(0,area).includes('H')&&a.slice(area).includes('H'))
}
if(q.size!==[...a].filter((_,n)=>free(n)).length){if(broken<4)console.log('broken',place,w,key);broken++}
for(let i=0;i<a.length;i++)if(a[i]==='H'&&a[i-1]!=='H'&&a[i-w]!=='H'){
 if([1,2,w,w+1,w+2].some(d=>a[i+d]!=='H')){if(error<4)console.log('partial',place,w,key,i);error++}
 if(!free(i+1-w)&&!free(i+1+2*w))missing++
}
count++
}
console.log({count,broken,error,missing});assert(!broken&&!error&&!missing)
