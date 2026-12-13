const http=require('node:http');
const express=require('express');
const {ExpressPeerServer}=require('peer');
const app=express();
const srv=http.createServer(app);
const signal=ExpressPeerServer(srv,{path:'/',allow_discovery:false,concurrent_limit:50,proxied:'loopback'});
app.disable('x-powered-by');
for(const file of ['index.html','world.min.js','Three-LICENSE.txt','peerjs.min.js','PeerJS-LICENSE.txt']){
 app.get(file==='index.html'?['/','/index.html']:'/'+file,(_,res)=>res.sendFile(require('node:path').resolve(__dirname,'..',file)));
}
app.use('/kazaki-signal',signal);
app.get('/health',(_,res)=>res.send('ok'));
srv.listen(16742,process.env.KAZAKI_BIND||'127.0.0.1');
module.exports=srv;
