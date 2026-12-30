import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/gameConfig';
import { ptext, shadowText, Menu } from '../ui/text';
import { Audio$ } from '../audio/AudioSystem';
import { session } from '../systems/GameSession';
import { menuBackdrop } from './MainMenuScene';

export class VictoryScene extends Phaser.Scene {
  constructor() { super('Victory'); }
  create(): void {
    if (session.world === 1) localStorage.setItem('asr_world2', '1'); // unlock WORLD 1-2 on the main menu
    menuBackdrop(this, 0x0c1030);
    Audio$.playMusic('victory');
    shadowText(this, GAME_WIDTH / 2, 80, 'LEVEL COMPLETE!', 3, 0xfcd848);
    shadowText(this, GAME_WIDTH / 2, 145, 'HUMANS 1 - AI 0', 2.5, 0x58d854);
    ptext(this, GAME_WIDTH / 2, 195, 'DEVELOPERS ARE NOT OBSOLETE!', 1.5, 0xffffff, 0.5);
    ptext(this, GAME_WIDTH / 2, 235, '"Shekhar aur Mohit ne ek aur working day survive kar liya!"', 1, 0xa4e4fc, 0.5);
    ptext(this, GAME_WIDTH / 2, 265, '"Code AI likh sakta hai... lekin developer ki jagah nahi le sakta!"', 1, 0xfcd848, 0.5);
    ptext(this, GAME_WIDTH / 2, 305, `FINAL SCORE ${session.score}    SALARY x${session.coins}    PLAYED AS ${session.character.toUpperCase()}`, 1, 0xffffff, 0.5);
    // both heroes together, regardless of selection
    const y = GAME_HEIGHT - 96;
    const sh = this.add.sprite(-60, y, 'shekhar').setOrigin(0.5, 1).setScale(3).play('shekhar_run');
    const mo = this.add.sprite(GAME_WIDTH + 60, y, 'mohit').setOrigin(0.5, 1).setScale(3).setFlipX(true).play('mohit_run');
    this.tweens.add({ targets: sh, x: GAME_WIDTH / 2 - 90, duration: 1400, onComplete: () => sh.play('shekhar_victory') });
    this.tweens.add({ targets: mo, x: GAME_WIDTH / 2 + 90, duration: 1400, onComplete: () => mo.play('mohit_victory') });
    this.add.image(GAME_WIDTH / 2 + 300, y, 'ai', 3).setOrigin(0.5, 1).setAlpha(0.6).setScale(0.6);
    // fireworks
    this.time.addEvent({ delay: 450, loop: true, callback: () => {
      const left = Math.random() < 0.5; const fx = left ? Phaser.Math.Between(90, 300) : Phaser.Math.Between(980, 1190); const fy = Phaser.Math.Between(340, 450);
      const col = Phaser.Utils.Array.GetRandom([0xfcd848, 0x58d854, 0x3cbcfc, 0xf878f8, 0xfc7460]);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2; const s = this.add.image(fx, fy, 'spark').setScale(2).setTint(col);
        this.tweens.add({ targets: s, x: fx + Math.cos(a) * 60, y: fy + Math.sin(a) * 60, alpha: 0, duration: 700, onComplete: () => s.destroy() });
      }
      Audio$.sfx('break');
    } });
    this.time.delayedCall(1600, () => new Menu(this, GAME_WIDTH / 2 - 120, 350, [
      ...(session.world === 1 ? [{ label: 'NEXT: WORLD 1-2', action: () => { session.newRun(session.character, 2); this.scene.start('Game'); } }] : []),
      { label: 'PLAY AGAIN', action: () => this.scene.start('CharacterSelect') },
      { label: 'MAIN MENU', action: () => this.scene.start('MainMenu') },
    ], () => Audio$.sfx('move'), 40, () => Audio$.sfx('select')).setDepth(10));
  }
}
