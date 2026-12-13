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

## 05 · Nine beats

Fight poses snapped between a few frames. Most attacks boiled down to a single button and every portrait could disappear into the other player. The roofs restarted the same jump with different gap widths. The shooters offered little reason to leave a safe firing lane.

- Rebuilt both fight scenes in WebGL with live skeletal posing, body rotation through a throw, impact trails, supporting crowds, a rooftop ring and three continuous waterfront sets. Labels compete for free space in priority order. A software canvas path still uses the baked poses. Counters, throws, sweep, juggle, dodge, guard damage, charge decisions and revives share the actual rules with practice. Timing a dive exactly at the jump apex used to miss. Diving now also changes vertical velocity. Opposite orders of a two-thumb input can resolve the same chord over the first four frames.
- All nine lessons check successful outcomes. A controller adjusting every 8–15 ticks won 10/24 duels and 21/24 brawls at test spacing. Five simple policies won between zero and two each. A separate four-tick pilot from the regular starting places cleared 24/24 of each. Real opponents can still stand in front of one another in the same lane.
- Added nine physical cable swings, drafts for teammates and a competing train to three parallax districts. A perfect release once stopped short of the fifth landing. Increased lift and retested five input rates across 120 seeded runs. All finished and 118 collected all nine gold releases. Over 36 conditions, cable priority beat 07 five times. Also recovering upper recordings won 27 times. A desktop and both phone orientations agreed on the 20,937-point mixed route. A win at the city's depot changes the next street jump. A held key cannot repeat the second jump.
- The run now has roof drones to carry and a charged counterpulse. Flight has two cargo routes to defend. Pilots can trade firing time for a rescue. A team using rescues and splitting across contacts cleared all 18 trials in each mode with delayed steering and occasional wrong decisions. One active player with two idle partners managed 0/18 on the causeway and 3/18 in flight. Dedicated tests cover 108 escort runs, individual statistics and credit limits. Silhouettes can still coincide at identical positions.
- Chromium and WebKit checked real game controls and translated results. Rendering and audio are optional. These pilots measure repeatability and detect missing tactics. Difficulty for a new human player remains an open question.

## 06 · The last express

In the archive, the six dates used a common rejection line. An incorrect response was an invitation to guess again. Spending credits almost always settled the question. Walking the streets with someone and choosing a build had little bearing on a new meeting.

- Six seated conversations use live faces, eye lines, shoulder and hand poses, rain on glass and a personal prop on the table. The composition can move from a wide shot to a keepsake without reloading the scene. When a graphics context is unavailable the illustrated meeting remains playable. A phone in landscape used to hide a decorative label that had become the entry button. Moved the button into free horizontal space and retested the flow down to 320 × 640.
- Twelve unique field sounds link meetings to actual city coordinates, map lines, experience, permanent tape choices and six situational assists. The early version of the mixer awarded the third choice for loading a preset. Each character now asks for an echo at a different interval. An exhaustive check of 65,536 pairs per character covers all rotations, rests and accidental matches. Separately tested the two promises against all three endings for six people, broken promises, one-time payouts in the UI and the cooldown rules.
- The music editor uses live scheduling and a separate offline render. A recorded 124 BPM tape returned 5,656,796 bytes, distinct left and right channels and a peak below full scale. These measurements do not check speakers or whether someone enjoys listening to a mix. The two field syllables in Vega’s tape are synthetic vowel sounds. The voices in the text are narrated by the device.
- The garage and cinema share a story across two physical rooms. Each room supports exploring the evidence, trying out alternatives, a lasting choice, and a telephone. The simulation tests all four outcomes in either order. A third-person player can reach both without an arcade clear.
- The equipment test follows a running escort on a fixed route. With a winch the largest gap to the group fell from 20 m to 3.92 m. The trip changed from 10.47 s to 8.28 s and used more stamina. A defensive loadout left 54 health against three strikes with only a mirror, 86 using phase early and 100 with parry, reflection and a timed phase. The tests agree across 30, 60 and 120 Hz. There are 27 combinations including the stock kit. The city bonuses stay out of multiplayer.

## 07 · All aboard

One player could complete a rescue for three people while the others stood still. In a race you could cross the line and end a friend's run before they finished a manoeuvre. There was no way to ask for help on another street.

