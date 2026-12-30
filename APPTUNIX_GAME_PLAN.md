# APPTUNIX: THE SURVIVAL RUN
## Complete Game Design Document (GDD), Technical Specification & Claude Development Instructions

**Document Version:** 1.0  
**Project Type:** 2D Side-Scrolling Platformer  
**Target Platform:** Desktop Web Browser  
**Game Engine:** Phaser 3  
**Programming Language:** TypeScript  
**Build Tool:** Vite  
**Visual Style:** Original NES-era 8-bit pixel art  
**Game Language:** Hinglish  
**Voice-over:** Natural Indian Hindi  
**Players:** Single-player, two selectable characters  
**Scope:** One complete, polished first level  
**Project Status:** Approved game direction; implementation pending

---

# PART 1 – PROJECT OVERVIEW

## 1.1 Project Vision

Build a classic 2D side-scrolling platformer inspired by the original Super Mario Bros. NES experience.

The game takes place in a fictionalized version of Apptunix and revolves around the daily struggles of software developers.

The player selects one of two characters:

1. Shekhar – A developer and coder.
2. Mohit – A funny, carefree and jugaadu developer.

Both characters must survive an increasingly difficult working day.

Throughout the level, players encounter:

- Managers assigning unexpected tasks.
- Deadlines.
- Broken code and production bugs.
- Overtime.
- Team Lead reviews.
- Layoff threats.
- An extremely powerful AI robot attempting to replace developers.

The final objective is to defeat the AI and prove that human developers are still necessary.

## 1.2 Main Game Concept

**Working title:** Apptunix – The Survival Run

**Tagline:**

"Ek normal working day... jo bilkul normal nahi hai!"

The game should combine:

- Classic arcade platforming.
- Office humour.
- Corporate satire.
- Character-specific gameplay.
- Hinglish dialogues.
- Hindi voice acting.
- Retro gaming nostalgia.

The game must be genuinely playable.

It must NOT become a visual novel, office simulator, 3D game, interactive slideshow or collection of dialogue screens.

The player should constantly be moving, jumping, dodging obstacles, collecting rewards and fighting enemies.

---

# PART 2 – CORE GAMEPLAY REQUIREMENTS

## 2.1 Strict 2D Gameplay

The game must use a traditional 2D side-view perspective.

Reference gameplay characteristics:

- Super Mario Bros. NES.
- Horizontal side-scrolling camera.
- Tile-based platform layout.
- Character movement along the X and Y axes.
- Gravity-based jumping.
- Platform collisions.
- Enemy interactions.
- Collectible rewards.
- Breakable blocks.
- Question-mark reward blocks.
- Hidden rewards.
- Boss encounters.
- End-of-level flag.

### Absolutely prohibited:

- 3D characters.
- 3D camera.
- Isometric perspective.
- Third-person gameplay.
- Top-down movement.
- Free camera rotation.
- Modern 3D environment rendering.
- Unnecessary cinematic camera movements.

The game must feel like an actual 8-bit console platformer.

## 2.2 Camera System

Implement a horizontal-follow camera.

Requirements:

1. The camera follows the selected player horizontally.
2. The player should remain around the left-center portion of the screen.
3. The camera must never reveal areas outside the level boundaries.
4. Vertical camera movement should be limited.
5. Boss encounters may temporarily lock camera movement.
6. The camera should move smoothly without noticeable jitter.

The entire level must be wider than the browser viewport.

## 2.3 Game Physics

Use Phaser Arcade Physics.

Implement:

- Gravity.
- Horizontal acceleration.
- Maximum movement speed.
- Ground friction.
- Jump velocity.
- Variable-height jumping.
- Collision detection.
- Platform collision.
- Enemy collision.
- Stomp detection.
- Knockback.
- Damage states.
- Invincibility frames after damage.

Suggested starting physics values:

| Parameter | Initial Value |
|---|---:|
| Horizontal speed | 180 px/s |
| Acceleration | 1200 px/s² |
| Gravity | 900 px/s² |
| Jump velocity | -380 px/s |
| Player hit invulnerability | 1200 ms |
| Player movement | Keyboard-based |

These are initial tuning values, not fixed requirements. Adjust them through gameplay testing to achieve responsive NES-style movement.

Jumping must feel responsive.

Holding jump may increase jump height, within a controlled maximum.

The player must not be able to jump infinitely or jump while airborne unless a specific power-up explicitly allows it.

---

# PART 3 – STORYLINE

## 3.1 Opening Story

The game begins on an ordinary working day.

Shekhar and Mohit arrive at Apptunix expecting a normal development day.

But something is wrong.

A new AI system has been introduced into the development environment.

Initially, everyone believes that the AI will help developers.

However, the AI begins generating tasks, automating development workflows and claiming that human developers are unnecessary.

At the same time:

- Managers assign unexpected tasks.
- Deadlines keep changing.
- The codebase begins breaking.
- Overtime becomes unavoidable.
- The Team Lead demands fixes.
- Layoff threats start appearing.

The two developers must survive the office environment and eventually confront the AI.

## 3.2 Main Objective

Survive the complete working day.

The player must:

1. Enter the office.
2. Survive manager encounters.
3. Avoid code-related obstacles.
4. Complete the deadline section.
5. Survive the Team Lead encounter.
6. Defeat the Layoff mini-boss.
7. Enter the AI headquarters.
8. Defeat the AI robot.
9. Reach the final flag.

## 3.3 Storytelling Method

Do not interrupt gameplay with lengthy story cutscenes.

Use:

- Short character dialogues.
- Environmental storytelling.
- Background objects.
- Small dialogue boxes.
- Voice-over triggered by encounters.
- Boss introductions.
- Short ending sequences.

The player should always remain engaged.

---

# PART 4 – CHARACTER DESIGN

There are two playable characters and four supporting characters.

## 4.1 Playable Character: SHEKHAR

**Role:** Software Developer / Coder

**Personality:**

- Technical.
- Intelligent.
- Developer-oriented.
- Problem-solving mindset.
- Frequently under deadline pressure.
- Reacts to situations using technical humour.

