import {sample} from './demo.mjs';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {preparar,retrato,perfiles,tipo,icon,personaje,detalles} from './personajes.js';
import {galeria} from './galeria.js';
import {sip} from './cafe.js';
import {escenario,efectos,fondo,fondos,V} from './escenario.js';
import {enter,relocate,pose} from './movement.js';
import {center,eye,frame} from './studio.js';
const $=id=>document.getElementById(id),room=$('room'),list=$('list'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const demo=location.protocol==='file:',started=Date.now();
const dict={idle:['En pausa','#b5becf'],working:['Trabajando','#34deb7'],done:['Terminó','#7bbcff'],blocked:['Te necesita','#ffb04a']};
const accents=['#55dfcd','#a694ff','#ffbe65','#77baff','#ff946e','#fed362'];
const sessions=new Map(),rigs=new Map(),stage=[],seen=new Map();
let render,scene,controls,camera,light,sun,anim=null,dirty=true,width,height,current='',page=0,themeIndex=0;
let online=false,first=true,signature='',loading=false,jumping=false,notice,offline=[],muted=true,ctx,hiddenAt=0,lastPoll=0;
const num=n=>String(n).padStart(2,'0');
const title=app=>perfiles[tipo(app)]?.nombre||app;
const sorted=()=>[...sessions.values()].sort((a,b)=>a.slot-b.slot);
const help=()=>sorted().filter(a=>a.status==='blocked').sort((a,b)=>a.since-b.since);
const el=(name,cls='',text='')=>{const e=document.createElement(name);e.className=cls;e.textContent=text;return e};
const address=a=>a.name+' · '+title(a.app)+' · '+num(a.slot+1);
const mobile=location.port==='17974',feed=[];
let key='',details=false,filter='all',preset='',until=0;
if(mobile){
 key=location.hash.slice(7);if(!/^[0-9a-f]{48}$/.test(key))key='';
 try{if(key){sessionStorage.setItem('hqview',key);history.replaceState(null,'',location.pathname)}else key=sessionStorage.getItem('hqview')||''}catch{}
 $('mode').textContent='Solo lectura';$('phone').hidden=true;
}
const readOnly=mobile||demo;
if(readOnly){
 $('phone').hidden=true;
 const button=$('pistas');
 button.previousElementSibling.hidden=button.nextElementSibling.hidden=button.hidden=true;
 if(demo)$('mode').textContent='Demo · Agentes ficticios';
}else try{details=localStorage.getItem('hq-details')==='on'}catch{}
function label(a){return details&&a.hint?a.hint:dict[a.status][0]}
function prefs(){
 $('pistas').textContent=details?'Indicios activos':'Indicios desactivados';
 $('pistas').setAttribute('aria-pressed',String(details));
}
prefs();$('pistas').onclick=()=>{details=!details;prefs();try{localStorage.setItem('hq-details',details?'on':'off')}catch{}signature='';draw();poll()};
function eventEntry(a,text){
 feed.unshift({id:a.id,name:address(a),text,time:new Date().toLocaleTimeString('es-ES',{hour12:false})});feed.length=Math.min(60,feed.length);
}
function timeline(){
 const list=$('timeline');list.replaceChildren();
 for(const f of feed){
  const row=el('button');row.append(el('strong','',f.name),el('time','',f.time),el('span','',f.text));row.disabled=!sessions.has(f.id);
  row.onclick=()=>{$('events').close();focus(f.id)};list.append(row);
 }
 if(!feed.length)list.append(el('p','','Sin cambios de estado.'));
}
for(const d of document.querySelectorAll('.panel')){
 d.querySelector('.x').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d)d.close()})
}
$('opciones').onclick=()=>$('settings').showModal();
$('historial').onclick=()=>{timeline();$('events').showModal()};
async function pairing(action=''){
 const btn=$('pair');btn.disabled=true;
 try{
  const r=await fetch('/movil'+action,{method:action?'POST':'GET',headers:{'X-Oficina':'herdr'},signal:AbortSignal.timeout(5000)});
  if(!r.ok)throw Error();
  const d=await r.json();until=d.until;
  $('qr').hidden=!until;if(until)$('qr').src=d.qr;else $('qr').removeAttribute('src');
  $('pairtext').textContent=until?'Escanea con el celular. Expira a las '+new Date(until).toLocaleTimeString('es-ES')+'.':'El acceso está desactivado.';
  btn.textContent=until?'Desactivar ahora':'Crear QR temporal';
 }catch{$('pairtext').textContent='Comprueba que Tailscale esté conectado en el equipo local.'}
 finally{btn.disabled=false}
}
$('phone').onclick=()=>{$('mobile').showModal();pairing()};
$('pair').onclick=()=>pairing(until>Date.now()?'/cerrar':'/abrir');
for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>{
 filter=b.dataset.mode;document.querySelectorAll('[data-mode]').forEach(x=>x.classList.toggle('picked',x===b));draw()
};
function hover(a,v){
 a.hovered=v;a.tag?.classList.toggle('hovered',v);dirty=true;
}
let skyChoice=3,sky=1,compact=0,query='',wide=false;
const activeCafe=a=>['idle','done'].includes(a?.status);
const onBreak=a=>Boolean(a&&a.coffeeUntil>Date.now()&&activeCafe(a));
const usedStools=()=>new Set(stage.filter(onBreak).map(a=>a.stool));
function coffeeSeat(a,manual){
 if(!a||!activeCafe(a)||onBreak(a))return false;
 const used=usedStools(),index=[0,1,2].find(i=>!used.has(i));
 if(index==null)return false;
 a.stool=index;a.coffeeUntil=Date.now()+46000;a.nextCoffee=Date.now()+164000;
 if(manual)eventEntry(a,'Pausa visual en la cocina');
 return true;
}
function moveAgents(now){
 let change=false;
 for(const a of stage){
  if(a.coffeeUntil&&(!activeCafe(a)||now>=a.coffeeUntil)){a.coffeeUntil=0;change=true}
  if(a.status==='idle'&&!a.coffeeUntil&&now>=a.nextCoffee){
    if(coffeeSeat(a,false))change=true;else a.nextCoffee=now+8000;
  }
  const dest=onBreak(a)?'cafe':a.status==='idle'&&now-a.since>=20000?'sofa':'desk';
  if(a.zone!==dest){relocate(a,dest,reduced);dirty=true;change=true}
 }
 return change;
}
function coffeeUI(){
 const a=sessions.get(current),count=usedStools().size;
 const button=$('coffee');
 button.hidden=!scene||(!current&&preset!=='kitchen');
 const text=onBreak(a)?'Volver del café':a?'Invitar a café':'Pausa para café';
 button.querySelector('span').textContent=text;
 button.disabled=a?(!activeCafe(a)||(!onBreak(a)&&count===3)):count===3||!stage.some(v=>activeCafe(v)&&!onBreak(v));
 button.title=button.disabled?'La pausa está disponible para agentes libres y con sitio en la barra':'Solo cambia la animación de la oficina';
 if(preset==='kitchen')$('hint').textContent=count+(innerWidth<=810?'/3 · ':' de 3 sitios ocupados · ')+(button.disabled&&count<3?'Sin agentes libres':count===3&&innerWidth<=810?'Barra llena':'Pausa visual');
}
$('coffee').onclick=()=>{
 const a=sessions.get(current);
 if(a&&onBreak(a)){a.coffeeUntil=0;a.nextCoffee=Date.now()+128000}
 else{
  const seats=(a?[a]:stage).filter(v=>coffeeSeat(v,true));
  if(!seats.length)return;
  message(seats.length===1?title(seats[0].app)+' va por café':seats.length+' agentes van por café');
 }
 moveAgents(Date.now());draw();
};
function daypart(){
 const hr=new Date().getHours();return hr<6||hr>=20?0:hr<17?2:1
}
function setSky(k){
 skyChoice=k;sky=k===3?daypart():k;
 document.body.dataset.sky=sky;
 $('skySelect').value=String(k);
 for(const b of document.querySelectorAll('[data-sky]'))b.setAttribute('aria-pressed',String(Number(b.dataset.sky)===k));
 try{localStorage.setItem('hq-sky',String(k))}catch{}
 $('fallback').src=fondos[sky];dirty=true;
 if(sun){sun.intensity=[1.25,2.03,2.43][sky];sun.color.set([0xd6e4ff,0xffddaf,0xfff4e5][sky]);light.intensity=[1.39,1.77,2.1][sky]}
}
function sizeView(){
 wide=!wide;document.body.classList.toggle('wide',wide);
 $('wide').setAttribute('aria-pressed',String(wide));$('wide').title=wide?'Mostrar equipo · F':'Ampliar oficina · F';dirty=true;
}
function changeLabels(){
 compact=(compact+1)%3;document.body.dataset.labels=compact;
 $('labels').setAttribute('aria-pressed',String(compact!==0));
 message(['Etiquetas completas','Solo números de puesto','Solo solicitudes de ayuda'][compact]);dirty=true;
}
function next(step,waiting=false){
 const arr=waiting?help():sorted();
 if(!arr.length){message('No hay solicitudes en espera');return}
 const index=arr.findIndex(a=>a.id===current);
 focus(arr[index<0?(step>0?0:arr.length-1):(index+step+arr.length)%arr.length].id)
}
function openSearch(show=true){
 $('searchBar').hidden=!show;
 if(show){
  if(wide)sizeView();
  $('query').focus();
  if(innerWidth<=810)$('searchBar').scrollIntoView({block:'center'})
 }else{$('query').value=query='';draw()}
}
function fits(a){return !query||[address(a),label(a),a.app,dict[a.status][0]].join(' ').toLowerCase().includes(query)}
$('searchBtn').onclick=()=>openSearch($('searchBar').hidden);
$('clear').onclick=()=>openSearch(false);
$('query').oninput=e=>{query=e.target.value.trim().toLowerCase();draw()};
$('query').onkeydown=e=>{if(e.key==='Enter'){
 const a=sorted().find(a=>fits(a)&&(filter==='all'||a.status===filter));if(a){e.target.blur();focus(a.id)}
}};
$('keys').onclick=()=>$('shortcuts').showModal();
$('labels').onclick=changeLabels;$('wide').onclick=sizeView;
$('lastAgent').onclick=()=>next(-1);$('nextAgent').onclick=()=>next(1);
$('alertJump').onclick=()=>next(1,true);
$('homeZoom').onclick=()=>focus(current,preset);
$('followAction').onclick=()=>readOnly?focus(''):jump(current);
$('skySelect').onchange=e=>setSky(Number(e.target.value));
for(const b of document.querySelectorAll('[data-sky]'))b.onclick=()=>setSky(Number(b.dataset.sky));
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||document.querySelector('dialog[open]'))return;
 if(e.key==='Escape'){
  if(!$('searchBar').hidden)openSearch(false);
  else if(wide&&!current&&!preset)sizeView();else focus('');
  return
 }
 if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
 if(/^[1-6]$/.test(e.key)){const a=stage.find(v=>v.seat===Number(e.key)-1);if(a)focus(a.id);return}
 const fn=({'/':()=>openSearch(true),'?':()=>$('keys').click(),f:sizeView,l:changeLabels,j:()=>next(1,true),arrowleft:()=>next(-1),arrowright:()=>next(1)})[e.key.toLowerCase()];
 if(fn){e.preventDefault();fn()}
});

