import { TRACKS, TrackDef } from './music';

type Sfx = 'jump' | 'coin' | 'stomp' | 'bump' | 'break' | 'hurt' | 'die' | 'powerup' | 'oneup' | 'debug' | 'coffee'
  | 'bosshit' | 'explode' | 'charge' | 'warn' | 'checkpoint' | 'flag' | 'move' | 'select' | 'pause' | 'shoot' | 'land' | 'denied' | 'laser';

const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);

/**
 * WebAudio chiptune engine (original music + SFX) and voice-over player.
 * Voice clips play only if listed in public/assets/audio/voice-manifest.json — no fake voice.
 */
class AudioSystemImpl {
  ctx: AudioContext | null = null;
  private master!: GainNode; private musicBus!: GainNode; private sfxBus!: GainNode;
  private noise!: AudioBuffer;
  private trackKey: string | null = null; private track: TrackDef | null = null;
  private step = 0; private nextTime = 0; private timer: number | null = null;
  private voiceEl: HTMLAudioElement | null = null;
  private voiceManifest = new Set<string>();
  volume = 0.6; muted = false; musicVol = 0.5; sfxVol = 0.8;

  constructor() {
    try {
      const v = localStorage.getItem('atx_volume'); if (v !== null) this.volume = Number(v);
      this.muted = localStorage.getItem('atx_muted') === '1';
    } catch { /* storage unavailable */ }
  }

