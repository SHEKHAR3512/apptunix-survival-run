import Phaser from 'phaser';
import { DialogueLine, SPEAKERS, linesFor, BLOCKING_TRIGGERS } from '../data/dialogues';
import { Audio$ } from '../audio/AudioSystem';
import { ptext } from '../ui/text';
import { fontSafe } from '../art/font';
import { GAME_WIDTH } from '../config/gameConfig';
import type { CharacterId } from './GameSession';

/**
 * Event-based dialogue (spec §14.5). Lines type out in a small top box; ordinary lines
 * advance automatically without pausing gameplay. Boss intros are blocking and wait for
 * ENTER/SPACE after each line. Voice plays only when the clip exists (manifest).
 */
export class DialogueSystem {
  private queue: { line: DialogueLine; blocking: boolean }[] = [];
  private current: { line: DialogueLine; blocking: boolean } | null = null;
  private shown = 0; private lineDoneAt = 0; private elapsed = 0;
  private box: Phaser.GameObjects.Container;
  private portrait: Phaser.GameObjects.Image; private nameT: Phaser.GameObjects.BitmapText; private textT: Phaser.GameObjects.BitmapText;
  private prompt: Phaser.GameObjects.BitmapText; private voiceTag: Phaser.GameObjects.BitmapText;
  private fullText = '';
  private onBlockingDone: (() => void) | null = null;
  constructor(private scene: Phaser.Scene, private character: CharacterId) {
    const w = 900, h = 96, x = (GAME_WIDTH - w) / 2, y = 124;
    const bg = scene.add.graphics();
    bg.fillStyle(0x000000, 0.88).fillRect(0, 0, w, h).lineStyle(4, 0xffffff).strokeRect(2, 2, w - 4, h - 4);
    bg.fillStyle(0x1a1a3a).fillRect(10, 10, 76, 76);
    this.portrait = scene.add.image(48, 48, 'shekhar', 0).setScale(1.5);
    this.nameT = ptext(scene, 100, 12, '', 1, 0xfcd848);
    this.textT = ptext(scene, 100, 38, '', 1, 0xffffff).setMaxWidth(w - 120);
    this.prompt = ptext(scene, w - 30, h - 24, 'v', 1, 0xfcd848);
    this.voiceTag = ptext(scene, w - 150, 12, '', 1, 0x7c7c7c);
    this.box = scene.add.container(x, y, [bg, this.portrait, this.nameT, this.textT, this.prompt, this.voiceTag]).setScrollFactor(0).setDepth(110).setVisible(false);
  }
  get isBlocking(): boolean { return !!this.current?.blocking || this.queue.some(q => q.blocking); }
  get busy(): boolean { return !!this.current; }

  /** Queue all lines for a trigger. Returns false if there are none for this character. */
  play(trigger: string, onDone?: () => void): boolean {
    const lines = linesFor(trigger, this.character);
    if (!lines.length) { onDone?.(); return false; }
    const blocking = BLOCKING_TRIGGERS.has(trigger);
    if (blocking) { this.queue = this.queue.filter(q => q.blocking); if (this.current && !this.current.blocking) this.current = null; this.onBlockingDone = onDone ?? null; }
    lines.forEach(line => this.queue.push({ line, blocking }));
    if (!blocking && onDone) this.scene.time.delayedCall(10, onDone);
    if (!this.current) this.next();
    return true;
  }
  private next(): void {
    const wasBlocking = this.current?.blocking;
    this.current = this.queue.shift() ?? null;
    if (!this.current) {
      this.box.setVisible(false); Audio$.stopVoice();
      if (wasBlocking && this.onBlockingDone) { const cb = this.onBlockingDone; this.onBlockingDone = null; cb(); }
      return;
    }
    const { line } = this.current;
    const sp = SPEAKERS[line.speaker];
    this.portrait.setTexture(sp.portrait, sp.frame ?? 0).setScale(sp.frame !== undefined ? 1.5 : 2.5).setCrop();
    if (sp.frame !== undefined) this.portrait.setCrop(0, 0, 32, 30).setPosition(48, 60); else this.portrait.setPosition(48, 48);
    this.nameT.setText(fontSafe(sp.name)).setTint(sp.color);
    this.fullText = fontSafe(line.text);
    this.shown = 0; this.elapsed = 0; this.lineDoneAt = 0;
    this.textT.setText('');
    this.box.setVisible(true);
    const hasVoice = Audio$.playVoice(line.audio);
    this.voiceTag.setText(hasVoice ? 'VOICE' : '');
  }
  /** ENTER/SPACE pressed. Returns true if the dialogue consumed the input. */
  advance(): boolean {
    if (!this.current || !this.current.blocking) return false;
    if (this.shown < this.fullText.length) { this.shown = this.fullText.length; this.textT.setText(this.fullText); return true; }
    this.next(); return true;
  }
  update(deltaMs: number): void {
    if (!this.current) return;
    this.elapsed += deltaMs;
    if (this.shown < this.fullText.length) {
      const n = Math.min(this.fullText.length, Math.floor(this.elapsed / 22));
      if (n !== this.shown) { this.shown = n; this.textT.setText(this.fullText.slice(0, n)); }
      if (this.shown >= this.fullText.length) this.lineDoneAt = this.elapsed;
    } else if (!this.lineDoneAt) this.lineDoneAt = this.elapsed;
    this.prompt.setVisible(this.current.blocking && this.shown >= this.fullText.length && Math.floor(this.elapsed / 300) % 2 === 0);
    if (!this.current.blocking && this.lineDoneAt) {
      const hold = Math.max(1300, this.fullText.length * 35);
      if (this.elapsed - this.lineDoneAt > hold) this.next();
    }
  }
  clear(): void { this.queue = []; this.current = null; this.box.setVisible(false); Audio$.stopVoice(); this.onBlockingDone = null; }
}
