/** Pure cooldown/duration timer driven by an external clock (scene time), so pause freezes it. */
export class Cooldown {
  private readyAt = 0;
  private activeUntil = 0;
  constructor(public cooldownMs: number, public durationMs: number) {}
  canActivate(now: number): boolean { return now >= this.readyAt; }
  activate(now: number): boolean {
    if (!this.canActivate(now)) return false;
    this.activeUntil = now + this.durationMs;
    this.readyAt = now + this.cooldownMs;
    return true;
  }
  isActive(now: number): boolean { return now < this.activeUntil; }
  /** 0 = ready, 1 = just used */
  remainingFraction(now: number): number {
    if (now >= this.readyAt) return 0;
    return (this.readyAt - now) / this.cooldownMs;
  }
  remainingMs(now: number): number { return Math.max(0, this.readyAt - now); }
  reset(): void { this.readyAt = 0; }
  /** Shift timers forward (used when the scene clock is reset on respawn). */
  clear(): void { this.readyAt = 0; this.activeUntil = 0; }
}
