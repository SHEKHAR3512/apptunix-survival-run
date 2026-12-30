import Phaser from 'phaser';
import { PHYSICS } from '../config/physicsConfig';
import { StateMachine } from '../systems/StateMachine';
import type { CharacterId } from '../systems/GameSession';
import type { Ability } from '../abilities/Ability';
import { DebugMode } from '../abilities/DebugMode';
import { CoffeeRush } from '../abilities/CoffeeRush';
import type { IGame } from '../types';

export type PlayerState = 'IDLE' | 'RUNNING' | 'JUMPING' | 'FALLING' | 'DAMAGED' | 'INVINCIBLE' | 'DEAD' | 'SPECIAL_ABILITY' | 'VICTORY';

export interface PlayerInput { left: boolean; right: boolean; jumpDown: boolean; jumpHeld: boolean; abilityDown: boolean; }

/**
 * Shared player controller for both heroes (spec §14.1). Character differences come
 * from config + the Ability instance. Movement is hand-tuned on top of Arcade Physics:
 * acceleration/skid, variable jump, coyote time, jump buffering, corner correction.
 */
export class Player extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;
  readonly fsm: StateMachine<PlayerState>;
  readonly ability: Ability;
  facing: 1 | -1 = 1;
  controlsEnabled = true;
  invulnerableUntil = 0;
  starUntil = 0;          // energy drink invincibility
  speedBoostUntil = 0;    // coffee item
  debugAuraUntil = 0;     // debugging tool item
  shieldHits = 0;         // energy drink leaves a 2-hit shield
  private coyoteUntil = 0;
  private bufferUntil = 0;
  private controlLockUntil = 0;
  private specialUntil = 0;
  private landUntil = 0;
  private wasGrounded = true;
  private prevVy = 0;
  private jumping = false;
  onHeadBump?: (x: number, y: number) => void;
  input$: PlayerInput = { left: false, right: false, jumpDown: false, jumpHeld: false, abilityDown: false };

  constructor(public scene: IGame, x: number, y: number, public charId: CharacterId) {
    super(scene, x, y, charId, 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 1).setDepth(20);
    this.body.setSize(PHYSICS.bodyWidth, PHYSICS.bodyHeight).setOffset((32 - PHYSICS.bodyWidth) / 2, 48 - PHYSICS.bodyHeight);
    this.body.setMaxVelocity(2000, PHYSICS.maxFallSpeed);
    this.body.setCollideWorldBounds(true);
    this.body.onWorldBounds = true;
    this.fsm = new StateMachine<PlayerState>('IDLE', {
      DEAD: [],              // terminal (scene restarts)
      VICTORY: [],           // terminal
    }, (s) => this.onEnterState(s));
    this.ability = charId === 'shekhar' ? new DebugMode(scene) : new CoffeeRush(scene);
    this.play(`${charId}_idle`);
  }

  get pstate(): PlayerState { return this.fsm.state; }
  get isDead(): boolean { return this.fsm.is('DEAD'); }
  get grounded(): boolean { return this.body.blocked.down || this.body.touching.down; }
  isInvulnerable(now: number): boolean { return now < this.invulnerableUntil || now < this.starUntil; }
  hasStar(now: number): boolean { return now < this.starUntil; }

  private onEnterState(s: PlayerState): void {
    const id = this.charId;
    const anim: Partial<Record<PlayerState, string>> = {
      DAMAGED: 'hurt', DEAD: 'dead', SPECIAL_ABILITY: 'special', VICTORY: 'victory',
    };
    const a = anim[s];
    if (a) this.play(`${id}_${a}`, true);
  }

  playSpecial(): void {
    if (this.isDead) return;
    this.specialUntil = this.scene.gameTime + 320;
    this.fsm.go('SPECIAL_ABILITY', this.scene.gameTime);
  }

  update(now: number, deltaMs: number): void {
    const dt = Math.min(deltaMs, 50) / 1000;
    const body = this.body;
    if (this.fsm.is('DEAD')) return;
    if (this.fsm.is('VICTORY')) { body.setVelocityX(0); return; }

    const inp = this.input$;
    const locked = !this.controlsEnabled || now < this.controlLockUntil;
    const grounded = this.grounded;

    // landing
    if (grounded && !this.wasGrounded) {
      this.jumping = false;
      if (this.prevVy > 380) { this.landUntil = now + 90; this.scene.puff(this.x, this.y, 'dust', 2); this.scene.sfx('land'); }
    }
    if (grounded) this.coyoteUntil = now + PHYSICS.coyoteMs;

    // head bump (blocks) — velocity was zeroed by the collision this step
    if (body.blocked.up && this.prevVy < 0) this.onHeadBump?.(this.x, body.top - 2);

    // ability
    if (!locked && inp.abilityDown) this.ability.tryActivate(now);
    this.ability.update(now);

    // horizontal
    const dir = locked ? 0 : (inp.left ? -1 : 0) + (inp.right ? 1 : 0);
    const boost = now < this.speedBoostUntil ? 1.2 : 1;
    const maxV = PHYSICS.runSpeed * this.ability.speedMul(now) * boost;
    const accMul = this.ability.accelMul(now) * boost;
    let vx = body.velocity.x;
    if (dir !== 0) {
      const reversing = vx !== 0 && Math.sign(vx) !== dir;
      const acc = (grounded ? (reversing ? PHYSICS.turnAccel : PHYSICS.groundAccel) : PHYSICS.airAccel) * accMul;
      vx = Phaser.Math.Clamp(vx + dir * acc * dt, -maxV, maxV);
      if (Math.abs(vx) > maxV) vx = Math.sign(vx) * maxV;
      this.facing = dir as 1 | -1;
    } else if (!this.fsm.is('DAMAGED')) {
      const dec = (grounded ? PHYSICS.groundDecel : PHYSICS.airDecel) * dt;
      vx = Math.abs(vx) <= dec ? 0 : vx - Math.sign(vx) * dec;
    }
    // keep within max speed smoothly when a boost ends
    if (Math.abs(vx) > maxV && dir !== 0) vx = Math.sign(vx) * Math.max(maxV, Math.abs(vx) - PHYSICS.groundDecel * dt);
    body.setVelocityX(vx);

    // jump (buffer + coyote)
    if (!locked && inp.jumpDown) this.bufferUntil = now + PHYSICS.jumpBufferMs;
    if (!locked && now < this.bufferUntil && now < this.coyoteUntil && !this.jumping) {
      body.setVelocityY(PHYSICS.jumpVelocity);
      this.jumping = true; this.coyoteUntil = 0; this.bufferUntil = 0;
      this.scene.sfx('jump');
    }

    // variable gravity
    const vy = body.velocity.y;
    let mul = 1;
    if (vy < 0 && !(inp.jumpHeld && !locked)) mul = PHYSICS.jumpCutMultiplier;
    else if (vy > 0) mul = PHYSICS.fallMultiplier;
    body.setGravityY(PHYSICS.gravity * (mul - 1));

    // corner correction: nudge around block corners when rising
    if (vy < 0) this.cornerCorrect(vy * dt);

    // state selection
    if (this.fsm.is('DAMAGED') && now >= this.controlLockUntil) this.fsm.go('IDLE', now);
    if (this.fsm.is('SPECIAL_ABILITY') && now >= this.specialUntil) this.fsm.go('IDLE', now);
    if (!this.fsm.is('DAMAGED', 'SPECIAL_ABILITY')) {
      const loco = !grounded ? (body.velocity.y < 0 ? 'jump' : 'fall') : (Math.abs(vx) > 8 || dir !== 0 ? 'run' : 'idle');
      const map = { jump: 'JUMPING', fall: 'FALLING', run: 'RUNNING', idle: 'IDLE' } as const;
      // INVINCIBLE = post-damage protection window; locomotion still allowed, animation follows movement
      this.fsm.go(now < this.invulnerableUntil ? 'INVINCIBLE' : map[loco], now);
      this.play(`${this.charId}_${now < this.landUntil && grounded ? 'land' : loco}`, true);
      this.anims.timeScale = loco === 'run' ? Phaser.Math.Clamp(Math.abs(vx) / PHYSICS.runSpeed, 0.5, 1.8) : 1;
    } else this.anims.timeScale = 1;
    this.setFlipX(this.facing < 0);

    // visual feedback
    if (now < this.starUntil) this.setTint([0xff8080, 0xffff80, 0x80ff80, 0x80ffff, 0xff80ff][Math.floor(now / 60) % 5]);
    else if (this.ability.speedMul(now) > 1) this.setTint((Math.floor(now / 90) % 2) ? 0xffc080 : 0xffffff);
    else this.clearTint();
    this.setAlpha(now < this.invulnerableUntil ? (Math.floor(now / 70) % 2 ? 0.25 : 1) : 1);

    this.wasGrounded = grounded;
    this.prevVy = body.velocity.y;
  }

  private cornerCorrect(dy: number): void {
    const b = this.body; const headY = b.top + dy - 1; const n = PHYSICS.cornerCorrectPx;
    const L = this.scene.isSolidAt(b.left + 1, headY), R = this.scene.isSolidAt(b.right - 1, headY);
    if (L === R) return;
    if (L) {
      const edge = Math.floor((b.left + 1) / 32) * 32 + 32; const push = edge - b.left;
      if (push > 0 && push <= n && !this.scene.isSolidAt(b.right + push - 1, headY)) { this.x += push; b.x += push; }
    } else {
      const edge = Math.floor((b.right - 1) / 32) * 32; const push = b.right - edge;
      if (push > 0 && push <= n && !this.scene.isSolidAt(b.left - push + 1, headY)) { this.x -= push; b.x -= push; }
    }
  }

  bounce(): void {
    this.body.setVelocityY(this.input$.jumpHeld ? PHYSICS.stompBounceHeld : PHYSICS.stompBounce);
    this.jumping = true; this.coyoteUntil = 0;
  }

  /** Returns true if damage was applied. Life accounting is done by the caller. */
  hurt(now: number, fromX: number): boolean {
    if (this.isDead || this.fsm.is('VICTORY') || this.isInvulnerable(now)) return false;
    this.invulnerableUntil = now + PHYSICS.invulnerableMs;
    this.controlLockUntil = now + PHYSICS.damagedControlLockMs;
    const dir = this.x < fromX ? -1 : 1;
    this.body.setVelocity(dir * PHYSICS.knockbackX, PHYSICS.knockbackY);
    this.jumping = true;
    this.fsm.go('DAMAGED', now);
    return true;
  }

  die(): void {
    if (this.isDead) return;
    this.fsm.go('DEAD', this.scene.gameTime, true);
    this.setAlpha(1).clearTint();
    this.body.checkCollision.none = true;
    this.body.setCollideWorldBounds(false);
    this.body.setVelocity(0, -520).setGravityY(0);
    this.body.setAccelerationX(0);
  }

  win(): void {
    this.fsm.go('VICTORY', this.scene.gameTime, true);
    this.setAlpha(1);
    this.body.setVelocity(0, this.body.velocity.y);
  }

  destroy(fromScene?: boolean): void { this.ability?.destroy(); super.destroy(fromScene); }
}
