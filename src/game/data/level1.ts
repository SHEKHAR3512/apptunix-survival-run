import { T } from '../art/tiles';
import { LEVEL_ROWS, GROUND_ROW, TILE } from '../config/gameConfig';

/**
 * World 1-1: The Office Survival Run. Configuration-driven: tiles are built with small
 * helpers, everything interactive is a typed object entry. Coordinates are tile col/row.
 */
export type LevelStage = 'office-entry' | 'manager-zone' | 'code-zone' | 'deadline-zone' | 'tushar-encounter' | 'layoff-boss' | 'ai-headquarters' | 'victory';
export type ItemKind = 'coin' | 'coffee' | 'token' | 'debugtool' | 'energy' | 'appraisal';

export interface LevelObject { type: string; col: number; row: number; props?: Record<string, any>; }
export interface Zone { stage: LevelStage; label: string; from: number; to: number; music: string; bg: number; theme: 'office' | 'tech' | 'night' | 'hq'; }
export interface Arena { id: 'tushar' | 'layoff' | 'ai'; from: number; to: number; triggerCol: number; music: string; }

export const COLS = 462;

const tiles: number[][] = Array.from({ length: LEVEL_ROWS }, () => new Array(COLS).fill(-1));
export const blockContents = new Map<string, ItemKind | 'multicoin'>();
export const hiddenBlocks = new Map<string, ItemKind>();
export const objects: LevelObject[] = [];
const key = (c: number, r: number) => `${c},${r}`;

const themeTiles = { office: [T.FLOOR, T.FILL], tech: [T.TECH, T.TECHFILL], night: [T.NIGHT, T.NIGHTFILL], hq: [T.METAL, T.METALFILL] } as const;
function floor(c0: number, c1: number, theme: keyof typeof themeTiles) {
  const [top, fill] = themeTiles[theme];
  for (let c = c0; c <= c1; c++) { tiles[GROUND_ROW][c] = top; for (let r = GROUND_ROW + 1; r < LEVEL_ROWS; r++) tiles[r][c] = fill; }
}
function pit(c0: number, c1: number) { for (let c = c0; c <= c1; c++) for (let r = 0; r < LEVEL_ROWS; r++) tiles[r][c] = -1; }
function set(c: number, r: number, t: number) { tiles[r][c] = t; }
function row(c0: number, c1: number, r: number, t: number) { for (let c = c0; c <= c1; c++) tiles[r][c] = t; }
function stack(c: number, h: number, t: number, w = 1) { for (let i = 0; i < w; i++) for (let r = GROUND_ROW - h; r < GROUND_ROW; r++) tiles[r][c + i] = t; }
function q(c: number, r: number, item: ItemKind | 'multicoin' = 'coin') { set(c, r, T.QUESTION); blockContents.set(key(c, r), item); }
function brick(c: number, r: number, item?: ItemKind | 'multicoin') { set(c, r, T.BRICK); if (item) blockContents.set(key(c, r), item); }
function hidden(c: number, r: number, item: ItemKind) { hiddenBlocks.set(key(c, r), item); }
function obj(type: string, col: number, row: number, props?: Record<string, any>) { objects.push({ type, col, row, props }); }
function coins(c0: number, c1: number, r: number) { for (let c = c0; c <= c1; c++) obj('item', c, r, { kind: 'coin' }); }
function coinArc(c0: number, w: number, r: number) { for (let i = 0; i < w; i++) obj('item', c0 + i, r - Math.round(Math.sin((i / (w - 1)) * Math.PI) * 2), { kind: 'coin' }); }
function deco(key: string, col: number, row = GROUND_ROW - 1, props: Record<string, any> = {}) { obj('decor', col, row, { key, ...props }); }
const G = GROUND_ROW - 1; // row index of the cell directly above the floor

// ============ STAGE 1: OFFICE ENTRANCE (0–59) ============
floor(0, 46, 'office'); floor(50, 59, 'office');
deco('deco_sign', 6); deco('deco_plant', 2); deco('deco_plant', 13); deco('deco_cooler', 15); deco('deco_desk', 21); deco('deco_plant', 41); deco('deco_desk', 44);
obj('trigger', 4, G, { id: 'stage1_intro' });
q(11, 16, 'coin');
brick(15, 16); q(16, 16, 'coffee'); brick(17, 16, 'multicoin'); q(18, 16, 'coin'); brick(19, 16);
q(17, 12, 'appraisal');
obj('npc', 24, G, { who: 'karan', trigger: 'npc_karan', reward: 'multicoin' });
stack(28, 1, T.CRATE); stack(33, 2, T.CRATE); stack(38, 3, T.CRATE);
obj('paper', 31, G); obj('paper', 36, G); obj('paper', 43, G);
coinArc(46, 5, 15);
row(52, 55, 16, T.BRICK); brick(53, 16, 'coin'); hidden(57, 16, 'token');
coins(52, 55, 15);

