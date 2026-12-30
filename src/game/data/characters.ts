import type { CharacterId } from '../systems/GameSession';

export interface CharacterConfig {
  id: CharacterId;
  name: string;
  role: string;
  personality: string;
  ability: { name: string; description: string; key: 'debug' | 'coffee' };
  color: number;
}

/** Shared controller, different configuration + ability per hero (spec §4.3). */
export const CHARACTERS: Record<CharacterId, CharacterConfig> = {
  shekhar: {
    id: 'shekhar', name: 'Shekhar', role: 'Developer / Coder', color: 0x3c7cfc,
    personality: 'Technical, sharp, always under deadline pressure.',
    ability: { name: 'DEBUG MODE', key: 'debug', description: 'SHIFT: Freeze bugs, kill projectiles, stabilise glitch platforms, reveal hidden blocks, interrupt boss attacks. 3s, 8s cooldown.' },
  },
  mohit: {
    id: 'mohit', name: 'Mohit', role: 'Jugaadu Developer', color: 0xfc9838,
    personality: 'Funny, carefree, runs on coffee.',
    ability: { name: 'COFFEE RUSH', key: 'coffee', description: 'SHIFT: Drink coffee for +60% speed and much faster acceleration. 4s, 10s cooldown.' },
  },
};
