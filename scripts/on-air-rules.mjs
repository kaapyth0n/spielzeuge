// Plays every ride of ON AIR without a browser.
//
//   node scripts/on-air-rules.mjs [leg …]
//
// A careful rider has to win, and a rider who leans on one button has to
// lose or at least pay for it. Enemies have to stay in the picture, too: a
// fight against somebody behind the camera is no fight. Prints one table row
// per leg, level and bot. `under` is the side-scrolling level.
import { runnerImport } from 'vite'
import { fileURLToPath } from 'node:url'

const load = async (name) =>
  (await runnerImport(fileURLToPath(new URL('../src/on-air/' + name, import.meta.url)), { configFile: false, logLevel: 'error' }))
    .module
const { Ride, SOLO, warning } = await load('ride.ts')
const { legs } = await load('levels.ts')
const { Side, beats, speed, kickPx } = await load('side.ts')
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
    if (threat && threat.kind !== 'iskra' && threat.kind !== 'jammer') {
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
      const prey = open ?? ride.foes.find((f) => ((f.kind === 'van' || f.kind === 'jammer') && f.phase === 'cruise') || (f.kind === 'iskra' && f.phase !== 'stagger'))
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
  // Sees the opening, but needs a second to find the throttle.
  late: () => {
    const play = careful(3, 0.08)
    return (ride, h) => play(ride, h) & (ride.foes.some((f) => f.phase === 'stagger' && f.age < 62) ? ~A : ~0)
  },
  'hold A': () => () => A,
  'mash A': () => (ride) => (ride.t % 8 < 4 ? A : 0),
  'mash B': () => (ride) => (ride.t % 8 < 4 ? B : 0),
  'mash A+B': () => (ride) => (ride.t % 10 < 5 ? A | B : 0),
  nothing: () => () => 0,
}
let failed = 0
// Roughly what the camera shows: 5.4 behind the rider, road half width 5.2.
const inSight = (f, h) => {
  const z = f.s - h.s + 5.4
  return z > 1 && z < 60 && (Math.abs(f.x - h.x * 0.8) * 5.2) / z < 0.95
}
for (const [name, leg] of Object.entries(legs)) {
  if (name === 'pro-3' || (wanted.length && !wanted.includes(name))) continue
  for (const level of [0, 1, 2]) {
    const row = []
    for (const [bot, make] of Object.entries(bots)) {
      const ride = new Ride(leg, { players: 1, level, tapes: ['graze'], gentle: name.startsWith('pro') })
      const play = make()
      const count = {}
      let there = 0,
        seen = 0
      while (!ride.result && ride.t < 60 * 420) {
        ride.tick([play(ride, ride.heroes[0])])
        for (const e of ride.drain()) count[e.type] = (count[e.type] ?? 0) + 1
        const alive = ride.foes.filter((f) => f.phase !== 'dead' && f.phase !== 'leave')
        if (alive.length) there++
        if (alive.some((f) => inSight(f, ride.heroes[0]))) seen++
      }
      const h = ride.heroes[0]
      row.push(`${bot}: ${ride.result ?? 'timeout'} ${(ride.t / 60) | 0}s vol${h.volume | 0} hit${h.hurts} pf${h.perfects} k${h.kills} solo${count.solo ?? 0} seen${((100 * seen) / Math.max(1, there)) | 0}%`)
      if (bot === 'careful' && ride.result !== 'won') failed++
      // Nobody may end up in a fight that cannot be finished.
      if (!ride.result) failed++
      if (['careful', 'average'].includes(bot) && seen < there * 0.85) failed++
      if (leg.goal === 'boss' && !['careful', 'average', 'beginner', 'late'].includes(bot) && ride.result === 'won') failed++
    }
    // Three friends who do nothing must not win either.
    for (const [bot, make] of Object.entries({ average: bots.average, nothing: bots.nothing })) {
      const ride = new Ride(leg, { players: 3, level, tapes: ['graze', 'graze', 'graze'], gentle: name.startsWith('pro') })
      const play = [make(), make(), make()]
      while (!ride.result && ride.t < 60 * 420) {
        ride.tick(ride.heroes.map((h, i) => play[i](ride, h)))
        ride.drain()
      }
      row.push(`three ${bot}: ${ride.result ?? 'timeout'} ${(ride.t / 60) | 0}s vol${ride.heroes.map((h) => h.volume | 0)}`)
      if (!ride.result) failed++
      if (bot === 'nothing' && ride.result === 'won' && !name.startsWith('pro')) failed++
    }
    // The easiest level gets easier after each defeat, but never plays itself.
    if (!level && !name.startsWith('pro'))
      for (const players of [1, 2, 3]) {
        const ride = new Ride(leg, { players, level, tapes: [], mercy: 9 })
        while (!ride.result && ride.t < 60 * 420) ride.tick(ride.heroes.map(() => 0))
        row.push(`${players} nothing, tenth try: ${ride.result ?? 'timeout'} ${(ride.t / 60) | 0}s`)
        if (ride.result !== 'lost') failed++
      }
    console.log(`${name} L${level}\n  ` + row.join('\n  '))
  }
}

