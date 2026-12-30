import Phaser from 'phaser';
import type { IGame } from '../types';
import { TILE } from '../config/gameConfig';
import { StateMachine } from '../systems/StateMachine';

type EState = 'IDLE' | 'PATROL' | 'ATTACK' | 'STUNNED' | 'DEFEATED';

/** Base enemy with a small explicit state machine (spec §14.2). */
export abstract class Enemy extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;
  declare scene: IGame;
  technical = false;     // affected by Debug Mode
  stompable = true;
  collidesTiles = true;
  points = 100;
  /** World 1-2 makes everything faster. */
  static mul = 1;
  /** Has this enemy noticed the player yet? (shows a "!" once) */
  alerted = false;
  readonly fsm = new StateMachine<EState>('PATROL', { DEFEATED: [] });
  constructor(scene: IGame, x: number, y: number, key: string, frame = 0) {
    super(scene, x, y, key, frame);
    scene.add.existing(this); scene.physics.add.existing(this);
    this.setOrigin(0.5, 1).setDepth(15);
    scene.enemies.add(this);
  }
  get alive(): boolean { return !this.fsm.is('DEFEATED'); }
  /** Technical enemies are neutralised while inside an active debug field. */
  disabled(): boolean { return this.technical && this.scene.isDebugActiveNear(this.x, this.y - this.displayHeight / 2); }
  harmful(): boolean { return this.alive && !this.disabled() && !this.fsm.is('STUNNED'); }
  abstract tick(now: number, dt: number): void;
  onStomp(): void { this.defeat('stomp'); }
  defeat(how: 'stomp' | 'star' | 'debug' | 'pit' = 'stomp'): void {
    if (!this.alive) return;
    this.fsm.go('DEFEATED', this.scene.gameTime);
    this.angle = 0;
    this.scene.puff(this.x, this.y - this.displayHeight / 2, 'star', 5);
    const quips = this.technical ? ['FIXED!', 'BUG SQUASHED!', 'PATCHED!', '404: BUG NOT FOUND'] : ['POP!', 'BYE!', 'DONE!', 'OUT OF OFFICE!'];
    this.scene.floatText(this.x, this.y - this.displayHeight - 30, quips[Math.floor(Math.random() * quips.length)], 0xffffff);
    this.scene.addScore(this.points, this.x, this.y - this.displayHeight);
    this.body.checkCollision.none = true;
    this.disableInteractive?.();
    if (how === 'stomp') this.squash();
    else { this.setFlipY(true); this.body.setVelocity(0, -300); this.body.setAllowGravity(true); this.collidesTiles = false;
      this.scene.time.delayedCall(1200, () => this.destroy()); }
  }
  protected squash(): void {
    this.body.setVelocity(0, 0); this.body.setAllowGravity(false);
    this.scene.tweens.add({ targets: this, scaleY: 0.3, duration: 100 });
    this.scene.time.delayedCall(450, () => this.destroy());
  }
  /** Shared freeze visual for technical enemies. */
  protected freezeVisual(on: boolean, frozenFrame?: number, normalTint = 0xffffff): void {
    if (on) { this.setTint(0x80e0ff); if (frozenFrame !== undefined) { this.anims.stop(); this.setFrame(frozenFrame); } }
    else this.setTint(normalTint);
  }
  preDestroyCheck(levelHeight: number): void { if (this.y > levelHeight + 64 && this.active) this.destroy(); }
}

/** BUG: patrols, turns at walls, stompable, frozen by Debug Mode. */
export class Bug extends Enemy {
  speed = 55; dir = -1;
  constructor(scene: IGame, x: number, y: number) {
    super(scene, x, y, 'bug', 0);
    this.technical = true;
    this.body.setSize(26, 20).setOffset(3, 4);
    if (!scene.anims.exists('bug_walk')) scene.anims.create({ key: 'bug_walk', frames: scene.anims.generateFrameNumbers('bug', { frames: [0, 1] }), frameRate: 6, repeat: -1 });
    this.play('bug_walk');
  }
  tick(): void {
    if (!this.alive) return;
    if (this.disabled()) { this.body.setVelocityX(0); this.freezeVisual(true, 3); return; }
    if (!this.anims.isPlaying) { this.clearTint(); this.play('bug_walk'); }
    if (this.body.blocked.left) this.dir = 1; else if (this.body.blocked.right) this.dir = -1;
    const p = this.scene.player, now = this.scene.gameTime;
    const dx = p.x - this.x, close = !p.isDead && Math.abs(dx) < 260 && Math.abs(p.y - this.y) < 70;
    // noticed you: turn and scuttle towards you (but not instantly flip-flopping when you're right on top)
    if (close && Math.abs(dx) > 24 && now > this.turnAt) { const d = Math.sign(dx); if (d !== this.dir) { this.dir = d; this.turnAt = now + 500; } }
    const sp = this.speed * Enemy.mul * (close ? 1.55 : 1);
    this.body.setVelocityX(this.dir * sp); this.setFlipX(this.dir > 0);
    // little hops so bugs feel alive (and a bit unpredictable)
    if (this.body.blocked.down && now > this.hopAt) { this.hopAt = now + 1800 + Math.random() * 2600; if (close || Math.random() < 0.4) this.body.setVelocityY(-230); }
    this.angle = this.body.blocked.down ? Math.sin(now / 70) * 5 : -this.dir * 10; // waddle / lean in the air
  }
  private turnAt = 0; private hopAt = 0;
  harmful(): boolean { return this.alive && !this.disabled(); }
  protected squash(): void { this.anims.stop(); this.setFrame(2); this.body.setVelocity(0, 0); this.scene.time.delayedCall(400, () => this.destroy()); }
}