- Added a co-op outing on the streets of Aurora. A moving amphibious bus, visible patrol warnings, shield timing, panic, revival, relay stations, timed storms and the decision to keep rescuing or leave all run on the shared simulation clock. The solo checkpoint stays separate. Local groups share a WebGL scene with two or three cameras. Online players each get a full view. The gyro, shift, skill and relationship bonuses from solo play stay out. A successful outing puts a transit pass in each player's city save.
- The first three-person test with two idle players cleared eight out of eight. Everyone now has to board. The mode offers a chart and a travelling six-second beacon. The first navigation hints assign different groups. When panic reached exactly 100%, calm weather could lower it before the threshold check. A regression test now covers the moment of impact and the loss of the group.
- At a 105-second limit the demanding route allowed only one solo success out of 22, while all 22 trios cleared. Tested separate limits with a pilot making decisions every 17 ticks. In the shorter regression battery it finished 11/12 solo, 12/12 in pairs and 12/12 in trios. A slower pilot with steering error and dropped inputs still failed all the demanding runs. Night service took the regular controllers about 47–54 seconds to meet their quotas. These are control policies with access to state. They cannot establish difficulty for people.
- Relay racing keeps the original free-for-all. Passes, intercepts, shared dangers, carrying the tape, branch rewards and help after crossing are measured separately. The room toggle belongs to the host. Relay and rescue both use the same compact input stream. Only Last service adds a seventh bit for a shared beacon.
- Three browser contexts in three languages completed two real-time sessions on the local relay. One rescue returned 11,186 / 7,924 / 5,206 on every screen. The next race registered all three riders, three passes and three avoided interruptions at 59.05 s. Checked the room reset, a trip on the newly unlocked bus line and persistence on reload. Separate Chrome and WebKit audio renders placed the bus and warning cue on opposite sides and returned silence with no audio output. Measurements of 58–60 fps in the development environment are specific to those sampled views.

## 08 · Above the signal

**Review.** Reading the journal was a poor way to choose the first outing. A skyline that ended at a row of unreachable parapets also promised a city the street camera could never deliver.

**Change.** Six live title options, three selectable protagonists with individual performances, moving rooftop trains and a saved illustrated cover mode. Five voiced intercepts show clips captured from this game and lead into the active city. A wing turns twelve buildings into navigable terraces. Four couriers offer a linked chain of letters, an optional dry delivery bonus and a choice between money and a beacon. Wind, diving and folding the wing affect landing position. The Orion projector and a waltz reward a visit after the fourth letter.

**Second pass.** A jump right after a conversation used to send the courier back across the same roof. Adjusted the launch, spotted a chimney intersecting the second crossing, moved it, repaired the horizon and lifted the rain volume. The first portrait layout put the logo on top of the menu. A short German landscape screen clipped the last broadcast button. Both were corrected. A held A button no longer opens the city map on entry.

**Evidence.** A pilot reached every roof in ten winds, linked all twelve rings and delivered all four letters without touching the street in 51.95 seconds. Inputs spaced 267 ms apart reached 80 of 80 addresses, and 317 ms reached 79. These are controller simulations. Chrome and WebKit visited all five channels, switched characters, checked saves, controller edges, context loss, a software map, reduced motion and a carried companion. The campaign, room, audio, rooftop, network and street suites cover separate slices of the game.

## 09 · The missing track

**Review.** After five clues the most personal errand in the archive ended in a still image and cash. It gave the player no reason to meet Ginger on the street. The announcement about bus 07 still told very little about the people it carried.

**Change.** Play at cat height in the same streets with a separate clock. A rig with 48 bones animates a cat who can stalk three moving mice by scent, dash and spring. Each mouse holds a passenger's line and a fragment of the missing piano part. Pick one of three effects on the city after returning. Night watch gives the trail a second life as a time trial.

**Second pass.** An early trail pointed into a wall. It now plots around corners. A pending prize survives a reload before selection. The new sprint control briefly stole the workshop display on the street. Bound it to the street control and retested the winch, second pulse and collar in the same build.

**Evidence.** Each of 24 pilot settings ran from 89 initial states. Following the moving trail with decisions 267 ms apart won 89/89 against the short clock. A fixed route managed 80/89. Repeated blind leaps with a dash won 2/89. Walking alone still won 88/89 with precise knowledge of mouse positions. This gives room for error in the first outing, while the short clock still favours route knowledge. Verified all three effects separately and replayed the recordings in three languages. Speech tests observe calls to the browser. Actual voices depend on the device.

