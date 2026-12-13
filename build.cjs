const fs=require('fs');const code=require('esbuild').buildSync({entryPoints:['src/office.js'],bundle:true,minify:true,format:'iife',loader:{'.glb':'binary','.png':'dataurl','.webp':'dataurl','.svg':'text'},write:false}).outputFiles[0].text;
const html=fs.readFileSync('template.html','utf8').replace('/*INTERFAZ*/',fs.readFileSync('src/interfaz.css','utf8')).replace('/*BUNDLE*/',()=>code.replaceAll('</script','<\\/script'))+'\n<!--\n'+fs.readFileSync('node_modules/three/LICENSE','utf8')+'\n-->';
const dir='mods/coffee-office/';
fs.writeFileSync(dir+'index.html',html);
require('esbuild').buildSync({entryPoints:['src/qr-entry.cjs'],bundle:true,platform:'node',format:'cjs',outfile:dir+'qr.cjs'});
const notices=['three/LICENSE','qrcode/license','dijkstrajs/LICENSE.md'];
fs.writeFileSync(dir+'THIRD_PARTY.txt',notices.map(f=>f+'\n\n'+fs.readFileSync('node_modules/'+f,'utf8')).join('\n\n'));
