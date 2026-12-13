# DEAD AIR · Field builds

A pass starts with a problem observed while playing. Revisit the same location or replay the same inputs after the change. A visible improvement must survive the other languages, the small screen and the shared save. A scripted run can falsify a balance claim. It cannot say whether a human enjoyed a scene.

## 01 · The first intersection

At the original spawn a runner could see identical shutter doors, an empty road, a black disc at their feet and guide arrows over people's faces. A noon screenshot used the sunset sky. Running moved the rig farther than its stride. Turning beside a building snapped the camera. The bike had no suspension cues and the street had no moving vehicles to react to.

- Reworked shopfronts at street height, roof silhouettes, street furniture, parking, foot traffic and the moving vehicle fleet. Crossing traffic yields and can delay a careless line through an intersection. The road markings and the player share the same depth buffer.
- Sunset, midnight, dawn and noon now have distinct light. Reflections, storm streaks, illuminated mist, ripples, simulated lens bloom and contact shadows accompany a moving shoulder camera. The economical path drops the extra light passes when a device falls behind.
- The cast plants its feet, glances at passers-by and has moving hair, articulated hands and individual clothes. The same geometry produces the six arcade sheets. Steps, water and stereo traffic use live character and vehicle positions.
- Checked ten views including the flooded station, changed headings and ran a rider through the first intersection. The early test rider stopped six metres from home. Correcting the bike clearance fixed that. Full-size and narrow Chrome windows were checked on a Mac. A narrow window does not measure phone GPU performance.
- Added regression coverage for old checkpoints inside all 19 new parking spots and the first pedestrian crossing. The deterministic route test rescued all 42 residents and found all three recordings in one trip. That route uses the stationary street layout. Moving cars are tested separately.

## 02 · A voice on a dead line

Studio 89.9 used to end at the door. A call from a missing woman introduced the city without giving the player a way to investigate it. Pausing for a conversation also hid the person who was speaking.

- The studio and Salt now have contiguous walking space, a resident, objects to inspect and alternate decisions. An optional early call offers directions. The three photos can lead to help on deliveries or protection in the flooded stations. The art responds to where the sprig ended up. Switch a relay on the street once to link it to the wall in the studio.
- Follow Vera by listening, tuning, getting a baseline between bearings, interpreting a receipt, switching an interlocked circuit and playing a rhythm back in reverse. The echo comes from a different physical location. An active ping costs power and can attract attention. The three decisions give eight combinations of field effects. Written clues are available without sound.
- The first hydrophone interaction ended after the player pressed two arbitrary keys. Two rounds now ask for three and five sounds, with a replay control, visible symbols and recovery after mistakes. The receiver covered the player on a narrow phone. On those screens, the grille and dial share a row at the top.
- Dialogue framing now checks the entire line to the camera. The last 1.2 metres used to go unchecked. The previous callback intersected objects on 2,777 samples. The new one passed the same 165,000 sampled projections, including interior angles. The gestures and mouth use the words and punctuation of the translated line. System speech timing can diverge.
- Simulation covered 176 save round trips, eight branches, 822 direction fixes and 84 masked readings. A 558 m walk via both rooms and three devices finished in 35 of 36 runs. A patrol intercepted one run. Chromium and WebKit audio buffers put successive taps 320 ms apart and the echo 380 ms later.
- Browser tests walk inside the studio, change checkpoints between locations, and operate the actual controls for the keepsake, four bearings and the three devices. Both engines covered Russian desktop 3D, German touch 3D and English touch with a 2D map. A separate simulation walks the whole route continuously.

## 03 · The waterfront

On the street the only answer to a threat was a pulse or an escape. The more expressive moves lived behind a separate arcade screen. The flood was a wall with a few openings. Even after finding the missing woman, you couldn't see her.

