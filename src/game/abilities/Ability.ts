import { Cooldown } from '../systems/Cooldown';
import type { IGame } from '../types';

export abstract class Ability {
  abstract readonly name: string;
  readonly cooldown: Cooldown;
  constructor(protected scene: IGame, cooldownMs: number, durationMs: number) { this.cooldown = new Cooldown(cooldownMs, durationMs); }
  tryActivate(now: number): boolean {
    if (!this.cooldown.activate(now)) { this.scene.sfx('denied'); return false; }
    this.onActivate(now); return true;
  }
  isActive(now: number): boolean { return this.cooldown.isActive(now); }
  protected abstract onActivate(now: number): void;
  update(_now: number): void {}
  destroy(): void {}
  /** speed multipliers applied by the shared controller */
  speedMul(_now: number): number { return 1; }
  accelMul(_now: number): number { return 1; }
}
