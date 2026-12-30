import Phaser from 'phaser';
import { GAME_WIDTH } from '../config/gameConfig';
import { ptext, shadowText } from '../ui/text';
import { Audio$ } from '../audio/AudioSystem';

export class HowToScene extends Phaser.Scene {
  constructor() { super('HowTo'); }
  create(): void {
    this.cameras.main.setBackgroundColor(0x141c3c);
    shadowText(this, GAME_WIDTH / 2, 60, 'HOW TO PLAY', 2.5, 0xfcd848);
    const lines = [
      'LEFT / RIGHT ARROWS ...... RUN',
      'SPACE (OR UP) ............ JUMP  (HOLD = HIGHER)',
      'SHIFT .................... SPECIAL ABILITY',
      'ESC ...................... PAUSE',
      'ENTER .................... CONFIRM / NEXT DIALOGUE',
      'M / - / + ................ MUTE / VOLUME',
      '',
      'STOMP ENEMIES FROM ABOVE. SIDE CONTACT COSTS 1 LIFE.',
      'HIT ? BLOCKS AND BRICKS FROM BELOW. SOME BLOCKS ARE HIDDEN!',
      'FALLING INTO A PIT COSTS A LIFE AND RETURNS YOU TO THE CHECKPOINT.',
      'BOSSES: DODGE, WAIT FOR THE WEAK POINT, THEN HIT IT.',
    ];
    lines.forEach((l, i) => ptext(this, 140, 130 + i * 30, l, 1, 0xffffff));
    const items: [string, string][] = [['coin', 'SALARY COIN - SCORE (100 = 1UP)'], ['coffee', 'COFFEE - SPEED BOOST (MOHIT: ABILITY READY)'], ['token', 'APPRECIATION TOKEN - EXTRA LIFE'],
      ['debugtool', 'DEBUG TOOL - DISABLES TECH HAZARDS (SHEKHAR: READY)'], ['energy', 'ENERGY DRINK - INVINCIBILITY'], ['appraisal', 'APPRAISAL BONUS - SCORE x2']];
    items.forEach(([k, t], i) => { this.add.image(160, 492 + i * 34, k, 0); ptext(this, 190, 484 + i * 34, t, 1, 0xfcd848); });
    ptext(this, GAME_WIDTH / 2, 700, 'PRESS ENTER OR ESC TO GO BACK', 1, 0xa4e4fc, 0.5);
    const back = () => { Audio$.sfx('select'); this.scene.start('MainMenu'); };
    this.input.keyboard!.once('keydown-ENTER', back); this.input.keyboard!.once('keydown-ESC', back);
  }
}
