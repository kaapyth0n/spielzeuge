# Local voices for Spielzeuge

Use local neural speech for new dialogue, narration, instructions, and fixed responses to taps. This applies to DEAD AIR, new games and additions to older games. Start with the opening and frequently heard actions. Existing games can migrate gradually. Use device speech for live names, changing scores, lines awaiting recording and playback failures. Keep songs, sound effects and microphone input on their own paths.

The developer renders MP3s on a Mac. The game loads the selected language on demand. A player needs no model, microphone permission, voice account or API key. Keep the subtitles and interaction usable with all sound disabled.

## Write the script once

Put a small, importable data module in `src/<game>/voice-lines.ts`. Use the same game slug as the URL, even if the rest of the game lives in a flat file. Keep the module free of page initialisation and browser calls. Import existing translations or reference the lines directly in the UI so the text players see matches what they hear.

```ts
import type { VoiceLine } from '../voice-track.ts'

export const cast = {
  guide: { voice: 'vivian', description: 'Warm, unhurried adult narrator. Gentle smile.' },
  keeper: { voice: 'ryan', description: 'A friendly lighthouse keeper with a low, calm voice.' },
} as const

export const takes = [
  {
    id: 'bell',
    speaker: 'guide',
    ru: 'Коснись колокольчика.',
    de: 'Tippe auf die Glocke.',
    en: 'Tap the bell.',
  },
  {
    id: 'return',
    speaker: 'keeper',
    direction: 'Relieved to see the boat. Keep the delivery soft.',
    ru: 'Я вижу твой огонёк!',
    de: 'Ich sehe dein Licht!',
    en: 'I can see your light!',
  },
] as const satisfies readonly VoiceLine[]
```

Keep the same speaker and character description across languages. Use a separate ID for each line, including identical words spoken by different characters. IDs and speaker keys use lowercase ASCII letters, digits, hyphens and underscores. Pick a distinct voice and direction for each character. The pinned CustomVoice model offers `vivian`, `serena`, `ryan`, `aiden`, `uncle_fu`, `ono_anna`, `sohee`, `eric` and `dylan`. Audition all three languages. Use the optional `direction` for a particular moment, such as a hushed greeting or a relieved reply.

### Pronunciation and timing

Use the optional `spoken` field for a recording-only version of an individual translation. Spell out radio frequencies and abbreviations. Keep the normal spelling in the caption and in calls to the mixer. For example, a subtitle can say `Настрой приёмник на 89,2.` while the script also contains `spoken: { ru: 'НастрОй приёмник на восемьдесят девять и два.' }`. The renderer supplies this version before the game profile runs. Other languages keep their original text.

For Russian, write ё explicitly. A capital stressed vowel is a hint that can change the reading. It has no guaranteed phonetic interpretation. Listen for overemphasis, missing consonants, unnatural pauses and words added after the end. Adjust the recording text, give the actor a short direction or audition a different seed in the local profile. Save the settings that produced the selected take and check the new clip alongside its neighbours. Do not copy production spelling into subtitles or the system speech fallback.

## Render and listen

Install the repository's npm dependencies. Rendering uses Apple Silicon, `uv` with Python 3.12 and `ffmpeg` with libmp3lame. `scripts/voices.py` pins the MLX dependencies and model revisions. The first run downloads about 3 GB per model to the ignored `tmp/voices/` folder. Keep model weights and raw takes out of Git and out of the web build. The spoken text stays on the machine.

Use your game slug in place of `harbour`. Preview a line in a temporary directory, listen to each version, then export the approved takes. A full export replaces the selected game's generated files.

```sh
npm run voices -- harbour --only bell --out tmp/harbour-preview
npm run voices -- harbour
npm run voices -- harbour --lang de --only return
```

The output path is `public/<game>/voices/<lang>/<id>.mp3`. Each take is mono, 24 kHz, 96 kbps with speech levelled near −18 LUFS. Regenerate the relevant languages when text, casting or delivery changes. Check names, numbers, stress, missing or repeated words, pauses, volume and the character's tone against the scene. Listen with the music and effects playing too. Commit the script and approved MP3s together. A file check cannot detect an outdated performance.

[DEAD AIR](dead-air/README.md) uses the same command. Its optional [session settings](../scripts/dead-air-voices.py) preserve the selected seeds, companion takes, voice designs and mix adjustments. For example, `npm run voices -- dead-air --only check --out tmp/radio-preview` renders the welcome in all three languages without overwriting the release. New games can use the defaults with no Python file of their own.

## Play a line

From a module in `src/<game>/`, create one player for the game. Use its existing language and persistent mute state.

```ts
import { ToySpeech } from '../speech.ts'
import type { Lang } from '../languages.ts'
import { takes } from './voice-lines.ts'

const narrator = new ToySpeech({ game: 'harbour', takes })

function onBell(lang: Lang, muted: boolean, caption: HTMLElement) {
  const reply = takes[1]
  caption.textContent = reply[lang]
  if (muted) return
  narrator.prime()
  narrator.speak(reply, lang)
}
```

- Call `prime()` in the original tap or click. Passing the line object chooses the right recording even when two characters say the same words. `speak(text, lang)` also accepts plain text.
- On mute, language change, hiding the page or leaving the scene, call `silence()` and cancel the game's own delayed callbacks. Check the current language and mute state when a delayed line fires. Call `destroy()` on teardown. Keep the visible mute button wired to the effects and music too.
- Games with an existing Web Audio mixer can use [VoiceTrack](../src/voice-track.ts) directly. [DEAD AIR's adapter](../src/dead-air/voice-track.ts) connects it to the dialogue volume, radio filters and facial animation. Never gate progress on the end of playback.

## Check the result

```sh
npm run voices:check
npm run test:voices
ENGINE=webkit npm run test:voices
```

Append `-- harbour` to check a single game. The build checks declared packs for complete scripts, known roles and nonempty files. It does not install Python, load models or synthesize voices. The browser test decodes every clip, checks for a signal and samples actual playback and cancellation through the shared player with system voices unavailable.

In the game, check RU, DE and EN on small portrait and landscape screens. Switch languages mid-sentence, rapidly repeat a tap, mute while loading and leave the page. Block one MP3 to exercise device speech, then disable audio entirely. Confirm that there is no overlap or stale speech. Automated Web Audio measurements cannot verify the phone's speakers.

## Models

The default is [Qwen3-TTS CustomVoice](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice). Selected DEAD AIR roles also use [Qwen3-TTS VoiceDesign](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign). The workflow uses synthetic voices and needs no recordings of players or family members.
