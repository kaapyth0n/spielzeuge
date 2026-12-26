// Plays every ride of ON AIR without a browser.
//
//   node scripts/on-air-rules.mjs [leg …]
//
// A careful rider has to win, and a rider who leans on one button has to
// lose or at least pay for it. Enemies have to stay in the picture, too: a
// fight against somebody behind the camera is no fight. Prints one table row
// per leg, level and bot. `under` is the beat runner below the bridge: there a
// precise bot has to pass every stage, and one that is 100 to 150 ms late must
// not, except on the easiest level. `brawl` is the test room of episode two:
// how many of 200 first tries each bot wins there.
import { runnerImport } from 'vite'
import { fileURLToPath } from 'node:url'

const load = async (name) =>
  (await runnerImport(fileURLToPath(new URL('../src/on-air/' + name, import.meta.url)), { configFile: false, logLevel: 'error' }))
    .module
const { Ride, SOLO } = await load('ride.ts')
const { legs } = await load('levels.ts')
const { songs } = await load('sound.ts')
const { Side, starts, speed } = await load('side.ts')
const { L, R, D, A, B } = await load('road/types.ts')
const { bots: fighters, rate } = await load('brawl-bots.ts')
const wanted = process.argv.slice(2)

// Reacts `late` ticks after a warning starts, like a person who has seen it.
function careful(late, sloppy) {
  let seed = 7
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  let press = -1,
    miss = false,
    chord = {}
  const seen = new Set()
  return (ride, h) => {
    let k = 0
    const threat = ride.foes.find((f) => f.phase === 'tell' && (f.target === h.id || f.kind === 'kai'))
    if (threat && threat.kind !== 'iskra' && threat.kind !== 'jammer') {
      const mark = threat.id + ':' + threat.phase + (threat.shots ?? 0) + (ride.t - threat.age).toFixed(0)
      if (!seen.has(mark)) {
        seen.add(mark)
        miss = rand() < sloppy
      }
      const left = ride.left(threat)
      if (!miss && threat.aim !== 9 && left <= 7 + late) press = ride.t
    }
    const wave = ride.things.find((o) => o.kind === 'wave' && !(o.passed & (1 << h.id)) && o.s > h.s)
    if (wave) {
      if (ride.left(wave) <= 7 + late && rand() > sloppy * 0.3) press = ride.t
    }
    const mine = ride.things.find((o) => o.kind === 'mine' && o.live && o.s > h.s && Math.abs(o.x - h.x) < 0.3)
    if (mine) {
      const eta = (mine.s - h.s - 1.1) / Math.max(0.05, h.v - mine.v)
      if (eta <= 6 + late && eta > 0 && rand() > sloppy) press = ride.t
    }
    if (press === ride.t && !(h.key & B)) k |= B
    if (h.drive >= 100 && !h.solo) return SOLO
    // The Solo is played on the beat, by the better ones on nearly every one.
    const near = Math.round(ride.beat)
    if (chord.beat !== near) chord = { beat: near, at: rand() < sloppy * 1.4 ? undefined : (rand() - 0.5) * 9 }
    const riff = chord.at !== undefined && (ride.beat - near) * ride.beatTicks >= chord.at && (ride.beat - near) * ride.beatTicks < chord.at + 3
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
    if (h.solo) k = (k & ~A) | (riff ? A : 0)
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
      const ride = new Ride(leg, { bpm: songs[leg.song].bpm, players: 1, level, tapes: ['graze'], gentle: name.startsWith('pro') })
      const play = make()
      const count = {}
      let there = 0,
        seen = 0
      while (!ride.result && ride.t < 60 * 420) {
        ride.tick([play(ride, ride.heroes[0])])
        for (const e of ride.drain()) count[e.type] = (count[e.type] ?? 0) + 1
        // Whoever has just been sent is still on the way into the picture.
        const alive = ride.foes.filter((f) => f.phase !== 'dead' && f.phase !== 'leave' && (f.phase !== 'enter' || f.age > 90))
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
      const ride = new Ride(leg, { bpm: songs[leg.song].bpm, players: 3, level, tapes: ['graze', 'graze', 'graze'], gentle: name.startsWith('pro') })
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
        const ride = new Ride(leg, { bpm: songs[leg.song].bpm, players, level, tapes: [], mercy: 9 })
        while (!ride.result && ride.t < 60 * 420) ride.tick(ride.heroes.map(() => 0))
        row.push(`${players} nothing, tenth try: ${ride.result ?? 'timeout'} ${(ride.t / 60) | 0}s`)
        if (ride.result !== 'lost') failed++
      }
    console.log(`${name} L${level}\n  ` + row.join('\n  '))
  }
}

