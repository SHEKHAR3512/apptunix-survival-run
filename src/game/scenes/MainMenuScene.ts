import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/gameConfig';
import { ptext, shadowText, Menu } from '../ui/text';
import { Audio$ } from '../audio/AudioSystem';
import { session } from '../systems/GameSession';
import { CHARACTERS } from '../data/characters';
import { IS_TOUCH } from '../ui/device';
import { Pad } from '../ui/Gamepad';
import { Theme, addSnowfall } from '../systems/Theme';

/** Shared animated office backdrop for menu screens. `props` adds the sign/desk decoration. */
export function menuBackdrop(scene: Phaser.Scene, color = 0x6888fc, props = true): void {
  scene.cameras.main.setBackgroundColor(Theme.sky(color));
  const city = scene.add.tileSprite(0, GAME_HEIGHT - 96 - 128, GAME_WIDTH, 128, 'bg_city').setOrigin(0);
  for (let i = 0; i < 5; i++) {
    const c = scene.add.image(i * 300, 60 + (i % 2) * 40, 'bg_cloud').setAlpha(0.8);
    scene.tweens.add({ targets: c, x: c.x - 1400, duration: 60000, repeat: -1, onRepeat: () => (c.x = GAME_WIDTH + 100) });
  }
  for (let x = 0; x < GAME_WIDTH; x += 32) {
    scene.add.image(x, GAME_HEIGHT - 96, 'tileSprites', 0).setOrigin(0);
    scene.add.image(x, GAME_HEIGHT - 64, 'tileSprites', 1).setOrigin(0);
    scene.add.image(x, GAME_HEIGHT - 32, 'tileSprites', 1).setOrigin(0);
  }
  if (Theme.winter) {
    const g = scene.add.graphics();
    g.fillStyle(0xffffff).fillRect(0, GAME_HEIGHT - 100, GAME_WIDTH, 8);
    for (let x = 0; x < GAME_WIDTH; x += 32) g.fillRect(x + ((x / 32) % 5) * 3, GAME_HEIGHT - 104, 10, 4);
    addSnowfall(scene, 70, 0);
  }
  if (props) {
    scene.add.image(GAME_WIDTH - 90, GAME_HEIGHT - 96, 'deco_desk').setOrigin(0.5, 1);
    scene.add.image(40, GAME_HEIGHT - 96, 'deco_plant').setOrigin(0.5, 1);
  }
  scene.events.on('update', () => { city.tilePositionX += 0.2; });
}

/** Dark translucent panel with a pixel border. */
export function panel(scene: Phaser.Scene, cx: number, cy: number, w: number, h: number, alpha = 0.72): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  g.fillStyle(0x000000, alpha).fillRect(cx - w / 2, cy - h / 2, w, h);
  g.lineStyle(4, 0xffffff, 0.9).strokeRect(cx - w / 2 + 2, cy - h / 2 + 2, w - 4, h - 4);
  return g;
}

