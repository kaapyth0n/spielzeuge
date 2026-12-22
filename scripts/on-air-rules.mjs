// Plays every ride of ON AIR without a browser.
//
//   node scripts/on-air-rules.mjs [leg …]
//
// A careful rider has to win, and a rider who leans on one button has to
// lose or at least pay for it. Prints one table row per leg, level and bot.
import { runnerImport } from 'vite'
import { fileURLToPath } from 'node:url'

const load = async (name) =>
  (await runnerImport(fileURLToPath(new URL('../src/on-air/' + name, import.meta.url)), { configFile: false, logLevel: 'error' }))
    .module
const { Ride, SOLO, warning } = await load('ride.ts')
const { legs } = await load('levels.ts')
const [L, R, A, B] = [1, 2, 16, 32]
const wanted = process.argv.slice(2)

// Reacts `late` ticks after a warning starts, like a person who has seen it.
function careful(late, sloppy) {
  let seed = 7
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  let press = -1,
    miss = false
  const seen = new Set()
  return (ride, h) => {
    let k = 0
    const threat = ride.foes.find((f) => f.phase === 'tell' && (f.target === h.id || f.kind === 'kai'))
    const lvl = ride.setup.level
    if (threat && threat.kind !== 'iskra') {
      const mark = threat.id + ':' + threat.phase + (threat.shots ?? 0) + (ride.t - threat.age).toFixed(0)
      if (!seen.has(mark)) {
        seen.add(mark)
        miss = rand() < sloppy
      }
      const left = warning(threat, lvl) - threat.age
      if (!miss && threat.aim !== 9 && left <= 7 + late) press = ride.t
    }
    const wave = ride.things.find((o) => o.kind === 'wave' && !(o.passed & (1 << h.id)) && o.s > h.s)
    if (wave) {
      const eta = (wave.s - h.s - 0.6) / (h.v - wave.v)
      if (eta <= 7 + late && rand() > sloppy * 0.3) press = ride.t
    }
    const mine = ride.things.find((o) => o.kind === 'mine' && o.live && o.s > h.s && Math.abs(o.x - h.x) < 0.3)
    if (mine) {
      const eta = (mine.s - h.s - 1.1) / Math.max(0.05, h.v - mine.v)
      if (eta <= 6 + late && eta > 0 && rand() > sloppy) press = ride.t
    }
    if (press === ride.t && !(h.key & B)) k |= B
    if (h.drive >= 100 && !h.solo) return SOLO
    // Steering: go round what lies ahead, or collect the notes.
    let goal = 0
    const block = ride.things.filter((o) => o.live && (o.kind === 'barrier' || o.kind === 'mine') && o.s > h.s && o.s < h.s + (o.v ? 24 : 62))
    if (block.length) {
      const near = Math.min(...block.map((o) => o.s))
      const row = block.filter((o) => o.s < near + 4)
      goal = [-0.68, -0.52, -0.26, 0, 0.26, 0.52, 0.68]
        .filter((x) => row.every((o) => Math.abs(o.x - x) > 0.33))
        .sort((a, b) => Math.abs(a - h.x) - Math.abs(b - h.x))[0] ?? 0
    } else {
      const open = ride.foes.find((f) => f.phase === 'stagger' && Math.abs(f.s - h.s) < 14 && f.s > h.s - 1)
      const prey = open ?? ride.foes.find((f) => (f.kind === 'van' && f.phase === 'cruise') || (f.kind === 'iskra' && f.phase !== 'stagger'))
      const note = ride.things.find((o) => o.live && o.kind === 'note' && o.s > h.s + 4 && o.s < h.s + 40)
      if (prey) {
        goal = prey.x
        if (h.gas > 30 || h.boost) k |= A
      } else if (note) goal = note.x
    }
    if (goal < h.x - 0.04) k |= L
    if (goal > h.x + 0.04) k |= R
    return k
  }
}
const bots = {
  careful: () => careful(3, 0.08),
  average: () => careful(0, 0.38),
  beginner: () => careful(-3, 0.66),
  'hold A': () => () => A,
  'mash A': () => (ride) => (ride.t % 8 < 4 ? A : 0),
  'mash B': () => (ride) => (ride.t % 8 < 4 ? B : 0),
  'mash A+B': () => (ride) => (ride.t % 10 < 5 ? A | B : 0),
  nothing: () => () => 0,
}
let failed = 0
for (const [name, leg] of Object.entries(legs)) {
  if (name === 'pro-3' || (wanted.length && !wanted.includes(name))) continue
  for (const level of [0, 1, 2]) {
    const row = []
    for (const [bot, make] of Object.entries(bots)) {
      const ride = new Ride(leg, { players: 1, level, tapes: ['graze'], gentle: name.startsWith('pro') })
      const play = make()
      const count = {}
      while (!ride.result && ride.t < 60 * 420) {
        ride.tick([play(ride, ride.heroes[0])])
        for (const e of ride.drain()) count[e.type] = (count[e.type] ?? 0) + 1
      }
      const h = ride.heroes[0]
      row.push(`${bot}: ${ride.result ?? 'timeout'} ${(ride.t / 60) | 0}s vol${h.volume | 0} hit${h.hurts} pf${h.perfects} k${h.kills} solo${count.solo ?? 0}`)
      if (bot === 'careful' && ride.result !== 'won') failed++
      if (leg.goal === 'boss' && !['careful', 'average', 'beginner'].includes(bot) && ride.result === 'won') failed++
    }
    console.log(`${name} L${level}\n  ` + row.join('\n  '))
  }
}
console.log(failed ? `${failed} problems` : 'ok')
process.exitCode = failed ? 1 : 0