## 10 · A cup of cold coffee

**Review.** The functional test could solve the studio quest perfectly. On a 360 × 740 screen a tap near the painted mug instead selected the recorder. The old button for coffee was over a chair. The text left little room to connect a response to an object. A camera entered from a rooftop could also inherit that altitude and leave patrol graphics in the frame.

**Change.** Place six focus brackets on the actual objects. The finder enlarges the selected detail, names it, remembers discoveries and plays a different sound for each prop. The mast sounds the rhythm that the text describes. The end frame is taken from the port renderer. It shows Ginger with his collar in front of the depot. Use a separate ground checkpoint for both collar views and clamp the final simulation step to the remaining time.

**Recheck.** The UI test taps the painted items in image coordinates, including a false lead, checks the crop and decodes the final shot. The separate rooftop test starts at Orion and checks the sealed letter and return point. A live WebGL check counted six visible patrol elements before the collar, zero through its camera and six after returning. An exact last-frame win now survives a reload. The previous public build also finished a three-browser extraction and a relay with four passes, three avoided interruptions and matching totals in 59.5 seconds.

## 11 · Three knocks

**Review.** Each pass now opens with independent proposals and a review by Claude, Grok and Gemini, followed by a second look at the disputed ideas on an anonymous board with the chair. In the first pass, the boss could die and put the results over the screen on the same tick. The crane vanished from view and the pilot never saw what had happened to the passengers. After the first rescue the bus stop itself was dangerous. A brief grace period would have postponed the same problem.

**Changes.** Both shoot-outs hold the decisive hit, break the machinery apart and give the people on the other end of the line time to answer. A different sequence releases the Warden's relay and returns the crane to service. Human opponents land and stay down. The street crowd, ring lights and audio react at contact. Falls have a separate set of poses for software rendering. A last shot can be kept on the results screen. The reason for a loss follows the attack that actually ended the run.

Patrols now look for a group, a delivery or a radio source. One officer owns the pursuit and can lose the trail behind buildings. The approach, search and committed strike have distinct signals. Stationary stops are safe, including in a save with previous rescues. The solo change leaves the co-op rescue clock intact.

**Recheck.** The same seeded shooter pilots score identically and see 144 more ticks before results, including a win at the timeout boundary. In three languages the crane stayed in the frame through 257 ticks, including a vertical phone. A market wall that hid the fighters in 118 of 119 samples no longer does so. At respawn points, 96 minutes of simulated standing across 24 start offsets per site previously produced 1,125 hits and 207 resets. Both counts fell to zero. A first escort without the pulse improved from 3 to 24 successes out of 24. A second escort with regrouping still took 58 hits over 24 trials. Using the pulse cut that to 12 and a jammer to one. These are scripted route comparisons.

## 12 · The other side of the glass

**Review.** The same person looked different in the crew drawing, on the title screen, in the street and across the table. The first three heroes shared a stride. Their shoes stayed planted on the straight test track, but the control route showed 44 cm of slip in a 90° turn at 60 Hz. A running jump could stop the courier on landing. The two rounds of design review favoured distinct references, motion and expressions over more decoration. The frame comparisons also exposed a missing eyelid during everyday movement.

**Changes.** Seven original heads now have individual profiles, eye outlines, brows and facial markings. The iris moves behind the eyelids. The same facial controls drive a live street pose, a conversation and a knockout. Separate hanging locks follow turns and stops. A new pattern for the jacket, sleeves, gloves, fingers, trousers and boots keeps the seams connected to the joint beneath. The three leads stand at rest differently, and use different stride lengths and arm swing. A planted foot follows the pontoon under it. A landing at the outer edge of the crossing used to leave a save in the water. Affected couriers now resume on the bank with their progress intact.

The port camera freezes the actual scene. Reflections, occlusion and selective focus follow the chosen angle. The five films on the receiver, six arcade sheets and 264 ring frames were recorded again.

**Recheck.** On 1,800 scripted trajectories from 18 to 240 Hz the largest measured displacement over an uninterrupted contact was 0.68 mm. The route crossed two moving decks and returned to land. Checked 114 paired jump trajectories, 38 rescues and recovery of 30 old checkpoints. Checked 29 meshes, expression in three languages and 2,076 clothing poses per browser. The PNG tests sample four screen sizes on Chrome and WebKit. A separate local Chrome check measured approximately 60 fps at the starting intersection on a Mac with both 1440 × 810 and 390 × 844 viewports. Physical mobile frame rates and prolonged play still need measuring.

