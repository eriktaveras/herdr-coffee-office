import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sample} from '../src/demo.mjs';
import {collect,forBrowser} from '../mods/coffee-office/agents.mjs';
import qr from '../mods/coffee-office/qr.cjs';
import {pista} from '../mods/coffee-office/pistas.mjs';
const desk=(n,status='idle',app='hermes')=>({terminal:'t'+n,pane:'p'+n,status,app,name:'private'});
const space=(machine,...terminals)=>({machine,tabs:[{terminals}]});
const core={machines:[{name:'Moon',state:'connected'}],terminals:Array.from({length:9},(_,i)=>({address:'t'+i,state:'live'}))};
const id=(_,pane)=>'id'+pane.slice(1);

test('no agents, one machine, or more than one floor',()=>{
  assert.deepEqual(collect({spaces:[]},core,id),[]);
  const rows=collect({spaces:[space(null,...core.terminals.map((_,i)=>desk(i)))]},core,id);
  assert.equal(rows.length,1);
  assert.equal(rows[0].sessions.length,9);
  assert.equal(rows[0].machine,'Local');
});
test('deduplicate mirrored terminals, skip closed panes, offline hosts and shells',()=>{
  const spaces=[space(null,desk(1),desk(1),desk(50),desk(3,'idle','')),space('Moon',desk(2,'working','codex')),space('Fog',desk(4))];
  const rows=collect({spaces},core,id);
  assert.deepEqual(rows.map(r=>r.sessions.length),[1,1,0]);
  assert.equal(rows[2].connected,false);
});
test('Hermes stays Hermes over a full turn and keeps its ID',()=>{
  for(const status of ['idle','working','blocked','working','done','idle']){
    const [group]=collect({spaces:[space('Moon',desk(1,status),desk(2,'working','codex'))]},core,id);
    assert.deepEqual(group.sessions.map(t=>[t.id,t.app]),[['id1','hermes'],['id2','codex']]);
  }
});
test('public state includes only machine, anonymous ID, app and state by default',async()=>{
  const rows=collect({spaces:[space(null,desk(2,'working'))]},core,id);
  assert.deepEqual(await forBrowser(rows),[{machine:'Local',connected:true,sessions:[{id:'id2',app:'hermes',status:'working'}]}]);
  const out=await forBrowser(rows,()=>pista('working','Running pytest private.py'));
  assert.equal(out[0].sessions[0].hint,'Pruebas');
});
test('the packaged QR generator is standalone',()=>{
  assert.match(qr('example'),/^data:image\/svg\+xml;base64,/);
});
test('simulation has six fictional agents and changes state',async()=>{
  assert.equal(sample(0).length,6);
  assert.equal(sample(26000)[1].sessions[0].status,'blocked');
  assert.equal(sample(52000)[1].sessions[0].status,'working');
});
