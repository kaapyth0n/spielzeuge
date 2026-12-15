import { A, B, U, D, type Fx, type Lang } from './engine'
import type { Arrival, Checkpoint } from './shoot-waves'

export type Pos = { x: number; y: number }
export type Pilot = Pos & {
  hp: number
  shield: number
  charge: number
  focus: number
  score: number
  link: number
  spread: number
  burst: number
  dy: number
  prev: number
  duck: boolean
  combo: number
  beat: number
  cd: number
  graze: number
}
type Support = 'spark' | 'med' | 'jet'
// Whole cargo earns the full contract. The launch half still arrives
// after a hit. Both halves divide exactly among up to three pilots.
export const fares = { med: 1200, jet: 1980 }
// Launch ages per crossing. The same timetable feeds the dock signs.
const arrivals = {
  med: [
    [56, 196],
    [28, 132, 226],
    [30, 92, 154, 216],
  ],
  jet: [
    [21, 119, 216],
    [21, 91, 161, 231],
    [21, 75, 129, 183, 237],
  ],
}
function paired(kind: keyof typeof fares, section: number, k: number) {
  return kind === 'jet'
    ? (section > 0 && k === arrivals.jet[section].length - 1) || (section === 2 && k === 1)
    : section === 2 && k === 2
}
export function hunterCount(kind: keyof typeof fares, section: number) {
  return arrivals[kind][section].reduce((n, _, k) => n + (paired(kind, section, k) ? 2 : 1), 0)
}
type Notice =
  | 'picked'
  | 'dropped'
  | 'saved'
  | 'escaped'
  | 'revived'
  | 'covered'
  | 'lost'
  | 'clear'
  | 'healed'
  | 'launch'
  | 'handoff'
type Tally = {
  deck: number
  down: number
  revive: number
  used: boolean
  saved: number
  splits: number
  cover: number
  assist: number
  revivals: number
  link: number
  vote: number
  voteFor: number
  watch: number
  damage: number
}
export type Train = { id: number; x: number; y: number; w: number }
type Supply = Pos & {
  carrier: number
  last: number
  lock: number
  taken: boolean
  handoff: number
  helped: boolean
}
type Barge = Pos & {
  hp: number
  lane: number
  age: number
  shield: number
  flash: number
  who: number
  pilots: number[]
  cell?: number
  kind: 'med' | 'jet'
}
type Hunter = Pos & { hp: number; age: number; flash: number; marks: number[]; volley: number[] }
type Warning = { x: number; y: number; delay: number; cancelled: boolean; phase: number }

export const inZone = (p: Pos, q: Pos, x: number, y: number) => Math.abs(p.x - q.x) < x && Math.abs(p.y - q.y) < y
export const docks = [
  { x: 202, y: 246 },
  { x: 438, y: 246 },
]
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v, hi))
const points = (p: Pilot, n: number) => {
  p.score += n
}
const award = (): Tally => ({
  deck: -1,
  down: 0,
  revive: 0,
  used: false,
  saved: 0,
  splits: 0,
  cover: 0,
  assist: 0,
  revivals: 0,
  link: 0,
  vote: 0,
  voteFor: -1,
  watch: 0,
  damage: 0,
})

// All positions, choice timers and escort contacts belong to the simulation.
// A draw call can be skipped, repeated or made in a different language.
export class Escort {
  readonly crew: Pilot[]
  readonly team: Tally[]
  readonly vertical: boolean
  readonly life: number
  readonly enhanced: boolean
  private readonly order: Pilot[]
  private fx: (event: Fx) => void
  private shower: (p: Pos, owner: number, n: number) => void
  // Only successes can mark a crossing. Losing a drone or leaving
  // a dock alone keeps the corresponding return ticket open.
  returned = 0
  readonly arrivals: Arrival[] = []
  readonly falls: (Pos & { tick: number; type: number })[] = []
  time = 0
  section = -1
  age = 0
  car?: Train
  rear?: Pos
  supply?: Supply
  voting = false
  barge?: Barge
  hunters: Hunter[] = []
  saved: Support[] = []
  warning?: Warning
  aid?: Support

