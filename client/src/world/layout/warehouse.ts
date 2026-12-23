import { tr } from '../../../../shared/i18n';
import type { WallStyle } from '../../art/api';
import { BUILDING_H, COL_W, CORRIDOR_H, CORRIDOR_Y, ROOM_H } from '../constants';
import { AreaBuilder } from './builder';
import { CAFE_ID, ELEVATOR_CX, RECEPTION_ID } from './core';
import { CORRIDOR_ID } from './corridor';
import { buildingRect, cellRect, corridorRect, slotRect, slotSide } from './geometry';
import type { RoomInput } from './room';
import type { AreaLayout } from './types';

const STEEL: WallStyle = { base: '#9299a1', trim: '#424e5b', pattern: 'stripes' };
const YELLOW = '#e6b735';
const OUTBOUND_ID = 'core:warehouse-outbound';

/** The concrete and perimeter continue behind empty project bays. */
export function layoutWarehouseShell(cols: number): AreaLayout {
  const rect = buildingRect(cols);
  const b = new AreaBuilder('warehouse:shell', 'corridor', rect);
  b.floor('concrete', 0, 0, rect.w, BUILDING_H, 501);
  b.face(0, rect.w, STEEL);
  b.cap(0, 2, 0.5, CORRIDOR_Y - 2, STEEL);
  b.cap(0, CORRIDOR_Y + CORRIDOR_H, 0.5, ROOM_H, STEEL);
  b.cap(rect.w - 0.5, 2, 0.5, BUILDING_H - 2, STEEL);
  b.south(0, rect.w, BUILDING_H - 1, STEEL);
  for (let col = 0; col < cols; col++) b.wall('warehouse_light', col * COL_W + 8);
  return b.build();
}

export function layoutWarehouseAisle(cols: number): AreaLayout {
  const rect = corridorRect(cols);
  const b = new AreaBuilder(CORRIDOR_ID, 'corridor', rect);
  b.walk(1, 0, rect.w - 2, CORRIDOR_H);
  b.mark(0.5, 0.15, rect.w - 1, 0.12, YELLOW);
  b.mark(0.5, CORRIDOR_H - 0.25, rect.w - 1, 0.12, YELLOW);
  for (let col = 0; col < cols; col++) {
    const x = col * COL_W;
    for (let stripe = 0; stripe < 6; stripe++) {
      b.mark(x + 7, 0.65 + stripe * 0.65, 2, 0.22, '#e6e5dc');
    }
    b.spot('talk', x + 5, 2, 'right', { group: `talk:warehouse:${col}`, dx: -1 });
    b.spot('talk', x + 6, 2, 'left', { group: `talk:warehouse:${col}`, dx: 1 });
  }
  return b.build();
}

export function layoutWarehouseReceiving(): AreaLayout {
  const b = new AreaBuilder(RECEPTION_ID, 'reception', { x: 0, y: 0, w: COL_W, h: ROOM_H });
  b.area.signLabel = tr('DHL');
  b.walk(1, 2, 14, 10);
  ELEVATOR_CX.forEach((cx, i) => {
    b.wall('elevator', cx);
    b.spot('elevator', Math.floor(cx - 0.5), 2, 'up', { x: b.px(cx), y: b.py(2) + 2, group: `elevator:${i}` });
  });
  b.wall('warehouse_dock', 12);
  b.wall('sign', 8, 'warehouse', { ly: 4 });
  b.area.zoneLabel = tr('Recebimento');
  for (const x of [2, 6, 10]) {
    b.mark(x - 0.25, 6.7, 3, 0.12, YELLOW).mark(x - 0.25, 4.5, 0.12, 2.2, YELLOW);
    b.furn('warehouse_pallet', x, 5);
  }
  b.furn('water_cooler', 2, 9);
  b.spot('water', 2, 10, 'up', { dy: -3 });
  b.spot('talk', 6, 9, 'right', { group: 'talk:recebimento' });
  b.spot('talk', 7, 9, 'left', { group: 'talk:recebimento' });
  return b.build();
}

