import Phaser from 'phaser';
import { PixelGrid } from './PixelGrid';
import { C } from './palette';
import { makeSheet } from './sheet';

export interface Look {
  skin: string; skinS: string; hair: string;
  hairStyle: 'short' | 'curly' | 'neat' | 'spiky' | 'cap';
  shirt: string; shirtD: string; sleeve?: string; pants: string; shoes: string;
  glasses?: boolean; beard?: boolean; mustache?: boolean; tie?: string; hood?: boolean; lanyard?: boolean;
  collar?: string; capColor?: string; prop?: 'laptop' | 'mug' | 'tablet' | 'papers';
}
type Legs = 'stand' | 'run1' | 'run2' | 'run3' | 'jump' | 'fall' | 'land';
type Arm = 'down' | 'fwd' | 'back' | 'up' | 'out' | 'drink' | 'type' | 'hurt';
interface Pose { legs: Legs; front: Arm; back: Arm; eyes: 'open' | 'x' | 'closed' | 'wide'; mouth: 'smile' | 'o' | 'flat' | 'grin'; bob: number; }

export const HUMAN_FRAMES = ['idle0', 'idle1', 'run0', 'run1', 'run2', 'jump', 'fall', 'land', 'hurt', 'dead', 'special', 'victory'] as const;
const POSES: Record<(typeof HUMAN_FRAMES)[number], Pose> = {
  idle0: { legs: 'stand', front: 'down', back: 'down', eyes: 'open', mouth: 'smile', bob: 0 },
  idle1: { legs: 'stand', front: 'down', back: 'down', eyes: 'open', mouth: 'smile', bob: 1 },
  run0: { legs: 'run1', front: 'fwd', back: 'back', eyes: 'open', mouth: 'flat', bob: 0 },
  run1: { legs: 'run2', front: 'down', back: 'down', eyes: 'open', mouth: 'flat', bob: 1 },
  run2: { legs: 'run3', front: 'back', back: 'fwd', eyes: 'open', mouth: 'flat', bob: 0 },
  jump: { legs: 'jump', front: 'up', back: 'back', eyes: 'open', mouth: 'o', bob: 0 },
  fall: { legs: 'fall', front: 'out', back: 'up', eyes: 'wide', mouth: 'o', bob: 0 },
  land: { legs: 'land', front: 'fwd', back: 'back', eyes: 'open', mouth: 'flat', bob: 2 },
  hurt: { legs: 'fall', front: 'hurt', back: 'hurt', eyes: 'closed', mouth: 'o', bob: 0 },
  dead: { legs: 'stand', front: 'up', back: 'up', eyes: 'x', mouth: 'o', bob: 0 },
  special: { legs: 'stand', front: 'type', back: 'type', eyes: 'wide', mouth: 'grin', bob: 0 },
  victory: { legs: 'stand', front: 'up', back: 'down', eyes: 'closed', mouth: 'grin', bob: 0 },
};

function drawArm(g: PixelGrid, a: Arm, front: boolean, L: Look, oy: number): void {
  const sl = front ? (L.sleeve ?? L.shirt) : L.shirtD;
  const sk = front ? L.skin : L.skinS;
  const bx = front ? 9 : 5; // shoulder x
  switch (a) {
    case 'down': g.rect(bx, 11 + oy, 2, 3, sl).rect(bx, 14 + oy, 2, 2, sk); break;
    case 'fwd': g.rect(bx + 1, 11 + oy, 2, 3, sl).rect(bx + 2, 14 + oy, 2, 2, sk); break;
    case 'back': g.rect(bx - 2, 11 + oy, 2, 3, sl).rect(bx - 3, 14 + oy, 2, 2, sk); break;
    case 'up': g.rect(bx + 1, 8 + oy, 2, 3, sl).rect(bx + 1, 6 + oy, 2, 2, sk); break;
    case 'out': g.rect(bx + 2, 11 + oy, 3, 2, sl).rect(bx + 5, 11 + oy, 2, 2, sk); break;
    case 'hurt': g.rect(front ? bx + 2 : bx - 3, 9 + oy, 3, 2, sl).rect(front ? bx + 4 : bx - 4, 7 + oy, 2, 2, sk); break;
    case 'drink': g.rect(bx + 1, 10 + oy, 2, 2, sl).rect(bx + 1, 8 + oy, 2, 2, sk); break;
    case 'type': g.rect(bx + 1, 12 + oy, 2, 2, sl).rect(bx + 3, 13 + oy, 2, 1, sk); break;
  }
}