  /** Must be called from a user gesture (keydown) to satisfy autoplay policies. */
  unlock(): void {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as any).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain(); this.master.connect(this.ctx.destination);
      this.musicBus = this.ctx.createGain(); this.musicBus.connect(this.master);
      this.sfxBus = this.ctx.createGain(); this.sfxBus.connect(this.master);
      this.noise = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate);
      const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.applyVolume();
      if (this.trackKey) { const k = this.trackKey; this.trackKey = null; this.playMusic(k); }
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  async loadVoiceManifest(): Promise<void> {
    try {
      const r = await fetch('assets/audio/voice-manifest.json', { cache: 'no-store' });
      if (r.ok) { const j = await r.json(); (j.available ?? []).forEach((p: string) => this.voiceManifest.add(p.replace(/^\//, ''))); }
    } catch { /* no manifest → subtitles only */ }
  }
  hasVoice(path?: string): boolean { return !!path && this.voiceManifest.has(path.replace(/^\//, '')); }
  get voiceCount(): number { return this.voiceManifest.size; }

  private applyVolume(): void {
    if (!this.ctx) return;
    const v = this.muted ? 0 : this.volume;
    this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.02);
    this.musicBus.gain.value = this.musicVol; this.sfxBus.gain.value = this.sfxVol;
    if (this.voiceEl) this.voiceEl.volume = v;
  }
  setVolume(v: number): void { this.volume = Math.max(0, Math.min(1, Math.round(v * 10) / 10)); this.save(); this.applyVolume(); }
  toggleMute(): void { this.muted = !this.muted; this.save(); this.applyVolume(); }
  private save(): void { try { localStorage.setItem('atx_volume', String(this.volume)); localStorage.setItem('atx_muted', this.muted ? '1' : '0'); } catch { /* ignore */ } }

  // ---------------- synthesis ----------------
  private tone(type: OscillatorType, f0: number, t: number, dur: number, vol: number, bus: GainNode, f1?: number): void {
    const c = this.ctx!; const o = c.createOscillator(); const g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t);
    if (f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + 0.02);
  }
  private hit(t: number, dur: number, vol: number, bus: GainNode, hp = 1000): void {
    const c = this.ctx!; const s = c.createBufferSource(); s.buffer = this.noise;
    const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp;
    const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    s.connect(f); f.connect(g); g.connect(bus); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  }

  // ---------------- music ----------------
  playMusic(key: string): void {
    if (this.trackKey === key) return;
    this.trackKey = key; this.track = TRACKS[key] ?? null;
    if (!this.ctx || !this.track) return;
    this.step = 0; this.nextTime = this.ctx.currentTime + 0.06;
    if (this.timer === null) this.timer = window.setInterval(() => this.schedule(), 25);
  }
  stopMusic(): void {
    this.trackKey = null; this.track = null;
    if (this.timer !== null) { clearInterval(this.timer); this.timer = null; }
  }
  get currentTrack(): string | null { return this.trackKey; }

  private schedule(): void {
    if (!this.ctx || !this.track) return;
    const tr = this.track; const dt = 60 / tr.bpm / 4;
    while (this.nextTime < this.ctx.currentTime + 0.12) {
      this.playStep(tr, this.step, this.nextTime, dt);
      this.step = (this.step + 1) % (tr.prog.length * 16);
      this.nextTime += dt;
    }
  }
  private deg(tr: TrackDef, d: number): number {
    const n = tr.scale.length; const o = Math.floor(d / n); const i = ((d % n) + n) % n;
    return tr.root + tr.scale[i] + o * 12;
  }
  private playStep(tr: TrackDef, step: number, t: number, dt: number): void {
    const bar = Math.floor(step / 16), s = step % 16; const chord = tr.prog[bar];
    const motif = tr.motifs[bar % tr.motifs.length]; const m = motif[s];
    if (typeof m === 'number') {
      let len = 1; while (s + len < 16 && motif[s + len] === '-') len++;
      this.tone('square', midi(this.deg(tr, chord + m) + 12), t, dt * len * 0.95, 0.07 * (tr.leadVol ?? 1), this.musicBus);
    }
    const root = this.deg(tr, chord) - 12;
    switch (tr.bass) {
      case 'pulse': if (s % 2 === 0) this.tone('triangle', midi(root), t, dt * 1.6, 0.22, this.musicBus); break;
      case 'octave': if (s % 2 === 0) this.tone('triangle', midi(root + (s % 4 === 2 ? 12 : 0)), t, dt * 1.6, 0.22, this.musicBus); break;
      case 'walk': if (s % 4 === 0) this.tone('triangle', midi(this.deg(tr, chord + [0, 2, 4, 2][s / 4]) - 12), t, dt * 3.5, 0.22, this.musicBus); break;
      case 'drone': if (s % 8 === 0) this.tone('triangle', midi(root), t, dt * 7.5, 0.24, this.musicBus); break;
    }
    if (tr.arp && s % 2 === 1) this.tone('square', midi(this.deg(tr, chord + [0, 2, 4, 7][(s >> 1) % 4]) + 12), t, dt * 0.8, 0.025, this.musicBus);
    const d = tr.drums[s];
    if (d === 'k') this.tone('sine', 150, t, 0.12, 0.35, this.musicBus, 40);
    else if (d === 's') this.hit(t, 0.1, 0.12, this.musicBus, 1500);
    else if (d === 'h') this.hit(t, 0.03, 0.05, this.musicBus, 6000);
  }

  // ---------------- sfx ----------------
  sfx(name: Sfx): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, b = this.sfxBus;
    switch (name) {
      case 'jump': this.tone('square', 260, t, 0.16, 0.12, b, 620); break;
      case 'land': this.hit(t, 0.04, 0.05, b, 300); break;
      case 'coin': this.tone('square', 988, t, 0.06, 0.1, b); this.tone('square', 1319, t + 0.06, 0.22, 0.1, b); break;
      case 'stomp': this.tone('square', 400, t, 0.1, 0.14, b, 120); this.hit(t, 0.05, 0.1, b); break;
      case 'bump': this.tone('triangle', 140, t, 0.08, 0.3, b, 90); break;
      case 'break': this.hit(t, 0.25, 0.2, b, 400); this.tone('square', 200, t, 0.1, 0.08, b, 60); break;
      case 'hurt': this.tone('square', 600, t, 0.25, 0.14, b, 120); break;
      case 'die': [784, 659, 523, 392, 330, 262].forEach((f, i) => this.tone('square', f, t + i * 0.11, 0.1, 0.12, b)); break;
      case 'powerup': [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone('square', f, t + i * 0.05, 0.08, 0.09, b)); break;
      case 'oneup': [659, 784, 1319, 1047, 1175, 1568].forEach((f, i) => this.tone('square', f, t + i * 0.08, 0.09, 0.09, b)); break;
      case 'debug': for (let i = 0; i < 8; i++) this.tone('square', 300 + ((i * 377) % 900), t + i * 0.03, 0.04, 0.08, b); this.tone('triangle', 200, t, 0.4, 0.2, b, 900); break;
      case 'coffee': this.hit(t, 0.25, 0.08, b, 2500); [392, 523, 659, 784].forEach((f, i) => this.tone('square', f, t + 0.2 + i * 0.05, 0.08, 0.09, b)); break;
      case 'bosshit': this.tone('square', 220, t, 0.3, 0.18, b, 55); this.hit(t, 0.2, 0.15, b, 200); break;
      case 'explode': this.hit(t, 1.2, 0.35, b, 60); this.tone('sawtooth', 120, t, 1.0, 0.12, b, 30); break;
      case 'charge': this.tone('sawtooth', 120, t, 0.6, 0.06, b, 900); break;
      case 'warn': this.tone('square', 880, t, 0.08, 0.08, b); this.tone('square', 880, t + 0.14, 0.08, 0.08, b); break;
      case 'checkpoint': [523, 784, 1047].forEach((f, i) => this.tone('square', f, t + i * 0.09, 0.12, 0.1, b)); break;
      case 'flag': for (let i = 0; i < 10; i++) this.tone('square', 400 + i * 80, t + i * 0.05, 0.06, 0.08, b); break;
      case 'move': this.tone('square', 660, t, 0.04, 0.06, b); break;
      case 'select': this.tone('square', 880, t, 0.05, 0.08, b); this.tone('square', 1320, t + 0.05, 0.1, 0.08, b); break;
      case 'pause': this.tone('square', 1047, t, 0.06, 0.08, b); this.tone('square', 784, t + 0.08, 0.06, 0.08, b); break;
      case 'shoot': this.tone('square', 900, t, 0.08, 0.06, b, 300); break;
      case 'laser': this.tone('sawtooth', 1400, t, 0.5, 0.07, b, 200); this.hit(t, 0.4, 0.06, b, 3000); break;
      case 'denied': this.tone('square', 150, t, 0.1, 0.1, b); break;
    }
  }

  // ---------------- voice ----------------
  /** Plays a voice clip if (and only if) it exists in the manifest. Stops any previous line. */
  playVoice(path?: string): boolean {
    this.stopVoice();
    if (!this.hasVoice(path)) return false;
    const el = new Audio(path!.replace(/^\//, ''));
    el.volume = this.muted ? 0 : this.volume;
    el.play().catch(() => { /* blocked or missing */ });
    this.voiceEl = el;
    return true;
  }
  stopVoice(): void { if (this.voiceEl) { this.voiceEl.pause(); this.voiceEl = null; } }
}

export const Audio$ = new AudioSystemImpl();
export type { Sfx };
