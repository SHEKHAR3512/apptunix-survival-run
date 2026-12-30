import Phaser from 'phaser';
import { Ability } from './Ability';
import { ABILITY } from '../config/physicsConfig';
import type { IGame } from '../types';

/** Shekhar: temporarily disables technical obstacles within a radius (spec §4.1). */
export class DebugMode extends Ability {
  readonly name = 'DEBUG MODE';
  readonly radius = ABILITY.debugRadius;
  private ring: Phaser.GameObjects.Graphics;
  private aura: Phaser.GameObjects.Graphics;
  constructor(scene: IGame) {
    super(scene, ABILITY.debugCooldownMs, ABILITY.debugDurationMs);
    this.ring = scene.add.graphics().setDepth(40);
    this.aura = scene.add.graphics().setDepth(5);
  }
  protected onActivate(): void {
    const p = this.scene.player;
    this.scene.sfx('debug');
    p.playSpecial();
    this.scene.events.emit('debug-pulse', p.x, p.y, this.radius);
    // expanding scan ring
    const ring = this.ring; const state = { r: 10 };
    this.scene.tweens.add({ targets: state, r: this.radius, duration: 380, ease: 'Cubic.out',
      onUpdate: () => { ring.clear(); ring.lineStyle(4, 0xb8f818, 1 - state.r / this.radius * 0.6).strokeCircle(p.x, p.y - 20, state.r); },
      onComplete: () => ring.clear() });
    this.scene.floatText(p.x, p.y - 60, 'DEBUG MODE!', 0xb8f818);
  }
  update(now: number): void {
    this.aura.clear();
    if (!this.isActive(now)) return;
    const p = this.scene.player;
    const t = now / 120;
    this.aura.lineStyle(2, 0xb8f818, 0.35).strokeCircle(p.x, p.y - 20, this.radius);
    for (let i = 0; i < 8; i++) {
      const a = t + i * Math.PI / 4;
      this.aura.fillStyle(0xb8f818, 0.8).fillRect(p.x + Math.cos(a) * 30 - 2, p.y - 24 + Math.sin(a) * 30 - 2, 4, 4);
    }
  }
  destroy(): void { this.ring.destroy(); this.aura.destroy(); }
}
