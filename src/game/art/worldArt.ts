import Phaser from 'phaser';
import { PixelGrid } from './PixelGrid';
import { C } from './palette';
import { makeSheet } from './sheet';
import { G } from './font';

const grid = (w: number, h: number) => new PixelGrid(w, h);
const one = (scene: Phaser.Scene, key: string, g: PixelGrid) => makeSheet(scene, key, [g]);

/** Write tiny pixel-font text into a grid. */
function text(g: PixelGrid, x: number, y: number, s: string, c: string): void {
  [...s.toUpperCase()].forEach((ch, i) => (G[ch] ?? []).forEach((bits, r) => {
    for (let b = 0; b < 5; b++) if (bits & (1 << (4 - b))) g.px(x + i * 6 + b, y + r, c);
  }));
}

export { T } from './tiles';
import { T } from './tiles';

function tileset(): PixelGrid[] {
  const tiles: PixelGrid[] = [];
  const t = () => grid(16, 16);
  // FLOOR: office tiled floor top with skirting
  let g = t().rect(0, 0, 16, 16, C.brownL).rect(0, 0, 16, 2, C.yellowD).rect(0, 2, 16, 1, C.brownD)
    .vline(0, 3, 13, C.brown).vline(8, 3, 13, C.brown).hline(0, 9, 16, C.brown); tiles.push(g);
  g = t().rect(0, 0, 16, 16, C.brown).vline(0, 0, 16, C.brownD).vline(8, 0, 16, C.brownD).hline(0, 0, 16, C.brownD).hline(0, 8, 16, C.brownD).px(3, 4, C.brownL).px(12, 11, C.brownL); tiles.push(g);
  // BRICK
  g = t().rect(0, 0, 16, 16, C.orangeD).hline(0, 0, 16, C.orange).hline(0, 7, 16, C.black).hline(0, 15, 16, C.black)
    .vline(7, 0, 7, C.black).vline(3, 8, 7, C.black).vline(11, 8, 7, C.black).hline(0, 8, 16, C.orange); tiles.push(g);
  // QUESTION
  g = t().rect(0, 0, 16, 16, C.gold).rect(0, 15, 16, 1, C.brownD).vline(15, 0, 16, C.brownD).hline(0, 0, 15, C.yellow).vline(0, 0, 15, C.yellow)
    .px(1, 1, C.brownD).px(14, 1, C.brownD).px(1, 14, C.brownD).px(14, 14, C.brownD)
    .pattern(5, 3, ['.##.', '#..#', '...#', '..#.', '.#..', '....', '.#..'], { '#': C.brownD }); tiles.push(g);
  // USED
  g = t().rect(0, 0, 16, 16, C.brownD).rect(1, 1, 14, 14, C.brown).px(2, 2, C.brownD).px(13, 2, C.brownD).px(2, 13, C.brownD).px(13, 13, C.brownD); tiles.push(g);
  // CRATE (office box)
  g = t().rect(0, 0, 16, 16, C.brownL).rect(0, 0, 16, 1, C.yellow).rect(0, 15, 16, 1, C.brownD).vline(0, 0, 16, C.brownD).vline(15, 0, 16, C.brownD)
    .rect(6, 0, 4, 16, C.yellowD).hline(2, 11, 3, C.brownD).hline(2, 12, 3, C.brownD); tiles.push(g);
  // DESK (top surface + legs panel)
  g = t().rect(0, 0, 16, 16, C.greyD).rect(0, 0, 16, 3, C.brownL).hline(0, 3, 16, C.brownD).rect(2, 6, 12, 2, C.grey).rect(2, 10, 12, 2, C.grey).px(7, 6, C.black).px(7, 10, C.black); tiles.push(g);
  // RACK (server)
  g = t().rect(0, 0, 16, 16, C.greyDD).rect(1, 1, 14, 3, C.black).rect(1, 6, 14, 3, C.black).rect(1, 11, 14, 3, C.black)
    .px(3, 2, C.green).px(5, 2, C.green).px(3, 7, C.red).px(5, 7, C.green).px(3, 12, C.yellow).px(5, 12, C.green); tiles.push(g);
  // METAL (HQ floor)
  g = t().rect(0, 0, 16, 16, C.greyDD).rect(0, 0, 16, 2, C.tealL).hline(0, 2, 16, C.teal).px(2, 5, C.grey).px(13, 5, C.grey).px(2, 13, C.grey).px(13, 13, C.grey).hline(4, 9, 8, C.black); tiles.push(g);
  g = t().rect(0, 0, 16, 16, C.navy).rect(0, 0, 16, 1, C.greyDD).px(3, 4, C.greyDD).px(12, 11, C.greyDD).hline(0, 8, 16, C.greyDD); tiles.push(g);
  // TECH (code zone floor: dark with green circuit)
  g = t().rect(0, 0, 16, 16, C.blueDD).rect(0, 0, 16, 2, C.green).hline(0, 2, 16, C.greenDD).hline(2, 7, 6, C.greenDD).vline(8, 7, 5, C.greenDD).px(8, 12, C.green); tiles.push(g);
  g = t().rect(0, 0, 16, 16, C.navy).hline(0, 0, 16, C.blueDD).vline(4, 3, 6, C.blueDD).hline(4, 9, 7, C.blueDD).px(11, 9, C.greenDD); tiles.push(g);
  // NIGHT (deadline zone carpet)
  g = t().rect(0, 0, 16, 16, C.purpleD).rect(0, 0, 16, 2, C.pink).hline(0, 2, 16, C.purple).px(4, 7, C.purple).px(11, 11, C.purple); tiles.push(g);
  g = t().rect(0, 0, 16, 16, C.navy).px(4, 4, C.purpleD).px(12, 12, C.purpleD).hline(0, 0, 16, C.purpleD); tiles.push(g);
  // WALL (HQ barrier)
  g = t().rect(0, 0, 16, 16, C.greyDD).rect(1, 1, 14, 14, C.navy).hline(1, 5, 14, C.red).hline(1, 10, 14, C.red); tiles.push(g);
  // HIDDEN_HINT (dotted outline shown by Debug Mode)
  g = t(); for (let i = 0; i < 16; i += 2) g.px(i, 0, C.lime).px(i, 15, C.lime).px(0, i, C.lime).px(15, i, C.lime); text(g, 3, 5, '?', C.lime); tiles.push(g);
  return tiles;
}

