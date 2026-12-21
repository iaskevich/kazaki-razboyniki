import assert from 'node:assert/strict';
import kit,{palette} from '../city-kit.js';

for(const style of ['old','court','glass']){
 for(let i=0;i<4;i++)assert.ok(kit[style+i]);
 assert.ok(kit[style+'Trim'])
}
for(const name of ['slider','coffee','bag','umbrella','hump','wicket','kiosk','cone','terrace','poster','works','repair','paper'])assert.ok(kit[name]);
assert.equal(Object.keys(kit).filter(id=>/80[0-5]?$/.test(id)).length,30);
let bytes=0;
for(const [name,encoded] of Object.entries(kit)){
 const raw=Buffer.from(encoded,'base64');
 assert.equal(raw.length%32,0);bytes+=raw.length;
 assert.ok(raw.length/8<65536);
 const facade=/^(old|glass|court)[0-3]$/.test(name);
 let signs=0,rooms=0;
 for(let start=0;start<raw.length;start+=32){
 const type=raw[start+6];
 assert.ok(type<palette.length);
 for(let offset=0;offset<32;offset+=8){
 const j=start+offset;
 assert.equal(raw[j+6],type);
 assert.ok(raw[j+7]>100);
 assert.ok(Math.abs(raw.readInt16LE(j))<7000&&Math.abs(raw.readInt16LE(j+4))<7000);
 assert.ok(raw.readInt16LE(j+2)>=(name==="umbrella"?-1000:name==="bag"?-510:-200)&&raw.readInt16LE(j+2)<30000)
 }
 if(type>=20&&type<=23){assert.ok(facade,name);signs++}
 if(type===16||type===17)rooms++;
 if(type===18||type===19)assert.ok(facade,name)
 }
 if(facade){assert.equal(signs,2);assert.ok(rooms>=14)}
}
for(const key of ['cycle','kick','spruce','hedge','bird','wings','cat','dog','basin','bus','medic'])assert.ok(kit[key+'65']);
for(const style of ['court','glass','old'])for(let i=0;i<4;i++)assert.ok(kit[style+'Crown'+i]);
for(const id of ['bay700','bay701','bay702','motor703','motor704','motor705','motor706','moto70'])assert.ok(kit[id]);
for(const style of ['court','old','glass'])for(let i=0;i<8;i++)assert.ok(kit[style+'Street'+i]);
for(const key of ['motor700','motor701','motor702','bistro75','scaffold75'])assert.ok(kit[key]);
for(const key of ['shop850','shop851','shop852','shop853','return850','return851','return852','sort85','works85','winch85','cabin85','edge850','edge851','edge852'])assert.ok(kit[key]);
for(const key of ['patrol90','engine90','repair90','swing90','span90','crane90','lift90','stairs90','access95','dash95','liftDoor95','undergrowth0','undergrowth1','undergrowth2','detour97','service950','service951','service952','bus90'])assert.ok(kit[key]);
for(const key of ['lid102','engine102','jib104','guitar104','delivery104','refuse104','bin104'])assert.ok(kit[key]);
for(const id of ['balcony1060','balcony1061','balcony1062','ladder106','litter107','tuft107','grit108'])assert.ok(kit[id]);
for(const id of ['iron111','grate111','paving111','crack111','room1120','room1121','room1122','room1123','sash112'])assert.ok(kit[id]);
assert.ok(bytes<2048*1024);
console.log(Object.keys(kit).length,'Blender modules,',bytes,'bytes of packed geometry OK')
