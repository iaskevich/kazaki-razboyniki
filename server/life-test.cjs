const assert=require('node:assert/strict');
const c=require('../career.js'),life=require('../life.js');
const init=()=>({points:0,wins:0,games:0,caps:0,jobs:0,saves:0,coins:0,items:[],shift:0});
const old={...init(),points:30000};
assert.equal(c.progress(old).level,51);
assert.equal(c.progress({...old,baseLevel:51,xp:30000}).level,51);
const empty=init();
assert(!life.buy(empty,'home',1));
assert(!life.validSave(empty,{...empty,items:['home1']},c));
assert(!life.validSave(empty,{...empty,coins:1000},c));
assert(!life.validSave(empty,{...empty,xp:10000},c));
const rich={...init(),coins:700};
const one=structuredClone(rich),two=structuredClone(rich);
assert(life.buy(one,'car',1));assert(life.buy(two,'car',1));
assert(life.buy(two,'car',1));assert.equal(two.coins,220);
life.merge(one,rich,two,c);
assert.equal(one.coins,220);assert.deepEqual(one.items,['car1']);
const three=structuredClone(rich);life.buy(three,'home',1);
life.merge(one,rich,three,c);assert.equal(one.coins,220);assert(!one.items.includes('home1'));
const t=Date.now;
try{
 const monday=Date.UTC(2026,11,14);Date.now=()=>monday;
 const p=init(),me={score:340,jobs:0,caps:2,saves:0,km:0};
 const a=life.reward(p,me,true,false,0,1,0),b=life.reward(p,me,true,false,0,1,0);
 assert.equal(a.xp-b.xp,60);assert.equal(a.paid,35);assert.equal(a.pass,20);
 const max=life.reward(init(),{...me,score:10000,caps:250},true,true,0,2,600);
 assert(max.xp<1900&&max.coins+90<=550);
 const next=init();
 let xp=0,coins=0;
 for(let i=0;i<300;i++){
 Date.now=()=>monday+Math.floor(i/4)*86400000;
 const before=structuredClone(next),won=i%2===0;
 const result={...me,score:won?340:120,caps:won?2:1};
 c.record(next,result,false);
 const r=life.reward(next,result,won,false,0,1,150*(next.contracts-(before.contracts||0)));
 coins+=r.coins+(i%4===0?90:0);xp+=r.xp;
 Object.assign(next,{baseLevel:1,xp,coins,games:i+1});
 const rank=c.progress(next);
 assert(rank.rest>0&&rank.rest<=rank.cost&&rank.cost<=2400);
 assert(life.validSave(before,next,c));
 if([1,3,5,10,30,60,100,150,300].includes(i+1))console.log(i+1,'rounds',rank.level,'level',coins,'coins',life.tier(next.passXP),'pass')
 }
}finally{Date.now=t}
console.log('Progression, duplicate purchases and limits OK');
