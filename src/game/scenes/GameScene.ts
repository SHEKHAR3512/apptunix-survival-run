import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, TILE, GROUND_ROW } from '../config/gameConfig';
import { PHYSICS } from '../config/physicsConfig';
import { LEVEL, objects, blockContents as BLOCKS_BASE, hiddenBlocks as HIDDEN_BASE, ItemKind, Zone, Arena } from '../data/level1';
import { T } from '../art/worldArt';
import { session } from '../systems/GameSession';
import { CHARACTERS } from '../data/characters';
import { Player } from '../entities/Player';
import { Enemy, Bug, PaperRoll, ManagerEnemy, Flyer, MergeConflict, ProductionError, Turret, FallingFile, ClockHazard, CloneBot, LaserGate, Projectile, NPC } from '../entities/enemies';
import { Platform, MovingPlatform, GlitchPlatform, CrumblePlatform, ArenaPlatform } from '../entities/platforms';
import { Collectible, ITEM_INFO } from '../entities/Collectible';
import { HUD } from '../ui/HUD';
import { ptext } from '../ui/text';
import { DialogueSystem } from '../systems/DialogueSystem';
import { Audio$, Sfx } from '../audio/AudioSystem';
import { DebugMode } from '../abilities/DebugMode';
import type { ProjectileOpts } from '../types';
import type { IBossScene } from '../bosses/BossBase';
import { BossBase } from '../bosses/BossBase';
import { TusharBoss } from '../bosses/TusharBoss';
import { LayoffBoss } from '../bosses/LayoffBoss';
import { AIBoss } from '../bosses/AIBoss';
import { TouchControls } from '../ui/TouchControls';
import { Pad } from '../ui/Gamepad';
import { Theme, addSnowfall, addSnowCaps } from '../systems/Theme';
import { IS_TOUCH } from '../ui/device';

interface Beam { x: number; y: number; w: number; h: number; warnUntil: number; endAt: number; owner: BossBase; }
interface Spawner { from: number; to: number; rows: number[]; interval: number; next: number; key: 'taskdoc' | 'notif'; i: number; }

export class GameScene extends Phaser.Scene implements IBossScene {
  player!: Player;
  gameTime = 0;
  enemies!: Phaser.Physics.Arcade.Group;
  arenaPlatforms: ArenaPlatform[] = [];
  private layer!: Phaser.Tilemaps.TilemapLayer;
  private projectiles!: Phaser.Physics.Arcade.Group;
  private items!: Phaser.Physics.Arcade.Group;
  private platforms: Platform[] = [];
  private platformGroup!: Phaser.Physics.Arcade.Group;
  private npcs: NPC[] = [];
  private checkpoints: { id: string; sprite: Phaser.GameObjects.Sprite }[] = [];
  private triggers: { col: number; id: string }[] = [];
  private spawners: Spawner[] = [];
  private beams: Beam[] = [];
  private beamGfx!: Phaser.GameObjects.Graphics;
  private hintImages: Phaser.GameObjects.Image[] = [];
  private hud!: HUD;
  private dialogue!: DialogueSystem;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private zone: Zone = LEVEL.zones[0];
  private arena: Arena | null = null;
  private boss: BossBase | null = null;
  private walls!: Phaser.Physics.Arcade.StaticGroup;
  private bg!: { city: Phaser.GameObjects.TileSprite; night: Phaser.GameObjects.TileSprite; circuit: Phaser.GameObjects.TileSprite; dark: Phaser.GameObjects.Rectangle };
  private flag: Phaser.GameObjects.Image | null = null;
  private flagZone: Phaser.GameObjects.Zone | null = null;
  private ending = false;
  private dying = false;
  private debugText: Phaser.GameObjects.BitmapText | null = null;
  private bgColor = new Phaser.Display.Color(104, 136, 252);
  /** Per-run copies so block contents respawn with the level. */
  private blockContents = new Map<string, ItemKind | 'multicoin'>();
  private hiddenBlocks = new Map<string, ItemKind>();
  private multiHits = new Map<string, number>();
  private touch: TouchControls | null = null;
  private playerShots!: Phaser.Physics.Arcade.Group;
  private nextShotAt = 0;
  private stompChain = 0;
  private safeSampleAt = 0;
  private snow: Phaser.GameObjects.Container | null = null;
  private snowCaps: Phaser.GameObjects.Graphics | null = null;

  constructor() { super('Game'); }

  create(data: { respawn?: boolean }): void {
    this.gameTime = 0; this.beams = []; this.platforms = []; this.npcs = []; this.checkpoints = []; this.triggers = []; this.spawners = [];
    this.arenaPlatforms = []; this.arena = null;
    this.blockContents = new Map(BLOCKS_BASE); this.hiddenBlocks = new Map(HIDDEN_BASE); this.multiHits = new Map(); this.boss = null; this.ending = false; this.dying = false; this.hintImages = []; this.flag = null;

    // ---------- background ----------
    this.cameras.main.setBackgroundColor(0x6888fc);
    const mk = (key: string, h: number, y: number, a: number) => this.add.tileSprite(0, y, GAME_WIDTH, h, key).setOrigin(0).setScrollFactor(0).setDepth(-10).setAlpha(a).setTileScale(1);
    this.bg = {
      city: mk('bg_city', 128, GAME_HEIGHT - 96 - 128, 1),
      night: mk('bg_night', GAME_HEIGHT, 0, 0),
      circuit: mk('bg_circuit', GAME_HEIGHT, 0, 0),
      dark: this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0).setOrigin(0).setScrollFactor(0).setDepth(-5),
    };
    for (let i = 0; i < 14; i++) this.add.image(200 + i * 290, 120 + (i % 3) * 50, 'bg_cloud').setScrollFactor(0.4).setDepth(-8).setAlpha(0.9);

    // ---------- tilemap ----------
    const map = this.make.tilemap({ data: LEVEL.tiles, tileWidth: TILE, tileHeight: TILE });
    const ts = map.addTilesetImage('tiles', 'tiles', TILE, TILE, 0, 0)!;
    this.layer = map.createLayer(0, ts, 0, 0)!.setDepth(10);
    this.layer.setCollisionByExclusion([-1]);
    // winter theme pieces (built once, shown/hidden live so the pause-menu toggle works instantly)
    this.snowCaps = addSnowCaps(this, LEVEL.tiles);
    this.snow = addSnowfall(this, 90, 95);
    this.physics.world.setBounds(0, -400, LEVEL.width, LEVEL.height + 800);
    this.physics.world.setBoundsCollision(true, true, false, false);

    // ---------- groups ----------
    this.enemies = this.physics.add.group({ runChildUpdate: false });
    this.projectiles = this.physics.add.group({ classType: Projectile, maxSize: 140, runChildUpdate: false, allowGravity: false });
    this.items = this.physics.add.group({ runChildUpdate: false });
    this.platformGroup = this.physics.add.group({ allowGravity: false, immovable: true });
    this.walls = this.physics.add.staticGroup();
    this.playerShots = this.physics.add.group({ classType: Projectile, maxSize: 12, runChildUpdate: false, allowGravity: false });
    this.nextShotAt = 0; this.stompChain = 0;
    this.beamGfx = this.add.graphics().setDepth(19);

