# Spielzeuge

A small catalog of calm toys for children. Web first, later on iPad.

[Мастерская Spielzeuge](best-practices/README.md) · Управление, графика, ассеты, музыка в Suno, озвучка, эффекты, WebKit и игровые проверки.

**Домик-книжка** is Matryona’s paper dollhouse. Turn four illustrated pages, put a toy in Mila’s hand, and raise Peaches the kitten. A broom, a mop, strawberry waffles and little bouquets earn coins for six usable gifts. [Play and checks](docs/domik.md).

**Квисти Мир** is Veronika’s free 3D town. Raise a wolf, catch fireflies for a baby owl, fly above the rooftops and put on a puppet show at home. Invite up to five friends into the same world. [Gameplay and checks](docs/kvisti.md) · [Room server](server/kvisti/README.md).

**DEAD AIR. Episode 1 · 16+** is a drawn motorcycle action game for older players, built from scratch in [src/on-air](src/on-air). Chase a gang down a neon highway, dodge at the last moment, win back the city's drums and spend the evening on a roof. One player for the story, up to three on one screen for the chases. [Game, controls and checks](docs/on-air/README.md).

**DEAD AIR 89.9 · 16+** is a separate arcade game for older players. A solo pirate radio campaign ties eight action modes to dates, quests and upgrades. All eight modes support local play for one to three and online rooms for two to three. [Game, controls and server](docs/dead-air/README.md).

**Девочка** is Matryona’s illustrated shopping game. Pay Bunny in exact change and serve eight story meals, from a picnic on a striped blanket with the ginger cat to a courtyard party. Collect stickers, unlock dinner guests and repaint kitchen furnishings. The orchard, musical jars, pancake kitchen and paper boat puzzles pay for groceries. [Game details and checks](docs/devochka.md).

Start page: choose a toy. The first toy is **Kuckuck**. The second is **Чуняшка**, a dress-up doll. Always clothed. Hearts after Ready stay in the game; nothing is posted. The third toy is **Собачка**, a puppy-care game inspired by a child’s drawing.

Слайм Чек is Veronika’s slime-care game. [Game details and checks](docs/slime-check.md).

**Песенки** is Matryona’s second game: a real sung song plays, and you tap the picture of what was just sung. Right away, and the song flows on; otherwise it waits after the line. In the chorus you tap the hero to keep the music going, or it slows down and runs backwards («уй-уй-уй»). A finished song unlocks speed-ups, up to a chipmunk-voiced rocket. Songs were made with Suno, all three languages in one recording. [Design, song pipeline and checks](docs/pesenki.md).

**Больница кошечки** is Veronika’s second game: a cat nurse photographs animal patients at the reception window, closes the shutter on monsters in masks, sends real patients to four wards and heals them by reading letters, then syllables, then words aloud. Twenty levels, a wardrobe for the cat and a hall of fame for several players. [Design, reading checks and tests](docs/bolnica.md).

**Мороженка** is Matryona’s game: a scoop of ice cream spits fire and flies with your voice. Say «А» to go up, «И» right, «О» left and «У» down, avoid the pencil-drawn walls and land in the cone. There are 12 rounds, then endless surprise maps. Buttons work too, and the ice cream can learn a child’s own voice. [Design, voice steering and checks](docs/morozhenka.md).

**Лошадка** is Matryona’s third game, exactly her drawing: manes on the left, clips on top, tails on the right and the pony’s colour at the bottom, around a big picture of the pony on a raspberry sky full of hearts. A finished pony earns three stars that fly into the corner of the picture, gets a name and opens a gift (a horn, wings, rainbow manes, new backgrounds…), then lives in the stable meadow. [Design, gifts, stable and checks](docs/loshadka.md).

