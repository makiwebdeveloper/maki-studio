import { h3 } from '../../art/surfaces/floor';
import { TILE } from '../constants';
import type { ExteriorLayout } from '../layout/exterior';

/** Cristas deixadas pelo limpa-neves, com a pista e a calçada livres no centro. */
export function drawSnowbanks(ctx: CanvasRenderingContext2D, exterior: ExteriorLayout): void {
  const { bounds, streetY, streetH } = exterior;
  for (const [edge, side] of [[streetY, -1], [streetY + streetH, 1]] as const) {
    const start = bounds.x * TILE;
    const end = (bounds.x + bounds.w) * TILE;
    for (let x = start; x < end; x += 2) {
      if (side < 0 && x >= -48 && x < -8) continue;
      const patch = h3(Math.floor(x / 8), edge, 0, 17) % 7;
      const h = 3 + patch + h3(x, edge, 0, 17) % 3;
      const top = side < 0 ? edge - h : edge;
      ctx.fillStyle = '#afc3d6';
      ctx.fillRect(x, top, 2, h);
      ctx.fillStyle = '#e6f0f8';
      ctx.fillRect(x, top, 2, h - 2);
      ctx.fillStyle = '#f6faff';
      ctx.fillRect(x, top, 2, 1);
    }
  }
}
