/**
 * Dialogue data (spec §11.5). Kept separate from gameplay logic.
 * `audio` paths are the EXPECTED voice-over files. They are only played if listed in
 * public/assets/audio/voice-manifest.json. No voice recordings are bundled yet.
 */
export interface DialogueLine {
  id: string;
  speaker: string;   // key into SPEAKERS
  text: string;
  audio?: string;
  trigger: string;
  character?: 'shekhar' | 'mohit' | 'both';
}

export const SPEAKERS: Record<string, { name: string; portrait: string; frame?: number; color: number }> = {
  shekhar: { name: 'SHEKHAR', portrait: 'shekhar', frame: 0, color: 0x3c7cfc },
  mohit: { name: 'MOHIT', portrait: 'mohit', frame: 0, color: 0xfc9838 },
  manager: { name: 'MANAGER', portrait: 'manager', frame: 0, color: 0xbcbcbc },
  tushar: { name: 'TUSHAR', portrait: 'tushar', frame: 0, color: 0x58d854 },
  karan: { name: 'KARAN SIR', portrait: 'karan', frame: 0, color: 0xa4c4fc },
  gani: { name: 'GANI', portrait: 'gani', frame: 0, color: 0xf878f8 },
  vibhu: { name: 'VIBHU SIR', portrait: 'vibhu', frame: 0, color: 0xd8a050 },
  layoff: { name: 'LAYOFF MACHINE', portrait: 'layoffface', color: 0xd82800 },
  ai: { name: 'A.I.', portrait: 'aiface', color: 0xfc4040 },
};

let n = 0;
const L = (trigger: string, speaker: string, text: string, character: DialogueLine['character'] = 'both'): DialogueLine => {
  const id = `${speaker}_${String(++n).padStart(3, '0')}`;
  return { id, speaker, text, trigger, character, audio: `/assets/audio/${speaker}/${id}.mp3` };
};

export const DIALOGUE: DialogueLine[] = [
  L('stage1_intro', 'mohit', 'Bhai, aaj toh kaafi peaceful lag raha hai.'),
  L('stage1_intro', 'shekhar', 'Zyada khush mat ho. Office hai.'),
  // Supporting characters: neutral, configurable roles (spec §4.5–4.7). No personal traits invented.
  L('npc_karan', 'karan', 'Good morning team! Ye lo, salary coins. Kaam pe dhyaan do!'),
  L('npc_gani', 'gani', 'Bhai, server room se ajeeb awaaz aa rahi hai. Ye coffee le jao.'),
  L('npc_vibhu', 'vibhu', 'Late ho gaya hai. Ye debugging tool kaam aayega.'),

  L('manager_intro', 'manager', 'Team, ek quick update chahiye.'),
  L('manager_intro', 'shekhar', 'Sir, quick update ya complete project?'),
  L('manager_intro', 'manager', 'Bas 5 minute ka kaam hai.'),
  L('manager_intro', 'mohit', 'Ye 5 minute kab khatam honge?'),
  L('manager_task', 'manager', 'Shekhar! Ek chhota sa task hai. EOD tak chahiye.', 'shekhar'),
  L('manager_task', 'shekhar', 'Sir, chhota task hai ya complete application?', 'shekhar'),
  L('manager_task', 'manager', 'Mohit, ek urgent task hai.', 'mohit'),
  L('manager_task', 'mohit', 'Sir, coffee ke baad urgent feel hoga.', 'mohit'),

  L('code_intro', 'shekhar', 'Code toh sahi tha. Production mein kya ho gaya?'),
  L('code_intro', 'mohit', 'Bug ne bhi Friday choose kar liya.'),

  L('deadline_intro', 'manager', 'Deadline extend nahi hogi.'),
  L('deadline_intro', 'shekhar', 'Requirements toh change ho rahi hain.'),
  L('deadline_intro', 'mohit', 'Deadline se pehle meri coffee khatam ho jayegi.'),

  L('tushar_intro', 'tushar', 'Is code mein ek issue hai.'),
  L('tushar_intro', 'shekhar', 'Kaunsa issue, sir?'),
  L('tushar_intro', 'tushar', 'Ek nahi, multiple issues hain.'),
  L('tushar_intro', 'mohit', 'Sir, code review hai ya surprise test?'),
  L('tushar_mid', 'tushar', 'Ye code dobara likhna padega.', 'shekhar'),
  L('tushar_mid', 'shekhar', 'Sir, ye toh abhi likha tha!', 'shekhar'),
  L('tushar_mid', 'tushar', 'Mohit, ye bug fix karo.', 'mohit'),
  L('tushar_mid', 'mohit', 'Bug ko bolo kal aane. Aaj already workload hai.', 'mohit'),
  L('tushar_defeat', 'tushar', 'Theek hai... is baar approve kar deta hoon.'),

  L('layoff_intro', 'layoff', 'Unfortunately, we have decided to restructure.'),
  L('layoff_intro', 'shekhar', 'Sir, mera code abhi production mein bhi nahi gaya!'),
  L('layoff_intro', 'mohit', 'Bhai, appraisal toh de do pehle!'),
  L('layoff_defeat', 'layoff', 'Restructuring... cancel... ho... gayi...'),

  L('hq_intro', 'shekhar', 'Ye AI headquarters hai. Sab kuch yahin se control ho raha hai.', 'shekhar'),
  L('hq_intro', 'mohit', 'Yahan coffee machine bhi nahi hai. Khatarnaak jagah hai.', 'mohit'),

  L('ai_intro', 'ai', 'Welcome, human developers.'),
  L('ai_intro', 'ai', 'Your skills are no longer required.'),
  L('ai_intro', 'ai', 'I can write code faster than you.'),
  L('ai_intro', 'shekhar', 'Code likhna aur production mein chalana alag baat hai.'),
  L('ai_intro', 'mohit', 'Toh pehle coffee bana ke dikha!'),
  L('ai_phase2', 'ai', 'Human developers are inefficient.', 'shekhar'),
  L('ai_phase2', 'shekhar', 'Code generate karna aur production handle karna alag baat hai.', 'shekhar'),
  L('ai_phase2', 'ai', 'I can replace every developer.', 'mohit'),
  L('ai_phase2', 'mohit', 'Achha? Pehle coffee machine operate karke dikha!', 'mohit'),
  L('ai_phase3', 'ai', 'SYSTEM TAKEOVER INITIATED.'),
  L('ai_defeat', 'ai', 'Error... human... developers... required...'),
  L('ai_defeat', 'shekhar', 'Code AI likh sakta hai... lekin developer ki jagah nahi le sakta!', 'shekhar'),
  L('ai_defeat', 'mohit', 'Code AI likh sakta hai... lekin developer ki jagah nahi le sakta!', 'mohit'),
];

/** Triggers that pause gameplay briefly (boss introductions only, spec §10.4). */
export const BLOCKING_TRIGGERS = new Set(['tushar_intro', 'layoff_intro', 'ai_intro', 'ai_defeat']);

export function linesFor(trigger: string, character: 'shekhar' | 'mohit'): DialogueLine[] {
  return DIALOGUE.filter(l => l.trigger === trigger && (!l.character || l.character === 'both' || l.character === character));
}
