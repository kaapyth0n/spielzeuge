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

Listen to [three controlled comparisons from DEAD AIR](../best-practices/voice-direction.md) for a stressed vowel, a call for help and a pause. The default CustomVoice path passes `direction` to the model. The Base path in [our renderer](../scripts/voices.py#L67-L103) uses reference audio and its transcript. Editing `direction` alone has no effect on that path. [ON AIR](on-air/README.md#голоса) uses VoxCPM2 instead, which follows both the reference and the direction, and picks the best of several takes with a script. Prefer that route for a new game with recurring characters. For a custom profile, check which text and prompts its `sessions` function actually supplies.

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

[DEAD AIR](dead-air/README.md) uses the same command. Its [session settings](../scripts/dead-air-voices.py) preserve the selected seeds, voice designs, references and mix adjustments. For example, `npm run voices -- dead-air --only check --out tmp/radio-preview` renders the welcome in all three languages without overwriting the release. New games can use the defaults with no Python file of their own.

For a recurring character, choose a clear synthetic performance from the same role and language. Set `reference` to that line ID in the game profile to condition Qwen3-TTS Base on its audio and pronunciation text. Use a longer, steady reading for numbers and short labels. Listen to the result next to whole sentences spoken by that character. For a shout or a whisper, audition a second reference from the same character in that situation.

A full render makes the references first. When previewing one line, the renderer uses the approved reference from `public`. To audition a revised reference, include it and the lines that use it in the same `--only` list. When replacing a reference, regenerate and check its dependants too. Keep references within the game's synthetic cast. The renderer rejects a reference to another speaker or a circular chain.

### Audition a whole pack

Run `npm run voices:listen -- <game>` to build a local library under `tmp/voice-room/`. Open the file URL printed by the command. The library uses the same validated script as the renderer and reads local MP3s. It needs uv and the project's npm dependencies. No model weights or running server are required.

Search by ID, character, caption or pronunciation hint, switch between the three languages, or listen to one role in sequence. The text switch shows the current script's recording hint when it differs from the caption. Click the ID to copy the language and ID. Bookmarks stay on this machine when the browser permits storage for local files. The waveform shows relative intensity within one clip. Use the actual mixer for level checks.

```sh
npm run voices -- dead-air --lang en --only lost --out tmp/preview-nika
npm run voices:listen -- dead-air --compare tmp/preview-nika
```

In the comparison page choose English and the A/B filter. Switch between the packaged audio (A) and the trial (B) for the same line. A new hint describes the current script even while the old MP3 is playing. Rebuild the library after changing recordings. The page links to the original files and stays out of the web build. See the [audition and playback notes](../best-practices/dead-air.md) for examples.

After changes to the library, run `npm run test:voice-room -- dead-air --compare tmp/preview-nika` with that preview folder, or omit `--compare` to check a complete pack on its own. This checks local loading and controls in Chromium and WebKit. Run `npm run test:voices` separately to test the game's audio output.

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
- For changing values, prefer a complete recorded phrase where possible. `VoiceTrack.play` also accepts an array of line IDs. It decodes the whole sequence first, schedules the clips on the audio clock and reports a single duration and completion. Stopping it cancels future clips as well. If a middle clip is unavailable, the caller can fall back once for the complete text.

## Check the result

```sh
npm run voices:check
npm run test:voices
ENGINE=webkit npm run test:voices
uv run scripts/test-voices.py
```

Append `-- harbour` to the npm checks to check a single game. The build checks declared packs for complete scripts, known roles and nonempty files. It does not install Python, load models or synthesize voices. The browser test decodes every clip, checks for a signal and samples actual playback and cancellation through the shared player with system voices unavailable. The Python tests check reference selection and render order without synthesizing audio.

In the game, check RU, DE and EN on small portrait and landscape screens. Switch languages mid-sentence, rapidly repeat a tap, mute while loading and leave the page. Block one MP3 to exercise device speech, then disable audio entirely. Confirm that there is no overlap or stale speech. Automated Web Audio measurements cannot verify the phone's speakers.

When replacing a recording under the same ID, update the voice pack revision in the game's `VoiceTrack` constructor. An older service worker can serve the previous recording on the first visit after deployment. Check a returning session as well as a cold start.

For DEAD AIR, run `npm run test:dead-air-voice-mix` to capture the first six lines with rain and music. Listen to the resulting WAV files in `tmp/voice-room/`. The [mix check](../best-practices/dead-air.md#слышен-ли-голос-за-музыкой) includes a deliberately clipped example and shows how to compare a recording from another game with its source MP3.

## Models

The default is [Qwen3-TTS CustomVoice](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice). DEAD AIR also uses [VoiceDesign](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign) for original characters and [Base](https://huggingface.co/mlx-community/Qwen3-TTS-12Hz-1.7B-Base-8bit) for subsequent performances. The workflow uses synthetic voices and needs no recordings of players or family members.
