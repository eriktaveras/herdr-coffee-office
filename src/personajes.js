import * as T from 'three';
import {rbox, std, cyl} from './materials.js';
import codex from './insignias/codex.svg';
import hermes from './insignias/hermes.svg';
import claude from './insignias/claude.svg';

export const perfiles={
 codex:{nombre:'Codex',tinta:'#8faaff',logo:codex,rol:'Programador',gesto:'Teclea rápido y parpadea con el cursor de la terminal.'},
 hermes:{nombre:'Hermes',tinta:'#ffcc75',logo:hermes,rol:'Mensajero',gesto:'Mira a su alrededor y despliega las alas al caminar.'},
 claude:{nombre:'Claude Code',tinta:'#ff996f',logo:claude,rol:'Artesano',gesto:'Inclina la cabeza al pensar y saluda cuando necesita ayuda.'}
};
export function tipo(app){
 const name=String(app||'').toLowerCase().replace(/[^a-z0-9]/g,'');
 if(['codex','codexcli','openaicodex','codexapp'].includes(name))return 'codex';
 if(['claude','claudecode','claudecli','anthropicclaude'].includes(name))return 'claude';
 if(['hermes','hermesagent','hermescli'].includes(name))return 'hermes';
 return 'otro';
}
const plain=color=>new T.MeshBasicMaterial({color,toneMapped:false});
for(const f of Object.values(perfiles)){
 const svg=f.logo.replaceAll('1em','192').replaceAll('currentColor',f.tinta);
 f.url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}