function drawLegs(g: PixelGrid, legs: Legs, L: Look): void {
  const p = L.pants, s = L.shoes;
  switch (legs) {
    case 'stand': g.rect(5, 18, 3, 5, p).rect(9, 18, 3, 5, p).rect(5, 23, 3, 1, s).rect(9, 23, 4, 1, s); break;
    case 'run1': g.rect(5, 18, 3, 3, p).rect(3, 20, 3, 2, p).rect(2, 22, 3, 1, s).rect(9, 18, 3, 3, p).rect(11, 20, 2, 3, p).rect(11, 23, 4, 1, s); break;
    case 'run2': g.rect(6, 18, 4, 5, p).rect(6, 23, 5, 1, s); break;
    case 'run3': g.rect(8, 18, 3, 3, p).rect(10, 20, 3, 2, p).rect(12, 22, 3, 1, s).rect(4, 18, 3, 3, p).rect(3, 21, 3, 2, p).rect(2, 23, 4, 1, s); break;
    case 'jump': g.rect(5, 18, 3, 4, p).rect(4, 22, 3, 1, s).rect(9, 18, 3, 2, p).rect(10, 19, 3, 2, p).rect(12, 20, 2, 2, s); break;
    case 'fall': g.rect(4, 18, 3, 4, p).rect(3, 22, 3, 1, s).rect(10, 18, 3, 4, p).rect(11, 22, 3, 1, s); break;
    case 'land': g.rect(4, 20, 3, 3, p).rect(10, 20, 3, 3, p).rect(3, 23, 4, 1, s).rect(10, 23, 4, 1, s); break;
  }
}

export function drawHuman(L: Look, pose: Pose, frameName: string): PixelGrid {
  const g = new PixelGrid(16, 24);
  const oy = pose.bob;
  drawArm(g, pose.back, false, L, oy);
  drawLegs(g, pose.legs, L);
  // torso
  g.rect(4, 11 + oy, 8, 7 - oy, L.shirt).rect(4, 11 + oy, 1, 7 - oy, L.shirtD);
  if (L.hood) g.rect(3, 9 + oy, 3, 3, L.shirtD);
  if (L.collar) g.px(7, 11 + oy, L.collar).px(9, 11 + oy, L.collar);
  if (L.tie) g.vline(8, 11 + oy, 5, L.tie);
  if (L.lanyard) g.px(6, 12 + oy, C.blue).px(7, 13 + oy, C.blue).px(8, 14 + oy, C.white).px(8, 15 + oy, C.white);
  g.rect(4, 17, 8, 1, C.brownD); // belt
  // neck + head
  g.rect(7, 10 + oy, 3, 1, L.skinS);
  g.rect(4, 2 + oy, 8, 8, L.skin).rect(4, 2 + oy, 1, 8, L.skinS);
  g.px(5, 6 + oy, L.skinS);
  // hair
  const h = L.hair;
  switch (L.hairStyle) {
    case 'short': g.rect(4, 1 + oy, 8, 2, h).rect(4, 3 + oy, 2, 3, h).px(11, 3 + oy, h); break;
    case 'neat': g.rect(4, 1 + oy, 8, 2, h).rect(4, 3 + oy, 2, 2, h).hline(8, 3 + oy, 4, h); break;
    case 'curly': g.rect(3, 1 + oy, 10, 2, h).rect(3, 3 + oy, 3, 3, h).px(4, 0 + oy, h).px(7, 0 + oy, h).px(10, 0 + oy, h).px(12, 3 + oy, h).px(11, 3 + oy, h); break;
    case 'spiky': g.rect(4, 1 + oy, 8, 2, h).px(5, 0 + oy, h).px(8, 0 + oy, h).px(11, 0 + oy, h).rect(4, 3 + oy, 2, 3, h); break;
    case 'cap': g.rect(4, 1 + oy, 8, 2, L.capColor ?? C.red).rect(10, 2 + oy, 4, 1, L.capColor ?? C.red).rect(4, 3 + oy, 2, 2, h); break;
  }
  // face
  const ey = 5 + oy;
  if (L.glasses) g.rect(7, ey - 1, 2, 2, C.cyanL).rect(10, ey - 1, 2, 2, C.cyanL).px(9, ey - 1, C.black);
  if (pose.eyes === 'open') g.px(8, ey, C.black).px(11, ey, C.black);
  else if (pose.eyes === 'wide') g.rect(8, ey - 1, 1, 2, C.black).rect(11, ey - 1, 1, 2, C.black);
  else if (pose.eyes === 'closed') g.hline(7, ey, 2, C.black).hline(10, ey, 2, C.black);
  else { g.px(7, ey - 1, C.black).px(8, ey, C.black).px(7, ey + 1, C.black).px(10, ey - 1, C.black).px(11, ey, C.black).px(10, ey + 1, C.black); }
  if (L.beard) g.rect(6, 8 + oy, 6, 2, h);
  if (L.mustache) g.hline(8, 7 + oy, 4, h);
  if (pose.mouth === 'smile') g.hline(9, 8 + oy, 2, L.skinS);
  else if (pose.mouth === 'grin') g.hline(8, 8 + oy, 3, C.white);
  else if (pose.mouth === 'o') g.rect(9, 7 + oy, 2, 2, C.redD);
  else g.hline(9, 8 + oy, 2, C.skinDS);
  drawArm(g, pose.front, true, L, oy);
  // props
  if (frameName === 'special') {
    if (L.prop === 'laptop') g.rect(10, 13, 6, 1, C.greyD).rect(14, 9, 1, 4, C.greyDD).rect(13, 9, 1, 4, C.green);
    if (L.prop === 'mug') { g.rect(10, 7 + oy, 2, 3, L.skin); g.rect(11, 5 + oy, 3, 4, C.white).px(14, 6 + oy, C.white).px(12, 4 + oy, C.grey); }
    if (L.prop === 'tablet') g.rect(12, 9, 4, 5, C.greyDD).rect(13, 10, 2, 3, C.cyan);
    if (L.prop === 'papers') g.rect(12, 8, 4, 5, C.white).hline(13, 10, 2, C.greyD);
  }
  return g.outline(C.outline);
}

