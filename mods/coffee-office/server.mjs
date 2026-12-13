import {createServer} from 'node:http';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {homedir} from 'node:os';
import {delimiter,join} from 'node:path';
import {collect,forBrowser} from './agents.mjs';
import {readFile} from 'node:fs/promises';
import {createHmac,randomBytes} from 'node:crypto';
const run=promisify(execFile),port=17973;
const host='127.0.0.1:'+port,origin='http://'+host,secret=randomBytes(32);
process.env.PATH=[process.env.PATH,join(homedir(),'.local','bin')].filter(Boolean).join(delimiter);
const opts={timeout:3500,maxBuffer:2*1024*1024};
const json=async(cmd,...args)=>JSON.parse((await run(cmd,args,opts)).stdout);
const send=(res,code,body)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(body))};
let last=Date.now(),pending=null;
const idFor=(address,pane)=>createHmac('sha256',secret).update(address+'|'+pane).digest('hex').slice(0,30);
async function snapshot(){
 const [view,core]=await Promise.all([json('herdr-app','ls'),json('hc','ls','--json')]);
 return collect(view,core,idFor);
}
function readState(){
 if(!pending)pending=snapshot().finally(()=>pending=null);
 return pending;
}
import {pista} from './pistas.mjs';
import {actual,abrir,cerrar} from './movil.mjs';
const hints=new Map();
async function hint(t){
 const key=t.id+'-'+t.status,old=hints.get(key);
 if(old&&old.until>Date.now())return old.text;
 let text=pista(t.status,'');
 if(t.status==='working'||t.status==='blocked'){
   try{
    const current=await json('hc','read','--lines','0',t.address,'--json');
    text=pista(t.status,current.text);
   }catch{}
 }
 if(hints.size>160)hints.clear();
 hints.set(key,{until:Date.now()+3600,text});return text;
}
async function publicState(details){
 last=Date.now();
 return forBrowser(await readState(), details ? hint : null);
}
const server=createServer(async(req,res)=>{
 const fail=code=>send(res,code,{ok:false});
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; connect-src 'self' blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
 res.setHeader('Cross-Origin-Resource-Policy','same-origin');res.setHeader('Referrer-Policy','no-referrer');
 if(req.headers.host!==host || (req.headers.origin&&req.headers.origin!==origin))return fail(403);
 const site=req.headers['sec-fetch-site'];
 if(site&&site!=='same-origin'&&site!=='none')return fail(403);
 try{
   if(req.method==='GET'&&req.url==='/health')return send(res,200,{app:'coffee-office',version:'1.0.0'});
   if(req.method==='GET'&&req.url==='/'){
     last=Date.now();
     const html=await readFile(new URL('index.html',import.meta.url));
     res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end(html);
   }
   if(req.url==='/favicon.ico'){res.writeHead(204);return res.end()}
   if(req.headers['x-oficina']!=='herdr')return fail(403);
   if(req.method==='GET'&&req.url==='/estado'){
     return send(res,200,await publicState(req.headers['x-detalle']==='1'));
   }
   if(req.url==='/movil'&&req.method==='GET')return send(res,200,actual());
   if(req.method==='POST'&&req.headers.origin===origin){
     if(req.url==='/movil/abrir')return send(res,200,await abrir(()=>publicState(false)));
     if(req.url==='/movil/cerrar'){cerrar();return send(res,200,actual())}
   }
   if(req.method==='POST'&&req.url==='/enfocar'&&req.headers.origin===origin){
     const id=req.headers['x-puesto'];
     if(!/^[a-f0-9]{30}$/.test(id||''))return fail(400);
     const target=(await snapshot()).flatMap(s=>s.sessions).find(t=>t.id===id);
     if(!target)return fail(409);
     const action=await json('herdr-app','do','pane.focus',JSON.stringify({terminal:target.address}));
     if(!action.ok)return fail(409);
     for(let i=0;i<8;i++){
       const view=await json('herdr-app','status');
       if(view.focused_pane===target.pane){
         if(process.platform==='darwin')await run('/usr/bin/open',['-a','Herdr'],opts).catch(()=>{});
         return send(res,200,{ok:true});
       }
       await new Promise(next=>setTimeout(next,80));
     }
     return fail(409);
   }
   return fail(404);
 }catch{return fail(503)}
});
server.on('error',e=>{console.error(e.message);process.exit(1)});
server.listen(port,'127.0.0.1');
setInterval(()=>{if(Date.now()-last>60*60*1000)server.close(()=>process.exit(0))},60000).unref();