export class MainMenuScene extends Phaser.Scene {
  constructor() { super('MainMenu'); }
  create(): void {
    menuBackdrop(this, 0x6888fc, false);
    Audio$.playMusic('menu');

    // --- title block (top) ---
    shadowText(this, GAME_WIDTH / 2, 70, 'APPTUNIX:', 3, 0xfcd848);
    shadowText(this, GAME_WIDTH / 2, 128, 'THE SURVIVAL RUN', 3, 0xffffff);
    ptext(this, GAME_WIDTH / 2, 178, '"Ek normal working day... jo bilkul normal nahi hai!"', 1, 0xffffff, 0.5);

    // --- menu panel (centre) ---
    const w2 = localStorage.getItem('asr_world2') === '1';
    panel(this, GAME_WIDTH / 2, 330, 560, 250);
    const menu = new Menu(this, GAME_WIDTH / 2 - 200, 222, [
      { label: 'START GAME', action: () => { this.goFullscreen(); session.newRun(session.character); this.scene.start('Game'); } },
      ...(w2 ? [{ label: 'WORLD 1-2 REMIX', action: () => { this.goFullscreen(); session.newRun(session.character, 2); this.scene.start('Game'); } }] : []),
      { label: 'HOW TO PLAY', action: () => this.scene.start('HowTo') },
      { label: 'CHARACTER SELECT', action: () => { this.goFullscreen(); this.scene.start('CharacterSelect'); } },
      { label: 'CREDITS', action: () => this.scene.start('Credits') },
      { label: Theme.label(), action: () => { Theme.toggle(); this.scene.restart(); } },
    ], () => Audio$.sfx('move'), 38, () => Audio$.sfx('select'));
    void menu;
    ptext(this, GAME_WIDTH / 2, 436, `PLAYING AS: ${CHARACTERS[session.character].name}`, 1, 0xfcd848, 0.5);

    // --- heroes on the ground, clear of all text ---
    const g = GAME_HEIGHT - 96;
    const sh = this.add.sprite(230, g, 'shekhar').setOrigin(0.5, 1).setScale(2).play('shekhar_run');
    const mo = this.add.sprite(GAME_WIDTH - 230, g, 'mohit').setOrigin(0.5, 1).setScale(2).setFlipX(true).play('mohit_run');
    shadowText(this, 230, g - 124, 'SHEKHAR', 1, 0x3c7cfc);
    shadowText(this, GAME_WIDTH - 230, g - 124, 'MOHIT', 1, 0xfc9838);
    this.tweens.add({ targets: [sh, mo], y: g - 6, duration: 300, yoyo: true, repeat: -1 });

    // --- footer bar on the ground strip ---
    this.add.rectangle(0, GAME_HEIGHT - 52, GAME_WIDTH, 52, 0x000000, 0.65).setOrigin(0);
    const help = () => Pad.connected ? 'CONTROLLER: STICK MOVE   A JUMP   X POWER   B ABILITY   START PAUSE'
      : IS_TOUCH ? 'TAP AN OPTION TO SELECT' : 'ARROWS MOVE   SPACE JUMP   SHIFT ABILITY   X POWER   ESC PAUSE';
    const helpText = ptext(this, GAME_WIDTH / 2, GAME_HEIGHT - 40, help(), 1, 0xffffff, 0.5);
    const offPad = Pad.onChange(() => helpText.setText(help()));
    this.events.once('shutdown', offPad);
    const vol = ptext(this, GAME_WIDTH / 2, GAME_HEIGHT - 18, '', 1, 0xbcbcbc, 0.5);
    const showVol = () => vol.setText(IS_TOUCH ? (Audio$.muted ? 'SOUND OFF - TAP HERE' : 'SOUND ON - TAP HERE TO MUTE')
      : `M MUTE   - / + VOLUME ${Audio$.muted ? 'MUTED' : Math.round(Audio$.volume * 100) + '%'}`);
    showVol();
    vol.setInteractive({ useHandCursor: true }).on('pointerdown', () => { Audio$.toggleMute(); showVol(); });
    const kb = this.input.keyboard!;
    kb.on('keydown-M', () => { Audio$.toggleMute(); showVol(); });
    kb.on('keydown-MINUS', () => { Audio$.setVolume(Audio$.volume - 0.1); showVol(); });
    kb.on('keydown-PLUS', () => { Audio$.setVolume(Audio$.volume + 0.1); showVol(); });
    kb.on('keydown-EQUALS', () => { Audio$.setVolume(Audio$.volume + 0.1); showVol(); });
  }
  /** Phones: go fullscreen on the next pointer-up (browsers require a user gesture). */
  private goFullscreen(): void {
    if (!IS_TOUCH || this.scale.isFullscreen || !this.scale.fullscreen.available) return;
    this.input.once('pointerup', () => { try { this.scale.startFullscreen(); } catch { /* not allowed */ } });
  }
}
