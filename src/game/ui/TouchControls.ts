import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/gameConfig';
import { ptext } from './text';
import { Pad } from './Gamepad';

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
    // compact buttons (drawn small, but touch zones stay generous)
    this.buttons = [
      { id: 'pause', x: W - 40, y: 92, r: 26, label: 'II', color: 0xffffff, zone: new Ci(W - 40, 92, 44) },
      { id: 'ability', x: W - 250, y: H - 190, r: 36, label: 'SP', color: 0xfcd848, zone: new Ci(W - 250, H - 190, 56) },
      { id: 'jump', x: W - 95, y: H - 95, r: 62, label: 'A', color: 0x58d854, zone: new R(W - 190, H - 250, 190, 250) },
      { id: 'power', x: W - 255, y: H - 75, r: 46, label: 'B', color: 0x3cbcfc, zone: new R(W - 330, H - 140, 140, 140) },
      { id: 'left', x: 80, y: H - 90, r: 56, label: '<', color: 0xffffff, zone: new R(0, H - 250, 150, 250) },
      { id: 'right', x: 220, y: H - 90, r: 56, label: '>', color: 0xffffff, zone: new R(150, H - 250, 160, 250) },
    ];
    this.gfx = scene.add.graphics().setScrollFactor(0).setDepth(150);
    for (const b of this.buttons) {
      const size = b.id === 'ability' || b.id === 'pause' ? 1.5 : 2;
      this.labels.push(ptext(scene, b.x, b.y, b.label, size, b.color, 0.5).setScrollFactor(0).setDepth(151).setAlpha(0.8));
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
    // controller connected: hide the on-screen buttons and ignore touches on them
    if (Pad.connected === this.visible) this.setVisible(!Pad.connected);
    if (!this.visible) { this.held.clear(); this.pressed.clear(); this.latched.clear(); return; }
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
  isOnControl(x: number, y: number): boolean { return this.visible && !!this.find(x, y); }

  private draw(): void {
    const g = this.gfx; g.clear();
    for (const b of this.buttons) {
      const on = this.held.has(b.id);
      g.fillStyle(on ? b.color : 0x000000, on ? 0.3 : 0.2).fillCircle(b.x, b.y, b.r);
      g.lineStyle(3, b.color, on ? 0.95 : 0.45).strokeCircle(b.x, b.y, b.r);
    }
  }

  setVisible(v: boolean): void {
    this.visible = v; this.gfx.setVisible(v);
    this.labels.forEach(l => l.setVisible(v));
  }
}