  note?: { kind: Notice; id: number; time: number; fare?: number }
  constructor(
    vertical: boolean,
    crew: Pilot[],
    life: number,
    fx: (event: Fx) => void,
    shower: (p: Pos, owner: number, n: number) => void,
    enhanced = false
  ) {
    this.vertical = vertical
    this.enhanced = enhanced
    this.crew = crew
    this.life = life
    this.order = [...crew].sort((a, b) => a.x - b.x)
    this.fx = fx
    this.shower = shower
    this.team = crew.map(award)
  }
  fall(d: Pos & { type: number }) {
    this.falls.push({ tick: this.time, x: d.x, y: d.y, type: d.type })
    if (this.falls.length > 6) this.falls.shift()
  }
  unlock(g: Checkpoint, mask: number) {
    const hands = this.crew.filter((_, i) => mask & (1 << i)).length
    for (const [i, p] of this.crew.entries()) {
      if (!(mask & (1 << i))) continue
      this.team[i].splits++
      p.score += Math.floor(230 / hands)
      p.combo = Math.min(8, p.combo + 1)
      p.beat = 150
      this.shower({ x: g.x, y: g.plug ?? g.y }, i, Math.ceil(25 / hands))
    }
  }
  // The main gate is wide enough to guard a barge. Its side channel
  // grants spread and a single free interception, banked only when both
  // routes are covered if the team still has an able wingman.
  pass(g: Checkpoint, i: number, bonus: boolean) {
    if (g.branch === undefined) return
    const p = this.crew[i]
    if (bonus) {
      p.spread = Math.max(p.spread, 137)
      p.score += 215
      this.team[i].splits++
      this.shower({ x: g.branch, y: g.y }, i, 12)
    }
    const before = g.windows ?? 0
    g.windows = before | (bonus ? 2 : 1)
    g.crew = (g.crew ?? 0) | (1 << i)
    if (before === 3) {
      p.score += 185
      if (this.barge?.cell) this.barge.cell |= 1 << i
      return
    }
    if (g.windows === 3) {
      for (const [j, q] of this.crew.entries())
        if (g.crew & (1 << j)) {
          q.score += 185
          this.shower(q, j, 9)
        }
      this.fx('boost')
    }
    if (this.barge && (g.windows === 3 || (bonus && this.crew.filter((p) => p.hp > 0).length === 1))) {
      this.barge.cell = (this.barge.cell ?? 0) | g.crew
    }
  }
  highlights(): Record<Lang, string>[] {
    return this.team.map((s) => {
      const list = (
        revive: string,
        save: string,
        guard: string,
        link: string,
        assist: string,
        damage: string,
        skill: string
      ) => {
        const items: [number, string][] = [
          [s.revivals, revive],
          [s.saved, save],
          [s.splits, skill],
          [s.cover, guard],
          [s.link, link],
          [s.assist, assist],
        ]
        const team = items.filter(([n]) => n > 0).slice(0, 2)
        if (team.length < 2) team.push([Math.round(s.damage), damage])
        return team.map(([n, tag]) => tag + ' ' + n).join(' · ')
      }
      return {
        ru: list(
          'Помощь',
          this.vertical ? 'Баржи' : 'Дроны',
          'Прикрытие',
          'Маяки',
          'Поддержка',
          'Урон',
          this.vertical ? 'Золото' : 'Пробой'
        ),
        de: list(
          'Rettungen',
          this.vertical ? 'Kähne' : 'Drohnen',
          'Schutz',
          'Baken',
          'Assistenz',
          'Schaden',
          this.vertical ? 'Gold' : 'Durchbruch'
        ),
        en: list(
          'Revives',
          this.vertical ? 'Barges' : 'Drones',
          'Cover',
          'Beacons',
          'Assists',
          'Damage',
          this.vertical ? 'Gold' : 'Breaks'
        ),
      }
    })
  }
  private tell(kind: Notice, id = -1, fare?: number) {
    this.note = { kind, id, time: 63 }
    if (fare) this.note.fare = fare
  }
  start(t: number) {
    this.time = t
    while (this.falls.length && t - this.falls[0].tick > 63) this.falls.shift()
    if (this.note && !--this.note.time) this.note = undefined
    const section = Math.floor((t - 1) / 570)
    if (this.section !== section) {
      this.car = this.rear = this.supply = this.barge = undefined
      this.section = section
      this.arrivals.length = 0
      this.voting = false
      this.hunters.length = 0
      for (const a of this.team) {
        a.vote = 0
        a.voteFor = -1
        a.watch = 0
        a.deck = -1
      }
    }
    this.age = (t - 1) % 570
    const u = this.age
    if (section >= 3) return
    if (this.vertical) return
    if (u === 19) {
      this.car = { id: section, x: 654, y: [185, 197, 173][section], w: 324 }
      this.supply = { x: 838, y: 0, carrier: -1, last: -1, lock: 0, taken: false, handoff: 0, helped: false }
    }
    if (this.car) {
      const c = this.car
      c.x = 654 - (u - 19) * 2.65
      if (c.x + c.w < -25) this.car = undefined
      if (this.supply && !this.supply.taken) {
        this.supply.x = c.x + 184
        this.supply.y = c.y - 13
      }
    }
    if (u >= 298) this.rear = { x: 670 - (u - 298) * 2.72, y: 250 }
  }
  onDeck(i: number) {
    return this.team[i].deck >= 0
  }
  overpass(x: number) {
    return !!this.car && x > this.car.x - 9 && x < this.car.x + this.car.w + 9
  }
  move(i: number, k: number) {
    const p = this.crew[i],
      a = this.team[i]
    const roof = a.deck >= 0
    if (roof && (!this.overpass(p.x) || k & D)) {
      a.deck = -1
      p.dy = 1.6
    }
    const contact = a.deck >= 0
    // B is the familiar low route. Holding up through a jump catches a roof.
    const jump = k & (U | B) && !(p.prev & (U | B))
    const board = !!(k & U) && !!this.car && this.car.x - p.x < 104 && this.car.x + this.car.w > p.x
    if ((p.y === 258 && (jump || board)) || (contact && jump)) {
      a.deck = -1
      p.dy = -8.9
      this.fx('jump')
    }
    const old = p.y
    p.dy += 0.36
    p.y = Math.min(258, p.y + p.dy)
    if (
      this.car &&
      (a.deck >= 0 || k & U) &&
      !(k & D) &&
      this.overpass(p.x) &&
      old <= this.car.y &&
      p.y >= this.car.y
    ) {
      a.deck = this.car.id
      p.y = this.car.y
      p.dy = 0
    }
    if (p.y === 258) p.dy = 0
    p.duck = !!(k & D) && p.y === 258
  }
  hurt(i: number) {
    const p = this.crew[i],
      a = this.team[i],
      q = this.supply
    if (q && q.carrier === i) {
      q.carrier = -1
      q.last = i
      q.lock = 24
      q.x = p.x
      q.y = p.y
      q.handoff = 0
      this.tell('dropped')
    }
    if (p.hp === 0) {
      if (!a.used && this.crew.length > 1) {
        a.down = 384
        a.revive = 0
        p.y = this.vertical ? clamp(p.y, 89, 292) : 258
      }
      a.deck = -1
      p.dy = 0
    }
  }
  private revive(keys: number[]) {
    for (let i = 0; i < this.team.length; i++) {
      const a = this.team[i],
        lost = this.crew[i]
      if (!a.down || lost.hp > 0) continue
      a.down--
      const present = this.crew.filter((p, j) => p.hp > 0 && !(keys[j] & A) && inZone(lost, p, 34, 36))
      if (!present.length) {
        a.revive = Math.max(0, a.revive - 1)
        continue
      }
      a.revive += present.length
      if (a.revive < 32) continue
      a.used = true
      a.down = 0
      lost.hp = Math.ceil(this.life * 0.38)
      lost.shield = 106
      lost.spread = 64
      lost.duck = false
      for (const p of present) {
        const buddy = this.team[this.crew.indexOf(p)]
        buddy.revivals++
        points(p, Math.floor(360 / present.length))
        p.shield = Math.max(p.shield, 31)
      }
      this.tell('revived', i)
      this.shower(lost, i, 22)
      this.fx('coin')
    }
  }
  private cargo(keys: number[]) {
    const q = this.supply
    if (!q) return
    if (q.lock) q.lock--
    if (q.carrier === -1) {
      if (q.taken) {
        q.x -= 0.57
        q.y = Math.min(252, q.y + 1.9)
      }
      // Closest pilot gets the cable. A hurt carrier cannot instantly
      // recover it, but a friend can, with at most one bonus per drone.
      let i = -1,
        distance = Infinity
      this.crew.forEach((p, j) => {
        if (p.hp <= 0 || (q.lock && q.last === j) || (!q.taken && !this.onDeck(j)) || !inZone(p, q, 29, 30)) return
        const d = (p.x - q.x) ** 2 + (p.y - q.y) ** 2
        if (d < distance) {
          i = j
          distance = d
        }
      })
      if (i !== -1) {
        if (!q.taken) points(this.crew[i], 100)
        const handoff = q.taken && !q.helped && q.last !== i
        if (handoff) {
          points(this.crew[i], 150)
          this.team[i].cover++
          q.helped = true
        }
        q.taken = true
        q.carrier = i
        this.tell(handoff ? 'handoff' : 'picked', i)
        this.shower(q, i, 13)
        this.fx('select')
      } else if (q.x < -24 || this.age >= 551) {
        if (q.taken) this.tell('lost')
        this.supply = undefined
      }
      return
    }
    const p = this.crew[q.carrier]
    q.x = p.x - 26
    q.y = p.y - 29 + Math.sin(this.time * 0.133) * 4
    if (this.rear && inZone(p, this.rear, 37, 42) && !(keys[q.carrier] & A)) q.handoff++
    else q.handoff = Math.max(0, q.handoff - 1)
    if (this.rear && q.handoff >= 8) {
      const id = q.carrier
      this.team[id].saved++
      points(p, 420)
      p.shield = Math.max(p.shield, 45)
      p.spread = Math.max(p.spread, 185)
      this.saved.push('spark')
      this.returned |= 1 << this.section
      this.shower(this.rear, id, 26)
      this.supply = undefined
      this.tell('saved', id)
      this.fx('coin')
    } else if (this.age >= 551) {
      this.supply = undefined
      this.tell('lost')
    }
  }
  private vote(keys: number[]) {
    this.voting = this.age >= 22 && this.age < 169 && !this.barge
    if (!this.voting) return
    const groups: number[][] = [[], []]
    for (const [i, p] of this.crew.entries()) {
      const a = this.team[i]
      const rescue = this.team.some((s, j) => s.down && inZone(p, this.crew[j], 34, 36))
      const dock = p.hp > 0 && !(keys[i] & A) && !rescue ? docks.findIndex((q) => inZone(q, p, 32, 31)) : -1
      a.vote = dock < 0 ? 0 : dock === a.voteFor ? a.vote + 1 : 1
      a.voteFor = dock
      if (a.vote >= 10) groups[dock].push(i)
    }
    const [med, jet] = groups
    if (!med.length && !jet.length) return
    // First complete claim wins. Simultaneous claims use majority, then
    // crew health, and share the award between all launchers on that dock.
    const pick =
      jet.length === med.length
        ? Number(!this.crew.some((p) => p.hp > 0 && p.hp < this.life))
        : Number(jet.length > med.length)
    const pilots = groups[pick]
    this.voting = false
    this.barge = {
      hp: 2,
      age: 0,
      x: docks[pick].x,
      lane: docks[pick].x,
      y: 313,
      shield: 0,
      flash: 0,
      kind: pick ? 'jet' : 'med',
      who: pilots[0],
      pilots,
    }
    this.tell('launch', pilots.length > 1 ? -1 : pilots[0])
    this.fx('select')
  }
  // One medical kit on arrival, then care for everyone when that
  // convoy returns during the boss. In an exact tie rotate starting
  // berths, independent of the order used to visit players this tick.
  private triage(q: Barge) {
    const rank = (p: Pilot) =>
      (this.order.indexOf(p) + this.order.length - (this.section % this.order.length)) % this.order.length
    const dist = (p: Pilot) => (p.x - q.x) ** 2 + (p.y - q.y) ** 2
    const first = this.crew
      .filter((p) => p.hp > 0 && p.hp < this.life)
      .sort((a, b) => a.hp - b.hp || a.shield - b.shield || dist(a) - dist(b) || rank(a) - rank(b))[0]
    if (!first) return
    first.hp++
    this.shower(first, this.crew.indexOf(first), 14)
  }
  private settleBarge(q: Barge) {
    const half = fares[q.kind] / 2
    const launch = this.enhanced ? half : q.kind === 'med' ? 300 : 440
    for (const id of q.pilots) {
      this.team[id].saved++
      points(this.crew[id], Math.floor(launch / q.pilots.length))
    }
    if (!this.enhanced) return
    if (q.hp < 2) return half
    const helpers = this.crew.filter((_, i) => q.pilots.includes(i) || this.team[i].watch >= 65)
    for (const p of helpers) points(p, half / helpers.length)
    return fares[q.kind]
  }
  private convoy(keys: number[], gates: Pos[]) {
    this.vote(keys)
    const q = this.barge
    if (!q) return
    q.age++
    if (q.flash) q.flash--
    if (q.shield) q.shield--
    q.y = 313 - q.age * 0.804
    const gate = gates.find((g) => Math.abs(g.y - q.y) < 111)
    let target = q.lane + Math.sin(q.age * 0.03) * (q.kind === 'med' ? 22 : 31)
    if (gate) target = gate.x
    q.x += clamp(target - q.x, -5.65, 5.65)
    for (const [i, p] of this.crew.entries()) {
      if (p.hp > 0 && inZone(p, q, 66, 79)) this.team[i].watch++
    }
    // Downstream sections are defended from alternating banks.
    const timing = arrivals[q.kind][this.section]
    if (timing.includes(q.age)) {
      const k = timing.indexOf(q.age)
      const dir = (k + this.section) % 2 === 0 ? -1 : 1
      const launch = (side: number, rear = false) => {
        // Hunters from the stern must be met downstream, intercepted
        // inside the guard circle or blocked with a banked gold pass.
        const x = clamp(q.x + side * (rear ? 104 : 118), 151, 489)
        this.hunters.push({
          x,
          y: rear ? Math.min(311, q.y + 74) : Math.max(52, q.y - 136),
          age: 0,
          hp: 3,
          flash: 0,
          marks: this.crew.map(() => 0),
          volley: this.crew.map(() => 0),
        })
      }
      const escort = q.kind === 'jet'
      const double = paired(q.kind, this.section, k)
      launch(dir, !double && k === 2 && (escort || this.section === 1))
      if (double) launch(-dir, true)
    }
    for (let i = this.hunters.length - 1; i >= 0; i--) {
      const h = this.hunters[i]
      h.age++
      h.flash = Math.max(0, h.flash - 1)
      if (h.age < 30) continue
      const t = 1 / Math.max(1, 92 - h.age)
      h.x += (q.x - h.x) * t
      h.y += (q.y - h.y) * t
      if (h.age < 91) continue
      this.hunters.splice(i, 1)
      const armed = this.crew.filter((p) => p.hp > 0 && (p.charge >= 24 || p.burst > 0) && inZone(p, q, 66, 79))
      if (q.cell) {
        const owners = this.crew.filter((_, j) => q.cell! & (1 << j))
        for (const p of owners) {
          this.team[this.crew.indexOf(p)].cover++
          points(p, Math.floor(160 / owners.length))
        }
        q.cell = 0
        q.shield = 33
        this.tell('covered')
        this.fx('coin')
        this.shower(q, -1, 12)
      } else if (armed.length) {
        // Share the load between every escort inside the marked field.
        for (const p of armed) {
          const id = this.crew.indexOf(p)
          if (p.burst <= 0) p.charge -= 24 / armed.length
          points(p, Math.floor(160 / armed.length))
          this.team[id].cover++
        }
        this.tell('covered')
        this.fx('coin')
        q.shield = 33
      } else {
        q.hp--
        q.flash = 20
        this.fx('hit')
        this.shower(q, -1, 18)
      }
    }
    if (q.hp <= 0) {
      this.hunters.length = 0
      this.barge = undefined
      this.tell('lost')
    } else if (q.y < 40) {
      const fare = this.settleBarge(q)
      this.saved.push(q.kind)
      if (q.kind === 'med') this.triage(q)
      this.returned |= 1 << this.section
      for (const [i, p] of this.crew.entries()) {
        if (this.team[i].watch >= 65) {
          points(p, 160)
          this.team[i].assist++
        }
        if (p.hp <= 0) continue
        if (q.kind === 'jet') {
          p.spread = Math.max(169, p.spread)
          p.charge = Math.min(100, p.charge + 26)
        }
      }
      this.tell('escaped', this.enhanced || q.pilots.length > 1 ? -1 : q.who, fare)
      this.shower(q, q.who, 19)
      this.barge = undefined
      this.fx('coin')
    }
  }
  intercept(r: Pos, id: number) {
    const h = this.hunters.find((target) => inZone(target, r, 17, 17))
    if (!h) return false
    h.volley[id]++
    return true
  }
  burst(bursts: number[]) {
    for (const h of this.hunters) h.volley = bursts.map((n) => n * 3)
    this.resolveHunters()
  }
  resolveHunters() {
    for (let j = this.hunters.length - 1; j >= 0; j--) {
      const h = this.hunters[j]
      const total = h.volley.reduce((sum, n) => sum + n, 0)
      if (!total) continue
      const damage = Math.min(h.hp, total)
      h.volley.forEach((n, i) => (h.marks[i] += (n * damage) / total))
      h.volley.fill(0)
      h.hp -= damage
      h.flash = 4
      if (h.hp === 0) {
        this.hunters.splice(j, 1)
        h.marks.forEach((n, i) => {
          if (!n) return
          this.shower(h, i, Math.ceil((14 * n) / 3))
          this.team[i].cover++
          points(this.crew[i], Math.round((190 * n) / 3))
        })
        this.fx('coin')
      }
    }
  }
  moveEscort(keys: number[], gates: Pos[]) {
    this.revive(keys)
    if (this.section >= 3) return
    if (this.vertical) this.convoy(keys, gates)
    else this.cargo(keys)
  }
  phase(n: number) {
    this.warning = undefined
    this.aid = this.saved[n]
    if (!this.aid) return
    for (const p of this.crew) {
      if (p.hp <= 0) continue
      if (this.aid === 'med') p.hp = Math.min(this.life, p.hp + 1)
      else if (this.aid === 'jet') p.spread = Math.max(p.spread, 135)
      else p.shield = Math.max(p.shield, 55)
    }
    this.tell(this.aid === 'med' ? 'healed' : 'clear')
  }
  // A vertical attack on the train or a horizontal sweep over the canal.
  // It targets where the crew stood at the tell, never where they will move.
  sweep(phase: number, cycle: number, hurt: (p: Pilot) => void) {
    if (cycle % 208 === 17) {
      const alive = this.crew.filter((p) => p.hp > 0)
      const p = alive[(Math.floor(cycle / 208) + phase) % alive.length]
      if (p) {
        this.warning = {
          x: p.x,
          y: clamp(p.y, 103, 298),
          delay: 61,
          cancelled: cycle < 208 && this.aid === 'spark',
          phase,
        }
        if (!this.warning.cancelled) this.fx('brace')
      }
    }
    const w = this.warning
    if (!w) return
    if (--w.delay === 0) {
      this.fx(w.cancelled ? 'coin' : 'boom')
      if (w.cancelled && this.aid === 'spark') this.tell('clear')
    }
    if (w.delay <= 0 && !w.cancelled) {
      for (const p of this.crew) {
        if (this.vertical ? Math.abs(p.y - w.y) < 18 : Math.abs(p.x - w.x) < 35 && p.y >= 224) hurt(p)
      }
    }
    if (w.delay < -9) this.warning = undefined
  }
}
