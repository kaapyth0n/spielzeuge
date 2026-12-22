# DEAD AIR 89.9 · 16+

[Play](https://spielzeuge.kapitonov.su/dead-air/) · [Screenplay in Russian, including spoilers](screenplay.md) · [Moodboard](moodboard.html) · [Artwork and prompts](art.md) · [Field builds](iterations.md) · [Redesign plan in Russian](redesign.md)

Port Aurora, 2089. A radio operator gets a call from her sister at a bus stop on the bottom of the bay. Start in **Port Aurora** for the free-roaming, single-player story. Explore a coastal city and a flooded underground railway in third person. The earlier eight chapters, depot cat, three radio puzzles and six illustrated dates remain available in **Archive**. Arcade and Online are separate multiplayer modes.

## The night of the flood

The first trip to Port Aurora starts on the last bus of 2086. Save a seat for Vera, then knock twice on the glass as Nika. A single tap comes back after a short pause. Listen for her voice three years later by sliding the receiver to **89.9 FM**, using left and right or pressing **Auto tune**. The second call contains two knocks and a late reply. These also appear in the captions. Answer as the character chosen on the title screen, then decide whether to trace the call with Nika or head for the eleven people at the Works. The walk begins at East Pier with that destination on the compass. Nothing expires while you decide.

Use **Next**, **Replay line** or **Pause** during speech. Enter or Space selects the primary action, P pauses, 1 and 2 choose a destination. **Skip to port** on the title and **Skip** in the film go straight to the city. Returning players see **Prologue** on the title and can replay it without moving their character or changing the active route. **Back** from the film returns to the title.

The scene runs in Three.js. In the absence of WebGL2 or on a slow device it uses frames rendered by the same camera. Regenerate the landscape and portrait views with `node scripts/dead-air-first-light-plates.mjs`. The script only needs a local browser. Reduced motion limits camera movement.

## Voices and captions

The three language packs use locally generated Qwen3-TTS recordings. Each contains 2,386 clips across 42 roles, including the narrator. Characters keep their own voices in the prologue, on the radio, on walks, in the carriage, at the workbench, during missions and in the endings. Menus, lessons, multiplayer and race commentary use the same local library. A shared line can have several performances, selected by the character speaking.

Whole sentences take priority. For a changing balance, distance, time, call sign or invitation code, the game assembles recorded phrases, numbers, units and letters. The entire sequence loads before playback. Muting, switching languages or leaving a scene also cancels the queued parts. The music follows the duration of the voice. If a recording or audio output is unavailable, the game can read the message using the device's voice. Captions and controls continue to work in silence. Playing requires no microphone, account or model download.

The script and cast live in `src/dead-air/voice-lines.ts` and the sections it imports from `src/dead-air/voices/`. Spelling hints and directions are for the local renderer. Follow the [voice workflow](../voices.md) and [casting profile](../../scripts/dead-air-voices.py). To preview the first line in all three languages, run `npm run voices -- dead-air --only ticket --out tmp/ticket-preview`.

Run `npm run voices:listen -- dead-air` to search the local recordings by character or text. Add `--compare tmp/ticket-preview` to switch between the published and trial performances. See the [Spielzeuge workshop](../../best-practices/dead-air.md) for pronunciation, radio mixing, touch controls and graphics.

Run `npm run test:dead-air-first-light` for the opening, replays and route selection. Run `npm run test:dead-air-dialogue` for delayed loads and late audio callbacks. Run `npm run test:dead-air-readings` for the workbench, shelter voices, room codes, cancellation and a missing clip. Repeat with `ENGINE=webkit`. Set `BASE_URL` to check a built copy. Run `npm run test:dead-air-thumb` for the phone camera and simultaneous controls.

## Route 07 · Window seat

The prologue gives each playable character a reason to return. In the port, tap the compass or open **H** and choose **Route 07**. The radio log has a short recap, the latest voice message and profiles for the people behind the calls. Pick a lead on the street to set the compass. Inside a room or while escorting someone, read ahead without losing your current route.

The two cards on **Route 07** track the missing sister and the evacuation separately. Visit the studio and play the tape at any point. Bringing any two of the three groups to safety powers the broadcast. The phone battery can supply a facility or let the bus deflect a patrol during an escort. In the studio, switch power remotely after a first visit to a site.

Five chapters follow the facts in the port save. The crossing and the call can be investigated in either order. The compass brings you to the general area of a signal. You can set the frequency by hand or earn a preset at Nika’s studio. You always have to take the bearings yourself. At the studio, two rescued groups can power the transmitter. Return to the bus once all 42 are safe, the city has heard a broadcast and you have reached Vera. Knock twice using the glass, the button, E or Space. Who answers and where depends on the western pier. A later reunion can change the last scene. You can keep exploring afterwards.

**Archive** retells the same night independently in eight timed chapters. Each handoff shows the previous clue, place, speaker and immediate purpose. Its clock shows when the scene took place. There is no countdown on the chapter cards. Retry or replay a voice line without repeating completed scenes. The ending follows the player's decision at 05:56 and friendships built during the game.

The pacing draws on [Greg Kasavin on game exposition](https://gdcvault.com/play/1013829/I-Don-t-Want-to) and [Harvey Smith and Matthias Worch on environmental storytelling](https://www.gdcvault.com/play/1012647). The sisters teach their signal through play. The cassette, printed ticket, lamps and sound of an extra knock let the player piece together why a familiar voice can come from an empty stop.

Run `npm run test:dead-air-window-seat` and `ENGINE=webkit npm run test:dead-air-window-seat` for both routes, saved progress, the journal, the two endings, mobile layouts, reduced motion and the still fallback. The route tests in `src/dead-air/port-script.test.ts` check all six orders of the three final conditions.

## Between stations

Each of the nine solo events has an arrival, a victory and a defeat. In the Archive, eight different victory lines connect the chapters. Listen for the date on the cassette and watch for the key at the ring. Seventeen more transitions cover the studio, cinema, Salt, garage, underground platform, train departure, delivery, date, Ginger's tape, first tuned signal, glider, return to the pier, bridge, first rescue, all 42 passengers, broadcast and final choice.

**Skip** or Esc goes straight to the next beat. P pauses the scene. The clock stops during these shots, and you can change the language and mute sound. Open the record player with the disc or N. **Scenes · new** plays the first occurrence of each scene per context in the current page session. Cycle to **all** to see repeats or **off** to disable them. The preference persists across visits. A direct retry starts immediately. Local multiplayer and online rounds also start and finish without waiting for scenes.

[Solo entrances](../../src/dead-air/entrance.ts) play a short rehearsal of the selected level, with the same seed, rider, road and equipment as the upcoming match. The countdown and score start fresh when control returns. The title character carries into solo arcade play. You can override that choice in the ring, the garage and Red Docks. The two roads have separate first views. Reduced motion holds a frame from the level. Without WebGL, the game uses its regular software view.

The story, locations and outcomes use Three.js. The Archive keeps the object recovered during the previous chapter. Watch the two pulses at 05:18 and listen for the answer at 05:56. A device without 3D can load just the current shot, framed separately for landscape and portrait. To refresh these assets, run the relevant command from the project root.

| What changed | Command |
| --- | --- |
| Locations, evidence, characters, vehicles or exit cameras | `node scripts/dead-air-cut-prints.mjs` |
| Prologue | `node scripts/dead-air-first-light-plates.mjs` |
| Intercepts | `node scripts/dead-air-broadcast.mjs --write` |

These commands also update the [asset revisions](../../src/dead-air/film-rolls.ts). Include that file with the media. Run `npm run test:dead-air-entrances` for stage selection, late loading, software rendering and cache revisions. Run `npm run test:dead-air-cuts` for controls, language changes, mixer output, pause and replay. Both accept `ENGINE=webkit`, `SHOTS=tmp/entrances` and `BASE_URL` for a release build.

### Rebuild the 42-second trailer

The [trailer edit](../../scripts/dead-air-promo/edit.mjs) follows Vera's request for a window seat through the flood, the three passenger calls and the reply at 89.9. Its Russian dialogue and music come from the game. It needs Chromium with WebGL 2, FFmpeg with libx264 and AAC, and ffprobe. Run from the repository root.

```sh
node scripts/dead-air-promo.mjs --proof --only=glass,highway,dash,wings
node scripts/dead-air-promo.mjs --draft
node scripts/dead-air-promo.mjs
node scripts/dead-air-promo.mjs --tall --reuse-mix
```

Look in `tmp/dead-air/promo/` for six samples per shot, a draft at 30 fps and full HD movies at 60 fps. The landscape and portrait passes each render the game with their own framing. Use `--masters=/path/to/folder` for the original stereo WAV files named `DEAD AIR 89.9 — Platform Underwater.wav` and `DEAD AIR 89.9 — Redline Ferry.wav`. The default uses the packaged tracks. With `--reuse-mix`, the second render keeps the identical AAC recording from the first. The playable build does not load the trailer.

After retiming a shot, render all affected shots again. Use `--only=vega,grid` to replace two clips in an existing render, `--audio` to rebuild the shared mix, and `--join` to assemble and verify the current set of clips. Keep the same format flags for the clips and the join. Check the [camera sequence](../../scripts/dead-air-promo/stage.mjs) and [sound cues](../../scripts/dead-air-promo/sound.mjs) together whenever physics or voice takes change. The input pilots play the current game. A different jump or hit can move outside the cut even when the frame count is correct.

For a smaller copy with the same audio, dimensions and frame rate, use this second pass on either master.

```sh
cd tmp/dead-air/promo
ffmpeg -i wide/DEAD-AIR-89.9-1920x1080-RU.mp4 -c:v libx264 -preset slow \
  -profile:v high -level:v 4.2 -crf 19.5 -maxrate 19M -bufsize 30M -g 120 \
  -pix_fmt yuv420p -x264-params colorprim=bt709:transfer=bt709:colormatrix=bt709 \
  -c:a copy -movflags +faststart share-wide.mp4
```

## Title and radio intercepts

The port keeps your character, place, time of day and number of evacuees. Use left and right on the title to switch between Vega's faster bike, Ruslan's armour and Kira's extended pulse. The character walking with you stays in the city. Up and down select a channel, Enter opens it. On a controller use the D-pad and A, B to return. The cover control switches to the painted sleeve, even when WebGL is available.

**Intercepts** carries five short films recorded from the game. Change the channel with the arrows. Set a route for the glider, the radio case, a street fight or a ferry, or recruit a team for the last bus. An active escort, job, date or journey takes priority over a new route. Reduced motion uses a still for each film. Clips are silent and self-hosted. The radio plays a different two-note signature on each frequency.

## Returning to the title and starting over

The house button returns to **Main menu** from the city, map, story screens and films. Back still closes the current panel or goes up one level. In a local match, press **Esc**, **Start** or the menu button, then choose **Main menu**. The other button takes you back to the arcade, port, league or archive. Leaving the city saves a checkpoint. An unfinished arcade round ends without a result. In an online room, confirm that you want to leave. The match continues while the question is open.

On the title screen, **Prologue** replays the introduction without clearing the save. Once there is a save, **New game** opens a separate confirmation with Cancel selected. A controller can open it with X. Confirming starts at the bus ticket and clears the port, archive, relationships, equipment, racing series, scores and ghost laps in this browser profile. Tick the extra box to delete your Side A recording as well. Language, audio, display, camera settings and other games are untouched. If storage is unavailable, the game offers to start over for this tab only.

Run `npm run test:dead-air-navigation` and repeat with `ENGINE=webkit`. The [browser checks](../../scripts/dead-air-navigation.mjs) use isolated saves. They cover touch targets, controller input, recorded warnings, rollback and a second tab closing after a reset. Run `npm run test:dead-air-room` with Vite and the relay running to check leaving a live match.

## Port Aurora

- Open **Sky mail** from the street map. Go to one of four updrafts on foot and press **C**. Move forward through the ring, let go above the roof and land. **E** talks to a courier. **M** marks a destination in the air or chooses a launch point on the ground.
- Walk off an edge or use **C** to launch, then **C** to fold or reopen the wing. Hold **Shift** or push the touch stick past the rim to trade height for speed. Enter another updraft, fly through a ring, or use **Space** once per flight after delivering the first letter.
- Twelve roofs, twelve rings and four letters share the streets and the save. Choose a rooftop beacon or the larger payment. Touching ground forfeits the sealed delivery bonus. A mid-flight reload returns to the last solid launch. Complete both collections for two cells, then visit the Orion roof at night.

On a controller, move and look with the two sticks, interact with A and back out with B. Hold the right bumper to sprint. X calls the bike or leaves a room. Y switches on FM. The D-pad tunes left and right, up records a bearing and down requests the range. Use the D-pad and A in conversations. The right stick scrolls the log.

- Open **Quays and crossings** from the map to mark the street fights or moving ferries. Challenge a gang on foot or pass by at a distance. Charging up next to a shield, parrying on contact and jumping a sweep have different openings. A directional guard dodges. Leaving a block breaks off the fight. Each defeated group recalls a patrol. Clear all three to challenge the Warden on the south bank. A pulse opens the pods. You can also bait a slam into one or wait to counter the exposed fist. Watch for double strikes after half health.
- Cross on all three generator platforms in one trip to earn a cell, once per lane. Jump along the route, correcting in the air. A red light warns of submersion on the third route. Falling or loading midair returns you to solid ground. A walk, delivery or escort needs a street route. On touchscreens drag the stick beyond the rim to sprint and use the other thumb for a jump.
- Finishing the radio case and freeing the waterfront in either order brings a repair barge to the west pier. Meet Vera there. The generator powers either a third evacuation destination or a four-metre extension to your pulse. The sleeping quarters, antenna and deck change with earlier decisions.
- Listen to the road at East Dock. A pair of taps and a third from underneath wake the grates between the dock and the Works. Cross at speed to ignore them. Stand on a glowing cover for a few seconds to let it answer for you, or knock with **E** or the action prompt and answer as the bar lights up. A timed answer by hand or with Pulse adds one second to the ghost train's stop. On a miss the next window is wider. The three valves work in any order.
- **H → The third knock** keeps the fragments. All three unlock a sluice for the whole party and a bearing to the south ticket office via Fish Market. While in the water during a surge, use **Pulse** once per tide to push the water away for 4.5 seconds. The Works, the city endings and the station visit are also accessible without this detour.
- In Studio 89.9, look for the cassette under the amber lamp. **Play** brings back Vera’s request from the prologue. Drag the lower strip, use the chevrons or press **← / →** to line up the first two taps. The moving head follows the audio, but the stationary peaks are enough to solve it on mute. Match the taps to hear what Nika noticed and unlock **Tune 89.2**. Choose **Flip** at any time for the handwritten frequency and the pattern you need at the phone. Step outside and follow the compass to the warehouse pavement. Turn on FM, face the strongest signal and take a bearing.
- To investigate the broadcast, open Nika’s first call in the log or mark Studio 89.9 on the map. Visit the studio and Salt diner on foot, talk to their residents, use the equipment and look for the three old photographs. Finish or cancel the current walk, escort or delivery before entering. The receiver notebook keeps evidence and decisions. The case and the evacuation can be played in either order. The studio wall controls relays previously switched on site.
- **Line 07.** Follow the lit wires on foot. Examine the phone or the cabinet first. All three sources keep separate bearings, including an early visit to the hydrophone. The switches show the pattern that each press would produce. A fuse covers a first blackout. Both land circuits must be working before a reply will reach the water. Read the marks and send the whole rhythm in reverse. On a mistake the right beginning stays and each remaining note is checked separately. You can listen again.
- Ask Nika about the tapping in Studio 89.9. Ask about the daisy to learn more or leave the personal question alone. Return to look at the mugs when the light comes on. Call the sisters for tea after they meet at the pier and come back once more.
- Tune FM by dragging the scale or moving one tenth at a time. Stop and turn with the mouse, Q/R or a swipe until the cyan trace holds steady. On 89.2 FM the first reading starts a distance counter. Walk sideways until it clears. A nearly parallel bearing gives a direction hint. Once located, the receiver points around obstacles without changing your pinned route. The pink trace is a delayed echo. Take two bearings at least 12 m apart, or record a clean reading near the source. A ranging ping bypasses the echo, borrows a cell for 14 seconds and may draw patrols. The hydrophone accepts the same rhythm through the keyboard, buttons or controller. All clues have a text equivalent.
- Patrols keep to their rounds when you explore. Escorts, courier jobs and a noisy FM reading can draw attention. Watch for an amber search, then a red circle at the point of impact. Leave the circle before it closes or use a pulse. Only one drone can give chase. Turn behind a building to break contact, then stay out of its search cone. Let the group catch up before you sprint. At bus 7, a marked refuge or the clinic you can read the map in peace.
- Rescue groups of 11, 14 and 17 in any order. Start at the works, the cinema or the dock. A group can reach bus 7, a powered clinic, the barge or its own train platform. Movement interrupts the short boarding shot. A pulse nearby gets a reply from one resident.
- Open **Log** with **H**. Received calls remain available even if a fight cut them short. A gold light marks a message you have yet to hear. The log shows where each passenger went and holds a separate city guide. You can mark the studio without waiting for the first escort.
- All eleven people from the works follow you. Slow down to let them catch up. **Halt group** orders them to stay put. Use the same control to call them back. If this is the first rescue, watch Lada at the bus door. Both the sound and the caption mark an unexpected third knock. If the recording is still a new lead, Nika calls you to the studio. You can turn away at any point.
- Look for Lada, Maya and Egor. Recognise the gap between each pair of notes and play it back. The four dots show the same beat if you play silently. Once safe, they answer through the log even if you missed the first exchange. Lada shortens escort pulse recovery by a second, Maya adds four seconds to delivery jobs and Egor cuts flood damage by 40%.
- At 25 survivors, try the studio desk. Set the strips so the sounds leave room for the reply. A hint moves only one strip. Choose a soloist and confirm to go live. The first broadcast stays in the archive and the city responds to the arrangement. With all 42 safe and three echoes, you can broadcast the Choir directly or as a second recording. The Rain Shrine has clues. An old port checkpoint keeps its last choice as a transcript.
- You begin with two cells. A group borrows one until arrival. Spend the other on a bridge, the clinic or a jammer. Recover cells from relays or find more through exploration, courier jobs, companion walks and optional arcade challenges. A street win at a shelter removes a patrol.
- Four M markers connect the surface to nine underground halls. On the lower line, high water comes every 24 seconds. Wait on dry platforms, accounting for the back of your group. A pump drains its own branch. Two powered pumps let you decide between draining the railway permanently and sending one train for a group. If you send the train, meet it at the designated station within 29 seconds plus at most three seconds earned on the grates. If you miss it, call again from the hub.
- The map opens Character and Crew. Vega rides faster, Ruslan withstands more damage and Kira has a longer pulse range. Pick a different crew member to invite them on a walk. Walking together, reaching the heart on the map and answering their question awards a bond point and your choice of resources. Each walk has one persistent outcome per profile. Close relationships confer further field bonuses listed in the log.
- The diner offers three timed routes. Turn into corners early on the bike. Impacts cost time. Take each of the first two handoffs at 22 km/h or more without a recent collision for three extra seconds. Tight turns need room for your wheels. If blocked, let off the throttle, back up a little and turn out of the way. A reminder replaces the speed readout if you keep pressing the accelerator against an obstacle. Your first delivery on each route awards a cell. In an escort, holding your position and keeping the group close can be worth more than a sprint. Use a pulse to stun nearby drones or reveal stashes.
- Progress is saved on this browser. The city has a separate checkpoint from the archive and shares the hero, gear, bonds, XP, cash and best arcade scores. The Three.js renderer loads on entry to the city. Devices without WebGL 2 have an overhead route view with the same missions and parked vehicles. The 3D view also runs live traffic. Cars brake for pedestrians. Leave time to go around a stopped queue. When the graphics context recovers, the view switches back to 3D without leaving the mission.

| Field action | Keyboard or mouse |
| --- | --- |
| Move on foot | WASD or arrows |
| Look around | Move the mouse after walking or clicking the street. Drag or use Q/R if mouse capture is unavailable |
| Toggle mouse look and cursor | Tap Shift at rest or press G. Escape also releases the mouse |
| Interact | E or the action prompt |
| FM receiver, tune down or up | T, Z or X |
| Save bearing, range ping | F, V |
| Receiver notebook | ? on the dial or FM in the map |
| Answer or use an instrument | Number keys 1–9 or choice buttons |
| Leave a room | B or go to its door |
| Jump on foot | C or LB |
| Start a series, use a heavy strike | J, K or RT, X in combat |
| Block, parry or dodge while moving | L or LT |
| Sprint or boost | Hold Shift while moving |
| Summon or park bike | B |
| Steer bike, accelerate, brake or reverse | A/D, W, S |
| Ask group to wait or follow | B |
| Pulse | Space |
| Map, pause and waypoint selection | M |
| Radio log | H |
| Close panel or return to menu | Escape |

Touch the lower half of the left third of the screen to put the stick under your thumb. Pull past the ring to sprint. The base follows long strokes. Drag on the open view with another finger to turn or tilt the camera, pinch to zoom and double-tap the view to return behind your character. The thumb on the stick stays in control when it crosses the screen. On-screen buttons take priority.

Standard gamepads use the sticks, bottom button for interaction, right button for pulse, left button for bike or group, right shoulder for sprint and Start for map. Use the directional pad up and down to select panel actions.

### People of the port

Look for speech bubbles on the map. Stop beside a neighbour on foot and use **E**, the name on the screen or the first pad's A button. When you are also near a door, the neighbour keeps a separate button (**U** or the left trigger). Select an answer by number, D-pad or tap. Opening a conversation pauses the port clock. The map can follow a worker for one meeting, including while riding. A second tap on the same name restores your destination. Meeting the person also restores it. A saved pin stays intact.

- Asya can light the walk from the Works to the bus, or illuminate the underground handrail towards the west pump. In the light a group keeps up better. The handrail reduces surge damage.
- Lev has a single first-aid kit. Spend three seconds by its blue ring at the quay or by the west wall of the clinic. Whistling wakes the doctor. You can then recover by the clinic windows as well.
- Taya leaves a flask at the Salt Market or behind Container 07. Go on foot. The amber stamina bar means you can sprint freely for thirty seconds.
- Marek can steady the west rafts or keep the east pontoon afloat. Finish a crossing before moving the attachment. The Fish Market platforms stay unchanged.
- Talk again to change a decision. A worker must carry the equipment, including on the way back. Follow them or leave and return. Try the equipment before your next visit.
- Stop near two people talking at a market, outside the studio or at Salt. Depending on the time, the place and what you have done, you may hear an exchange. Taking a bike, going on a job, starting a call or moving away ends the exchange.

Use `npm run test:dead-air-underpass` for traffic, grates, underwater timing and the opening gestures. Use `npm run test:dead-air-neighbours` for walks, deliveries, live equipment, old saves, conversations, projection tests and the mobile UI.

## Photography

In the 3D port, press **P** or open the map and choose **Photo mode**. This also works mid-jump, on the roofs, on a bike and in the metro. Indoor conversations and the collar camera have their own framing. The map-only fallback keeps its ordinary controls.

- Drag to orbit. Tap a point to focus on it. Pinch or turn the wheel to zoom. Two fingers can also tilt the horizon.
- Use the arrows to turn, **− / +** to zoom, **W / S** to adjust the framing and **Q / D** to tilt. **V** or the circular arrow switches between an orbit around the character and the original game view. **F** changes the aperture and **C** changes film. **R** resets the camera.
- On a pad, use both sticks, the shoulder buttons for zoom, X for film, Y for focus, A for a picture and B to return.
- Choose **Save frame**, or press Space when the view is focused, to save a PNG locally without the interface. **P** or Escape returns to the game.

## Ginger and the collar camera

From the port press **M** and choose **07 Ginger** or start the five clues in the Archive. Tap the objects in the studio to magnify them. A gold check marks a discovery. After a false lead use Clue to hear the current question again. Once you find the cat, use the same map entry or visit him on foot near the east pier. His camera has its own clock. You can return with **M** or B on a controller. The courier, escort and street checkpoint remain where you left them.

Stand still for a moment. A scent trail turns around buildings and leads to a moving clockwork mouse. Use WASD, arrows or the left stick to follow. Hold **Shift** or push the touch stick past the rim to dash. Slow down before getting close. When the marker turns green, pounce with **Space**, the on-screen button or A on a controller. Recover the three recordings in any order in 89 seconds. After a win, replay the piano phrases from the collar menu or try **Night watch** with 30 seconds.

Your first claim grants 225 XP and 120 credits. Keep one charm active at a time. Metro cuts sprint cost by 22%, Radio adds two metres to pulse reach and Engine adds 2 m/s to the bike. Another win lets you swap. A win is saved before the selection, so you can also claim after reloading.

## After midnight

In Port Aurora, open **Map → Crew**. A radio symbol means you have something specific to ask. You can also select **Reply** beside an eligible call in the log. Try asking Vega about the jingling keys after a fast ride. You may bring up a shared walk instead. The question depends on what you left behind. It changes again when Nika asks about the recording.

Tap a choice or use the number beside it. The speaker button replays the line and gesture. Choose a place and listen. If you say the wrong thing you can try again, or make a small gesture and wait for the other person. With Grom, try taking off your own gloves. The camera follows his hands. Still images of the same moments take over on devices without graphics acceleration. Reduced motion limits camera travel.

Each person has one opportunity to answer a call or recall a walk for 25 XP and one step towards a bond of three. A walk takes priority. Replaying a recording never spends this opportunity. The question is available outdoors between jobs, until you reach three steps or are ready to finish a promise. Friends can play a synth phrase together for free. You can give a tape for 50 ₡. The choice between friendship and romance belongs to Car 07.

In Car 07 your guest can remember a clumsy answer and the walk in the same conversation. Each spoken memory lights up as you hear it. **To the promise** brings both choices within reach on small screens. You can answer before playback finishes. If you broke your promise, make amends here first.

Run `npm run test:dead-air-dates` and repeat with `ENGINE=webkit`. Supply `BASE_URL` for a preview or release. The tests include the recording signal, device speech fallback, remembered gestures, old saves, tap targets and the transition back to Car 07.

## Six walks around the port

Open **Map → Crew**, choose someone other than your current hero and select **Walk**. A companion will keep pace, make room at corners and sometimes show you the way. **B** or **Wait** asks the other person to stay. Use it again to call them back. A broken promise still needs to be resolved in Car 07.

Near the heart, stop together and press **E**, the action button or **A** on a controller. You can answer immediately. You can also use the two blue buttons or the left and right arrow keys to leave a four-beat phrase. A fifth gesture starts a new phrase. You can stop partway and the other person will fill in the remaining beats. Each walk has a different pair of gestures and a personal response to a full phrase. There is no timing test.

| Partner | Place | What you can leave |
| --- | --- | --- |
| Vega | Salt flats | Two sets of prints or a course for everyone |
| Ruslan | Last stop | A punched ticket or a doorbell |
| Kira | Behind the club | Dance steps or a morning poster |
| Sol | Water's edge | Two answering lights or a lit lantern |
| Grom | The swing | A place to sit or the swing on a trolley |
| Nika | Canal railing | A heartbeat or the station jingle on side B |

Your answer grants 100 XP, one point towards a bond of three and either 150 credits or a cell. It never decides romance. Come back on foot while free of other jobs, or use **Return** on that guest's Crew card to get directions. **Echo** plays back the phrase at the landmark. Play alongside it without overwriting it. **Recording** plays a follow-up message specific to the choice. Older saves that have only the choice get the same trace and message.

If you left at least one beat, open that companion's **Car 07 → Mixer**. Press **Synth ↝ Echo**. Each gesture places a note on the early or late half of one beat. Undo works until you leave the desk. Press **Record** to keep the new mix. You can still edit the bass, beat and field recordings. The guided music request has its own pattern.

Run `npm run test:dead-air-walks` and repeat with `ENGINE=webkit` to check the rigs, both choices, mixer, saved journeys, mute, playback, language changes and missing recordings. The browser checks accept `BASE_URL`. The movement and save tests run with `npm test`.

## Car 07 and the two sides of a tape

Pick **Car 07** on the title screen, on the city map or under Crew. The window seat is available before the first chapter. Choose one of six adults. The conversation can recall a previous reply, a walk or the barge. Promise how you will use a tape. Pick one of two sounds to trace its route through Port Aurora. Come within reach of the tape drone and press **E** or tap the action prompt. You keep the sound and earn 25 XP. Routes start outdoors with no job in progress.

- A or B alone unlocks one ending each. To splice the two recordings into a third ending, use the mixer. Listen to the rhythm and repeat row A on B at the indicated offset, wrapping after step eight. At least one pad must be silent. You can use any bass, lead or drum rhythm. Record the mix to keep it. Play your saved tapes from the city map. A personal tape yields to combat through the last impact, to the radio probe and to the rooftop projector. It takes priority over the station.
- **Riff** restores a starting pattern. Tap a pad to toggle a note. **Undo** restores the last edit. Four speeds, two field tracks and an eight-bar progression play through the local synthesizer. **WAV** renders two passes and a tail in stereo at 44.1 kHz when offline audio is available. Sounds are synthesized. This feature does not use a microphone.
- The game asks for confirmation before committing the ending. A broken promise can be repaired by recording both sounds together and sharing earphones. Choose friendship or romance to put the contact on call. Either relationship grants the same power. Use **Y** on the keyboard or the map to request help in the right situation. You can change contacts by revisiting the carriage. The six guests help with the bike, the escort, a delivery, flood water, integrity or a pursuit. They share a cooldown. Re-recording never awards more money for an ending.
- In the evening meetings, play a short request on the synth or pay 50 ₡ for a gift. Listen to the example or display the steps. Friendship and romance have different replies. Breaking a promise affects support in the archive until you make amends.
- After finding the three mice with Ginger, ask Ruslan about ticket 43 in Car 07. Restore the three parts of the trip in sequence. Pick an arrangement for the street player. You can return to it later.

### In the lamplight

Open any unbroken friendship in Car 07 or visit a window seat on the first night. Choose **In the lamplight**. Drag across the table or use the slider or left and right arrows to catch a reflection. Pick the detail to hear its story. Look again for the second one. Switching off the light starts a shared pause. You can turn it back on at any point. Nika asks for eight seconds. An interrupted pause keeps the previous memory. The last story you shared changes the partner's next radio reply when called with Y, even after reloading. The ability, bond and ending stay yours to choose.

### Garage, cinema and equipment

Explore the garage and the cinema in either order. Both have a physical prop puzzle, an installation you can preview before fixing its state, and a red phone. Compare the records for seat B14. Dial digits persist when moving between phones. Revisit after the call for the aftermath.

**Character → City loadout** opens Vega’s workbench. Drag the bike to look at its hardware. Without WebGL you get a side drawing and a pixel rider on the road. Try the stock bike, one of four other presets or any of 27 combinations. Changes take effect only after Install. These swaps are free. Paid upgrades still count. The gyro rewards controlled throttle exits, the winch tows a tight convoy, the mirror catches one impact, and the decoy can lure a patrol away. Spend charge to repeat a pulse or briefly phase through danger. A module replaces another effect, raises its cost or increases its cooldown. Keep stock hardware on any socket. The loadout applies to the port only.

### Kira’s night shift

From the street open **Map → Character → Kira’s jobs** to mark Salt Diner when free. Talk outside. There is also a shortcut to the workbench by the orders. Ride the bike with **B** or the on-screen key. The ring takes deliveries within four metres. Watch the arrow through the junctions.

Each run pays 130 XP and 100 credits. Each route awards one extra cell on the first win. The timer falls by 1.5 seconds on a hard impact. A clean rolling handoff at 22 km/h or more adds three seconds at the first two stops. The personal best counts seconds of play without those adjustments. Only runs with a known start time can beat it. Old saves retain their deliveries, equipment, best remaining time and progress.

| Run | Base time | Optional star on the bike |
| --- | --- | --- |
| Until morning | 51 s | Take the batteries from Vega to the clinic without a crash. Ease off the throttle to arrive at 18 km/h or less. This costs the second time bonus. |
| Three years of mail | 48 s | After pickup hold boost for 24 uninterrupted metres or launch out of a drift with the gyro. Make a rolling handoff at the dock. |
| The port sings | 38 s | Pulse within 24 m of the jammer before handing over at the diner. Pulse again within 24 m of the studio after the diner, before crossing the last ring. A banked Replay works. Phase spends charge without transmitting. |

Finish on time to keep the star. A missed star leaves the ordinary job and rewards intact. The three stops change the sound of the street. Walk back to the clinic, the shrine and the diner after their respective deliveries. The last tune lives on the music fader and yields to FM and the player’s own tape.

## Arcade and archive

- **Archive** uses the player's chosen fighter, RPG upgrades, rank and bond bonuses. Retry after a loss to keep partial XP and credits. The engine, pulse and frame groups improve races, shooters and street games respectively. The three-digit receiver lights up each correct digit. Two close relationships open the third archive ending. New Season + preserves upgrades, bonds, the cat and records.
- **Arcade** opens all nine games for one to three players. Fight off waves in the docks, duel over two winning rounds, race across the roofs, jump motorcycles over barriers, slalom through the harbour, drive a 3D highway, run along a causeway, fly over the canal or rescue a city together. Races accelerate automatically. Aim for the top three including AI opponents. Nitro can overheat. Drift out of corners, flip over hurdles on the bike and brake against currents on the canal. Counter on yellow in brawls. In duels, parry yellow and jump over red. On the roofs, take the upper route to find recordings. In both shooters, touch cyan beacons to break the Jammer’s shield.
- **Online** uses the same arcade rules for two or three separate devices. The host sends a five-character code or invite link. Guests press Join. Suggest a game or the team variant from the room or results. The player at the dial can pick a request. Only the host presses Start. This requires no voice chat, votes or ready check.
- **Night show ×3** works on one screen and online. Each seat picks a game in turn. P1 gets the third pick in a pair. The host can end the set. Rotating the dial on one keyboard uses P1 left/right and Z, P2 A/D and F, P3 J/L and O. The DJ's gamepad can run the menu. The regular one-game start is still there.
- Finish three rounds together to save a strip of actual game pictures as a PNG. Win at least two **different** games to cut Side A. Choices, scores and calls become a new 16-bar synth instrumental. Listen in the results or later from Arcade and save it as a stereo WAV. The last three musical codes live on this device when storage is available. Neither images nor audio are uploaded. An active show resets on a change of lineup.
- During an ordinary game C / T / Y, LB or ♪ sends a short call for your seat. Reply with the same button on your own controls. Moving left in a race signals an overtake, a fallen runner can ask for help and a rider holding the relay can offer a pass. These calls don't steer, spend energy or score. City rescue has a separate response that costs energy.
- After a match the host returns everyone to the room. If someone is reviewing a replay, a short countdown gives them up to eight seconds to finish. A change of lineup interrupts live play and returns friends to the same code. If the host leaves, the next person takes the controls in the lobby. This requires up-to-date clients. No one takes another driver's place during play.
- Arcade and online use equal starting stats. A shared result shows all scores. Local races use split screen, online races have an individual camera on each device. In team games, individual scores reflect contributions.

### Last service

Use the city map or the ninth arcade slot. In an online room, select **City · Rescue** on the host. This timed outing shares the streets and collision map of the solo port. It has a fresh emergency crew and weather. It never advances another player's solo story. Up to three people can play locally with individual cameras. Each remote guest has a full viewport. An overhead map plays the same simulation without WebGL.

- Turn with left/right and run with up. Down backs away. On the touch pad, drag diagonally to turn while running. **A** gives a short dash. Hold A near a disabled ally to revive them, a relay to restore power, or the bus after meeting your targets to board. **B** shields a nearby group, reduces panic and can reflect a drone's pulse. B also lets you step off the bus to help.
- Use **C**, **T**, **Y** for P1, P2, P3 respectively, or LB on a gamepad. Hold for the overhead chart. Tap for a six-second beacon. Tap when a teammate is calling to give them a protective shield or get them back up for 31 energy. Two simultaneous helpers split the cost. Holding the map never transfers energy. Online uses the P1 controls on every device. Follow the coloured arrow to the next turn. You can ignore suggestions and choose another route.
- Bring each family within reach of 07. It takes passengers on the move. A panicking family stops. You can find them again once they calm down. Vega runs fastest. Ruslan shields for longer. Kira has a smaller towing penalty. Stay within six metres and in sight of a teammate to recharge together. The bus can heal you. A lone incapacitated runner returns at the bus after eight seconds.
- Night service lasts 174 seconds. Save 9, 12 or 15 people and power 1, 2 or 2 stations, according to crew size. Saving all 18 bypasses the power requirement here. **Red tide** always needs all 18 and all three stations. Its limits for one, two or three runners are 158, 116 and 91 seconds. Each person must board before time runs out. Winning unlocks a pass on the device. At a surface metro entrance in free roam, open M to travel to another station. This service is unavailable during jobs and chases.
- Three groups with lanterns can take a marked detour. Bring a lantern through its amber circle to bring the lights back on. Watch for the chain of streetlights helping the other runners. Closing the doors starts a short departure shot.
- The gold station boosts speed. The green station improves visibility. The purple station interrupts drones. Gate repairs persist throughout the run after the bonuses wear off.

### Relay 89.9

For two or three racers, change **Free for all** to **Relay 89.9**. It works on the freeway, the side course and the canal. Race train 07. Two distinct riders must collect at least two charges each while carrying the tape. Both riders press up when close together to transfer. On the side course ride on the ground for the handoff. Recover dropped tape with up. Use detours, pass or ease off at the three signal interruptions. The first racer across can still help a teammate. Relay results have separate highlights and do not replace personal course records.

Every handoff offers a choice. Tap up again as the exchange reaches gold to accelerate together, or hold off for cooling and charge. The highlighted helper can feed 12 of their own charge into the link. This strengthens the launch or gives protection on cooldown. The delivery time is final when the tape crosses. Active teammates have up to four more seconds to get home. Finished machines coast visibly and stay solid.

### Road club

- **Sunset freeway** uses one WebGL renderer with up to three cameras. The white triangle marks your car and the gold diamond estimates where your momentum will take you over the next five ticks. Pull out of the slipstream before pressing A and release before the heat warning locks nitro. Use Down to lift off. You start at rest. The inside of a bend is shorter. Weaving and pushing against the rail cost speed. On a bend, hold B and steer into the turn. When the amber signs turn turquoise, release B and straighten or countersteer. Catch the slide before you touch the rail or another car for a burst of speed. You can earn one per bend. A coloured chevron at the edge of the screen points to the nearest challenger on that side. Its tip turns white when the cars draw level. The steering rack takes time to settle, especially in the rain. The front wheels load under braking and the tyres go quiet in the air. Contact slows the closing car. To earn an overtake, drop at least 3.1 m behind and pull clear or cross the line earlier. The two forks at 1,520 m and 2,990 m trade the cooling gutter against a jump. Steer across to the floating ring after the ramp. The car lands automatically. The 2D software renderer preserves the same physics.
- Enter from **Vega's garage** in the city and place on the podium to learn Vega's corner exit. On the street bike hold turbo while accelerating around a bend. Straighten the wheel while still holding turbo to spend the banked charge. Braking and impacts cancel it.
- The first solo arcade drive opens on a free course. The story, garage and free drives each allow **one rewind** after the first second, until your axle crosses. Press R, the left bumper or the double triangle. Time rolls back roughly three to five seconds once enough tape is available. You get a second to prepare. With reduced motion the game goes straight to the new starting point. The revised run keeps its story progress and rewards and skips the score record. After losing, choose **Same course** to retry the same layout. **Review** plays a slow-motion clip with Vega explaining the recorded move. Watch your speed and the five control lights. At a missed gate, the gold marker stops at the impact and the turquoise arrow shows where to aim. Drag the timeline to leave the analysis. Photos always use a clean frame.
- Select the solo club circuit for a consistent layout. Your best run returns as a translucent ghost. Switch back to a free course on the arcade card. The club record stays on this device. If you have an earlier rolling-start tape, it paces the first attempt. Its time stays in the archive. Standing starts have a separate record on each course. Club trials, the Midnight league and multiplayer have no rewind. The result screen has a local replay until you exit. Skip to race events, switch drivers, choose an angle, change speed or scrub the time bar. Photo saves a clean PNG without the dashboard. WebGL adds four driving views and five replay angles. Switch driving views with V, the right bumper or the camera icon. Check the centre and side mirrors from the cockpit. A narrow view uses the centre only.
- **Dock bikes** accelerate automatically. Jump once with B when the light strip reaches your wheels, even for two barriers. The bright centre targets the charge pad. Hold ↓ under a drone. Flips are optional. Blue arrows show which turns still fit if you let the bike fall normally. Holding ↓ can interrupt a flip by landing too soon. The gold → catches a rail. Follow its arrows. **Harbour boats** can slalom for charge, follow gold buoys or bank current in a turn with B. Both courses support passing for charge, defending it and racing for contested pickups.

**Finish.** Everyone accelerates automatically. Outside the cooperative relay, the first human to cross the line starts a four-second clock for the other players within the 90-second limit. The scoreboard uses interpolated crossing times, with exact ties sharing a rank. The three named competitors can still race during the run-out. Cars continue straight through the timing line before braking. Each one follows the car ahead and stays solid. A classified car gives way to one that is still racing. When the clock expires, a driver still on the course coasts to a stop, keeping the car on the road or following the ramp. Times, places and distances stay locked. The results show the leader’s time, gaps and remaining distance for any unfinished driver. A finisher keeps a local PNG. Online, each player gets their own view. In local split-screen the first human triggers the group picture.

In the last 165 m, draft for ten consecutive ticks, then lift and press A with at least 14 charge to sprint once. The ready signal lasts 0.4 seconds after leaving the draft. On bikes land left, up and right over barriers in any order for a bonus before crashing or taking a rail. In a boat, riding behind a rival through a contested buoy preserves momentum. On the freeway, enter the water at 60+ heat and stay in the gutter for the extra push.

### Voice of the seven

In the solo Arcade, cycle P1 to ride with Vega, Ruslan or Kira. Each has a distinct machine, posture and engine sound. All three handle the same. In the port you ride as your current character. In a shared race each pilot keeps their own bike. Small portrait screens show a narrower view at the same look-ahead distance. In landscape the touch controls flank the track. On a shared phone the touch controls are for P1.

On a solo Arcade or port ride, light one antenna in each district. Land a flip after clearing a barrier, complete a rail or hold ↓ with A to boost under a drone. The three fragments can come from different rides. You must reach the line to keep them. Every place counts. For a golden tape, finish first, use all three techniques and light all three antennas in **one** race. The recording at the bus is available without the medal. This side story has no effect on Archive requirements, league standings, online rooms, XP or cash.

With the three lights on, follow the route from the result screen or visit Bus 07 at the studio after your current job. Play the tape and release the auto-stop. Decide what the passengers will hear. The driver remembers your cut on later visits, and you can rewind and change it. An escort and the main last ride retain priority.

### Breakwater and the lights

Choose **Breakwater** on the Arcade 3D race card or at Vega's garage. Open the pits to rotate and inspect the three cars. In solo you can pick a driver. The selected drivers in multiplayer keep their seats. Both free racing and the club circuit have a dry line. For more speed take the white crests on the right, left and right. Stay in the foam long enough to get a kick and 24 charge. Deep water slows the car. Aim for each ring **before** leaving the ramp. Speed and direction at takeoff set the landing. The two club records stay separate. A room with an older client uses Sunset.

In a 3D race outside the relay, finish and switch from the camera to **On the line** to check the rear-axle sensor at your recorded time. The dots are the transponders. When the difference is under a millisecond the timing display expands to show both interpolated times to six decimal places. Save either view as a PNG. A close rival may pass you after timing has stopped.

Trigger a wave boost and cross the stripe to light the outer beacon. A relay crew can share the work. On the result screen return to the port, or use the log to find the old lighthouse behind the docks. Give it a pulse on foot. The two lamps keep working after you leave.

### Midnight league

Enter at Vega’s garage or from the single-player Arcade card of any race. A season has three legs. Choose a remaining course and a rival you have yet to challenge each time. The podium grants 5, 3 and 1 points. Beat the selected rival for a bike part. An extra point is available when you first spend one second in their wake, 4–26 metres behind them. Leaving the wake drains the partial signal. Completing it restores 24 charge. Ties in the standings go to first places, then the most recent results. Finish a leg before leaving to save it. The series, personal parts, fitted part and cups are stored locally under `dead-air.midnight.1`. Changing the port bike cannot increase race performance.

Fit one part at a time. Kai doubles initial acceleration response for half a second on a standing boost start. Ruta returns stamina when braking from speed. Zero halves the cost of sustained sprinting on a straight. Winning the series lights the bike gold. Go inside the garage and inspect the helmet to find the cup.

### Rooftops, ring and relief convoy

- In the **Steel ring** and **Exclusion zone** cards pick the first fighter or enter training. All ten drills run the combat simulation without awarding XP or saving progress. The two rows under the portrait show health and charge. The blue strip shows B recovery. Guard strain drops after you let go. A second player in a duel is a rival. In a street fight the crew shares the goal.
- Up + A launches. Release the controls, then hit A when the target is airborne. Down + A sweeps. Press forward + B close to throw through guard or back + B to roll for 14 charge. A + B spends 24 on an elbow or 100 on three hits. In a duel, tap down on yellow and hit A to riposte, jump over red, or attack from a jump with A. In the street, time B on yellow, follow up a partner's hit to share energy, or hold B without moving beside a fallen teammate. Each teammate can get up once. A throw can knock through a group. Lure a gang into a marked lane, then sidestep.
- On a clean ground hit with A, release A and tap B alone when the pink mark appears. This spends 36 charge. Vega passes through, Ruslan sends a rival into the crowd or the wall, Kira can follow her opponent up with A. The A+B touch key enters a simultaneous press. All three duel seats fight at once. The middle spot rotates with each round. Use left and right to face a specific side.
- A lilac badge flags armour. In a street fight **B** turns gold when a fresh press can counter an attack on you or your partner. Small colour marks above the button show who can respond on the couch. Online, each seat gets its own cues. Watch the score strip for follow-ups. Two rescuers lift a fallen partner together.
- At **Sol’s market**, let the red strip lock onto you. Lead a rival onto it and step out before the lights meet. Getting caught costs 22 health and up to 24 charge. A successful trap awards 300 per rival and disables one return rush at the pump station. Close the distance to the Warden in the gold circle. When he turns back and the arrows go red, move up or down. The relay breaks when the Warden falls, even if his crew is still standing. When the street is clear, release the buttons and hold B on the invitation to reach out to him. The crew gets the tape either way. After offering him a hand, stop by the pair at the eastern docks in daylight.
- Choose **Fight review** from the results. Jump between contacts, drag the strip or step with the arrow keys. You can play at quarter, half or normal speed. In a solo bout **Play from here** gives control shortly before the exchange, then compares damage dealt and taken. No XP, credits, save changes or second set of rewards. The recording lasts until you leave the results. In multiplayer every seat can review until the host leaves or restarts.
- In **High tide** dash through the spikes on foot with B to get the dash back. Across the canal, press A at the edge, B near the peak, then A again. You can press the last A just before the dash ends. The landing light predicts first contact on your current line, including moving decks. Adjust with left and right. Cassettes refresh B.
- Hold up under an anchor to catch its cable. Pump with the horizontal controls and release up in the gold sector. A clean release lifts teammates who fall through the updraft. Hit all nine releases for 2,100 points. On the high walks, use B at the tape to slide down the wire. Jump from gold or drop with Down. Every upper tape stalls express 07 for 1.6 seconds and adds three seconds to the crew clock. Beat the nose of the train to the tower for 1,900 extra points. Land on the tower roof and reach the mast. From the city's depot roof, a win unlocks a second mid-air C for 18 stamina in Port Aurora.
- In a group, steer forward to catch a tailwind if you fall behind. The camera can bring you back alongside a friend. If you've left the controls untouched, change your input to rejoin. The first arrival starts an eight-second window for the others and can hold B to help them up. Rooms with an older player or relay use the old movement rules for everyone.
- Online, look for white brackets around your number. In portrait mode your coloured arrow and the little train run along opposite sides of the rail. The move hint sits below the controls. When everyone and the relay support it, your device shows your next step, jump or dash immediately. A late rescue or a change of direction by a friend can correct your position. The room agrees on the landing after a rescue, recordings, points, photo and finish. The match keeps running while you use the mixer.
- Listen for **07**, **M** and **✦**. Below you, three rooms respond to their calls. At the tower, watch the windows. On a win replay any recovered voice. In solo Arcade or the port, choose an unanswered call to mark its payphone if you have no other commitments. Walk there yourself. Listen again, match the clue to a destination and see who made it home. A wrong guess earns a hint. A right one opens the route and pays once. In the Archive or with friends you can follow up later through the port log.
- On the **causeway**, climb to pick up a downed drone or go low to retrieve a dropped one. Briefly releasing A charges a shot that cancels red fire. In **Corridor zero**, release A in a route box, then protect your chosen medical or freight barge. In either mode, let go of A near a downed teammate to assist. Split up at the Jammer's cyan contacts. The results list individual contributions.
- Watch for a gold warning at the start of each Jammer layer. On the train release A, then press it once when the charge is ready. Its strength is ×4. The first twelve ticks of charging during the reply count double. Over water steer through the ring. A real crossing during the white lead-in also counts when it turns gold. This cancels the opening volley and helps the sender. A delivered drone adds spread, the medical barge adds protection, freight recharges B. Dodging instead still works.
- **Keep the barge intact.** Medical boats offer repairs and up to 1,200 points. A freighter attracts more attention, grants spread fire and pays up to 1,980. Stay until it leaves through the lock. Each unblocked interceptor costs a hull point. Absorbing a hit from inside the guard box costs 24% charge split across the available pilots, unless protected by a cell or pulse. A damaged delivery pays half to the launch crew. The second half on a clean delivery is split between launchers and anyone who stayed close for at least 65 ticks.
- **Night cabs.** Bring home an upper recording, drone or barge. At the results, tap a recovered channel to hear the account from that route. In solo arcade or free exploration, choose the phone to set a destination when the route is free. The port log also keeps the leads. Walk to the marked phone. Press E and choose a destination. Each of three callers can be identified from any one of three accounts, and a wrong guess gives another clue. A match earns 45 XP and 35 credits once and opens a permanent two-way trip from the bus, fish market or temple. Return to either phone on foot when free of jobs, pursuits and other passengers. Skip the ride at any point.
- **The other end of the line.** At the clinic, the cinema and the docks, look for the surgeon, Rita and the dockworker. Approach from the street or pick their name at the door. They can mark an echo on the map. Visit the alley, Sea Station or the broken beacon and collect it. A second pickup button also marks the route back. The port log (H) remembers who is waiting. Already have the tape? Play it immediately. Choose a response with 1, 2 or a tap and look at what changes beside the speaker. Come back to try the other answer. No new gear, charges, time limits or story prerequisites apply. The changes survive a reload. Existing discoveries count.
- Listen for the return signal after a Jammer falls. On the waterfront the crew can put the crane back into service once the relay is gone. The fighters stay in the ring through the final bell. In supported arcade games you can save the last shot as a PNG on the result screen. The game makes the image locally.

| Seat | Directions | A | B |
| --- | --- | --- | --- |
| P1 or any online client | Arrow keys | Z | X |
| P2 local | WASD | F | G |
| P3 local | IJKL | O | P |

On one keyboard sit in the order P2, P3, P1 (or P2, P1). P1 can also use right Shift, Enter and Backspace for A, B and call without reaching across anyone. Solo and online also accept WASD, Space and left Shift. Touch buttons control one player per screen. For couch play use a keyboard and/or standard gamepads. With fewer gamepads than players the pads fill the last seats. Press Escape to pause a local game. Online matches continue in real time.

Russian, German and English use the catalog preference. Browser speech is optional. The speaker mutes and stops all sound. Language, mute, best scores and the campaign are stored on the device. If storage is unavailable, progress lasts until the page closes. All story dialogue is scripted in three languages. The game sends no dialogue or profile data to a language model.

## Music and art

Select **89.9 FM**, the disc, **N** or **Select** on the first controller. The first interaction enables audio. You can listen without a Suno account or a connection to Suno. On the desk, press **1**, **2** or **3** to keep one recording, **0** for automatic direction, **M** for the master speaker and **Esc** to close. On a controller use the D-pad, A, B, X and the shoulder buttons. Local action freezes while the desk is open. An online match continues with neutral input from the listener.

The station follows the story. It waits out brief encounters in the streets and brings in the fast cue immediately for the Warden and arcade. A manual selection overrides scene changes. Three records generated for this game on Suno Pro are streamed from the game server. Each keeps its own playhead during a visit. The club cut of Redline starts at the lift into its first full pulse. Choosing it yourself for the first time starts at the intro. The station mixes back before the silent tail.

| Key | Record | Automatic scene |
| --- | --- | --- |
| 1 | [Salt on the Windshield](https://suno.com/song/c7800538-f792-4b60-a93a-8b9973713a2a) | The title, streets and open air |
| 2 | [Platform Underwater](https://suno.com/song/a41fe73f-a5e1-4b70-8da5-16cd68f29371) | Conversations, interiors and Car 07 |
| 3 | [Redline Ferry](https://suno.com/song/ebe0ed10-9718-4fae-b6c7-279ab2b36b62) | The arcade, races and longer fights |

Set music, effects and speech individually. The speaker still cuts all three. Station choice and levels persist under `dead-air.mix.1`. The moving bars show the actual music bus before the shared master. Recordings have their own volume control. Music dips during narration and important rhythms. The three procedural arrangements are available under Synth and substitute for inaccessible music files. The old Floodline embeds are retired. They are outside this soundtrack.

- The [moodboard](moodboard.html) opens locally with internet access for the linked previews. Source references are separate from the game's original images, animated sprites and 3D meshes.

## Development

- `npm run test:dead-air-courier` drives all three routes on the stock bike using the on-screen directions. It checks workshop controls, speech output, fallback, timeout, personal records and return visits. Repeat with `ENGINE=webkit`. The two UI scripts accept `BASE_URL`. The sound check renders an isolated mix locally.
- `npm run test:dead-air-studio` checks actual samples before Web Audio output, scene and station changes, a blocked song, faders, seek and mute, the controller, city and race sound, and fast three-player event sequences. Use `ENGINE=webkit` to repeat in WebKit. Browser output samples establish digital signal levels only.
- Regenerate the short original sound banks with `scripts/dead-air-foley.py` and `scripts/dead-air-street-foley.py`. Both use Python, NumPy, SciPy and FFmpeg.

- `npm run test:dead-air-signals` covers the radio log, the three favours, boarding, the eight-beat desk, ticket 43 and friendship or romance across screens. Run with `ENGINE=webkit` for the other browser.

- `npm run test:dead-air-performance` checks word timing, silent playback, arm speed, dialogue cuts, eyelids, gaze, hair motion and Car 07 memories in three languages. Use `BASE_URL` to run interface checks on an existing build and `ENGINE=webkit` for WebKit.
- `npm run test:dead-air-cast` checks mesh bindings, seam continuity, expression, locomotion, recovery from old water checkpoints, photo exports and the map fallback. Use `ENGINE=webkit WK=1` for both browser checks and `node scripts/dead-air-stride.mjs --stress` for 20 frame rates.
- After changing the cast, run `node scripts/dead-air-actors.mjs`, `node scripts/dead-air-ring-bake.mjs --write` and `node scripts/dead-air-broadcast.mjs --write`. The last one needs Chrome or Chromium, FFmpeg with libx264 and cwebp. It records five silent scenes using the same port and rescue drivers as the tests.
- `npm run test:dead-air-midnight` checks the three AI controllers with human input replay, late counter-passes, simultaneous finishes, all three routes, the three personal upgrades, the garage trophy, scoreboard, save and mobile controls. Run `node scripts/dead-air-weather.mjs` for road captures and `node scripts/dead-air-wheelhouse.mjs` for camera and mirror checks. Add `REDUCED=1` to check camera stability.
- `npm run test:dead-air-fighters` checks counterplay, armour, character moves, control rotation, 3D grips and foot planting, replay seeking, the optional helping hand in both renderers, mobile and desktop review and solo retries. `node scripts/dead-air-ring-bake.mjs --write` regenerates the 396-pose sheet for browsers without WebGL.
- `npm run test:dead-air-aftermath` checks the final hit on both routes, saved frames, pursuit and escape around corners, safe stops, convoy play and the Warden camera. Start the dev server for the UI tests. Use `BASE_URL` to test a built site. Run `node scripts/dead-air-ring-bake.mjs --write` after changing the offline knockout poses. Regenerate the nine end cues with `python3 scripts/dead-air-foley.py public/dead-air/foley` using NumPy, SciPy and FFmpeg.
- `npm run test:dead-air-ginger` checks patrol starts, steering, the street bonuses, the quest and the collar camera. `ENGINE=webkit` repeats the UI portion in WebKit.

- `npm run test:dead-air-fm` checks title interaction, intercepts and the first delivery in a browser. Use `ENGINE=webkit` to repeat with WebKit. `node scripts/dead-air-loft.mjs` checks four deliveries, twelve roofs, ring chaining and saves. `node scripts/dead-air-loft-view.mjs` tests cameras.

Run `npm ci`, `npm ci --prefix server/dead-air`, then `npm run dev` and `npm run dev:radio` in separate terminals. Vite proxies WebSockets and health requests to localhost port 8789. All local play works without the relay.

- `npm test` and `npm run build` cover project checks and bundling.
- `npm run test:dead-air-ring` exercises buffered inputs and team mechanics, the cable and express routes, escort rewards and the nine playable lessons. Set `ENGINE=webkit` for the browser portions.
- `npm run test:dead-air-depth` compares responsive pilots with repetitive inputs. `npm run test:dead-air-port` checks the field and the browser UI. See the [iteration log](field-notes.md) for risks, results and the playtest cycle.
- `npm run test:dead-air-docks` checks takeoff, charge, rail timing, the three antenna signals, both edits at the bus, reloads, mute, language changes and fallback speech. Use `ENGINE=webkit` for the WebKit path. Set `BASE_URL` to play against a running build.
- `npm run test:dead-air-highway` checks the three racing modes, competitive routes, the garage unlock, personal ghosts, replay, photos and fallback in a browser.
- `npm run test:dead-air-yard` covers the moving ferries, reaction-time and repetition tests for melee and the Warden, a mobile street fight and the linked ending at the west pier.
- `BASE_URL=http://localhost:4173 npm run test:dead-air-night-shift` checks relay clearances, exchanges, rescue, the radio booth and local controls. `RUN=120 node scripts/dead-air-contact-relay.mjs` extends the five race configurations to 600 runs. `npm run test:dead-air-show` plays three full rounds over the relay with a rotating dial, suggestions, a souvenir and a host change. Set `BASE_URL` for preview or production.
- `npm run test:dead-air-storm` runs evacuation and relay simulations, local multiplayer input and browser checks. `node scripts/dead-air-surge-view.mjs` exercises the cameras and rendering.
- `BASE_URL=http://localhost:4173 npm run test:dead-air-coop` plays two real three-browser co-op sessions through a running preview and relay. Use the same command with the public URL to check a release. It creates private temporary rooms and controls only those players.
- `npm run test:dead-air-night` checks 36 promise/ending pairs, six support abilities, recording and exporting audio, persistence, the garage and cinema, and the three equipment sockets. Browser scripts take `BASE_URL` and `SHOTS`.
- `npm run test:dead-air-investigation` runs radio logic, field navigation and responsive browser tests across the two interiors and three outdoor instruments.
- `npm run test:dead-air-roofs` checks the canal signs and landing predictions, poses in the game and browser runs from a full rooftop route to all three phone lines. It also checks a loss, a low run without tapes, busy routes, language changes and mixer output. Use `ENGINE=webkit` for WebKit. `node scripts/dead-air-highline.mjs` exercises the crew, including delayed or absent input and late returns.
- `npm run test:dead-air-echo` checks the online rooftop preview against the actual course. It compares controllers reacting to a delayed view with controllers reacting to the local prediction. Set `ECHO_SEEDS=10` for ten two- and three-player runs per condition. The relay arrays still advance the scored run at 30 packets per second. Only the disposable view can run ahead by up to ten packets plus two missed packets. The wire tests cover short taps, delayed receipts, stalls and new rounds.
- `node scripts/dead-air-cabs.mjs` checks the calls, arrival, journal, six responses, both ways back and restricted boarding in three languages. Repeat with `ENGINE=webkit` or set `BASE_URL` to check a build. This test moves the player by coordinates for the trip to the echo and back. The walking simulation in `port-path.test.ts` checks the route. `node scripts/dead-air-residents.mjs` checks the new skeletons and performance on top of the original street cast.
- `npm run test:dead-air-skyline` exercises rooftop jumps, simultaneous finishes, seeded shooting waves, optional Jammer returns, pixel redraws and all nine clues at the cab stands. Set `RETURN_SEEDS=24` for the longer Jammer run or `CONVOY_SEEDS=48` to repeat the train and canal calibration. Use `PHONE=1 WEBKIT=1 node scripts/dead-air-shoot-paint.mjs` for mobile or `COLD=1 REDUCED=1` to remove the sheets and reduce motion.
- `npm run test:dead-air-chassis` checks the recorded three-car finish, steering and contact, reactions to a mistake, replay edits, cameras, audio, gate feedback and the one-use rewind. Run `N=120 node scripts/dead-air-clearance.mjs` for the larger contact sample, or set `AI_SEEDS=120` for the two driver benchmarks.
- `node scripts/dead-air-actors.mjs --proof` renders the skinned 3D models and checks poses. Omit the flag to bake the six WebP animation sheets used by the street games and the horizontal shooter.
- `npm run test:dead-air` starts temporary Vite instances for deterministic simulations and a full campaign using a virtual frame clock. Use `MOBILE=1 ENGINE=webkit node scripts/dead-air-campaign.mjs` to check touch controls on WebKit.
- With both servers running, `npm run test:dead-air-ui` tests layout, speech calls, preference storage, missing APIs, the quest and the local arcade. `npm run test:dead-air-room` tests the relay and a real-time three-browser match. Set `BASE_URL` to run these two against production.

- `npm run test:dead-air-dialogue` checks natural endings on delayed audio, a suspended clock, rapid input and a missing speech end event. `npm run test:dead-air-audio-return` checks the actual mix on a tablet viewport during interruptions and track changes. Repeat with `ENGINE=webkit`. Validate on a physical iPad as well when available.
- `npm run test:dead-air-mouse` exercises pointer lock, release and fallback. `npm run test:dead-air-canal` and `npm run test:dead-air-docks` cover race coaching.

## Server and release

The host starts each match even when a friend chooses it. The relay supplies a shared seed and 30 ordered input samples per second. Each sample advances all peers by two fixed 60 Hz simulation ticks. The peers render independently and compute scores. In an updated room they report reaching results so the four-minute limit stops counting. If a friend lacks the radio desk, the room falls back to the original quick lobby where a host departure closes the room. On the train and canal, a room switches to the revised charge and escort fees only if all players and the relay support them. An earlier client keeps the whole room on the original rules. When drivers have incompatible versions of the 3D race, they can still play other modes. Reload the game on all devices to race together. Rooms are ephemeral and intended for friends. There are no accounts, server-side rankings, chat, saved sessions or reconnect after leaving a match.

The relay has a separate lockfile and deployment. After server changes, run `./deploy/radio.sh` to build the unprivileged container on the existing proxy network. The script adds only the two paths in the Spielzeuge Caddy site if absent, validates and reloads the config and verifies the health endpoint. `./deploy/deploy.sh` publishes the static build. Static releases do not restart rooms.