// Under the bridge every cue has its beat. A bot answers each of them `mean` ticks
// (one is 16.7 ms) after it, give or take `spread`, and forgets some.
function sideBot({ mean = 0, spread = 0, most = 99, lapse = 0, seed = 5, solo = false }) {
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const bell = () => Math.sqrt(-2 * Math.log(rand() || 1e-9)) * Math.cos(2 * Math.PI * rand())
  const plan = new Map()
  const when = (c) => {
    if (!plan.has(c)) plan.set(c, rand() < lapse ? null : mean + Math.max(-most, Math.min(most, bell() * spread)))
    return plan.get(c)
  }
  // Where she will be when this press counts.
  const after = (s, c) => (s.x - c.x) / speed + 1
  return (s) => {
    if (s.back) return plan.clear(), 0
    if (solo && s.drive >= 100 && !s.solo) return SOLO
    let k = 0
    for (const c of s.cues) {
      const d = after(s, c)
      if (c.move === 'off' || Math.abs(d) > 30) continue
      // B stays down until she is on the rail.
      if (c.move === 'rail' && c.state === 'hit' && !s.rail && d > 0 && d < 30) k |= B
      if (c.state !== 'ahead') continue
      const at = when(c)
      if (at !== null && d >= at && d < at + 1.01) k |= c.button
    }
    if (s.rail && after(s, s.rail.mate) < (when(s.rail.mate) ?? -12)) k |= B
    return k
  }
}
const mash = (keys, length) => () => (s) => (s.clock % length < length / 2 ? keys : 0)
// What has to happen on each level: + always wins, - always loses, . may do either.
const sideBots = {
  precise: ['+++', () => sideBot({ spread: 1.2, most: 3 })],
  person: ['++.', () => sideBot({ mean: 0.5, spread: 3, lapse: 0.03 })],
  beginner: ['+..', () => sideBot({ mean: 1, spread: 5, lapse: 0.12 })],
  '100 ms late': ['+--', () => sideBot({ mean: 6, spread: 0.5, most: 0.9 })],
  '125 ms late': ['+--', () => sideBot({ mean: 7.5, spread: 0.5, most: 0.9 })],
  '150 ms late': ['+--', () => sideBot({ mean: 9, spread: 0.5, most: 0.9 })],
  'hold B': ['---', () => () => B],
  'hold all': ['---', () => () => A | B | D],
  'mash A': ['---', mash(A, 8)],
  'mash B': ['---', mash(B, 8)],
  'mash A+B': ['---', mash(A | B, 10)],
  'all on every beat': ['---', () => (s) => (s.songBeat % 1 < 0.3 ? A | B | D : 0)],
  nothing: ['---', () => () => 0],
}
function ride(level, play, options) {
  const s = new Side(level, options)
  while (!s.result && s.clock < 60 * 400) {
    s.tick(play(s))
    s.drain()
  }
  return s
}
if (!wanted.length || wanted.includes('under'))
  for (const level of [0, 1, 2]) {
    const row = []
    for (const [bot, [want, make]] of Object.entries(sideBots)) {
      const out = starts.slice(0, -1).map((mark, until) => {
        const s = ride(level, make(), { mark, until })
        const wish = { '+': 'won', '-': 'lost' }[want[level]] ?? s.result
        // Nobody rides on for ever.
        if (!s.result || s.result !== wish) failed++
        if (bot === 'precise' && s.slips) failed++
        return `${s.result === wish ? '' : '!!! '}${s.result ?? 'timeout'} ${(s.clock / 60) | 0}s slips ${s.slips} ${s.score(until).percent}%`
      })
      row.push(`${bot.padEnd(18)}${out.map((o) => o.padEnd(26)).join('')}`)
    }
    // All five in one go, with every solo she can get.
    for (const longSolo of [false, true]) {
      const s = ride(level, sideBot({ spread: 1.2, most: 3, solo: true }), { longSolo })
      if (s.result !== 'won' || s.slips) failed++
      row.push(`all five, ${longSolo ? 'long ' : ''}solo: ${s.result} ${(s.clock / 60) | 0}s slips ${s.slips}`)
    }
    console.log(`under L${level}\n  ` + row.join('\n  '))
  }
// Between these shares of the first tries each bot has to win.
const share = {
  careful: [[100, 100], [100, 100], [95, 100]],
  average: [[100, 100], [85, 100], [15, 55]],
  beginner: [[95, 100], [35, 65], [0, 5]],
  masher: [[0, 0], [0, 0], [0, 0]],
}
if (!wanted.length || wanted.includes('brawl'))
  for (const level of [0, 1, 2]) {
    const row = Object.keys(fighters).map((bot) => {
      const r = rate(bot, level)
      const [from, to] = share[bot][level]
      const good = r.won >= from && r.won <= to
      if (!good) failed++
      return `${good ? '' : '!!! '}${bot.padEnd(10)}won ${r.won.toFixed(0).padStart(3)}%  ${r.seconds.toFixed(0).padStart(3)}s  bass ${r.percent.toFixed(0)}%  hurts ${r.hurts.toFixed(1)}  ranks ${r.ranks.map((n) => n.toFixed(0)).join('/')}`
    })
    console.log(`brawl L${level}\n  ` + row.join('\n  '))
  }
console.log(failed ? `${failed} problems` : 'ok')
process.exitCode = failed ? 1 : 0
