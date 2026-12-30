import Phaser from 'phaser';
import { GAME_WIDTH } from '../config/gameConfig';
import { ptext, shadowText } from '../ui/text';
import { Audio$ } from '../audio/AudioSystem';
import { session, CharacterId } from '../systems/GameSession';
import { CHARACTERS } from '../data/characters';

export class CharacterSelectScene extends Phaser.Scene {
  constructor() { super('CharacterSelect'); }
  create(): void {
    this.cameras.main.setBackgroundColor(0x141c3c);
    shadowText(this, GAME_WIDTH / 2, 60, 'CHOOSE YOUR DEVELOPER', 2.5, 0xfcd848);
    const ids: CharacterId[] = ['shekhar', 'mohit'];
    let idx = ids.indexOf(session.character);
    const cards = ids.map((id, i) => {
      const cx = 340 + i * 600; const c = CHARACTERS[id];
      const frame = this.add.rectangle(cx, 360, 520, 460, 0x000000, 0.5).setStrokeStyle(4, 0x4a4a52);
      const spr = this.add.sprite(cx, 330, id).setOrigin(0.5, 1).setScale(4).play(`${id}_idle`);
      ptext(this, cx, 360, c.name, 2, c.color, 0.5);
      ptext(this, cx, 395, c.role, 1, 0xbcbcbc, 0.5);
      ptext(this, cx, 425, c.personality, 1, 0xffffff, 0.5).setMaxWidth(480);
      ptext(this, cx, 470, c.ability.name, 1.5, 0xb8f818, 0.5);
      ptext(this, cx - 230, 500, c.ability.description, 1, 0xffffff).setMaxWidth(460);
      return { frame, spr, id };
    });
    const preview = ['idle', 'run', 'jump', 'special', 'victory'];
    let pi = 0;
    this.time.addEvent({ delay: 1200, loop: true, callback: () => { pi = (pi + 1) % preview.length; cards[idx].spr.play(`${cards[idx].id}_${preview[pi]}`); } });
    const refresh = () => cards.forEach((c, i) => {
      c.frame.setStrokeStyle(4, i === idx ? 0xfcd848 : 0x4a4a52);
      c.spr.setAlpha(i === idx ? 1 : 0.5);
      if (i !== idx) c.spr.play(`${c.id}_idle`, true);
    });
    refresh();
    ptext(this, GAME_WIDTH / 2, 640, 'LEFT/RIGHT: CHOOSE   ENTER: START   ESC: BACK', 1, 0xa4e4fc, 0.5);
    const kb = this.input.keyboard!;
    const move = (d: number) => { idx = (idx + d + ids.length) % ids.length; pi = 0; Audio$.sfx('move'); refresh(); };
    kb.on('keydown-LEFT', () => move(-1)); kb.on('keydown-RIGHT', () => move(1));
    kb.once('keydown-ENTER', () => { Audio$.sfx('select'); session.newRun(ids[idx]); this.scene.start('Game'); });
    kb.once('keydown-ESC', () => { session.character = ids[idx]; this.scene.start('MainMenu'); });
  }
}
