const http=require('node:http');
const express=require('express');

const app=express();
const srv=http.createServer(app);
app.use((req,res,next)=>{
 res.set({'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','Cache-Control':'no-cache'});
 next()
});
require('./accounts.cjs')(app,srv);
app.disable('x-powered-by');
for(const name of ['basis_transcoder.js','basis_transcoder.wasm','road.ktx2','stone.ktx2','brick.ktx2']){
 app.get('/basis75/'+name,(_,res)=>res.sendFile(require('node:path').resolve(__dirname,'..','basis75',name)))
}
for(const file of ['index.html','world.min.js','physics70.min.js','Three-LICENSE.txt','play.js','career.js','life.js','district.js','interface.js','phone.js','accounts.js','city.js']){
 app.get(file==='index.html'?['/','/index.html']:'/'+file,(_,res)=>res.sendFile(require('node:path').resolve(__dirname,'..',file)));
}

app.get('/health',(_,res)=>res.send('ok'));
srv.listen(16742,process.env.KAZAKI_BIND||'127.0.0.1');
module.exports=srv;
