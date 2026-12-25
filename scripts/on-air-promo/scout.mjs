// Rides a leg without a picture and lists what happens when, to choose the shots.
//   node scripts/on-air-promo/scout.mjs kai-1 [level] [players]
import { runnerImport } from 'vite'
import { fileURLToPath } from 'node:url'
import { rider, runner } from './pilots.mjs'
const load = async (name) =>
  (await runnerImport(fileURLToPath(new URL('../../src/on-air/' + name, import.meta.url)), { configFile: false, logLevel: 'error' })).module
const { Ride, SOLO, warning } = await load('ride.ts')
const { legs } = await load('levels.ts')
const { L, R, A, B, D } = await load('road/types.ts')
const { speed } = await load('side.ts')
const kit = { L, R, A, B, D, SOLO, warning, speed }
const [leg, level = '1', players = '1'] = process.argv.slice(2)
const n = +players
const ride = new Ride(legs[leg], { players: n, level: +level, tapes: Array(n).fill('graze'), gentle: leg.startsWith('pro') })
const play = ride.heroes.map(() => rider(kit))
const quiet = new Set(['note', 'dodge', 'boost', 'say', 'choke', 'back', 'touch'])
let row = []
let last = 0
const flush = () => row.length && console.log(String(last).padStart(5), (last / 60).toFixed(1).padStart(6) + 's', row.join('  '))
while (!ride.result && ride.t < 60 * 200) {
  ride.tick(ride.heroes.map((h, i) => play[i](ride, h)))
  for (const e of ride.drain()) {
    if (quiet.has(e.type)) continue
    if (ride.t - last > 30) flush(), (row = []), (last = ride.t)
    const h = ride.heroes[0]
    row.push(`${e.type}${e.id ? ':' + e.id : ''}${n > 1 ? '#' + e.hero : ''}@${ride.t}(${Math.round((e.s - h.s) * 10) / 10},${e.x.toFixed(1)})`)
  }
}
flush()
const h = ride.heroes[0]
console.log(leg, ride.result, (ride.t / 60).toFixed(0) + 's', `perfects ${h.perfects} kills ${h.kills} hurts ${h.hurts}`)