**Тамагочи Связь** is Matryona’s fourth game, from her drawing of two tamagotchis joined by a dashed line. Each tamagotchi holds a pet (a chick, a kitten, a monkey, a little banana…). Wishes are answered with her gestures: swipe up to feed or toss the ball, swipe from right to left to sweep two poops away, and for sleep the screen goes black. A pet that wants nothing walks to the right; then the child draws the dashed link from antenna to antenna and the pets visit each other to dance, sing, swing on gymnastic rings, do hairdos, give gifts, bend wire bows and hug. Friendship hearts unlock new eggs. Sky Post takes the residents to three illustrated islands to deliver letters, collect postcards and unlock a playable balloon orchestra. [Design, activities and checks](docs/tamagochi.md).

Language is shared across the catalog and every toy (`localStorage` key `spielzeuge.lang`). Default: Russian. DEAD AIR takes the language of the browser on the first visit. Change it with the quiet corner lamp control (tap to cycle, hold for a sheet) or `?lang=ru|de|en`. Собачка, Слайм Чек, Мороженка, Песенки, Больница кошечки, Лошадка, Тамагочи Связь and DEAD AIR also have visible language selectors in their top corners.

## Required for every game

**Every game must support Russian, German and English from its first playable version.** This applies to all buttons, instructions, shops, character dialogue, event feedback and accessible labels. Each game must provide a discoverable language control and use the shared `spielzeuge.lang` preference (Russian by default; `?lang=ru|de|en` is supported).

**Use local neural voices for every game's new and revised speech.** Give each character a consistent voice. Record dialogue, instructions and meaningful action feedback in all three languages using the [shared voice workflow](docs/voices.md). Generate MP3 files locally during development. The browser plays the packaged files. Device speech covers dynamic text, older lines awaiting recording and playback failures.

Run `npm run voices:listen -- <game>` to audition the local pack. [Мастерская · примеры из DEAD AIR](best-practices/dead-air.md) covers voice direction, WebKit audio, music, effects, camera controls and graphics.

Add quiet sound effects. A visible sound toggle must mute both speech and effects, save the preference and stop pending audio. Changing language must cancel speech in the old language. Delayed feedback must use the current language.

Verify all three languages, audible narration, effects, mute, saved preferences and mobile controls before considering a new game complete. Its page needs `user-scalable=no` in the viewport tag and `import './no-zoom'` in the main script: otherwise iPadOS zooms in when one finger rests on the screen and another taps twice (`src/no-zoom.test.ts` checks this).

**Пазлы со зверятами** — real photograph puzzles with 2, 3 and 4 large pieces: pets, farm families and wild families. [Details and checks](docs/puzzles.md); [photo credits](public/puzzles/CREDITS.md).

## Toys

| Path | Toy |
| --- | --- |
| `/` | Catalog |
| `/kvisti/` | Квисти Мир — pets, a seasonal town and private play with friends |
| `/devochka/` | Девочка — Matryona’s grocery shop, bunny till and lunch table |
| `/puzzles/` | Пазлы со зверятами — real animal photographs, large pieces, spoken names |
| `/kuckuck/` | Kuckuck — door, knock, visitor, spoken name |
| `/chunyashka/` | Чуняшка — dress-up; hearts stay on the toy |
| `/sobachka/` | Собачка — care for a puppy, decorate its room and discover three games |
| `/prints/` | Живые отпечатки — colourful drawn fingerprints become playground friends ([details](docs/prints.md)) |
| `/slime-check/` | Слайм Чек — Veronika’s slime-care, dress-up and stretching game |
| `/morozhenka/` | Мороженка — Matryona’s voice-steered ice cream: fly through pencil caves into the cone |
| `/pesenki/` | Песенки — Matryona’s song game: hear a line, tap its picture, drum the chorus, unlock speed-ups |
| `/loshadka/` | Лошадка — Matryona’s pony workshop: dress a pony from four sides, earn three stars, open gifts, visit the stable |
| `/tamagochi/` | Тамагочи Связь — Matryona’s linked tamagotchis: answer wishes with swipes, draw the link between antennas, play six activities together and take Sky Post flights |
| `/bolnica/` | Больница кошечки — Veronika’s cat hospital: photograph patients, catch monsters, heal by reading aloud |

### Собачка

Feed, walk, play and nap with a little puppy. Friendship hearts unlock three calm mini-games; progress stays on the device and never decays. Details and checks: [docs/sobachka.md](docs/sobachka.md).

