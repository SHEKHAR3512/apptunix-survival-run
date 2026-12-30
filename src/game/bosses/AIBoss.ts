import Phaser from 'phaser';
import { BossBase, IBossScene, ArenaGeom, BossState } from './BossBase';
import { CloneBot } from '../entities/enemies';

/**
 * Final boss: A.I. – The Replacement Machine. The physics sprite is the CORE (weak point);
 * the giant robot body is a separate image. 3 phases × 3 core hits.
 */
export class AIBoss extends BossBase {
  readonly bossName = 'A.I. REPLACEMENT MACHINE';
  readonly robot: Phaser.GameObjects.Image;
  private clones: CloneBot[] = [];
  private phaseShown = 1;
  private sparkAt = 0;
  constructor(scene: IBossScene, arena: ArenaGeom) {
    const rx = arena.x1 - 4 * 32;
    super(scene, rx - 60, arena.groundY - 104, 'aicore', 9, arena);
    this.robot = scene.add.image(rx + 20, arena.groundY, 'ai', 0).setOrigin(0.5, 1).setDepth(8);
    this.setDepth(9);
    this.body.setAllowGravity(false).setImmovable(true).setCircle(24, 2, 2);
    this.robot.setAlpha(0.0);
  }
  get phase(): number { return Math.min(3, 1 + Math.floor((this.maxHp - this.hp) / 3)); }
  protected phaseLabel(): string { return `PHASE ${this.phase}: ${['CODE GENERATION', 'DEVELOPER REPLACEMENT', 'SYSTEM TAKEOVER'][this.phase - 1]}`; }

  /** Robot powers on (intro animation, before dialogue). */
  activate(): void {
    this.scene.tweens.add({ targets: this.robot, alpha: 1, duration: 900 });
    this.scene.sfx('charge');
  }
  protected onState(s: BossState): void {
    if (!this.robot) return;
    this.robot.setFrame(s === 'WARNING' ? 1 : s === 'ATTACK' ? 2 : s === 'DEFEATED' ? 3 : 0);
    this.setFrame(s === 'VULNERABLE' ? 1 : s === 'DEFEATED' ? 2 : 0);
    if (s === 'VULNERABLE') { this.scene.floatText(this.x, this.y - 40, 'CORE EXPOSED!', 0xb8f818); this.setScale(1.15); }
    else this.setScale(1);
  }
  tick(now: number): void {
    super.tick(now);
    if (!this.alive) return;
    // idle hover + core pulse
    this.robot.y = this.arena.groundY + Math.sin(now / 500) * 2;
    if (this.vulnerable) this.setAlpha(0.75 + Math.sin(now / 60) * 0.25); else this.setAlpha(1);
    if (this.phase === 3 && now > this.sparkAt) {
      this.sparkAt = now + 120;
      const sp = this.scene.add.image(this.robot.x + Phaser.Math.Between(-110, 110), this.robot.y - Phaser.Math.Between(40, 280), 'spark').setDepth(10).setScale(2).setTint(0x3cbcfc);
      this.scene.time.delayedCall(100, () => sp.destroy());
    }
    this.clones = this.clones.filter(c => c.active && c.alive);
  }
  protected idleMs(): number { return [1000, 900, 650][this.phase - 1]; }
  protected warnMs(): number { return this.phase === 3 ? 750 : 850; }
  protected vulnerableMs(): number { return [3000, 3000, 2400][this.phase - 1]; }

  private handPos(side: -1 | 1) { return { x: this.robot.x + side * 118, y: this.robot.y - 230 }; }

