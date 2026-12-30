import { IS_TOUCH } from '../ui/device';

/**
 * Height is fixed at 720. On phones the width grows to match the screen's landscape shape
 * (e.g. 19.5:9 iPhones -> ~1560) so the game fills the whole screen with no black bars.
 */
function computeWidth(): number {
  if (!IS_TOUCH || typeof window === 'undefined') return 1280;
  const long = Math.max(window.innerWidth, window.innerHeight, screen.width, screen.height);
  const short = Math.min(Math.max(window.innerWidth, window.innerHeight) === long ? Math.min(window.innerWidth, window.innerHeight) : Math.min(screen.width, screen.height), long);
  const aspect = short > 0 ? long / short : 16 / 9;
  return Math.round(Math.min(Math.max(720 * aspect, 1280), 1680) / 2) * 2;
}
export const GAME_WIDTH = computeWidth();
export const GAME_HEIGHT = 720;
export const TILE = 32;
/** Art is authored at 1 logical pixel = 2 screen pixels (16px tiles → 32px). */
export const PX = 2;
export const LEVEL_ROWS = 23;
export const GROUND_ROW = 20;
export const START_LIVES = 3;