export function icon(kind){
 const img=new Image();img.alt='';img.src=perfiles[kind].url;img.className='insignia';return img;
}
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import codex3d from '../blender/elenco/codex.glb';
import hermes3d from '../blender/elenco/hermes.glb';
import claude3d from '../blender/elenco/claude.glb';
import cImg from '../blender/elenco/codex.webp';
import hImg from '../blender/elenco/hermes.webp';
import aImg from '../blender/elenco/claude.webp';
export const retrato={codex:cImg,hermes:hImg,claude:aImg};
const modelos={};
function batch(group){
 const sets=new Map();
 for(const o of [...group.children]){
  if(!o.isMesh){batch(o);continue}
  if(o.children.length||o.material.map)continue;
  if(!sets.has(o.material))sets.set(o.material,[]);
  sets.get(o.material).push(o);
 }
 for(const [mat,meshes] of sets)if(meshes.length>1){
  const bits=meshes.map(o=>{o.updateMatrix();const g=o.geometry.clone().applyMatrix4(o.matrix);
   for(const attr of Object.keys(g.attributes))if(!['normal','position'].includes(attr))g.deleteAttribute(attr);
   return g.index?g:g.toNonIndexed()});
  if(bits.every(v=>!!v.index===!!bits[0].index)){
   const merged=mergeGeometries(bits,false);
   if(merged){group.remove(...meshes);group.add(new T.Mesh(merged,mat))}
  }
 }
}
export async function preparar(){
 await Promise.all(Object.entries({codex:codex3d,hermes:hermes3d,claude:claude3d}).map(async ([kind,bytes])=>{
  const result=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
  const root=result.scene.getObjectByName(kind+'_body');
  if(!root?.getObjectByName(kind+'_head'))throw Error('Modelo incompleto '+kind);
  batch(root);modelos[kind]=root;
 }));
}
function auxiliar(accent){
 const g=new T.Group(),head=new T.Group(),arms=[],legs=[];
 const add=(p,y,w,h,m)=>{const part=rbox(w,h,w*.82,.056,m);part.position.y=y;p.add(part);return part};
 g.add(head);head.position.y=.82;add(head,0,.56,.45,std(accent));add(head,0,.42,.27,std(0x172239)).position.z=.09;
 add(g,.4,.42,.38,std(0xdde6ed));
 for(const k of [-1,1]){
  const arm=new T.Group(),leg=new T.Group();g.add(arm,leg);arm.position.set(.27*k,.5,0);leg.position.set(.11*k,.25,0);
  add(arm,-.16,.151,.34,std(accent));add(leg,-.12,.164,.247,std(0x293b61));arms.push(arm);legs.push(leg);
  const eye=add(head,0,.055,.095,plain(0x64eede));eye.position.set(k*.091,0,.268);
 }
 return {g,head,arms,legs,eyes:[],wings:[],hands:[],knees:[],elbows:[]}
}
export function personaje(kind,accent){
 const g=modelos[kind]?.clone(true),node=n=>g.getObjectByName(kind+'_'+n),pair=n=>[node(n+'0'),node(n+'1')].filter(Boolean);
 const a=g?{g,head:node('head'),arms:pair('arm'),elbows:pair('elbow'),legs:pair('leg'),knees:pair('knee'),hands:pair('hand'),wings:pair('wing'),eyes:pair('eye'),cursor:node('cursor'),scarf:node('scarf')}:auxiliar(accent);
 a.kind=kind;a.base=a.g.position;a.headY=a.head.position.y;a.light=plain(0x62ddcc);
 a.ring=new T.Mesh(new T.RingGeometry(.406,.431,56),a.light);a.ring.rotation.x=-Math.PI/2;a.ring.position.y=.022;a.g.add(a.ring);
 return a;
}
export function detalles(a,t,quiet,walk){
 const s=Math.sin,clock=t*.001,p=quiet?0:clock+a.index*1.735;
 const typing=a.status==='working'&&!walk,waiting=a.status==='blocked',rest=a.atRest&&!walk;
 const hello=a.greetUntil>t||(!quiet&&a.arrival<.98&&a.arrival>.16),wave=waiting||hello;
 const look=a.hovered||hello,amp=quiet?0:1;
 const nod=Math.max(0,s(p*1.34))**11;
 const success=a.status==='done'&&!walk&&a.finishAt!=null?Math.max(0,1-(t-a.finishAt)/1850)*amp:0;
 const relax=rest?Math.max(0,s(p*.98))**4:0;
 if(a.cursor)a.cursor.visible=quiet||p%1.27<.86;
 for(const eye of a.eyes){
  const blink=Math.max(0,1-Math.abs(p%3.63-.24)*11);
  eye.scale.y=1-amp*Math.max(.91*blink,relax*.8);
 }
 a.head.position.y+=.034*success*Math.abs(s(success*9));
 a.head.rotation.x+=amp*(typing?.093+.048*s(p*4.4):rest?.14*relax:0)+success*.21*s(success*10);
 if(look&&!quiet){a.head.rotation.y=.38;a.head.rotation.x=-.28+.04*s(p*5.4);a.head.rotation.z=.094}
 if(a.kind==='hermes'){
  const flap=amp*(walk?.46*s(p*14):waiting?.34*s(p*8):.098*s(p*3.2))+.36*success;
  a.wings.forEach((wing,j)=>wing.rotation.z=(j?1:-1)*flap);
  a.scarf.rotation.x=amp*(walk?.58+.17*s(p*11):.17*s(p*3.2));
  if(!look)a.head.rotation.y+=amp*.23*s(p*2.42);
 }else if(a.kind==='claude')a.head.rotation.z+=amp*(.106*s(p*1.75)-.14*nod);
 else if(typing&&a.kind==='codex')a.head.rotation.y+=amp*.17*s(p*3.7);
 for(let j=0;j<2;j++){
  const side=j?1:-1,arm=a.arms[j],hand=a.hands[j],elbow=a.elbows[j],knee=a.knees[j];
  if(!hand)continue;
  const speed=a.kind==='codex'?22:15;
  const tap=amp*side*s(p*speed);
  knee.rotation.x=walk?.56*Math.max(0,side*s(a.gait??(p*6))):a.sitting*(1.05+amp*(rest?.34:.067)*s(p*3+side));
  hand.rotation.x=typing?-.27+tap*.14:0;
  hand.rotation.z=0;elbow.rotation.z=0;
  elbow.rotation.x=walk?-.32:typing?-.49+tap*.15:rest?-.47:-.18;
  if(typing&&!wave)arm.rotation.x=-1.15+.094*tap;
  if(j&&(wave||success>.05)){
   arm.rotation.x=-.21;arm.rotation.z=1.84+.085*amp*s(p*7);
   elbow.rotation.x=-.27;elbow.rotation.z=.68+.3*amp*s(p*8.5);
   hand.rotation.z=.39*amp*s(p*10.3);
  }else if(!wave&&rest&&j===0){
   arm.rotation.x=-.53-.25*relax;elbow.rotation.x=-.81-relax*.72;
  }
 }
}
