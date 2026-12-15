import { spinLength } from './dock-run'
import { A, B, D, L, R, U } from './engine'
import type { Driver, Gate, Race } from './races'

type Prize = 'wire' | 'wake' | 'gate' | 'clear' | 'cut' | 'pass' | 'shield' | 'spray' | 'reverse' | 'dive' | 'miss'
type Bonus = (p: Driver, event: Driver['event'], charge: number, burst?: number) => void
type Advance = (p: Driver) => void
type Mark = { s: number; x: number; key: number; claim: number }
export type Branch = {
  id: number
  s: number
  end: number
  marks: Mark[]
}
export type Rider = {
  // Per-tick snapshot, before any driver is advanced.
  from: number
  track: { x: number; s: number }[]
  lane: number
  hits: number
  entered: number
  clears: number
  prizes: number
  slipUntil: number
  slips: number
  target: number
  draft: number
  immune: number
  passes: number
  losses: number
  guard: number
  warning: boolean
  blocks: number
  roll: number
  marks: number
  lean: number
  turn: number
  direction: number
  cool: number
  carves: number
  trick: number
  duration: number
  mix: number
  mixes: number
  mixUntil: number
  flips: number
  diversity: number
  cleared: boolean
  sign: Prize
  note: number
}
function rider(): Rider {
  return {
    from: 0,
    track: [],
    lane: -1,
    hits: 0,
    entered: 0,
    clears: 0,
    prizes: 0,
    slipUntil: 0,
    slips: 0,
    target: -1,
    draft: 0,
    immune: 0,
    passes: 0,
    losses: 0,
    guard: 0,
    warning: false,
    blocks: 0,
    roll: 0,
    marks: 0,
    lean: 0,
    turn: 0,
    direction: 0,
    cool: 0,
    carves: 0,
    trick: 0,
    duration: 25,
    mix: 0,
    mixes: 0,
    mixUntil: 0,
    flips: 0,
    diversity: 0,
    cleared: false,
    sign: 'gate',
    note: 0,
  }
}
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(v, b))
const height = (p: Driver) => 4 * (p.jump / 49) * (1 - p.jump / 49)
function signal(p: Driver, sign: Prize, time = 41) {
  const r = p.branch!
  r.sign = sign
  r.note = time
}
const mark = (s: number, x = 0, key = 0): Mark => ({ s, x, key, claim: 0 })

// Build optional lines from the actual obstacle schedule. Every cable ends
// before the next mandatory launch, and a sluice always has a clear mouth.
export function branches(race: Race) {
  const list: Branch[] = []
  for (const p of race.cars) p.branch = rider()
  const posts = race.gates.filter((g, i, a) => g.type !== 'pad' && a[i - 1]?.s !== g.s)
  let last = 155
  for (let i = 1; i < posts.length - 1; i++) {
    const gate = posts[i],
      s = gate.s
    if (s < last) continue
    const gap = posts[i + 1].s - s
    const id = list.length
    if (race.mode === 'side') {
      if (gate.type !== 'block' || s - posts[i - 1].s < 74) continue
      let j = i + 1
      while (j < posts.length - 1 && posts[j + 1].s - posts[j].s < 74) j++
      const end = posts[j].s + 34
      if (end > race.finish - 55 || end - s < 92 || end - s > 260) continue
      const points = [mark(s + 5, 0, R)]
      const n = end - s > 175 ? 3 : 2
      for (let k = 0; k < n; k++) {
        const at = s + 32 + ((end - s - 66) * k) / (n - 1)
        const key = (id + k + (i % 3 === 0 ? 1 : 0)) % 2 === 0 ? U : D
        points.push(mark(at, 0, key))
      }
      list.push({ id, s: s + 5, end, marks: points })
      last = end + 138
    } else {
      const group = race.gates.filter((g) => g.s === s)
      if (group.length !== 2 || gap < 88) continue
      const pad = group.find((g) => g.type === 'pad')!
      const other = -(pad.x + gate.x)
      const next = race.gates.find((g) => g.s === posts[i + 1].s && g.type === 'pad')!
      const end = s + Math.min(64, gap - 43)
      const guide = other + clamp(next.x - other, -0.52, 0.52)
      const bend = other === 0 ? (next.x > 0 ? -0.1 : 0.1) : -Math.sign(other) * 0.1
      const mid = (other + guide) * 0.5 + bend
      list.push({ id, s, end, marks: [mark(s, other), mark((s + end) / 2, mid), mark(end, guide)] })
      last = end + 123
    }
  }
  race.branches = list
}

