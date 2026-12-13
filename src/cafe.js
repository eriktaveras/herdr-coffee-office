import * as T from 'three';
import {std,cyl} from './materials.js';
import {V} from './escenario.js';
export const sitAt=i=>V(7.71+1.24*i,.663,.359);
export function barra(i){
 const dest=sitAt(i),x=dest.x;
 return [V(2.32,.042,3.12),V(6.67,.042,3.15),V(6.69,.042,-.67),V(x,.042,-.67),V(x,.045,-.14),dest];
}
function taza(a){
 const cup=new T.Group(),porcelain=std(0xfff2d4,{rough:.27}),latte=std(0x613022);
 const mug=cyl(.119,.082,.181,porcelain,28);
 const espresso=cyl(.105,.105,.008,latte,24);espresso.position.y=.093;
 const handle=new T.Mesh(new T.TorusGeometry(.065,.017,8,20),porcelain);
 handle.position.x=.116;
 const detail=cyl(.107,.104,.021,std(0x09857e),26);detail.position.y=.011;
 const steam=Array.from({length:4},()=>{
  const puff=new T.Mesh(new T.SphereGeometry(.032,9,6),new T.MeshBasicMaterial({color:0xfff4d8,transparent:true,depthWrite:false}));
  cup.add(puff);return puff
 });
 cup.add(mug,espresso,handle,detail);a.g.add(cup);return {cup,steam};
}
const pt=new T.Vector3();
export function sip(a,t,quiet,walk){
 if(!a.atCafe||walk||a.status==='blocked'||a.status==='working'){
  if(a.drink)a.drink.cup.visible=false;
  return
 }
 a.drink??=(a.g.userData.cafe=taza(a));
 const {cup,steam}=a.drink;
 const p=quiet?0:t*.001+a.index*.78;
 const lift=quiet?.36:Math.max(0,Math.sin(p*1.34))**2;
 const arm=a.arms[1],elbow=a.elbows[1],hand=a.hands[1];
 arm.rotation.set(-1.05-.59*lift,0,-.18-.08*lift);
 if(hand){
  elbow.rotation.set(-.77-.54*lift,0,-.04);
  hand.rotation.set(0,0,0);
  hand.updateWorldMatrix(true,false);
  pt.set(0,-.048,.013).applyMatrix4(hand.matrixWorld);a.g.worldToLocal(pt);
  cup.position.set(pt.x-.116,pt.y+.024,pt.z+.052);
 }else cup.position.set(.126,.49+.21*lift,.317);
 cup.visible=true;cup.rotation.x=-.4*lift;
 a.head.rotation.x=.093-.23*lift;a.head.rotation.y=.14+.061*lift;
 steam.forEach((puff,i)=>{
  const k=(p*.67+i*.25)%1;
  puff.position.set(.034*Math.cos(i*1.14+k*5),.134+.292*k,.018);
  puff.scale.set(.6+.86*k,1.62,.81);puff.material.opacity=.29*(1-k);
 });
}
