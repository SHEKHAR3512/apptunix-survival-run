import Phaser from 'phaser';
import { ptext } from './text';
import { fontSafe } from '../art/font';
import { GAME_WIDTH } from '../config/gameConfig';
import type { GameSession } from '../systems/GameSession';
import type { Player } from '../entities/Player';

/** NES-style HUD: name, lives, score, coins, stage, ability meter, boss bar. */
export class HUD {
  private name: Phaser.GameObjects.BitmapText; private lives: Phaser.GameObjects.BitmapText;
  private score: Phaser.GameObjects.BitmapText; private coins: Phaser.GameObjects.BitmapText;
  private stage: Phaser.GameObjects.BitmapText; private ability: Phaser.GameObjects.BitmapText;
  private effects: Phaser.GameObjects.BitmapText;
  private meter: Phaser.GameObjects.Graphics;
  private bossBox: Phaser.GameObjects.Container; private bossBar: Phaser.GameObjects.Graphics;
  private bossName: Phaser.GameObjects.BitmapText; private bossPhase: Phaser.GameObjects.BitmapText;
  private banner: Phaser.GameObjects.BitmapText;
  constructor(private scene: Phaser.Scene, charName: string) {
    const D = 100, fix = (o: any) => o.setScrollFactor(0).setDepth(D);
    fix(scene.add.rectangle(0, 0, GAME_WIDTH, 56, 0x000000, 0.55).setOrigin(0));
    this.name = fix(ptext(scene, 24, 8, charName, 1, 0xffffff));
    this.lives = fix(ptext(scene, 24, 30, '@x3', 1, 0xfc7460));
    fix(ptext(scene, 260, 8, 'SCORE', 1, 0xffffff)); this.score = fix(ptext(scene, 260, 30, '000000', 1, 0xffffff));
    fix(ptext(scene, 460, 8, 'SALARY', 1, 0xffffff)); this.coins = fix(ptext(scene, 460, 30, '$x00', 1, 0xfcd848));
    fix(ptext(scene, 640, 8, 'STAGE', 1, 0xffffff)); this.stage = fix(ptext(scene, 640, 30, '', 1, 0xa4e4fc));
    this.ability = fix(ptext(scene, GAME_WIDTH - 280, 8, '', 1, 0xffffff));
    this.meter = fix(scene.add.graphics());
    this.effects = fix(ptext(scene, 24, 64, '', 1, 0xfcd848));
    this.bossBar = scene.add.graphics();
    this.bossName = ptext(scene, 0, -22, '', 1, 0xffffff, 0);
    this.bossPhase = ptext(scene, 0, 20, '', 1, 0xfcd848, 0);
    this.bossBox = fix(scene.add.container(GAME_WIDTH / 2 - 260, 92, [this.bossBar, this.bossName, this.bossPhase]).setVisible(false));
    this.banner = fix(ptext(scene, GAME_WIDTH / 2, 300, '', 2, 0xffffff, 0.5).setVisible(false));
  }
  update(s: GameSession, stageLabel: string, player: Player, now: number): void {
    this.lives.setText(fontSafe(`@x${s.lives}`));
    this.score.setText(String(s.score).padStart(6, '0'));
    this.coins.setText(fontSafe(`$x${String(s.coins).padStart(2, '0')}`));
    this.stage.setText(fontSafe(stageLabel));
    const ab = player.ability; const frac = ab.cooldown.remainingFraction(now);
    const active = ab.isActive(now);
    this.ability.setText(fontSafe(`${ab.name}`)).setTint(active ? 0xb8f818 : frac === 0 ? 0xffffff : 0x7c7c7c);
    const g = this.meter; g.clear();
    g.fillStyle(0x222222).fillRect(GAME_WIDTH - 280, 30, 200, 14);
    g.fillStyle(active ? 0xb8f818 : frac === 0 ? 0x58d854 : 0xfc9838).fillRect(GAME_WIDTH - 278, 32, 196 * (1 - frac), 10);
    if (frac === 0 && !active) { /* ready */ }
    const fx: string[] = [];
    if (now < player.starUntil) fx.push(`INVINCIBLE ${Math.ceil((player.starUntil - now) / 1000)}`);
    if (now < player.speedBoostUntil) fx.push(`COFFEE ${Math.ceil((player.speedBoostUntil - now) / 1000)}`);
    if (now < player.debugAuraUntil) fx.push(`DEBUG TOOL ${Math.ceil((player.debugAuraUntil - now) / 1000)}`);
    if (player.shieldHits > 0) fx.push(`SHIELD x${player.shieldHits}`);
    if (now < s.multiplierUntil) fx.push(`SCORE x${s.multiplier} ${Math.ceil((s.multiplierUntil - now) / 1000)}`);
    this.effects.setText(fontSafe(fx.join('   ')));
  }
  setBoss(name: string | null, hp = 0, max = 1, phase?: string): void {
    if (!name) { this.bossBox.setVisible(false); return; }
    this.bossBox.setVisible(true);
    this.bossName.setText(fontSafe(name)); this.bossPhase.setText(fontSafe(phase ?? ''));
    const g = this.bossBar; g.clear();
    g.fillStyle(0x000000).fillRect(-4, -4, 528, 22).fillStyle(0x4a4a52).fillRect(0, 0, 520, 14);
    const seg = 520 / max;
    for (let i = 0; i < max; i++) { g.fillStyle(i < hp ? 0xd82800 : 0x2a0a0a).fillRect(i * seg + 2, 2, seg - 4, 10); }
  }
  showBanner(text: string, ms = 1800, color = 0xffffff): void {
    this.banner.setText(fontSafe(text)).setTint(color).setVisible(true).setAlpha(1);
    this.scene.tweens.killTweensOf(this.banner);
    this.scene.tweens.add({ targets: this.banner, alpha: 0, delay: ms, duration: 400, onComplete: () => this.banner.setVisible(false) });
  }
}
