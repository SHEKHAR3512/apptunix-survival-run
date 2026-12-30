# Apptunix: The Survival Run

A 2D side-scrolling platformer in NES style: one complete level (World 1-1, seven stages) with two playable developers, a Layoff mini-boss and a three-phase AI final boss.

Built with **Phaser 3.90 + TypeScript + Vite**, using Arcade Physics. The design spec is the GDD (`APPTUNIX_GAME_PLAN.md`).

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build
```

## Controls

| Key | Action |
|---|---|
| ← / → | Run |
| Space (or ↑) | Jump. Hold to jump higher |
| Shift | Special ability |
| Esc | Pause (resume, restart checkpoint, restart level, volume, main menu) |
| Enter | Confirm in menus / next line in boss dialogues |
| M, −, + | Mute, volume down, volume up |
| F1 | Debug overlay. Live physics tuning: `[ ]` jump, `; '` gravity, `, .` run speed |

## The characters

Both heroes share one controller (`entities/Player.ts`), the same physics, lives and level access. Only the ability differs.

* **Shekhar: DEBUG MODE** (3s, 8s cooldown)
  * Freezes bugs and clone bots, so you can clear them by touching them.
  * Destroys technical projectiles and disables production errors, merge conflicts and laser gates.
  * Stabilises glitch platforms and reveals hidden blocks.
  * Interrupts the current boss attack and opens a weak window. Works in all three boss fights.
* **Mohit: COFFEE RUSH** (4s, 10s cooldown): +60% top speed and +80% acceleration, with a coffee-drinking animation and steam trail.
* Pickups favour each hero: Coffee recharges Mohit's ability, and the Debugging Tool recharges Shekhar's.

## Level layout (World 1-1, about 14,800 px wide)

| # | Stage | Contents |
|---|---|---|
| 1 | Office Entrance | Movement tutorial, ? blocks, bricks, crates, rolling paper rolls, hidden 1-UP, Karan Sir |
| 2 | Manager's Territory | Fictional manager enemies throwing tasks, flying task documents, moving platform |
| 3 | Code Fat Gaya | Bugs, merge-conflict barriers, production-error vents, error turrets, glitch platforms, Gani |
| 4 | Deadline & Overtime | Crumbling platforms, falling files, moving clocks, deadline notifications, Vibhu Sir, **checkpoint 1** |
| 5 | Tushar's Code Review | Mini-boss, 3 stomps. Attacks: review notifications, boomerang rework, falling technical questions, ground assignment wave |
| 6 | The Layoff Machine | **Checkpoint 2**, then the mini-boss. Stomp the open hatch 3 times. Attacks: termination letters, pressure waves, disappearing platforms, warning-sign rain |
| 7 | AI Headquarters | **Checkpoint 3** (HQ entry), clone bots, laser gates, then the AI boss and the final flag |

**AI boss**: 3 phases × 3 core hits, with every attack telegraphed.
* Phase 1 (Code Generation): code-block arcs, aimed error volleys, low/high sweeping lasers.
* Phase 2 (Developer Replacement): walker, jumper and shooter clone bots, with background fire.
* Phase 3 (System Takeover): giant beam, falling code, changing platforms, shockwaves, rapid fire.

Touch the exposed (green) core during a vulnerability window to hit it.

**Lives and damage** (spec §8):
* You start with 3 lives.
* Touching an enemy, hazard or boss attack costs 1 life, knocks you back and gives 1.2s of invulnerability.
* Falling into a pit costs 1 life and respawns you at the last checkpoint.
* At 0 lives it's Game Over, where you can retry from the checkpoint with 3 lives, restart the level, pick another character, or go to the main menu.
* Appreciation tokens and every 100 salary coins give an extra life.

## Project structure

```
src/main.ts                     Phaser config, scene list, audio unlock, key capture
src/game/config/                gameConfig (sizes), physicsConfig (all movement + ability tuning)
src/game/art/                   Original pixel art generated in code (PixelGrid → textures), pixel font, palette
src/game/audio/                 WebAudio chiptune sequencer, 10 original tracks, SFX, voice-manifest player
src/game/data/                  characters, dialogues (+ voice file mapping), level1 (configuration-driven level)
src/game/systems/               GameSession (lives/score/checkpoints), Cooldown, StateMachine, DialogueSystem
src/game/entities/              Player, enemies + hazards + projectiles + NPCs, platforms, collectibles
src/game/abilities/             Ability base, DebugMode, CoffeeRush
src/game/bosses/                BossBase (explicit FSM, tracked timers, watchdog), Tushar, Layoff, AI
src/game/ui/                    Pixel text + keyboard Menu, HUD (with boss bar)
src/game/scenes/                Boot, Preload, MainMenu, HowTo, Credits, CharacterSelect, Game, Pause, GameOver, Victory
```

