import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/gameConfig';
import { ptext, shadowText, Menu } from '../ui/text';
import { Audio$ } from '../audio/AudioSystem';
import { session } from '../systems/GameSession';
import { CHARACTERS } from '../data/characters';

/** Draws the shared animated office backdrop used by menu screens. */
export function menuBackdrop(scene: Phaser.Scene, color = 0x6888fc): void {
  scene.cameras.main.setBackgroundColor(color);
  const city = scene.add.tileSprite(0, GAME_HEIGHT - 96 - 128, GAME_WIDTH, 128, 'bg_city').setOrigin(0);
  for (let i = 0; i < 5; i++) {
    const c = scene.add.image(i * 300, 80 + (i % 2) * 60, 'bg_cloud');
    scene.tweens.add({ targets: c, x: c.x - 1400, duration: 60000, repeat: -1, onRepeat: () => (c.x = GAME_WIDTH + 100) });
  }
  for (let x = 0; x < GAME_WIDTH; x += 32) { scene.add.image(x, GAME_HEIGHT - 96, 'tileSprites', 0).setOrigin(0); scene.add.image(x, GAME_HEIGHT - 64, 'tileSprites', 1).setOrigin(0); scene.add.image(x, GAME_HEIGHT - 32, 'tileSprites', 1).setOrigin(0); }
  scene.add.image(150, GAME_HEIGHT - 96, 'deco_sign').setOrigin(0.5, 1);
  scene.add.image(1120, GAME_HEIGHT - 96, 'deco_desk').setOrigin(0.5, 1);
  scene.add.image(1010, GAME_HEIGHT - 96, 'deco_plant').setOrigin(0.5, 1);
  scene.events.on('update', () => { city.tilePositionX += 0.2; });
}

export class MainMenuScene extends Phaser.Scene {
  constructor() { super('MainMenu'); }
  create(): void {
    menuBackdrop(this);
    Audio$.playMusic('menu');
    shadowText(this, GAME_WIDTH / 2, 110, 'APPTUNIX:', 3, 0xfcd848);
    shadowText(this, GAME_WIDTH / 2, 170, 'THE SURVIVAL RUN', 3, 0xffffff);
    ptext(this, GAME_WIDTH / 2, 222, '"Ek normal working day... jo bilkul normal nahi hai!"', 1, 0xa4e4fc, 0.5);
    // animated heroes running in place
    const sh = this.add.sprite(520, GAME_HEIGHT - 96, 'shekhar').setOrigin(0.5, 1).setScale(2).play('shekhar_run');
    const mo = this.add.sprite(760, GAME_HEIGHT - 96, 'mohit').setOrigin(0.5, 1).setScale(2).setFlipX(true).play('mohit_run');
    this.tweens.add({ targets: [sh, mo], y: '-=6', duration: 300, yoyo: true, repeat: -1, delay: (_t: unknown, _k: unknown, _v: unknown, i: number) => i * 150 });
    if (!this.anims.exists('bug_walk')) this.anims.create({ key: 'bug_walk', frames: this.anims.generateFrameNumbers('bug', { frames: [0, 1] }), frameRate: 6, repeat: -1 });
    const bug = this.add.sprite(900, GAME_HEIGHT - 96, 'bug').setOrigin(0.5, 1).play('bug_walk');
    this.tweens.add({ targets: bug, x: 380, duration: 6000, yoyo: true, repeat: -1, onYoyo: () => bug.setFlipX(true), onRepeat: () => bug.setFlipX(false) });

    const playing = ptext(this, GAME_WIDTH / 2, 470, '', 1, 0xfcd848, 0.5);
    const refresh = () => playing.setText(`PLAYING AS: ${CHARACTERS[session.character].name.toUpperCase()}`);
    refresh();
    const menu = new Menu(this, GAME_WIDTH / 2 - 150, 280, [
      { label: 'START GAME', action: () => { session.newRun(session.character); this.scene.start('Game'); } },
      { label: 'HOW TO PLAY', action: () => this.scene.start('HowTo') },
      { label: 'CHARACTER SELECT', action: () => this.scene.start('CharacterSelect') },
      { label: 'CREDITS', action: () => this.scene.start('Credits') },
    ], () => Audio$.sfx('move'), 44, () => Audio$.sfx('select'));
    ptext(this, GAME_WIDTH / 2, 510, 'ARROWS: MOVE  SPACE: JUMP  SHIFT: ABILITY  ESC: PAUSE  ENTER: SELECT', 1, 0xffffff, 0.5);
    const vol = ptext(this, GAME_WIDTH / 2, 538, '', 1, 0xbcbcbc, 0.5);
    const showVol = () => vol.setText(`M: MUTE   -/+: VOLUME ${Audio$.muted ? 'MUTED' : Math.round(Audio$.volume * 100) + '%'}`);
    showVol();
    const kb = this.input.keyboard!;
    kb.on('keydown-M', () => { Audio$.toggleMute(); showVol(); });
    kb.on('keydown-MINUS', () => { Audio$.setVolume(Audio$.volume - 0.1); showVol(); });
    kb.on('keydown-PLUS', () => { Audio$.setVolume(Audio$.volume + 0.1); showVol(); });
    kb.on('keydown-EQUALS', () => { Audio$.setVolume(Audio$.volume + 0.1); showVol(); });
    void menu;
  }
}