export function layoutWarehouseStaging(): AreaLayout {
  const b = new AreaBuilder(CAFE_ID, 'cafe', cellRect(1, 'north'));
  b.walk(1, 2, 14, 10);
  b.area.signLabel = tr('Área de apoio');
  b.wall('sign', 8, 'warehouse', { ly: 3.75 });
  for (const x of [2, 5, 8]) {
    b.mark(x - 0.2, 6.2, 2.4, 0.12, YELLOW);
    b.furn('warehouse_pallet', x, 5);
  }
  b.furn('warehouse_cage', 12, 4);
  b.mark(0.75, 7.5, 14.5, 0.12, YELLOW);
  b.furn('fridge', 2, 8);
  b.spot('fridge', 2, 9, 'up');
  const machine = b.furn('coffee_machine', 3, 8);
  b.spot('coffee', 3, 9, 'up', { furnitureId: machine });
  b.furn('vending_machine', 4, 8);
  b.spot('snack', 4, 9, 'up');
  b.furn('cafe_table', 7, 9);
  b.seat('cafe_seat', 'cafe_chair', 6, 9, 'right', 'right');
  b.seat('cafe_seat', 'cafe_chair', 8, 9, 'left', 'left');
  return b.build();
}

export function layoutWarehouseOutbound(col: number): AreaLayout {
  const x = col * COL_W;
  const shipping = new AreaBuilder(OUTBOUND_ID, 'reception', { x, y: 0, w: COL_W, h: ROOM_H });
  shipping.walk(0, 2, 15, 10);
  shipping.area.signLabel = tr('Expedição');
  shipping.wall('sign', 8, 'warehouse', { ly: 4 });
  shipping.wall('warehouse_dock', 4);
  shipping.wall('warehouse_dock', 12);
  for (const row of [6, 9]) {
    for (const lx of [2, 5, 9, 12]) {
      shipping.mark(lx - 0.2, row + 1.15, 2.4, 0.12, YELLOW);
      shipping.furn('warehouse_cage', lx, row);
    }
  }
  return shipping.build();
}

export function layoutWarehouseDispatch(col: number): AreaLayout {
  const b = new AreaBuilder('core:warehouse-dispatch', 'lounge', cellRect(col, 'south'));
  b.walk(0, 0, 15, ROOM_H - 1);
  b.area.signLabel = tr('Despacho');
  b.wall('sign', 10, 'warehouse', { ly: 4 });
  b.mark(2, 3, 12, 0.12, YELLOW).mark(2, 3, 0.12, 6, YELLOW);
  b.furn('desk', 8, 5, 'dark');
  b.furn('desk', 10, 5, 'dark');
  b.seat('bench', 'office_chair', 9, 6, 'up', 'black', { dx: -8 });
  b.seat('bench', 'office_chair', 11, 6, 'up', 'black', { dx: -8 });
  b.furn('filing_cabinet', 12, 5);
  const machine = b.furn('coffee_machine', 4, 5);
  b.spot('coffee', 4, 6, 'up', { furnitureId: machine });
  return b.build();
}

export function layoutWarehouseBay(project: RoomInput): AreaLayout {
  const b = new AreaBuilder(project.id, 'room', slotRect(project.slot));
  b.area.side = slotSide(project.slot);
  b.walk(1, b.area.side === 'north' ? 2 : 0, 14, b.area.side === 'north' ? 10 : 11);
  b.mark(1.5, 2.75, 13, 6.75, '#757f88');
  b.mark(1.5, 9.5, 13, 0.5, '#46515c');
  b.mark(1.5, 2.75, 13, 0.14, '#aeb7bd');
  for (const [row, y] of [4, 7].entries()) {
    for (const [column, x] of [2, 6, 10].entries()) {
      const deskId = b.furn('warehouse_sorter', x, y, undefined, { order: 0.2 + row * 0.2 });
      b.spot('desk', x + 1, y + 1, 'up', { deskId, rank: row * 3 + column, dx: 4, dy: -5 });
    }
  }
  for (const x of [1, 3, 5, 9, 11, 13]) b.furn('warehouse_rail', x, 9, undefined, { order: 0.6 });
  b.furn('warehouse_stairs', 7, 9, undefined, { order: 0.5 });
  b.wall('sign', 8, 'warehouse', { ly: 3.75 });
  return b.build();
}