// ============ STAGE 2: MANAGER'S TERRITORY (60–119) ============
floor(60, 83, 'office'); floor(88, 99, 'office'); floor(105, 119, 'office');
deco('deco_window', 62, G - 3); deco('deco_window', 72, G - 3); deco('deco_board', 92, G - 2); deco('deco_coffee', 97); deco('deco_window', 110, G - 3);
obj('trigger', 63, G, { id: 'manager_intro' });
q(66, 16, 'coin'); q(68, 16, 'appraisal'); brick(67, 16); brick(69, 16, 'coin');
obj('manager', 74, G, { from: 70, to: 80, throwMs: 2200 });
stack(77, 2, T.DESK, 2);
coins(84, 87, 15);
obj('taskSpawner', 86, G, { from: 84, to: 99, rows: [17, 15, 18], interval: 1600 });
obj('paper', 94, G);
stack(97, 2, T.CRATE);
obj('movePlat', 101, 17, { dx: 96, speed: 60 });
coins(101, 103, 14);
obj('trigger', 106, G, { id: 'manager_task' });
obj('manager', 112, G, { from: 107, to: 117, throwMs: 1800 });
brick(109, 16); q(110, 16, 'energy'); brick(111, 16);
row(114, 117, 13, T.BRICK); q(115, 13, 'multicoin');

// ============ STAGE 3: CODE FAT GAYA (120–189) ============
floor(120, 133, 'tech'); floor(137, 159, 'tech'); floor(164, 175, 'tech'); floor(179, 189, 'tech');
deco('deco_screen', 121, G - 1); deco('deco_error', 131, G - 1); deco('deco_rack', 146, G - 1); deco('deco_error', 166, G - 1); deco('deco_rack', 180, G - 1);
obj('trigger', 122, G, { id: 'code_intro' });
obj('bug', 126, G); q(129, 16, 'debugtool'); brick(130, 16); q(131, 16, 'coin');
coinArc(133, 5, 15);
obj('bug', 140, G); obj('proderr', 143, G, { period: 3000, offset: 0 }); obj('bug', 145, G);
obj('npc', 147, G, { who: 'gani', trigger: 'npc_gani', reward: 'coffee' });
obj('merge', 150, G, { period: 2600, offset: 0 }); obj('merge', 153, G, { period: 2600, offset: 1300 });
hidden(155, 15, 'debugtool'); // high enough that a revealed block never boxes the player in
obj('glitchPlat', 160, 17, { on: 2400, off: 1400, offset: 0 }); obj('glitchPlat', 162, 15, { on: 2400, off: 1400, offset: 900 });
stack(158, 1, T.RACK); obj('turret', 158, G - 1, { dir: -1, period: 2200 }); // low rack: always jumpable
obj('bug', 168, G); obj('bug', 171, G); obj('proderr', 173, G, { period: 2600, offset: 1200 });
brick(167, 16); q(168, 16, 'coin'); brick(169, 16, 'coin');
obj('glitchPlat', 176, 17, { on: 2000, off: 1200, offset: 400 });
stack(186, 1, T.RACK); obj('turret', 186, G - 1, { dir: -1, period: 2000 });
obj('bug', 182, G); coins(181, 184, 16);

// ============ STAGE 4: DEADLINE AND OVERTIME (190–254) ============
floor(190, 197, 'night'); floor(202, 209, 'night'); floor(215, 225, 'night'); floor(230, 237, 'night'); floor(242, 254, 'night');
deco('deco_clockbig', 193, G - 3); deco('deco_board', 204, G - 2); deco('deco_coffee', 208); deco('deco_clockbig', 219, G - 3); deco('deco_desk', 233); deco('deco_clockbig', 246, G - 3);
obj('trigger', 191, G, { id: 'deadline_intro' });
obj('crumble', 198, 17); obj('crumble', 200, 16);
q(205, 16, 'coffee'); obj('fallfile', 205, 6); obj('fallfile', 207, 6);
obj('crumble', 210, 17); obj('crumble', 212, 16); obj('crumble', 214, 17);
coins(210, 214, 13);
obj('clock', 218, 16, { dy: 96, speed: 1600 }); obj('fallfile', 221, 6);
obj('npc', 223, G, { who: 'vibhu', trigger: 'npc_vibhu', reward: 'debugtool' });
obj('notifSpawner', 220, G, { from: 216, to: 252, rows: [18, 16, 17], interval: 1400 });
obj('movePlat', 227, 17, { dy: -96, speed: 55 });
hidden(231, 15, 'token');
obj('clock', 234, 15, { dy: 128, speed: 1300 });
obj('movePlat', 238, 17, { dx: 96, speed: 70 });
brick(244, 16); q(245, 16, 'energy'); brick(246, 16);
obj('bug', 248, G);
obj('checkpoint', 251, G, { id: 'cp_deadline' });

