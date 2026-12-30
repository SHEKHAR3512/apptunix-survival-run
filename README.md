<div align="center">

# 🏃‍♂️ Apptunix: The Survival Run

**"Ek normal working day… jo bilkul normal nahi hai!"**

A retro, NES-style 2D platformer about surviving one very bad day at the office.
Dodge bugs, deadlines, layoffs and a rogue AI as **Shekhar** or **Mohit**.

### ▶️ [Play it now: apptunix-survival-run.onrender.com](https://apptunix-survival-run.onrender.com)

It runs in the browser on desktop, Android and iPhone, and can be installed as an app.

![Main menu](docs/screenshots/menu.png)

</div>

---

## 📸 Screenshots

| | |
|---|---|
| ![Character select](docs/screenshots/character-select.png) | ![Office entrance](docs/screenshots/gameplay-office.png) |
| **Choose your developer:** each hero has their own ability and power | **Office Entrance:** ? blocks, coins, crates and Karan Sir |
| ![Code Fat Gaya](docs/screenshots/gameplay-code.png) | ![Boss fight](docs/screenshots/boss-tushar.png) |
| **Code Fat Gaya:** bugs, merge conflicts and error turrets | **Boss fight:** Tushar's code review |
| ![Winter theme](docs/screenshots/winter-theme.png) | ![Winter menu](docs/screenshots/menu-winter.png) |
| **Winter Snow theme:** snowfall, snow caps and icy skies | Switch themes from the main menu or pause menu |
| ![World 1-2](docs/screenshots/world-1-2.png) | ![Controller guide](docs/screenshots/controller-guide.png) |
| **World 1-2: Overtime Remix:** faster enemies and more of them | **Controller support:** built-in Xbox controller guide |

---

## ✨ Features

- **Two playable heroes**
  - **Shekhar** has **Bug Freeze**, which freezes bugs, clears enemy shots and reveals hidden blocks. His power is **Code Patch**, a fast straight shot.
  - **Mohit** has **Coffee Rush**, which gives +60% speed. His power is **Coffee Toss**, a bouncing coffee cup.
- **7 stages + 3 bosses:** the Office Entrance, Manager's Territory, Code Fat Gaya, Deadline & Overtime, then **Tushar** (mini-boss), **The Layoff Machine**, and a **three-phase AI final boss**.
- **World 1-2: Overtime Remix.** Finish World 1-1 to unlock a harder night-shift run.
- **Lively enemies.** They notice you with a "!", chase and hop. Turrets flash red before they fire. Stomp chains give combo points and a 1UP.
- **Forgiving progress**
  - 10 lives.
  - You respawn where you died.
  - **Skip This Stage** in the pause menu if you're stuck.
- **Themes:** Classic and ❄️ **Winter Snow**, switchable at any time.
- **Plays everywhere**
  - Keyboard.
  - Touch controls on phones, with multi-touch and auto fullscreen.
  - 🎮 **Xbox / PlayStation controllers**. On phones the touch buttons hide automatically while a controller is connected.
- **Installable app (PWA):** an **Install App** button on Android/desktop, and *Add to Home Screen* on iPhone. It also works offline.
- **100% original assets.** All pixel art, the pixel font, the chiptune music and the sound effects are generated in code.

## 🎮 Controls

| Action | Keyboard | Touch | Controller |
|---|---|---|---|
| Move | ← → | ◀ ▶ pad | Left stick / D-pad |
| Jump (hold = higher) | Space / ↑ | **A** | **A** |
| Power shot | X / Z | **B** | **X** / RB / RT |
| Special ability | Shift | **SP** | **B** / **Y** / LB / LT |
| Pause | Esc | **II** | **Start** |
| Confirm / next dialogue | Enter | Tap | **A** |

## 🚀 Run it locally

```bash
git clone https://github.com/SHEKHAR3512/apptunix-survival-run.git
cd apptunix-survival-run
npm install
npm run dev        # http://localhost:5173
```

| Script | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Type-check and production build into `dist/` |
| `npm run preview` | Serve the production build |
| `npm test` | Unit tests (session, lives, checkpoints, state machines, level completability) |
| `npm run voices` | Generate dialogue voice clips with ElevenLabs (see below) |

## 🗣️ Voices (optional)

Dialogue is fully subtitled. To add spoken lines with ElevenLabs' free premade voices:

```bash
ELEVENLABS_API_KEY=your_key npm run voices          # only missing lines
ELEVENLABS_API_KEY=your_key npm run voices -- --force
```

This writes MP3s to `public/assets/audio/<speaker>/` and updates `voice-manifest.json`, and the game picks them up automatically. Voice choices per character live in `scripts/generate-voices.ts`.

## 🧱 Tech stack

- **[Phaser 3](https://phaser.io/)** with Arcade Physics
- **TypeScript** + **Vite**
- **Vitest** for unit tests, plus headless Chrome end-to-end tests (`tests/e2e`)
- A WebAudio chiptune synth for the music and sound effects, with no audio files needed
- Deployed as a static site on **Render** (`render.yaml`)

```
src/main.ts            Phaser config, mobile fit, PWA install, controller bridge
src/game/config/       Game size + all physics / ability tuning
src/game/art/          Pixel art generated in code, pixel font, palette
src/game/audio/        Chiptune sequencer, music tracks, SFX, voice player
src/game/data/         Characters, dialogue, level layout
src/game/entities/     Player, enemies, hazards, platforms, collectibles
src/game/bosses/       Tushar, Layoff Machine, AI (explicit state machines)
src/game/systems/      Session (lives/score/checkpoints), themes, dialogue
src/game/ui/           HUD, menus, touch controls, gamepad support
src/game/scenes/       Menu, character select, game, pause, game over, victory
```

## ☁️ Deploy

The repo includes a Render blueprint. Choose **New → Blueprint**, pick this repo and click **Apply**. Every push to `main` then redeploys.

---

<div align="center">

Made with ☕ and way too many deadlines at **Apptunix**.

</div>
