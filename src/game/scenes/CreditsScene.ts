import Phaser from 'phaser';
import { GAME_WIDTH } from '../config/gameConfig';
import { ptext, shadowText } from '../ui/text';
import { Audio$ } from '../audio/AudioSystem';
import { IS_TOUCH } from '../ui/device';

export class CreditsScene extends Phaser.Scene {
  constructor() { super('Credits'); }
  create(): void {
    this.cameras.main.setBackgroundColor(0x0c1030);
    shadowText(this, GAME_WIDTH / 2, 70, 'CREDITS', 2.5, 0xfcd848);
    const v = Audio$.voiceCount;
    [
      'APPTUNIX: THE SURVIVAL RUN',
      '',
      'GAME DESIGN ............ APPTUNIX TEAM',
      'ENGINE ................. PHASER 3 + TYPESCRIPT + VITE',
      'PIXEL ART .............. ORIGINAL, GENERATED IN CODE (V1)',
      'MUSIC & SFX ............ ORIGINAL CHIPTUNE (WEBAUDIO SYNTH)',
      'VOICES ................. ELEVENLABS (WHEN GENERATED)',
      `HINDI VOICE-OVER ....... ${v ? v + ' CLIPS INTEGRATED' : 'NOT YET RECORDED (SUBTITLES ONLY)'}`,
      '',
      'ALL CHARACTERS ARE FICTIONALISED. THE MANAGER IS FICTIONAL.',
      'NO NINTENDO ASSETS WERE USED.',
      '',
      '"CODE AI LIKH SAKTA HAI... LEKIN DEVELOPER KI JAGAH NAHI LE SAKTA!"',
    ].forEach((l, i) => ptext(this, GAME_WIDTH / 2, 160 + i * 34, l, 1, i === 0 ? 0xa4e4fc : 0xffffff, 0.5));
    ptext(this, GAME_WIDTH / 2, 680, IS_TOUCH ? 'TAP ANYWHERE TO GO BACK' : 'PRESS ENTER OR ESC TO GO BACK', 1, 0xa4e4fc, 0.5);
    const back = () => { Audio$.sfx('select'); this.scene.start('MainMenu'); };
    this.input.keyboard!.once('keydown-ENTER', back); this.input.keyboard!.once('keydown-ESC', back);
    this.time.delayedCall(250, () => this.input.once('pointerdown', back));
  }
}