### Kuckuck

Twenty-six animals visit, including a sheep, pig, horse, rooster, hen, bee, goat, donkey, goose, cuckoo and monkey. A wooden home tile in the top-right corner returns to the catalog in one tap. The door knocks. Tap the door frame. It opens. A wooden animal is there. It makes its sound, then a voice says the word. Tap the visitor to hear that again; tap the frame to close. Hall and floor do nothing.

- Default language: Russian
- Sound: the visible music button mutes speech and effects and remembers the choice
- Change language: use the visible RU/DE/EN button, or tap the lamp to cycle (or hold it, or press `L` then `1` / `2` / `3`)
- The language name is spoken only when the lamp is tapped and nobody is in the doorway
- No score, no fail, no written words on the child’s screen

Behaviour, tap table, sounds, and tests: [docs/kuckuck.md](docs/kuckuck.md). Sound licences: [public/sounds/CREDITS.md](public/sounds/CREDITS.md).

## Develop

```bash
npm install
npm run dev
```

Then open the printed local URL on a phone or iPad on the same network. The first tap unlocks audio on iOS.

```bash
npm test                 # tap decision table (every phase × zone)
npm run test:taps        # Playwright against the running dev server
npm run build
npm run preview
```

`npm run test:morozhenka` checks Мороженка in the browser, including steering through Chrome’s fake microphone.

`npm run test:devochka` plays the shopping and serving cycle in all three languages, checks the gestures, coin games, notebook, sound and small screens, and repeats a meal without audio or storage.

`npm run test:pesenki` plays Песенки in the browser: pictures, waiting, rewinds, chorus drumming, speed-ups, languages, mute and five screen sizes.

`npm run test:loshadka` plays Лошадка in the browser: picks from all four sides, hints, the three stars, naming, gifts, the stable, double taps, languages, mute, storage, the back/forward cache and six screen sizes.

`npm run test:tamagochi` plays Тамагочи Связь in the browser: eggs, every wish and gesture, the link, the visit with all six activities, the pet picker, languages, mute, storage, phone layouts, island deliveries, postcard windows and the saved balloon tune.

`npm run test:bolnica` plays Больница кошечки in the browser with a fake speech recogniser: reception, monsters, wards, intensive care, wardrobe, players, languages and viewports.

Kuckuck query helpers: `/kuckuck/?lang=ru|de|en` and `/kuckuck/?visitor=cat|dog|bird|duck|bunny|mouse|cow|bear|frog|capybara|fox|elephant|owl|hedgehog|penguin|sheep|pig|horse|rooster|hen|bee|goat|donkey|goose|cuckoo|monkey`.

## Delivery workflow

Each completed development milestone is checked, committed, pushed and immediately deployed to production. The agent decides when a milestone is ready without asking for additional approval. Verify the affected public routes after deployment.

## Public site

Live at [https://spielzeuge.kapitonov.su](https://spielzeuge.kapitonov.su).

```bash
./deploy/deploy.sh
```

That builds and rsyncs `dist/` to `root@46.62.166.228:/opt/spielzeuge/`. The shared Caddy on that host serves the files and renews the certificate. First-time Caddy/compose changes are in `deploy/Caddyfile.snippet`.

Hashed `/assets/*` are cached forever. Everything else, including `/sounds/*`, is `no-cache`. After changing a sound or icon, bump `CACHE` in `public/sw.js` so home-screen copies drop the old files.

The always-visible 68px home tile stays clear of the door and safe-area insets, including with the language sheet open. Leaving tears down audio, speech, timers, listeners and wake lock; history restoration starts a fresh sitting.

`npm run test:home` checks the home tile on mobile, small portrait, landscape and desktop, keyboard navigation, language labels, re-entry and teardown with a pending audio unlock. Like `test:taps`, it expects a running dev server; override `BASE_URL` and `CHROMIUM_PATH` as needed (defaults: `http://localhost:5173`, `/usr/bin/chromium`). No browser download is required when Chromium is installed.
