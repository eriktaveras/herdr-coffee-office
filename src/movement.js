import {desks,seats} from './studio.js';
import {V} from './escenario.js';
import {sitAt,barra} from './cafe.js';
const ground=(x,z)=>V(x,.046,z),clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>x*x*(3-2*x);
export const landing=i=>V(desks[i][0],.414,desks[i][1]);
const rest=i=>V(seats[i][0],.458,seats[i][1]+(i<3?.081:-.081));
function route(i,lounge){
 const [x,z]=lounge?seats[i]:desks[i];
 if(lounge){
  const row=z+(i<3?.888:-.863);
  return [ground(2.32,row),ground(x,row),ground(x,z+(i<3?.55:-.55)),rest(i)]
 }
 const row=i<3?.023:2.985;
 return [ground(2.322,row),ground(x+1.205,row),ground(x+1.205,z),ground(x+.568,z),landing(i)]
}
export function enter(a,quiet,first,delay=0){
 a.path=[];a.atRest=false;a.atCafe=false;a.zone="desk";a.seenPath=[];a.arrival=quiet?1:-delay;a.g.visible=quiet;
 a.g.rotation.y=.28;a.base.copy(landing(a.seat));a.g.scale.setScalar(1);
 if(!first&&!quiet){
   a.base.copy(ground(4.26,3.29));a.path=[ground(3.31,2.98),...route(a.seat,false)];a.g.rotation.y=-1.65;
 }
 a.entrance=first;a.gait=0;a.sitting=a.path.length?0:1;
}
export function relocate(a,place,quiet){
 if(a.zone===place)return;
 const pathFor=zone=>zone==='cafe'?barra(a.stool):route(a.seat,zone==='sofa');
 const dest=pathFor(place);
 if(quiet){a.base.copy(dest.at(-1));a.path=[]}
 else{
  const back=a.path.length?a.seenPath.slice().reverse():pathFor(a.zone).slice(0,-1).reverse();
  if(a.zone==='cafe'&&place==='desk'&&a.seat>=3&&back.length>=2&&back.at(-1).x===2.32)back.pop();
  a.path=back.concat(dest);
  while(a.path.length>1&&a.path[0].distanceTo(a.base)<.06)a.path.shift();
 }
 a.seenPath=[];a.zone=place;a.atRest=place==='sofa';a.atCafe=place==='cafe';
}
export function pose(a,t,dt,quiet,selected,peers=[]){
 const {g,status,seat:i}=a,walking=a.path.length>0,waiting=status==='blocked';
 const sin=Math.sin,clock=quiet?0:t*.001,beat=quiet?0:sin(clock*3.75+i);
 a.arrival=quiet?1:Math.min(1,a.arrival+dt/1.12);
 g.visible=a.arrival>=0;a.fx.group.visible=g.visible;
 if(!g.visible)return;
 const f=clamp(a.arrival),front=a.atCafe?.22:a.atRest?(i<3?.28:2.79):waiting?.66:.02;
 let yaw=front;
 if(walking){
  const p=a.path[0],d=p.clone().sub(a.base),len=d.length(),speed=a.path.length===1?1.68:2.95;
  let stride=Math.min(len,dt*speed);
  // Deja pasar al que va delante cuando dos rutas comparten el pasillo.
  if(len>.02&&a.path.length>1)for(const other of peers){
   if(other===a||!other.g.visible||!other.path.length)continue;
   const gap=other.base.clone().sub(a.base),dist=gap.length();
   if(dist>=1.06)continue;
   const direction=other.path[0].clone().sub(other.base);
   if(d.dot(direction)<=.68*len*direction.length())continue;
   if(d.dot(gap)>.12*len||(dist<=.12&&i>other.seat))
    stride=Math.min(stride,dt*speed*Math.max(.03,(dist-.70)/.36));
  }
  if(len>.0001)a.base.addScaledVector(d,stride/len);
  if(Math.hypot(d.x,d.z)>.017&&a.path.length>1)yaw=Math.atan2(d.x,d.z);
  if(len<=stride+.001){
   const done=a.path.shift();
   if(Math.abs(done.x-2.32)<.01)a.seenPath=[];
   a.seenPath.push(done);
  }
  a.gait+=stride*8.7;
 }
 if(a.entrance&&f<1){
  const k=clamp(f*1.44);
  a.base.y=landing(i).y+.67*(1-ease(k))+.033*sin(Math.PI*clamp((f-.69)*3.22));
  g.scale.setScalar(.24+.76*ease(clamp(k*1.58)));
  yaw+=1.4*(1-ease(k));
 }else {g.scale.setScalar(1);if(!a.path.length)a.base.copy(a.atCafe?sitAt(a.stool):a.atRest?rest(i):landing(i))}
 const delta=yaw-g.rotation.y;
 g.rotation.y+=Math.atan2(sin(delta),Math.cos(delta))*(quiet?1:1-Math.exp(-dt*13));
 a.sitting+=((walking&&a.path.length>1?0:1)-a.sitting)*(quiet?1:1-Math.exp(-dt*10));
 const swing=sin(a.gait),s=a.sitting,resting=a.atRest&&!walking;
 g.rotation.z=walking?.061*swing:0;
 a.head.rotation.y=walking?0:waiting?.21*beat:resting?.41*beat:.11*beat;
 a.head.rotation.z=walking?0:resting?-.17:waiting?.11*beat:0;
 a.head.position.y=a.headY+(walking?.052*Math.abs(swing):.016*beat);
 const greeting=!quiet&&!waiting&&f<.98&&f>.16;
 a.head.rotation.x=resting?-.13:status==='done'?.055*beat:0;
 for(const [j,arm] of a.arms.entries()){
  const side=j?1:-1;
  let x=walking?side*.81*swing:status==='working'?-1.37+side*.21*sin(clock*13+i):resting?-.53:-.21;
  let z=side*.18;
  if(j&&(waiting||greeting)){
   x=-.26;z=2.52+(quiet?0:.41*sin(clock*(greeting?13:8)));
  }
  if(!j&&waiting&&!walking)x=-1.1;
  const blend=quiet?1:1-Math.exp(-dt*14);
  arm.rotation.x+=(x-arm.rotation.x)*blend;arm.rotation.z+=(z-arm.rotation.z)*blend;
  a.legs[j].rotation.x=-s*1.11-(1-s)*side*.85*swing;
 }
 a.ring.visible=selected||waiting;
 a.ring.scale.setScalar(1+.056*beat);
 a.fx.update(a,t,quiet);
}
