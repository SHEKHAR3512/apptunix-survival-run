import Phaser from 'phaser';
import { StateMachine } from '../systems/StateMachine';
import type { IGame } from '../types';

export type BossState = 'INTRO' | 'IDLE' | 'WARNING' | 'ATTACK' | 'VULNERABLE' | 'DAMAGED' | 'DEFEATED';
export interface ArenaGeom { x0: number; x1: number; groundY: number; }

/** Hooks the boss needs from the scene beyond IGame. */
export interface IBossScene extends IGame {
  addBeam(x: number, y: number, w: number, h: number, warnMs: number, activeMs: number, owner: BossBase): void;
  clearBeams(owner: BossBase): void;
  marker(x: number, ms: number): void;
  setBossHealth(name: string, hp: number, max: number, phase?: string): void;
  arenaPlatforms: import('../entities/platforms').ArenaPlatform[];
  triggerDialogue(id: string): void;
}

/**
 * Explicit boss state machine (spec §14.3). Every timer is tracked and cleared on
 * state change / destroy, and a watchdog forces recovery if an attack ever stalls.
 */
export abstract class BossBase extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;
  declare scene: IBossScene;
  abstract readonly bossName: string;
  hp: number;
  readonly fsm: StateMachine<BossState>;
  private timers: Phaser.Time.TimerEvent[] = [];
  protected attackIndex = 0;
  private interruptedThisCycle = false;

  constructor(scene: IBossScene, x: number, y: number, key: string, public maxHp: number, public arena: ArenaGeom) {
    super(scene, x, y, key, 0);
    scene.add.existing(this); scene.physics.add.existing(this);
    this.hp = maxHp;
    this.fsm = new StateMachine<BossState>('INTRO', { DEFEATED: [] }, (s) => this.onState(s));
  }

  get alive(): boolean { return !this.fsm.is('DEFEATED'); }
  get vulnerable(): boolean { return this.fsm.is('VULNERABLE'); }

  /** Schedule a callback that is cancelled automatically on interrupt/defeat/destroy. */
  protected after(ms: number, fn: () => void): void {
    const t = this.scene.time.delayedCall(ms, () => { this.timers = this.timers.filter(x => x !== t); if (this.active && this.alive) fn(); });
    this.timers.push(t);
  }
  protected clearTimers(): void { this.timers.forEach(t => t.remove(false)); this.timers = []; }

  begin(): void { this.go('IDLE'); this.cycle(); this.syncHud(); }
  protected go(s: BossState): void { this.fsm.go(s, this.scene.gameTime, true); }
  protected onState(_s: BossState): void {}
  syncHud(): void { this.scene.setBossHealth(this.bossName, this.hp, this.maxHp, this.phaseLabel()); }
  protected phaseLabel(): string | undefined { return undefined; }

  /** One full IDLE → WARNING → ATTACK → VULNERABLE loop. Subclasses implement attack(). */
  protected cycle(): void {
    if (!this.alive) return;
    this.interruptedThisCycle = false;
    this.go('IDLE');
    this.after(this.idleMs(), () => {
      this.go('WARNING'); this.scene.sfx('warn');
      this.after(this.warnMs(), () => {
        this.go('ATTACK');
        const dur = this.attack(this.attackIndex++);
        if (dur >= 0) this.after(dur, () => this.openVulnerable()); // <0 = attack opens the window itself
      });
    });
  }
  protected openVulnerable(): void {
    this.go('VULNERABLE');
    this.after(this.vulnerableMs(), () => { this.closeVulnerable(); this.cycle(); });
  }
  protected closeVulnerable(): void {}
  protected idleMs(): number { return 900; }
  protected warnMs(): number { return 750; }
  protected vulnerableMs(): number { return 2400; }
  /** Perform attack #i; return its duration in ms (or -1 if it calls openVulnerable itself). */
  protected abstract attack(i: number): number;

  /** Player landed a valid hit. */
  hit(): boolean {
    if (!this.vulnerable) return false;
    this.hp -= 1;
    this.scene.sfx('bosshit'); this.scene.shake(180, 0.006);
    this.scene.addScore(1000, this.x, this.y - this.displayHeight);
    this.clearTimers();
    this.syncHud();
    if (this.hp <= 0) { this.defeat(); return true; }
    this.go('DAMAGED');
    this.flash();
    this.onDamaged();
    this.after(this.damagedMs(), () => this.cycle());
    return true;
  }
  protected damagedMs(): number { return 900; }
  protected onDamaged(): void {}
  protected flash(): void {
    let n = 0;
    const ev = this.scene.time.addEvent({ delay: 70, repeat: 9, callback: () => { n++; if (this.active) this.setTintFill(n % 2 ? 0xffffff : 0xff4040); if (n >= 10 && this.active) this.clearTint(); } });
    this.timers.push(ev);
    this.scene.time.delayedCall(760, () => this.active && this.clearTint());
  }

  /** Debug Mode interrupt: cancels the current warning/attack and opens a short weak window. */
  interrupt(): boolean {
    if (!this.alive || this.interruptedThisCycle || !this.fsm.is('WARNING', 'ATTACK')) return false;
    this.interruptedThisCycle = true;
    this.clearTimers(); this.scene.clearBeams(this); this.cancelAttack();
    this.scene.floatText(this.x, this.y - this.displayHeight - 10, 'ATTACK INTERRUPTED!', 0xb8f818);
    this.openVulnerable();
    return true;
  }
  protected cancelAttack(): void {}

  defeat(): void {
    this.clearTimers(); this.scene.clearBeams(this);
    this.go('DEFEATED');
    this.onDefeat();
    this.scene.events.emit('boss-defeated', this);
  }
  protected abstract onDefeat(): void;

  /** Contact with the boss body hurts unless it's vulnerable or defeated. */
  contactHarmful(): boolean { return this.alive && !this.fsm.is('VULNERABLE', 'DAMAGED', 'INTRO'); }

  /** Watchdog: called every frame. Recovers if stuck in WARNING/ATTACK for too long. */
  tick(now: number): void {
    if (this.alive && this.fsm.is('WARNING', 'ATTACK', 'IDLE') && this.fsm.timeIn(now) > 15000) {
      this.clearTimers(); this.scene.clearBeams(this); this.cancelAttack(); this.cycle();
    }
  }

  destroy(fromScene?: boolean): void { this.clearTimers(); super.destroy(fromScene); }
}
