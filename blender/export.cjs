const fs=require('fs');
require('esbuild').buildSync({entryPoints:['src/studio.js'],platform:'node',format:'cjs',bundle:true,outfile:'blender/stage.cjs'});
const {studio,eye,center,frame}=require('./stage.cjs');
const geometries={},objects=[];
studio(Number(process.env.AMBIENTE??1)).traverse(m=>{
 if(!m.isMesh)return;
 const g=m.geometry,k=g.id;
 if(!geometries[k])geometries[k]={p:Array.from(g.attributes.position.array),idx:g.index?Array.from(g.index.array):null};
 objects.push([k,m.matrixWorld.elements,m.material.color.toArray(),m.material.userData.energy]);
});
console.log(objects.length,'objetos');
fs.writeFileSync('blender/studio.json',JSON.stringify({geometries,objects,center,eye,frame}));
