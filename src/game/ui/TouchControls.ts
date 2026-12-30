import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/gameConfig';
import { ptext } from './text';

type BtnId = 'left' | 'right' | 'jump' | 'power' | 'ability' | 'pause';
interface Btn {
  id: BtnId; x: number; y: number; r: number; label: string; color: number;
  /** Touch zone; much bigger than the drawn circle so thumbs never miss. */
  zone: Phaser.Geom.Rectangle | Phaser.Geom.Circle;
}

/**
 * On-screen controls for phones/tablets.
 * - Multi-touch: run + jump + shoot at the same time.
 * - Slide a thumb between LEFT and RIGHT (or onto JUMP) without lifting it.
 * - Presses are latched from pointerdown events, so even a very quick tap on JUMP is never lost
 *   between frames; "held" is re-evaluated every frame from all active pointers.
 */
export class TouchControls {
  private held = new Set<BtnId>();
  private pressed = new Set<BtnId>();
  private latched = new Set<BtnId>();
  private gfx: Phaser.GameObjects.Graphics;
  private labels: Phaser.GameObjects.BitmapText[] = [];
  private buttons: Btn[];
  visible = true;

  constructor(private scene: Phaser.Scene) {
    scene.input.addPointer(4);
    const W = GAME_WIDTH, H = GAME_HEIGHT;
    const R = Phaser.Geom.Rectangle, Ci = Phaser.Geom.Circle;
    this.buttons = [
      { id: 'pause', x: W - 50, y: 100, r: 36, label: 'II', color: 0xffffff, zone: new Ci(W - 50, 100, 56) },
      // right thumb: JUMP is the biggest target, covering the whole bottom-right corner
      { id: 'ability', x: W - 330, y: H - 250, r: 50, label: 'SP', color: 0xfcd848, zone: new Ci(W - 330, H - 250, 78) },
      { id: 'jump', x: W - 130, y: H - 130, r: 96, label: 'A', color: 0x58d854, zone: new R(W - 260, H - 330, 260, 330) },
      { id: 'power', x: W - 350, y: H - 100, r: 70, label: 'B', color: 0x3cbcfc, zone: new R(W - 470, H - 190, 210, 190) },
      // left thumb: a split pad covering the bottom-left corner
      { id: 'left', x: 110, y: H - 120, r: 84, label: '<', color: 0xffffff, zone: new R(0, H - 330, 205, 330) },
      { id: 'right', x: 300, y: H - 120, r: 84, label: '>', color: 0xffffff, zone: new R(205, H - 330, 215, 330) },
    ];
    this.gfx = scene.add.graphics().setScrollFactor(0).setDepth(150);
    for (const b of this.buttons) {
      const size = b.id === 'ability' || b.id === 'pause' ? 2 : 3;
      this.labels.push(ptext(scene, b.x, b.y, b.label, size, b.color, 0.5).setScrollFactor(0).setDepth(151).setAlpha(0.9));
    }
    // latch every press the moment it happens
    scene.input.on('pointerdown', (p: Phaser.Input.Pointer) => { const b = this.find(p.x, p.y); if (b) this.latched.add(b.id); });
    this.draw();
  }

  private find(x: number, y: number): Btn | undefined {
    return this.buttons.find(b => b.zone.contains(x, y));
  }

  /** Call once per frame before reading input. */
  update(): void {
    const now = new Set<BtnId>();
    for (const p of this.scene.input.manager.pointers) {
      if (!p || !p.isDown) continue;
      const b = this.find(p.x, p.y);
      if (b) now.add(b.id);
    }
    this.pressed.clear();
    // new presses: latched taps (even if already released) + thumbs that slid onto a button
    this.latched.forEach(id => this.pressed.add(id));
    now.forEach(id => { if (!this.held.has(id)) this.pressed.add(id); });
    this.latched.clear();
    const changed = now.size !== this.held.size || [...now].some(id => !this.held.has(id));
    this.held = now;
    if (changed) this.draw();
  }

  isDown(id: BtnId): boolean { return this.held.has(id); }
  justDown(id: BtnId): boolean { return this.pressed.has(id); }
  /** True if (x, y) is on one of the controls. */
  isOnControl(x: number, y: number): boolean { return !!this.find(x, y); }

  private draw(): void {
    const g = this.gfx; g.clear();
    for (const b of this.buttons) {
      const on = this.held.has(b.id);
      g.fillStyle(on ? b.color : 0x000000, on ? 0.35 : 0.28).fillCircle(b.x, b.y, b.r);
      g.lineStyle(5, b.color, on ? 1 : 0.55).strokeCircle(b.x, b.y, b.r);
    }
  }

  setVisible(v: boolean): void {
    this.visible = v; this.gfx.setVisible(v);
    this.labels.forEach(l => l.setVisible(v));
  }
}