// Under the bridge every obstacle has its beat, so the bots only need eyes.
function sideBot(sloppy) {
  let seed = 3,
    hold = 0
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const slips = new Map()
  const slip = (o) => {
    if (!slips.has(o)) slips.set(o, rand() < sloppy ? Math.round((rand() - 0.4) * 16) : 0)
    return slips.get(o)
  }
  return (s) => {
    let k = 0
    if (hold > 0) {
      hold--
      k |= B
    }
    if (s.drive >= 100 && !s.solo) return SOLO
    for (const o of s.items) {
      if (!o.live || o.met || ['note', 'ramp', 'pipe'].includes(o.kind)) continue
      const dx = s.place(o) - s.x
      if (dx < 0) continue
      if (o.kind === 'biker' || o.kind === 'drone') {
        if (dx < kickPx - 14 + slip(o) * 0.7 * speed) k |= A
      } else {
        const high = o.kind === 'cars'
        const reach = (high ? 84 : o.kind === 'mine' ? 60 : 70) / speed + (high ? 9 : 5)
        if (s.ground && (o.x - s.x) / speed < reach + slip(o)) {
          k |= B
          hold = high ? 16 : 4
        }
      }
    }
    // On the ramp: higher, for the notes.
    const ramp = s.items.find((o) => o.kind === 'ramp' && !o.gone && o.x > s.x)
    if (ramp && s.ground && (ramp.x - s.x) / speed < 5 + slip(ramp)) return k | (s.t % 2 ? B : 0)
    const deck = s.ground && !hold && s.deckAt(s.x)
    if (deck && deck.to - s.x < (3.5 + slip(deck) * 0.35) * speed && !s.decks.some((q) => q !== deck && q.from - deck.to < 20 && q.from >= deck.to - 1)) {
      k |= B
      hold = 14
    }
    return k
  }
}
const sideBots = {
  careful: () => sideBot(0.05),
  average: () => sideBot(0.45),
  beginner: () => sideBot(0.8),
  'hold A': () => () => A,
  'mash A': () => (s) => (s.t % 8 < 4 ? A : 0),
  'mash B': () => (s) => (s.t % 8 < 4 ? B : 0),
  'mash A+B': () => (s) => (s.t % 10 < 5 ? A | B : 0),
  nothing: () => () => 0,
}
if (!wanted.length || wanted.includes('under'))
  for (const level of [0, 1, 2]) {
    const row = []
    for (const [bot, make] of Object.entries(sideBots)) {
      const s = new Side(level)
      const play = make()
      while (!s.result) {
        s.tick(play(s))
        s.drain()
      }
      row.push(`${bot}: ${s.result} beat ${s.beat | 0}/${beats} ${(s.t / 60) | 0}s vol${s.volume | 0} hit${s.hurts} pf${s.perfects}`)
      if (bot === 'careful' && s.result !== 'won') failed++
      if (!['careful', 'average', 'beginner'].includes(bot) && s.result === 'won') failed++
    }
    console.log(`under L${level}\n  ` + row.join('\n  '))
  }
console.log(failed ? `${failed} problems` : 'ok')
process.exitCode = failed ? 1 : 0
