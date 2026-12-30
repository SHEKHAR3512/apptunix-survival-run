import Phaser from 'phaser';
import type { ItemKind } from '../data/level1';

export const ITEM_INFO: Record<ItemKind, { label: string; points: number; color: number }> = {
  coin: { label: '+SALARY', points: 100, color: 0xfcd848 },
  coffee: { label: 'COFFEE BOOST!', points: 500, color: 0xfc9838 },
  token: { label: '1UP! APPRECIATION', points: 1000, color: 0x58d854 },
  debugtool: { label: 'DEBUG TOOL!', points: 500, color: 0xb8f818 },
  energy: { label: 'ENERGY DRINK! INVINCIBLE', points: 500, color: 0x3cbcfc },
  appraisal: { label: 'APPRAISAL BONUS x2!', points: 500, color: 0xf878f8 },
};

export class Collectible extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;
  constructor(scene: Phaser.Scene, x: number, y: number, public kind: ItemKind, floating = true) {
    super(scene, x, y, kind === 'coin' ? 'coin' : kind, 0);
    scene.add.existing(this); scene.physics.add.existing(this);
    this.setDepth(13);
    this.body.setAllowGravity(!floating);
    if (kind === 'coin') {
      if (!scene.anims.exists('coin_spin')) scene.anims.create({ key: 'coin_spin', frames: scene.anims.generateFrameNumbers('coin', { frames: [0, 1, 2, 1] }), frameRate: 8, repeat: -1 });
      this.play('coin_spin');
    } else {
      scene.tweens.add({ targets: this, scale: { from: 1, to: 1.12 }, duration: 400, yoyo: true, repeat: -1 });
    }
  }
}