function message(str){$('notice').textContent=str;clearTimeout(notice);notice=setTimeout(()=>$('notice').textContent='',3600)}
function sound(){
 if(muted||!ctx)return;
 for(const [i,note] of [587.33,880].entries()){
  const o=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime+.15*i;
  o.frequency.value=note;o.connect(v);v.connect(ctx.destination);
  v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.054,t+.024);v.gain.exponentialRampToValueAtTime(.0001,t+.51);
  o.start(t);o.stop(t+.55);
 }
}
$('audio').onclick=async()=>{
 try{
  ctx??=new AudioContext();await ctx.resume();muted=!muted;
  $('audio').setAttribute('aria-pressed',String(!muted));$('audio').textContent=muted?'Sonido apagado':'Sonido activo';
  sound();
 }catch{message('Este navegador no permite reproducir avisos.')}
};
async function jump(id){
 const a=sessions.get(id);
 if(!a||jumping||!online)return;
 if(readOnly){focus(id);return}
 jumping=true;message('Abriendo '+address(a)+'…');
 try{
  const r=await fetch('/enfocar',{method:'POST',headers:{'X-Oficina':'herdr','X-Puesto':id},signal:AbortSignal.timeout(6500)});
  if(!r.ok)throw Error();
  message('En Herdr · '+address(a));
 }catch{message('La terminal cambió o ya no está disponible. Actualizando…')}
 finally{jumping=false;poll()}
}
function updateTimes(){
 const now=Date.now();
 if(until&&now>=until&&$('mobile').open)pairing();
 document.querySelectorAll('[data-since]').forEach(e=>{
  const seconds=Math.max(0,Math.floor((now-Number(e.dataset.since))/1000));
  e.textContent=(seconds<60?seconds+' s':seconds<3600?Math.floor(seconds/60)+' min':Math.floor(seconds/3600)+' h '+Math.floor(seconds/60)%60+' min');
 });
 if(skyChoice===3&&sky!==daypart())setSky(3);
 if(online&&moveAgents(now))draw();
}
function draw(){
 const pending=help(),all=sorted(),pages=Math.max(1,...all.map(a=>Math.floor(a.slot/6)+1));
 const n=pending.length;document.title=(n?'('+n+') Necesita atención · ':'')+'Coffee Office';
 $('count').textContent=all.length;
 for(const b of document.querySelectorAll('[data-mode]')){
  const key=b.dataset.mode,sel=key===filter;
  const total=all.filter(a=>key==='all'||a.status===key).length;
  b.setAttribute('aria-pressed',String(sel));b.dataset.total=total;
 }
 $('alertJump').hidden=!n;$('alertJump').textContent=n===1?'1 solicitud pendiente':n+' solicitudes pendientes';
 $('source').textContent=demo?'Demo · Simulación':online?'En vivo · Herdr':'Sin conexión';$('source').classList.toggle('live',online);
 $('detail').textContent=demo?'Explora la cocina o elige un agente. Esta demo funciona sin conectarse a Herdr.':!online?(mobile?'Solicita un QR nuevo desde el equipo local.':'Comprueba que Herdr, herdr-app y hc estén disponibles.'):mobile?'Toca un puesto para seguirlo. Revisa los avisos desde el equipo local.':n?'Abre la terminal para revisar la solicitud.':'Pulsa el nombre para acercarte. El personaje y la flecha abren la terminal.';
 $('pedidos').hidden=!n;$('cantidad').textContent=n===1?'1 solicitud pendiente':n+' solicitudes pendientes';
 const cola=$('cola');cola.replaceChildren();
 for(const a of pending){
  const row=el('button','peticion');row.title='Abrir '+address(a)+' en Herdr';
  const text=el('div');text.append(el('strong','',a.name+' · '+title(a.app)),el('small','',label(a)+' · '+num(a.slot+1)));
  const time=el('time');time.dataset.since=a.since;
  row.append(text,time,el('b','','↗'));row.onclick=()=>jump(a.id);cola.append(row);
 }
 $('paginas').hidden=pages<2;$('planta').textContent='Piso '+(page+1)+' de '+pages;
 $('prev').disabled=!page;$('next').disabled=page+1>=pages;
 list.replaceChildren();
 for(const a of all){
  if(!fits(a)||(filter!=='all'&&a.status!==filter))continue;
  const urgent=a.status==='blocked',kind=tipo(a.app),active=current===a.id;
  const card=el('div','person'+(urgent?' urgent':'')+(active?' active':''));
  card.style.setProperty('--c',accents[a.slot%6]);card.dataset.puesto=String(a.slot+1);
  const who=el('button','who'),badge=el('b',perfiles[kind]?'marca':'bot');
  if(perfiles[kind]){
   const img=new Image();img.src=retrato[kind];img.alt='';img.className='retrato';badge.append(img,icon(kind));
  }
  const info=el('div'),line=el('strong','',a.name),status=el('span'),dot=el('i');
  dot.style.setProperty('--c',a.color);line.append(el('small','numero','  /  '+num(a.slot+1)));
  status.append(dot,title(a.app)+' · '+dict[a.status][0]);
  card.dataset.status=a.status;card.style.setProperty('--state',a.color);
  const timer=el('time','age');timer.dataset.since=a.since;timer.title='Tiempo observado en este estado';
  line.append(timer);info.append(line,status);
  if(onBreak(a))info.append(el('small','hinted at-bar','Pausa para café'));
  if(details&&a.hint&&a.hint!==dict[a.status][0]&&!['Disponible','Turno finalizado','En curso'].includes(a.hint))info.append(el('small','hinted',a.hint));
  who.append(badge,info);
  card.onpointerenter=()=>hover(a,true);card.onpointerleave=()=>hover(a,false);
  who.onclick=()=>focus(a.id);who.setAttribute('aria-pressed',String(active));who.title='Acercar · '+address(a);
  const go=el('button','go','↗');go.setAttribute('aria-label','Abrir '+address(a)+' en Herdr');go.onclick=()=>jump(a.id);
  if(readOnly){go.textContent='◎';go.setAttribute('aria-label','Seguir '+address(a))}
  card.append(who,go);list.append(card);
 }
 if(filter==='all'&&!query)for(const d of offline)list.append(el('div','ausente',d));
 if(online&&!all.length&&filter==='all'&&!query)
  list.prepend(el('div','ausente','Abre una sesión de agente en Herdr para ocupar el primer puesto.'));
 if(!list.children.length)list.append(el('div','ausente',filter==='blocked'?'No hay solicitudes pendientes.':'Sin agentes en esta vista.'));
 if($('events').open)timeline();
 $('piso').textContent='Estudio '+num(page+1);
 for(const a of stage){
  a.hovered=false;const tag=a.tag;tag.className='tag'+(current===a.id?' active':'')+(a.status==='blocked'?' urgent':'');
  tag.style.setProperty('--c',a.color);tag.replaceChildren();
  if(perfiles[a.kind])tag.append(icon(a.kind));
  if(a.status==='blocked')tag.append(el('span','ayuda','¡Ayuda! · '));
  else tag.append(el('i'));
  tag.append(el('span','puesto',a.name+(all.filter(b=>b.name===a.name).length>1?' '+num(a.slot+1):'')),el('span','numero-corto',(a.status==='blocked'?'! ':'')+num(a.slot+1)));
  if(details&&a.hint&&['working','blocked'].includes(a.status)&&!['En curso','Espera tu respuesta'].includes(a.hint))tag.append(el('span','indicio',a.hint));
  tag.onpointerenter=()=>hover(a,true);tag.onpointerleave=()=>hover(a,false);
  tag.title=(readOnly?'Seguir ':'Abrir ')+address(a)+' · '+label(a);tag.setAttribute('aria-label',tag.title);
 }
 const s=sessions.get(current);
 $('seguimiento').hidden=!s;
 $('followAction').textContent=readOnly?'Vista general':'Abrir en Herdr ↗';
 for(const e of [$('nextAgent'),$('lastAgent')])e.disabled=all.length<2;
 $('heading').textContent=s?s.name+' · '+title(s.app):preset==='work'?'Escritorios':preset==='break'?'Descanso':preset==='kitchen'?'Cocina':'Vista general';
 $('hint').textContent=!$('fallback').hidden?'Vista fija · WebGL no disponible':s?'Puesto '+num(s.slot+1)+' · '+label(s):online?all.filter(a=>a.status==='working').length+' trabajando  ·  '+n+' en espera':'Esperando a Herdr';
 coffeeUI();updateTimes();dirty=true;
}
function syncStage(initial){
 if(!scene)return;
 const visible=sorted().filter(a=>Math.floor(a.slot/6)===page);
 for(const a of [...stage]){
  if(!visible.includes(a)||a.kind!==tipo(a.app)){
   a.tag.remove();scene.remove(a.g,a.fx.group);stage.splice(stage.indexOf(a),1);
  }
 }
 let added=0;
 for(const a of visible){
  if(!stage.includes(a)){
   const kind=tipo(a.app),seat=a.slot%6,key=seat+':'+kind;
   if(!rigs.has(key))rigs.set(key,{...personaje(kind,accents[seat]),fx:efectos(scene)});
   Object.assign(a,rigs.get(key),{index:seat,seat,tag:el('button','tag')});
   a.drink=a.g.userData.cafe;a.tag.hidden=true;a.tag.onclick=()=>jump(a.id);room.append(a.tag);scene.add(a.g,a.fx.group);
   enter(a,reduced,initial,(added++)*(initial?.105:.32));
   stage.push(a);
  }
  a.light.color.set(a.color);
 }
}
function snapshot(data){
 const input=[],lost=[];
 for(const [i,d] of data.entries()){
  const name=d.machine||'Equipo '+(i+1);
  if(!d.sessions.length)lost.push(name+' · '+(d.connected?'Sin agente':'Sin conexión'));
  for(const s of d.sessions)if(dict[s.status]&&s.id)input.push({...s,name});
 }
 const now=Date.now(),fresh=[],incoming=new Set(input.map(a=>a.id));
 for(const [id,a] of sessions)if(!incoming.has(id)){eventEntry(a,'Salió del estudio');sessions.delete(id);seen.set(id,a.slot)}
 const used=new Set(sorted().map(a=>a.slot));let signal=false;
 let saved={};try{saved=JSON.parse(localStorage.getItem('hq-desks-v2')||'{}')||{}}catch{}
 input.sort((a,b)=>(saved[a.id]??999)-(saved[b.id]??999));
 for(const s of input){
  let a=sessions.get(s.id);
  if(!a){
   let slot=seen.get(s.id)??saved[s.id];
   if(!Number.isSafeInteger(slot)||slot<0||slot>input.length+12||used.has(slot)){slot=0;while(used.has(slot))slot++}
   used.add(slot);a={id:s.id,slot};sessions.set(a.id,a);fresh.push(a);
  }
  const changed=s.status!==a.status||a.app!==s.app;
  const note=details&&s.hint!==a.hint&&s.hint;
  if(changed){
   a.since=now;
   if(!['done','idle'].includes(s.status))a.coffeeUntil=0;
   a.nextCoffee=now+17000+(a.slot%6)*2400;
   if(s.status==='blocked')signal=true;
   if(a.status&&s.status==='done')a.finishAt=performance.now();else a.finishAt=null;
  }
  Object.assign(a,s,{hint:s.hint||'',color:dict[s.status][1]});
  if(changed||note)eventEntry(a,dict[a.status][0]+(label(a)!==dict[a.status][0]?' · '+label(a):''));
 }
 if(seen.size>300)seen.clear();
 try{localStorage.setItem('hq-desks-v2',JSON.stringify(sorted().reduce((d,a)=>({...d,[a.id]:a.slot}),{})))}catch{}
 if(signal)sound();
 if(!first&&fresh.length)message(fresh.length===1?'Se incorporó '+address(fresh[0]):fresh.length+' agentes nuevos');
 offline=lost;
 if(!sorted().some(a=>Math.floor(a.slot/6)===page))page=Math.floor((sorted()[0]?.slot||0)/6);
 const reset=current&&!sessions.has(current);
 if(reset)current='';
 syncStage(first);draw();if(reset)focus('');
 first=false;
}
async function poll(){
 if(loading)return;
 if(document.hidden&&((Date.now()-hiddenAt)>3600000||Date.now()-lastPoll<7900))return;
 lastPoll=Date.now();loading=true;
 try{
  let data;
  if(demo)data=sample(Date.now()-started);
  else {
  const r=await fetch('/estado',{headers:{'X-Oficina':'herdr','X-Detalle':details?'1':'0',...(mobile?{'X-Vista':key}:{})},signal:AbortSignal.timeout(5200)});
  if(!r.ok)throw Error();data=await r.json();if(!Array.isArray(data))throw Error();
  }
  online=true;$('stamp').textContent=new Date().toLocaleTimeString('es-ES',{hour12:false});
  const mark=JSON.stringify(data);
  if(mark!==signature){snapshot(data);signature=mark}
 }catch(e){
  if(online||first){online=false;signature='';sessions.clear();offline=[];current='';syncStage(true);draw();first=true}
 }finally{loading=false}
}
function focus(id,mode=''){
 preset=mode;
 for(const b of document.querySelectorAll('#tools .dock:first-child button'))b.classList.toggle('chosen',!id&&b.id===(mode||'reset'));
 if(innerWidth<=810&&id)room.scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'});
 const a=sessions.get(id);
 if(a&&page!==Math.floor(a.slot/6)){page=Math.floor(a.slot/6);syncStage(true)}
 current=id;if(a&&!reduced)a.greetUntil=performance.now()+1350;room.classList.toggle('zoomed',!!id);room.classList.toggle('zone',!!mode);draw();if(!controls)return;
 anim={start:performance.now(),a:controls.target.clone(),dir:camera.position.clone().sub(controls.target),z:camera.zoom,goal:id?Math.min(5,Math.max(3.5,4.5*height/width)):mode==='work'?Math.min(1.91,1.69*height/width+0.61):mode==='break'?2.31:mode==='kitchen'?Math.min(2.74,Math.max(1.82,2.5*height/width)):1};
}
for(const [id,step] of [['prev',-1],['next',1]])$(id).onclick=()=>{page+=step;syncStage(true);focus('')};
$('inicio').onclick=$('reset').onclick=()=>focus('');
 for(const v of ['work','break','kitchen'])$(v).onclick=()=>focus('',v);
 for(const v of ['minus','plus'])$(v).onclick=()=>{if(!camera)return;anim=null;camera.zoom=T.MathUtils.clamp(camera.zoom*(v==='plus'?1.21:1/1.21),.72,6);camera.updateProjectionMatrix();dirty=true};

