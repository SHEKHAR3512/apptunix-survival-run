import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/gameConfig';
import { ptext, shadowText } from '../ui/text';
import { Audio$ } from '../audio/AudioSystem';
import { IS_TOUCH } from '../ui/device';
import { Pad } from '../ui/Gamepad';

export class HowToScene extends Phaser.Scene {
  constructor() { super('HowTo'); }
  create(): void {
    this.cameras.main.setBackgroundColor(0x141c3c);
    shadowText(this, GAME_WIDTH / 2, 60, 'HOW TO PLAY', 2.5, 0xfcd848);
    // two pages: 0 = controls & items, 1 = controller tutorial
    const before = this.children.list.length;
    const lines = IS_TOUCH ? [
      'LEFT PAD < > ............. RUN',
      'A BUTTON ................. JUMP  (HOLD = HIGHER)',
      'SP BUTTON ................ SPECIAL ABILITY',
      'B BUTTON ................. POWER SHOT',
      'II (TOP RIGHT) ........... PAUSE',
      'TAP ...................... NEXT DIALOGUE',
      '',
    ] : [
      'LEFT / RIGHT ARROWS ...... RUN',
      'SPACE (OR UP) ............ JUMP  (HOLD = HIGHER)',
      'SHIFT .................... SPECIAL ABILITY',
      'X (OR Z) ................. POWER SHOT',
      'ESC ...................... PAUSE',
      'ENTER .................... CONFIRM / NEXT DIALOGUE',
      'M / - / + ................ MUTE / VOLUME',
    ];
    lines.push(
      'STOMP ENEMIES FROM ABOVE - CHAIN STOMPS FOR BIGGER COMBOS!',
      'HIT ? BLOCKS FROM BELOW. SOME BLOCKS ARE HIDDEN.',
      'PITS COST A LIFE AND RETURN YOU TO THE CHECKPOINT.',
      'BOSSES: DODGE, WAIT FOR THE WEAK POINT, THEN STOMP OR SHOOT IT.',
    );
    lines.forEach((l, i) => ptext(this, 120, 112 + i * 28, l, 1, 0xffffff));
    const items: [string, string][] = [['coin', 'SALARY COIN - SCORE (100 = 1UP)'], ['coffee', 'COFFEE - SPEED BOOST (MOHIT: ABILITY READY)'], ['token', 'APPRECIATION TOKEN - EXTRA LIFE'],
      ['debugtool', 'DEBUG TOOL - DISABLES TECH HAZARDS (SHEKHAR: READY)'], ['energy', 'ENERGY DRINK - INVINCIBILITY'], ['appraisal', 'APPRAISAL BONUS - SCORE x2']];
    items.forEach(([k, t], i) => { const col = i % 2, row = Math.floor(i / 2); const x = 140 + col * 560, y = 452 + row * 52; this.add.image(x, y + 8, k, 0); ptext(this, x + 30, y, t, 1, 0xfcd848).setMaxWidth(500); });
    const page0 = this.children.list.slice(before);
    const page1 = this.buildControllerPage();
    let page = Pad.connected ? 1 : 0;
    const tab = ptext(this, GAME_WIDTH / 2, 96, '', 1, 0xa4e4fc, 0.5);
    const show = () => {
      page0.forEach(o => (o as unknown as Phaser.GameObjects.Components.Visible).setVisible(page === 0));
      page1.forEach(o => (o as unknown as Phaser.GameObjects.Components.Visible).setVisible(page === 1));
      tab.setText(page === 0 ? 'PAGE 1/2: CONTROLS & ITEMS' : 'PAGE 2/2: XBOX / GAME CONTROLLER');
    };
    show();
    const flip = () => { page = 1 - page; Audio$.sfx('move'); show(); };
    const nav = ptext(this, GAME_WIDTH - 60, 690, 'NEXT PAGE >', 1, 0xfcd848, 1).setInteractive({ useHandCursor: true });
    nav.on('pointerdown', (_p: unknown, _x: unknown, _y: unknown, ev: Phaser.Types.Input.EventData) => { ev.stopPropagation(); flip(); });
    ptext(this, GAME_WIDTH / 2, 690, IS_TOUCH ? 'TAP ANYWHERE TO GO BACK' : 'LEFT/RIGHT: PAGE    ENTER/ESC: BACK', 1, 0xa4e4fc, 0.5);
    const back = () => { Audio$.sfx('select'); this.scene.start('MainMenu'); };
    const kb = this.input.keyboard!;
    kb.on('keydown-LEFT', flip); kb.on('keydown-RIGHT', flip);
    kb.once('keydown-ENTER', back); kb.once('keydown-ESC', back);
    this.time.delayedCall(250, () => this.input.on('pointerdown', (ptr: Phaser.Input.Pointer) => { if (!nav.getBounds().contains(ptr.x, ptr.y)) back(); }));
  }

