import Phaser from 'phaser';
import { registerPixelFont } from '../art/font';

/** Registers global settings and the font needed by the loading screen. */
export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }
  create(): void {
    registerPixelFont(this);
    this.scene.start('Preload');
  }
}
