import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {mkdtemp,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,delimiter} from 'node:path';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {fileURLToPath} from 'node:url';

// Exercise an isolated copy on an ephemeral port. All Herdr commands use fixtures.
test('live bridge, opt-in hints and terminal focus', {skip:process.platform==='win32',timeout:15000}, async t=>{
  const mod=fileURLToPath(new URL('../mods/coffee-office/',import.meta.url));
  const dir=await mkdtemp(join(tmpdir(),'coffee-fixture-'));
  t.after(()=>rm(dir,{recursive:true,force:true}));
  const server=(await readFile(join(mod,'server.mjs'),'utf8'))
    .replace("if(process.platform==='darwin')","if(false)")
    .replace('port=17973','port=0')
    .replace("const host='127.0.0.1:'+port,origin='http://'+host,secret=randomBytes(32);","let host,origin;const secret=randomBytes(32);")
    .replace("server.listen(port,'127.0.0.1');", "server.listen(port,'127.0.0.1',()=>{host='127.0.0.1:'+server.address().port;origin='http://'+host;console.log(origin)});");
  await writeFile(join(dir,'server.mjs'),server);
  for(const file of ['agents.mjs','pistas.mjs','movil.mjs','qr.cjs']){
    await writeFile(join(dir,file),await readFile(join(mod,file)));
  }
  const fake=`#!/usr/bin/env node
const fs=require('node:fs'),cmd=process.argv[2];
fs.appendFileSync('calls',cmd+'\\n');
const answers={
  ls:process.argv[1].endsWith('/hc') ? {machines:[],terminals:[{address:'t2',state:'live'}]} :
    {spaces:[{tabs:[{terminals:[{terminal:'t2',pane:'p2',app:'codex',status:'working'}]}]}]},
  read:{text:'Running pytest private.py'},do:{ok:true},status:{focused_pane:'p2'}
};
console.log(JSON.stringify(answers[cmd]));`;
  for(const bin of ['herdr-app','hc'])await writeFile(join(dir,bin),fake,{mode:0o755});
  const child=spawn(process.execPath,['server.mjs'],{cwd:dir,env:{...process.env,PATH:dir+delimiter+process.env.PATH}});
  t.after(()=>child.kill());
  const [buf]=await once(child.stdout,'data');
  const origin=buf.toString().trim(),headers={'X-Oficina':'herdr'};
  const list=async h=>(await fetch(origin+'/estado',{headers:{...headers,...h}})).json();
  const [{sessions:[agent]}]=await list();
  assert.deepEqual(Object.keys(agent),['id','app','status']);
  assert.equal((await readFile(join(dir,'calls'),'utf8')).includes('read'),false);
  const detailed=await list({'X-Detalle':'1'});
  assert.equal(detailed[0].sessions[0].hint,'Pruebas');
  assert.equal(JSON.stringify(detailed).includes('private.py'),false);
  assert.deepEqual(await (await fetch(origin+'/movil',{headers})).json(),{until:0});
  const result=await fetch(origin+'/enfocar',{method:'POST',headers:{...headers,origin,'X-Puesto':agent.id}});
  assert.equal(result.status,200);
  assert.match(await readFile(join(dir,'calls'),'utf8'),/do\nstatus/);
});
