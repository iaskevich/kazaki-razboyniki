const assert=require('node:assert/strict'),engine=require('./engine.cjs');
for(const place of [4,7,9]){
 const members=new Map([0,1].map(id=>[id,{profile:{name:'Игрок'+id},conn:{id}}]));
 const frames=[];
 const game=engine({place,public:true,kind:'heist',size:'medium',diff:1,key:386,weather:0},members,(conn,m)=>{if(m.type==='frame')frames[conn.id]=m},()=>{});
 const move=(id,y)=>game.act(id,{type:'input',x:0,y,face:0});
 const step=n=>{for(let i=0;i<n;i++)game.step(1/30)};
 const p=game.all[0],cx=17*48+24,cy=11*48+24;
 if(place===9){
 for(const id of members.keys()){
 Object.assign(game.all[id],{x:cx,y:cy-48});
 game.act(id,{type:'act',key:'use'});
 assert.ok(game.all[id].trip);
 }
 game.act(1,{type:'act',key:'a'});
 assert.equal(game.all[1].trip.to,9);
 step(210);
 assert.ok(p.x>cx+100&&p.x<cx+280);
 assert.equal(frames[0].actors[1].x,frames[1].actors[1].x);
 assert.equal(frames[1].round.transit,frames[0].round.transit);
 step(65);
 assert.ok(!p.trip);assert.equal(p.x,cx+8*48);assert.equal(p.y,cy-48);
 game.act(0,{type:'act',key:'use'});assert.ok(!p.trip);
 step(15);game.act(0,{type:'act',key:'use'});assert.ok(p.trip);
 step(260);assert.equal(p.x,cx);assert.ok(!p.trip);
 assert.equal(game.all[1].trip.to,9);
 step(270);assert.equal(game.all[1].x,cx-8*48);assert.ok(!game.all[1].trip);
 step(10);game.act(1,{type:'act',key:'use'});assert.ok(game.all[1].trip);
 game.act(1,{type:'act',key:'c'});assert.equal(game.all[1].trip.to,25);
 game.act(1,{type:'act',key:'use'});assert.ok(!game.all[1].trip)
 }else if(place===7){
 Object.assign(p,{x:cx-48,y:cy});move(0,-1);step(20);move(0,0);step(65);
 assert.ok(p.y<cy-4.5*48);assert.equal(p.deck,1);
 assert.equal(frames[1].actors[0].deck,1);
 assert.ok(frames[1].items.some(([,n])=>n>=35*23));
 p.x=cx;move(0,1);step(8);move(0,0);step(60);assert.ok(p.y>cy-1.5*48);assert.equal(p.deck,0)
 }else{
 Object.assign(p,{x:cx,y:cy});move(0,-1);step(42);
 assert.ok(p.y>cy-2*48);
 for(const dx of [-1,1]){
 Object.assign(p,{x:cx+dx*48,y:cy});move(0,-1);step(42);
 if(p.y<cy-3*48)break
 }
 assert.ok(p.y<cy-3*48);move(0,1);step(44);assert.ok(p.y>cy-48)
 }
 console.log('ok',place)
}