export const LOOKS: Record<string, Look> = {
  shekhar: { skin: C.skin, skinS: C.skinS, hair: C.hairBlack, hairStyle: 'short', shirt: C.blue, shirtD: C.blueD, pants: C.navy, shoes: C.black, glasses: true, collar: C.white, prop: 'laptop' },
  mohit: { skin: C.skinD, skinS: C.skinDS, hair: C.hairBlack, hairStyle: 'curly', shirt: C.orange, shirtD: C.orangeD, pants: C.blueDD, shoes: C.white, hood: true, beard: true, prop: 'mug' },
  manager: { skin: C.skin, skinS: C.skinS, hair: C.greyDD, hairStyle: 'neat', shirt: C.greyD, shirtD: C.greyDD, sleeve: C.greyD, pants: C.greyDD, shoes: C.black, tie: C.red, collar: C.white, mustache: true, prop: 'papers' },
  tushar: { skin: C.skinD, skinS: C.skinDS, hair: C.hairBlack, hairStyle: 'spiky', shirt: C.greenD, shirtD: C.greenDD, pants: C.black, shoes: C.brownD, lanyard: true, prop: 'tablet' },
  karan: { skin: C.skin, skinS: C.skinS, hair: C.hairBrown, hairStyle: 'neat', shirt: C.blueDD, shirtD: C.navy, pants: C.greyDD, shoes: C.black, collar: C.white, prop: 'papers' },
  gani: { skin: C.skinD, skinS: C.skinDS, hair: C.hairBlack, hairStyle: 'cap', capColor: C.purple, shirt: C.purpleD, shirtD: C.navy, pants: C.blueD, shoes: C.white, prop: 'mug' },
  vibhu: { skin: C.skin, skinS: C.skinS, hair: C.hairBlack, hairStyle: 'short', shirt: C.brown, shirtD: C.brownD, sleeve: C.white, pants: C.navy, shoes: C.black, glasses: true, beard: true, prop: 'tablet' },
};

export function generateCharacters(scene: Phaser.Scene): void {
  for (const [id, look] of Object.entries(LOOKS)) {
    makeSheet(scene, id, HUMAN_FRAMES.map(f => drawHuman(look, POSES[f], f)));
    const idx = (n: string) => HUMAN_FRAMES.indexOf(n as any);
    const A = scene.anims;
    const add = (k: string, frames: string[], rate: number, repeat = -1) =>
      A.create({ key: `${id}_${k}`, frames: frames.map(f => ({ key: id, frame: idx(f) })), frameRate: rate, repeat });
    add('idle', ['idle0', 'idle1'], 2);
    add('run', ['run0', 'run1', 'run2', 'run1'], 12);
    add('jump', ['jump'], 1, 0);
    add('fall', ['fall'], 1, 0);
    add('land', ['land'], 1, 0);
    add('hurt', ['hurt'], 1, 0);
    add('dead', ['dead'], 1, 0);
    add('special', ['special'], 1, 0);
    add('victory', ['victory', 'idle0'], 3);
    add('walk', ['run0', 'run1', 'run2', 'run1'], 7);
  }
}
