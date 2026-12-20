const life=require('../life.js');
// Visits are ephemeral. Only the owner can open a room, with an explicit
// allow-list of mutual friends. No audio, positions or invitations are stored.
module.exports=function(db,send){
 const homes=new Map();
 const one=(s,...args)=>db.prepare(s).get(...args);
 function friends(a,b){
 return one('SELECT 1 FROM links WHERE accepted=1 AND ((a=? AND b=?) OR (a=? AND b=?))',a,b,b,a)&&
 !one('SELECT 1 FROM muted WHERE (src=? AND dst=?) OR (src=? AND dst=?)',a,b,b,a)
 }
 const visit=(ws,id,d)=>{
 const fail=msg=>{send(ws,{type:'error',msg});ws.close()};
 const user=id&&one('SELECT name,profile FROM users WHERE id=?',id);
 if(!user)return fail('Сначала войди в аккаунт');
 const owner=d.owner?one('SELECT id FROM users WHERE name=?',String(d.owner).trim().toLowerCase())?.id:id;
 let h=homes.get(owner);
 if(owner===id){
 if(h)return fail('Квартира уже открыта в другой вкладке');
 const {home,items,placed}=life.read(JSON.parse(user.profile));
 h={visitors:new Map(),allowed:new Set(),room:{home,items:items.filter(s=>s.startsWith('decor')),placed}};
 homes.set(id,h)
 }else if(!h||!h.allowed.has(id)||!friends(id,owner)||h.visitors.size>=5||h.visitors.has(id)||[...h.visitors.keys()].some(k=>one('SELECT 1 FROM muted WHERE (src=? AND dst=?) OR (src=? AND dst=?)',id,k,k,id)))return fail('Нужно приглашение друга в открытую квартиру');
 const p={ws,gear:life.loadout(life.read(JSON.parse(user.profile))),name:user.name,x:h.visitors.size*.47,z:.65,mic:false};
 h.visitors.set(id,p);
 const update=()=>{
 const people=[...h.visitors.values()].map(({name,x,z,mic,gear})=>({name,x,z,mic,gear}));
 for(const a of h.visitors.values())send(a.ws,{type:'people',people})
 };
 send(ws,{type:'flat',room:h.room,host:owner===id});update();
 ws.on('close',()=>{
 h.visitors.delete(id);
 if(owner===id){homes.delete(id);for(const a of h.visitors.values())a.ws.close()}
 else update()
 });
 let last=0;
 return m=>{
 if(homes.get(owner)!==h)return;
 if(m.type==='allow'&&id===owner){
 const other=one('SELECT id FROM users WHERE name=?',String(m.name).trim().toLowerCase())?.id;
 if(!other||!friends(id,other))return send(ws,{type:'note',msg:'Нужна взаимная дружба'});
 h.allowed.add(other);send(ws,{type:'note',msg:'Доступ открыт. Друг может ввести твой логин в разделе «В гости».'})
 }
 if(m.type==='walk'&&Number.isFinite(m.x)&&Number.isFinite(m.z)&&Math.abs(m.x)<=7&&Math.abs(m.z)<=3.1){p.x=m.x;p.z=m.z;update()}
 if(m.type==='mic'){p.mic=m.on===true;update()}
 if(m.type==='voice'&&p.mic&&typeof m.data==='string'&&m.data.length<=48000&&Date.now()-last>500&&/^[A-Za-z0-9+/=]+$/.test(m.data)){
 last=Date.now();
 for(const [k,a] of h.visitors)if(k!==id&&a.mic&&friends(k,id))send(a.ws,{type:'voice',name:p.name,data:m.data})
 }
 }
 }
 visit.invited=(owner,id)=>!!homes.get(owner)?.allowed.has(id)&&!!friends(owner,id);
 return visit
}
