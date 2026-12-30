/** A logical-pixel canvas used to author original sprites in code, then blit at 2x. */
export class PixelGrid {
  data: (string | null)[];
  constructor(public w: number, public h: number) { this.data = new Array(w * h).fill(null); }
  px(x: number, y: number, c: string | null): this {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.data[y * this.w + x] = c;
    return this;
  }
  get(x: number, y: number): string | null {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return null;
    return this.data[y * this.w + x];
  }
  rect(x: number, y: number, w: number, h: number, c: string | null): this {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, c);
    return this;
  }
  hline(x: number, y: number, w: number, c: string): this { return this.rect(x, y, w, 1, c); }
  vline(x: number, y: number, h: number, c: string): this { return this.rect(x, y, 1, h, c); }
  circle(cx: number, cy: number, r: number, c: string): this {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) this.px(cx + x, cy + y, c);
    return this;
  }
  /** Draw rows of chars using a key → colour map ('.' = skip). */
  pattern(x: number, y: number, rows: string[], map: Record<string, string>): this {
    rows.forEach((row, j) => [...row].forEach((ch, i) => { if (map[ch]) this.px(x + i, y + j, map[ch]); }));
    return this;
  }
  /** Add a 1px outline around all filled pixels (NES-style dark contour). */
  outline(c: string): this {
    const add: number[] = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (this.get(x, y)) continue;
      if (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1)) add.push(y * this.w + x);
    }
    add.forEach(i => (this.data[i] = c));
    return this;
  }
  blit(ctx: CanvasRenderingContext2D, ox: number, oy: number, scale: number, flipX = false): void {
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const c = this.data[y * this.w + x];
      if (!c) continue;
      ctx.fillStyle = c;
      const dx = flipX ? this.w - 1 - x : x;
      ctx.fillRect(ox + dx * scale, oy + y * scale, scale, scale);
    }
  }
}
