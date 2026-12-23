import { expect, it } from 'vitest';
import type { AgentInfo, OfficeSnapshot } from '../../shared/types';
import { assignWorkerNames, displayedAgentName, parseWorkerNames } from './worker-names';

const agent = (id: string, startedAt: number, extra?: Partial<AgentInfo>) =>
  ({ id, startedAt, name: id, status: 'working', ...extra }) as AgentInfo;
const snapshot = (...agents: AgentInfo[]) => ({ agents }) as OfficeSnapshot;

it('atribui a lista na ordem de chegada e conserva nomes quando um agente novo entra', () => {
  const names = parseWorkerNames([' Костян ', 'Гоша', 'Али', '', 'ГОША'])!;
  expect(names).toEqual(['Костян', 'Гоша', 'Али']);
  const assigned = new Map<string, string>();
  const first = agent('a', 1, { codexProfileName: 'Planner' });
  const second = agent('b', 2);
  const custom = agent('Personalizado', 0, { custom: true });
  const original = snapshot(second, custom, first);
  const labeled = assignWorkerNames(original, names, assigned);
  expect(labeled.agents.map(displayedAgentName)).toEqual(['Гоша', 'Personalizado', 'Костян']);
  expect(original.agents[2]).not.toHaveProperty('workerName');
  expect(labeled.agents[2].codexProfileName).toBe('Planner');
  const next = assignWorkerNames(snapshot(first, agent('c', 3), second, agent('d', 4), agent('e', 5)), names, assigned);
  expect(next.agents.map(displayedAgentName)).toEqual(['Костян', 'Али', 'Гоша', 'd', 'e']);
  const after = assignWorkerNames(snapshot(second, agent('c', 3), agent('d', 4)), names, assigned);
  expect(after.agents.map(displayedAgentName)).toEqual(['Гоша', 'Али', 'Костян']);
});
