import { Pad } from './game/ui/Gamepad';
import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, computeWidth } from './game/config/gameConfig';
import { PHYSICS } from './game/config/physicsConfig';
import { Audio$ } from './game/audio/AudioSystem';
import { session } from './game/systems/GameSession';
import { BootScene } from './game/scenes/BootScene';
import { PreloadScene } from './game/scenes/PreloadScene';
import { MainMenuScene } from './game/scenes/MainMenuScene';
import { HowToScene } from './game/scenes/HowToScene';
import { CreditsScene } from './game/scenes/CreditsScene';
import { CharacterSelectScene } from './game/scenes/CharacterSelectScene';
import { GameScene } from './game/scenes/GameScene';
import { PauseScene } from './game/scenes/PauseScene';
import { GameOverScene } from './game/scenes/GameOverScene';
import { VictoryScene } from './game/scenes/VictoryScene';

// Audio must be unlocked by a user gesture.
const unlock = () => Audio$.unlock();
window.addEventListener('keydown', unlock);
window.addEventListener('pointerdown', unlock);
window.addEventListener('touchend', unlock, { passive: true }); // iOS Safari needs touchend
// Phones: go fullscreen on the first touch (Android/iPad; iPhone Safari has no fullscreen API,
// there "Add to Home Screen" gives a full-screen app with no browser bars).
const goFull = () => {
  const el = document.documentElement as HTMLElement & { webkitRequestFullscreen?: () => void };
  if (document.fullscreenElement) return;
  try {
    if (el.requestFullscreen) el.requestFullscreen({ navigationUI: 'hide' }).then(() => {
      (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> }).lock?.('landscape').catch(() => {});
    }).catch(() => {});
    else el.webkitRequestFullscreen?.();
  } catch { /* not supported */ }
};
if (window.matchMedia('(pointer: coarse)').matches) window.addEventListener('touchend', goFull, { passive: true });
// keep the canvas fitted when the phone rotates or the browser bar shows/hides
const wrap = document.getElementById('wrap')!;
const fitWrap = () => {
  const vv = window.visualViewport;
  wrap.style.width = `${vv?.width ?? window.innerWidth}px`;
  wrap.style.height = `${vv?.height ?? window.innerHeight}px`;
  wrap.style.top = `${vv?.offsetTop ?? 0}px`; wrap.style.left = `${vv?.offsetLeft ?? 0}px`;
  game.scale.refresh();
};
const refit = () => {
  fitWrap(); setTimeout(fitWrap, 300); // iOS reports the final size a moment after rotating
  // screen shape changed a lot (e.g. game opened in portrait, then rotated): rebuild the layout,
  // but never in the middle of a run
  setTimeout(() => {
    const landscape = window.innerWidth > window.innerHeight;
    if (landscape && Math.abs(computeWidth() - GAME_WIDTH) > 100 && !game.scene.isActive('Game') && !game.scene.isActive('Pause')) location.reload();
  }, 600);
};
window.addEventListener('orientationchange', refit);
window.addEventListener('resize', refit);
window.visualViewport?.addEventListener('resize', refit);
// block iOS pinch/double-tap zoom and page bounce while playing
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('dblclick', e => e.preventDefault());
document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: '#000000',
  pixelArt: true,
  roundPixels: true,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: { default: 'arcade', arcade: { gravity: { x: 0, y: PHYSICS.gravity }, debug: false, tileBias: 24 } },
  fps: { target: 60 },
  scene: [BootScene, PreloadScene, MainMenuScene, HowToScene, CreditsScene, CharacterSelectScene, GameScene, PauseScene, GameOverScene, VictoryScene],
});
// Stop gameplay keys from scrolling the page. Phaser's own capture is used because Phaser
// ignores events that were already default-prevented by another listener.
game.events.once('ready', () => game.input.keyboard?.addCapture([32, 37, 38, 39, 40]));
// Debug/test hooks (used by tests/e2e).
if (import.meta.env.DEV) { (window as any).__game = game; (window as any).__session = session; } // dev-only test hooks

// ---------- install as an app (PWA) ----------
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
{
  const btn = document.getElementById('install') as HTMLButtonElement | null;
  const help = document.getElementById('ios-help');
  const standalone = window.matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let deferred: (Event & { prompt: () => Promise<void>; userChoice: Promise<unknown> }) | null = null;
  // the button only appears on the menu screens, never over gameplay
  const onMenu = () => ['MainMenu', 'CharacterSelect', 'HowTo', 'Credits'].some(k => game.scene.isActive(k));
  const canInstall = () => !standalone && (deferred !== null || isIOS);
  if (btn && help && !standalone) {
    window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e as typeof deferred; });
    window.addEventListener('appinstalled', () => { deferred = null; btn.hidden = true; });
    setInterval(() => { btn.hidden = !(canInstall() && onMenu()); }, 500);
    const stop = (e: Event) => e.stopPropagation();
    btn.addEventListener('pointerdown', stop); btn.addEventListener('touchend', stop);
    btn.addEventListener('click', async () => {
      if (deferred) { await deferred.prompt(); await deferred.userChoice; deferred = null; btn.hidden = true; }
      else if (isIOS) help.hidden = false;
    });
    document.getElementById('ios-close')?.addEventListener('click', () => { help.hidden = true; });
  }
}
game.events.once('ready', fitWrap);
Pad.init(game);
