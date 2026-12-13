import * as T from 'three';
import {studio,desks,eye,center,frame} from './studio.js';
import fondo from '../blender/Ocaso.webp';
import noche from '../blender/Noche.webp';
import dia from '../blender/Dia.webp';
export const fondos=[noche,fondo,dia];
export {fondo};
export const V=(...args)=>new T.Vector3(...args);
export function escenario(scene,refresh){
 function geometry(mode){
 const parts=studio(mode),pos=[],norm=[],color=[],glow=[],m=new T.Matrix3(),a=V();
 parts.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const g=mesh.geometry,{position,normal}=g.attributes,idx=g.index;
  const c=mesh.material.color,light=mesh.material.emissive.clone().multiplyScalar(mesh.material.emissiveIntensity);
  m.getNormalMatrix(mesh.matrixWorld);
  for(let j=0;j<(idx?.count||position.count);j++){
    const i=idx?idx.getX(j):j;
    a.fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld);pos.push(a.x,a.y,a.z);
    a.fromBufferAttribute(normal,i).applyNormalMatrix(m);norm.push(a.x,a.y,a.z);
    color.push(c.r,c.g,c.b);glow.push(light.r,light.g,light.b)
  }
 });
 const shape=new T.BufferGeometry();
 for(const [key,vals] of Object.entries({position:pos,normal:norm,color,glow}))shape.setAttribute(key,new T.Float32BufferAttribute(vals,3));
 return shape;
 }
 let model=1;
 const shape=geometry(model);
 const normalMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.7});
 normalMat.onBeforeCompile=shader=>{
   shader.vertexShader='attribute vec3 glow; varying vec3 glint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nglint=glow;');
   shader.fragmentShader='varying vec3 glint;\n'+shader.fragmentShader.replace('vec3 totalEmissiveRadiance = emissive;','vec3 totalEmissiveRadiance = emissive+glint;')
 };
 const depth=new T.MeshBasicMaterial({colorWrite:false}),stage=new T.Mesh(shape,normalMat);
 stage.renderOrder=-90;stage.castShadow=stage.receiveShadow=true;scene.add(stage);
 // Matching orthographic projection, with full scene depth for animated actors.
 let loaded=false,requested=-1;
 const map=null;
 function ambiente(k){
  requested=k;
  new T.TextureLoader().load(fondos[k],tex=>{
    if(k!==requested){tex.dispose();return}
    tex.colorSpace=T.SRGBColorSpace;
    film.material.map?.dispose();film.material.map=tex;film.material.needsUpdate=true;
    loaded=true;refresh();
  });
 }
 const film=new T.Mesh(new T.PlaneGeometry(frame,frame*.75),new T.MeshBasicMaterial({map,toneMapped:false,depthTest:false,depthWrite:false,transparent:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor}));
 film.renderOrder=-100;film.position.set(...center);film.quaternion.setFromRotationMatrix(new T.Matrix4().lookAt(V(...eye),V(),V(0,1,0)));scene.add(film);
 const view=V(...eye).normalize(),a=V();
 const led=desks.map(([x,z])=>{
  const a=new T.Mesh(new T.BoxGeometry(.25,.069,.025),new T.MeshBasicMaterial({toneMapped:false}));
  a.position.set(x-.346,1.234,z+1.02);scene.add(a);return a
 });
 // Workstation panels react to live status, without implying real CPU usage.
 const bars=[];
 const panel=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({toneMapped:false}),54);
 panel.frustumCulled=false;scene.add(panel);const tmp=new T.Object3D(),ledColor=new T.Color();
 for(const [i,[x,z]] of desks.entries()){
   const screen=new T.Mesh(new T.BoxGeometry(.601,.236,.033),new T.MeshBasicMaterial({color:0x101b2d}));
   screen.position.set(x-.346,1.234,z+1.041);scene.add(screen);
   for(let j=0;j<9;j++)bars.push([x-.59+j*.061,z+1.064,i,j])
 }
 return (camera,theme,actors,t,quiet)=>{
   if(theme!==requested)ambiente(theme);
   const now=quiet?0:t*.001;
   const at=Array(6);for(const actor of actors)at[actor.seat]=actor;
   bars.forEach(([x,z,i,j],k)=>{
    const worker=at[i],s=worker?.status;
    const y=s==='working'?.04+.123*Math.abs(Math.sin(j*.86+i+now*4.6)*Math.cos(j*.39+now*2.8)):s==='blocked'?.077+.044*Math.sin(now*4):s==='done'?.039:.022;
    tmp.position.set(x,1.234,z);tmp.scale.set(.039,y,.01);tmp.updateMatrix();
    panel.setMatrixAt(k,tmp.matrix);panel.setColorAt(k,ledColor.set(worker?worker.color:0x344050))
   });
   panel.instanceMatrix.needsUpdate=panel.instanceColor.needsUpdate=true;
   const match=loaded&&camera.getWorldDirection(a).dot(view)<-.9999999;
   film.visible=match;stage.material=match?depth:normalMat;
   if(!match&&loaded&&model!==theme){
    const fresh=geometry(theme);stage.geometry.dispose();stage.geometry=fresh;model=theme;
   }
   for(const [i,l] of led.entries()){
    const slot=actors.find(x=>x.seat===i);
    l.material.color.set(slot?slot.color:0x40526a);
   }
 };
}
function halo(){
 const c=document.createElement('canvas');c.width=c.height=128;
 const ctx=c.getContext('2d'),grad=ctx.createRadialGradient(64,64,2,64,64,63);
 grad.addColorStop(0,'#fff');grad.addColorStop(.52,'#ffffff80');grad.addColorStop(1,'#fff0');
 ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);return new T.CanvasTexture(c);
}
let glowTex;
export function efectos(scene){
 const group=new T.Group();scene.add(group);glowTex??=halo();
 function circle(geom,color,map=null){
  const o=new T.Mesh(geom,new T.MeshBasicMaterial({color,map,transparent:true,depthWrite:false,toneMapped:false,side:T.DoubleSide}));o.rotation.x=-Math.PI/2;group.add(o);return o;
 }
 const shadow=circle(new T.PlaneGeometry(1.21,1.04),0x0d1224,glowTex);
 const disk=circle(new T.PlaneGeometry(1.85,1.85),0xffaa33,glowTex);
 const band=circle(new T.RingGeometry(.51,.536,64),0xffcf6b);
 const motes=Array.from({length:11},()=>circle(new T.OctahedronGeometry(.037),0x8bffdf));
 return {group,update(a,t,quiet){
  const {x,y,z}=a.base,urgent=a.status==='blocked',phase=quiet?.45:(t/1720)%1;
  const arrival=a.arrival??1,ping=urgent||arrival<1,ground=a.path.length?.054:Math.min(.52,y+.026);
  group.position.set(x,ground,z);shadow.material.opacity=.6;
  disk.visible=band.visible=ping;
  if(ping){
   const u=urgent?phase:arrival;disk.material.color.set(urgent?0xffac39:0x74ffe6);disk.material.opacity=.56*(1-u*.88);
   band.material.color.set(urgent?0xffc05a:0x74ffe6);band.material.opacity=1-u;band.scale.setScalar(.79+u*.91);
  }
  motes.forEach((e,i)=>{
   e.visible=arrival<1&&!quiet;
   if(e.visible){const q=i*2.4+arrival*2;e.position.set(.56*Math.sin(q),arrival*(.63+i*.095),.56*Math.cos(q));e.scale.setScalar(1.4*Math.sin(arrival*Math.PI))}
  });
 }};
}
