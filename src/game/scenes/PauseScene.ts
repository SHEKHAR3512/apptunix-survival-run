import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/gameConfig';
import { ptext, shadowText, Menu } from '../ui/text';
import { Audio$ } from '../audio/AudioSystem';
import { session } from '../systems/GameSession';

/** Overlay; GameScene is paused (physics, timers, gameplay clock all stop). */
export class PauseScene extends Phaser.Scene {
  constructor() { super('Pause'); }
  create(): void {
    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.65).setOrigin(0);
    shadowText(this, GAME_WIDTH / 2, 170, 'PAUSED', 3, 0xfcd848);
    const volLabel = () => `VOLUME: ${Audio$.muted ? 'MUTED' : Math.round(Audio$.volume * 100) + '%'}  (< >, ENTER=MUTE)`;
    const resume = () => { this.scene.resume('Game'); this.scene.stop(); };
    const go = (fn: () => void) => { this.scene.stop('Game'); this.scene.stop(); fn(); };
    const menu = new Menu(this, GAME_WIDTH / 2 - 260, 260, [
      { label: 'RESUME', action: resume },
      { label: 'RESTART CHECKPOINT', action: () => go(() => this.scene.start('Game', { respawn: true })) },
      { label: 'RESTART LEVEL', action: () => go(() => { session.newRun(session.character); this.scene.start('Game'); }) },
      { label: volLabel(), action: () => { Audio$.toggleMute(); menu.setLabel(3, volLabel()); } },
      { label: 'MAIN MENU', action: () => go(() => { Audio$.stopMusic(); this.scene.start('MainMenu'); }) },
    ], () => Audio$.sfx('move'), 48, () => Audio$.sfx('select'));
    const kb = this.input.keyboard!;
    kb.on('keydown-LEFT', () => { if (menu.index === 3) { Audio$.setVolume(Audio$.volume - 0.1); menu.setLabel(3, volLabel()); } });
    kb.on('keydown-RIGHT', () => { if (menu.index === 3) { Audio$.setVolume(Audio$.volume + 0.1); menu.setLabel(3, volLabel()); } });
    kb.once('keydown-ESC', resume);
    ptext(this, GAME_WIDTH / 2, 560, 'ESC: RESUME', 1, 0xa4e4fc, 0.5);
  }
}
