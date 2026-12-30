import Phaser from 'phaser';

/**
 * Controller support (Xbox / PlayStation / any "standard" mapped gamepad, USB or Bluetooth,
 * desktop and mobile). Buttons are translated into the game's keyboard keys, so every scene -
 * menus, pause, dialogue and gameplay - works with a controller without extra code.
 *
 *   Left stick / D-pad ... move (menus: up/down)
 *   A .................... jump / confirm
 *   B .................... special ability (menus: back)
 *   X / RB / RT .......... power shot
 *   Y / LB / LT .......... special ability
 *   START (MENU) ......... pause / resume
 */
type Key = 'LEFT' | 'RIGHT' | 'UP' | 'DOWN' | 'SPACE' | 'ENTER' | 'SHIFT' | 'X' | 'ESC';
const CODES: Record<Key, [number, string, string]> = {
  LEFT: [37, 'ArrowLeft', 'ArrowLeft'], RIGHT: [39, 'ArrowRight', 'ArrowRight'], UP: [38, 'ArrowUp', 'ArrowUp'], DOWN: [40, 'ArrowDown', 'ArrowDown'],
  SPACE: [32, ' ', 'Space'], ENTER: [13, 'Enter', 'Enter'], SHIFT: [16, 'Shift', 'ShiftLeft'], X: [88, 'x', 'KeyX'], ESC: [27, 'Escape', 'Escape'],
};

function send(type: 'keydown' | 'keyup', k: Key): void {
  const [kc, key, code] = CODES[k];
  const e = new KeyboardEvent(type, { key, code, bubbles: true, cancelable: true });
  Object.defineProperty(e, 'keyCode', { get: () => kc });
  Object.defineProperty(e, 'which', { get: () => kc });
  window.dispatchEvent(e);
}

class GamepadBridge {
  connected = false;
  name = '';
  private down = new Set<Key>();
  private listeners: ((on: boolean) => void)[] = [];
  private game: Phaser.Game | null = null;

  /** Call once at startup. */
  init(game: Phaser.Game): void {
    this.game = game;
    window.addEventListener('gamepadconnected', () => this.poll());
    window.addEventListener('gamepaddisconnected', () => this.poll());
    const loop = () => { this.poll(); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
  onChange(fn: (on: boolean) => void): () => void { this.listeners.push(fn); return () => { this.listeners = this.listeners.filter(f => f !== fn); }; }

  private inGameplay(): boolean {
    const g = this.game; return !!g && g.scene.isActive('Game') && !g.scene.isActive('Pause');
  }

  private poll(): void {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = Array.from(pads).find(p => p && p.connected) ?? null;
    const was = this.connected;
    this.connected = !!pad; this.name = pad?.id ?? '';
    if (was !== this.connected) {
      if (!this.connected) this.release();
      this.listeners.forEach(f => f(this.connected));
    }
    if (!pad) return;
    const b = (i: number) => !!pad.buttons[i] && (pad.buttons[i].pressed || pad.buttons[i].value > 0.5);
    const ax = pad.axes[0] ?? 0, ay = pad.axes[1] ?? 0;
    const play = this.inGameplay();
    const want = new Set<Key>();
    if (b(14) || ax < -0.4) want.add('LEFT');
    if (b(15) || ax > 0.4) want.add('RIGHT');
    // up/down: D-pad always; the stick only in menus (so pushing the stick diagonally never makes you jump)
    if (b(12) || (!play && ay < -0.6 && Math.abs(ay) > Math.abs(ax))) want.add('UP');
    if (b(13) || (!play && ay > 0.6 && Math.abs(ay) > Math.abs(ax))) want.add('DOWN');
    if (b(0)) { want.add('SPACE'); want.add('ENTER'); }
    if (b(1)) want.add(play ? 'SHIFT' : 'ESC');
    if (b(3) || b(4) || b(6)) want.add('SHIFT');
    if (b(2) || b(5) || b(7)) want.add('X');
    if (b(9)) want.add('ESC');
    // in menus D-pad up must not also count as jump etc.; just diff and send
    for (const k of want) if (!this.down.has(k)) { this.down.add(k); send('keydown', k); }
    for (const k of [...this.down]) if (!want.has(k)) { this.down.delete(k); send('keyup', k); }
  }
  private release(): void { for (const k of this.down) send('keyup', k); this.down.clear(); }
}

export const Pad = new GamepadBridge();