export function railY(q: Branch, s: number) {
  const t = clamp((s - q.s) / (q.end - q.s), 0, 1)
  // A smooth ascent, a small sag between towers and a tapered landing.
  const smooth = (x: number) => (x <= 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x))
  const lift = 54 + smooth((s - q.s) / 27) * (21 + 13 * Math.sin(Math.PI * t) - 4 * Math.sin(Math.PI * t * 2.7 + q.id))
  return lift * smooth((q.end - s) / 31)
}
export function lineX(q: Branch, s: number) {
  const [a, b, c] = q.marks
  const t = clamp((s - q.s) / (q.end - q.s), 0, 1)
  return a.x + (c.x - a.x) * t + 4 * t * (1 - t) * (b.x - (a.x + c.x) / 2)
}

// The dock has one ground lane. Two bikes level throughout this tick
// share the oncoming wake. An invisible grid X or controller slot cannot
// decide who receives the warning, wins a block or loses speed to spray.
function abreast(race: Race, o: Driver) {
  if (race.mode !== 'side' || race.relay) return [o]
  return race.cars.filter(
    (a) =>
      a.arrived === undefined &&
      !a.hit &&
      a.s === o.s &&
      a.branch!.from === o.branch!.from &&
      a.branch!.lane === o.branch!.lane
  )
}

export function branchStart(race: Race) {
  const side = race.mode === 'side'
  for (const p of race.cars) {
    const b = p.branch!
    b.from = p.s
    if (p.arrived !== undefined) continue
    if (!side && race.t % 4 === 0) {
      b.track.unshift({ s: p.s, x: p.x })
      if (b.track.length > 11) b.track.pop()
    }
    if (b.note > 0) b.note--
    if (b.cool > 0) b.cool--
    if (b.immune > 0) b.immune--
    b.warning = false
    b.roll *= 0.83
    if (p.hit > 0) {
      b.draft = 0
      b.target = -1
      b.lane = -1
      b.turn = 0
      b.lean = 0
    }
    const target = race.cars.find((o) => o.id === b.target)
    if (
      b.target >= 0 &&
      (!target ||
        target.arrived !== undefined ||
        target.s - p.s > 31 ||
        target.s < p.s ||
        Math.abs(p.x - target.x) > (side ? 2 : 0.71))
    ) {
      b.target = -1
      b.draft = 0
    }
    if (!p.draft || p.hit || b.lane !== -1) {
      b.draft = Math.max(0, b.draft - 0.13)
      continue
    }
    let leader: Driver | undefined
    for (const a of race.cars) {
      if (a.arrived !== undefined || a.s - p.s <= 4 || a.s - p.s >= 26 || a.hit || a.branch!.lane >= 0) continue
      if (side ? a.jump || a.duck !== p.duck : Math.abs(a.x - p.x) > 0.22) continue
      if (
        !leader ||
        a.s < leader.s ||
        ((!side || race.relay) && a.s === leader.s && Math.abs(a.x - p.x) < Math.abs(leader.x - p.x))
      )
        leader = a
    }
    if (!leader) continue
    if (leader.id !== b.target) {
      b.target = leader.id
      b.draft = 0
    }
    b.draft = Math.min(32, b.draft + 1)
  }
  for (const p of race.cars) {
    const b = p.branch!
    if (p.arrived !== undefined || b.target < 0 || b.draft < 10 || b.immune) continue
    const target = race.cars.find((a) => a.id === b.target)!
    if (target.s - p.s < 13 && target.v < p.v - 0.045)
      for (const a of abreast(race, target)) if (!a.branch!.immune) a.branch!.warning = true
  }
}

