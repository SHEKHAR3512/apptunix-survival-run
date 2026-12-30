import Phaser from 'phaser';
import { generateCharacters } from '../art/characterArt';
import { generateWorld } from '../art/worldArt';
import { Audio$ } from '../audio/AudioSystem';
import { ptext } from '../ui/text';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/gameConfig';

/** Builds all original pixel-art textures/animations and loads the voice manifest, with progress. */
export class PreloadScene extends Phaser.Scene {
  constructor() { super('Preload'); }
  create(): void {
    const bar = this.add.graphics();
    const label = ptext(this, GAME_WIDTH / 2, GAME_HEIGHT / 2 - 40, 'LOADING...', 1.5, 0xffffff, 0.5);
    const steps: [string, () => void | Promise<void>][] = [
      ['CHARACTERS', () => generateCharacters(this)],
      ['WORLD', () => generateWorld(this)],
      ['ANIMATIONS', () => {
        this.anims.create({ key: 'dust_anim', frames: this.anims.generateFrameNumbers('dust', { frames: [0, 1, 2] }), frameRate: 12 });
      }],
      ['VOICE MANIFEST', () => Audio$.loadVoiceManifest()],
    ];
    let i = 0;
    const draw = () => {
      bar.clear().fillStyle(0x333333).fillRect(GAME_WIDTH / 2 - 200, GAME_HEIGHT / 2, 400, 20)
        .fillStyle(0xfcd848).fillRect(GAME_WIDTH / 2 - 196, GAME_HEIGHT / 2 + 4, 392 * (i / steps.length), 12);
    };
    const run = async () => {
      for (; i < steps.length; i++) {
        label.setText(`LOADING ${steps[i][0]}...`); draw();
        await new Promise(r => setTimeout(r, 16));
        await steps[i][1]();
      }
      draw();
      this.scene.start('MainMenu');
    };
    run();
  }
}
