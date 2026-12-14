const http=require('node:http');
const express=require('express');

const app=express();
const srv=http.createServer(app);
require('./rooms.cjs')(srv);
app.disable('x-powered-by');
for(const file of ['index.html','world.min.js','Three-LICENSE.txt','play.js']){
 app.get(file==='index.html'?['/','/index.html']:'/'+file,(_,res)=>res.sendFile(require('node:path').resolve(__dirname,'..',file)));
}

app.get('/health',(_,res)=>res.send('ok'));
srv.listen(16742,process.env.KAZAKI_BIND||'127.0.0.1');
module.exports=srv;