export function onWire(race: Race, p: Driver, input: number) {
  const b = p.branch!
  if (!p.jump) b.cleared = false
  if (b.lane < 0) return false
  p.duck = !!(input & D)
  b.lean = clamp(b.lean * 0.78 + (p.duck ? -0.22 : input & U ? 0.22 : 0), -1, 1)
  const wire = race.branches![b.lane]
  if (p.s > wire.end - 15) b.lean *= 0.62
  return true
}
export function trick(race: Race, p: Driver, input: number) {
  const b = p.branch!
  if (p.stunt || p.hit || p.jump <= 13) return
  const action = input & (U | L | R)
  if (!action) return
  const cable = action & R && race.branches!.some((q) => q.s >= p.s && q.s - p.s < 51)
  if (cable) return
  b.trick = action & U ? 0 : action & L ? -1 : 1
  b.duration = spinLength(b.trick)
  p.stunt = true
  p.flip = b.duration
}
export function land(p: Driver, bonus: Bonus, t: number) {
  const b = p.branch!
  if (!b.cleared) return
  b.flips++
  const bit = 1 << (1 + b.trick)
  b.diversity |= bit
  b.mix |= bit
  if (b.trick === 1) {
    // Fast forward roll has a short commit window but costs cooling.
    bonus(p, 'stunt', 6, 35)
    p.heat = Math.min(99, p.heat + 18)
    signal(p, 'dive')
  } else if (b.trick === -1) {
    bonus(p, 'stunt', 26, 11)
    p.heat = Math.max(0, p.heat - 21)
    signal(p, 'reverse')
  } else bonus(p, 'stunt', 18, 21)
  // Ordinary road stunts are an alternative to the high rail. Each
  // completed set requires all three landings, in any order.
  if (b.mix === 7) {
    b.mix = 0
    b.mixes++
    b.mixUntil = t + 48
    p.charge = Math.min(100, p.charge + 18)
    p.heat = Math.max(0, p.heat - 15)
    p.v = Math.max(p.v, 1.59)
    p.burst = Math.max(p.burst, 52)
  }
}

// Brake into a turn, then release to throw a jet off the moving stern.
// A straight brake or repeatedly tapping it in place cannot charge the turn.
export function carve(race: Race, p: Driver, steering: number, brake: boolean, bonus: Bonus) {
  const b = p.branch!
  if (b.cool > 0 || p.hit || Math.abs(p.x) > 0.836 || (!p.chain && b.lane < 0)) {
    b.turn = 0
    return
  }
  if (brake && steering && p.v > 0.69) {
    if (steering !== b.direction) b.turn = 0
    b.direction = steering
    const cross = race.current(p.s) * steering < -0.002
    b.turn = Math.min(21, b.turn + (cross ? 1.5 : 1))
  } else if (!brake) {
    if (b.turn >= 8 && Math.abs(p.vx) > 0.011) {
      const n = Math.floor(b.turn)
      b.carves++
      b.cool = 69
      bonus(p, 'skid', 6, 12 + n)
      p.v = Math.max(p.v, 1.26)
      signal(p, 'cut')
    }
    b.turn = 0
  } else b.turn = Math.max(0, b.turn - 0.38)
  if (b.lane < 0) return
  const q = race.branches![b.lane]
  const pull = lineX(q, p.s + p.v * 3) - p.x
  if (Math.abs(pull) < 0.3) p.x += pull * 0.048
}

export function bypass(race: Race, p: Driver, g: Gate) {
  const b = p.branch!
  if (race.mode === 'side') {
    if (b.lane >= 0) return true
    if (g.type === 'block' && height(p) >= 0.38 && !p.hit) b.cleared = true
    return false
  }
  if (g.type !== 'pad') return false
  return race.branches!.some((q) => q.s === g.s && Math.abs(p.x - q.marks[0].x) < 0.225)
}
function crossed(p: Driver, s: number) {
  return p.branch!.from < s && p.s >= s
}
function qualifies(race: Race, q: Branch, k: number, p: Driver) {
  const point = q.marks[k],
    b = p.branch!
  if (p.arrived !== undefined || p.hit || !crossed(p, point.s)) return false
  if (race.mode === 'side') {
    if (!k) return !!(p.key & R) && height(p) >= 0.56 && (!p.stunt || !p.flip)
    return b.lane === q.id && !!(p.key & point.key) && !(p.key & (point.key === U ? D : U))
  }
  if (k && b.lane !== q.id) return false
  return Math.abs(p.x - point.x) < (k ? 0.205 : 0.225)
}
function take(race: Race, q: Branch, k: number, p: Driver, first: boolean, bonus: Bonus, advance: Advance) {
  const b = p.branch!,
    side = race.mode === 'side'
  if (!k) {
    b.lane = q.id
    b.hits = 0
    b.marks = 0
    b.entered++
    b.draft = 0
    b.target = -1
    if (side) {
      p.lastRail = q.id
      b.mix = 0
      p.jump = p.flip = 0
      p.stunt = false
      p.duck = false
    }
  }
  // The leader keeps the reservation. A close follower can reuse some of
  // its wake only by actually making every marker on the same line.
  const slip =
    !race.relay &&
    !first &&
    k > 0 &&
    b.hits === k &&
    race.cars.some(
      (leader) =>
        !!(q.marks[k].claim & (1 << leader.id)) &&
        leader.arrived === undefined &&
        !leader.hit &&
        leader.s >= p.s &&
        leader.s - p.s <= 26 &&
        (leader.branch!.lane === q.id || leader.s >= q.end)
    )
  if (slip) {
    b.slipUntil = race.t + 38
    b.slips++
  }
  b.hits++
  b.marks |= 1 << k
  if (first) b.prizes++
  const clear = b.hits === q.marks.length
  if (clear) {
    b.clears++
    advance(p)
    p.v = Math.max(p.v, first ? 1.66 : slip ? 1.64 : 1.59)
    p.burst = Math.max(p.burst, first ? 44 : slip ? 42 : 36)
    signal(p, 'clear', 52)
  } else {
    if (first && side && !k) {
      p.charge = Math.min(100, p.charge + 6)
      p.burst = Math.max(p.burst, 10)
    } else if (first) bonus(p, 'charge', 6, k === 0 ? 10 : 17)
    else if (slip) bonus(p, 'draft', 4, 13)
    else p.charge = Math.min(100, p.charge + 3)
    signal(p, !k ? (side ? 'wire' : 'wake') : 'gate', 29)
  }
}