/** Rolling printer-paper roll (Stage 1 "basic moving office object"). */
export class PaperRoll extends Enemy {
  dir = -1;
  constructor(scene: IGame, x: number, y: number) {
    super(scene, x, y, 'paper', 0);
    this.body.setSize(20, 20).setOffset(2, 4);
    if (!scene.anims.exists('paper_roll')) scene.anims.create({ key: 'paper_roll', frames: scene.anims.generateFrameNumbers('paper', { frames: [0, 1] }), frameRate: 8, repeat: -1 });
    this.play('paper_roll');
  }
  tick(): void {
    if (!this.alive) return;
    if (this.body.blocked.left) this.dir = 1; else if (this.body.blocked.right) this.dir = -1;
    this.body.setVelocityX(this.dir * 65 * Enemy.mul);
    if (this.body.blocked.down && Math.random() < 0.004) this.body.setVelocityY(-160); // bumpy roll
  }
}

/** Fictional manager: patrols a range, throws task documents; stomp stuns him and he leaves. */
export class ManagerEnemy extends Enemy {
  dir = 1; nextThrow = 0;
  constructor(scene: IGame, x: number, y: number, private fromX: number, private toX: number, private throwMs: number) {
    super(scene, x, y, 'manager', 0);
    this.body.setSize(20, 42).setOffset(6, 6);
    this.points = 300;
    this.play('manager_walk');
  }
  tick(now: number): void {
    if (!this.alive) return;
    const p = this.scene.player;
    if (this.fsm.is('STUNNED')) return;
    if (this.fsm.is('ATTACK')) { if (this.fsm.timeIn(now) > 350) { this.fsm.go('PATROL', now); this.play('manager_walk'); } return; }
    if (this.x < this.fromX) this.dir = 1; else if (this.x > this.toX) this.dir = -1;
    if (this.body.blocked.left) this.dir = 1; else if (this.body.blocked.right) this.dir = -1;
    this.body.setVelocityX(this.dir * 50 * Enemy.mul); this.setFlipX(this.dir < 0);
    this.angle = Math.sin(now / 110) * 3;
    const dist = Math.abs(p.x - this.x);
    if (dist < 520 && now > this.nextThrow && !p.isDead) {
      this.nextThrow = now + this.throwMs / Enemy.mul; this.angle = 0;
      this.fsm.go('ATTACK', now); this.body.setVelocityX(0);
      const d = Math.sign(p.x - this.x) || -1; this.setFlipX(d < 0);
      this.play('manager_special');
      this.scene.fireProjectile('taskdoc', this.x + d * 16, this.y - 36, d * 190, -260, { gravity: true, life: 3000, stompable: true });
      this.scene.sfx('shoot');
    }
  }
  onStomp(): void {
    this.fsm.go('STUNNED', this.scene.gameTime);
    this.play('manager_hurt'); this.body.setVelocityX(0);
    this.scene.addScore(this.points, this.x, this.y - 48);
    this.scene.floatText(this.x, this.y - 70, 'MEETING OVER!', 0xfcd848);
    this.scene.time.delayedCall(700, () => {
      if (!this.active) return;
      this.fsm.go('DEFEATED', this.scene.gameTime); this.body.checkCollision.none = true; this.collidesTiles = false;
      this.play('manager_walk'); this.setFlipX(false); this.body.setVelocityX(260);
      this.scene.time.delayedCall(2500, () => this.destroy());
    });
  }
}

