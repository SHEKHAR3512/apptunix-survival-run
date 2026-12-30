import Phaser from 'phaser';
import { GAME_WIDTH } from '../config/gameConfig';
import { ptext, shadowText } from '../ui/text';
import { Audio$ } from '../audio/AudioSystem';
import { IS_TOUCH } from '../ui/device';

export class HowToScene extends Phaser.Scene {
  constructor() { super('HowTo'); }
  create(): void {
    this.cameras.main.setBackgroundColor(0x141c3c);
    shadowText(this, GAME_WIDTH / 2, 60, 'HOW TO PLAY', 2.5, 0xfcd848);
    const lines = IS_TOUCH ? [
      'LEFT PAD < > ............. RUN',
      'A BUTTON ................. JUMP  (HOLD = HIGHER)',
      'SP BUTTON ................ SPECIAL ABILITY',
      'B BUTTON ................. POWER SHOT',
      'II (TOP RIGHT) ........... PAUSE',
      'TAP ...................... NEXT DIALOGUE',
      '',
    ] : [
      'LEFT / RIGHT ARROWS ...... RUN',
      'SPACE (OR UP) ............ JUMP  (HOLD = HIGHER)',
      'SHIFT .................... SPECIAL ABILITY',
      'X (OR Z) ................. POWER SHOT',
      'ESC ...................... PAUSE',
      'ENTER .................... CONFIRM / NEXT DIALOGUE',
      'M / - / + ................ MUTE / VOLUME',
    ];
    lines.push(
      'STOMP ENEMIES FROM ABOVE - CHAIN STOMPS FOR BIGGER COMBOS!',
      'HIT ? BLOCKS FROM BELOW. SOME BLOCKS ARE HIDDEN.',
      'PITS COST A LIFE AND RETURN YOU TO THE CHECKPOINT.',
      'BOSSES: DODGE, WAIT FOR THE WEAK POINT, THEN STOMP OR SHOOT IT.',
    );
    lines.forEach((l, i) => ptext(this, 120, 112 + i * 28, l, 1, 0xffffff));
    const items: [string, string][] = [['coin', 'SALARY COIN - SCORE (100 = 1UP)'], ['coffee', 'COFFEE - SPEED BOOST (MOHIT: ABILITY READY)'], ['token', 'APPRECIATION TOKEN - EXTRA LIFE'],
      ['debugtool', 'DEBUG TOOL - DISABLES TECH HAZARDS (SHEKHAR: READY)'], ['energy', 'ENERGY DRINK - INVINCIBILITY'], ['appraisal', 'APPRAISAL BONUS - SCORE x2']];
    items.forEach(([k, t], i) => { const col = i % 2, row = Math.floor(i / 2); const x = 140 + col * 560, y = 452 + row * 52; this.add.image(x, y + 8, k, 0); ptext(this, x + 30, y, t, 1, 0xfcd848).setMaxWidth(500); });
    ptext(this, GAME_WIDTH / 2, 690, IS_TOUCH ? 'TAP ANYWHERE TO GO BACK' : 'PRESS ENTER OR ESC TO GO BACK', 1, 0xa4e4fc, 0.5);
    const back = () => { Audio$.sfx('select'); this.scene.start('MainMenu'); };
    this.input.keyboard!.once('keydown-ENTER', back); this.input.keyboard!.once('keydown-ESC', back);
    this.time.delayedCall(250, () => this.input.once('pointerdown', back));
  }
}
