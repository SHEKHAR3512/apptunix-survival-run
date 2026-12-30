/**
 * Player movement tuning. Spec §2.3 values were the starting point; they were
 * tuned for a 48px-tall hero on 32px tiles (spec values gave only a 2.5-tile jump).
 * Full jump ≈ 4.7 tiles, minimum tap jump ≈ 1.5 tiles, max gap ≈ 5.5 tiles.
 */
export const PHYSICS = {
  runSpeed: 205,
  groundAccel: 1500,
  groundDecel: 1800,
  turnAccel: 2600,      // extra grip when reversing direction (NES "skid")
  airAccel: 1100,
  airDecel: 500,
  jumpVelocity: -590,
  gravity: 1150,         // while rising with jump held
  jumpCutMultiplier: 3.0, // gravity multiplier after jump released early
  fallMultiplier: 1.5,    // gravity multiplier when descending
  maxFallSpeed: 720,
  coyoteMs: 80,
  jumpBufferMs: 110,
  stompBounce: -360,
  stompBounceHeld: -520,
  knockbackX: 220,
  knockbackY: -300,
  damagedControlLockMs: 320,
  invulnerableMs: 1200,
  cornerCorrectPx: 8,
  bodyWidth: 20,
  bodyHeight: 42,
};

export const ABILITY = {
  debugCooldownMs: 8000,
  debugDurationMs: 3000,
  debugRadius: 300,
  coffeeCooldownMs: 10000,
  coffeeDurationMs: 4000,
  coffeeSpeedMul: 1.6,
  coffeeAccelMul: 1.8,
};