Notes on the architecture:
* **Bosses run inside `GameScene`** with a locked camera and invisible arena walls, rather than in a separate BossScene. That keeps lives, score and checkpoints in one place, so there's no scene handoff that could break.
* **Stage progression is gated by events.** An arena only unlocks when its boss's `boss-defeated` event fires. Positions alone never advance the story.

## Asset inventory

| Asset | Status |
|---|---|
| Shekhar, Mohit sprite sheets (12 frames: idle×2, run×3, jump, fall, land, hurt, dead, special, victory) | Original, generated in code (`art/characterArt.ts`) |
| Manager, Tushar, Karan Sir, Gani, Vibhu Sir | Original, same 16×24 template, neutral, fictionalised outfits |
| Bug, paper roll, task doc, notification, merge conflict, production error, turret, clock, falling file, clone bots | Original (`art/worldArt.ts`) |
| Layoff Machine (6 frames), AI robot (4 frames) + core (3 frames) | Original |
| Tileset (16 tiles), platforms, props, backgrounds, effects, collectibles | Original |
| Pixel font | Original 5×7 glyph set |
| Music: 10 looping tracks (menu, office, code, deadline, Tushar, Layoff, HQ, AI boss, victory, game over) | Original chiptune, synthesised at runtime |
| Sound effects (24) | Original, synthesised at runtime |
| **Hindi voice-over** | **Not recorded.** 46 lines mapped to expected files. See `VOICE_ASSETS.md` |

The art is labelled "v1 generated art". It is consistent (one palette, one outline rule, 2× nearest-neighbour scaling), but the spec says not to call placeholder art final. Commissioned sprites can replace any sheet by keeping its frame layout.

## Voice-over

Every dialogue line has an `audio` path in `src/game/data/dialogues.ts`. A clip plays only if its path is listed in `public/assets/audio/voice-manifest.json`, which is currently empty. Subtitles always show. No voice is synthesised or faked. To add recordings, follow `VOICE_ASSETS.md` (regenerate it with `npm run voice-list`).

## Testing

```bash
npm test                          # unit tests: session/lives/score/checkpoints, cooldowns, FSM, static level completability
npm run dev                       # then, in another terminal:
node tests/e2e/systems.mjs        # real keyboard input: blocks, stomp, damage + i-frames, pause, checkpoint, pit, game over → retry, both abilities, hidden blocks
CHAR=shekhar npm run e2e          # boss gauntlet: Tushar → Layoff → HQ → AI phases 1-3 → flag → Victory
CHAR=mohit npm run e2e
```

* The end-to-end tests drive headless Chrome over the DevTools protocol, with no extra dependencies. They need Google Chrome installed; set `CHROME=/path/to/chrome` if it isn't in the default macOS location.
* The gauntlet teleports between bosses and gives the bot invulnerability, because the bot doesn't dodge. Every boss hit still goes through the real collision code.
* The static level test checks that every step up and every pit is within the tuned jump reach.

## Known limitations

* **No Hindi voice recordings** yet (subtitles only).
* Art and music are original but generated procedurally (v1); commissioned art would raise quality further.
* Supporting characters Karan Sir, Gani and Vibhu Sir have deliberately neutral, configurable roles (spec §4.5–4.7). Each gives one line and one reward.
* The automated gauntlet proves every boss and transition works, but it doesn't play the platforming sections with human reflexes. A human playtest of both characters across the whole level is still needed for difficulty balance.

## Voices (ElevenLabs)
Run `ELEVENLABS_API_KEY=your_key npm run voices` to generate all dialogue lines as MP3s with ElevenLabs' free premade voices. The script also updates `public/assets/audio/voice-manifest.json`. Add `-- --force` to regenerate every line. To change a character's voice, edit the speaker → voice map in `scripts/generate-voices.ts`.

## Mobile
On phones and tablets the game shows on-screen controls: a left/right pad, A = jump (hold to jump higher), B = power shot, SP = special ability, and II = pause. Menus respond to taps, and tapping advances boss dialogue. The game switches to fullscreen when you start, and asks you to rotate the phone if it's held upright. On iPhone, use Share → Add to Home Screen to play without the browser bar.
