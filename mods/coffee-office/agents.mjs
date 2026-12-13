// Keep addresses and pane IDs inside this process. Local spaces have no machine.
export function collect(view, core, idFor) {
  const machines = new Map();
  const connected = new Set(core.machines.filter(m => m.state === 'connected').map(m => m.name));
  const live = new Set(core.terminals.filter(t => t.state === 'live').map(t => t.address));
  const seen = new Set();
  for (const space of view.spaces) {
    const key = space.machine || null;
    if (!machines.has(key)) machines.set(key, {
      machine: key || 'Local', connected: !key || connected.has(key), sessions: []
    });
    const group = machines.get(key);
    if (!group.connected) continue;
    for (const tab of space.tabs) for (const t of tab.terminals) {
      if (!t.pane || !t.app || !live.has(t.terminal) || seen.has(t.terminal)) continue;
      if (!['working','blocked','idle','done'].includes(t.status)) continue;
      seen.add(t.terminal);
      const app = /^[a-zA-Z0-9._-]{1,32}$/.test(t.app) ? t.app : 'Agente';
      group.sessions.push({id:idFor(t.terminal,t.pane), app, status:t.status,
        address:t.terminal, pane:t.pane});
    }
  }
  return [...machines.values()];
}

export async function forBrowser(groups, getHint) {
  return Promise.all(groups.map(async ({machine, connected, sessions}) => ({
    machine, connected, sessions: await Promise.all(sessions.map(async t => ({
      id:t.id, app:t.app, status:t.status, ...(getHint ? {hint:await getHint(t)} : {})
    })))
  })));
}
