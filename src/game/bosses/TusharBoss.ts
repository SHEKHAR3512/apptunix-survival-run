import Phaser from 'phaser';
import { BossBase, IBossScene, ArenaGeom, BossState } from './BossBase';

/** Stage 5 mini-boss: Tushar's Code Review. 3 stomps during vulnerability windows. */
export class TusharBoss extends BossBase {
  readonly bossName = 'TUSHAR - TEAM LEAD';
  private spots: number[];
  private spot = 2;
  private icon: Phaser.GameObjects.Text | Phaser.GameObjects.BitmapText;
  private stars: Phaser.GameObjects.Image[] = [];
  constructor(scene: IBossScene, arena: ArenaGeom) {
    super(scene, arena.x1 - 4 * 32, arena.groundY, 'tushar', 3, arena);
    this.setOrigin(0.5, 1).setDepth(16).setFlipX(true);
    this.body.setAllowGravity(false).setImmovable(true).setSize(22, 44).setOffset(5, 4);
    // Spots are kept clear of the arena desks (cols 266-269 / 290-293) so he can always be stomped.
    this.spots = [arena.x0 + 2 * 32 + 16, arena.x0 + 19 * 32 + 16, arena.x1 - 4 * 32];
    this.icon = scene.add.bitmapText(this.x, this.y - 70, 'pixfont', '!', 16).setOrigin(0.5).setTint(0xfcd848).setDepth(30).setVisible(false);
    for (let i = 0; i < 3; i++) this.stars.push(scene.add.image(0, 0, 'star').setDepth(30).setVisible(false));
    this.play('tushar_idle');
  }
  protected onState(s: BossState): void {
    this.icon.setVisible(s === 'WARNING');
    this.stars.forEach(st => st.setVisible(s === 'VULNERABLE'));
    if (s === 'IDLE') this.play('tushar_idle', true);
    if (s === 'WARNING') this.play('tushar_special', true);
    if (s === 'VULNERABLE') this.play('tushar_hurt', true);
    if (s === 'DAMAGED') this.play('tushar_dead', true);
  }
  tick(now: number): void {
    super.tick(now);
    this.icon.setPosition(this.x, this.y - 66 + Math.sin(now / 80) * 3);
    this.stars.forEach((st, i) => st.setPosition(this.x + Math.cos(now / 200 + i * 2.1) * 18, this.y - 52 + Math.sin(now / 200 + i * 2.1) * 5));
    const p = this.scene.player;
    if (this.fsm.is('IDLE', 'WARNING')) this.setFlipX(p.x < this.x);
  }
  protected idleMs(): number { return 800; }
  protected vulnerableMs(): number { return 2300; }
  protected attack(i: number): number {
    const s = this.scene, p = s.player, d = p.x < this.x ? -1 : 1;
    s.sfx('shoot');
    switch (i % 4) {
      case 0: // code review notifications: 3-way spread
        [-140, 0, 140].forEach(vy => s.fireProjectile('notif', this.x + d * 20, this.y - 30, d * 230, vy, { life: 3500 }));
        return 900;
      case 1: { // rework request: boomerang
        const pr = s.fireProjectile('rework', this.x + d * 20, this.y - 26, d * 380, 0, { life: 2600, spin: 720 });
        pr?.body && (pr.body as Phaser.Physics.Arcade.Body).setAcceleration(-d * 330, 0);
        return 1300;
      }
      case 2: { // technical questions: falling ? marks at the player's position
        const xs = [p.x - 90, p.x, p.x + 90, p.x + 180 * -d];
        xs.forEach((x, k) => { s.marker(x, 700); this.after(700 + k * 120, () => s.fireProjectile('qmark', x, this.arena.groundY - 420, 0, 330, { life: 2500, collideTiles: true })); });
        return 1500;
      }
      default: // unexpected assignment: ground wave
        s.fireProjectile('wave', this.x + d * 24, this.arena.groundY - 12, d * 270, 0, { life: 4000, scale: 1.4 });
        return 1200;
    }
  }
  protected onDamaged(): void {
    if (this.hp === 2) this.scene.triggerDialogue('tushar_mid');
    // hop to another desk position
    let next = this.spot; while (next === this.spot) next = Phaser.Math.Between(0, 2);
    this.spot = next;
    const tx = this.spots[next];
    this.scene.tweens.add({ targets: this, x: tx, duration: 700, ease: 'Sine.inOut' });
    this.scene.tweens.add({ targets: this, y: this.arena.groundY - 120, duration: 350, yoyo: true, ease: 'Quad.out' });
  }
  protected onDefeat(): void {
    this.icon.setVisible(false); this.stars.forEach(s => s.setVisible(false));
    this.play('tushar_victory');
    this.scene.floatText(this.x, this.y - 80, 'CODE APPROVED!', 0x58d854);
    this.scene.tweens.add({ targets: this, alpha: 0, delay: 2600, duration: 600, onComplete: () => this.destroy() });
  }
  destroy(fromScene?: boolean): void { this.icon?.destroy(); this.stars?.forEach(s => s.destroy()); super.destroy(fromScene); }
}
