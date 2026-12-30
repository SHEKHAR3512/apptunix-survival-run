import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/gameConfig';
import { ptext } from './text';

type BtnId = 'left' | 'right' | 'jump' | 'power' | 'ability' | 'pause';
interface Btn { id: BtnId; x: number; y: number; r: number; label: string; color: number; rect?: Phaser.Geom.Rectangle; }

/**
 * On-screen controls for phones/tablets. Multi-touch: every active pointer is checked each
 * frame, so the player can run, jump and fire at the same time and slide a thumb between
 * LEFT and RIGHT without lifting it.
 */
export class TouchControls {
  private held = new Set<BtnId>();
  private pressed = new Set<BtnId>();
  private gfx: Phaser.GameObjects.Graphics;
  private buttons: Btn[];
  visible = true;

  constructor(private scene: Phaser.Scene) {
    scene.input.addPointer(4);
    const by = GAME_HEIGHT - 100;
    this.buttons = [
      // d-pad: generous rectangles so thumbs never miss
      { id: 'left', x: 95, y: by, r: 70, label: '<', color: 0xffffff, rect: new Phaser.Geom.Rectangle(0, GAME_HEIGHT - 260, 175, 260) },
      { id: 'right', x: 255, y: by, r: 70, label: '>', color: 0xffffff, rect: new Phaser.Geom.Rectangle(175, GAME_HEIGHT - 260, 185, 260) },
      { id: 'jump', x: GAME_WIDTH - 95, y: by, r: 74, label: 'A', color: 0x58d854 },
      { id: 'power', x: GAME_WIDTH - 255, y: by + 24, r: 58, label: 'B', color: 0x3cbcfc },
      { id: 'ability', x: GAME_WIDTH - 140, y: by - 150, r: 52, label: 'SP', color: 0xfcd848 },
      { id: 'pause', x: GAME_WIDTH - 44, y: 92, r: 34, label: 'II', color: 0xffffff },
    ];
    this.gfx = scene.add.graphics().setScrollFactor(0).setDepth(150);
    for (const b of this.buttons) ptext(scene, b.x, b.y, b.label, b.id === 'ability' || b.id === 'pause' ? 1.5 : 2.5, b.color, 0.5).setScrollFactor(0).setDepth(151).setAlpha(0.85);
    this.draw();
  }

  private hit(b: Btn, x: number, y: number): boolean {
    if (b.rect) return b.rect.contains(x, y);
    const extra = b.id === 'pause' ? 10 : 26; // forgiving touch radius
    return Phaser.Math.Distance.Between(x, y, b.x, b.y) <= b.r + extra;
  }

  /** Call once per frame before reading input. */
  update(): void {
    const now = new Set<BtnId>();
    for (const p of this.scene.input.manager.pointers) {
      if (!p || !p.isDown) continue;
      for (const b of this.buttons) if (this.hit(b, p.x, p.y)) { now.add(b.id); break; }
    }
    this.pressed.clear();
    now.forEach(id => { if (!this.held.has(id)) this.pressed.add(id); });
    const changed = now.size !== this.held.size || [...now].some(id => !this.held.has(id));
    this.held = now;
    if (changed) this.draw();
  }

  isDown(id: BtnId): boolean { return this.held.has(id); }
  justDown(id: BtnId): boolean { return this.pressed.has(id); }
  /** True if any pointer is currently on a control (so a tap there isn't treated as "advance dialogue"). */
  isOnControl(x: number, y: number): boolean { return this.buttons.some(b => this.hit(b, x, y)); }

  private draw(): void {
    const g = this.gfx; g.clear();
    for (const b of this.buttons) {
      const on = this.held.has(b.id);
      g.fillStyle(0x000000, on ? 0.55 : 0.3).fillCircle(b.x, b.y, b.r);
      g.lineStyle(4, b.color, on ? 0.95 : 0.5).strokeCircle(b.x, b.y, b.r);
    }
  }

  setVisible(v: boolean): void { this.visible = v; this.gfx.setVisible(v); }
}