  /** Drawn Xbox-style controller with every button labelled. */
  private buildControllerPage(): Phaser.GameObjects.GameObject[] {
    const start = this.children.list.length;
    const cx = GAME_WIDTH / 2, cy = 330;
    const g = this.add.graphics();
    // body
    g.fillStyle(0x2c2c34).fillRoundedRect(cx - 230, cy - 90, 460, 170, 60);
    g.fillRoundedRect(cx - 250, cy - 30, 140, 190, 60); g.fillRoundedRect(cx + 110, cy - 30, 140, 190, 60);
    g.lineStyle(4, 0x6c6c78).strokeRoundedRect(cx - 230, cy - 90, 460, 170, 60);
    // bumpers / triggers
    g.fillStyle(0x4a4a56).fillRoundedRect(cx - 210, cy - 116, 120, 22, 10).fillRoundedRect(cx + 90, cy - 116, 120, 22, 10);
    // left stick + d-pad
    g.fillStyle(0x101014).fillCircle(cx - 150, cy - 20, 36); g.fillStyle(0x5a5a66).fillCircle(cx - 150, cy - 20, 24);
    g.fillStyle(0x101014).fillRect(cx - 96, cy + 34, 18, 54).fillRect(cx - 114, cy + 52, 54, 18);
    // right stick
    g.fillStyle(0x101014).fillCircle(cx + 70, cy + 50, 30); g.fillStyle(0x5a5a66).fillCircle(cx + 70, cy + 50, 20);
    // face buttons
    const face: [number, number, number, string][] = [[0, 34, 0x58d854, 'A'], [34, 0, 0xfc4040, 'B'], [-34, 0, 0x3c7cfc, 'X'], [0, -34, 0xfcd848, 'Y']];
    for (const [dx, dy, col, l] of face) { g.fillStyle(col).fillCircle(cx + 150 + dx, cy - 20 + dy, 17); ptext(this, cx + 150 + dx, cy - 20 + dy, l, 1.5, 0x000000, 0.5); }
    // view / menu buttons
    g.fillStyle(0x101014).fillCircle(cx - 36, cy - 30, 10).fillCircle(cx + 36, cy - 30, 10);
    ptext(this, cx + 36, cy - 56, 'START', 1, 0xbcbcbc, 0.5);
    ptext(this, cx - 150, cy - 128, 'LB / LT', 1, 0xbcbcbc, 0.5); ptext(this, cx + 150, cy - 128, 'RB / RT', 1, 0xbcbcbc, 0.5);
    // callouts
    const L = (x: number, y: number, tx: number, ty: number, t: string, col: number, right: boolean) => {
      g.lineStyle(2, col, 0.9).lineBetween(x, y, tx, ty);
      ptext(this, right ? tx + 8 : tx - 8, ty, t, 1, col, right ? 0 : 1).setOrigin(right ? 0 : 1, 0.5);
    };
    const lx = cx - 300, rx = cx + 300;
    L(cx - 150, cy - 20, lx, cy - 40, 'LEFT STICK: MOVE', 0xffffff, false);
    L(cx - 87, cy + 61, lx, cy + 60, 'D-PAD: MOVE / MENUS', 0xffffff, false);
    L(cx - 150, cy - 105, lx, cy - 120, 'LB/LT: ABILITY', 0xfcd848, false);
    L(cx + 150, cy + 14, rx, cy + 30, 'A: JUMP / CONFIRM', 0x58d854, true);
    L(cx + 184, cy - 20, rx, cy - 10, 'B: ABILITY / BACK', 0xfc6060, true);
    L(cx + 116, cy - 20, rx, cy - 50, 'X: POWER SHOT', 0x3cbcfc, true);
    L(cx + 150, cy - 54, rx, cy - 90, 'Y: ABILITY', 0xfcd848, true);
    L(cx + 150, cy - 105, rx, cy - 130, 'RB/RT: POWER SHOT', 0x3cbcfc, true);
    L(cx + 36, cy - 30, rx, cy + 90, 'START: PAUSE', 0xffffff, true);
    const status = ptext(this, cx, cy + 200, '', 1.5, 0x58d854, 0.5);
    const upd = () => status.setText(Pad.connected ? 'CONTROLLER CONNECTED - READY!' : 'CONNECT A CONTROLLER AND PRESS ANY BUTTON').setTint(Pad.connected ? 0x58d854 : 0xfc9838);
    upd(); const off = Pad.onChange(upd); this.events.once('shutdown', off);
    ptext(this, cx, cy + 240, 'XBOX, PLAYSTATION & MOST BLUETOOTH/USB PADS - PC, ANDROID, IPHONE', 1, 0xbcbcbc, 0.5);
    ptext(this, cx, cy + 266, 'ON PHONES THE TOUCH BUTTONS HIDE WHILE A CONTROLLER IS CONNECTED', 1, 0xbcbcbc, 0.5);
    void GAME_HEIGHT;
    return this.children.list.slice(start);
  }
}