// Everyone has finished their physics tick before any reservation is made.
// Interpolate time within that tick; exact ties share the prize.
function collect(race: Race, q: Branch, k: number, bonus: Bonus, advance: Advance) {
  const m = q.marks[k]
  const eligible = race.cars.filter((p) => qualifies(race, q, k, p))
  const fraction = (p: Driver) => (m.s - p.branch!.from) / (p.s - p.branch!.from)
  if (!m.claim && eligible.length) {
    const first = Math.min(...eligible.map(fraction))
    for (const p of eligible) if (Math.abs(fraction(p) - first) < 1e-8) m.claim |= 1 << p.id
  }
  for (const p of race.cars) {
    const b = p.branch!
    if (p.arrived !== undefined) continue
    if (eligible.includes(p)) take(race, q, k, p, !!(m.claim & (1 << p.id)), bonus, advance)
    else if (k && b.lane === q.id && crossed(p, m.s)) {
      signal(p, 'miss', 24)
      if (race.mode === 'top') {
        b.lane = -1
        p.chain = 0
      }
    }
  }
}
function overtakes(race: Race, bonus: Bonus) {
  const side = race.mode === 'side'
  const losses = new Set<Driver>()
  const passes = new Set<Driver>()
  const defended = new Set<Driver>()
  for (const p of race.cars) {
    if (p.arrived !== undefined) continue
    const b = p.branch!
    b.guard = (side ? p.duck : !!(p.key & B)) ? 11 : Math.max(0, b.guard - 1)
  }
  for (const p of race.cars) {
    const b = p.branch!
    if (p.arrived !== undefined || b.target < 0 || b.draft < 10 || p.hit || b.immune || !(p.boost || p.burst)) continue
    const o = race.cars.find((v) => v.id === b.target)
    if (!o || o.arrived !== undefined || o.s >= p.s || o.branch!.from < b.from || o.branch!.immune || o.hit) continue
    if (side ? o.branch!.lane >= 0 || b.lane >= 0 : Math.abs(p.x - o.x) > 0.48) continue
    b.target = -1
    b.draft = 0
    if (race.relay && p.human && o.human) {
      race.relay.draft(race, p, o)
      continue
    }
    for (const a of abreast(race, o)) {
      if (a.branch!.immune) continue
      if (a.branch!.guard > 0) defended.add(a)
      else {
        passes.add(p)
        losses.add(a)
      }
    }
  }
  for (const o of defended) {
    const b = o.branch!
    b.blocks++
    b.immune = 66
    bonus(o, 'draft', 4, 13)
    signal(o, 'shield')
  }
  for (const p of passes) {
    const b = p.branch!
    b.passes++
    b.immune = 66
    bonus(p, 'draft', 9, 23)
    signal(p, 'pass')
  }
  for (const o of losses) {
    const b = o.branch!
    b.losses++
    b.immune = 66
    o.charge = Math.max(0, o.charge - 6)
    o.v *= 0.957
    signal(o, 'spray', 29)
  }
}
// The bow wave nudges boats apart on open water. Sum all pressure before
// applying it so a boat caught between two others is not biased by slot order.
function bowWaves(race: Race) {
  const pushes = race.cars.map((p) => {
    if (p.arrived !== undefined || p.hit || p.branch!.lane >= 0 || p.key & B) return 0
    if (race.gates.some((g) => g.s - p.s < 28 && g.s - p.s > -6)) return 0
    let dx = 0
    for (const a of race.cars) {
      if (a.arrived !== undefined || p === a || a.hit || a.branch!.lane >= 0 || race.relay?.crew[a.id]?.docked) continue
      const lateral = p.x - a.x,
        dz = p.s - a.s
      if (Math.abs(lateral) > 0.32 || Math.abs(dz) > 23) continue
      const pressure = (1 - Math.abs(lateral) / 0.32) * (1 - Math.abs(dz) / 23)
      const dir = Math.sign(Math.abs(lateral) > 0.008 ? lateral : p.vx - a.vx) || Math.sign(dz)
      dx += dir * pressure * (a.boost ? 0.009 : 0.006)
    }
    return clamp(dx, -0.01, 0.01)
  })
  race.cars.forEach((p, i) => {
    const dx = pushes[i]
    if (!dx) return
    p.x = clamp(p.x + dx, -0.84, 0.84)
    p.branch!.roll = clamp(p.branch!.roll + dx * 18, -1, 1)
  })
}
export function branchFinish(race: Race, bonus: Bonus, advance: Advance) {
  const front = Math.max(...race.cars.map((p) => p.s)),
    back = Math.min(...race.cars.map((p) => p.branch!.from))
  for (const q of race.branches!) {
    if (q.s > front || q.end < back) continue
    for (let k = 0; k < q.marks.length; k++) {
      const m = q.marks[k]
      if (m.s <= front && m.s >= back && race.cars.some((p) => crossed(p, m.s))) collect(race, q, k, bonus, advance)
    }
    for (const p of race.cars) {
      const b = p.branch!
      if (p.arrived !== undefined || b.lane !== q.id || p.s < q.end) continue
      if (b.hits !== q.marks.length && race.mode === 'side') {
        p.chain = 0
        p.v *= 0.89
      }
      b.lane = -1
      b.lean = 0
    }
  }
  overtakes(race, bonus)
  if (race.mode === 'top') bowWaves(race)
}

