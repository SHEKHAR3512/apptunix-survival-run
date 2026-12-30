import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/gameConfig';
import { ptext, shadowText } from '../ui/text';
import { Audio$ } from '../audio/AudioSystem';
import { session, CharacterId } from '../systems/GameSession';
import { CHARACTERS } from '../data/characters';
import { IS_TOUCH } from '../ui/device';

export class CharacterSelectScene extends Phaser.Scene {
  constructor() { super('CharacterSelect'); }
  create(): void {
    this.cameras.main.setBackgroundColor(0x141c3c);
    shadowText(this, GAME_WIDTH / 2, 44, 'CHOOSE YOUR DEVELOPER', 2.5, 0xfcd848);
    const ids: CharacterId[] = ['shekhar', 'mohit'];
    let idx = Math.max(0, ids.indexOf(session.character));
    const W = 560, H = 520, TOP = 92;
    const cards = ids.map((id, i) => {
      const cx = GAME_WIDTH / 2 + (i === 0 ? -300 : 300); const c = CHARACTERS[id];
      const frame = this.add.rectangle(cx, TOP + H / 2, W, H, 0x000000, 0.55).setStrokeStyle(4, 0x4a4a52);
      const left = cx - W / 2 + 30, wrap = W - 60;
      // sprite area (top)
      const spr = this.add.sprite(cx, TOP + 172, id).setOrigin(0.5, 1).setScale(3).play(`${id}_idle`);
      // text stack — each block placed below the previous one's real height (no overlap)
      let y = TOP + 188;
      const name = ptext(this, cx, y, c.name, 2, c.color, 0.5); y += 22;
      ptext(this, cx, y + 8, c.role, 1, 0xbcbcbc, 0.5); y += 34;
      const pers = ptext(this, left, y, c.personality, 1, 0xffffff).setMaxWidth(wrap); y += pers.height + 18;
      ptext(this, left, y, `SHIFT: ${c.ability.name}`, 1, 0xb8f818); y += 22;
      const ab = ptext(this, left, y, c.ability.description, 1, 0xffffff).setMaxWidth(wrap); y += ab.height + 14;
      ptext(this, left, y, `X: ${c.power.name}`, 1, 0x3cbcfc); y += 22;
      ptext(this, left, y, c.power.description, 1, 0xffffff).setMaxWidth(wrap);
      void name;
      // tap/click: select, tap again to start
      frame.setInteractive({ useHandCursor: true }).on('pointerdown', () => { if (idx === i) start(); else { idx = i; pi = 0; Audio$.sfx('move'); refresh(); } });
      return { frame, spr, id };
    });
    const preview = ['idle', 'run', 'jump', 'special', 'victory'];
    let pi = 0;
    this.time.addEvent({ delay: 1200, loop: true, callback: () => { pi = (pi + 1) % preview.length; cards[idx].spr.play(`${cards[idx].id}_${preview[pi]}`); } });
    const refresh = () => cards.forEach((c, i) => {
      c.frame.setStrokeStyle(4, i === idx ? 0xfcd848 : 0x4a4a52);
      c.spr.setAlpha(i === idx ? 1 : 0.45);
      if (i !== idx) c.spr.play(`${c.id}_idle`, true);
    });
    refresh();
    let started = false;
    const start = () => { if (started) return; started = true; Audio$.sfx('select'); session.newRun(ids[idx]); this.scene.start('Game'); };
    ptext(this, GAME_WIDTH / 2, GAME_HEIGHT - 60, IS_TOUCH ? 'TAP A CARD TO CHOOSE - TAP AGAIN TO START' : 'LEFT/RIGHT: CHOOSE    ENTER: START    ESC: BACK', 1, 0xa4e4fc, 0.5);
    const back = ptext(this, 40, GAME_HEIGHT - 60, '< BACK', 1, 0xffffff, 0).setInteractive({ useHandCursor: true });
    back.on('pointerdown', () => { session.character = ids[idx]; this.scene.start('MainMenu'); });
    const kb = this.input.keyboard!;
    const move = (d: number) => { idx = (idx + d + ids.length) % ids.length; pi = 0; Audio$.sfx('move'); refresh(); };
    kb.on('keydown-LEFT', () => move(-1)); kb.on('keydown-RIGHT', () => move(1));
    kb.once('keydown-ENTER', start);
    kb.once('keydown-ESC', () => { session.character = ids[idx]; this.scene.start('MainMenu'); });
  }
}
