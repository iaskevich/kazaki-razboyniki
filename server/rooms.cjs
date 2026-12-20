const {WebSocketServer}=require('ws');
const {randomBytes}=require('crypto');
module.exports=function(srv,identify,db){
 const rooms=new Map(),wss=new WebSocketServer({server:srv,path:'/party',maxPayload:65536,perMessageDeflate:false});
 const send=(ws,obj)=>{if(ws?.readyState===1&&ws.bufferedAmount<262144)ws.send(JSON.stringify(obj))};
 const visit=require('./homes.cjs')(db,send);
 rooms.invited=visit.invited;
 rooms.town=require('./town.cjs')(db,srv,send);
 wss.on('connection',(ws,req)=>{
  if(wss.clients.size>140||!['https://kazaki-razboiniki.com','https://www.kazaki-razboiniki.com','https://iaskevich.github.io','http://127.0.0.1:16742','http://localhost:16742'].includes(req.headers.origin))return ws.close(1008);
  let flat,town,room,id,rate=0,last=Date.now();
  ws.alive=true;ws.on('pong',()=>ws.alive=true);ws.on('error',()=>ws.terminate());
  const deadline=setTimeout(()=>{if(!room&&!town&&!flat)ws.close()},10000);
  ws.on('message',raw=>{
   if(Date.now()-last>=1000){last=Date.now();rate=0}
   if(++rate>(id===0?420:70))return ws.close(1008);
   try{
    const m=JSON.parse(raw);
    if(flat){flat(m);return}
    if(!room&&!town&&m.type==='visit'){flat=visit(ws,identify(req),m);return}
    if(town){if(raw.length<1024)town(m);return}
    if(!room&&m.type==='arena'){town=rooms.town.join(ws,identify(req),m);if(!town)ws.close();return}
    if(!room){
     if(m.type!=='join')return ws.close();
     if(!m.code){
      if(rooms.size>=40)return ws.close();
      const code='kr8-'+randomBytes(12).toString('hex');
      room={code,owner:identify(req),host:ws,clients:new Map(),seq:0};rooms.set(code,room);id=0;send(ws,{type:'host',code});
     }else{
      const r=rooms.get(m.code);
      if(!r||r.clients.size>=9){send(ws,{type:'busy'});return ws.close()}
      room=r;id=++room.seq;room.clients.set(id,ws);
      send(ws,{type:'guest'});send(room.host,{type:'joined',id})
     }
    }else if(!id){
     if(m.type==='kick')room.clients.get(m.id)?.close();
     else if(m.type==='data')send(room.clients.get(m.id),{type:'data',body:m.body});
    }else if(raw.length<1250&&m.type==='data')send(room.host,{type:'data',id,body:m.body})
   }catch{ws.close(1008)}
  });
  ws.on('close',()=>{
   clearTimeout(deadline);if(!room)return;
   if(!id){rooms.delete(room.code);for(const guest of room.clients.values())guest.close()}
   else{room.clients.delete(id);send(room.host,{type:'left',id})}
  })
 });
 const ping=setInterval(()=>{for(const ws of wss.clients){if(!ws.alive)ws.terminate();else{ws.alive=false;ws.ping()}}},25000);ping.unref();
 wss.on('close',()=>clearInterval(ping));
 return rooms
}
