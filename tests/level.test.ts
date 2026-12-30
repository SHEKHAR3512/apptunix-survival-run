import { describe, it, expect } from 'vitest';
import { LEVEL, objects } from '../src/game/data/level1';
import { PHYSICS } from '../src/game/config/physicsConfig';
import { TILE, GROUND_ROW } from '../src/game/config/gameConfig';

// Reach derived from the tuned physics (measured in-browser: 146px full jump, 188px run-jump).
const g = PHYSICS.gravity;
const jumpHeightPx = (PHYSICS.jumpVelocity ** 2) / (2 * g);
const airTime = -PHYSICS.jumpVelocity / g + Math.sqrt((2 * jumpHeightPx) / (g * PHYSICS.fallMultiplier));
const jumpDistPx = airTime * PHYSICS.runSpeed;
const MAX_STEP = Math.floor(jumpHeightPx / TILE);          // tiles
const MAX_GAP = Math.floor(jumpDistPx / TILE);             // tiles
const TELEPORT_WALLS = new Set([362, 363, 364]);           // Layoff → HQ is a scripted transition

/** Height (in tiles above the bottom row) of the solid column rising from the floor; -1 = pit. */
function surface(col: number): number {
  const t = LEVEL.tiles; let r = LEVEL.rows - 1;
  if (t[r][col] < 0) return -1;
  while (r > 0 && t[r - 1][col] >= 0) r--;
  return LEVEL.rows - r;
}
const bridges = new Set(objects.filter(o => ['movePlat', 'glitchPlat', 'crumble'].includes(o.type)).flatMap(o => [o.col, o.col + 1, o.col + 2, o.col + 3]));

describe('level 1 completability (static)', () => {
  it('physics reach is sane', () => {
    expect(MAX_STEP).toBeGreaterThanOrEqual(4);
    expect(MAX_GAP).toBeGreaterThanOrEqual(5);
  });
  it('every step up is within jump height', () => {
    const bad: string[] = [];
    for (let c = 1; c < LEVEL.cols; c++) {
      if (TELEPORT_WALLS.has(c) || TELEPORT_WALLS.has(c - 1)) continue;
      const a = surface(c - 1), b = surface(c);
      if (a < 0 || b < 0) continue;
      if (b - a > MAX_STEP) bad.push(`col ${c}: step ${b - a}`);
    }
    expect(bad).toEqual([]);
  });
  it('every pit is jumpable or bridged by a platform', () => {
    const bad: string[] = [];
    for (let c = 0; c < LEVEL.cols; c++) {
      if (surface(c) >= 0) continue;
      let e = c; while (e < LEVEL.cols && surface(e) < 0) e++;
      const w = e - c; const bridged = [...Array(w).keys()].some(i => bridges.has(c + i));
      if (w > MAX_GAP && !bridged) bad.push(`pit ${c}-${e - 1} width ${w}`);
      if (w > MAX_GAP + 3) bad.push(`pit ${c}-${e - 1} too wide even with platform`);
      c = e;
    }
    expect(bad).toEqual([]);
  });
  it('has all seven stages in order and boss arenas on solid ground', () => {
    expect(LEVEL.zones.map(z => z.stage)).toEqual(['office-entry', 'manager-zone', 'code-zone', 'deadline-zone', 'tushar-encounter', 'layoff-boss', 'ai-headquarters']);
    for (const a of LEVEL.arenas) for (let c = a.from; c <= a.to; c++) expect(LEVEL.tiles[GROUND_ROW][c], `arena ${a.id} col ${c}`).toBeGreaterThanOrEqual(0);
  });
  it('checkpoints exist after the deadline section and before the Layoff boss, and a flag ends the level', () => {
    const cps = objects.filter(o => o.type === 'checkpoint');
    expect(cps.find(o => o.props!.id === 'cp_deadline')!.col).toBeLessThan(LEVEL.arenas[0].from);
    expect(cps.find(o => o.props!.id === 'cp_layoff')!.col).toBeLessThan(LEVEL.arenas[1].from);
    expect(objects.find(o => o.type === 'flag')!.col).toBeGreaterThan(LEVEL.arenas[2].to);
  });
});
