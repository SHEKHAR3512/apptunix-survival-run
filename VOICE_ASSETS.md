# Voice-over assets

**Status: no voice recordings exist yet.** The game shows Hinglish subtitles for every line and plays a clip only when it is listed in `public/assets/audio/voice-manifest.json`. Nothing here is synthesized or faked.

## How to add recordings
1. Record each line below (natural Indian Hindi delivery, see voice profiles in the GDD §11.3), export as **.ogg** (or .mp3, then change the extension in `src/game/data/dialogues.ts`).
2. Save it at the exact path in the first column.
3. Add the path to `public/assets/audio/voice-manifest.json`, e.g. `{ "available": ["/assets/audio/mohit/mohit_001.ogg"] }`.
4. Reload. The dialogue box shows a VOICE tag when a clip plays; lines never overlap (a new line stops the previous clip).

Regenerate this file with `npm run voice-list`.

| Expected file | Speaker | Character filter | Trigger | Line |
|---|---|---|---|---|
| `public/assets/audio/mohit/mohit_001.ogg` | MOHIT | both | stage1_intro | Bhai, aaj toh kaafi peaceful lag raha hai. |
| `public/assets/audio/shekhar/shekhar_002.ogg` | SHEKHAR | both | stage1_intro | Zyada khush mat ho. Office hai. |
| `public/assets/audio/karan/karan_003.ogg` | KARAN SIR | both | npc_karan | Good morning team! Ye lo, salary coins. Kaam pe dhyaan do! |
| `public/assets/audio/gani/gani_004.ogg` | GANI | both | npc_gani | Bhai, server room se ajeeb awaaz aa rahi hai. Ye coffee le jao. |
| `public/assets/audio/vibhu/vibhu_005.ogg` | VIBHU SIR | both | npc_vibhu | Late ho gaya hai. Ye debugging tool kaam aayega. |
| `public/assets/audio/manager/manager_006.ogg` | MANAGER | both | manager_intro | Team, ek quick update chahiye. |
| `public/assets/audio/shekhar/shekhar_007.ogg` | SHEKHAR | both | manager_intro | Sir, quick update ya complete project? |
| `public/assets/audio/manager/manager_008.ogg` | MANAGER | both | manager_intro | Bas 5 minute ka kaam hai. |
| `public/assets/audio/mohit/mohit_009.ogg` | MOHIT | both | manager_intro | Ye 5 minute kab khatam honge? |
| `public/assets/audio/manager/manager_010.ogg` | MANAGER | shekhar | manager_task | Shekhar! Ek chhota sa task hai. EOD tak chahiye. |
| `public/assets/audio/shekhar/shekhar_011.ogg` | SHEKHAR | shekhar | manager_task | Sir, chhota task hai ya complete application? |
| `public/assets/audio/manager/manager_012.ogg` | MANAGER | mohit | manager_task | Mohit, ek urgent task hai. |
| `public/assets/audio/mohit/mohit_013.ogg` | MOHIT | mohit | manager_task | Sir, coffee ke baad urgent feel hoga. |
| `public/assets/audio/shekhar/shekhar_014.ogg` | SHEKHAR | both | code_intro | Code toh sahi tha. Production mein kya ho gaya? |
| `public/assets/audio/mohit/mohit_015.ogg` | MOHIT | both | code_intro | Bug ne bhi Friday choose kar liya. |
| `public/assets/audio/manager/manager_016.ogg` | MANAGER | both | deadline_intro | Deadline extend nahi hogi. |
| `public/assets/audio/shekhar/shekhar_017.ogg` | SHEKHAR | both | deadline_intro | Requirements toh change ho rahi hain. |
| `public/assets/audio/mohit/mohit_018.ogg` | MOHIT | both | deadline_intro | Deadline se pehle meri coffee khatam ho jayegi. |
| `public/assets/audio/tushar/tushar_019.ogg` | TUSHAR | both | tushar_intro | Is code mein ek issue hai. |
| `public/assets/audio/shekhar/shekhar_020.ogg` | SHEKHAR | both | tushar_intro | Kaunsa issue, sir? |
| `public/assets/audio/tushar/tushar_021.ogg` | TUSHAR | both | tushar_intro | Ek nahi, multiple issues hain. |
| `public/assets/audio/mohit/mohit_022.ogg` | MOHIT | both | tushar_intro | Sir, code review hai ya surprise test? |
| `public/assets/audio/tushar/tushar_023.ogg` | TUSHAR | shekhar | tushar_mid | Ye code dobara likhna padega. |
| `public/assets/audio/shekhar/shekhar_024.ogg` | SHEKHAR | shekhar | tushar_mid | Sir, ye toh abhi likha tha! |
| `public/assets/audio/tushar/tushar_025.ogg` | TUSHAR | mohit | tushar_mid | Mohit, ye bug fix karo. |
| `public/assets/audio/mohit/mohit_026.ogg` | MOHIT | mohit | tushar_mid | Bug ko bolo kal aane. Aaj already workload hai. |
| `public/assets/audio/tushar/tushar_027.ogg` | TUSHAR | both | tushar_defeat | Theek hai... is baar approve kar deta hoon. |
| `public/assets/audio/layoff/layoff_028.ogg` | LAYOFF MACHINE | both | layoff_intro | Unfortunately, we have decided to restructure. |
| `public/assets/audio/shekhar/shekhar_029.ogg` | SHEKHAR | both | layoff_intro | Sir, mera code abhi production mein bhi nahi gaya! |
| `public/assets/audio/mohit/mohit_030.ogg` | MOHIT | both | layoff_intro | Bhai, appraisal toh de do pehle! |
| `public/assets/audio/layoff/layoff_031.ogg` | LAYOFF MACHINE | both | layoff_defeat | Restructuring... cancel... ho... gayi... |
| `public/assets/audio/shekhar/shekhar_032.ogg` | SHEKHAR | shekhar | hq_intro | Ye AI headquarters hai. Sab kuch yahin se control ho raha hai. |
| `public/assets/audio/mohit/mohit_033.ogg` | MOHIT | mohit | hq_intro | Yahan coffee machine bhi nahi hai. Khatarnaak jagah hai. |
| `public/assets/audio/ai/ai_034.ogg` | A.I. | both | ai_intro | Welcome, human developers. |
| `public/assets/audio/ai/ai_035.ogg` | A.I. | both | ai_intro | Your skills are no longer required. |
| `public/assets/audio/ai/ai_036.ogg` | A.I. | both | ai_intro | I can write code faster than you. |
| `public/assets/audio/shekhar/shekhar_037.ogg` | SHEKHAR | both | ai_intro | Code likhna aur production mein chalana alag baat hai. |
| `public/assets/audio/mohit/mohit_038.ogg` | MOHIT | both | ai_intro | Toh pehle coffee bana ke dikha! |
| `public/assets/audio/ai/ai_039.ogg` | A.I. | shekhar | ai_phase2 | Human developers are inefficient. |
| `public/assets/audio/shekhar/shekhar_040.ogg` | SHEKHAR | shekhar | ai_phase2 | Code generate karna aur production handle karna alag baat hai. |
| `public/assets/audio/ai/ai_041.ogg` | A.I. | mohit | ai_phase2 | I can replace every developer. |
| `public/assets/audio/mohit/mohit_042.ogg` | MOHIT | mohit | ai_phase2 | Achha? Pehle coffee machine operate karke dikha! |
| `public/assets/audio/ai/ai_043.ogg` | A.I. | both | ai_phase3 | SYSTEM TAKEOVER INITIATED. |
| `public/assets/audio/ai/ai_044.ogg` | A.I. | both | ai_defeat | Error... human... developers... required... |
| `public/assets/audio/shekhar/shekhar_045.ogg` | SHEKHAR | shekhar | ai_defeat | Code AI likh sakta hai... lekin developer ki jagah nahi le sakta! |
| `public/assets/audio/mohit/mohit_046.ogg` | MOHIT | mohit | ai_defeat | Code AI likh sakta hai... lekin developer ki jagah nahi le sakta! |

Total lines: 46
