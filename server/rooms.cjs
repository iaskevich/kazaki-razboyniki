const {WebSocketServer}=require('ws');
const {randomBytes}=require('crypto');
module.exports=function(srv,identify,db){
 const rooms=new Map(),wss=new WebSocketServer({server:srv,path:'/party',maxPayload:65536,perMessageDeflate:false});
 const send=(ws,obj)=>{if(ws?.readyState===1&&ws.bufferedAmount<262144)ws.send(JSON.stringify(obj))};
 const sessions=new Map(),recent=new Map();
 rooms.recent=recent;
 const muted=()=>db.prepare('SELECT 1 FROM muted WHERE (src=? AND dst=?) OR (src=? AND dst=?)');
 const blocked=(a,b)=>a&&b&&muted().get(a,b,b,a);
 const visit=require('./homes.cjs')(db,send);
 rooms.invited=visit.invited;
 rooms.town=require('./town.cjs')(db,srv,send);
 const private129=require('./party.cjs')(srv,rooms,send,blocked,recent);
 wss.on('connection',(ws,req)=>{
  if(wss.clients.size>140||!['https://kazaki-razboiniki.com','https://www.kazaki-razboiniki.com','https://iaskevich.github.io','http://127.0.0.1:16742','http://localhost:16742'].includes(req.headers.origin))return ws.close(1008);
  let party,link,flat,town,room,id,rate=0,last=Date.now();
  ws.alive=true;ws.on('pong',()=>ws.alive=true);ws.on('error',()=>ws.terminate());
  const deadline=setTimeout(()=>{if(!party&&!room&&!town&&!flat)ws.close()},10000);
  ws.on('message',raw=>{
   if(Date.now()-last>=1000){last=Date.now();rate=0}
   if(++rate>(id===0?420:70))return ws.close(1008);
   try{
    const m=JSON.parse(raw);
    if(link&&link.ws!==ws)return;
    if(party){party(m);return}
    if(!room&&!town&&!flat&&m.v===129&&['join','resume'].includes(m.type)){
     party=private129(ws,identify(req),m);return
    }
    if(flat){flat(m);return}
    if(!room&&!town&&m.type==='visit'){flat=visit(ws,identify(req),m);return}
    if(town){if(raw.length<1024)town(m);return}
    if(!room&&m.type==='arena'){town=rooms.town.join(ws,identify(req),m);if(!town)ws.close();return}
    if(!room){
     if(m.type==='resume'){
      const old=sessions.get(m.token);
      if(!old||old.exit||!rooms.has(old.room.code)||old.uid!==identify(req)){send(ws,{type:'expired'});return ws.close()}
      link=old;id=link.id;room=link.room;clearTimeout(link.timer);
      const stale=link.ws;link.ws=ws;ws.link=link;stale.terminate();
      if(id)room.clients.set(id,ws);else room.host=ws;
      send(ws,{type:'resumed'});
      for(const data of link.queue)send(ws,data);
      link.queue.length=0;return
     }
     if(m.type!=='join')return ws.close();
     if(!m.code){
      if(rooms.size>=40)return ws.close();
      const code='kr8-'+randomBytes(12).toString('hex');
      room={code,owner:identify(req),host:ws,clients:new Map(),seq:0};rooms.set(code,room);id=0;send(ws,{type:'host',code});
     }else{
      const r=rooms.get(m.code);
      if(!r?.clients||r.clients.size>=9||blocked(r.owner,identify(req))){send(ws,{type:'busy'});return ws.close()}
      room=r;id=++room.seq;room.clients.set(id,ws);
      send(ws,{type:'guest'});send(room.host,{type:'joined',id})
     }
     const token=randomBytes(24).toString('hex'),uid=identify(req);
     link=ws.link={ws,room,id,token,uid,resume:m.resume===true,queue:[]};
     sessions.set(token,link);send(ws,{type:'session',token});
    }else if(m.type==='leave'){link.exit=true;ws.close()}
    else if(m.type==='voice'&&raw.length<22500){
     if(typeof m.audio!=='string'||Date.now()-(link.lastVoice||0)<390||!/^data:audio\/(webm|mp4|ogg)(;codecs=[a-z0-9.,-]+)?;base64,[a-zA-Z0-9+/=]+$/i.test(m.audio))return;
     link.lastVoice=Date.now();
     for(const other of [room.host,...room.clients.values()])if(other!==ws&&other.link?.listen&&!blocked(link.uid,other.link.uid))send(other,{type:'audio',audio:m.audio})
    }else if(m.type==='listen')link.listen=m.on===true;
    else if(!id){
     if(m.type==='kick'){const v=room.clients.get(m.id);if(v){v.link.exit=true;v.close(4003)}}
     else if(m.type==='data'){
      const target=room.clients.get(m.id);
      if(!target)return;
      if(m.body?.type==='begin'&&target.link?.uid){
       for(const a of [room.host,target])if(a.link.uid){
        const uid=a.link.uid,ids=[room.host,...room.clients.values()].map(x=>x.link.uid).filter(x=>x&&x!==uid);
        recent.set(uid,[...new Set([...ids,...recent.get(uid)||[]])].slice(0,10))
       }
      }
      const packet={type:'data',body:m.body};
      if(target.readyState!==1&&['lobby','begin','end'].includes(m.body?.type)){
       const queue=target.link.queue;if(queue.length>=8)queue.shift();queue.push(packet)
      }else send(target,packet)
     }
    }else if(raw.length<1250&&m.type==='data')send(room.host,{type:'data',id,body:m.body})
   }catch{ws.close(1008)}
  });
  ws.on('close',()=>{
   clearTimeout(deadline);if(!room)return;
   if(!link||link.ws!==ws)return;
   function release(){
    if(link.ws!==ws||!sessions.delete(link.token))return;
    if(!id){
     rooms.delete(room.code);
     for(const guest of room.clients.values()){sessions.delete(guest.link.token);guest.close(4003)}
    }else{room.clients.delete(id);send(room.host,{type:'left',id})}
   }
   if(link.exit||!link.resume)release();else link.timer=setTimeout(release,20000).unref()
  })
 });
 const ping=setInterval(()=>{for(const ws of wss.clients){if(!ws.alive)ws.terminate();else{ws.alive=false;ws.ping()}}},25000);ping.unref();
 wss.on('close',()=>clearInterval(ping));
 return rooms
}
