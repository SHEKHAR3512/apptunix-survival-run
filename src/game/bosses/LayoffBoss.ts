import Phaser from 'phaser';
import { BossBase, IBossScene, ArenaGeom, BossState } from './BossBase';

/** Stage 6 mini-boss: THE LAYOFF MACHINE. Stomp the open hatch on top (3 hits). */
export class LayoffBoss extends BossBase {
  readonly bossName = 'THE LAYOFF MACHINE';
  private dir = -1;
  private steamAt = 0;
  constructor(scene: IBossScene, arena: ArenaGeom) {
    super(scene, arena.x1 - 5 * 32, arena.groundY, 'layoff', 3, arena);
    this.setOrigin(0.5, 1).setDepth(16);
    this.body.setAllowGravity(false).setImmovable(true).setSize(100, 84).setOffset(6, 10);
  }
  protected onState(s: BossState): void {
    const f: Partial<Record<BossState, number>> = { IDLE: 0, WARNING: 2, ATTACK: 3, VULNERABLE: 4, DAMAGED: 4, DEFEATED: 5 };
    if (f[s] !== undefined) this.setFrame(f[s]!);
  }
  tick(now: number): void {
    super.tick(now);
    if (this.fsm.is('IDLE')) {
      this.setFrame(Math.floor(now / 300) % 2);
      this.x += this.dir * 0.8;
      const minX = this.arena.x0 + 17 * 32, maxX = this.arena.x1 - 4 * 32;
      if (this.x < minX) this.dir = 1; else if (this.x > maxX) this.dir = -1;
      this.body.updateFromGameObject();
    }
    if (this.fsm.is('WARNING')) this.x += Math.sin(now / 20) * 1.2;
    if (this.fsm.is('VULNERABLE') && now > this.steamAt) {
      this.steamAt = now + 90;
      const st = this.scene.add.image(this.x + Phaser.Math.Between(-14, 14), this.y - 96, 'steam').setDepth(17).setScale(2);
      this.scene.tweens.add({ targets: st, y: st.y - 40, alpha: 0, duration: 600, onComplete: () => st.destroy() });
    }
  }
  protected idleMs(): number { return 1000; }
  protected warnMs(): number { return 850; }
  protected vulnerableMs(): number { return 2600; }
  protected attack(i: number): number {
    const s = this.scene, g = this.arena.groundY;
    switch (i % 4) {
      case 0: // termination letters, aimed arcs
        for (let k = 0; k < 5; k++) this.after(k * 260, () => {
          const p = s.player; const dx = p.x - this.x;
          s.fireProjectile('letter', this.x - 20, this.y - 60, Phaser.Math.Clamp(dx * 0.9, -360, 360), -380, { gravity: true, life: 3500, spin: 360 });
          s.sfx('shoot');
        });
        return 1700;
      case 1: // corporate pressure waves both ways
        s.shake(250, 0.008);
        [-1, 1].forEach(d => s.fireProjectile('wave', this.x + d * 60, g - 12, d * 250, 0, { life: 5000, scale: 1.6, tint: 0xff6060 }));
        this.after(900, () => [-1, 1].forEach(d => s.fireProjectile('wave', this.x + d * 60, g - 12, d * 300, 0, { life: 5000, scale: 1.6, tint: 0xff6060 })));
        return 1700;
      case 2: // disappearing platforms + a few warning signs
        s.arenaPlatforms.forEach(pl => pl.vanish(s.gameTime, 700, 2600));
        for (let k = 0; k < 3; k++) { const x = this.arena.x0 + 120 + k * 300 + Phaser.Math.Between(-40, 40); s.marker(x, 800); this.after(800 + k * 200, () => s.fireProjectile('warnsign', x, g - 460, 0, 340, { life: 2500, collideTiles: true })); }
        return 2200;
      default: { // warning-sign rain
        const p = s.player;
        for (let k = 0; k < 6; k++) { const x = Phaser.Math.Clamp(p.x + (k - 2.5) * 110, this.arena.x0 + 40, this.arena.x1 - 40); this.after(k * 150, () => s.marker(x, 650)); this.after(650 + k * 150, () => s.fireProjectile('warnsign', x, g - 460, 0, 360, { life: 2500, collideTiles: true })); }
        return 1900;
      }
    }
  }
  protected onDefeat(): void {
    this.setFrame(5);
    for (let k = 0; k < 8; k++) this.scene.time.delayedCall(k * 160, () => { this.scene.puff(this.x + Phaser.Math.Between(-50, 50), this.y - Phaser.Math.Between(10, 90), 'explosion', 1); this.scene.sfx('explode'); });
    this.scene.shake(900, 0.01);
    this.scene.tweens.add({ targets: this, alpha: 0, delay: 2400, duration: 500 });
  }
  /** Only the hatch on top is a weak point. */
  isHatchHit(playerBottom: number): boolean { return playerBottom < this.body.top + 26; }
}
