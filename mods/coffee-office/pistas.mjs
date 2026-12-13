// Only fixed labels leave the local classifier. Never retain screen or command text.
const tools=[
 [/\b(pytest|vitest|jest|mocha|rspec|phpunit|playwright test|go test|cargo test|npm (run )?test|pnpm (run )?test|unittest)\b/i,'Pruebas'],
 [/\b(blender|ffmpeg|rendering|renderizando|render frame)\b/i,'Renderizado'],
 [/\b(build|vite build|compiling|compilando|cargo check|tsc|esbuild|xcodebuild)\b/i,'Compilación'],
 [/\b(git (status|log|diff|show)|revisando cambios)\b/i,'Revisión de cambios'],
 [/\b(git|worktree|branch)\b/i,'Control de versiones'],
 [/\b(searching the web|web_search|web search|looking up|búsqueda web|buscando en (la )?web)\b/i,'Búsqueda web'],
 [/\b(editing|edited|patching|apply_patch|editando|writing file|write_file|actualizando archivos)\b/i,'Edición de archivos'],
 [/\b(reading|read_file|reading file|list_files|exploring|leyendo|inspeccionando|explorando|searching|rg |grep |cat |ls |find |sed )/i,'Revisión de archivos'],
 [/\b(query|sql|postgres|sqlite3?)\b/i,'Consulta de datos'],
 [/\b(ssh|rsync|tailscale)\b/i,'Conexión remota'],
 [/\b(docker|kubectl|systemctl|journalctl)\b/i,'Revisión de servicios'],
 [/\b(thinking|reasoning|pensando|razonando|analyzing|analizando|planning)\b/i,'Análisis'],
 [/\b(running|executing|ejecutando|bash|terminal)\b/i,'Comando en curso']
];
export function pista(status,raw){
 if(status==='idle')return 'Disponible';
 const lines=String(raw||'').slice(-5000).split(/\r?\n/).slice(-28);
 if(status==='blocked'){
  const tail=lines.slice(-16).join(' ');
  for(const [re,label] of [
   [/trust (the files|this|the folder)|confiar en|trust folder/i,'Confirmar carpeta'],
   [/approve|allow |run the following|permission|autorizar|permitir|ejecutar este comando/i,'Autorizar acción'],
   [/sign in|log in|authentication required|inicia sesión|iniciar sesión/i,'Iniciar sesión'],
   [/select an option|elige una|choose one|pick one|selecciona|which option/i,'Elegir opción'],
   [/confirm|proceed|continue\?|continuar\?|yes \/ no|\[y\/n\]/i,'Confirmar decisión']
  ])if(re.test(tail))return label;
  return 'Espera tu respuesta';
 }
 if(status!=='working')return 'Turno finalizado';
 const recent=[
  [/\b(tests?|pruebas|pytest|vitest|playwright|testing|probar|probando)\b/i,'Pruebas'],
  [/\b(render|blender|renderizar|renderizando|ffmpeg|video|imagen)\b/i,'Renderizado'],
  [/\b(git|commit|diff|cambios|review|revisión)\b/i,'Revisión de cambios'],
  [/\b(consulta|database|datos|sql|postgresql)\b/i,'Consulta de datos'],
  [/\b(docker|contenedor|servicio|servicios|homelab|servidor|nas|infraestructura)\b/i,'Servicios'],
  [/\b(archivos?|files?|configuración|config|edited|editando|explored|exploring|read|leyendo)\b/i,'Archivos'],
  [/\b(web|buscando|searching|search)\b/i,'Búsqueda'],
  [/\b(terminal|command|comando|shell|ran)\b/i,'Terminal'],
 ];
 let last='';
 for(const row of lines.slice(-20).reverse()){
  const t=row.trim();
  if(/^[›❯>]/u.test(t))continue;
  if(/^[•✳✻✽✶✢✦⏺⎿●◉⏳⚡⠁-⣿▶✓⟡⚙🔧🔍💻📖📝└]|^(running|working|thinking|executing|reading|rendering|revisando|ejecutando|pensando)\b/iu.test(t)){
    const active=/esc to interrupt|^└|^([•✳●]\s*)?(running|executing|thinking|reading|searching|compiling|ejecutando|leyendo|analizando)\b/iu.test(t);
    if(active){
      for(const [re,label] of tools)if(re.test(t))return label;
      if(/tool|herramienta/i.test(t))return 'Usando una herramienta';
      if(/working|esc to interrupt/i.test(t))continue;
    }
    if(!last)for(const [re,category] of recent)if(re.test(t)){last='Reciente · '+category;break}
    if(last)break;
  }
 }
 return last||'Procesando el turno';
}