/** Flying task document / deadline notification: drifts left with a sine bob. */
export class Flyer extends Enemy {
  private baseY: number; private t0: number;
  constructor(scene: IGame, x: number, y: number, key: 'taskdoc' | 'notif', private speed: number) {
    super(scene, x, y, key, 0);
    this.body.setAllowGravity(false); this.collidesTiles = false;
    this.body.setSize(this.width - 6, this.height - 4);
    this.baseY = y; this.t0 = scene.gameTime;
    const ak = `${key}_fly`;
    if (!scene.anims.exists(ak)) scene.anims.create({ key: ak, frames: scene.anims.generateFrameNumbers(key, { frames: [0, 1] }), frameRate: 6, repeat: -1 });
    this.play(ak);
    this.points = 150;
  }
  tick(now: number): void {
    if (!this.alive) return;
    this.body.setVelocityX(-this.speed * Enemy.mul);
    // drifts towards the player's height when close: a swoop you have to react to
    const p = this.scene.player;
    if (!p.isDead && Math.abs(p.x - this.x) < 360) this.baseY += Phaser.Math.Clamp(p.y - 30 - this.baseY, -1.4, 1.4);
    this.y = this.baseY + Math.sin((now - this.t0) / 260) * 14;
    this.angle = Math.sin((now - this.t0) / 180) * 8;
    if (this.x < this.scene.cameras.main.scrollX - 80) this.destroy();
  }
}

/** MERGE CONFLICT: barrier that rises and slams down, blocking the path (technical). */
export class MergeConflict extends Enemy {
  private groundY: number;
  constructor(scene: IGame, x: number, y: number, private period: number, private offset: number) {
    super(scene, x, y, 'merge', 0);
    this.technical = true; this.stompable = false; this.collidesTiles = false;
    this.body.setAllowGravity(false).setImmovable(true);
    this.body.setSize(28, 92).setOffset(2, 2);
    this.groundY = y;
  }
  tick(now: number): void {
    if (this.disabled()) { this.setAlpha(0.35); this.freezeVisual(true); return; }
    this.setAlpha(1); this.freezeVisual(false);
    const ph = ((now + this.offset) % this.period) / this.period;
    // down 40% → rise 10% → up 40% → slam 10%
    let k: number;
    if (ph < 0.4) k = 0; else if (ph < 0.5) k = (ph - 0.4) / 0.1; else if (ph < 0.9) k = 1; else k = 1 - (ph - 0.9) / 0.1;
    const raise = 120;
    const ny = this.groundY - Phaser.Math.Easing.Quadratic.InOut(k) * raise;
    this.y = ny; this.body.updateFromGameObject();
    if (ph > 0.85 && ph < 0.9) this.x += (Math.random() - 0.5) * 2; // telegraph shake
  }
}

/** PRODUCTION ERROR: erupts periodically from a floor vent with a warning (technical). */
export class ProductionError extends Enemy {
  private active$ = false;
  private vent: Phaser.GameObjects.Image;
  constructor(scene: IGame, x: number, y: number, private period: number, private offset: number) {
    super(scene, x, y, 'proderr', 0);
    this.technical = true; this.stompable = false; this.collidesTiles = false;
    this.body.setAllowGravity(false).setImmovable(true);
    this.body.setSize(20, 90).setOffset(6, 6);
    this.vent = scene.add.image(x, y, 'vent').setOrigin(0.5, 1).setDepth(16);
    this.setVisible(false);
  }
  tick(now: number): void {
    const ph = (now + this.offset) % this.period;
    const warnAt = this.period - 1700, onAt = this.period - 900;
    if (this.disabled()) { this.active$ = false; this.setVisible(false); this.vent.setTint(0x80e0ff); return; }
    this.vent.clearTint();
    if (ph < warnAt) { this.active$ = false; this.setVisible(false); }
    else if (ph < onAt) { this.active$ = false; this.setVisible(Math.floor(now / 100) % 2 === 0).setFrame(0); }
    else { if (!this.active$ && this.onScreen()) this.scene.sfx('break'); this.active$ = true; this.setVisible(true).setFrame(1 + Math.floor(now / 90) % 2); }
  }
  private onScreen(): boolean { const c = this.scene.cameras.main; return this.x > c.scrollX && this.x < c.scrollX + c.width; }
  harmful(): boolean { return this.active$ && !this.disabled(); }
  destroy(fromScene?: boolean): void { this.vent?.destroy(); super.destroy(fromScene); }
}

