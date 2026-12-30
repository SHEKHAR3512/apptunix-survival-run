import Phaser from 'phaser';
import { GAME_WIDTH } from '../config/gameConfig';
import { ptext, shadowText, Menu } from '../ui/text';
import { Audio$ } from '../audio/AudioSystem';
import { session } from '../systems/GameSession';

export class GameOverScene extends Phaser.Scene {
  constructor() { super('GameOver'); }
  create(): void {
    this.cameras.main.setBackgroundColor(0x000000);
    Audio$.playMusic('gameover');
    shadowText(this, GAME_WIDTH / 2, 150, 'GAME OVER', 4, 0xd82800);
    ptext(this, GAME_WIDTH / 2, 230, '"Deadline se toh bach gaye the... AI ne pakad liya!"', 1, 0xffffff, 0.5);
    ptext(this, GAME_WIDTH / 2, 262, '"Kal phir try karenge, bhai."', 1, 0xfcd848, 0.5);
    ptext(this, GAME_WIDTH / 2, 300, `SCORE ${session.score}`, 1.5, 0xffffff, 0.5);
    this.add.sprite(GAME_WIDTH / 2, 400, session.character, 9).setOrigin(0.5, 1).setScale(3);
    const cpName = session.checkpoint ? 'RETRY FROM CHECKPOINT' : 'RETRY';
    new Menu(this, GAME_WIDTH / 2 - 220, 440, [
      { label: cpName, action: () => { session.retryFromCheckpoint(); this.scene.start('Game', { respawn: true }); } },
      { label: 'RESTART LEVEL', action: () => { session.newRun(session.character, session.world); this.scene.start('Game'); } },
      { label: 'CHARACTER SELECTION', action: () => this.scene.start('CharacterSelect') },
      { label: 'MAIN MENU', action: () => this.scene.start('MainMenu') },
    ], () => Audio$.sfx('move'), 44, () => Audio$.sfx('select'));
  }
}
