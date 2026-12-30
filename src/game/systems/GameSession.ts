import { START_LIVES } from '../config/gameConfig';

export type CharacterId = 'shekhar' | 'mohit';

export interface CheckpointData {
  id: string;
  x: number;
  y: number;
  defeated: string[]; // bosses defeated when checkpoint was taken
  score: number;
  coins: number;
}

/** Persistent per-play-session state. Pure logic: no Phaser dependency (unit tested). */
export class GameSession {
  character: CharacterId = 'shekhar';
  lives = START_LIVES;
  score = 0;
  coins = 0;
  defeated = new Set<string>();
  checkpoint: CheckpointData | null = null;
  /** Last safe spot the player stood on; losing a life respawns here. */
  lastSafe: { x: number; y: number } | null = null;
  /** Lives lost in a row in the same stage (offers SKIP STAGE when stuck). */
  stuckZone = ''; stuckDeaths = 0;
  noteDeath(zone: string): void { if (zone === this.stuckZone) this.stuckDeaths++; else { this.stuckZone = zone; this.stuckDeaths = 1; } }
  /** 1 = WORLD 1-1, 2 = WORLD 1-2 (OVERTIME REMIX: same office, faster and more enemies). */
  world: 1 | 2 = 1;
  multiplier = 1;
  multiplierUntil = 0;
  firedTriggers = new Set<string>();

  newRun(character: CharacterId, world: 1 | 2 = 1): void {
    this.character = character;
    this.world = world;
    this.lives = START_LIVES;
    this.score = 0;
    this.coins = 0;
    this.defeated.clear();
    this.checkpoint = null;
    this.lastSafe = null;
    this.stuckZone = ''; this.stuckDeaths = 0;
    this.multiplier = 1;
    this.multiplierUntil = 0;
    this.firedTriggers.clear();
  }

  /** Continue after Game Over from the last checkpoint with full lives. */
  retryFromCheckpoint(): void {
    this.lives = START_LIVES;
    this.lastSafe = null; // after Game Over, retry from the flag checkpoint
    this.multiplier = 1;
    this.multiplierUntil = 0;
    if (this.checkpoint) {
      this.score = this.checkpoint.score;
      this.coins = this.checkpoint.coins;
      this.defeated = new Set(this.checkpoint.defeated);
    } else {
      this.score = 0; this.coins = 0; this.defeated.clear();
    }
  }

  setCheckpoint(id: string, x: number, y: number): boolean {
    if (this.checkpoint?.id === id) return false;
    this.lastSafe = { x, y };
    this.checkpoint = { id, x, y, defeated: [...this.defeated], score: this.score, coins: this.coins };
    return true;
  }

  setMultiplier(mul: number, until: number): void { this.multiplier = mul; this.multiplierUntil = until; }

  addScore(base: number, now: number): number {
    const mul = now < this.multiplierUntil ? this.multiplier : 1;
    const pts = Math.round(base * mul);
    this.score += pts;
    return pts;
  }

  /** Returns true if 100 coins granted an extra life. */
  addCoin(): boolean {
    this.coins += 1;
    if (this.coins % 100 === 0) { this.lives += 1; return true; }
    return false;
  }

  gainLife(): void { this.lives += 1; }

  /** Returns remaining lives. */
  loseLife(): number { this.lives = Math.max(0, this.lives - 1); return this.lives; }

  isGameOver(): boolean { return this.lives <= 0; }

  /** Event triggers fire once per session unless repeatable. */
  fireOnce(id: string): boolean {
    if (this.firedTriggers.has(id)) return false;
    this.firedTriggers.add(id);
    return true;
  }
}

export const session = new GameSession();
