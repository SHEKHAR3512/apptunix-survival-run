// Prints VOICE_ASSETS.md from the dialogue data: every expected voice file, its speaker and line.
import { DIALOGUE, SPEAKERS } from '../src/game/data/dialogues';
const rows = DIALOGUE.map(l => `| \`public${l.audio}\` | ${SPEAKERS[l.speaker].name} | ${l.character} | ${l.trigger} | ${l.text.replace(/\|/g, '/')} |`);
console.log(`# Voice-over assets

**Status: no voice recordings exist yet.** The game shows Hinglish subtitles for every line and plays a clip only when it is listed in \`public/assets/audio/voice-manifest.json\`. Nothing here is synthesized or faked.

## How to add recordings
1. Record each line below (natural Indian Hindi delivery, see voice profiles in the GDD §11.3), export as **.ogg** (or .mp3, then change the extension in \`src/game/data/dialogues.ts\`).
2. Save it at the exact path in the first column.
3. Add the path to \`public/assets/audio/voice-manifest.json\`, e.g. \`{ "available": ["/assets/audio/mohit/mohit_001.ogg"] }\`.
4. Reload. The dialogue box shows a VOICE tag when a clip plays; lines never overlap (a new line stops the previous clip).

Regenerate this file with \`npm run voice-list\`.

| Expected file | Speaker | Character filter | Trigger | Line |
|---|---|---|---|---|
${rows.join('\n')}

Total lines: ${DIALOGUE.length}`);
