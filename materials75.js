import * as T from 'three';
import {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js';
import {texture} from './models.js';

// Keep uniform objects stable across recompiled shaders and successive matches.
const slots=new Map();
const maps={road:'asphalt_02',stone:'concrete_pavement',brick:'brick'};
export function surface75(key){
 if(!slots.has(key))slots.set(key,{value:texture(maps[key])});
 return slots.get(key)
}
let started=false;
export function stream75(renderer){
 if(started||location.protocol==='file:'||navigator.connection?.saveData||!window.Worker)return;
 started=true;
 const loader=new KTX2Loader().setTranscoderPath('./basis75/').setWorkerLimit(1).detectSupport(renderer);
 const config=loader.workerConfig;
 if(!config?.etc2Supported&&!config?.astcSupported&&!config?.dxtSupported)return;
 const idle=fn=>window.requestIdleCallback?requestIdleCallback(fn,{timeout:2800}):setTimeout(fn,350);
 idle(async()=>{
 try{
 for(const key of Object.keys(maps)){
 const next=await loader.loadAsync('./basis75/'+key+'.ktx2');
 if(!next.isCompressedTexture){next.dispose();continue}
 next.wrapS=next.wrapT=T.RepeatWrapping;next.anisotropy=2;
 next.colorSpace=T.NoColorSpace;next.needsUpdate=true;
 await new Promise(resolve=>idle(resolve));
 renderer.initTexture(next);
 const slot=surface75(key),old=slot.value;
 slot.value=next;
 if(key==='stone'||key==='brick')old.dispose()
 }
 }catch(e){console.warn('Оставлены встроенные текстуры',e.message)}
 finally{loader.dispose()}
 })
}
