import { describe, it, expect } from 'vitest';
import { GameSession } from '../src/game/systems/GameSession';
import { Cooldown } from '../src/game/systems/Cooldown';
import { StateMachine } from '../src/game/systems/StateMachine';

describe('GameSession', () => {
  it('starts with 3 lives and loses/gains', () => {
    const s = new GameSession(); s.newRun('mohit');
    expect(s.lives).toBe(3);
    s.loseLife(); expect(s.lives).toBe(2);
    s.gainLife(); expect(s.lives).toBe(3);
    s.loseLife(); s.loseLife(); s.loseLife(); s.loseLife();
    expect(s.lives).toBe(0); expect(s.isGameOver()).toBe(true);
  });
  it('applies appraisal multiplier only while active', () => {
    const s = new GameSession(); s.newRun('shekhar');
    s.setMultiplier(2, 1000);
    expect(s.addScore(100, 500)).toBe(200);
    expect(s.addScore(100, 1500)).toBe(100);
    expect(s.score).toBe(300);
  });
  it('100 coins grants a life', () => {
    const s = new GameSession(); s.newRun('shekhar');
    let got = false; for (let i = 0; i < 100; i++) got = s.addCoin() || got;
    expect(got).toBe(true); expect(s.lives).toBe(4);
  });
  it('checkpoint snapshot restores defeated bosses and score on retry', () => {
    const s = new GameSession(); s.newRun('shekhar');
    s.addScore(500, 0); s.defeated.add('tushar');
    s.setCheckpoint('cp2', 10, 20);
    s.addScore(900, 0); s.defeated.add('layoff'); s.lives = 0;
    s.retryFromCheckpoint();
    expect(s.lives).toBe(3); expect(s.score).toBe(500);
    expect(s.defeated.has('tushar')).toBe(true); expect(s.defeated.has('layoff')).toBe(false);
  });
  it('fireOnce only fires once', () => {
    const s = new GameSession();
    expect(s.fireOnce('a')).toBe(true); expect(s.fireOnce('a')).toBe(false);
  });
});

describe('Cooldown', () => {
  it('respects cooldown and duration', () => {
    const c = new Cooldown(8000, 3000);
    expect(c.activate(0)).toBe(true);
    expect(c.isActive(2999)).toBe(true);
    expect(c.isActive(3000)).toBe(false);
    expect(c.activate(5000)).toBe(false);
    expect(c.remainingFraction(4000)).toBeCloseTo(0.5);
    expect(c.activate(8000)).toBe(true);
  });
});

describe('StateMachine', () => {
  it('blocks disallowed transitions', () => {
    type S = 'IDLE' | 'RUN' | 'DEAD';
    const fsm = new StateMachine<S>('IDLE', { DEAD: [] });
    expect(fsm.go('RUN')).toBe(true);
    expect(fsm.go('DEAD')).toBe(true);
    expect(fsm.go('IDLE')).toBe(false);
    expect(fsm.go('IDLE', 0, true)).toBe(true);
  });
});