function theme(k){
 themeIndex=k;document.body.dataset.t=k;try{localStorage.setItem('coffee-office-theme',String(k))}catch{}
 document.querySelectorAll('nav button').forEach((el,i)=>{el.classList.toggle('on',i===k);el.setAttribute('aria-pressed',i===k)});
 if(light)light.color.set([0xe4eeff,0xf3ceff,0xfff2d8][k]);
 dirty=true;
}
document.querySelectorAll('nav button').forEach((button,k)=>button.onclick=()=>theme(k));
window.addEventListener('insignias',()=>dirty=true);

function init(){
 render=new T.WebGLRenderer({alpha:true,antialias:true});room.append(render.domElement);
 render.setPixelRatio(Math.min(innerWidth<=810?1.45:1.75,devicePixelRatio));
 render.shadowMap.enabled=true;render.shadowMap.type=T.PCFSoftShadowMap;render.shadowMap.autoUpdate=false;render.shadowMap.needsUpdate=true;
 render.toneMapping=T.ACESFilmicToneMapping;render.toneMappingExposure=1.17;
 scene=new T.Scene();camera=new T.OrthographicCamera(-8,8,6,-6,.1,90);camera.position.set(...center).add(V(...eye));
 controls=new OrbitControls(camera,render.domElement);controls.target.set(...center);controls.minPolarAngle=.42;controls.maxPolarAngle=1.28;controls.minAzimuthAngle=-.17;controls.maxAzimuthAngle=1.4;controls.enablePan=false;controls.minZoom=.72;controls.maxZoom=6;
 controls.addEventListener('start',()=>anim=null);controls.addEventListener('change',()=>dirty=true);
 light=new T.HemisphereLight(0xe4eeff,0x997890,1.84);sun=new T.DirectionalLight(0xffecce,2.03);sun.position.set(3,8,4);sun.castShadow=true;
 const rim=new T.DirectionalLight(0xffad78,1.72);rim.position.set(-2,2,-5);
 scene.add(light,sun,rim);sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.014;sun.shadow.bias=-.00025;
 Object.assign(sun.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:.05,far:32});sun.shadow.camera.updateProjectionMatrix();
 const paint=escenario(scene,()=>dirty=true);
 function resize(){
  width=room.clientWidth;height=room.clientHeight;
  const half=Math.max(7.16,frame*.515*height/width);
  camera.left=-half*width/height;camera.right=-camera.left;camera.top=half;camera.bottom=-half;
  camera.updateProjectionMatrix();render.setSize(width,height);dirty=true;
 }
 new ResizeObserver(resize).observe(room);resize();controls.update();
 const ray=new T.Raycaster();let down;
 render.domElement.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);
 render.domElement.addEventListener('pointerup',e=>{
  if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;
  const r=room.getBoundingClientRect();ray.setFromCamera({x:2*(e.clientX-r.left)/width-1,y:1-2*(e.clientY-r.top)/height},camera);
  const hit=stage.filter(a=>a.g.visible).map(a=>[a,ray.intersectObject(a.g,true)[0]?.distance??Infinity]).sort((a,b)=>a[1]-b[1])[0];
  if(hit&&Number.isFinite(hit[1]))jump(hit[0].id)
 });
 let last=-1000;
 function step(t){
  requestAnimationFrame(step);if(document.hidden||document.querySelector('dialog[open]'))return;
  const moving=stage.some(a=>a.path.length||a.arrival<1);
  if(!anim&&!dirty&&((reduced&&!moving)||t-last<(moving?24:38)))return;
  const dt=Math.min(.115,Math.max(0,t-last)/1000);last=t;
  for(const a of stage){
   pose(a,t,dt,reduced,current===a.id,stage);
   if(a.g.visible){detalles(a,t,reduced,!!a.path.length);sip(a,t,reduced,!!a.path.length)}
   const happy=a.finishAt!=null&&a.status==='done'&&t-a.finishAt<1900&&!reduced;
   a.tag.classList.toggle('celebra',happy);
  }
  const tracked=sessions.get(current),dest=tracked?tracked.base.clone().add(V(0,.68,0)):preset==='work'?V(-1.67,.86,.06):preset==='break'?V(4.28,.91,-.37):preset==='kitchen'?V(8.32,1.61,-.40):V(...center);
  if(anim){
   let k=reduced?1:Math.min(1,(t-anim.start)/710);k=k*k*(3-2*k);
   controls.target.lerpVectors(anim.a,dest,k);camera.position.copy(controls.target).add(anim.dir.clone().lerp(V(...eye),k));
   camera.zoom=anim.z+(anim.goal-anim.z)*k;camera.updateProjectionMatrix();if(k>=1)anim=null;
  }else if(tracked){camera.position.add(dest.clone().sub(controls.target));controls.target.copy(dest)}
  controls.update();camera.updateMatrixWorld();
  const tags=[];
  for(const a of stage){
   const p=a.base.clone().add(V(0,1.39,0)).project(camera);
   const x=(1+p.x)*width/2,y=(1-p.y)*height/2,el=a.tag;
   el.hidden=(compact===2&&a.status!=='blocked')||!a.g.visible||a.arrival<.28||(current&&current!==a.id)||x<13||x>width-13||y<25||y>height-32;
   if(!el.hidden)tags.push({el,x,y});
  }
  const unit=height*camera.zoom/(camera.top-camera.bottom);
  const placed=tags.map(({x,y})=>({x,y:y+unit*1.08,w:unit*.68,h:unit*.88,head:true}));
  for(const {el,x,y} of tags.sort((a,b)=>b.y-a.y)){
   const w=el.offsetWidth,h=el.offsetHeight;
   const clamp=x=>Math.max(w/2+4,Math.min(width-w/2-4,x));
   let cx=clamp(x),cy=y;
   // Prefer a nearby horizontal offset over long stems spanning adjacent desks.
   const overlap=(u,v)=>placed.some(b=>Math.abs(b.x-u)<(w+b.w)/2+3&&v>b.y-b.h-(b.head?1:4)&&v-h<b.y+4);
   let ok=false;
   for(let lift=0;lift<5&&!ok;lift++){
    for(const offset of [0,-.32,.32,-.66,.66,-.97,.97]){
     const tx=clamp(x+offset*w),ty=y-lift*(h+5);
     if(ty>h+3&&!overlap(tx,ty)){cx=tx;cy=ty;ok=true;break}
    }
   }
   if(!ok&&y<h+3){el.hidden=true;continue}
   placed.push({x:cx,y:cy,w,h});
   const dx=x-cx,dy=y-cy;
   el.style.setProperty('--lift',Math.round(Math.hypot(dx,dy))+'px');
   el.style.setProperty('--angle',Math.atan2(-dx,dy)+'rad');
   el.style.transform='translate('+Math.round(cx)+'px,'+Math.round(cy)+'px) translate(-50%,-100%)';
  }
  paint(camera,sky,stage,t,reduced);render.render(scene,camera);dirty=false;window.ready=true;
 }
 requestAnimationFrame(step);
}
async function boot(){
 try{await preparar()}catch(e){console.error(e);message('No se pudo cargar el elenco 3D.')}
 galeria(reduced);
 try{init()}catch(e){console.error(e);scene=null;$('fallback').src=fondo;$('fallback').hidden=false}
let savedTheme=0;try{savedTheme=Number(localStorage.getItem('coffee-office-theme'))}catch{}
theme([0,1,2].includes(savedTheme)?savedTheme:0);
let savedSky=3;try{savedSky=Number(localStorage.getItem('hq-sky')??3)}catch{}
setSky([0,1,2,3].includes(savedSky)?savedSky:3);
poll();setInterval(poll,2000);setInterval(updateTimes,1000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)hiddenAt=Date.now();else{dirty=true;poll()}});
function abrirVista(){
 if(location.hash==='#personajes'&&!$('galeria').open)$('ver').click();
 if(location.hash==='#cocina'&&scene){focus('','kitchen');history.replaceState(null,'',location.pathname+location.search)}
}
$('galeria').addEventListener('close',()=>{if(location.hash==='#personajes')history.replaceState(null,'',location.pathname);dirty=true});
window.addEventListener('hashchange',abrirVista);abrirVista();

}
boot();