### Character-specific ability: DEBUG MODE

The ability temporarily disables nearby technical obstacles.

Possible effects:

- Disable bug projectiles.
- Temporarily deactivate malfunctioning platforms.
- Interrupt certain AI attacks.
- Reveal hidden debugging rewards.

### Ability mechanics

- Activated using SHIFT.
- Has a cooldown.
- Cannot be continuously activated.
- Has a visual effect.
- Has an audio effect.
- Must work consistently across normal gameplay and boss encounters.

Suggested cooldown: 8 seconds.

### Character dialogue examples

Manager:

"Shekhar! Ek chhota sa task hai. EOD tak chahiye."

Shekhar:

"Sir, chhota task hai ya complete application?"

Tushar:

"Ye code dobara likhna padega."

Shekhar:

"Sir, ye toh abhi likha tha!"

AI:

"Human developers are inefficient."

Shekhar:

"Code generate karna aur production handle karna alag baat hai."

---

## 4.2 Playable Character: MOHIT

**Role:** Software Developer

**Personality:**

- Funny.
- Carefree.
- Jugaadu.
- Enjoys coffee.
- Reacts humorously to office pressure.
- Handles difficult situations in unexpected ways.

### Character-specific ability: COFFEE RUSH

Mohit drinks coffee and temporarily gains increased movement speed.

Possible effects:

- Faster movement.
- Faster obstacle avoidance.
- Increased acceleration.
- Improved escape opportunities during boss attacks.

### Ability mechanics

- Activated using SHIFT.
- Has a cooldown.
- Includes a coffee drinking animation.
- Includes an appropriate audio effect.
- Temporarily changes movement speed.

Suggested duration: 4 seconds.

Suggested cooldown: 10 seconds.

### Character dialogue examples

Manager:

"Mohit, ek urgent task hai."

Mohit:

"Sir, coffee ke baad urgent feel hoga."

Tushar:

"Mohit, ye bug fix karo."

Mohit:

"Bug ko bolo kal aane. Aaj already workload hai."

AI:

"I can replace every developer."

Mohit:

"Achha? Pehle coffee machine operate karke dikha!"

---

## 4.3 Character Balance

Both characters must be capable of completing the entire level.

Shekhar must not be objectively stronger than Mohit.

Mohit must not be objectively stronger than Shekhar.

Their differences should create different gameplay experiences.

Shared mechanics:

- Same basic movement.
- Same collision system.
- Same health/life system.
- Same jump functionality.
- Same level access.
- Same boss completion requirements.

Different mechanics:

- Special ability.
- Ability animation.
- Dialogue.
- Character-specific rewards.
- Character reactions.

## 4.4 Supporting Character: TUSHAR

**Role:** Team Lead

Tushar is a significant obstacle in the level.

He appears in the code-review section.

His encounters should include:

- Code review.
- Unexpected rework.
- Technical questions.
- Bug reports.
- Deadline-related conversations.

He should have a recognizable character sprite.

Do not make him the final boss.

His encounter should function as a mini-boss-style challenge.

## 4.5 Supporting Character: KARAN SIR

Karan Sir is a supporting office character.

Potential appearances:

- Office interaction.
- Unexpected task assignment.
- Background dialogue.
- Reward interaction.
- Short encounter.

His exact personality and gameplay role must remain configurable until additional character information is supplied.

Do not invent personal characteristics or offensive jokes.

## 4.6 Supporting Character: GANI

Gani is another supporting team character.

Potential appearances:

- Office conversations.
- Funny interactions.
- Background scenes.
- Reward encounters.
- Optional dialogue.

His personality and exact gameplay role are to be finalized.

## 4.7 Supporting Character: VIBHU SIR

Vibhu Sir is a supporting office character.

Potential appearances:

- Office scenes.
- Short encounters.
- Character dialogue.
- Reward-related interactions.

His exact personality and role are to be finalized.

## 4.8 Character Asset Requirements

Every character should have an individual sprite sheet.

Required animations:

| Animation | Required |
|---|---|
| Idle | Yes |
| Run | Yes |
| Jump | Yes |
| Fall | Yes |
| Land | Yes |
| Damage | Yes |
| Death | Yes |
| Special ability | Yes |
| Victory | Yes |

Supporting characters need appropriate idle, movement and interaction animations.

Character sprites must be consistent in:

- Scale.
- Pixel density.
- Colour palette.
- Outline.
- Lighting.
- Proportions.

Do not use random sprites from unrelated asset packs.

---

# PART 5 – COMPLETE LEVEL DESIGN

## 5.1 World 1-1: THE OFFICE SURVIVAL RUN

Build one complete horizontal level.

The level must have a clear beginning, middle and ending.

It should be inspired by the pacing and structure of Super Mario Bros. World 1-1.

However, the level layout, obstacles and assets must be original.

### Recommended level dimensions

Initial target:

- Width: approximately 12,000–16,000 pixels.
- Height: approximately 576 pixels.
- Tile size: 32 × 32 pixels.
- Viewport: responsive desktop viewport.
- Default design viewport: 1280 × 720.

These values may be adjusted during development.

## 5.2 Stage 1: OFFICE ENTRANCE

**Theme:** Morning at Apptunix.

Environment:

- Office entrance.
- Blue sky or office-themed background.
- Clouds.
- Buildings.
- Office signage.
- Decorative plants.
- Desks and computers.

Gameplay:

- Introduce basic movement.
- Introduce jumping.
- Introduce collecting rewards.
- Introduce breakable blocks.
- Introduce question-mark blocks.

Obstacles:

- Small office boxes.
- Loose cables.
- Printer paper.
- Basic moving office objects.

Rewards:

- Salary coins.
- Coffee.
- Appreciation tokens.

Dialogue:

Mohit:

"Bhai, aaj toh kaafi peaceful lag raha hai."

Shekhar:

"Zyada khush mat ho. Office hai."

## 5.3 Stage 2: MANAGER'S TERRITORY