    // ---------- player ----------
    const cp = data.respawn && session.checkpoint ? session.checkpoint : null;
    const safe = data.respawn ? session.lastSafe : null; // respawn where you died
    const sx = safe ? safe.x : cp ? cp.x : LEVEL.spawn.col * TILE + 16;
    const sy = safe ? safe.y : cp ? cp.y : (LEVEL.spawn.row + 1) * TILE;
    this.player = new Player(this, sx, sy, session.character);
    if (data.respawn) this.player.invulnerableUntil = 2000; // brief protection after respawn
    this.safeSampleAt = 0;
    this.player.onHeadBump = (x, y) => this.headBump(x, y);

    Enemy.mul = session.world === 2 ? 1.3 : 1;
    this.buildObjects();
    if (session.world === 2) this.addRemixEnemies();

    // ---------- colliders ----------
    this.physics.add.collider(this.player, this.layer);
    this.physics.add.collider(this.player, this.walls);
    this.physics.add.collider(this.enemies, this.layer, undefined, (e) => (e as Enemy).collidesTiles, this);
    this.physics.add.collider(this.items, this.layer);
    this.physics.add.collider(this.player, this.platformGroup, undefined, (_p, pl) => (pl as Platform).body.enable && !this.player.isDead, this);
    this.physics.add.collider(this.enemies, this.platformGroup, undefined, (e) => (e as Enemy).collidesTiles, this);
    this.physics.add.collider(this.projectiles, this.layer, (pr) => this.projectileHitWall(pr as Projectile), (pr) => (pr as Projectile).collideTiles && (pr as Projectile).active, this);
    this.physics.add.overlap(this.player, this.enemies, (_p, e) => this.playerVsEnemy(e as Enemy), undefined, this);
    this.physics.add.overlap(this.player, this.projectiles, (_p, pr) => this.playerVsProjectile(pr as Projectile), (_p, pr) => (pr as Projectile).active, this);
    this.physics.add.overlap(this.player, this.items, (_p, it) => this.collect(it as Collectible), undefined, this);
    // player power shots
    this.physics.add.collider(this.playerShots, this.layer, (sh) => this.shotHitWall(sh as Projectile), (sh) => (sh as Projectile).active, this);
    this.physics.add.overlap(this.playerShots, this.enemies, (sh, e) => this.shotVsEnemy(sh as Projectile, e as Enemy), (sh) => (sh as Projectile).active, this);
    this.physics.add.overlap(this.playerShots, this.projectiles, (sh, pr) => this.shotVsProjectile(sh as Projectile, pr as Projectile), (sh, pr) => (sh as Projectile).active && (pr as Projectile).active, this);

    // ---------- camera ----------
    const cam = this.cameras.main;
    cam.setBounds(0, 0, LEVEL.width, LEVEL.height);
    cam.startFollow(this.player, true, 0.12, 0.05, -140, 40);
    cam.setDeadzone(64, 160);
    cam.setRoundPixels(true);
    cam.fadeIn(300);

    // ---------- input ----------
    const kb = this.input.keyboard!;
    this.keys = kb.addKeys('LEFT,RIGHT,UP,DOWN,SPACE,SHIFT,X,Z,ESC,ENTER,F1,OPEN_BRACKET,CLOSED_BRACKET,SEMICOLON,QUOTES,COMMA,PERIOD,M,MINUS,PLUS') as Record<string, Phaser.Input.Keyboard.Key>;
    kb.addCapture('LEFT,RIGHT,UP,DOWN,SPACE,SHIFT,ENTER,X,Z');
    if (import.meta.env.DEV) this.keys.F1.on('down', () => this.toggleDebug()); // dev builds only
    this.keys.M.on('down', () => Audio$.toggleMute());
    this.keys.MINUS.on('down', () => Audio$.setVolume(Audio$.volume - 0.1));
    this.keys.PLUS.on('down', () => Audio$.setVolume(Audio$.volume + 0.1));
    this.events.on('resume', () => { kb.resetKeys(); });

