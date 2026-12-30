import type { CharacterId } from '../systems/GameSession';

export interface CharacterConfig {
  id: CharacterId;
  name: string;
  role: string;
  personality: string;
  ability: { name: string; description: string; key: 'debug' | 'coffee' };
  power: { name: string; description: string };
  color: number;
}

/** Shared controller, different configuration + ability per hero (spec §4.3). */
export const CHARACTERS: Record<CharacterId, CharacterConfig> = {
  shekhar: {
    id: 'shekhar', name: 'Shekhar', role: 'Developer / Coder', color: 0x3c7cfc,
    personality: 'Technical, sharp, always under deadline pressure.',
    ability: { name: 'DEBUG MODE', key: 'debug', description: 'Freezes bugs, clears enemy shots, fixes glitch platforms, reveals hidden blocks, interrupts boss attacks. 8s cooldown.' },
    power: { name: 'CODE PATCH', description: 'Fires a fast straight patch that fixes enemies.' },
  },
  mohit: {
    id: 'mohit', name: 'Mohit', role: 'Jugaadu Developer', color: 0xfc9838,
    personality: 'Funny, carefree, runs on coffee.',
    ability: { name: 'COFFEE RUSH', key: 'coffee', description: 'Drinks coffee: +60% speed and faster acceleration for 4s. 10s cooldown.' },
    power: { name: 'COFFEE TOSS', description: 'Throws a bouncing coffee cup that hits enemies.' },
  },
};