Theme: Corporate pressure.

The manager is a fictional character.

Do not use an actual employee's likeness or invent personal details.

Appearance:

- Pixel-art office manager.
- Formal clothes.
- Recognizable silhouette.
- Animated movement.

Obstacles:

- Surprise task notifications.
- Meeting reminders.
- Deadline notices.
- Flying task documents.
- Moving office objects.

Gameplay:

- Introduce moving obstacles.
- Introduce timed jumps.
- Introduce simple enemy collision.

Dialogue examples:

Manager:

"Team, ek quick update chahiye."

Shekhar:

"Sir, quick update ya complete project?"

Manager:

"Bas 5 minute ka kaam hai."

Mohit:

"Ye 5 minute kab khatam honge?"

## 5.4 Stage 3: CODE FAT GAYA

Theme: Developer nightmare.

Environment:

- Computer screens.
- Broken monitors.
- Glitch effects.
- Error messages.
- Server racks.
- Code-themed background objects.

Obstacles:

- Bug enemies.
- Broken code blocks.
- Merge conflict hazards.
- Error projectiles.
- Malfunctioning platforms.

Enemy design:

**BUG**

A small pixel-art creature representing a software bug.

Behaviour:

- Patrols horizontally.
- Can be defeated by jumping on it.
- Causes player damage when touched from the side.
- Respawns when the player restarts the level.

**MERGE CONFLICT**

A moving obstacle that blocks a platform or path.

**PRODUCTION ERROR**

A dangerous animated obstacle that appears periodically.

Shekhar's Debug Mode should be particularly useful here.

Mohit's Coffee Rush should help with fast navigation.

Dialogue:

Shekhar:

"Code toh sahi tha. Production mein kya ho gaya?"

Mohit:

"Bug ne bhi Friday choose kar liya."

## 5.5 Stage 4: DEADLINE AND OVERTIME

Theme: Work pressure.

Environment:

- Large office clocks.
- Darker background.
- Computer desks.
- Late-night lighting.
- Coffee cups.
- Deadline boards.

Obstacles:

- Flying deadline notifications.
- Moving clocks.
- Falling documents.
- Temporary platforms.
- Overtime traps.

Gameplay:

- Faster obstacle patterns.
- Narrow platforms.
- More difficult jumps.
- Moving hazards.

Reward placement:

- Coffee boosts.
- Salary coins.
- Appreciation tokens.
- Hidden extra lives.

Dialogue:

Manager:

"Deadline extend nahi hogi."

Shekhar:

"Requirements toh change ho rahi hain."

Mohit:

"Deadline se pehle meri coffee khatam ho jayegi."

## 5.6 Stage 5: TUSHAR'S CODE REVIEW

Theme: Team Lead encounter.

Tushar becomes a mini-boss.

He should have:

- An introduction animation.
- Boss-style health bar.
- Special attack patterns.
- Dialogue.
- Defeat animation.

Possible attacks:

1. Code review notification.
2. Rework request projectile.
3. Technical question attack.
4. Unexpected assignment.

Boss mechanics:

- Tushar moves between predefined positions.
- Attacks using telegraphed projectiles.
- Has an attack cooldown.
- Can be temporarily stunned.
- Can be defeated by stomping or an appropriate character ability.

Suggested boss health: 3 hits.

Dialogue:

Tushar:

"Is code mein ek issue hai."

Shekhar:

"Kaunsa issue, sir?"

Tushar:

"Ek nahi, multiple issues hain."

Mohit:

"Sir, code review hai ya surprise test?"

The encounter should be humorous, challenging and non-personal.

## 5.7 Stage 6: LAYOFF MINI-BOSS

This is the last major obstacle before the AI headquarters.

Boss name:

THE LAYOFF MACHINE

Visual appearance:

- Giant corporate-themed enemy.
- Termination documents.
- Red warning indicators.
- Office-related mechanical design.

Attacks:

1. Flying termination letters.
2. Corporate pressure waves.
3. Disappearing platforms.
4. Warning-sign projectiles.

Boss mechanics:

- Three-hit health system.
- Clearly telegraphed attacks.
- Attack cooldown.
- Brief vulnerability after attacks.
- Defeat animation.

Example dialogue:

Layoff:

"Unfortunately, we have decided to restructure."

Shekhar:

"Sir, mera code abhi production mein bhi nahi gaya!"

Mohit:

"Bhai, appraisal toh de do pehle!"

After defeating Layoff:

- The screen transitions to the AI headquarters.
- The environment becomes more futuristic.
- The background music changes.
- The AI robot is revealed.

## 5.8 Stage 7: AI HEADQUARTERS

Theme:

A futuristic but retro-pixel-art computer facility.

Environment:

- Giant computer screens.
- Server racks.
- Glowing circuits.
- Digital warning signs.
- Mechanical platforms.
- Red warning lights.
- AI-controlled security systems.

The AI robot should be visually impressive.

It must be much larger than the playable characters.

---

# PART 6 – FINAL BOSS: THE AI REPLACEMENT MACHINE

## 6.1 Boss Identity

**Name:** A.I. – Artificial Intelligence

**Visual design:**

A giant evil AI robot with:

- Large mechanical body.
- Glowing red eyes.
- Digital display face.
- Mechanical arms.
- Central glowing core.
- Pixel-art electrical effects.
- Animated attack mechanisms.

The boss should feel threatening but also humorous.

## 6.2 Boss Introduction

The camera stops.

The background becomes darker.

The AI activates.

Dialogue:

AI:

"Welcome, human developers."

AI:

"Your skills are no longer required."

AI:

"I can write code faster than you."

Shekhar:

"Code likhna aur production mein chalana alag baat hai."

Mohit:

"Toh pehle coffee bana ke dikha!"

The boss health bar appears.

## 6.3 Boss Phase 1: CODE GENERATION

AI attacks using generated code projectiles.

Attack types:

- Flying code blocks.
- Error messages.
- Digital projectiles.
- Moving laser patterns.

Player objective:

- Dodge attacks.
- Survive.
- Wait for the AI core to become vulnerable.
- Attack the core.

## 6.4 Boss Phase 2: DEVELOPER REPLACEMENT

AI generates smaller robot enemies.

These represent AI developer clones.

Mechanics:

- Clone bots move across the platform.
- Some jump.
- Some launch projectiles.
- AI continues attacking from the background.

The player must:

- Dodge clone bots.
- Defeat them.
- Survive the attack sequence.
- Wait for the AI's vulnerability window.

## 6.5 Boss Phase 3: SYSTEM TAKEOVER

This is the hardest phase.

AI becomes aggressive.

Attacks:

- Large laser beams.
- Falling code blocks.
- Changing platforms.
- Electric shockwaves.
- Rapid projectiles.

Player objective:

Hit the AI's exposed central core three times.

After the final hit:

- AI stops attacking.
- Its red eyes turn off.
- Its central core breaks.
- An explosion animation plays.
- The boss defeat sound plays.

## 6.6 Boss Balance

The AI should be difficult but fair.

Requirements:

- Every major attack has a warning animation.
- The player gets enough time to react.
- The boss cannot deal unavoidable repeated damage.
- The player can use character abilities strategically.
- Boss health is visible.
- Boss vulnerability is visually communicated.
- Each phase has distinct attack patterns.

Suggested health:

- Phase 1: 3 vulnerability hits.
- Phase 2: 3 vulnerability hits.
- Phase 3: 3 core hits.

Tune this after playtesting.

---

# PART 7 – REWARD SYSTEM

## 7.1 Collectibles

### Salary Coins

Purpose:

- Main score currency.
- Increase total score.
- Encourage exploration.

### Coffee

Purpose:

- Temporary speed or energy boost.
- Especially useful for Mohit.

### Appreciation Token

Purpose:

- Grants an extra life.
- Rare collectible.

### Debugging Tool

Purpose:

- Temporarily disables technical obstacles.
- Especially useful for Shekhar.

### Energy Drink

Purpose:

- Temporary invincibility.

### Appraisal Bonus

Purpose:

- Multiplies the score earned during a limited period.

## 7.2 Hidden Rewards

Use classic question-mark blocks and breakable blocks.

Reward locations:

- Above difficult platforms.
- Behind optional routes.
- Inside breakable blocks.
- Near difficult enemy encounters.

Some rewards may be character-specific.

## 7.3 Reward Feedback

Every reward must have:

- Collection animation.
- Sound effect.
- Score update.
- Optional floating text.
- Appropriate visual feedback.

---

# PART 8 – LIFE, DAMAGE AND CHECKPOINT SYSTEM

## 8.1 Starting Lives

Player begins with 3 lives.

Display lives in the HUD.

## 8.2 Damage

The player loses one life when:

- Touching an enemy from the side.
- Touching a damaging obstacle.
- Falling into a pit.
- Being hit by a boss attack.

## 8.3 Invincibility Frames

After taking damage:

- Player flashes briefly.
- Player receives temporary protection.
- Repeated collisions do not immediately remove additional lives.

Suggested duration: 1.2 seconds.

## 8.4 Death

When a life is lost:

- Play death animation.
- Play appropriate sound effect.
- Show brief feedback.
- Respawn at the latest checkpoint.

When all lives are lost:

Display:

GAME OVER

"Kal phir try karenge, bhai."

Provide:

- Restart level.
- Return to character selection.

## 8.5 Checkpoints

Recommended checkpoints:

1. After the deadline section.
2. Before the Layoff mini-boss.

Checkpoint progress should persist during the current play session.

Do not create excessive checkpoints.

---

# PART 9 – GAME CONTROLS

Desktop keyboard controls:

| Key | Action |
|---|---|
| Arrow Left | Move left |
| Arrow Right | Move right |
| Space | Jump |
| Shift | Special ability |
| Escape | Pause |
| Enter | Confirm menu selection |

Requirements:

- Prevent unwanted browser scrolling when gameplay keys are pressed.
- Handle keyboard focus properly.
- Do not trigger movement when the game is paused.
- Allow restarting after Game Over.
- Display controls on the initial screen.
- Support keyboard navigation in menus.

---

# PART 10 – USER INTERFACE

## 10.1 Main Menu

Design a classic retro arcade menu.

Game logo:

APPTUNIX: THE SURVIVAL RUN

Buttons:

- START GAME
- HOW TO PLAY
- CHARACTER SELECT
- CREDITS

Background:

- Pixel-art Apptunix office.
- Animated characters.
- Retro sky and environment.
- Subtle animated objects.

## 10.2 Character Selection

Display:

- Shekhar sprite.
- Mohit sprite.
- Character names.
- Short personality description.
- Special ability description.
- Preview animation.

Player selects one character.

The selection must load the correct character sprite, animations, ability and dialogue.

## 10.3 Gameplay HUD

Display:

- Player name.
- Remaining lives.
- Score.
- Collected coins.
- Current stage.
- Boss health when applicable.

The HUD should resemble an old NES platformer.

Do not make it look like a modern enterprise dashboard.

## 10.4 Dialogue UI

When an encounter happens:

- Show speaker name.
- Show pixel-art portrait or character sprite.
- Show Hinglish text.
- Play the corresponding Hindi voice clip.
- Allow the player to continue after the line finishes.
- Avoid covering critical gameplay areas.

Dialogue should be short.

Do not pause the game for every ordinary enemy encounter.

For boss introductions, a short controlled pause is acceptable.

## 10.5 Pause Menu

Options:

- Resume.
- Restart checkpoint.
- Restart level.
- Return to main menu.

## 10.6 Game Over Screen

Display:

GAME OVER

"Deadline se toh bach gaye the... AI ne pakad liya!"

Options:

- Retry.
- Character selection.
- Main menu.

## 10.7 Victory Screen

Display:

LEVEL COMPLETE!

HUMANS 1 – AI 0

DEVELOPERS ARE NOT OBSOLETE!

"Shekhar aur Mohit ne ek aur working day survive kar liya!"

