import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/gameConfig';
import { ptext, shadowText, Menu } from '../ui/text';
import { Audio$ } from '../audio/AudioSystem';
import { session } from '../systems/GameSession';
import { Theme } from '../systems/Theme';

/** Overlay; GameScene is paused (physics, timers, gameplay clock all stop). */
export class PauseScene extends Phaser.Scene {
  constructor() { super('Pause'); }
  create(): void {
    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.65).setOrigin(0);
    shadowText(this, GAME_WIDTH / 2, 130, 'PAUSED', 3, 0xfcd848);
    const volLabel = () => `VOLUME: ${Audio$.muted ? 'MUTED' : Math.round(Audio$.volume * 100) + '%'}  (< >, ENTER=MUTE)`;
    const resume = () => { this.scene.resume('Game'); this.scene.stop(); };
    const go = (fn: () => void) => { this.scene.stop('Game'); this.scene.stop(); fn(); };
    const menu = new Menu(this, GAME_WIDTH / 2 - 260, 200, [
      { label: 'RESUME', action: resume },
      { label: 'SKIP THIS STAGE', action: () => { const g = this.scene.get('Game') as unknown as { skipStage(): void }; this.scene.stop(); this.scene.resume('Game'); g.skipStage(); } },
      { label: 'RESTART CHECKPOINT', action: () => go(() => this.scene.start('Game', { respawn: true })) },
      { label: 'RESTART LEVEL', action: () => go(() => { session.newRun(session.character, session.world); this.scene.start('Game'); }) },
      { label: volLabel(), action: () => { Audio$.toggleMute(); menu.setLabel(4, volLabel()); } },
      { label: Theme.label(), action: () => { Theme.toggle(); menu.setLabel(5, Theme.label()); } },
      { label: 'MAIN MENU', action: () => go(() => { Audio$.stopMusic(); this.scene.start('MainMenu'); }) },
    ], () => Audio$.sfx('move'), 46, () => Audio$.sfx('select'));
    const kb = this.input.keyboard!;
    kb.on('keydown-LEFT', () => { if (menu.index === 4) { Audio$.setVolume(Audio$.volume - 0.1); menu.setLabel(4, volLabel()); } });
    kb.on('keydown-RIGHT', () => { if (menu.index === 4) { Audio$.setVolume(Audio$.volume + 0.1); menu.setLabel(4, volLabel()); } });
    kb.once('keydown-ESC', resume);
    ptext(this, GAME_WIDTH / 2, 560, 'ESC: RESUME', 1, 0xa4e4fc, 0.5);
  }
}