- Added three skirmishes on the streets, a two-phase industrial machine at the canal, a free jump, crossings on moving platforms and a moored barge. The controllers, hero, patrols, traffic and health stay in the field. Leaving the block disengages. Defeating a group permanently changes its patrol. Victory on the water unlocks an encounter with Vera if you have found her frequency.
- Tested the first market street from under an awning. It blocked both fighters when the camera climbed. A separate footprint for overhangs keeps the raised camera on the pavement side. Drivers now brake for an active combatant and the Warden’s hand. The first drone waits ten seconds. The machine interferes with its own local patrol. The jump warning follows the distance to the incoming wave.
- Six types of attack warnings share timing with the collision simulation. The three gang encounters test approach, shields, flankers and a sweep. The Warden accepts different tactics. Draw the fist towards a pod to open it, pulse the lock, or spend longer fighting the hand alone. The second phase adds paired attacks.
- Held light attack failed all four encounters. In a separate simulation with 180–260 ms delay, an 18° aiming error and reduced starting health, the pilot won 81/81, 81/81, 66/81 and 81/81. It knows what the warning means. The test does not measure comprehension or human difficulty. The first two ferry routes completed 20/20 in each direction with corrected movement, the sinking one 13/20. The scripted crossing never waits for a favourable tide.
- The first version of closing the case left Vera as a radio line. She now has a character rig, a home, a meeting with Nika and a choice with a field consequence. Browser checks use prepared checkpoints to isolate the fight UI, the two barge outcomes and the new evacuation point.

## 04 · Sunset freeway

The original highway projected a wedge car and flat scenery with a software camera. All drivers could overlap. The blue strip was almost always the best line, and a replay meant starting another race. At the docks you could earn charge by flipping over empty road.

- A new WebGL view uses six original cars, banking, articulated suspension, tyres, drivers, independently animated bodywork, trails and impact effects. Highway landmarks include the ferris wheel, maglev, wind farm and two light tunnels. A split screen can show all three local viewpoints. A software perspective view still handles a lost or unavailable graphics context. Replay angles require WebGL.
- Steering, rear contact, shoulder scrapes, boosted passes, cooling gutters and aerial rings use the shared simulation. Two forks remove normal hazards on their approaches. The first reward model made the riskier jump 0.06 seconds faster on average over a full run. Improving the exit boost and opponent lines made the gap 0.68 seconds on 36 courses per policy. The precision pilot won gold 13 times on the airborne line and six using the water. A faster pilot won gold 24 times. Permanent nitro and no input both failed on all 36.
- The other two tracks now have contested detours, charge transfers, counters, three aerial bike tricks, grind inputs and a charged boat carve. On 25 courses per policy a periodic button sequence took one podium from 50 opportunities. The reactive scripts took 125 from 125, including 18 wins on the grind route and 19 with buoys and carves. The best line still depends on timing. Learnability by people is unmeasured.
- A garage podium teaches a corner technique on the street bike. The solo club circuit stores one personal ghost in browser storage. The replay desk reads a short-lived copy of the race, with four cameras, driver switch, stunts, contact markers, slow motion, a scrubber and a clean photo export. Rendering and rewinding cannot re-award a race.
- Three views slowed to 33–34 frames per second in a 145-frame Chrome test on the development Mac. Reducing the buffer and bypassing bloom had little effect. Removing repeated canvas blur on dashboard marks restored roughly 60 at 1280 × 720. A 390 × 844 phone layout had too little room to see the surface. Its playfield now uses a taller projection with the camera and instruments adjusted to the new shape.
- Browser checks cover fixed-clock input replay, an actual photo download, a reload with the ghost, touch controls, three cameras, three languages, context recovery and a fallback without WebGL. Separate offline audio checks returned non-silent stereo buffers for an engine and a passing car in Chromium and WebKit.

## What to challenge next

| Area | Failure to look for |
| --- | --- |
| World and story | Does following an arrow replace interpreting a clue? Does anyone live behind the front doors? |
| Conversations and dating | Does a character remember an uncomfortable decision? Does a date change a place, a route or an ally? |
| RPG | Is buying the next number always best? Can two builds solve the same encounter differently? |
| Brawl and duel | Does a readable animation commit an attacker? Are spacing, timing and defence worth learning against each opponent? |
| Platforming | Can the player see the safe landing early enough? Is movement expressive between mandatory jumps? |
| Side, top and perspective races | Do courses teach different lines? Is a rival worth studying or just another obstacle? |
| Run and flight | Does the next section ask for a different position or tactic? Can players read the cause of defeat? |
| Co-op | Is a friend a useful partner beyond contributing damage or another score? |
| Sound and presentation | Can a listener locate a threat? Does the music react to a meaningful turn in a scene? |
| Delivery | Does an actual deployed build survive resumed play, three languages, gamepads and unavailable browser APIs? |
