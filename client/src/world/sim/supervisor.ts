import { tr } from '../../../../shared/i18n';
import type { ArtModule } from '../../art/api';
import { CORRIDOR_Y } from '../constants';
import { RECEPTION_ID } from '../layout/core';
import { Character } from './character';

const ID = 'warehouse:peter';

/** Figuração local, fora dos agentes, das contas e do snapshot. */
export function createSupervisor(art: ArtModule): Character {
  const seed = 894202;
  const appearance = art.appearanceFromSeed(seed, { look: 'm' });
  const peter = new Character({
    id: ID, sessionId: ID, kind: 'main', name: tr('PETER'), look: 'm', roomId: RECEPTION_ID,
    role: tr('Chefe de turno'), account: '', status: 'idle', recent: [], tasks: [],
    startedAt: 0, lastEventAt: 0, statusSince: 0, seed,
    stats: { toolCalls: 0, tokensIn: 0, tokensOut: 0, subagents: 0 },
  }, {
    ...appearance, safetyVest: 'lime', top: '#303a4d', bottom: '#313848',
    accessory: 'cap', accessoryColor: '#bd293d', lanyard: null,
  });
  peter.placeAtTile(5, CORRIDOR_Y + 2);
  return peter;
}

export function supervisorLines(): readonly string[] {
  return [
    tr('Kämpa på, för fan!'),
    tr('Хули стоим? Посылки сами не поедут!'),
    tr('Vad fan, fikar ni igen?'),
    tr('Kämpa på, блядь, до fika ещё рано!'),
    tr('Var är pallen? Jag såg den nyss!'),
    tr('Блядь, кто опять припарковал тележку посреди прохода?'),
    tr('Jobba på! Paketen sorterar sig inte själva.'),
    tr('Ну что, бригада, ещё одну палету и fika!'),
  ];
}
