# Kvisti rooms

The town also works offline after its assets load. Friends join a temporary group of up to six players. There is no public directory or account system. Share the eight-character code or invite link with trusted friends. The game draws a QR code locally from the same link. The link keeps the code in its fragment and requires a tap to join. The first player can remove a guest, which changes the invitation for everyone remaining. If the host leaves, the next player becomes host.

## Local development

Run these commands from the repository root with Node 22.18 or later for the shared pet definitions in `companion.ts`. Start the relay and Vite in separate terminals.

```sh
npm ci
npm ci --prefix server/kvisti
node server/kvisti/relay.mjs
```

```sh
npm run dev
```

Open `/kvisti/` on the Vite origin. Vite proxies `/kvisti/wire` and `/kvisti/health` to the relay at `127.0.0.1:8790`. Use localhost or HTTPS for the radio. Keep the two development processes running for the browser checks. Set `BASE_URL` to the development origin if Vite chose another port.

```sh
node server/kvisti/test.mjs
node scripts/kvisti-online-spec.mjs
ENGINE=webkit node scripts/kvisti-online-spec.mjs
node scripts/kvisti-friends.mjs
node scripts/kvisti-playdate.mjs
node scripts/kvisti-sound.mjs
```

The relay test starts its own process on port 15861. The browser test exercises the room controls in two mobile profiles and measures audio with an artificial tone in place of a physical microphone. It needs the Vite source modules and Playwright's browser binaries, or an installed Chrome for the Chromium check.

## Protocol and limits

- A client opens a WebSocket and sends a JSON `join` with an empty code to host or an existing code to join. A `room` reply includes the code, host, the client's seat, and peer snapshots. Current clients send `version: 3` at join. The relay also supports versions 1 and 2. Subsequent `state` messages share area, motion, outfit, active pet and collection count. Home snapshots include the owner seat, wall colour and six furniture slots. The owner uses zero locally. Visitors reference the owner seat, so two players in their own homes do not see one another. A flying passenger uses ride mode 4 on a grown winged pet. Earlier clients receive a simplified appearance and can still play grid games. Both players must use the same protocol generation for trades and duels. The browser sends changed snapshots about 12 times a second and a heartbeat when idle.
- `chat` carries a predefined phrase ID or sticker index. Each browser displays and speaks phrases in its selected language. `photo` carries a small JPEG from the game canvas. Only connected members receive posts. The UI keeps up to twelve on the device while connected.
- `offer`, `accept`, `cancel` and `move` drive paired games. The relay checks turn order, hides duel moves until both players choose, and cancels pending offers when a participant leaves. The duel winner receives a local copy. For a permanent trade, versions 2 and 3 send only the selected slots, up to three per player. Version 3 keeps the four wishes (`plan`), first of two tree lights (`lit`) and wing donor (`mix`) with each pet. A change to any of these fields invalidates the offer. An adult with borrowed wings can take off. Version 2 viewers see the mount in riding mode. Each `edit` advances the revision and clears approval. Both offers must be nonempty before either player accepts. The recipient accepts first and the initiator confirms the revision. The relay checks slot uniqueness and the active pet. The client also verifies that the exact local pets are still present before exchange. A change to the active slot, collection size or active pet cancels the offer. The exclusive phoenix cannot be exchanged or copied in a duel.
- A `wedding` invitation lasts up to 90 seconds. Guests can join or decline. The initiating player selects a villager and up to six other residents. Only confirmed guests and the initiator receive the ceremony plan. Each client animates the toy cast locally.
- `radio` opts a socket into live voice. While pressed, a client streams 50 ms packets of mono 16 kHz signed 16-bit PCM for at most 15 seconds per press. The relay prepends the sender's two-byte seat number and forwards the packet to opted-in peers. Release stops capture. Mute, hiding the page and disconnecting disable the radio. Live speech stays in the speaker's language. Both the worklet and the fallback use the same resampler. The microphone check uses a separate capture path with a local meter and no socket.
- The server keeps room state in process memory and saves no recordings, photos or player profiles. A code is a shared invitation. Anyone with it can join while seats are available. The relay sees the media it forwards. There is no content moderation service. Pet inventories and awards remain local to each browser. A disconnect at final confirmation can interrupt a trade on one device. Reloading or restarting the relay requires rejoining or creating a room.

## Deployment

Deploy the relay with `./deploy/kvisti.sh` before publishing the web build with `./deploy/deploy.sh`. The relay runs on the shared Docker network with an origin check. Caddy proxies the two routes over HTTPS. Check that [the public health endpoint](https://spielzeuge.kapitonov.su/kvisti/health) returns `KVISTI`, then open a temporary room with two browser contexts to verify the WebSocket path.
