import * as T from 'three';
import {perfiles,icon,personaje,detalles} from './personajes.js';

export function galeria(quiet){
 const modal=document.querySelector('#galeria'),grid=modal.querySelector('.muestras');
 const rigs=Object.entries(perfiles).map(([kind,p],i)=>{
  const article=document.createElement('article');article.style.setProperty('--brand',p.tinta);
  article.innerHTML='<canvas width="500" height="410"></canvas><h3></h3><small></small><p></p>';
  article.querySelector('h3').append(icon(kind),p.nombre);
  article.querySelector('small').textContent=p.rol;
  article.querySelector('p').textContent=p.gesto;
  grid.append(article);
  const bot=personaje(kind);bot.index=i;bot.ring.visible=false;bot.turn=0;
  const c=article.querySelector('canvas');c.tabIndex=0;c.setAttribute('aria-label',p.nombre+' · gira con las flechas');
  bot.ctx=c.getContext('2d');
  let from;
  c.onpointerdown=e=>{from=[e.clientX,bot.turn];c.setPointerCapture(e.pointerId)};
  c.onpointermove=e=>{if(from){bot.turn=from[1]+(e.clientX-from[0])/c.clientWidth*5;repaint()}};
  c.onlostpointercapture=()=>from=null;
  c.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){bot.turn+=e.key==='ArrowLeft'?-.31:.31;repaint()}};
  return bot;
 });
 const sc=new T.Scene(),cam=new T.OrthographicCamera(-.92,.92,1.46,-.052,.1,12);
 cam.position.set(0,.05,6);
 const sun=new T.DirectionalLight(0xfff4df,2.05);sun.position.set(2.4,4,4);
 const fill=new T.DirectionalLight(0x99bfff,2.4);fill.position.set(-2,2,-3);
 sc.add(sun,fill,new T.HemisphereLight(0xfffaff,0xd6d2ff,1.76));
 let r,frame=0,last=-100,t0,mode=0;
 const buttons=[...modal.querySelectorAll('.poses button')];
 function choose(n){mode=n;buttons.forEach((b,i)=>{b.classList.toggle('picked',i===n);b.setAttribute('aria-pressed',i===n)});repaint()}
 buttons.forEach((b,i)=>b.onclick=()=>choose(i));choose(0);
 function repaint(){if(r&&quiet&&modal.open)paint(t0)}
 function paint(t){
  if(!modal.open)return;
  if(!quiet)frame=requestAnimationFrame(paint);
  if(!quiet&&(document.hidden||t-last<41))return;
  last=t;
  const sec=quiet?0:(t-t0)*.001,s=Math.sin;
  for(const a of rigs){
   const i=a.index,walk=mode===1||(!mode&&i===1);
   a.status=['working','idle','blocked','idle'][mode];
   if(!mode)a.status=['working','idle','blocked'][i];
   a.atRest=mode===3;a.sitting=a.atRest?1:0;a.gait=sec*8;
   sc.add(a.g);
   a.g.rotation.y=[.32,-.14,-.25][i]+a.turn+.14*s(sec*1.6);
   a.g.position.y=.041+.016*s(sec*3)+(walk?.056*Math.abs(s(a.gait)):0);
   a.head.rotation.set(a.atRest?-.21:0,.083*s(sec*2),a.atRest?-.22:0);
   a.arms.forEach((arm,j)=>arm.rotation.set(walk?(j?1:-1)*.75*s(a.gait):-.23,0,(j?1:-1)*.23));
   a.legs.forEach((v,j)=>v.rotation.x=walk?(j?-1:1)*.68*s(a.gait):a.atRest?-.89:0);
   detalles(a,sec*1000,quiet,walk);
   r.render(sc,cam);
   a.ctx.clearRect(0,0,500,410);a.ctx.drawImage(r.domElement,0,0);sc.remove(a.g);
  }
 }
 document.querySelector('#ver').onclick=()=>{
  modal.showModal();t0=performance.now();last=-100;
  try{if(!r){r=new T.WebGLRenderer({alpha:true,antialias:true});r.setSize(500,410,false)}paint(t0)}
  catch{grid.classList.add('sin3d')}
 };
 modal.addEventListener('close',()=>cancelAnimationFrame(frame));
 modal.querySelector('button').onclick=()=>modal.close();
 modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
}
