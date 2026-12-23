import { floorSheet, rectAt, wallSheet, type BufFurniture } from '../core/sprite';
import type { PixelBuf } from '../core/pixbuf';
import { contact, frontFace, M, topFace } from './kit';

const GOLD = '#ffc433';
const GOLD_LIGHT = '#ffe078';
const GOLD_DARK = '#a7781d';

function carton(b: PixelBuf, x: number, y: number, w: number, h: number): void {
  const top = 4;
  topFace(b, x, y, w, top, M.cardboard);
  frontFace(b, x, y + top, w, h - top, M.cardboard);
  b.rect(x + Math.floor(w / 2) - 1, y, 2, h - 1, '#eacc9c');
  b.rect(x + 2, y + 5, 3, 2, '#f4e8d1');
}

export function sorter(): BufFurniture {
  const base = floorSheet(4, 1, 21, 0);
  const b = base.buf;
  contact(b, 1, 9, 62, 9, 0.3);
  b.rect(3, 5, 3, 10, M.graphite.dk);
  b.rect(57, 5, 3, 10, M.graphite.dk);
  b.rect(0, -7, 64, 15, M.steelDark.dk);
  for (let x = 1; x < 64; x += 3) {
    b.rect(x, -6, 2, 12, M.steel.base);
    b.vline(x, -5, 5, M.steel.lt);
  }
  b.rect(0, -8, 64, 2, GOLD);
  b.rect(0, 6, 64, 2, GOLD_LIGHT);
  b.rect(0, 8, 64, 2, GOLD_DARK);
  b.rect(0, 10, 64, 2, M.graphite.base);
  carton(b, 8, -9, 10, 10);
  carton(b, 44, -12, 14, 14);
  b.rect(27, -8, 3, 14, M.graphite.dk);
  b.rect(22, -18, 12, 9, M.graphite.dk);
  b.rect(23, -17, 10, 7, '#324458');
  b.rect(24, -16, 8, 5, '#264461');
  b.set(32, -10, '#b9db66');
  base.rects = { screen: rectAt(base, 24, -16, 8, 5) };
  return { base };
}

export function rail(): BufFurniture {
  const base = floorSheet(2, 1, 8, 0);
  const b = base.buf;
  contact(b, 1, 12, 30, 4);
  b.rect(0, 2, 32, 3, GOLD);
  b.hline(0, 31, 2, GOLD_LIGHT);
  b.rect(0, 8, 32, 2, GOLD_DARK);
  for (const x of [1, 28]) {
    b.rect(x, 2, 3, 12, GOLD);
    b.rect(x + 2, 3, 1, 11, GOLD_DARK);
    b.rect(x - 1, 13, 5, 2, M.graphite.dk);
  }
  return { base };
}

export function stairs(): BufFurniture {
  const base = floorSheet(2, 1, 0, 0);
  const b = base.buf;
  for (let i = 0; i < 3; i++) {
    frontFace(b, 1 + i, 1 + i * 5, 30 - i * 2, 5, M.steelDark);
    b.hline(1 + i, 30 - i, 1 + i * 5, GOLD);
  }
  return { base };
}

export function pallet(): BufFurniture {
  const base = floorSheet(2, 1, 17);
  const b = base.buf;
  contact(b, 1, 8, 30, 10);
  for (const x of [2, 13, 24]) frontFace(b, x, 12, 5, 3, M.oakDark);
  topFace(b, 1, 8, 29, 4, M.oak);
  frontFace(b, 1, 11, 29, 2, M.oakDark);
  carton(b, 3, -3, 12, 13);
  carton(b, 16, -7, 12, 17);
  carton(b, 5, -12, 9, 9);
  return { base };
}

export function cage(): BufFurniture {
  const base = floorSheet(2, 1, 24);
  const b = base.buf;
  contact(b, 2, 9, 28, 8);
  b.rect(3, -18, 26, 29, '#505b66');
  carton(b, 5, -6, 10, 15);
  carton(b, 16, -8, 10, 17);
  carton(b, 6, -14, 10, 9);
  for (let y = -14; y <= 8; y += 4) b.hline(3, 28, y, '#a0aab3');
  for (let x = 4; x < 28; x += 4) b.vline(x, -18, 10, '#8795a1');
  b.rect(2, -19, 28, 2, '#d5dce1');
  b.rect(2, 10, 28, 3, '#747f89');
  for (const x of [2, 27]) {
    b.rect(x, -18, 2, 30, '#c2cbd1');
    b.rect(x, 13, 3, 3, '#2e333a');
  }
  return { base };
}

export function dock(): BufFurniture {
  const base = wallSheet(4);
  const b = base.buf;
  b.rect(1, -28, 62, 28, '#333e49');
  b.rect(5, -25, 54, 23, '#9ca7b0');
  for (let y = -23; y <= -3; y += 4) {
    b.hline(5, 58, y, '#c7ced3');
    b.hline(5, 58, y + 1, '#76828e');
  }
  b.rect(6, -5, 52, 4, M.graphite.dk);
  for (let x = 6; x <= 54; x += 8) b.rect(x, -5, 4, 4, GOLD);
  b.rect(2, -9, 3, 8, GOLD_DARK);
  b.rect(59, -9, 3, 8, GOLD_DARK);
  return { base };
}

export function light(): BufFurniture {
  const base = wallSheet(3);
  const b = base.buf;
  b.rect(4, -31, 40, 4, '#323d48');
  b.rect(6, -29, 36, 2, '#fff3d4');
  return { base };
}