Both characters should appear together in a victory animation, regardless of which character the player selected.

---

# PART 11 – AUDIO AND VOICE-OVER

## 11.1 Audio Direction

Use a combination of:

- Original 8-bit background music.
- Retro sound effects.
- Natural Indian Hindi voice-over.
- Character-specific voice profiles.
- Boss battle music.
- Victory and defeat sounds.

Do not use copyrighted Super Mario music or voice clips.

## 11.2 Background Music

Create separate original tracks for:

1. Main menu.
2. Office entrance.
3. Code section.
4. Deadline and overtime.
5. Tushar encounter.
6. Layoff encounter.
7. AI headquarters.
8. AI boss battle.
9. Victory screen.
10. Game Over screen.

Music should loop smoothly.

## 11.3 Voice Profiles

Shekhar:

- Young Indian male voice.
- Natural conversational Hindi.
- Technical vocabulary.
- Slightly stressed but confident.

Mohit:

- Young Indian male voice.
- Friendly.
- Funny.
- Casual delivery.
- Playful reactions.

Tushar:

- Natural Indian male voice.
- Team Lead tone.
- Professional.
- Firm but not unnecessarily aggressive.

Manager:

- Fictional character.
- Corporate-style delivery.
- Slightly exaggerated for comedy.

AI:

- Synthetic robotic voice.
- Deep electronic processing.
- Clear Hindi/English pronunciation.

Layoff:

- Corporate announcement style.
- Serious but satirical.

## 11.4 Audio Implementation

Requirements:

- Store dialogue clips separately.
- Map dialogue IDs to audio files.
- Avoid replaying audio every frame.
- Prevent overlapping voice lines.
- Support audio mute/unmute.
- Support volume settings.
- Stop appropriate audio during scene changes.
- Use compressed audio formats suitable for web.

Preferred format:

- OGG or MP3.

All voice-over files should be external assets, not hardcoded inside game logic.

## 11.5 Dialogue Data Structure

Use a structured dialogue configuration.

Example:

```ts
interface DialogueLine {
  id: string;
  speaker: string;
  text: string;
  audio?: string;
  trigger: string;
  character?: "shekhar" | "mohit" | "both";
}
```

Example:

```ts
const managerDialogue = [
  {
    id: "manager_001",
    speaker: "Manager",
    text: "Ek chhota sa task hai, EOD tak chahiye!",
    audio: "/assets/audio/manager/manager_001.ogg",
    trigger: "manager_encounter",
    character: "both"
  }
];
```

If voice assets are unavailable, provide subtitles and a placeholder audio mapping.

Never pretend that placeholder audio is real voice acting.

---

# PART 12 – ART DIRECTION AND ASSET SPECIFICATION

## 12.1 Visual Reference

Use original Super Mario Bros. NES as the visual-era and gameplay reference.

The desired style:

- 8-bit pixel art.
- Limited colours.
- Crisp pixel edges.
- Tile-based level design.
- Simple but expressive sprites.
- Recognizable silhouettes.
- Minimal shading.
- Retro environment design.

## 12.2 Asset Requirements

### Player assets

- Shekhar sprite sheet.
- Mohit sprite sheet.

### Supporting character assets

- Tushar.
- Karan Sir.
- Gani.
- Vibhu Sir.
- Fictional Manager.

### Enemy assets

- Bug.
- Merge conflict obstacle.
- Production error.
- Layoff boss.
- AI robot.
- AI clone bots.

### Environment assets

- Office entrance.
- Ground tiles.
- Platforms.
- Brick blocks.
- Question-mark blocks.
- Computer desks.
- Computer screens.
- Server racks.
- Office decorations.
- Deadline signs.
- Clock obstacles.
- Futuristic AI headquarters.

### Effects

- Coin collection.
- Player damage.
- Player death.
- Jump dust.
- Power-up activation.
- Debug Mode.
- Coffee Rush.
- Boss attacks.
- Boss damage.
- Boss explosion.
- Victory effects.

## 12.3 Pixel Consistency

All assets must follow one consistent art direction.

Recommended starting specifications:

- Base tile size: 32 × 32 pixels.
- Player sprite: approximately 32 × 48 pixels.
- Supporting character sprites: approximately 32 × 48 pixels.
- Boss sprites: larger custom dimensions.
- Pixel-perfect rendering.
- Nearest-neighbour texture scaling.

These are guidelines and can be adjusted to preserve good sprite proportions.

Do not stretch sprites.

Do not use blurry anti-aliased scaling.

Do not mix realistic images with pixel-art characters.

## 12.4 Asset Creation Rules

Use original artwork.

Do not directly copy:

- Mario sprites.
- Nintendo backgrounds.
- Mario enemy designs.
- Nintendo game music.
- Nintendo sound effects.

The reference is for gameplay style and retro visual direction only.

---

# PART 13 – TECHNICAL ARCHITECTURE

## 13.1 Technology Stack

Required:

- Phaser 3.
- TypeScript.
- Vite.
- Phaser Arcade Physics.
- HTML5 Canvas/WebGL rendering.

Optional:

- Tiled for level map editing.
- ESLint.
- Prettier.
- Vitest for utility and game-logic tests.

Do not introduce unnecessary frameworks.

## 13.2 Suggested Folder Structure