    // ---------- UI ----------
    this.hud = new HUD(this, CHARACTERS[session.character].name);
    this.dialogue = new DialogueSystem(this, session.character);
    this.touch = IS_TOUCH ? new TouchControls(this) : null;
    const offPad = Pad.onChange(on => {
      this.hud.showBanner(on ? 'CONTROLLER CONNECTED' : 'CONTROLLER DISCONNECTED', 1600, on ? 0x58d854 : 0xfc7460);
      if (on) this.floatText(this.player.x, this.player.y - 90, 'A JUMP  X POWER  B ABILITY  START PAUSE', 0xffffff);
    });
    this.events.once('shutdown', offPad);
    // tap anywhere (not on a control) advances boss-intro dialogue on phones
    this.input.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
      if (this.dialogue.isBlocking && !(this.touch && this.touch.isOnControl(ptr.x, ptr.y))) this.dialogue.advance();
    });

    // ---------- events ----------
    this.events.on('debug-pulse', this.onDebugPulse, this);
    this.events.on('boss-defeated', this.onBossDefeated, this);
    this.physics.world.on('worldbounds', () => { /* side walls only */ });
    this.events.once('shutdown', () => {
      this.events.off('debug-pulse', this.onDebugPulse, this);
      this.events.off('boss-defeated', this.onBossDefeated, this);
      this.dialogue.clear();
    });

    // after Layoff, respawns happen in the HQ
    if (cp?.id === 'cp_hq' && !safe) this.zone = LEVEL.zones[6];
    this.updateZone(true);
    if (session.world === 2) this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x300050, 0.16).setOrigin(0).setScrollFactor(0).setDepth(90); // overtime night tint
    if (!data.respawn) this.hud.showBanner(session.world === 2 ? 'WORLD 1-2: OVERTIME REMIX' : 'WORLD 1-1: THE OFFICE SURVIVAL RUN', 2200, 0xfcd848);
    else if (session.stuckDeaths >= 3 && session.stuckZone === this.zone.stage) this.hud.showBanner(IS_TOUCH ? 'STUCK? TAP II  >  SKIP THIS STAGE' : 'STUCK? ESC  >  SKIP THIS STAGE', 3000, 0xfcd848);
    else this.hud.showBanner(`LIVES x${session.lives}`, 1200);
  }

  // =====================================================================
  // Level construction
  // =====================================================================
  private buildObjects(): void {
    const px = (c: number) => c * TILE + TILE / 2;
    const bottom = (r: number) => (r + 1) * TILE;
    for (const o of objects) {
      const x = px(o.col), y = bottom(o.row), p = o.props ?? {};
      switch (o.type) {
        case 'decor': this.add.image(x, y, p.key).setOrigin(0.5, 1).setDepth(p.depth ?? 2); break;
        case 'trigger': this.triggers.push({ col: o.col, id: p.id }); break;
        case 'item': this.spawnItem(p.kind, x, o.row * TILE + 16, false); break;
        case 'bug': new Bug(this, x, y); break;
        case 'paper': new PaperRoll(this, x, y); break;
        case 'manager': new ManagerEnemy(this, x, y, px(p.from), px(p.to), p.throwMs); break;
        case 'merge': new MergeConflict(this, x, y, p.period, p.offset); break;
        case 'proderr': new ProductionError(this, x, y, p.period, p.offset); break;
        case 'turret': new Turret(this, x, y, p.dir, p.period); break;
        case 'fallfile': new FallingFile(this, x, y); break;
        case 'clock': new ClockHazard(this, x, y, p.dy, p.speed); break;
        case 'clone': new CloneBot(this, x, y, p.variant); break;
        case 'laserGate': new LaserGate(this, x, y, p.period, p.offset); break;
        case 'taskSpawner': this.spawners.push({ from: p.from, to: p.to, rows: p.rows, interval: p.interval, next: 0, key: 'taskdoc', i: 0 }); break;
        case 'notifSpawner': this.spawners.push({ from: p.from, to: p.to, rows: p.rows, interval: p.interval, next: 0, key: 'notif', i: 0 }); break;
        case 'movePlat': this.addPlatform(new MovingPlatform(this, x + 32, o.row * TILE, p.dx ?? 0, p.dy ?? 0, p.speed, p.key)); break;
        case 'glitchPlat': this.addPlatform(new GlitchPlatform(this, x + 32, o.row * TILE, p.on, p.off, p.offset)); break;
        case 'crumble': this.addPlatform(new CrumblePlatform(this, x + 16, o.row * TILE)); break;
        case 'npc': {
          const n = new NPC(this, x, y, p.who, p.trigger, p.reward); this.npcs.push(n);
          this.physics.add.overlap(this.player, n, () => this.talkNpc(n));
          break;
        }
        case 'checkpoint': {
          const s = this.add.sprite(x, y, 'checkpoint', session.checkpoint?.id === p.id ? 1 : 0).setOrigin(0.5, 1).setDepth(9);
          this.checkpoints.push({ id: p.id, sprite: s });
          const z = this.add.zone(x, y - 48, 40, 96); this.physics.add.existing(z, true);
          this.physics.add.overlap(this.player, z, () => this.touchCheckpoint(p.id, x, y, s));
          break;
        }
        case 'flag': {
          this.add.image(x, y, 'flagpole').setOrigin(0.5, 1).setDepth(9);
          this.flag = this.add.image(x - 22, y - 140, 'flag').setOrigin(0.5, 0.5).setDepth(9);
          this.flagZone = this.add.zone(x, y - 80, 24, 160); this.physics.add.existing(this.flagZone, true);
          this.physics.add.overlap(this.player, this.flagZone, () => this.reachFlag(x, y));
          break;
        }
      }
    }
  }
  private addPlatform(p: Platform): void {
    this.platforms.push(p); this.platformGroup.add(p);
    p.body.setAllowGravity(false).setImmovable(true);
    p.body.checkCollision.down = false; p.body.checkCollision.left = false; p.body.checkCollision.right = false;
  }

  // =====================================================================
  // IGame services
  // =====================================================================
  isSolidAt(x: number, y: number): boolean {
    const t = this.layer.getTileAtWorldXY(x, y);
    return !!t && t.index >= 0 && t.collides;
  }
  sfx(name: Sfx): void { Audio$.sfx(name); }
  shake(ms = 150, intensity = 0.005): void { this.cameras.main.shake(ms, intensity); }
  addScore(base: number, x: number, y: number): void {
    const pts = session.addScore(base, this.gameTime);
    this.floatText(x, y, String(pts), pts > base ? 0xf878f8 : 0xffffff);
  }
  floatText(x: number, y: number, text: string, color = 0xffffff): void {
    const t = ptext(this, x, y, text, 1, color, 0.5).setDepth(60);
    this.tweens.add({ targets: t, y: y - 40, alpha: 0, duration: 900, onComplete: () => t.destroy() });
  }
  puff(x: number, y: number, key = 'dust', count = 3): void {
    if (key === 'explosion') {
      const s = this.add.sprite(x, y, 'explosion', 0).setDepth(45).setScale(2);
      if (!this.anims.exists('explode')) this.anims.create({ key: 'explode', frames: this.anims.generateFrameNumbers('explosion', { frames: [0, 1, 2, 3] }), frameRate: 14 });
      s.play('explode'); s.once('animationcomplete', () => s.destroy());
      return;
    }
    for (let i = 0; i < count; i++) {
      const s = this.add.image(x, y - 4, key, 0).setDepth(25);
      const dx = (i - (count - 1) / 2) * 14 + Phaser.Math.Between(-4, 4);
      this.tweens.add({ targets: s, x: x + dx, y: y - 10 - Math.random() * 12, alpha: 0, duration: 350, onComplete: () => s.destroy() });
    }
  }
  fireProjectile(key: string, x: number, y: number, vx: number, vy: number, opts: ProjectileOpts = {}): Phaser.Physics.Arcade.Image | null {
    const p = this.projectiles.get(x, y, key) as Projectile | null;
    if (!p) return null;
    return p.fire(key, x, y, vx, vy, this.gameTime, opts);
  }
  isDebugActiveNear(x: number, y: number): boolean {
    const p = this.player; if (!p) return false;
    const d = Phaser.Math.Distance.Between(p.x, p.y - 20, x, y);
    if (p.ability instanceof DebugMode && p.ability.isActive(this.gameTime) && d < p.ability.radius) return true;
    return this.gameTime < p.debugAuraUntil && d < 220;
  }
  spawnItem(kind: string, x: number, y: number, pop = false): void {
    const it = new Collectible(this, x, y, kind as ItemKind, true);
    this.items.add(it); it.body.setAllowGravity(false);
    if (pop) { it.y += 16; this.tweens.add({ targets: it, y: y - 8, duration: 300, ease: 'Back.out' }); }
  }

  // ---------------- boss services ----------------
  addBeam(x: number, y: number, w: number, h: number, warnMs: number, activeMs: number, owner: BossBase): void {
    this.beams.push({ x, y, w, h, warnUntil: this.gameTime + warnMs, endAt: this.gameTime + warnMs + activeMs, owner });
  }
  clearBeams(owner: BossBase): void { this.beams = this.beams.filter(b => b.owner !== owner); }
  marker(x: number, ms: number): void {
    const m = this.add.image(x, GROUND_ROW * TILE - 12, 'warnsign').setDepth(30);
    this.tweens.add({ targets: m, alpha: 0.2, duration: 100, yoyo: true, repeat: Math.max(1, Math.floor(ms / 200)), onComplete: () => m.destroy() });
  }
  setBossHealth(name: string, hp: number, max: number, phase?: string): void { this.hud.setBoss(name, hp, max, phase); }
  triggerDialogue(id: string): void { this.dialogue.play(id); }

  // =====================================================================
  // Main loop
  // =====================================================================
  update(_time: number, delta: number): void {
    const k = this.keys; const t = this.touch;
    t?.update();
    if ((Phaser.Input.Keyboard.JustDown(k.ESC) || t?.justDown('pause')) && !this.ending && !this.dying) { this.openPause(); return; }

    // blocking dialogue: gameplay frozen (boss intro)
    if (this.dialogue.isBlocking) {
      if (Phaser.Input.Keyboard.JustDown(k.ENTER) || Phaser.Input.Keyboard.JustDown(k.SPACE) || t?.justDown('jump')) this.dialogue.advance();
      this.dialogue.update(delta);
      return;
    }
    this.gameTime += delta;
    const now = this.gameTime;

    const p = this.player;
    p.input$ = {
      left: k.LEFT.isDown || !!t?.isDown('left'), right: k.RIGHT.isDown || !!t?.isDown('right'),
      jumpDown: Phaser.Input.Keyboard.JustDown(k.SPACE) || Phaser.Input.Keyboard.JustDown(k.UP) || !!t?.justDown('jump'),
      jumpHeld: k.SPACE.isDown || k.UP.isDown || !!t?.isDown('jump'),
      abilityDown: Phaser.Input.Keyboard.JustDown(k.SHIFT) || !!t?.justDown('ability'),
    };
    p.update(now, delta);
    const powerDown = Phaser.Input.Keyboard.JustDown(k.X) || Phaser.Input.Keyboard.JustDown(k.Z) || !!t?.justDown('power');
    if (powerDown) this.firePlayerShot();
    if (p.grounded) this.stompChain = 0;
    this.recordSafeSpot(now);
    this.dialogue.update(delta);

    this.enemies.getChildren().forEach(e => { const en = e as Enemy; if (en.active) { en.tick(now, delta); en.preDestroyCheck(LEVEL.height); this.noticePlayer(en); } });
    this.platforms.forEach(pl => pl.tick(now));
    this.arenaPlatforms.forEach(pl => pl.tick(now));
    this.boss?.active && this.boss.tick(now);
    this.updateProjectiles(now);
    this.updateBeams(now);
    this.updateSpawners(now);
    this.checkHiddenBlocks();
    this.updateZone(false);
    this.checkTriggers();
    this.updateBackground();

    // pit death
    if (!p.isDead && p.y > LEVEL.height + 20) this.pitDeath();
    if (p.isDead && !this.dying) this.dying = true;

    this.hud.update(session, this.zone.label, p, now);
    if (this.debugText) this.updateDebug();
  }

  private updateProjectiles(now: number): void {
    const cam = this.cameras.main;
    this.projectiles.getChildren().forEach(o => {
      const pr = o as Projectile;
      if (!pr.active) return;
      if (pr.spin) pr.angle += pr.spin * (1 / 60);
      if (now > pr.dieAt || pr.y > LEVEL.height + 50 || pr.x < cam.scrollX - 200 || pr.x > cam.scrollX + GAME_WIDTH + 200) pr.kill();
    });
    this.playerShots.getChildren().forEach(o => {
      const sh = o as Projectile;
      if (!sh.active) return;
      if (sh.spin) sh.angle += sh.spin * (1 / 60);
      if (now > sh.dieAt || sh.y > LEVEL.height + 50 || sh.x < cam.scrollX - 60 || sh.x > cam.scrollX + GAME_WIDTH + 60) sh.kill();
    });
  }
  private updateBeams(now: number): void {
    const g = this.beamGfx; g.clear();
    const pb = this.player.body;
    this.beams = this.beams.filter(b => now < b.endAt);
    for (const b of this.beams) {
      if (now < b.warnUntil) {
        const on = Math.floor(now / 90) % 2 === 0;
        g.lineStyle(2, 0xff3030, on ? 0.9 : 0.3).strokeRect(b.x, b.y, b.w, b.h);
        g.fillStyle(0xff3030, 0.12).fillRect(b.x, b.y, b.w, b.h);
      } else {
        g.fillStyle(0xff2020, 0.85).fillRect(b.x, b.y, b.w, b.h);
        g.fillStyle(0xffffff, 0.95).fillRect(b.x + (b.w > b.h ? 0 : b.w * 0.3), b.y + (b.w > b.h ? b.h * 0.3 : 0), b.w > b.h ? b.w : b.w * 0.4, b.w > b.h ? b.h * 0.4 : b.h);
        if (pb.right > b.x && pb.left < b.x + b.w && pb.bottom > b.y && pb.top < b.y + b.h) this.hurtPlayer(b.x + b.w / 2);
      }
    }
  }
  private updateSpawners(now: number): void {
    const col = this.player.x / TILE;
    for (const s of this.spawners) {
      if (col < s.from - 6 || col > s.to || now < s.next) continue;
      const alive = this.enemies.getChildren().filter(e => e instanceof Flyer && e.active).length;
      if (alive >= 4) continue;
      s.next = now + s.interval;
      const row = s.rows[s.i++ % s.rows.length];
      const cam = this.cameras.main;
      new Flyer(this, cam.scrollX + GAME_WIDTH + 30, (row + 1) * TILE - 6, s.key, s.key === 'notif' ? 200 : 150);
    }
  }

  // =====================================================================
  // Combat
  // =====================================================================
  private isStomp(top: number): boolean {
    const pb = this.player.body;
    return pb.velocity.y > 0 && pb.prev.y + pb.height <= top + 14;
  }
  private playerVsEnemy(e: Enemy): void {
    const p = this.player; const now = this.gameTime;
    if (p.isDead || !e.alive || this.ending) return;
    if (e.disabled()) {
      // frozen technical enemies can be cleared by touch (Debug Mode)
      if (e.stompable) { e.defeat('stomp'); this.sfx('stomp'); }
      return;
    }
    if (!e.harmful()) return;
    if (p.hasStar(now)) { if (e.stompable) { e.defeat('star'); this.sfx('stomp'); } return; }
    if (e.stompable && this.isStomp(e.body.top)) { e.onStomp(); p.bounce(); this.sfx('stomp'); this.stompCombo(e.x, e.y - 60); return; }
    this.hurtPlayer(e.x);
  }
  private playerVsProjectile(pr: Projectile): void {
    const p = this.player;
    if (p.isDead || this.ending) return;
    if (pr.technical && this.isDebugActiveNear(pr.x, pr.y)) { this.puff(pr.x, pr.y, 'spark', 3); pr.kill(); return; }
    if (p.hasStar(this.gameTime)) { this.puff(pr.x, pr.y, 'spark', 3); pr.kill(); return; }
    if (pr.stompable && this.isStomp(pr.body.top)) { pr.kill(); p.bounce(); this.sfx('stomp'); this.addScore(100, pr.x, pr.y); return; }
    if (this.hurtPlayer(pr.x)) pr.kill();
  }
  private projectileHitWall(pr: Projectile): void { this.puff(pr.x, pr.y, 'spark', 2); pr.kill(); }

  /** Lose one life with knockback + i-frames; at 0 lives the hero dies (spec §8). */
  hurtPlayer(fromX: number): boolean {
    const p = this.player;
    if (!p.hurt(this.gameTime, fromX)) return false;
    this.sfx('hurt'); this.shake(120, 0.006);
    if (p.shieldHits > 0) { p.shieldHits--; this.floatText(p.x, p.y - 60, p.shieldHits ? 'SHIELD x' + p.shieldHits : 'SHIELD BROKEN', 0x3cbcfc); return true; }
    const left = session.loseLife();
    if (left <= 0) { this.killPlayer(); return true; }
    this.floatText(p.x, p.y - 60, '-1 LIFE', 0xfc7460);
    return true;
  }
  /** Enemies react the first time they see you: a "!" pop and a little startled jump. */
  private noticePlayer(e: Enemy): void {
    if (e.alerted || !e.alive || !e.stompable || !e.collidesTiles) return;
    const p = this.player;
    if (p.isDead || Math.abs(p.x - e.x) > 280 || Math.abs(p.y - e.y) > 120) return;
    e.alerted = true;
    const mark = ptext(this, e.x, e.y - e.displayHeight - 14, '!', 2, 0xfc7460, 0.5).setDepth(40);
    this.tweens.add({ targets: mark, y: mark.y - 18, alpha: 0, duration: 650, ease: 'Quad.easeOut', onComplete: () => mark.destroy() });
    if (e.body.blocked.down) e.body.setVelocityY(-190);
  }

  /** WORLD 1-2: extra enemies on solid ground outside boss arenas. */
  private addRemixEnemies(): void {
    const ground = (c: number) => (LEVEL.tiles[GROUND_ROW]?.[c] ?? -1) >= 0 && (LEVEL.tiles[GROUND_ROW - 1]?.[c] ?? -1) < 0 && (LEVEL.tiles[GROUND_ROW - 2]?.[c] ?? -1) < 0;
    const inArena = (c: number) => LEVEL.arenas.some(a => c >= a.triggerCol - 3 && c < a.to + 1);
    const spots: [number, 'bug' | 'paper'][] = [[18, 'bug'], [26, 'paper'], [40, 'bug'], [56, 'bug'], [71, 'bug'], [91, 'paper'], [108, 'bug'], [124, 'bug'], [138, 'bug'], [144, 'bug'], [166, 'bug'], [181, 'bug'], [193, 'bug'], [205, 'bug'], [219, 'paper'], [233, 'bug'], [246, 'bug'], [306, 'bug'], [314, 'bug'], [372, 'bug'], [385, 'bug']];
    const spawnCol = session.lastSafe ? session.lastSafe.x / TILE : LEVEL.spawn.col;
    for (const [c, kind] of spots) {
      if (!ground(c) || inArena(c) || Math.abs(c - spawnCol) < 6) continue;
      const x = c * TILE + 16, y = GROUND_ROW * TILE;
      if (kind === 'bug') new Bug(this, x, y); else new PaperRoll(this, x, y);
    }
  }

  /** Pause-menu "SKIP THIS STAGE": move to the start of the next stage (bosses in between count as beaten). */
  skipStage(): void {
    const col = this.player.x / TILE;
    const i = LEVEL.zones.findIndex(z => col >= z.from && col < z.to);
    const next = LEVEL.zones[i + 1];
    let target: number;
    if (!next) { session.defeated.add('ai'); target = 450; }        // final stage -> straight to the exit flag
    else {
      for (const a of LEVEL.arenas) if (a.from < next.from) session.defeated.add(a.id);
      if (next.stage === 'ai-headquarters') target = LEVEL.hqSpawn.col;
      else {
        target = next.from + 1;
        const solid = (c: number) => (LEVEL.tiles[GROUND_ROW]?.[c] ?? -1) >= 0 && (LEVEL.tiles[GROUND_ROW - 1]?.[c] ?? -1) < 0 && (LEVEL.tiles[GROUND_ROW - 2]?.[c] ?? -1) < 0;
        while (target < next.to && !(solid(target) && solid(target - 1) && solid(target + 1))) target++;
      }
    }
    session.lastSafe = { x: target * TILE + 16, y: GROUND_ROW * TILE };
    session.stuckZone = ''; session.stuckDeaths = 0;
    this.scene.restart({ respawn: true });
  }

  /** Remember where the player last stood safely, so a lost life respawns right there. */
  private recordSafeSpot(now: number): void {
    if (now < this.safeSampleAt) return;
    this.safeSampleAt = now + 250;
    const p = this.player, b = p.body;
    if (p.isDead || this.dying || this.arena || !b.blocked.down || now < p.invulnerableUntil) return;
    const col = p.x / TILE;
    // never inside a boss arena: you respawn just before its entrance instead
    if (LEVEL.arenas.some(a => col >= a.triggerCol - 2 && col < a.to)) return;
    // solid tile ground under both feet and one tile on each side (not a pit edge / moving platform)
    const fy = b.bottom + 4;
    if (![b.left - TILE, b.left, b.right, b.right + TILE].every(x => this.isSolidAt(x, fy))) return;
    // no enemy close by
    const near = this.enemies.getChildren().some(o => { const e = o as Enemy; return e.active && e.alive && Math.abs(e.x - p.x) < 140 && Math.abs(e.y - p.y) < 140; });
    if (near) return;
    session.lastSafe = { x: Math.round(p.x), y: Math.round(b.bottom) };
  }
  private pitDeath(): void {
    if (this.dying) return;
    session.loseLife();
    this.killPlayer(true);
  }
  private killPlayer(pit = false): void {
    if (this.dying) return;
    this.dying = true;
    session.noteDeath(this.zone.stage);
    const p = this.player;
    if (pit) { p.die(); p.body.setVelocity(0, 0); p.setVisible(false); } else p.die();
    this.dialogue.clear();
    Audio$.stopMusic(); this.sfx('die');
    this.hud.showBanner(session.isGameOver() ? 'GAME OVER' : 'OUCH!', 1600, 0xfc7460);
    this.time.delayedCall(2300, () => {
      if (session.isGameOver()) this.cameras.main.fadeOut(400, 0, 0, 0, (_c: unknown, t: number) => { if (t >= 1) this.scene.start('GameOver'); });
      else this.cameras.main.fadeOut(300, 0, 0, 0, (_c: unknown, t: number) => { if (t >= 1) this.scene.restart({ respawn: true }); });
    });
  }

  // =====================================================================
  // Blocks & rewards
  // =====================================================================
  private headBump(x: number, y: number): void {
    const cands = [x, x - 9, x + 9];
    for (const cx of cands) {
      const t = this.layer.getTileAtWorldXY(cx, y);
      if (t && t.index >= 0) { this.hitBlock(t); return; }
    }
  }
  /**
   * Hidden blocks are non-solid until the player's head crosses a cell's bottom edge moving up.
   * Tracks the head between frames (Arcade may run several physics steps per frame), so a
   * fast jump can never skip over a hidden block.
   */
  private lastHeadTop = Number.POSITIVE_INFINITY;
  private checkHiddenBlocks(): void {
    const p = this.player; const b = p.body;
    const prevTop = this.lastHeadTop; this.lastHeadTop = b.top;
    if (p.isDead || !(b.top < prevTop) || prevTop - b.top > 200) return;
    // every row whose bottom edge lies in (top, prevTop]
    for (let r = Math.floor(b.top / TILE); (r + 1) * TILE <= prevTop + 1; r++) {
      const edge = (r + 1) * TILE;
      if (edge < b.top) continue;
      for (const cx of [p.x, b.left + 2, b.right - 2]) {
        const c = Math.floor(cx / TILE); const k = `${c},${r}`;
        const kind = this.hiddenBlocks.get(k);
        if (!kind || this.layer.getTileAt(c, r)) continue;
        this.hiddenBlocks.delete(k);
        const t = this.layer.putTileAt(T.USED, c, r); t.setCollision(true);
        b.setVelocityY(0); p.y = edge + PHYSICS.bodyHeight + 1; b.updateFromGameObject();
        this.lastHeadTop = b.top;
        this.bumpTile(t); this.sfx('bump');
        this.spawnItem(kind, c * TILE + 16, r * TILE - 16, true); this.sfx('powerup');
        this.floatText(c * TILE + 16, r * TILE - 40, 'HIDDEN!', 0xb8f818);
        return;
      }
    }
  }
  private bumpTile(t: Phaser.Tilemaps.Tile): void {
    const s = this.add.image(t.pixelX + 16, t.pixelY + 16, 'tileSprites', t.index).setDepth(11);
    t.setVisible(false);
    this.tweens.add({ targets: s, y: s.y - 10, duration: 70, yoyo: true, onComplete: () => { s.destroy(); t.setVisible(true); } });
    // enemies on top of a bumped block are knocked out
    this.enemies.getChildren().forEach(o => {
      const e = o as Enemy;
      if (e.alive && e.stompable && Math.abs(e.body.bottom - t.pixelY) < 6 && e.body.right > t.pixelX && e.body.left < t.pixelX + TILE) e.defeat('star');
    });
  }
  private hitBlock(t: Phaser.Tilemaps.Tile): void {
    const key = `${t.x},${t.y}`;
    const content = this.blockContents.get(key);
    const cx = t.pixelX + 16, cy = t.pixelY;
    if (t.index === T.QUESTION) {
      this.blockContents.delete(key);
      this.layer.putTileAt(T.USED, t.x, t.y).setCollision(true);
      const nt = this.layer.getTileAt(t.x, t.y)!; this.bumpTile(nt);
      this.giveContent(content ?? 'coin', cx, cy);
    } else if (t.index === T.BRICK) {
      if (content === 'multicoin') {
        const n = (this.multiHits.get(key) ?? 0) + 1; this.multiHits.set(key, n);
        this.coinPop(cx, cy); this.bumpTile(t);
        if (n >= 5) { this.blockContents.delete(key); this.layer.putTileAt(T.USED, t.x, t.y).setCollision(true); }
      } else if (content) {
        this.blockContents.delete(key); this.layer.putTileAt(T.USED, t.x, t.y).setCollision(true);
        this.bumpTile(this.layer.getTileAt(t.x, t.y)!); this.giveContent(content, cx, cy);
      } else {
        this.layer.removeTileAt(t.x, t.y);
        this.sfx('break'); this.addScore(50, cx, cy);
        for (let i = 0; i < 4; i++) {
          const d = this.add.image(cx, cy + 16, 'tileSprites', T.BRICK).setScale(0.35).setDepth(30);
          this.tweens.add({ targets: d, x: cx + (i % 2 ? 50 : -50) + Phaser.Math.Between(-10, 10), y: cy + 200, angle: 360, duration: 700, ease: 'Quad.in', onComplete: () => d.destroy() });
        }
        this.bumpTileNeighbourEnemies(t);
      }
    } else this.sfx('bump');
  }
  private bumpTileNeighbourEnemies(t: Phaser.Tilemaps.Tile): void {
    this.enemies.getChildren().forEach(o => { const e = o as Enemy; if (e.alive && e.stompable && Math.abs(e.body.bottom - t.pixelY) < 6 && e.body.right > t.pixelX && e.body.left < t.pixelX + TILE) e.defeat('star'); });
  }
  private giveContent(c: ItemKind | 'multicoin', x: number, y: number): void {
    if (c === 'coin') { this.coinPop(x, y); return; }
    if (c === 'multicoin') { for (let i = 0; i < 5; i++) this.time.delayedCall(i * 90, () => this.coinPop(x, y)); return; }
    this.sfx('powerup');
    this.spawnItem(c, x, y - 16, true);
  }
  private coinPop(x: number, y: number): void {
    const s = this.add.sprite(x, y, 'coin').setDepth(30).play('coin_spin');
    this.tweens.add({ targets: s, y: y - 70, duration: 260, yoyo: true, ease: 'Quad.out', onComplete: () => s.destroy() });
    this.sfx('coin');
    if (session.addCoin()) { this.sfx('oneup'); this.floatText(x, y - 90, '100 SALARY = 1UP!', 0x58d854); }
    this.addScore(100, x, y - 40);
  }
  private collect(it: Collectible): void {
    if (!it.active || this.player.isDead) return;
    const p = this.player, now = this.gameTime, info = ITEM_INFO[it.kind];
    it.destroy();
    switch (it.kind) {
      case 'coin':
        this.sfx('coin');
        if (session.addCoin()) { this.sfx('oneup'); this.floatText(p.x, p.y - 90, '1UP!', 0x58d854); }
        session.addScore(info.points, now);
        this.puff(it.x, it.y, 'spark', 2);
        return;
      case 'coffee':
        p.speedBoostUntil = now + 5000;
        if (p.charId === 'mohit') { p.ability.cooldown.reset(); this.floatText(p.x, p.y - 84, 'COFFEE RUSH READY!', 0xfc9838); }
        this.sfx('coffee'); break;
      case 'token': session.gainLife(); this.sfx('oneup'); break;
      case 'debugtool':
        p.debugAuraUntil = now + 6000;
        if (p.charId === 'shekhar') { p.ability.cooldown.reset(); this.floatText(p.x, p.y - 84, 'BUG FREEZE READY!', 0xb8f818); }
        this.sfx('debug'); break;
      case 'energy': p.starUntil = now + 8000; p.shieldHits = 2; this.sfx('powerup'); break;
      case 'appraisal': session.setMultiplier(2, now + 10000); this.sfx('powerup'); break;
    }
    this.addScore(info.points, it.x, it.y);
    this.floatText(p.x, p.y - 64, info.label, info.color);
  }
  private talkNpc(n: NPC): void {
    if (n.used || this.player.isDead) return;
    n.used = true;
    this.dialogue.play(n.trigger);
    n.play(`${n.who}_special`);
    this.time.delayedCall(600, () => { n.play(`${n.who}_idle`); this.giveContent(n.reward as ItemKind, n.x, n.y - 60); });
  }
  private touchCheckpoint(id: string, x: number, y: number, s: Phaser.GameObjects.Sprite): void {
    if (this.player.isDead) return;
    if (!session.setCheckpoint(id, x, y)) return;
    this.checkpoints.forEach(c => c.sprite.setFrame(c.id === id ? 1 : 0));
    s.setFrame(1); this.sfx('checkpoint');
    this.hud.showBanner('CHECKPOINT!', 1200, 0x58d854);
  }

  // =====================================================================
  // Debug Mode pulse (Shekhar)
  // =====================================================================
  private onDebugPulse(x: number, y: number, radius: number): void {
    // destroy technical projectiles
    this.projectiles.getChildren().forEach(o => {
      const pr = o as Projectile;
      if (pr.active && pr.technical && Phaser.Math.Distance.Between(x, y, pr.x, pr.y) < radius) { this.puff(pr.x, pr.y, 'spark', 3); pr.kill(); }
    });
    // interrupt boss attacks (works in every boss fight)
    if (this.boss?.alive) this.boss.interrupt();
    // reveal hidden blocks
    this.hiddenBlocks.forEach((_v, k) => {
      const [c, r] = k.split(',').map(Number);
      const hx = c * TILE + 16, hy = r * TILE + 16;
      if (Phaser.Math.Distance.Between(x, y, hx, hy) > radius * 1.4) return;
      const img = this.add.image(hx, hy, 'tileSprites', T.HIDDEN_HINT).setDepth(12).setAlpha(0.9);
      this.hintImages.push(img);
      this.tweens.add({ targets: img, alpha: 0, delay: 2600, duration: 400, onComplete: () => img.destroy() });
    });
  }

  // =====================================================================
  // Zones, triggers, arenas
  // =====================================================================
  private updateZone(force: boolean): void {
    const col = this.player.x / TILE;
    const z = LEVEL.zones.find(zz => col >= zz.from && col < zz.to) ?? this.zone;
    if (z !== this.zone || force) {
      const changed = z !== this.zone; this.zone = z;
      if (changed && !force) this.hud.showBanner(z.label, 1500, 0xa4e4fc);
    }
    if (!this.arena && !this.dying && !this.ending) Audio$.playMusic(this.zone.music);
    // arena triggers
    if (!this.arena && !this.player.isDead) {
      for (const a of LEVEL.arenas) if (!session.defeated.has(a.id) && col >= a.triggerCol && col < a.to) this.startArena(a);
    }
  }
  private updateBackground(): void {
    const th = this.zone.theme; const cam = this.cameras.main;
    const winter = Theme.winter;
    this.snow?.setVisible(winter); this.snowCaps?.setVisible(winter);
    const target = Phaser.Display.Color.ValueToColor(Theme.sky(this.zone.bg));
    const c = this.bgColor;
    c.setTo(Phaser.Math.Linear(c.red, target.red, 0.05), Phaser.Math.Linear(c.green, target.green, 0.05), Phaser.Math.Linear(c.blue, target.blue, 0.05));
    cam.setBackgroundColor(c.color);
    const lerpA = (o: Phaser.GameObjects.TileSprite, on: boolean) => o.setAlpha(Phaser.Math.Linear(o.alpha, on ? 1 : 0, 0.05));
    lerpA(this.bg.city, th === 'office'); lerpA(this.bg.night, th === 'night'); lerpA(this.bg.circuit, th === 'tech' || th === 'hq');
    this.bg.city.tilePositionX = cam.scrollX * 0.25;
    this.bg.night.tilePositionX = cam.scrollX * 0.1;
    this.bg.circuit.tilePositionX = cam.scrollX * 0.3; this.bg.circuit.tilePositionY = cam.scrollY * 0.3;
  }
  private checkTriggers(): void {
    const col = this.player.x / TILE;
    for (const t of this.triggers) if (col >= t.col && col < t.col + 8 && session.fireOnce(t.id)) this.dialogue.play(t.id);
  }

  private startArena(a: Arena): void {
    this.arena = a;
    const x0 = a.from * TILE, x1 = (a.to + 1) * TILE, g = GROUND_ROW * TILE;
    const geom = { x0, x1, groundY: g };
    const cam = this.cameras.main;
    cam.setBounds(x0, 0, x1 - x0, LEVEL.height);
    // invisible walls lock the player in until the boss is defeated
    const wall = (x: number) => { const z = this.add.zone(x, LEVEL.height / 2 - 200, 32, LEVEL.height + 400); this.walls.add(z); (z.body as Phaser.Physics.Arcade.StaticBody).updateFromGameObject(); };
    wall(x0 - 16); wall(x1 + 16);
    Audio$.playMusic(a.music);
    this.hud.showBanner(this.zone.label, 1500, 0xfc7460);
    let boss: BossBase;
    if (a.id === 'tushar') boss = new TusharBoss(this, geom);
    else if (a.id === 'layoff') {
      boss = new LayoffBoss(this, geom);
      // platforms stay on the left half, never above the machine's hatch
      [4, 10].forEach(c => this.arenaPlatforms.push(this.addArenaPlat(x0 + c * TILE, 16 * TILE, 'plat_layoff')));
    } else {
      boss = new AIBoss(this, geom);
      [[6, 16], [16, 16], [11, 13]].forEach(([c, r]) => this.arenaPlatforms.push(this.addArenaPlat(x0 + c * TILE, r * TILE, 'plat_hq')));
      (boss as AIBoss).activate();
      this.tweens.add({ targets: this.bg.dark, fillAlpha: 0.45, duration: 800 });
    }
    this.boss = boss;
    this.physics.add.overlap(this.player, boss, () => this.playerVsBoss(boss), undefined, this);
    this.physics.add.overlap(this.playerShots, boss, (_b, sh) => this.shotVsBoss(sh as Projectile, boss), (_b, sh) => (sh as Projectile).active, this);
    this.physics.world.pause();
    this.player.body.setVelocityX(0);
    this.time.delayedCall(a.id === 'ai' ? 900 : 300, () => {
      this.dialogue.play(`${a.id}_intro`, () => {
        this.physics.world.resume();
        boss.begin();
      });
    });
  }
  private addArenaPlat(x: number, y: number, key: string): ArenaPlatform {
    const p = new ArenaPlatform(this, x, y, key);
    this.platformGroup.add(p);
    p.body.setAllowGravity(false).setImmovable(true);
    p.body.checkCollision.down = false; p.body.checkCollision.left = false; p.body.checkCollision.right = false;
    return p;
  }
  private playerVsBoss(boss: BossBase): void {
    const p = this.player;
    if (p.isDead || !boss.alive || this.dialogue.isBlocking) return;
    if (boss instanceof AIBoss) {
      if (boss.vulnerable) { boss.hit(); return; }
      if (boss.contactHarmful()) this.hurtPlayer(boss.x);
      return;
    }
    const stomp = this.isStomp(boss.body.top);
    if (stomp) {
      if (boss.vulnerable && (!(boss instanceof LayoffBoss) || boss.isHatchHit(p.body.prev.y + p.body.height))) boss.hit();
      p.bounce(); this.sfx('stomp');
      return;
    }
    if (boss.contactHarmful()) this.hurtPlayer(boss.x);
  }
  private onBossDefeated(boss: BossBase): void {
    const a = this.arena; if (!a) return;
    session.defeated.add(a.id);
    this.hud.setBoss(null);
    Audio$.stopMusic(); this.sfx('flag');
    this.projectiles.getChildren().forEach(o => (o as Projectile).active && (o as Projectile).kill());
    this.beams = [];
    const unlock = () => {
      this.walls.clear(true, true);
      this.cameras.main.setBounds(0, 0, LEVEL.width, LEVEL.height);
      this.arena = null;
    };
    if (a.id === 'tushar') {
      this.dialogue.play('tushar_defeat');
      this.hud.showBanner('CODE REVIEW PASSED!', 2000, 0x58d854);
      this.time.delayedCall(1500, unlock);
    } else if (a.id === 'layoff') {
      this.dialogue.play('layoff_defeat');
      this.hud.showBanner('LAYOFF AVOIDED!', 2000, 0x58d854);
      this.time.delayedCall(3200, () => this.cameras.main.fadeOut(700, 0, 0, 0, (_c: unknown, t: number) => {
        if (t < 1) return;
        unlock();
        this.arenaPlatforms.forEach(pl => pl.destroy()); this.arenaPlatforms = [];
        boss.destroy(); this.boss = null;
        const x = LEVEL.hqSpawn.col * TILE + 16, y = (LEVEL.hqSpawn.row + 1) * TILE;
        this.player.setPosition(x, y); this.player.body.reset(x, y);
        this.cameras.main.centerOn(x, y);
        this.zone = LEVEL.zones[6];
        this.cameras.main.fadeIn(700);
        this.hud.showBanner('AI HEADQUARTERS', 2000, 0xfc4040);
      }));
    } else {
      this.time.delayedCall(2200, () => this.dialogue.play('ai_defeat', () => {
        this.walls.clear(true, true);
        this.cameras.main.setBounds(0, 0, LEVEL.width, LEVEL.height);
        this.arena = null;
        this.tweens.add({ targets: this.bg.dark, fillAlpha: 0, duration: 800 });
        this.hud.showBanner('HUMANS 1 - AI 0!  REACH THE FLAG!', 2600, 0xfcd848);
      }));
    }
  }

  private reachFlag(x: number, y: number): void {
    if (this.ending || this.player.isDead) return;
    if (!session.defeated.has('ai')) return;
    this.ending = true;
    const p = this.player;
    p.win(); p.body.setAllowGravity(false); p.body.setVelocity(0, 0);
    const height = Math.max(0, y - p.y);
    const bonus = 100 + Math.round(height / 160 * 4900 / 100) * 100;
    this.addScore(Math.min(5000, bonus), x, p.y - 40);
    Audio$.stopMusic(); this.sfx('flag');
    this.tweens.add({ targets: this.flag, y: y - 24, duration: 900 });
    this.tweens.add({ targets: p, x: x - 12, y, duration: 900, onComplete: () => { p.body.setAllowGravity(true); p.play(`${p.charId}_victory`); } });
    this.time.delayedCall(2600, () => this.cameras.main.fadeOut(600, 0, 0, 0, (_c: unknown, t: number) => { if (t >= 1) this.scene.start('Victory'); }));
  }

  // =====================================================================
  // Player power shots (Shekhar: CODE PATCH, Mohit: COFFEE TOSS) + stomp combos
  // =====================================================================
  private firePlayerShot(): void {
    const p = this.player, now = this.gameTime;
    if (p.isDead || this.ending || now < this.nextShotAt || !p.controlsEnabled) return;
    if (this.playerShots.countActive() >= 2) return;
    this.nextShotAt = now + 380;
    const d = p.facing;
    const sh = this.playerShots.get(p.x, p.y - 26, 'shot_patch') as Projectile | null;
    if (!sh) return;
    if (p.charId === 'shekhar') sh.fire('shot_patch', p.x + d * 18, p.y - 28, d * 560, 0, now, { life: 750, bodyScale: 0.9 });
    else { sh.fire('shot_cup', p.x + d * 16, p.y - 30, d * 340 + p.body.velocity.x * 0.3, -260, now, { gravity: true, life: 1600, spin: 720 * d, bounce: 0.65, bodyScale: 0.9 }); }
    this.sfx('shoot');
  }
  private shotHitWall(sh: Projectile): void {
    // coffee cups bounce on floors but break on walls; patches stop on anything solid
    if (sh.texture.key === 'shot_cup' && !sh.body.blocked.left && !sh.body.blocked.right) return;
    this.puff(sh.x, sh.y, 'spark', 2); sh.kill();
  }
  private shotVsEnemy(sh: Projectile, e: Enemy): void {
    if (!e.alive) return;
    if (!e.stompable) { if (e.harmful()) { this.puff(sh.x, sh.y, 'spark', 2); sh.kill(); } return; } // hazards block shots
    if (e.fsm.is('STUNNED')) return;
    e.defeat('star'); this.sfx('stomp'); this.puff(sh.x, sh.y, 'spark', 3); sh.kill();
  }
  private shotVsProjectile(sh: Projectile, pr: Projectile): void { this.puff(pr.x, pr.y, 'spark', 3); pr.kill(); sh.kill(); this.addScore(50, pr.x, pr.y); }
  private shotVsBoss(sh: Projectile, boss: BossBase): void {
    if (!boss.alive) return;
    this.puff(sh.x, sh.y, 'spark', 3); sh.kill();
    if (boss.vulnerable) boss.hit(); else this.sfx('bump');
  }
  private stompCombo(x: number, y: number): void {
    this.stompChain++;
    if (this.stompChain < 2) return;
    if (this.stompChain >= 8) { session.gainLife(); this.sfx('oneup'); this.floatText(x, y, 'COMBO 1UP!', 0x58d854); return; }
    this.addScore(100 * Math.pow(2, this.stompChain - 1), x, y - 20);
    this.floatText(x, y - 40, `COMBO x${this.stompChain}`, 0xfcd848);
  }

  // =====================================================================
  // Pause & debug overlay
  // =====================================================================
  private openPause(): void {
    this.sfx('pause');
    this.scene.launch('Pause');
    this.scene.pause();
  }
  private toggleDebug(): void {
    if (this.debugText) { this.debugText.destroy(); this.debugText = null; this.physics.world.drawDebug = false; this.physics.world.debugGraphic?.clear(); return; }
    this.debugText = ptext(this, 24, 180, '', 1, 0xb8f818).setScrollFactor(0).setDepth(200);
    if (!this.physics.world.debugGraphic) this.physics.world.createDebugGraphic();
    this.physics.world.drawDebug = true;
  }
  private updateDebug(): void {
    const k = this.keys, P = PHYSICS as Record<string, number>;
    const adj = (key: Phaser.Input.Keyboard.Key, prop: string, d: number) => { if (Phaser.Input.Keyboard.JustDown(key)) P[prop] += d; };
    adj(k.OPEN_BRACKET, 'jumpVelocity', 10); adj(k.CLOSED_BRACKET, 'jumpVelocity', -10);
    adj(k.SEMICOLON, 'gravity', -25); adj(k.QUOTES, 'gravity', 25);
    adj(k.COMMA, 'runSpeed', -5); adj(k.PERIOD, 'runSpeed', 5);
    const p = this.player, b = p.body;
    this.debugText!.setText([
      `FPS ${Math.round(this.game.loop.actualFps)}  STATE ${p.pstate}`,
      `POS ${Math.round(p.x)},${Math.round(p.y)}  COL ${Math.floor(p.x / TILE)}`,
      `VEL ${Math.round(b.velocity.x)},${Math.round(b.velocity.y)}  GROUND ${p.grounded ? 'Y' : 'N'}`,
      `[ ] JUMP ${PHYSICS.jumpVelocity}   ; ' GRAV ${PHYSICS.gravity}   , . RUN ${PHYSICS.runSpeed}`,
      `ENEMIES ${this.enemies.countActive()}  PROJ ${this.projectiles.countActive()}  BOSS ${this.boss?.fsm.state ?? '-'}`,
    ].join('\n'));
  }
}