// Sharper rivals gamble on a first claim. The cautious tail rider tends to
// use the ordinary route. All three still have to hit the same timing marks.
export function branchOpponent(race: Race, p: Driver, rank: number, mask: number, next: Gate | undefined) {
  const b = p.branch!
  if (b.draft > 16 && p.heat < (rank === 2 ? 31 : 63) && p.charge > 17) mask |= A
  if (race.mode === 'side') {
    if (b.lane >= 0) {
      const current = race.branches![b.lane]
      const mark = current.marks.find((m) => m.s > p.s)
      return (mask & A) | (mark && mark.s - p.s < 25 ? mark.key : 0)
    }
    const q = race.branches!.find((q) => q.s > p.s && q.s - p.s < 32)
    if (q && (q.id + rank) % 3 !== 2 && (!q.marks[0].claim || q.s - p.s < 12)) mask |= R
    else if (rank === 0 && p.jump > 37 && Math.floor(p.s / 242) % 3 === 1) mask |= U
    if (rank === 1 && b.warning && (!next || next.s - p.s > 27) && !p.jump) mask |= D
  } else {
    const q =
      b.lane >= 0 ? race.branches![b.lane] : next && race.branches!.find((q) => q.s === next.s && q.s - p.s < 92)
    if (q && (b.lane >= 0 || ((q.id + rank) % 3 !== 2 && (!q.marks[0].claim || q.s - p.s < 47)))) {
      const x = lineX(q, p.s + 7) - p.x - 3 * p.vx
      mask = (mask & A) | (Math.abs(x) < 0.04 ? 0 : x > 0 ? R : L)
    }
    if (rank === 0 && !b.cool && mask & (L | R) && b.turn < 9 && race.current(p.s) * (mask & L ? -1 : 1) < -0.005)
      mask |= B
  }
  return mask
}
