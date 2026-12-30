import { Ability } from './Ability';
import { ABILITY } from '../config/physicsConfig';
import type { IGame } from '../types';

/** Mohit: drink coffee → faster movement & acceleration for 4s (spec §4.2). */
export class CoffeeRush extends Ability {
  readonly name = 'COFFEE RUSH';
  private lastSteam = 0;
  constructor(scene: IGame) { super(scene, ABILITY.coffeeCooldownMs, ABILITY.coffeeDurationMs); }
  protected onActivate(): void {
    const p = this.scene.player;
    this.scene.sfx('coffee');
    p.playSpecial();
    this.scene.floatText(p.x, p.y - 60, 'COFFEE RUSH!', 0xfc9838);
  }
  update(now: number): void {
    if (!this.isActive(now)) return;
    const p = this.scene.player;
    if (now - this.lastSteam > 60) {
      this.lastSteam = now;
      const s = this.scene.add.image(p.x - p.facing * 14, p.y - 20 + Math.random() * 30, 'steam').setDepth(9).setAlpha(0.8);
      this.scene.tweens.add({ targets: s, alpha: 0, x: s.x - p.facing * 24, y: s.y - 10, duration: 300, onComplete: () => s.destroy() });
    }
  }
  speedMul(now: number): number { return this.isActive(now) ? ABILITY.coffeeSpeedMul : 1; }
  accelMul(now: number): number { return this.isActive(now) ? ABILITY.coffeeAccelMul : 1; }
}
