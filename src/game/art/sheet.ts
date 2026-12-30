import Phaser from 'phaser';
import { PixelGrid } from './PixelGrid';
import { PX } from '../config/gameConfig';

/** Bake a row of PixelGrid frames into one texture with numbered frames. */
export function makeSheet(scene: Phaser.Scene, key: string, frames: PixelGrid[], scale = PX): void {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const fw = frames[0].w * scale, fh = frames[0].h * scale;
  const tex = scene.textures.createCanvas(key, fw * frames.length, fh)!;
  const ctx = tex.getContext();
  frames.forEach((g, i) => { g.blit(ctx, i * fw, 0, scale); tex.add(i, 0, i * fw, 0, fw, fh); });
  tex.refresh();
}
