# Spielzeuge project requirements

- Every game and its catalog entry must support Russian, German and English. Translate visible UI, instructions, shops, dialogue, event feedback and accessible labels.
- Use the shared language preference from `src/languages.ts` (`spielzeuge.lang`) and provide a discoverable language control. The default is Russian.
- Narrate meaningful clicked actions and character messages in the selected language, following Собачка. Add suitable quiet sound effects and a visible, persistent mute control for both speech and effects.
- Cancel obsolete speech after language changes or leaving the page. Delayed events must use the current language. Keep play functional when speech/audio/storage are unavailable.
- Verify all three languages and mobile layouts alongside gameplay. See README.md for the full project description and docs/ for individual game behavior.
- The catalog (`index.html`) lists the games from newest to oldest: a new game's card goes first. A game's age is the date its page was first committed.

## Shared game knowledge

Consult the relevant pages of [Мастерская Spielzeuge](best-practices/README.md) when working on game controls, graphics, assets, music, voices, sound effects or WebKit. When a fix or production technique is verified and useful across games, keep a short reusable example there with a link to the implementation or test. Distinguish browser automation from a physical device check.

## Voice production for every game

- For DEAD AIR and every other Spielzeuge game, use locally generated neural speech by default for new or revised character lines, narration and fixed action feedback. Keep a distinct, consistent voice for each character across Russian, German and English. Start with the lines players hear first.
- For every Spielzeuge game, you must read and apply [Ударения и интонация в игровой озвучке](best-practices/voice-direction.md) when recording or re-recording dialogue, narration or action feedback. Keep captions natural and put pronunciation hints in `spoken`. In each affected language, listen to the take at normal speed on its own and in the scene. Check word stress, pauses and intonation before approval.
- Follow [the voice workflow](docs/voices.md). Keep captions, stable line IDs, speakers and translations together in `src/<game>/voice-lines.ts`. Render locally with `npm run voices -- <game>` (Qwen3-TTS), or with VoxCPM2 as in [ON AIR](docs/on-air/README.md#голоса) when recurring characters need acted lines, and commit approved MP3 files in `public/<game>/voices/{ru,de,en}/`. Re-render changed text and listen to each language for pronunciation, pacing and consistent volume.
- Play the packaged recordings through `ToySpeech` or the shared `VoiceTrack` for games with their own mixer. Use system speech for dynamic text, legacy lines awaiting recording, or playback failure. Never require a hosted TTS service, model download or voice API key to play. Keep existing songs, sound effects and microphone controls separate.
- Run `npm run test:voices` when changing voices and verify playback in the game on mobile layouts. Check the actual audio signal, mute, cancellation and fallback. A speech API call alone does not demonstrate audible output.
- Use `npm run voices:listen -- <game>` for local auditions and `--compare <preview-folder>` for alternate takes. See [production examples](best-practices/dead-air.md).

## Delivery workflow

- The user has authorized autonomous commits, pushes and production deployments. Decide when a development milestone is complete; after its relevant checks pass, commit and push it, then deploy it immediately using `./deploy/deploy.sh`. Do not ask for repeated approval.
- Verify the affected public routes after deployment and report the result. Keep unrelated changes out of the milestone commit.
