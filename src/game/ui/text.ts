import Phaser from 'phaser';
import { FONT_KEY, fontSafe } from '../art/font';

/** Pixel-font text helper. size is in multiples of 16px. */
export function ptext(scene: Phaser.Scene, x: number, y: number, s: string, size = 1, color = 0xffffff, origin = 0): Phaser.GameObjects.BitmapText {
  return scene.add.bitmapText(x, y, FONT_KEY, fontSafe(s), 16 * size).setTint(color).setOrigin(origin, origin === 0.5 ? 0.5 : 0);
}
export function setPText(t: Phaser.GameObjects.BitmapText, s: string): void { t.setText(fontSafe(s)); }

/** Drop-shadowed title text. */
export function shadowText(scene: Phaser.Scene, x: number, y: number, s: string, size: number, color: number): Phaser.GameObjects.Container {
  const sh = ptext(scene, 4, 4, s, size, 0x000000, 0.5);
  const fg = ptext(scene, 0, 0, s, size, color, 0.5);
  return scene.add.container(x, y, [sh, fg]);
}

/** Keyboard-navigable vertical menu. Every item must have a working action (spec: no fake buttons). */
export class Menu {
  private items: Phaser.GameObjects.BitmapText[] = [];
  private cursor: Phaser.GameObjects.BitmapText;
  index = 0;
  enabled = true;
  constructor(private scene: Phaser.Scene, x: number, y: number, private entries: { label: string; action: () => void }[], private onMove?: () => void, spacing = 40, private onSelect?: () => void) {
    entries.forEach((e, i) => {
      const t = ptext(scene, x, y + i * spacing, e.label, 1.5, 0xffffff, 0).setScrollFactor(0);
      // tap / click support (mobile + mouse)
      t.setInteractive({ useHandCursor: true, hitArea: new Phaser.Geom.Rectangle(-40, -10, Math.max(t.width, 320) + 80, 44), hitAreaCallback: Phaser.Geom.Rectangle.Contains });
      t.on('pointerdown', () => { if (!this.enabled) return; this.index = i; this.refresh(); this.select(); });
      this.items.push(t);
    });
    this.cursor = ptext(scene, x - 36, y, '>', 1.5, 0xfcd848).setScrollFactor(0);
    const kb = scene.input.keyboard!;
    kb.on('keydown-UP', this.up, this); kb.on('keydown-DOWN', this.down, this);
    kb.on('keydown-ENTER', this.select, this);
    scene.events.once('shutdown', () => this.destroy());
    this.refresh();
  }
  setDepth(d: number): this { this.items.forEach(i => i.setDepth(d)); this.cursor.setDepth(d); return this; }
  setLabel(i: number, label: string): void { this.items[i].setText(label.toUpperCase()); }
  private up(): void { if (!this.enabled) return; this.index = (this.index + this.entries.length - 1) % this.entries.length; this.onMove?.(); this.refresh(); }
  private down(): void { if (!this.enabled) return; this.index = (this.index + 1) % this.entries.length; this.onMove?.(); this.refresh(); }
  private select(): void { if (!this.enabled) return; this.onSelect?.(); this.entries[this.index].action(); }
  private refresh(): void {
    this.items.forEach((t, i) => t.setTint(i === this.index ? 0xfcd848 : 0xffffff));
    const it = this.items[this.index]; this.cursor.setPosition(it.x - 36, it.y);
  }
  destroy(): void {
    const kb = this.scene.input.keyboard; if (!kb) return;
    kb.off('keydown-UP', this.up, this); kb.off('keydown-DOWN', this.down, this); kb.off('keydown-ENTER', this.select, this);
  }
  get objects(): Phaser.GameObjects.GameObject[] { return [...this.items, this.cursor]; }
}
