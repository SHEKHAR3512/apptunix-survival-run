/**
 * Generates every dialogue line as an MP3 using the ElevenLabs text-to-speech API,
 * then writes public/assets/audio/voice-manifest.json so the game plays them.
 *
 *   ELEVENLABS_API_KEY=xxxx npm run voices            # only missing files
 *   ELEVENLABS_API_KEY=xxxx npm run voices -- --force # regenerate everything
 *
 * Voices are ElevenLabs' free "premade" voices. Swap any id below for one from your
 * own Voice Library (https://elevenlabs.io/app/voice-library) if you prefer.
 */
import { mkdirSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { DIALOGUE as DIALOGUES } from '../src/game/data/dialogues';

const KEY = process.env.ELEVENLABS_API_KEY;
if (!KEY) { console.error('Set ELEVENLABS_API_KEY in your environment first.'); process.exit(1); }
const FORCE = process.argv.includes('--force');
const MODEL = process.env.ELEVENLABS_MODEL ?? 'eleven_multilingual_v2'; // handles Hinglish well

// speaker -> premade voice id (all free premade voices)
const VOICES: Record<string, { id: string; stability: number; style: number }> = {
  shekhar: { id: 'TxGEqnHWrfWFTfGW9XjX', stability: 0.45, style: 0.3 },  // Josh - calm, smart
  mohit:   { id: 'ErXwobaYiN019PkySvjV', stability: 0.3,  style: 0.6 },  // Antoni - energetic
  tushar:  { id: 'VR6AewLTigWG4xSOukaG', stability: 0.4,  style: 0.5 },  // Arnold - bossy
  manager: { id: 'pNInz6obpgDQGcFmaJgB', stability: 0.5,  style: 0.4 },  // Adam
  karan:   { id: 'pNInz6obpgDQGcFmaJgB', stability: 0.5,  style: 0.3 },  // Adam
  gani:    { id: 'yoZ06aMxZJJ28mfd3POQ', stability: 0.4,  style: 0.4 },  // Sam
  vibhu:   { id: '2EiwWnXFnvU5JabPnv8n', stability: 0.5,  style: 0.3 },  // Clyde
  ai:      { id: '2EiwWnXFnvU5JabPnv8n', stability: 0.85, style: 0.1 },  // Clyde, flat = robotic
  layoff:  { id: 'VR6AewLTigWG4xSOukaG', stability: 0.8,  style: 0.2 },  // Arnold, cold
};
const FALLBACK = VOICES.karan;

const root = join(dirname(new URL(import.meta.url).pathname), '..', 'public');
let made = 0, skipped = 0, failed = 0;
for (const d of DIALOGUES) {
  const out = join(root, d.audio);
  if (!FORCE && existsSync(out)) { skipped++; continue; }
  const v = VOICES[d.speaker] ?? FALLBACK;
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${v.id}?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'xi-api-key': KEY, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
    body: JSON.stringify({ text: d.text, model_id: MODEL, voice_settings: { stability: v.stability, similarity_boost: 0.75, style: v.style, use_speaker_boost: true } }),
  });
  if (!res.ok) { failed++; console.error(`x ${d.id}: ${res.status} ${await res.text()}`); if (res.status === 401 || res.status === 429) break; continue; }
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, Buffer.from(await res.arrayBuffer()));
  made++; console.log(`ok ${d.id} (${d.speaker}): ${d.text}`);
}

// manifest = every voice file that exists on disk
const available: string[] = [];
const audioDir = join(root, 'assets', 'audio');
if (existsSync(audioDir)) for (const sp of readdirSync(audioDir, { withFileTypes: true })) {
  if (!sp.isDirectory()) continue;
  for (const f of readdirSync(join(audioDir, sp.name))) if (f.endsWith('.mp3')) available.push(`/assets/audio/${sp.name}/${f}`);
}
writeFileSync(join(audioDir, 'voice-manifest.json'), JSON.stringify({ available: available.sort() }, null, 2) + '\n');
console.log(`\ngenerated ${made}, skipped ${skipped}, failed ${failed}; manifest lists ${available.length} files.`);