export function generateWorld(scene: Phaser.Scene): void {
  // tileset → single image row
  const tiles = tileset();
  const ts = scene.textures.createCanvas('tiles', tiles.length * 32, 32)!;
  tiles.forEach((g, i) => g.blit(ts.getContext(), i * 32, 0, 2));
  ts.refresh();
  // individual tile sprites (for block bump/break animations)
  makeSheet(scene, 'tileSprites', tiles);

  one(scene, 'px', grid(1, 1).px(0, 0, C.white));
  one(scene, 'spark', grid(3, 3).px(1, 0, C.white).px(0, 1, C.white).px(1, 1, C.white).px(2, 1, C.white).px(1, 2, C.white));

  // ---------- collectibles ----------
  const coinFrames = [6, 4, 1, 4].map(w => {
    const g = grid(10, 14); const x = 5 - Math.ceil(w / 2);
    g.rect(x, 1, w, 12, C.gold).rect(x, 1, Math.max(1, w - 2), 12, C.yellow);
    if (w >= 4) g.vline(4, 4, 6, C.brownD).hline(3, 4, 3, C.brownD).hline(3, 6, 3, C.brownD);
    return g.outline(C.brownD);
  });
  makeSheet(scene, 'coin', coinFrames);
  one(scene, 'coffee', grid(12, 14).rect(1, 3, 8, 10, C.white).rect(1, 3, 8, 2, C.brownD).rect(9, 5, 2, 1, C.white).rect(10, 5, 1, 4, C.white).rect(9, 8, 2, 1, C.white)
    .rect(2, 7, 6, 3, C.red).px(3, 0, C.grey).px(5, 1, C.grey).px(6, 0, C.grey).outline(C.outline));
  one(scene, 'token', grid(14, 14).circle(7, 7, 6, C.yellow).circle(7, 7, 4, C.gold)
    .pattern(4, 4, ['..#..', '.###.', '#####', '.#.#.', '#...#'], { '#': C.white }).outline(C.brownD));
  one(scene, 'debugtool', grid(14, 14).rect(1, 1, 12, 12, C.greenDD).rect(2, 2, 10, 10, C.black)
    .pattern(3, 3, ['.#..#.', '..##..', '.####.', '#.##.#', '.####.', '#....#', '......'], { '#': C.lime }).outline(C.outline));
  one(scene, 'energy', grid(10, 15).rect(2, 1, 6, 13, C.cyan).rect(2, 1, 6, 1, C.grey).rect(2, 13, 6, 1, C.grey).rect(3, 4, 4, 6, C.blueD)
    .pattern(4, 4, ['.#', '#.', '##', '.#', '#.'], { '#': C.yellow }).outline(C.outline));
  one(scene, 'appraisal', grid(14, 14).rect(1, 4, 12, 9, C.brown).rect(5, 2, 4, 2, C.brownD).rect(1, 7, 12, 1, C.brownD).rect(6, 6, 2, 3, C.gold)
    .outline(C.outline).pattern(2, 9, ['#.#.###', '.#....#', '#.#.###', '.....#.', '.....##'].slice(0, 3), { '#': C.white }));

  // ---------- enemies ----------
  const bug = (frame: number, body: string, legs: string) => {
    const g = grid(16, 12);
    g.rect(3, 3, 10, 7, body).rect(3, 3, 10, 2, C.redL).vline(8, 3, 7, C.black)
      .rect(1, 4, 3, 4, C.black).px(1, 5, C.white).px(2, 5, C.white).px(0, 1, C.black).px(1, 2, C.black).px(3, 0, C.black).px(3, 1, C.black);
    const l = frame === 0 ? [4, 7, 10] : [5, 8, 11];
    l.forEach(x => g.px(x, 10, legs).px(x + (frame ? -1 : 1), 11, legs));
    return g.outline(C.outline);
  };
  makeSheet(scene, 'bug', [bug(0, C.red, C.black), bug(1, C.red, C.black),
    grid(16, 12).rect(2, 8, 12, 3, C.red).rect(1, 9, 3, 2, C.black).outline(C.outline), bug(0, C.cyan, C.blueD)]);
  makeSheet(scene, 'paper', [0, 1].map(f => {
    const g = grid(12, 12).circle(6, 6, 5, C.white).circle(6, 6, 2, C.grey);
    if (f) g.hline(1, 6, 10, C.greyD); else g.vline(6, 1, 10, C.greyD);
    return g.outline(C.outline);
  }));
  makeSheet(scene, 'taskdoc', [0, 1].map(f => {
    const g = grid(14, 12).rect(2, 2 + f, 10, 8, C.white).rect(2, 2 + f, 10, 2, C.red);
    text(g, 3, 4 + f, '', C.black); g.hline(4, 6 + f, 6, C.greyD).hline(4, 8 + f, 4, C.greyD);
    g.px(0, 4 - f, C.grey).px(13, 4 - f, C.grey).px(1, 5, C.grey).px(12, 5, C.grey);
    return g.outline(C.outline);
  }));
  makeSheet(scene, 'notif', [0, 1].map(f => {
    const g = grid(18, 12).rect(1, 1, 16, 8, f ? C.red : C.redD).rect(3, 9, 3, 2, f ? C.red : C.redD);
    text(g, 6, 2, '!', C.white); g.px(3, 3, C.yellow).px(14, 3, C.yellow);
    return g.outline(C.outline);
  }));
  // Merge conflict barrier 16x48
  const merge = grid(16, 48);
  for (let y = 0; y < 48; y++) merge.hline(0, y, 16, Math.floor(y / 4) % 2 ? C.redD : C.greenDD);
  merge.rect(1, 2, 14, 10, C.black); text(merge, 2, 4, '<<', C.red); merge.rect(1, 36, 14, 10, C.black); text(merge, 2, 38, '>>', C.green);
  merge.rect(1, 20, 14, 8, C.black); text(merge, 2, 21, '==', C.yellow);
  one(scene, 'merge', merge.outline(C.outline));
  // production error column 16x48: frames warn, on0, on1
  const perr = (mode: number) => {
    const g = grid(16, 48);
    if (mode === 0) { g.rect(5, 44, 6, 4, C.orange); g.px(4, 42, C.yellow).px(10, 41, C.yellow).px(7, 40, C.red); }
    else {
      for (let y = 0; y < 48; y++) {
        const w = 6 + Math.round(Math.sin(y * 0.6 + mode * 2) * 2) + (y > 30 ? 3 : 0);
        g.hline(8 - Math.floor(w / 2), y, w, y % 6 < 3 ? C.red : C.orange);
        g.hline(8 - Math.floor(w / 4), y, Math.max(1, Math.floor(w / 2)), C.yellow);
      }
      g.rect(3, 8 + mode * 6, 10, 7, C.black); text(g, 4, 8 + mode * 6, 'E', C.red); text(g, 8, 8 + mode * 6, 'R', C.red);
    }
    return g;
  };
  makeSheet(scene, 'proderr', [perr(0), perr(1), perr(2)]);
  one(scene, 'vent', grid(16, 4).rect(0, 0, 16, 4, C.greyDD).hline(2, 1, 12, C.black).hline(2, 2, 12, C.redD).outline(C.outline));
  makeSheet(scene, 'monitor', [0, 1].map(f => {
    const g = grid(16, 14).rect(0, 0, 16, 11, C.greyDD).rect(1, 1, 14, 9, f ? C.red : C.blueDD).rect(6, 11, 4, 3, C.greyD);
    g.px(3, 2, C.white).px(4, 3, C.white).px(5, 4, C.white).px(4, 5, C.white).px(6, 6, C.white).px(10, 3, C.white).px(12, 7, C.white);
    text(g, 5, 2, f ? '!' : 'X', f ? C.white : C.red);
    return g.outline(C.outline);
  }));
  one(scene, 'errbullet', grid(10, 8).rect(1, 1, 8, 6, C.red).rect(2, 2, 6, 4, C.redL).vline(5, 2, 2, C.white).px(5, 5, C.white).outline(C.outline));
  one(scene, 'codeblock', (() => { const g = grid(14, 10).rect(0, 0, 14, 10, C.greenDD).rect(1, 1, 12, 8, C.black); text(g, 1, 1, '{', C.green); text(g, 7, 1, '}', C.green); return g.outline(C.outline); })());
  one(scene, 'letter', grid(14, 10).rect(0, 0, 14, 10, C.white).pattern(0, 0, ['#............#', '.#..........#.', '..#........#..', '...#......#...', '....##..##....', '......##......'], { '#': C.greyD }).circle(7, 6, 1, C.red).outline(C.outline));
  one(scene, 'warnsign', (() => { const g = grid(14, 13); for (let y = 0; y < 12; y++) g.hline(7 - Math.floor(y / 2), y, Math.floor(y / 2) * 2 + 1, C.yellow); g.vline(7, 4, 4, C.black).px(7, 9, C.black); return g.outline(C.outline); })());
  one(scene, 'qmark', (() => { const g = grid(12, 14).circle(6, 7, 6, C.purple); text(g, 4, 4, '?', C.white); return g.outline(C.outline); })());
  one(scene, 'rework', (() => { const g = grid(14, 14).circle(7, 7, 6, C.orange).circle(7, 7, 3, null as any); g.rect(8, 0, 4, 4, C.yellow); return g.outline(C.outline); })());
  one(scene, 'wave', grid(16, 12).pattern(0, 0, ['......##......', '....######....', '...########...', '..##########..', '.############.', '##############', '##############'], { '#': C.red }).rect(0, 7, 16, 5, C.redD).outline(C.outline));
  makeSheet(scene, 'clock', [0, 1].map(f => {
    const g = grid(16, 16).circle(8, 8, 7, C.white).circle(8, 8, 7, C.white);
    for (let a = 0; a < 12; a++) g.px(8 + Math.round(Math.cos(a * Math.PI / 6) * 6), 8 + Math.round(Math.sin(a * Math.PI / 6) * 6), C.black);
    g.vline(8, 3, 5, C.black); if (f) g.hline(8, 8, 4, C.red); else g.vline(8, 8, 4, C.red);
    g.px(2, 0, C.red).px(13, 0, C.red);
    return g.outline(C.outline);
  }));
  one(scene, 'fallfile', (() => { const g = grid(16, 10).rect(0, 0, 16, 10, C.brownL).rect(0, 0, 16, 2, C.yellowD).rect(5, 3, 6, 3, C.white); text(g, 5, 3, '', C.black); return g.outline(C.outline); })());
  makeSheet(scene, 'clone', [0, 1].map(f => {
    const g = grid(14, 16).rect(2, 1, 10, 7, C.grey).rect(3, 3, 8, 3, C.black).px(4, 4, C.red).px(9, 4, C.red).vline(7, 0, 1, C.red)
      .rect(3, 8, 8, 5, C.greyD).rect(5, 9, 4, 2, C.cyan);
    if (f) g.rect(3, 13, 3, 3, C.greyDD).rect(8, 13, 3, 2, C.greyDD); else g.rect(3, 13, 3, 2, C.greyDD).rect(8, 13, 3, 3, C.greyDD);
    return g.outline(C.outline);
  }));

  // ---------- player power shots ----------
  one(scene, 'shot_patch', (() => { const g = grid(14, 8).rect(0, 0, 14, 8, C.lime).rect(1, 1, 12, 6, C.greenDD); g.pattern(2, 2, ['#..#..#..#', '.##..##..#', '#..#..#..#'].map(r => r.slice(0, 10)), { '#': C.white }); return g.outline(C.outline); })());
  one(scene, 'shot_cup', grid(10, 12).rect(1, 2, 7, 9, C.white).rect(1, 2, 7, 2, C.brownD).rect(8, 4, 2, 4, C.white).rect(2, 6, 5, 2, C.red).px(3, 0, C.grey).px(5, 0, C.grey).outline(C.outline));

  // ---------- platforms ----------
  const plat = (w: number, top: string, body: string, deco: string) => {
    const g = grid(w, 8).rect(0, 0, w, 8, body).rect(0, 0, w, 2, top);
    for (let x = 3; x < w; x += 6) g.px(x, 4, deco).px(x + 1, 5, deco);
    return g.outline(C.outline);
  };
  one(scene, 'plat_move', plat(46, C.grey, C.greyD, C.white));
  makeSheet(scene, 'plat_glitch', [plat(46, C.green, C.greenDD, C.lime), plat(46, C.red, C.redD, C.yellow)]);
  one(scene, 'plat_crumble', (() => { const g = grid(30, 8); for (let i = 0; i < 4; i++) g.rect(0, i * 2, 30, 2, i % 2 ? C.grey : C.white); g.vline(9, 0, 8, C.greyD).vline(20, 0, 8, C.greyD); return g.outline(C.outline); })());
  one(scene, 'plat_hq', plat(62, C.tealL, C.greyDD, C.cyan));
  one(scene, 'plat_layoff', plat(46, C.redL, C.greyDD, C.red));

  // ---------- checkpoint / flag ----------
  makeSheet(scene, 'checkpoint', [C.grey, C.green].map(fc => grid(14, 32).rect(1, 0, 2, 32, C.greyD).rect(3, 2, 10, 7, fc).pattern(5, 3, ['.#.', '###', '.#.'], { '#': C.white }).rect(0, 30, 4, 2, C.greyDD)));
  one(scene, 'flagpole', grid(6, 80).rect(2, 4, 2, 76, C.greenD).circle(3, 2, 2, C.gold).rect(0, 76, 6, 4, C.greyDD));
  one(scene, 'flag', (() => { const g = grid(18, 14).rect(0, 0, 18, 14, C.white).rect(0, 0, 18, 2, C.blue).rect(0, 12, 18, 2, C.blue); text(g, 2, 4, 'DEV', C.blue); return g; })());

  // ---------- bosses ----------
  const layoff = (mode: 'idle0' | 'idle1' | 'warn' | 'attack' | 'vuln' | 'dead') => {
    const g = grid(56, 48);
    const body = mode === 'dead' ? C.greyDD : C.greyD;
    g.rect(2, 6, 52, 36, body).rect(2, 6, 52, 3, C.grey).rect(4, 42, 48, 4, C.greyDD);
    [8, 24, 40].forEach(x => g.circle(x + 4, 45, 3, C.black).px(x + 4, 45, C.grey));
    // face screen
    g.rect(8, 11, 40, 14, C.black);
    const eye = mode === 'dead' ? C.greyDD : mode === 'vuln' ? C.yellow : C.red;
    if (mode === 'dead') { text(g, 13, 14, 'X  X', C.greyD); }
    else { g.rect(13, 14, 8, 5, eye).rect(35, 14, 8, 5, eye); if (mode !== 'vuln') g.hline(12, 13, 10, C.red).hline(34, 13, 10, C.red); g.px(16, 16, C.white).px(38, 16, C.white); }
    // mouth slot (printer)
    const open = mode === 'attack';
    g.rect(14, 28, 28, open ? 7 : 3, C.black);
    if (open) g.rect(18, 30, 20, 8, C.white).hline(20, 32, 14, C.greyD).hline(20, 34, 10, C.greyD);
    // label
    g.rect(4, 37, 48, 4, C.redD); text(g, 7, 36, '', C.white);
    // warning lights
    const lit = mode === 'warn' || (mode === 'idle1');
    g.rect(4, 2, 6, 4, lit ? C.red : C.redD).rect(46, 2, 6, 4, lit ? C.red : C.redD);
    // hatch (weak spot) on top
    if (mode === 'vuln') g.rect(20, 0, 16, 6, C.yellow).rect(22, 1, 12, 4, C.white).px(24, 0, C.grey).px(30, 0, C.grey);
    else g.rect(20, 3, 16, 3, mode === 'dead' ? C.black : C.redD);
    if (mode === 'dead') g.px(10, 28, C.black).px(11, 29, C.black).px(40, 9, C.black).px(41, 10, C.black).px(42, 11, C.black);
    return g.outline(C.outline);
  };
  makeSheet(scene, 'layoff', (['idle0', 'idle1', 'warn', 'attack', 'vuln', 'dead'] as const).map(layoff));
  const ai = (mode: 'idle' | 'warn' | 'attack' | 'dead') => {
    const g = grid(128, 144);
    const dark = mode === 'dead';
    const metal = dark ? C.greyDD : C.greyD;
    // legs/base
    g.rect(30, 116, 68, 28, C.greyDD).rect(22, 136, 84, 8, C.black).rect(36, 120, 12, 16, metal).rect(80, 120, 12, 16, metal);
    // torso
    g.rect(24, 58, 80, 60, metal).rect(24, 58, 80, 4, C.grey).rect(28, 66, 72, 46, C.greyDD);
    for (let y = 70; y < 110; y += 8) g.hline(30, y, 16, dark ? C.black : C.tealL).hline(82, y, 16, dark ? C.black : C.tealL);
    // core housing ring (core sprite drawn separately at chest)
    g.circle(64, 88, 16, C.black).circle(64, 88, 14, C.greyDD);
    // shoulders + arms
    g.rect(6, 56, 22, 18, metal).rect(100, 56, 22, 18, metal);
    const armUp = mode === 'attack';
    if (armUp) { g.rect(2, 30, 14, 28, metal).rect(112, 30, 14, 28, metal).rect(0, 22, 18, 10, C.greyDD).rect(110, 22, 18, 10, C.greyDD).circle(9, 24, 3, C.red).circle(119, 24, 3, C.red); }
    else { g.rect(4, 74, 14, 34, metal).rect(110, 74, 14, 34, metal).rect(2, 106, 18, 12, C.greyDD).rect(108, 106, 18, 12, C.greyDD); }
    // neck + head
    g.rect(54, 50, 20, 8, C.greyDD);
    g.rect(28, 6, 72, 46, metal).rect(28, 6, 72, 4, C.grey).rect(34, 14, 60, 32, C.black);
    g.vline(64, 0, 6, C.greyDD).circle(64, 1, 2, dark ? C.greyDD : C.red);
    // display face
    const eye = dark ? C.greyDD : mode === 'warn' ? C.yellow : C.red;
    g.rect(42, 20, 14, 8, eye).rect(72, 20, 14, 8, eye);
    if (!dark) g.rect(46, 22, 4, 4, C.white).rect(76, 22, 4, 4, C.white);
    if (!dark) g.hline(40, 17, 18, C.red).hline(70, 17, 18, C.red).px(57, 18, C.red).px(70, 18, C.red);
    // mouth grid
    for (let x = 44; x < 84; x += 4) g.rect(x, 34, 2, mode === 'attack' ? 8 : 4, dark ? C.greyDD : C.red);
    if (!dark && mode !== 'idle') for (let i = 0; i < 6; i++) g.px(30 + i * 13, 4 + (i % 2) * 2, C.cyan);
    if (dark) g.pattern(36, 10, ['#..', '.#.', '..#', '.#.'], { '#': C.black }).pattern(86, 40, ['.#', '#.', '.#'], { '#': C.black });
    return g.outline(C.outline);
  };
  makeSheet(scene, 'ai', (['idle', 'warn', 'attack', 'dead'] as const).map(ai));
  makeSheet(scene, 'aicore', [
    grid(26, 26).circle(13, 13, 11, C.redD).circle(13, 13, 7, C.red).circle(13, 13, 3, C.redL).outline(C.outline),
    grid(26, 26).circle(13, 13, 12, C.lime).circle(13, 13, 9, C.green).circle(13, 13, 5, C.white).outline(C.outline),
    grid(26, 26).circle(13, 13, 11, C.greyDD).pattern(6, 6, ['#.....#', '.#...#.', '..#.#..', '...#...', '..#.#..', '.#...#.'], { '#': C.black }).outline(C.outline),
  ]);
  one(scene, 'aiface', (() => { const g = grid(24, 24).rect(0, 2, 24, 20, C.greyD).rect(2, 5, 20, 14, C.black).rect(4, 8, 5, 3, C.red).rect(15, 8, 5, 3, C.red); for (let x = 5; x < 19; x += 3) g.rect(x, 14, 2, 2, C.red); return g.outline(C.outline); })());
  one(scene, 'layoffface', (() => { const g = grid(24, 24).rect(0, 2, 24, 20, C.greyD).rect(2, 5, 20, 9, C.black).rect(4, 7, 5, 3, C.red).rect(15, 7, 5, 3, C.red).rect(5, 16, 14, 3, C.black); return g.outline(C.outline); })());

  // ---------- decor ----------
  one(scene, 'deco_desk', (() => { const g = grid(32, 26).rect(0, 12, 32, 3, C.brownL).rect(2, 15, 2, 11, C.brownD).rect(28, 15, 2, 11, C.brownD).rect(18, 15, 10, 8, C.brown)
    .rect(6, 0, 14, 10, C.greyDD).rect(7, 1, 12, 8, C.blueD).rect(11, 10, 4, 2, C.greyD).hline(8, 3, 6, C.green).hline(8, 5, 8, C.cyan).hline(8, 7, 4, C.green)
    .rect(22, 8, 4, 4, C.white).rect(26, 9, 1, 2, C.white); return g.outline(C.outline); })());
  one(scene, 'deco_plant', grid(14, 22).rect(3, 14, 8, 8, C.orangeD).rect(2, 14, 10, 2, C.orange).circle(7, 8, 5, C.greenD).circle(4, 6, 3, C.green).circle(10, 5, 3, C.green).vline(7, 10, 4, C.greenDD).outline(C.outline));
  one(scene, 'deco_sign', (() => { const g = grid(64, 22).rect(0, 0, 64, 18, C.blueD).rect(1, 1, 62, 16, C.blue).rect(6, 18, 2, 4, C.greyD).rect(56, 18, 2, 4, C.greyD); text(g, 5, 5, 'APPTUNIX', C.white); return g.outline(C.outline); })());
  one(scene, 'deco_clockbig', (() => { const g = grid(26, 26).circle(13, 13, 12, C.white); for (let a = 0; a < 12; a++) g.px(13 + Math.round(Math.cos(a * Math.PI / 6) * 10), 13 + Math.round(Math.sin(a * Math.PI / 6) * 10), C.black); g.vline(13, 4, 9, C.black).hline(13, 13, 7, C.red); return g.outline(C.outline); })());
  one(scene, 'deco_rack', (() => { const g = grid(20, 44).rect(0, 0, 20, 44, C.greyDD); for (let y = 2; y < 42; y += 5) { g.rect(2, y, 16, 3, C.black).px(4, y + 1, (y % 3) ? C.green : C.red).px(6, y + 1, C.green).hline(9, y + 1, 7, C.greyD); } return g.outline(C.outline); })());
  one(scene, 'deco_screen', (() => { const g = grid(48, 32).rect(0, 0, 48, 28, C.greyDD).rect(2, 2, 44, 24, C.black).rect(20, 28, 8, 4, C.greyD); const cols = [C.green, C.cyan, C.yellow, C.pink]; for (let y = 4; y < 24; y += 3) g.hline(4 + (y % 4) * 2, y, 10 + ((y * 7) % 24), cols[y % 4]); return g.outline(C.outline); })());
  one(scene, 'deco_error', (() => { const g = grid(48, 32).rect(0, 0, 48, 28, C.greyDD).rect(2, 2, 44, 24, C.blueD).rect(20, 28, 8, 4, C.greyD); text(g, 4, 5, 'ERROR', C.white); text(g, 4, 15, '500!', C.red); return g.outline(C.outline); })());
  one(scene, 'deco_board', (() => { const g = grid(56, 30).rect(0, 0, 56, 26, C.white).rect(0, 0, 56, 2, C.greyD).rect(6, 26, 2, 4, C.greyD).rect(48, 26, 2, 4, C.greyD); text(g, 4, 4, 'DEADLINE', C.red); text(g, 4, 14, 'TODAY!!', C.black); return g.outline(C.outline); })());
  one(scene, 'deco_cooler', grid(12, 26).rect(2, 0, 8, 9, C.cyanL).rect(3, 1, 6, 7, C.cyan).rect(0, 9, 12, 17, C.white).rect(3, 12, 2, 2, C.blue).rect(7, 12, 2, 2, C.red).outline(C.outline));
  one(scene, 'deco_coffee', (() => { const g = grid(16, 24).rect(0, 0, 16, 24, C.greyDD).rect(2, 2, 12, 6, C.black).rect(5, 12, 6, 6, C.black).rect(6, 15, 4, 3, C.white).px(4, 4, C.red).px(7, 4, C.green); text(g, 2, 2, '', C.white); return g.outline(C.outline); })());
  one(scene, 'deco_window', (() => { const g = grid(32, 32).rect(0, 0, 32, 32, C.greyD).rect(2, 2, 13, 13, C.skyL).rect(17, 2, 13, 13, C.skyL).rect(2, 17, 13, 13, C.skyL).rect(17, 17, 13, 13, C.skyL); return g.outline(C.outline); })());
  one(scene, 'deco_warn', (() => { const g = grid(24, 22).rect(0, 0, 24, 18, C.black).rect(1, 1, 22, 16, C.red).rect(10, 18, 4, 4, C.greyD); text(g, 4, 6, '!!', C.yellow); text(g, 14, 6, '', C.white); return g.outline(C.outline); })());
  one(scene, 'deco_pc', grid(16, 14).rect(0, 0, 16, 11, C.greyDD).rect(1, 1, 14, 9, C.blueDD).hline(3, 3, 6, C.green).hline(3, 5, 9, C.green).hline(3, 7, 4, C.cyan).rect(6, 11, 4, 3, C.greyD).outline(C.outline));
  // backgrounds
  one(scene, 'bg_city', (() => {
    const g = grid(160, 64);
    const b = [[0, 30, 18], [20, 18, 22], [44, 36, 14], [60, 10, 20], [84, 26, 16], [102, 4, 24], [128, 22, 14], [144, 32, 16]];
    b.forEach(([x, top, w], i) => { g.rect(x, top, w, 64 - top, i % 2 ? C.skyL : '#8ca8f0'); for (let wy = top + 4; wy < 60; wy += 6) for (let wx = x + 2; wx < x + w - 2; wx += 4) g.px(wx, wy, C.white); });
    g.rect(102, 0, 24, 4, C.blue); text(g, 103, 6, 'ATX', C.blue);
    return g;
  })());
  one(scene, 'bg_cloud', grid(32, 14).circle(8, 8, 5, C.white).circle(16, 6, 6, C.white).circle(24, 8, 5, C.white).rect(4, 9, 24, 5, C.white).outline(C.skyL));
  one(scene, 'bg_circuit', (() => { const g = grid(64, 64); g.hline(0, 10, 30, C.blueDD).vline(30, 10, 30, C.blueDD).hline(30, 40, 34, C.blueDD).vline(12, 30, 34, C.blueDD).hline(40, 54, 24, C.blueDD).circle(30, 10, 2, C.teal).circle(30, 40, 2, C.teal).circle(12, 30, 2, C.purpleD); return g; })());
  one(scene, 'bg_night', (() => { const g = grid(64, 64); [[5, 7], [22, 30], [40, 12], [55, 44], [12, 52], [33, 58]].forEach(([x, y]) => g.px(x, y, C.white)); return g; })());

  // ---------- effects ----------
  makeSheet(scene, 'dust', [3, 4, 5].map(r => grid(12, 8).circle(6, 4, Math.min(3, r - 1), C.white).circle(r > 3 ? 2 : 6, 5, 1, C.grey).circle(r > 4 ? 10 : 6, 5, 1, C.grey)));
  makeSheet(scene, 'explosion', [3, 6, 9, 11].map((r, i) => { const g = grid(24, 24).circle(12, 12, r, i > 2 ? C.redD : C.orange).circle(12, 12, Math.max(1, r - 3), i > 2 ? C.orange : C.yellow); if (i < 2) g.circle(12, 12, Math.max(1, r - 5), C.white); return g; }));
  one(scene, 'star', grid(7, 7).pattern(0, 0, ['...#...', '...#...', '.#####.', '#######', '.#####.', '.##.##.', '#.....#'], { '#': C.yellow }));
  one(scene, 'steam', grid(4, 4).circle(2, 2, 1, C.white));
}
