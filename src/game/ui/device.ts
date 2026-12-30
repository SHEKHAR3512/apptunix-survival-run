/** True on phones/tablets (touch + coarse pointer). Desktop touchscreens with a mouse keep keyboard UI. */
export const IS_TOUCH: boolean = typeof window !== 'undefined'
  && ('ontouchstart' in window || navigator.maxTouchPoints > 0)
  && window.matchMedia('(pointer: coarse)').matches;
