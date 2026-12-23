import { nameKey, parseCharacterName } from '../../shared/appearance';
import type { AgentInfo, OfficeSnapshot } from '../../shared/types';

export function parseWorkerNames(lines: readonly unknown[]): string[] | null {
  const names = new Map<string, string>();
  for (const line of lines) {
    if (typeof line === 'string' && !line.trim()) continue;
    const name = parseCharacterName(line);
    if (!name) return null;
    const key = nameKey(name);
    if (!names.has(key)) names.set(key, name);
  }
  return [...names.values()];
}

export function assignWorkerNames(
  snapshot: OfficeSnapshot,
  names: readonly string[],
  assigned: Map<string, string>,
): OfficeSnapshot {
  if (!names.length) return snapshot;
  const agents = new Map(snapshot.agents.map((agent) => [agent.id, agent]));
  const taken = new Set(snapshot.agents.flatMap((agent) => [nameKey(agent.name), ...(agent.codexProfileName ? [nameKey(agent.codexProfileName)] : [])]));
  for (const [id, name] of assigned) {
    const agent = agents.get(id);
    const key = nameKey(name);
    if (!agent || agent.custom || taken.has(key)) assigned.delete(id);
    else taken.add(key);
  }
  const free = names.filter((name) => !taken.has(nameKey(name)));
  const waiting = snapshot.agents.filter((agent) => !agent.custom && agent.status !== 'offline' && !assigned.has(agent.id));
  waiting.sort((a, b) => a.startedAt - b.startedAt || a.id.localeCompare(b.id));
  for (let i = 0; i < Math.min(free.length, waiting.length); i++) assigned.set(waiting[i].id, free[i]);
  if (!assigned.size) return snapshot;
  return {
    ...snapshot,
    agents: snapshot.agents.map((agent) => {
      const workerName = assigned.get(agent.id);
      return workerName ? { ...agent, workerName } : agent;
    }),
  };
}

export function displayedAgentName(agent: Pick<AgentInfo, 'name' | 'workerName' | 'codexProfileName'>): string {
  return agent.workerName ?? agent.codexProfileName ?? agent.name;
}