// ============ STAGE 5: TUSHAR'S CODE REVIEW (255–299) ============
floor(255, 301, 'office');
row(266, 269, 16, T.DESK); row(290, 293, 16, T.DESK);
deco('deco_desk', 278); deco('deco_screen', 284, G - 1);

// ============ STAGE 6: LAYOFF MINI-BOSS (300–361) ============
floor(302, 361, 'night');
q(306, 16, 'coffee'); q(308, 16, 'token'); q(310, 16, 'energy');
obj('checkpoint', 312, G, { id: 'cp_layoff' });
for (let r = 0; r < LEVEL_ROWS; r++) set(362, r, T.WALL);
deco('deco_warn', 318); deco('deco_warn', 356);

// ============ STAGE 7: AI HEADQUARTERS (365–461) ============
floor(365, 386, 'hq'); floor(391, 461, 'hq');
for (let r = 0; r < LEVEL_ROWS; r++) set(364, r, T.WALL);
deco('deco_rack', 367, G - 1); deco('deco_screen', 372, G - 1); deco('deco_rack', 380, G - 1); deco('deco_screen', 395, G - 1); deco('deco_warn', 400);
obj('checkpoint', 367, G, { id: 'cp_hq' });
obj('trigger', 369, G, { id: 'hq_intro' });
obj('clone', 376, G, { variant: 0 }); obj('laserGate', 378, G, { period: 2400, offset: 0 });
q(382, 16, 'coffee'); q(383, 16, 'debugtool');
obj('clone', 384, G, { variant: 1 });
obj('movePlat', 387, 17, { dx: 64, speed: 60, key: 'plat_hq' });
obj('laserGate', 394, G, { period: 2000, offset: 1000 }); obj('clone', 398, G, { variant: 0 });
q(401, 16, 'token');
obj('flag', 455, G);

export const LEVEL = {
  tiles, cols: COLS, rows: LEVEL_ROWS, width: COLS * TILE, height: LEVEL_ROWS * TILE,
  spawn: { col: 3, row: G },
  hqSpawn: { col: 368, row: G },
  zones: [
    { stage: 'office-entry', label: 'OFFICE ENTRANCE', from: 0, to: 60, music: 'office', bg: 0x6888fc, theme: 'office' },
    { stage: 'manager-zone', label: "MANAGER'S TERRITORY", from: 60, to: 120, music: 'office', bg: 0x88a4e8, theme: 'office' },
    { stage: 'code-zone', label: 'CODE FAT GAYA', from: 120, to: 190, music: 'code', bg: 0x141c3c, theme: 'tech' },
    { stage: 'deadline-zone', label: 'DEADLINE & OVERTIME', from: 190, to: 255, music: 'deadline', bg: 0x0c1030, theme: 'night' },
    { stage: 'tushar-encounter', label: "TUSHAR'S CODE REVIEW", from: 255, to: 302, music: 'deadline', bg: 0x2a2050, theme: 'night' },
    { stage: 'layoff-boss', label: 'THE LAYOFF MACHINE', from: 302, to: 363, music: 'deadline', bg: 0x300818, theme: 'night' },
    { stage: 'ai-headquarters', label: 'AI HEADQUARTERS', from: 363, to: COLS, music: 'hq', bg: 0x080810, theme: 'hq' },
  ] as Zone[],
  arenas: [
    { id: 'tushar', from: 261, to: 300, triggerCol: 264, music: 'tushar' },
    { id: 'layoff', from: 322, to: 361, triggerCol: 325, music: 'layoff' },
    { id: 'ai', from: 405, to: 444, triggerCol: 408, music: 'aiboss' },
  ] as Arena[],
};
