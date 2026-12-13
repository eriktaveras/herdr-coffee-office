// From an extracted release or checkout. Refuse to replace existing installations.
import {execFileSync} from 'node:child_process';
import {homedir} from 'node:os';
import {join,resolve,delimiter} from 'node:path';
import {fileURLToPath} from 'node:url';
import {mkdir,copyFile,mkdtemp,rm,rename,lstat} from 'node:fs/promises';

const root = resolve(process.env.HERDR_APP_HOME || join(homedir(),'.config','herdr-app'));
const parent = join(root,'mods'), dest = join(parent,'coffee-office');
const source = fileURLToPath(new URL('./mods/coffee-office/',import.meta.url));
const files = ['mod.json','main.js','cover.png','launch.mjs','index.html','server.mjs',
  'agents.mjs','pistas.mjs','movil.mjs','qr.cjs','LICENSE','THIRD_PARTY.txt'];
async function free(){
  try {await lstat(dest)} catch(e) {if (e.code==='ENOENT') return; throw e}
  throw Error('Already installed. No files replaced. / Ya existe '+dest);
}
async function install(){
  if(Number(process.versions.node.split('.')[0])<20) throw Error('Node.js 20+ required');
  await free();
  process.env.PATH=[process.env.PATH,join(homedir(),'.local','bin')].filter(Boolean).join(delimiter);
  for(const bin of ['herdr-app','hc']) execFileSync(bin,['--version'],{stdio:'inherit'});
  await mkdir(root,{recursive:true});
  const tmp=await mkdtemp(join(root,'.coffee-install-'));
  try{
    const stage=join(tmp,'coffee-office');
    await mkdir(stage);
    for(const file of files) await copyFile(join(source,file),join(stage,file));
    execFileSync('herdr-app',['check',stage],{stdio:'inherit'});
    await mkdir(parent,{recursive:true});
    await free();
    await rename(stage,dest);
  }finally{await rm(tmp,{recursive:true,force:true})}
  console.log('Installed / Instalado',dest);
  console.log('Herdr → Command palette / Paleta de comandos → Coffee Office');
}
install().catch(e=>{console.error(e.message);process.exitCode=1});
