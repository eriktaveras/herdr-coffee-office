// Fictional agents only. The file preview never polls the live service.
export function sample(elapsed) {
  const phase = Math.floor(elapsed/26000) % 4;
  const roles = [
    ['Atlas','codex','done'], ['Nova','hermes',['idle','blocked','working','done'][phase]],
    ['Pixel','claude','done'], ['Orion','claude','working'], ['Delta','codex','working'],
    ['Vega','hermes',phase === 0 ? 'blocked' : 'working']
  ];
  return roles.map(([machine,app,status],i) => ({
    machine, connected:true, sessions:[{app,status,id:'demo-'+i}]
  }));
}