  protected attack(i: number): number {
    const s = this.scene, g = this.arena.groundY;
    const p = s.player;
    if (this.phase === 1) {
      switch (i % 3) {
        case 0: // flying code blocks (arcs from hands)
          for (let k = 0; k < 6; k++) this.after(k * 220, () => {
            const h = this.handPos(k % 2 ? 1 : -1);
            s.fireProjectile('codeblock', h.x, h.y, -Phaser.Math.Between(160, 420), -Phaser.Math.Between(60, 260), { gravity: true, life: 4000, technical: true, collideTiles: true });
            s.sfx('shoot');
          });
          return 1700;
        case 1: // error message volley aimed at player
          for (let k = 0; k < 3; k++) this.after(k * 300, () => {
            const a = Phaser.Math.Angle.Between(this.x, this.y, p.x, p.y - 20);
            s.fireProjectile('errbullet', this.x - 20, this.y, Math.cos(a) * 300, Math.sin(a) * 300, { technical: true, life: 4000, scale: 1.5 });
            s.sfx('shoot');
          });
          return 1300;
        default: { // moving laser pattern: low beam (jump) then high beam (stay low)
          const x0 = this.arena.x0 + 32, w = (this.robot.x - 140) - x0;
          s.addBeam(x0, g - 26, w, 16, 900, 700, this);
          this.after(1700, () => s.addBeam(x0, g - 82, w, 16, 800, 700, this));
          s.sfx('charge');
          return 3300;
        }
      }
    }
    if (this.phase === 2) {
      if (i % 2 === 0) { // spawn AI developer clones
        const vs: (0 | 1 | 2)[] = [0, 1, 2];
        vs.forEach((v, k) => this.after(k * 450, () => {
          const c = new CloneBot(s, this.robot.x - 150, g - 4, v); c.dir = -1; this.clones.push(c);
          s.puff(c.x, c.y - 16, 'spark', 4);
        }));
        // background fire while clones are alive; vulnerability opens when clones are cleared or after 12s
        this.after(1400, () => this.waitForClones(0));
        return -1; // resolved by waitForClones
      }
      for (let k = 0; k < 4; k++) this.after(k * 260, () => {
        const a = Phaser.Math.Angle.Between(this.x, this.y, p.x, p.y - 20);
        s.fireProjectile('errbullet', this.x - 20, this.y, Math.cos(a) * 320, Math.sin(a) * 320, { technical: true, life: 4000, scale: 1.5 });
      });
      return 1300;
    }
    // ---- phase 3: system takeover ----
    switch (i % 5) {
      case 0: { // large laser beam at player position
        const x = Phaser.Math.Clamp(p.x - 40, this.arena.x0 + 20, this.robot.x - 200);
        s.addBeam(x, g - 360, 80, 360, 1000, 700, this); s.sfx('charge');
        this.after(1000, () => s.sfx('laser'));
        return 1900;
      }
      case 1: // falling code blocks
        for (let k = 0; k < 7; k++) {
          const x = this.arena.x0 + 60 + k * 120 + Phaser.Math.Between(-20, 20);
          this.after(k * 120, () => s.marker(x, 650));
          this.after(650 + k * 120, () => s.fireProjectile('codeblock', x, g - 440, 0, 380, { life: 2500, technical: true, collideTiles: true, scale: 1.5 }));
        }
        return 1900;
      case 2: // changing platforms + shockwave
        s.arenaPlatforms.forEach((pl, k) => pl.vanish(s.gameTime, 600 + (k % 2) * 900, 1800));
        this.after(500, () => { s.shake(200, 0.008); s.fireProjectile('wave', this.robot.x - 140, g - 12, -300, 0, { life: 5000, scale: 1.6, tint: 0x60c0ff, technical: true }); });
        return 2200;
      case 3: // electric shockwaves (double)
        [0, 700].forEach(t => this.after(t, () => { s.shake(200, 0.008); s.fireProjectile('wave', this.robot.x - 140, g - 12, -330, 0, { life: 5000, scale: 1.6, tint: 0x60c0ff, technical: true }); }));
        return 1600;
      default: // rapid projectiles
        for (let k = 0; k < 8; k++) this.after(k * 140, () => {
          const a = Phaser.Math.Angle.Between(this.x, this.y, p.x, p.y - 20) + (Math.random() - 0.5) * 0.3;
          s.fireProjectile('errbullet', this.x - 20, this.y, Math.cos(a) * 360, Math.sin(a) * 360, { technical: true, life: 4000 });
          s.sfx('shoot');
        });
        return 1400;
    }
  }
  private waitForClones(elapsed: number): void {
    if (this.clones.length === 0 || elapsed > 12000) { this.clones.forEach(c => c.defeat('debug')); this.clones = []; this.openVulnerable(); return; }
    if (elapsed % 2000 < 250 && elapsed > 0) { // background attack
      const p = this.scene.player; const a = Phaser.Math.Angle.Between(this.x, this.y, p.x, p.y - 20);
      this.scene.fireProjectile('codeblock', this.x - 20, this.y, Math.cos(a) * 240, Math.sin(a) * 240, { technical: true, life: 4000 });
    }
    this.after(250, () => this.waitForClones(elapsed + 250));
  }
  protected cancelAttack(): void { /* beams cleared by base; clones remain (they are real enemies) */ }
  protected onDamaged(): void {
    const ph = this.phase;
    if (ph !== this.phaseShown) {
      this.phaseShown = ph;
      this.scene.triggerDialogue(ph === 2 ? 'ai_phase2' : 'ai_phase3');
      this.scene.shake(500, 0.012); this.scene.sfx('charge');
      if (ph === 3) this.robot.setTint(0xffb0b0);
    }
    // knock the player away from the core
    const p = this.scene.player; p.body.setVelocity(-300, -250);
  }
  protected damagedMs(): number { return this.phase !== this.phaseShown ? 1600 : 1000; }
  protected onDefeat(): void {
    this.clones.forEach(c => c.defeat('debug'));
    this.robot.clearTint().setFrame(3); this.setFrame(2).setAlpha(1);
    for (let k = 0; k < 14; k++) this.scene.time.delayedCall(k * 150, () => {
      this.scene.puff(this.robot.x + Phaser.Math.Between(-110, 110), this.robot.y - Phaser.Math.Between(20, 270), 'explosion', 1);
      if (k % 3 === 0) this.scene.sfx('explode');
    });
    this.scene.shake(1800, 0.014);
    this.scene.tweens.add({ targets: [this.robot, this], y: '+=40', alpha: 0.35, delay: 1800, duration: 1200 });
  }
  destroy(fromScene?: boolean): void { this.robot?.destroy(); super.destroy(fromScene); }
}
