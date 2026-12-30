import Phaser from 'phaser';
/** Original 5x7 pixel font, rendered white so it can be tinted. */
export const G: Record<string, number[]> = {
  A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[14,17,16,16,16,17,14],D:[30,17,17,17,17,17,30],
  E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[14,17,16,23,17,17,15],H:[17,17,17,31,17,17,17],
  I:[14,4,4,4,4,4,14],J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],
  M:[17,27,21,21,17,17,17],N:[17,17,25,21,19,17,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],
  Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],
  U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,21,10],X:[17,17,10,4,10,17,17],
  Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],
  '0':[14,17,19,21,25,17,14],'1':[4,12,4,4,4,4,14],'2':[14,17,1,2,4,8,31],'3':[31,2,4,2,1,17,14],
  '4':[2,6,10,18,31,2,2],'5':[31,16,30,1,1,17,14],'6':[6,8,16,30,17,17,14],'7':[31,1,2,4,8,8,8],
  '8':[14,17,17,14,17,17,14],'9':[14,17,17,15,1,2,12],
  ' ':[0,0,0,0,0,0,0],'.':[0,0,0,0,0,12,12],',':[0,0,0,0,12,4,8],'!':[4,4,4,4,4,0,4],'?':[14,17,1,2,4,0,4],
  "'":[4,4,8,0,0,0,0],'"':[10,10,0,0,0,0,0],'-':[0,0,0,31,0,0,0],':':[0,12,12,0,12,12,0],'/':[1,1,2,4,8,16,16],
  '(':[2,4,8,8,8,4,2],')':[8,4,2,2,2,4,8],'+':[0,4,4,31,4,4,0],'%':[24,25,2,4,8,19,3],'&':[12,18,20,8,21,18,13],
  '=':[0,0,31,0,31,0,0],'<':[2,4,8,16,8,4,2],'>':[8,4,2,1,2,4,8],'*':[0,4,21,14,21,4,0],'#':[10,10,31,10,31,10,10],
  '_':[0,0,0,0,0,0,31],'{':[2,4,4,8,4,4,2],'}':[8,4,4,2,4,4,8],';':[0,12,12,0,12,4,8],
  '@':[0,10,31,31,14,4,0], // heart (lives)
  '$':[14,17,21,21,21,17,14], // salary coin
  '^':[4,14,21,4,4,4,4], '~':[0,0,8,21,2,0,0],'[':[14,8,8,8,8,8,14],']':[14,2,2,2,2,2,14],'|':[4,4,4,4,4,4,4],
};
export const FONT_CHARS = Object.keys(G).join('');
export const FONT_KEY = 'pixfont';

export function registerPixelFont(scene: Phaser.Scene): void {
  const cw = 6, ch = 8, s = 2, perRow = 16;
  const rows = Math.ceil(FONT_CHARS.length / perRow);
  const tex = scene.textures.createCanvas(FONT_KEY + '_img', perRow * cw * s, rows * ch * s)!;
  const ctx = tex.getContext();
  ctx.fillStyle = '#ffffff';
  [...FONT_CHARS].forEach((c, i) => {
    const gx = (i % perRow) * cw * s, gy = Math.floor(i / perRow) * ch * s;
    G[c].forEach((bits, y) => { for (let x = 0; x < 5; x++) if (bits & (1 << (4 - x))) ctx.fillRect(gx + x * s, gy + y * s, s, s); });
  });
  tex.refresh();
  const data = Phaser.GameObjects.RetroFont.Parse(scene, {
    image: FONT_KEY + '_img', width: cw * s, height: ch * s, chars: FONT_CHARS, charsPerRow: perRow,
    spacing: { x: 0, y: 0 }, offset: { x: 0, y: 0 }, lineSpacing: 6,
  } as any);
  scene.cache.bitmapFont.add(FONT_KEY, data);
}

/** Normalise any string to the glyph set (uppercase, ASCII). */
export function fontSafe(t: string): string {
  return t.toUpperCase().replace(/[–—]/g, '-').replace(/…/g, '...').replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
    .split('').map(c => (c === '\n' || G[c] ? c : ' ')).join('');
}
