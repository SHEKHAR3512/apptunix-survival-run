import Phaser from 'phaser';
import type { IGame } from '../types';

/** Kinematic platform base. Velocity-driven so Arcade carries riders (friction.x = 1). */
export abstract class Platform extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;
  declare scene: IGame;
  constructor(scene: IGame, x: number, y: number, key: string) {
    super(scene, x, y, key, 0);
    scene.add.existing(this); scene.physics.add.existing(this);
    this.setOrigin(0.5, 0).setDepth(11);
    this.body.setAllowGravity(false).setImmovable(true);
    this.body.checkCollision.down = false; this.body.checkCollision.left = false; this.body.checkCollision.right = false; // one-way
    this.body.friction.set(1, 0);
  }
  abstract tick(now: number): void;
  get solid(): boolean { return this.body.enable; }
}

export class MovingPlatform extends Platform {
  private ox: number; private oy: number;
  constructor(scene: IGame, x: number, y: number, private dx: number, private dy: number, private speed: number, key = 'plat_move') {
    super(scene, x, y, key); this.ox = x; this.oy = y;
  }
  tick(now: number): void {
    // ping-pong along (dx, dy) at constant speed via velocity (smooth reversal using cosine)
    const len = Math.hypot(this.dx, this.dy) || 1;
    const period = (2 * len) / this.speed * 1000 * 1.25;
    const w = (2 * Math.PI) / period;
    const k = -Math.cos(now * w) * 0.5 + 0.5; // 0..1
    const tx = this.ox + this.dx * k, ty = this.oy + this.dy * k;
    const dt = this.scene.game.loop.delta / 1000 || 1 / 60;
    this.body.setVelocity((tx - this.x) / dt, (ty - this.y) / dt);
  }
}

/** Malfunctioning platform: blinks out on a cycle; Debug Mode stabilises it. */
export class GlitchPlatform extends Platform {
  private holdUntil = 0;
  constructor(scene: IGame, x: number, y: number, private onMs: number, private offMs: number, private offset: number) {
    super(scene, x, y, 'plat_glitch');
  }
  tick(now: number): void {
    if (this.scene.isDebugActiveNear(this.x, this.y)) { this.body.enable = true; this.setAlpha(1).setFrame(0).setTint(0x80e0ff); return; }
    this.clearTint();
    const p = this.scene.player, pb = p.body;
    // player standing on it (feet on top, horizontally over it): it stays solid until they leave
    const standing = this.body.enable && pb.bottom >= this.body.top - 3 && pb.bottom <= this.body.top + 6
      && pb.right > this.body.left + 2 && pb.left < this.body.right - 2 && pb.velocity.y >= 0;
    if (standing) { this.holdUntil = now + 350; }
    if (now < this.holdUntil) { this.body.enable = true; this.setAlpha(1).setFrame(0); return; }
    const ph = (now + this.offset) % (this.onMs + this.offMs);
    if (ph < this.onMs - 700) { this.body.enable = true; this.setAlpha(1).setFrame(0); }
    else if (ph < this.onMs) { this.body.enable = true; this.setFrame(0).setAlpha(Math.floor(now / 140) % 2 ? 0.55 : 1); } // slow, readable warning blink
    else { this.body.enable = false; this.setAlpha(0.15).setFrame(1); }
  }
}

/** Temporary platform (paper stack): crumbles shortly after being stood on, respawns. */
export class CrumblePlatform extends Platform {
  private crumbleAt = 0; private respawnAt = 0; private ox: number;
  constructor(scene: IGame, x: number, y: number) { super(scene, x, y, 'plat_crumble'); this.ox = x; }
  tick(now: number): void {
    const p = this.scene.player;
    if (this.respawnAt && now > this.respawnAt) { this.respawnAt = 0; this.crumbleAt = 0; this.body.enable = true; this.setAlpha(1).setY(this.body.y); }
    if (!this.body.enable) return;
    const standing = p.body.touching.down && this.body.touching.up;
    if (standing && !this.crumbleAt) this.crumbleAt = now + 480;
    if (this.crumbleAt) {
      this.x = this.ox + (Math.floor(now / 40) % 2 ? 2 : -2);
      if (now > this.crumbleAt) {
        this.x = this.ox; this.body.enable = false; this.setAlpha(0.15); this.respawnAt = now + 2600;
        this.scene.puff(this.x, this.y + 8, 'dust', 4); this.scene.sfx('break');
      }
    }
  }
}

/** Boss-arena platform that can be hidden/shown by boss attacks. */
export class ArenaPlatform extends Platform {
  private hiddenUntil = 0; private hideAt = 0;
  constructor(scene: IGame, x: number, y: number, key: string) { super(scene, x, y, key); }
  vanish(now: number, warnMs: number, hideMs: number): void { this.hideAt = now + warnMs; this.hiddenUntil = now + warnMs + hideMs; }
  tick(now: number): void {
    const hideAt = this.hideAt;
    if (this.hiddenUntil && now < hideAt) { this.setAlpha(Math.floor(now / 90) % 2 ? 0.4 : 1); this.body.enable = true; }
    else if (this.hiddenUntil && now < this.hiddenUntil) { this.setAlpha(0.1); this.body.enable = false; }
    else { this.hiddenUntil = 0; this.setAlpha(1); this.body.enable = true; }
  }
}