/** Broken monitor turret firing error projectiles (technical; stompable). */
export class Turret extends Enemy {
  private next = 0;
  constructor(scene: IGame, x: number, y: number, private dir: number, private period: number) {
    super(scene, x, y, 'monitor', 0);
    this.technical = true; this.points = 200; this.collidesTiles = false;
    this.body.setAllowGravity(false).setImmovable(true).setSize(30, 24).setOffset(1, 4);
    this.homeX = x;
  }
  private homeX: number;
  tick(now: number): void {
    if (!this.alive) return;
    if (this.disabled()) { this.freezeVisual(true); this.setFrame(0); return; }
    this.freezeVisual(false);
    const p = this.scene.player;
    if (Math.abs(p.x - this.x) > 720 || p.isDead) return;
    if (now > this.next - 450) { this.setFrame(Math.floor(now / 80) % 2); this.setTint(Math.floor(now / 80) % 2 ? 0xff6060 : 0xffffff); this.x = this.homeX + (Math.floor(now / 40) % 2 ? 1 : -1); }
    else { this.clearTint(); this.x = this.homeX; }
    if (now > this.next) {
      this.next = now + this.period / Enemy.mul;
      this.setScale(1.15); this.scene.tweens.add({ targets: this, scaleX: 1, scaleY: 1, duration: 140 }); // recoil
      this.scene.fireProjectile('errbullet', this.x + this.dir * 18, this.y - 16, this.dir * 220, 0, { technical: true, life: 4000, collideTiles: true });
      if (Math.abs(p.x - this.x) < 640) this.scene.sfx('shoot');
    }
  }
}

/** Falling document box: shakes when the player passes under, then drops. */
export class FallingFile extends Enemy {
  private triggered = false; private landed = false;
  constructor(scene: IGame, x: number, y: number) {
    super(scene, x, y, 'fallfile', 0);
    this.stompable = false; this.collidesTiles = true;
    this.body.setAllowGravity(false).setSize(30, 18).setOffset(1, 1);
  }
  tick(now: number): void {
    const p = this.scene.player;
    if (!this.triggered && Math.abs(p.x - this.x) < 56 && p.y > this.y) {
      this.triggered = true; this.fsm.go('ATTACK', now);
      this.scene.tweens.add({ targets: this, x: this.x + 3, duration: 50, yoyo: true, repeat: 4, onComplete: () => this.body.setAllowGravity(true) });
    }
    if (this.triggered && !this.landed && this.body.blocked.down) {
      this.landed = true; this.fsm.go('IDLE', now); this.scene.sfx('bump'); this.scene.puff(this.x, this.y, 'dust', 3);
      this.scene.tweens.add({ targets: this, alpha: 0, delay: 900, duration: 300, onComplete: () => this.destroy() });
    }
  }
  harmful(): boolean { return this.triggered && !this.landed; }
}

/** Moving clock hazard (vertical oscillation). */
export class ClockHazard extends Enemy {
  private baseY: number; private t0: number;
  constructor(scene: IGame, x: number, y: number, private dy: number, private periodMs: number) {
    super(scene, x, y, 'clock', 0);
    this.stompable = false; this.collidesTiles = false;
    this.body.setAllowGravity(false).setImmovable(true).setCircle(13, 3, 3);
    this.baseY = y; this.t0 = Math.random() * 1000;
    if (!scene.anims.exists('clock_tick')) scene.anims.create({ key: 'clock_tick', frames: scene.anims.generateFrameNumbers('clock', { frames: [0, 1] }), frameRate: 2, repeat: -1 });
    this.play('clock_tick');
  }
  tick(now: number): void {
    this.y = this.baseY - (Math.sin(((now + this.t0) / this.periodMs) * Math.PI * 2) * 0.5 + 0.5) * this.dy;
    this.body.updateFromGameObject();
  }
}

/** AI developer clone bot: walker / jumper / shooter (technical). */
export class CloneBot extends Enemy {
  dir = -1; private next = 0;
  constructor(scene: IGame, x: number, y: number, public variant: 0 | 1 | 2) {
    super(scene, x, y, 'clone', 0);
    this.technical = true; this.points = 200;
    this.body.setSize(22, 28).setOffset(3, 4);
    this.setTint([0xffffff, 0xa0ffa0, 0xffa0a0][variant]);
    if (!scene.anims.exists('clone_walk')) scene.anims.create({ key: 'clone_walk', frames: scene.anims.generateFrameNumbers('clone', { frames: [0, 1] }), frameRate: 6, repeat: -1 });
    this.play('clone_walk');
    this.next = scene.gameTime + 1000 + Math.random() * 800;
  }
  tick(now: number): void {
    if (!this.alive) return;
    if (this.disabled()) { this.body.setVelocityX(0); this.freezeVisual(true, 0); return; }
    if (!this.anims.isPlaying) this.play('clone_walk');
    this.setTint([0xffffff, 0xa0ffa0, 0xffa0a0][this.variant]);
    if (this.body.blocked.left) this.dir = 1; else if (this.body.blocked.right) this.dir = -1;
    const p = this.scene.player;
    if (this.variant === 2 && now > this.next) {
      this.next = now + 2200; const d = Math.sign(p.x - this.x) || -1; this.dir = d;
      this.scene.fireProjectile('codeblock', this.x + d * 14, this.y - 18, d * 200, 0, { technical: true, life: 3000, collideTiles: true });
    }
    if (this.variant === 1 && this.body.blocked.down && now > this.next) { this.next = now + 1500; this.body.setVelocityY(-430); }
    this.body.setVelocityX(this.dir * (this.variant === 2 ? 35 : 70)); this.setFlipX(this.dir > 0);
  }
  harmful(): boolean { return this.alive && !this.disabled(); }
}

