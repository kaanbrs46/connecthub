import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {MessageStore,ROOMS,validateRoom,validateName} from './store.js';
const PUBLIC=fileURLToPath(new URL('../public/',import.meta.url));
const files={'/':['index.html','text/html; charset=utf-8'],'/app.js':['app.js','text/javascript; charset=utf-8'],'/style.css':['style.css','text/css; charset=utf-8']};
const json=(res,status,body)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(body));};
async function body(req){let chunks=[],size=0;for await(const c of req){size+=c.length;if(size>4096){const e=new Error('Request too large');e.status=413;throw e;}chunks.push(c);}try{return JSON.parse(Buffer.concat(chunks).toString());}catch{throw new Error('Invalid JSON');}}
export function createServer({store=new MessageStore(process.env.CHAT_DB||'data/messages.json')}={}){
 const streams=new Map(ROOMS.map(r=>[r,new Set()]));
 const send=(res,type,data)=>{if(!res.destroyed){if(!res.write(`event: ${type}\ndata: ${JSON.stringify(data)}\n\n`))res.destroy();}};
 const broadcast=(room,type,data)=>{for(const s of streams.get(room))send(s.res,type,data);};
 const presence=room=>broadcast(room,'presence',[...new Set([...streams.get(room)].map(s=>s.name))]);
 return http.createServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Content-Security-Policy',"default-src 'self'; object-src 'none'; frame-ancestors 'none'");
  try{
   const url=new URL(req.url,'http://localhost');const room=url.searchParams.get('room')||'general';
   if(req.method==='GET'&&Object.hasOwn(files,url.pathname)){const [file,type]=files[url.pathname];res.writeHead(200,{'Content-Type':type});return res.end(await readFile(join(PUBLIC,file)));}
   if(req.method==='GET'&&url.pathname==='/api/rooms')return json(res,200,ROOMS);
   if(req.method==='GET'&&url.pathname==='/api/messages')return json(res,200,store.list(room));
   if(req.method==='GET'&&url.pathname==='/api/events'){
    validateRoom(room);const name=validateName(url.searchParams.get('name'));const set=streams.get(room);if(set.size>=100)return json(res,503,{error:'Room is full'});
    res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache, no-transform','Connection':'keep-alive','X-Accel-Buffering':'no'});res.flushHeaders();const sub={name,res};set.add(sub);send(res,'history',store.list(room));presence(room);
    const timer=setInterval(()=>{if(!res.write(': heartbeat\n\n'))res.destroy();},20000);timer.unref();res.on('close',()=>{clearInterval(timer);set.delete(sub);presence(room);});return;
   }
   if(req.method==='POST'&&url.pathname==='/api/messages'){
    if(!req.headers['content-type']?.startsWith('application/json'))return json(res,415,{error:'Use JSON'});
    const input=await body(req);if(!input||typeof input!=='object')throw new Error('Invalid body');const msg=store.add(input.room,input.name,input.text);broadcast(msg.room,'message',msg);return json(res,201,msg);
   }
   return json(res,404,{error:'Not found'});
  }catch(e){if(!res.headersSent)json(res,e.status||400,{error:e.message});else res.destroy();}
 });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const port=Number(process.env.PORT||3000);createServer().listen(port,process.env.HOST||'127.0.0.1',()=>console.log(`ConnectHub listening on port ${port}`));}