## 13 · A name on the manifest

**Review.** In two touch runs the first call vanished after 1.35 seconds. The radio remembered it as heard. A brawl prompt took over the route to the works. A locked studio option gave away a late discovery, returning to the desk could overwrite the ending and a perfect relationship score could imply romance even after an explicit choice of friendship. The council considered delaying the first transmission until after the first escort. The earlier, shorter version keeps the immediate studio branch and leaves the window-seat story to the player.

**Changes.** A received message has its own persistent state. Reading time accrues on the street and a player can replay a missed call. The diary introduces the three speakers and records where they landed. Each one has a prop, a rhythm, an optional exchange and a useful response. A party now checks in visibly. Passing a street fight leaves the active destination alone. Civilian pursuits have route-specific limits of one, two or three starts in a rolling 20 seconds. A lit pulse control and two distinct warning phases replace the rapid succession of instructions.

The final broadcast uses the same three rhythms. Its eight beats carry both the people actually brought home and the space left for a reply. The tape keeps its witnesses and city consequences. The carriage and illustrated archive now remember friendship, romance and broken promises separately. Ginger’s field recording can become a song for a trip across the port.

**Recheck.** Five touch runs with near-continuous motion recorded 6.93–7.20 seconds of the opening call. In a separate fast interruption, reopening the diary, changing language and listening after a reload worked. The three routes were checked against 24 starting times each. Without a pulse, the first route had 15 clean runs instead of 11. The cinema had 14 clean runs with a pulse instead of 12. The dock retained its harder tuning. Simulations exercised 64 packed destination combinations, 18 staged arrivals, 15,360 mixer configurations and 149 broadcasts. Three approaches preserve a distinction between an old ending with incomplete history, a recording made now and a later Choir transmission. These are scripted tests, not evidence that a first-time player understands all the clues.

## Remaining gaps by discipline

| Area | Remaining limit | Next test |
| --- | --- | --- |
| World | Four interiors and the metro still leave most doors closed. Crowd routines are short. | Follow one resident for an entire tide and give them a destination the player can change. |
| Narrative and investigation | Broadcasts respond to discoveries. The studio clue chain still has one order. | Hide the destination marker for a new group and note where the trail goes cold. |
| Dating | Six authored encounters carry decisions. The long-term response is mostly a bonus and remembered lines. | Return after a broken promise and evaluate whether the other person takes initiative. |
| RPG | Twenty-seven loadouts share many situations where the same tactic works. | Compare no gear, recovery and burst against fixed routes, with hands on the controls. |
| Brawl | Combos and revives have value. A few encounters repeat the same wave shape. | Measure how long a two-person group can safely stay together in one lane. |
| Duel | Timing works against AI. The nine drills do not establish balance for experts. | Record a pair of human players repeatedly switching sides and characters. |
| Platforming | The express and cables reward practice on a known route. | Watch whether a first-time player sees the far landing on a small phone. |
| Side race | Trick timing and rails are readable, but success depends heavily on learning the prompts. | Compare perfect tricks with a run prioritising heat and passing. |
| Canal race | The current and buoy line compete for attention, particularly with three cameras. | Record misread buoys near traffic in split screen. |
| Freeway | Two detours, a ghost and drafting sustain time trials on a limited road network. | Compare line choices across repeated club finishes. |
| Horizontal shooter | A carried drone creates a choice. The underlying stage still repeats patterns. | Count how often both high and low routes matter after the first rescue. |
| Vertical shooter | The early route decision changes the escort. The final threat is shared. | Compare success and damage for each barge and test a different last phase per route. |
| Co-op | The shared city is a timed rescue. A host leaving ends the room. | Try separate devices on mixed connections, including recovery after a network interruption. |
| Art and animation | The arcade has fewer pose samples than the street. Clothing is skinned and has no collision simulation. | Check hand contact in grapples, crowd visibility, silhouettes at 1× and long runs on a handheld. |
| Sound and voices | Local synth and spatial effects work offline. Browser narration depends on installed voices. | Test speech intelligibility against the score on real speakers and headphones. |
| Distribution | Browser builds and automated input leave controller comfort, handheld thermals and store packaging untested. | Conduct unassisted sessions on physical hardware before defining a desktop release. |