/** HQ security laser gate: periodic vertical beam with warning (technical). */
export class LaserGate extends Enemy {
  private beamOn = false;
  private gfx: Phaser.GameObjects.Graphics;
  constructor(scene: IGame, x: number, y: number, private period: number, private offset: number) {
    super(scene, x, y, 'px', 0);
    this.technical = true; this.stompable = false; this.collidesTiles = false;
    this.setVisible(false);
    this.body.setAllowGravity(false).setImmovable(true).setSize(14, 6 * TILE);
    this.body.setOffset(-7, -6 * TILE);
    this.gfx = scene.add.graphics().setDepth(14);
    scene.add.image(x, y - 6 * TILE, 'monitor', 1).setOrigin(0.5, 1).setDepth(14).setFlipY(true);
  }
  tick(now: number): void {
    const ph = (now + this.offset) % this.period; const g = this.gfx; g.clear();
    const top = this.y - 6 * TILE;
    if (this.disabled()) { this.beamOn = false; return; }
    if (ph < this.period * 0.45) { this.beamOn = false; }
    else if (ph < this.period * 0.65) { this.beamOn = false; g.lineStyle(2, 0xff4040, Math.floor(now / 80) % 2 ? 0.9 : 0.2).lineBetween(this.x, top, this.x, this.y); }
    else { this.beamOn = true; g.fillStyle(0xff2020, 0.9).fillRect(this.x - 6, top, 12, this.y - top).fillStyle(0xffffff, 1).fillRect(this.x - 2, top, 4, this.y - top); }
  }
  harmful(): boolean { return this.beamOn && !this.disabled(); }
  destroy(fromScene?: boolean): void { this.gfx?.destroy(); super.destroy(fromScene); }
}

/** Projectile (pooled). */
export class Projectile extends Phaser.Physics.Arcade.Image {
  declare body: Phaser.Physics.Arcade.Body;
  technical = false; collideTiles = false; dieAt = 0; spin = 0; stompable = false;
  fire(key: string, x: number, y: number, vx: number, vy: number, now: number, o: import('../types').ProjectileOpts = {}): this {
    this.setTexture(key).setPosition(x, y).setActive(true).setVisible(true).setDepth(18).setAngle(0).setScale(o.scale ?? 1).setAlpha(1);
    if (o.tint) this.setTint(o.tint); else this.clearTint();
    this.body.enable = true; this.body.reset(x, y);
    const bs = o.bodyScale ?? 0.75;
    this.body.setSize(this.width * bs, this.height * bs, true);
    this.body.setAllowGravity(!!o.gravity); this.body.setBounce(0, o.bounce ?? 0); this.body.setVelocity(vx, vy);
    this.technical = !!o.technical; this.collideTiles = !!o.collideTiles; this.stompable = !!o.stompable;
    this.dieAt = now + (o.life ?? 4000); this.spin = o.spin ?? 0;
    return this;
  }
  kill(): void { this.setActive(false).setVisible(false); this.body.enable = false; this.body.setVelocity(0, 0); }
}

/** Friendly supporting character (Karan Sir / Gani / Vibhu Sir): talks once and gives a reward. */
export class NPC extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;
  used = false;
  constructor(scene: Phaser.Scene, x: number, y: number, public who: string, public trigger: string, public reward: string) {
    super(scene, x, y, who, 0);
    scene.add.existing(this); scene.physics.add.existing(this);
    this.setOrigin(0.5, 1).setDepth(12).setFlipX(true);
    this.body.setAllowGravity(false).setImmovable(true).setSize(60, 48).setOffset(-14, 0);
    this.play(`${who}_idle`);
  }
}
