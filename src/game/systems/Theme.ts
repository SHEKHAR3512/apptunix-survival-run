import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, TILE } from '../config/gameConfig';

export type ThemeId = 'classic' | 'winter';
const KEY = 'asr_theme';

/** Visual theme (persisted). Gameplay is identical in every theme. */
export const Theme = {
  get current(): ThemeId { try { return localStorage.getItem(KEY) === 'winter' ? 'winter' : 'classic'; } catch { return 'classic'; } },
  set(t: ThemeId): void { try { localStorage.setItem(KEY, t); } catch { /* private mode */ } },
  toggle(): ThemeId { const t: ThemeId = this.current === 'winter' ? 'classic' : 'winter'; this.set(t); return t; },
  get winter(): boolean { return this.current === 'winter'; },
  label(): string { return `THEME: ${this.current === 'winter' ? 'WINTER SNOW' : 'CLASSIC'}`; },
  /** Winter sky: light skies turn pale icy blue, dark skies turn deep frosty navy. */
  sky(color: number): number {
    if (!this.winter) return color;
    const c = Phaser.Display.Color.ValueToColor(color);
    const bright = (c.red + c.green + c.blue) / 3 > 90;
    const to = Phaser.Display.Color.ValueToColor(bright ? 0xb8d4f4 : 0x1a2a52);
    const k = bright ? 0.6 : 0.4;
    return Phaser.Display.Color.GetColor(
      Phaser.Math.Linear(c.red, to.red, k), Phaser.Math.Linear(c.green, to.green, k), Phaser.Math.Linear(c.blue, to.blue, k));
  },
};

/** Screen-space snowfall. Returns a container you can show/hide. */
export function addSnowfall(scene: Phaser.Scene, count = 80, depth = 95): Phaser.GameObjects.Container {
  const box = scene.add.container(0, 0).setScrollFactor(0).setDepth(depth);
  const flakes: { o: Phaser.GameObjects.Rectangle; vy: number; ph: number; amp: number }[] = [];
  for (let i = 0; i < count; i++) {
    const s = Phaser.Math.Between(0, 3) === 0 ? 6 : Phaser.Math.Between(0, 1) ? 4 : 2;
    const o = scene.add.rectangle(Math.random() * GAME_WIDTH, Math.random() * GAME_HEIGHT, s, s, 0xffffff, s === 2 ? 0.6 : 0.9);
    box.add(o);
    flakes.push({ o, vy: 30 + s * 12 + Math.random() * 30, ph: Math.random() * 6.28, amp: 10 + Math.random() * 25 });
  }
  let last = 0;
  const step = (time: number) => {
    const dt = last ? Math.min(50, time - last) / 1000 : 0; last = time;
    if (!box.visible) return;
    for (const f of flakes) {
      f.o.y += f.vy * dt; f.ph += dt * 1.5;
      f.o.x += Math.cos(f.ph) * f.amp * dt;
      if (f.o.y > GAME_HEIGHT + 8) { f.o.y = -8; f.o.x = Math.random() * GAME_WIDTH; }
      if (f.o.x < -8) f.o.x = GAME_WIDTH + 4; else if (f.o.x > GAME_WIDTH + 8) f.o.x = -4;
    }
  };
  scene.events.on('update', step);
  scene.events.once('shutdown', () => scene.events.off('update', step));
  return box;
}

/** Snow caps on every tile top that is open to the sky (world space). */
export function addSnowCaps(scene: Phaser.Scene, tiles: number[][], depth = 11): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics().setDepth(depth);
  for (let r = 0; r < tiles.length; r++) for (let c = 0; c < tiles[r].length; c++) {
    if (tiles[r][c] < 0 || (r > 0 && tiles[r - 1][c] >= 0)) continue;
    const x = c * TILE, y = r * TILE;
    g.fillStyle(0xffffff, 1).fillRect(x, y - 4, TILE, 8);
    g.fillStyle(0xdcecff, 1).fillRect(x, y + 4, TILE, 2);
    // lumpy top edge + a little icicle now and then
    const seed = (c * 7 + r * 13) % 5;
    g.fillStyle(0xffffff, 1).fillRect(x + 4 + seed * 3, y - 8, 10, 4);
    if (seed === 0 && (r + 1 >= tiles.length || tiles[r + 1][c] < 0)) g.fillStyle(0xcfe8ff, 1).fillRect(x + 14, y + TILE, 4, 8);
  }
  return g;
}
