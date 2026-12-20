// Pass the path to basisu as argument. Keep the original maps available offline.
import {mkdirSync,rmSync,mkdtempSync,copyFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import sharp from 'sharp';
import surfaces from '../surfaces.js';
import meshes from '../meshes.js';
const dir=mkdtempSync(join(tmpdir(),'yard75-'));
mkdirSync('basis75',{recursive:true});
for(const ext of ['js','wasm']){
 const name='basis_transcoder.'+ext;
 copyFileSync(new URL(import.meta.resolve('three/addons/libs/basis/'+name)),join('basis75',name))
}
try{
 for(const [name,source] of Object.entries({stone:surfaces.concrete_pavement,road:meshes.asphalt_02,brick:meshes.brick})){
 const filepath=join(dir,name+'.png');
 await sharp(Buffer.from(source,'base64')).sharpen({sigma:1.2,m1:.8,m2:1.5}).png().toFile(filepath);
 execFileSync(process.argv[2],['-ktx2','-mipmap','-linear','-q','210','-max_threads','3','-file',filepath,'-output_file',resolve('basis75',name+'.ktx2')],{stdio:'pipe'})
 }
}finally{rmSync(dir,{recursive:true,force:true})}
