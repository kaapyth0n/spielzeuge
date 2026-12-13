# Port Aurora playtest loop

Start in **Port Aurora** with a clean browser context. Keep an existing profile in a separate context to check migration. The city has a separate local save under `dead-air.port.1`. The archive and the city share credits, XP, gear and relationships through `dead-air.tape.1`. Do not reset a player's save to run these checks.

## 1. Play for decisions

Walk from the radio tower to the Works. Approach from the road and then try the back alleys. Test one trip using only the HUD. Repeat on touch. Watch for an arrow pointing into a wall, a blocked doorway, unreadable signs or a camera that loses the character. Check that the scavenger pulse reveals a nearby echo, that a patrol drops a pursuit behind cover and that the group's last member reaches safety.

Try to save all 42 without entering a cabinet. Next, try to beat the same street using an arcade reward, the clinic or a team perk. If every route takes the same actions, change the route or the resource trade before adding more encounters.

## 2. Try to break the challenge

Run `npm run test:dead-air-depth`. This compares the original repeated inputs against pilots reacting to a changing scene. It covers the street games, both shooters, three races, timed deliveries and the two levels of Port Aurora. The test tools do not ship with the game. A scripted win only proves a route exists. Check human-readable warnings, recovery time and how easy the next decision is to understand in the actual game.

Run `npm run test:dead-air-port` and `ENGINE=webkit node scripts/dead-air-port-ui.mjs`. Set `SHOTS` to an existing directory to save visual evidence. The browser test drives a fresh save on foot to the first shelter, escorts its group, reloads the save, and also uses isolated checkpoints for rare interactions. It checks dialogue, gear, crew, an illustrated walk, the metro, a timed train dispatch, archive-independent arcade return and three broadcasts. Some runs force the overhead renderer and remove device APIs.

Run the remaining release checks in [the README](README.md). For final client verification use `BASE_URL` against the built site. Check the real-time room separately.

## 3. Record the failure and change one thing

| Observation | Change | Evidence after replay |
| --- | --- | --- |
| The initial brawl, duel and roof route accepted the same repeating controls on 24 of 24 seeds each. | Enemy tells, counters, retaliation against repeated attacks, skill routes, moving lifts and optional tapes. | The old pilots won zero of 24 in each. Reactive pilots won 24 of 24 in each. Both roof paths finish, the upper path awards more points. |
| A horizontal shooter could often be beaten by holding fire. | Relay points require movement. The two bosses have phases. Flight rewards passing close to danger. | Former pilots won zero of 24 in each. Adaptive runs finished 22 of 24 horizontal and 24 of 24 vertical. |
| Nitro was a default input. | Heat, braking, drafting, stunts, currents and drift exits. | Each race allows a responding pilot to win 12 of 12 tests at 267 ms input intervals. The old fixed patterns fail the regression races. |
| The shortest walking route brushed props, and the initial arrow pointed at a wall. | Leave clearance when routing, aim at the next reachable section and draw the path on the radar. | All ordinary street destinations are reachable in the route test. |
| The two northern extractions felt alike. | Add a second level with four subway accesses, three pump controls and a choice between one train and permanent drainage. | A continuous fresh-save simulation saves 42, collects three recordings and returns to the studio with zero arcade wins. |
| The bridge could close under the player, creating an invalid checkpoint. | Include the player and the whole group's tracked path in the crossing check. | Both banks have a save-roundtrip regression. |
| Opening a conversation stopped time while the party was catching up. | Call the group and resume the world, then reopen the panel on arrival. | Browser test covers a separated party. |
| Dates and announcements felt isolated from the city. | Add six companion walks with personal choices, plus thirty contextual radio calls with persistent history. | Six distinct walks finish in the simulation. The browser checks a choice and its reward. |

### Route comparison

Each group starts at its shelter with no equipment upgrades. The test changes the patrol phase in three-second increments over 24 starts. The destination is bus 7. The numbers describe this particular pilot and route. They are not human difficulty estimates.

| Approach | Works | Cinema | Dock |
| --- | ---: | ---: | ---: |
| Walk directly | 11 | 0 | 0 |
| Sprint directly | 0 | 0 | 0 |
| Pulse and regroup | 24 | 13 | 15 |
| Power the jammer, pulse and regroup | 24 | 21 | 20 |

## 4. Replay and reassess

Review a run with a first-time player. Note the first place they miss an objective and the first place they stop making choices. Compare the same inputs on both routes, review screenshots in all three languages and rerun the previous failure before release. The next design questions are how the underground route reads without the map, whether players can distinguish an active drone from the last warning, and whether the character memories are enough to motivate a second visit after the final broadcast. Broader playtesting on physical phones, handhelds and non-Apple PCs is still needed.
