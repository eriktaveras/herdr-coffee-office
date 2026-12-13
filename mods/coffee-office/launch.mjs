import {spawn, execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const url = 'http://127.0.0.1:17973/';
const dir = fileURLToPath(new URL('.',import.meta.url));
const mode = process.argv[2] || 'live';
const demo = mode === 'demo';
const target = demo ? new URL('index.html',import.meta.url).href :
  url + (mode === 'cocina' ? '#cocina' : '');
async function ready(){
  try {
    const r = await fetch(url+'health',{signal:AbortSignal.timeout(750), redirect:'error'});
    const data = await r.json();
    return data.app === 'coffee-office' && data.version === '1.0.0';
  } catch {return false}
}
if (Number(process.versions.node.split('.')[0]) < 20) {
  console.error('Coffee Office requiere Node.js 20+.'); process.exit(1);
}
if (!demo && !await ready()){
  const child = spawn(process.execPath,['server.mjs'],{cwd:dir,detached:true,stdio:'ignore'});
  child.unref();
  for(let i=0;i<36 && !await ready();i++){
    if (child.exitCode !== null) break;
    await new Promise(next => setTimeout(next,100));
  }
  if(!await ready()){
    console.error('No se pudo iniciar Coffee Office en 127.0.0.1:17973.'); process.exit(1);
  }
}
if (mode !== '--no-open'){
  const opener = {darwin:'open',win32:'explorer.exe'}[process.platform] || 'xdg-open';
  try {execFileSync(opener,[target],{stdio:'ignore',timeout:5000})}
  catch {console.error('Abre en el navegador '+target);process.exit(1)}
}
console.log(target);
