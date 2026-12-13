import {createServer} from 'node:http';
import {randomBytes} from 'node:crypto';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {readFile} from 'node:fs/promises';
import qr from './qr.cjs';
const run=promisify(execFile);
let mobile=null,busy=false;
export function cerrar(){
 const s=mobile;mobile=null;
 if(s){clearTimeout(s.timer);s.http.close();s.http.closeAllConnections()}
}
export function actual(){return mobile?{qr:mobile.qr,until:mobile.until}:{until:0}}
export async function abrir(state){
 if(mobile)return actual();
 if(busy)throw Error();busy=true;
 try{
  const args=['ip','-4'], options={timeout:2500};
  const cli=await run('tailscale',args,options).catch(e=>{
   if(process.platform!=='darwin'||e.code!=='ENOENT')throw e;
   return run('/Applications/Tailscale.app/Contents/MacOS/Tailscale',args,options);
  });
  const ip=cli.stdout.trim().split('\n')[0];
  if(!/^100\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(ip)||Number(ip.split('.')[1])<64||Number(ip.split('.')[1])>127)throw Error();
  const token=randomBytes(24).toString('hex'),host=ip+':17974',origin='http://'+host,until=Date.now()+30*60000;
  const code=qr(origin+'/#vista='+token);
  const http=createServer(async(req,res)=>{
   const deny=()=>{res.writeHead(403);res.end()};
   res.setHeader('Cache-Control','no-store');res.setHeader('Referrer-Policy','no-referrer');
   res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Cross-Origin-Resource-Policy','same-origin');
   res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; connect-src 'self' blob:; frame-ancestors 'none'; form-action 'none'; base-uri 'none'");
   if(!mobile||mobile.http!==http||Date.now()>=until||req.headers.host!==host||req.method!=='GET'||(req.headers.origin&&req.headers.origin!==origin))return deny();
   try{
    if(req.url==='/'){
     const data=await readFile(new URL('./index.html',import.meta.url));
     res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end(data);
    }
    if(req.url==='/estado'&&req.headers['x-vista']===token){
     const data=await state();res.writeHead(200,{'Content-Type':'application/json'});return res.end(JSON.stringify(data))
    }
    return deny()
   }catch{res.writeHead(503);res.end()}
  });
  await new Promise((ok,fail)=>{http.once('error',fail);http.listen(17974,ip,ok)});
  mobile={http,qr:code,until,timer:setTimeout(cerrar,30*60000)};return actual()
 }finally{busy=false}
}
