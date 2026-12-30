import type Phaser from 'phaser';
import type { Player } from './entities/Player';
import type { Sfx } from './audio/AudioSystem';

/** The subset of GameScene that entities rely on (avoids circular imports). */
export interface IGame extends Phaser.Scene {
  player: Player;
  gameTime: number;
  isDebugActiveNear(x: number, y: number): boolean;
  fireProjectile(key: string, x: number, y: number, vx: number, vy: number, opts?: ProjectileOpts): Phaser.Physics.Arcade.Image | null;
  addScore(base: number, x: number, y: number): void;
  puff(x: number, y: number, key?: string, count?: number): void;
  floatText(x: number, y: number, text: string, color?: number): void;
  isSolidAt(x: number, y: number): boolean;
  sfx(name: Sfx): void;
  shake(ms?: number, intensity?: number): void;
  spawnItem(kind: string, x: number, y: number, pop?: boolean): void;
  enemies: Phaser.Physics.Arcade.Group;
}
export interface ProjectileOpts { gravity?: boolean; technical?: boolean; life?: number; collideTiles?: boolean; spin?: number; scale?: number; stompable?: boolean; tint?: number; bodyScale?: number; bounce?: number; }