```text
apptunix-survival-run/
│
├── public/
│   ├── assets/
│   │   ├── characters/
│   │   │   ├── shekhar/
│   │   │   ├── mohit/
│   │   │   ├── tushar/
│   │   │   ├── karan/
│   │   │   ├── gani/
│   │   │   ├── vibhu/
│   │   │   └── manager/
│   │   │
│   │   ├── enemies/
│   │   ├── bosses/
│   │   ├── environments/
│   │   ├── tilesets/
│   │   ├── effects/
│   │   ├── ui/
│   │   ├── music/
│   │   └── audio/
│   │
│   └── favicon.png
│
├── src/
│   ├── main.ts
│   │
│   ├── game/
│   │   ├── config/
│   │   │   ├── gameConfig.ts
│   │   │   ├── physicsConfig.ts
│   │   │   └── assetConfig.ts
│   │   │
│   │   ├── scenes/
│   │   │   ├── BootScene.ts
│   │   │   ├── PreloadScene.ts
│   │   │   ├── MainMenuScene.ts
│   │   │   ├── CharacterSelectScene.ts
│   │   │   ├── GameScene.ts
│   │   │   ├── BossScene.ts
│   │   │   ├── GameOverScene.ts
│   │   │   └── VictoryScene.ts
│   │   │
│   │   ├── entities/
│   │   │   ├── Player.ts
│   │   │   ├── Shekhar.ts
│   │   │   ├── Mohit.ts
│   │   │   ├── Enemy.ts
│   │   │   ├── Manager.ts
│   │   │   ├── Tushar.ts
│   │   │   ├── LayoffBoss.ts
│   │   │   └── AIBoss.ts
│   │   │
│   │   ├── systems/
│   │   │   ├── PhysicsSystem.ts
│   │   │   ├── CollisionSystem.ts
│   │   │   ├── CombatSystem.ts
│   │   │   ├── LifeSystem.ts
│   │   │   ├── CheckpointSystem.ts
│   │   │   ├── RewardSystem.ts
│   │   │   ├── DialogueSystem.ts
│   │   │   ├── AudioSystem.ts
│   │   │   └── LevelProgressionSystem.ts
│   │   │
│   │   ├── abilities/
│   │   │   ├── DebugMode.ts
│   │   │   └── CoffeeRush.ts
│   │   │
│   │   ├── bosses/
│   │   │   ├── BossBase.ts
│   │   │   ├── TusharBoss.ts
│   │   │   ├── LayoffBossController.ts
│   │   │   └── AIBossController.ts
│   │   │
│   │   ├── ui/
│   │   │   ├── HUD.ts
│   │   │   ├── DialogueBox.ts
│   │   │   ├── BossHealthBar.ts
│   │   │   ├── PauseMenu.ts
│   │   │   └── GameOverUI.ts
│   │   │
│   │   ├── data/
│   │   │   ├── characters.ts
│   │   │   ├── dialogues.ts
│   │   │   ├── rewards.ts
│   │   │   ├── enemies.ts
│   │   │   └── level1.ts
│   │   │
│   │   └── utils/
│   │       ├── constants.ts
│   │       ├── helpers.ts
│   │       └── types.ts
│   │
│   ├── styles/
│   │   └── game.css
│   │
│   └── types/
│       └── game.d.ts
│
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

This is a suggested structure. Adapt it if an existing repository already has a suitable architecture.

## 13.3 Scene Responsibilities

### BootScene

- Initialize basic game settings.
- Register global configuration.
- Load essential assets.

### PreloadScene

- Load character assets.
- Load tilesets.
- Load audio.
- Load dialogue assets.
- Display loading progress.

### MainMenuScene

- Render main menu.
- Start game.
- Open character selection.
- Open instructions.

### CharacterSelectScene

- Display Shekhar and Mohit.
- Preview animations.
- Show special abilities.
- Save selected character.
- Transition to the gameplay scene.

### GameScene

- Load level map.
- Create player.
- Create platforms.
- Create obstacles.
- Create enemies.
- Create collectibles.
- Manage camera.
- Manage collisions.
- Manage checkpoints.

### BossScene

- Handle boss encounter transitions.
- Manage boss state.
- Display boss health.
- Handle boss attacks.
- Manage boss defeat.

### GameOverScene

- Display Game Over.
- Restart or return to character selection.

### VictoryScene

- Display both heroes.
- Play ending sequence.
- Show final score.
- Display victory dialogue.

---

# PART 14 – GAME SYSTEM IMPLEMENTATION

## 14.1 Player State Machine

Use explicit player states.

Required states:

- IDLE.
- RUNNING.
- JUMPING.
- FALLING.
- DAMAGED.
- INVINCIBLE.
- DEAD.
- SPECIAL_ABILITY.
- VICTORY.

Transitions must be controlled.

Prevent conflicting animations.

For example:

- The death animation must override running.
- The player cannot move while dead.
- Special abilities must respect cooldowns.
- Jumping must not activate while the player is dead.
- Pause must stop movement and gameplay timers.

## 14.2 Enemy AI

Basic enemies should use predictable state machines.

Possible states:

- IDLE.
- PATROL.
- ATTACK.
- STUNNED.
- DEFEATED.

Avoid overly complex AI for simple enemies.

The gameplay should remain responsive and fair.

## 14.3 Boss State Machine

Use explicit states:

- INTRO.
- IDLE.
- ATTACK.
- WARNING.
- VULNERABLE.
- DAMAGED.
- DEFEATED.

The boss must never get stuck in an attack state.

Use Phaser timers or scene-managed events.

Clean up timers and event listeners when the boss is destroyed or the scene changes.

## 14.4 Collision System

Implement separate collision handling for:

- Player and ground.
- Player and platforms.
- Player and enemies.
- Player and rewards.
- Player and obstacles.
- Player and boss.
- Boss and projectiles.
- Projectiles and platforms.

Avoid putting all collision logic inside the player update method.

## 14.5 Dialogue Trigger System

Dialogue must be event-based.

Possible triggers:

- Player enters a specific zone.
- Player encounters a boss.
- Player collects a special reward.
- Boss changes phase.
- Player defeats an enemy.
- Player reaches a checkpoint.

Prevent repeated triggering unless explicitly configured.

Each trigger should have a unique identifier.

## 14.6 Level Progression

Use explicit stage progression.

Suggested stage identifiers:

```ts
type LevelStage =
  | "office-entry"
  | "manager-zone"
  | "code-zone"
  | "deadline-zone"
  | "tushar-encounter"
  | "layoff-boss"
  | "ai-headquarters"
  | "victory";
