# Квисти Мир

Open [Квисти Мир](https://spielzeuge.kapitonov.su/kvisti/), **Kvisti Welt** or **Kvisti World** from the catalog. Veronika described a town where you can wander, make friends, look after animals and fly. The original inhabitants, pets and scenery are animated Three.js models. All clothes, vehicles and activities are free.

## A first visit

1. Open the present beside the player or tap the gold button. Your first egg contains a wolf. Another egg is available each local calendar day.
2. Follow the button above the toolbar or the highlighted marker on the map. At the hospital, warm all three snowflakes. Cast at the river and wait until the float dips before pulling. The wolf hatches.
3. Pick a wall colour at home and put the wolf to bed. Light the tree in the square. The adult wolf can now carry you. Select a different pet from the paw menu to continue its own wishes.
4. Tap a resident or their name to talk, play, dance or make a friend. The portrait opens the wardrobe. The camera saves a view of the game without controls. At the flower arch, choose a villager and celebrate together.

Drag on the left to move, swipe across the scene to turn the camera and jump with the arrow. Use the up and down buttons in the plane. On a keyboard use WASD or arrows, space to jump or climb, Shift to descend, Q and R to turn, E to interact and Escape to leave an activity. A mouse drag turns the camera and the wheel zooms.

## Challenges and seasons

Catch an item, win a game and finish either the race or the cloud course. Claim five eggs at the clipboard and play again. The car turns toward the next gate, so keep driving forward. Hold the lightning bolt or space to accelerate. The time limit is 35 seconds. Falling in the cloud park returns you to the last platform. Every 100 points adds a player level.

The date on the device determines the season on entry. The 24 December calendar doors unlock one per day, with an egg behind every third door. Earlier days can still be claimed during December. On the final day of February, claim the ice phoenix from the calendar with the largest current collection in your room. Tied leaders qualify. Offline, the villagers have three, five and seven pets. The prize is available once per year on that device. This is a friendly local competition.

## Playing together

Use Friends to create a room and share the invitation privately. Up to six players can join. Tap a friend in the list to travel to them, offer a permanent pet exchange, play tic-tac-toe or challenge their pet to rock, paper, scissors. A duel awards a copy to the winner. Both players keep their original animals. A swap requires both players to agree. Keep both devices connected until it completes.

Chat uses stickers, translated spoken phrases and in-game photos. The radio sends live audio in its original language to friends who have also switched it on. Hold the microphone to speak. Release to stop. No camera access or microphone is required for solo play. See [room operation and limits](../server/kvisti/README.md).

The selected language is shared with the catalog. The sound button silences narration, effects and the radio. Recordings use [the shared local voice workflow](voices.md). Progress and mute are saved in this browser when storage is available. The world requires WebGL 2.

## Verification

Run the following checks after installing root dependencies. For the two browser suites, run Vite in another terminal. Install the room dependencies with `npm ci --prefix server/kvisti` and start `npm run dev:kvisti` for the network suite. Set `BASE_URL` to the Vite origin if the port differs from 5173.

```sh
npm test
npm run build
npm run test:voices
ENGINE=webkit npm run test:voices -- kvisti
npm run test:kvisti
ENGINE=webkit node scripts/kvisti-spec.mjs
npm run test:kvisti-online
```

The gameplay test checks the catalog, three languages, actual voice signal and silence, growth, vehicles, wardrobe, games, saving and unavailable browser APIs. The course test uses two touch points and a keyboard. The friends test uses two clean profiles, a temporary room and synthetic microphone input. The source-level network test needs Vite. The three end-to-end scripts also run on the public site.

```sh
BASE_URL=https://spielzeuge.kapitonov.su/ npm run test:kvisti
BASE_URL=https://spielzeuge.kapitonov.su/ node scripts/kvisti-friends.mjs
```