```

Progression must happen only after the relevant stage is completed.

Do not rely on arbitrary screen coordinates without validation.

---

# PART 15 – PERFORMANCE AND QUALITY

## 15.1 Performance

Target:

- Smooth 60 FPS on typical desktop hardware.
- No unnecessary object creation every frame.
- Reuse or pool frequently spawned projectiles where useful.
- Avoid loading the same asset repeatedly.
- Clean up timers and listeners.
- Avoid memory leaks.
- Avoid excessive particle effects.

## 15.2 Rendering

- Use pixel-art rendering.
- Use nearest-neighbour scaling.
- Maintain sprite proportions.
- Avoid blurry textures.
- Keep the game canvas sharp.

## 15.3 Browser Compatibility

Primary targets:

- Chrome.
- Edge.
- Firefox.

Test at common desktop resolutions.

Ensure the game does not overflow its browser container.

## 15.4 Responsive Display

Although gameplay is designed for PC, the game canvas should scale properly within different desktop window sizes.

Do not redesign the game into a mobile-style control layout.

---

# PART 16 – TESTING REQUIREMENTS

## 16.1 Gameplay Testing

Test:

- Running left and right.
- Jumping.
- Variable-height jumping.
- Platform collisions.
- Enemy stomping.
- Damage.
- Invincibility.
- Death.
- Respawning.
- Collecting rewards.
- Special abilities.
- Ability cooldowns.
- Checkpoints.
- Pause and resume.
- Game Over.
- Victory.

## 16.2 Character Testing

Complete the full level using Shekhar.

Complete the full level using Mohit.

Verify:

- Character-specific sprites.
- Character-specific animations.
- Character-specific dialogues.
- Correct special ability.
- Correct cooldown.
- Correct boss interactions.
- Correct victory screen.

## 16.3 Boss Testing

Test Tushar.

Test Layoff.

Test all three AI phases.

Verify:

- Boss introduction.
- Boss health.
- Attack patterns.
- Attack warnings.
- Player collision.
- Vulnerability windows.
- Boss defeat.
- Scene transitions.

## 16.4 Audio Testing

Verify:

- Music starts correctly.
- Music loops correctly.
- Voice-over plays once per intended trigger.
- Dialogue text matches the audio.
- Audio stops when appropriate.
- No overlapping unintended voice lines.
- Volume settings work.

## 16.5 Completion Testing

A complete playthrough must be possible from:

Main Menu → Character Selection → Level Start → Tushar → Layoff → AI Boss → Victory.

There must be no missing transition.

---

# PART 17 – DEVELOPMENT PHASES

## Phase 1: Foundation

Tasks:

- Create Vite and TypeScript project.
- Install Phaser.
- Configure rendering.
- Configure Arcade Physics.
- Create initial game scene.
- Configure keyboard input.
- Implement player movement.
- Implement jumping.
- Implement camera following.

Deliverable:

A working 2D platformer prototype.

## Phase 2: Characters

Tasks:

- Create Shekhar sprite.
- Create Mohit sprite.
- Implement animations.
- Implement character selection.
- Implement Debug Mode.
- Implement Coffee Rush.
- Implement character-specific dialogue.

Deliverable:

Both characters playable.

## Phase 3: Level Construction

Tasks:

- Create office environment.
- Build tilemap.
- Create ground and platforms.
- Add collectibles.
- Add hidden rewards.
- Add office obstacles.
- Implement stage transitions.

Deliverable:

Playable first half and complete level layout.

## Phase 4: Supporting Characters and Enemies

Tasks:

- Implement manager.
- Implement Tushar.
- Implement bugs.
- Implement code obstacles.
- Implement enemy AI.
- Implement encounter triggers.
- Add dialogue and sound effects.

Deliverable:

Fully interactive office environment.

## Phase 5: Boss Battles

Tasks:

- Implement Tushar encounter.
- Implement Layoff mini-boss.
- Implement AI robot.
- Implement AI phase transitions.
- Implement projectiles.
- Implement boss health.
- Implement boss defeat.

Deliverable:

Complete boss progression.

## Phase 6: Audio and UI

Tasks:

- Main menu.
- Character selection.
- Gameplay HUD.
- Dialogue UI.
- Pause menu.
- Game Over screen.
- Victory screen.
- Background music.
- Voice-over.
- Sound effects.

Deliverable:

Complete user-facing game experience.

## Phase 7: Polish and Testing

Tasks:

- Tune movement physics.
- Balance enemy difficulty.
- Balance boss attacks.
- Improve animation transitions.
- Fix collisions.
- Optimise rendering.
- Test both characters.
- Test complete playthrough.
- Fix all critical bugs.

Deliverable:

Release-ready first level.

---

# PART 18 – PROJECT CONSTRAINTS

Claude must follow these rules throughout development.

1. This is a 2D platformer, not a 3D game.
2. Preserve the original NES-era visual direction.
3. Use original assets.
4. Do not copy copyrighted Nintendo assets.
5. Do not invent actual employee personal characteristics.
6. Keep Shekhar and Mohit equally capable.
7. Do not make supporting characters unnecessarily complicated.
8. Prioritise gameplay over decoration.
9. Keep the code modular.
10. Keep dialogue data separate from gameplay logic.
11. Keep audio assets separate from dialogue configuration.
12. Avoid unnecessary dependencies.
13. Avoid fake functionality.
14. Never ship non-working buttons.
15. Do not leave unfinished boss mechanics.
16. Ensure the level is completable.
17. Ensure the game runs in the browser.
18. Do not use placeholder sprites as final production artwork.
19. Do not claim voice acting is complete when only placeholder audio exists.
20. Do not claim the game is complete until both characters have passed a full playthrough.

---

# PART 19 – FINAL ACCEPTANCE CRITERIA

The project is complete only when all of the following are satisfied.

### Core game

- [ ] Main menu works.
- [ ] Character selection works.
- [ ] Shekhar is playable.
- [ ] Mohit is playable.
- [ ] Both have different abilities.
- [ ] Movement is responsive.
- [ ] Jumping works.
- [ ] Camera scrolling works.
- [ ] Platform collisions work.

### Level

- [ ] Office entrance exists.
- [ ] Manager encounter exists.
- [ ] Code section exists.
- [ ] Deadline section exists.
- [ ] Tushar encounter exists.
- [ ] Layoff mini-boss exists.
- [ ] AI headquarters exists.
- [ ] Victory area exists.

### Gameplay systems

- [ ] Coins work.
- [ ] Hidden rewards work.
- [ ] Power-ups work.
- [ ] Lives work.
- [ ] Damage works.
- [ ] Checkpoints work.
- [ ] Game Over works.
- [ ] Pause works.

### Bosses

- [ ] Tushar encounter works.
- [ ] Layoff mini-boss works.
- [ ] AI phase 1 works.
- [ ] AI phase 2 works.
- [ ] AI phase 3 works.
- [ ] AI defeat works.

### Presentation

- [ ] Pixel-art style is consistent.
- [ ] Dialogue UI works.
- [ ] Hinglish dialogue is implemented.
- [ ] Hindi voice-over is integrated where assets are available.
- [ ] Music works.
- [ ] Sound effects work.
- [ ] Victory screen works.

### Final playthrough

- [ ] Shekhar can complete the entire level.
- [ ] Mohit can complete the entire level.
- [ ] Both characters survive the ending.
- [ ] No critical console errors.
- [ ] No broken scene transitions.
- [ ] No game-breaking collision issues.

---

# PART 20 – MASTER INSTRUCTIONS FOR CLAUDE CODE

You are acting as a senior game developer, Phaser engineer, pixel-art game designer and gameplay systems architect.

Your assignment is to build:

APPTUNIX: THE SURVIVAL RUN

Use this document as the authoritative game design and implementation specification.

## STEP 1 – INSPECT THE PROJECT

Before making changes:

1. Inspect the existing repository.
2. Identify the framework and installed dependencies.
3. Check existing assets.
4. Check the current directory structure.
5. Identify whether this is a new project or an existing game.
6. Check available sprite sheets, images, audio and character references.

If the repository already contains useful work, preserve it.

Do not overwrite working code unnecessarily.

If the repository is empty, initialise the project using Vite, TypeScript and Phaser 3.

## STEP 2 – PREPARE THE IMPLEMENTATION PLAN

Break the work into logical implementation milestones.

Identify:

- Dependencies.
- Required assets.
- Missing assets.
- Scene architecture.
- Physics architecture.
- Character architecture.
- Boss architecture.
- Audio architecture.
- Testing requirements.

Clearly distinguish available assets from assets that still need to be created.

Do not invent existing character sprites or voice recordings.

## STEP 3 – BUILD A PLAYABLE FOUNDATION

Start by implementing:

- Game boot.
- Preload.
- Main menu.
- Character selection.
- Player movement.
- Jumping.
- Camera following.
- Ground collision.
- Basic platform collision.

The first milestone must produce a genuinely playable platformer.

Do not spend all development time creating menus or decorative environments before implementing gameplay.

## STEP 4 – IMPLEMENT THE COMPLETE LEVEL

Build all seven gameplay stages.

Use reusable systems.

Do not implement every obstacle as a separate hardcoded scene.

Use configuration-driven level objects wherever practical.

Ensure that stage transitions are reliable.

## STEP 5 – IMPLEMENT BOTH CHARACTERS

Create independent character configurations.

Each character must have:

- Correct sprites.
- Correct animations.
- Correct dialogue.
- Correct ability.
- Correct cooldown.
- Correct ability effects.

Avoid duplicating the entire player controller.

Use a shared player controller with character-specific configuration and ability implementations.

## STEP 6 – IMPLEMENT BOSS BATTLES

Use state machines for bosses.

Each boss should have:

- Introduction.
- Health.
- Attack patterns.
- Vulnerability windows.
- Damage feedback.
- Defeat sequence.

The AI boss must have three distinct phases.

Do not implement the AI as a static image with a health bar.

## STEP 7 – COMPLETE AUDIO AND DIALOGUE

Use event-based dialogue triggers.

Implement a dialogue-to-audio mapping.

Use real audio files when available.

When unavailable:

- Keep dialogue text functional.
- Provide clear asset placeholders.
- Document the expected audio filename.
- Do not generate fake voice recordings and label them as real voice-over.

## STEP 8 – TEST EVERYTHING

Test both characters independently.

Complete the entire level with each character.

Test all bosses.

Test death and respawning.

Test the Game Over sequence.

Test the victory sequence.

Fix critical bugs before moving to completion.

## STEP 9 – FINAL DELIVERY

When development is complete, provide:

1. Working source code.
2. Complete folder structure.
3. Asset inventory.
4. List of implemented gameplay features.
5. List of missing assets, if any.
6. Development instructions.
7. Build instructions.
8. Run instructions.
9. Testing report.
10. Known limitations.

The project must start with:

```bash
npm install
npm run dev
```

And production build must work with:

```bash
npm run build
```

## IMPORTANT DEVELOPMENT BEHAVIOUR

- Do not simplify the game into a basic demo.
- Do not replace real platforming with UI interactions.
- Do not omit the second playable character.
- Do not omit the Layoff mini-boss.
- Do not omit the three-phase AI final boss.
- Do not use generic modern game UI.
- Do not mix 3D graphics with 2D pixel art.
- Do not create random disconnected game mechanics.
- Do not stop after implementing the first scene.
- Do not mark incomplete features as completed.

Prioritise a complete, polished and playable first level over unnecessary additional features.

---

# FINAL GAME IDENTITY

**APPTUNIX: THE SURVIVAL RUN**

A retro 2D platformer about the daily struggles of developers.

Two heroes.

One office.

Countless deadlines.

One terrifying layoff threat.

And one giant AI robot that thinks developers are obsolete.

**FINAL MESSAGE:**

HUMANS 1 – AI 0

DEVELOPERS ARE NOT OBSOLETE!

"Code AI likh sakta hai... lekin developer ki jagah nahi le sakta!"

**END OF GAME DESIGN DOCUMENT – VERSION 1.0**
