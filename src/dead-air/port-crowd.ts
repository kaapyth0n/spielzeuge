import { crowdBeat, streetHabits } from './port-aftershock'
import { installSite } from './street-work'
import type { Neighbour } from './street-life'
import { Group, type Scene } from 'three'
import { contact } from './port-light'
import { createResident, residentCount, type Gesture } from './actors'
import { clamp, dist, lineOfSight, mix, open, pt, sites, turn, type Point } from './port'
import { night, type Tide } from './tide'
import { passengers, passengersOnly } from './port-passengers'
import { packs, release } from './quay-types'

type Stop = [x: number, z: number, wait?: number, yaw?: number]
type Moment = Point & { yaw: number; pose: Gesture; pace: number }
type Shift = { look: number; sample: (game: Tide, delay?: number) => Moment | undefined }

const tau = Math.PI * 2
const bearing = (a: Point, b: Point) => Math.atan2(b.x - a.x, b.z - a.z)
const onDuty = (q: Point, yaw: number, pose: Gesture): Moment => ({ ...q, yaw, pose, pace: 0 })

// Sample routines from the port clock, including when a district is out of
// sight. Returning to the quay doesn't reset the people to their first stop.
function circuit(look: number, stops: Stop[], phase: number, speed: number, express = false): Shift {
  const legs = stops.map(([x, z, wait = 0, yaw], i) => {
    const [u, v] = stops[(i + 1) % stops.length]
    const from = pt(x, z),
      to = pt(u, v)
    const length = dist(from, to) / speed
    const leave = wait > 0 ? Math.min(0.72, length * 0.22) : 0,
      stop = stops[(i + 1) % stops.length][2] ? Math.min(0.58, length * 0.22) : 0
    return { from, to, wait, yaw, face: bearing(from, to), length, leave, stop }
  })
  const duration = legs.reduce((seconds, leg) => seconds + leg.length + leg.wait, 0)
  return {
    look,
    sample(game, delay = 0) {
      // At night, couriers sprint the exposed last stretch between shelters.
      const rush = express && night(game.p) > 0.52
      let time = (game.p.clock + phase + duration - (delay % duration)) % duration
      for (const { from, to, wait, yaw, face, length, leave, stop } of legs) {
        if (time < wait) {
          const start = clamp((time - wait + 0.64) / 0.61, 0, 1)
          return onDuty(
            from,
            turn(yaw ?? face, face, start * start * (3 - 2 * start)),
            time < wait * 0.58 ? 'listen' : 'idle'
          )
        }
        time -= wait
        if (time <= length) {
          // Integrate a short start and stop into the same schedule. Weight
          // travels over the planted shoe before the next step gets longer.
          const span = length - (leave + stop) * 0.5
          const tail = length - time
          const f =
            time < leave
              ? (time * time) / (2 * leave * span)
              : tail < stop
              ? 1 - (tail * tail) / (2 * stop * span)
              : (time - 0.5 * leave) / span
          return {
            x: mix(from.x, to.x, f),
            z: mix(from.z, to.z, f),
            yaw: face,
            pose: rush ? 'run' : 'walk',
            pace: speed,
          }
        }
        time -= length
      }
      return onDuty(legs[0].from, legs[0].face, 'idle')
    },
  }
}

function routines() {
  const list: Shift[] = []
  function meeting(x: number, z: number, angle: number, look: number, other: number, where: 'market' | 'club') {
    for (let i = 0; i < 2; i++) {
      const yaw = angle + i * Math.PI
      const q = pt(x - Math.sin(yaw) * 0.81, z - Math.cos(yaw) * 0.81)
      list.push({
        look: i ? other : look,
        sample(game) {
          const { p } = game
          if (where === 'club' && night(p) < 0.42) return
          const cue = game.conversation
          if (cue && cue.x === x && cue.z === z)
            return onDuty(q, yaw, cue.speaker === i ? 'talk' : 'listen')
          const elapsed = (p.clock + x * 2.73 + z * 3.21 + 1000) % 12
          if (where === 'market' && night(p) > 0.77) {
            return onDuty(q, z > 0 ? Math.PI : 0, i ? 'listen' : 'idle')
          }
          const talking = elapsed >= i * 6 && elapsed < i * 6 + 4.9
          return onDuty(q, yaw, talking ? 'talk' : elapsed % 6 > 4.9 ? 'listen' : 'idle')
        },
      })
    }
  }

  // Distinct footways around the blocks, stopping at a diner, a vending
  // machine, the studio or a crossing. Only the two fixed bridges are used.
  for (const sign of [-1, 1]) {
    const z = sign * 48.15,
      near = sign * 18.6,
      far = sign * 71.4
    for (const side of [-1, 1]) {
      const x = side * 4.03,
        mid = side * 39.95,
        edge = side * 83.84
      const pass: Stop[] = [
        [x, z],
        [mid, z, 1.2],
        [mid, near],
        [x, near, 3.5, sign < 0 ? 0 : Math.PI],
      ]
      const pier: Stop[] = [
        [edge, z],
        [side * 48, z],
        [side * 48, far],
        [edge, far, 2.5],
      ]
      const id = (side + 1) / 2 + sign + 1
      list.push(circuit(id, pass, 18 + id * 19, 1.34), circuit((id + 3) % 6, pass.slice().reverse(), 24 + id * 5, 1.55))
      list.push(circuit(id + 1, pier, 19 + id * 5, 1.4), circuit((id + 3) % 6, pier.slice().reverse(), id * 10, 1.22))
      list.push(
        circuit(
          (id + 2) % 6,
          [
            [x, far],
            [mid, far, 2.6],
            [mid, z],
            [x, z, 1.2],
          ],
          id * 14,
          1.57
        )
      )
    }
    for (let j = 0; j < 4; j++) {
      const row = sign * [47.1, 19.68, 11.07, 72.62][j]
      list.push(
        circuit(
          (j + sign + 3) % 6,
          [
            [-85, row, 2.7],
            [85, row, 3],
          ],
          16 * j + 4,
          1.64
        )
      )
      list.push(
        circuit(
          (j + sign + 1) % 6,
          [
            [85, row, 1],
            [-85, row, 2.8],
          ],
          65 + 11 * j,
          1.39
        )
      )
    }
    const bx = sign * 44
    list.push(
      circuit(
        sign + 1,
        [
          [bx + 2.74, 20.2],
          [bx + 2.74, -20.2, 1.3],
          [bx - 2.74, -20.2],
          [bx - 2.74, 20.2, 4.7],
        ],
        7,
        2.4,
        true
      )
    )
    meeting(66, sign * 41.3, 1.31, sign < 0 ? 2 : 0, sign < 0 ? 0 : 4, 'market')
    meeting(-74, sign * 41.55, 1.79, 3, 1, 'market')
  }

  list.push(
    circuit(
      4,
      [
        [-13, 49.51, 2.3],
        [7, 49.51, 6, 1.45],
      ],
      9.16,
      1.29
    )
  )
  list.push(
    circuit(
      0,
      [
        [3.48, 56.9],
        [4, 40.2],
        [10, 40.2, 4.8, Math.PI],
        [4, 40.2],
      ],
      0.11,
      1.34
    )
  )
  list.push(
    circuit(
      2,
      [
        [-4.14, 69],
        [-4.14, 45, 2],
        [-26, 45, 4.4],
        [-4.14, 45],
      ],
      8.67,
      1.45
    )
  )
  meeting(12.6, 49.2, 1.32, 4, 3, 'club')
  meeting(-28.5, 40.1, 1.26, 5, 0, 'club')
  return list
}

type Space = Point & { radius: number }
const landmarks: Space[] = sites.filter((s) => s.actor !== undefined).map((s) => ({ ...s, radius: 1.24 }))

// Prefer the near side of a collision, including when the player parks on a
// civilian's route. Never displace somebody through a wall to reach a target.
function detour(from: Point, goal: Point, avoid: Space[], bridge: boolean): Point | undefined {
  const clear = (q: Point) => open(q.x, q.z, bridge, 0.38) && avoid.every((o) => dist(q, o) >= o.radius)
  if (clear(goal)) return goal
  const side = bearing(goal, from)
  for (const r of [0.44, 0.85, 1.28, 1.86, 2.28]) {
    for (const a of [0, 1, -1, 2, -2, 3, -3, 4]) {
      const angle = side + (a * tau) / 8
      const q = pt(goal.x + r * Math.sin(angle), goal.z + r * Math.cos(angle))
      if (clear(q)) return q
    }
  }
}

// Wide detours give a walkable goal, but must never become a single
// stride. At the inside of a corner, turn onto a tangent of the obstacle.
// If someone walked into the pedestrian's space, step out gradually.
function advance(from: Point, next: Point, heading: number, avoid: Space[], bridge: boolean) {
  const legal = (q: Point) =>
    open(q.x, q.z, bridge, 0.38) && avoid.every((o) => dist(q, o) >= o.radius || dist(q, o) > dist(from, o))
  if (legal(next)) return next
  const reach = dist(from, next)
  if (reach < 1e-6) return from
  const dir = bearing(from, next)
  let best = from,
    score = -Infinity
  for (const a of [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6]) {
    const yaw = dir + (Math.PI * a) / 6
    const cost = Math.cos(yaw - dir) + 0.48 * Math.cos(yaw - heading)
    if (cost <= score) continue
    const point = pt(from.x + reach * Math.sin(yaw), from.z + reach * Math.cos(yaw))
    if (legal(point)) {
      best = point
      score = cost
    }
  }
  return best
}

export function crowd(scene: Scene, reduced = false) {
  const group = new Group()
  group.name = 'Port residents'
  scene.add(group)
  const shifts = routines()
  const shadow = contact(1.34, 1.05)
  // One avatar per outfit. People keep their rig (and motion history)
  // when two passers-by swap their place in the distance ordering.
  const pool = new Map<number, ReturnType<typeof createResident>>()
  function acquire(look: number) {
    const idle = pool.get(look)
    if (idle) return idle
    const actor = createResident(look)
    actor.root.add(shadow.clone())
    group.add(actor.root)
    pool.set(look, actor)
    return actor
  }

  // Residents run to cover along the nearest open pavement. Keep the
  // chosen spot even if their normal itinerary has crossed the arena.
  const live = new Map<
    Shift,
    { pos: Point; yaw: number; look: number; cover?: Point; returning?: boolean; delay: number }
  >()
  function refuge(from: Point, center: Point, pier: boolean, index: number, bridge: boolean) {
    const radius = (pier ? 10.1 : 5.3) + (index % 4) * 0.61
    const base = pier ? (from.x < center.x ? -1 : 1) * Math.PI * 0.5 : bearing(center, from)
    for (const turn of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5]) {
      const a = base + turn * 0.28
      const x = center.x + radius * Math.sin(a)
      const z = (pier ? clamp(from.z, 10.4, 18.3) : center.z) + radius * Math.cos(a)
      if (open(x, z, bridge, 0.62) && lineOfSight(from, pt(x, z))) return pt(x, z)
    }
    return pt(from.x, from.z)
  }
  let last = -1
  function update(game: Tide, residents: Neighbour[] = []) {
    const { p } = game
    const dt = clamp(p.clock - last, 0, 0.12)
    if (p.clock < last || p.clock - last > 0.8) live.clear()
    last = p.clock
    for (const actor of group.children) actor.visible = false
    const avoid: Space[] = [...landmarks, { ...pt(p.x, p.z), radius: p.ride ? 1.76 : 1.06 }]
    for (const n of residents) avoid.push({ ...pt(n.x, n.z), radius: 1.16 })
    if (p.fitted)
      for (let id = 0; id < 4; id++) {
        const fixture = installSite(p, id)
        if (fixture) avoid.push({ ...fixture, radius: 0.82 })
      }
    const party = passengers(game)
    if (p.out >= 0 && game.tail) avoid.push({ ...game.tail, radius: 0.97 })
    let nearby = 0
    for (const member of party.members)
      if (dist(p, member) < 33) {
        avoid.push({ ...pt(member.x, member.z), radius: 0.94 })
        nearby++
      }
    for (const m of party.shift.crew) if (m.y < 0.29 && dist(m, p) < 30) avoid.push({ ...pt(m.x, m.z), radius: 0.84 })
    if (party.event?.place === 0) avoid.push({ x: 13, z: 38.83, radius: 2.16 })
    if (scene.userData.stoppedTraffic) avoid.push(...scene.userData.stoppedTraffic)
    const b = game.battle,
      finish = b.outcome
    const focus = b.active || (finish && !finish.recovered) ? packs[b.pack] : undefined
    const pier = b.pack === 3
    if (focus) for (const a of b.enemies) if (a.pack === b.pack) avoid.push({ ...pt(a.x, a.z), radius: 1.04 })
    for (const a of b.street.leaving.values()) avoid.push({ ...pt(a.x, a.z), radius: 0.96 })
    const reserved = new Set(passengersOnly)
    for (const n of residents) if (n.look < residentCount) reserved.add(n.look)
    for (const a of live.values()) reserved.add(a.look)
    const candidates: {
      shift: Shift
      target: Moment
      d: number
      index: number
      delay: number
      beat: ReturnType<typeof crowdBeat>
    }[] = []
    for (const [index, shift] of shifts.entries()) {
      const actor = live.get(shift)
      const beat =
        actor && !focus && !actor.returning && !actor.cover ? crowdBeat(game, actor.pos, index, reduced) : undefined
      const delay = (actor?.delay ?? 0) + dt * (beat?.wait ?? 0)
      const target = shift.sample(game, delay)
      if (!target) continue
      const d = dist(p, target)
      const previous = live.get(shift)
      const range = previous?.cover ? Math.min(d, dist(p, previous.pos)) : d
      if (range < 32) candidates.push({ shift, target, d: range - (previous ? 2 : 0), index, delay, beat })
    }
    candidates.sort((a, b) => a.d - b.d)
    const seen = new Set<Shift>()
    for (const { shift, target, index, delay, beat } of candidates) {
      if (seen.size >= Math.min(7, 11 - nearby)) break
      const old = live.get(shift)
      // Let the actual building occlude close pedestrians. The chase camera
      // often sees round a corner before the player reaches it.
      const here = old?.pos ?? target
      const reacts = focus && (old?.cover || dist(focus, here) < (pier ? 15 : 9.2) || dist(here, p) < 7.8)
      const cover = reacts && focus ? old?.cover ?? refuge(here, focus, pier, index, game.bridge) : undefined
      const returning = !!(old && !cover && (old.cover || old.returning) && dist(old.pos, target) > 0.3)
      if (cover && focus) {
        const run = !!old && dist(here, cover) > 0.66
        const safe = finish?.kind === 'win' && finish.elapsed > (pier ? release.water : 0.35) + 0.1 * (index % 3)
        Object.assign(target, cover, {
          yaw: bearing(cover, safe || !pier ? p : pt(-22, 0)),
          pace: run ? 4.8 : 0,
          pose: run ? 'run' : safe ? 'hail' : finish?.kind === 'fail' || index % 2 ? 'listen' : 'guard',
        })
      }
      if (!cover && !returning && dist(p, target) > (old ? 15 : 13) && !lineOfSight(p, target)) continue
      const wanted =
        old && !cover && !returning && target.pace > 0.3 && dist(old.pos, target) < 3
          ? target
          : detour(old?.pos ?? target, target, avoid, game.bridge)
      if (!wanted) continue
      let q = wanted,
        yaw = target.yaw
      const step = old ? dist(old.pos, wanted) : 0
      if (old && (step < 3 || cover || returning || dist(p, here) < 13)) {
        const k = Math.min(1, (dt * Math.max(target.pace * 1.25, 2.1)) / Math.max(0.001, step))
        const next = pt(mix(old.pos.x, wanted.x, k), mix(old.pos.z, wanted.z, k))
        q = advance(old.pos, next, old.yaw, avoid, game.bridge)
        if (step > 0.16 && dist(q, old.pos) > dt * 0.34) yaw = bearing(old.pos, q)
        if (beat && beat.wait > 0.08) yaw = turn(yaw, beat.yaw, beat.wait * beat.attention)
        yaw = turn(old.yaw, yaw, 1 - Math.exp(-dt * 9))
      }
      let pose = returning ? ('walk' as Gesture) : target.pose
      if (cover && step < 2.3 && (pose === 'run' || pose === 'walk') && old && dist(q, old.pos) < 0.008) pose = 'listen'
      const close = dist(p, q)
      if (close < 4.6 && (game.scan > 0.14 || (p.ride && game.speed > 5))) {
        yaw = bearing(q, p)
        pose = game.scan ? 'listen' : 'guard'
      }
      // A face in the evacuation register never belongs to a passer-by.
      let look = old?.look ?? (shift.look + index * 7) % residentCount
      if (!old) {
        if (reserved.size >= residentCount) continue
        while (reserved.has(look)) look = (look + 1) % residentCount
      }
      reserved.add(look)
      const person = acquire(look)
      const scale = 0.91 + ((index * 17) % 13) / 100
      person.root.visible = true
      person.root.scale.setScalar(scale)
      person.root.position.set(q.x, 0.047, q.z)
      person.root.rotation.y = yaw
      const speed = old && dt > 0 ? dist(old.pos, q) / dt : target.pace
      if (old && (pose === 'run' || pose === 'walk') && speed < 0.1) pose = 'idle'
      else if (old && pose === 'idle' && speed > 0.4) pose = 'walk'
      person.animate(pose, p.clock * 60 + index * 17, {
        dt,
        speed,
        look: beat?.spot ?? (close < 3.75 ? p : undefined),
        respond:
          beat?.respond ??
          (!cover && close < 18 && !reduced ? streetHabits(p.clock, pose, look, index, close) : undefined),
      })
      avoid.push({ ...pt(q.x, q.z), radius: 0.88 })
      live.set(shift, { pos: q, yaw, look, cover, returning, delay })
      seen.add(shift)
    }
    for (const shift of live.keys()) if (!seen.has(shift)) live.delete(shift)
  }

  return {
    update,
    silhouettes: () =>
      group.children.filter((c) => c.visible).map((c) => ({ ...pt(c.position.x, c.position.z), a: 0.23, b: 0.23 })),
    dispose() {
      scene.remove(group)
      for (const actor of pool.values()) actor.dispose()
      shadow.geometry.dispose()
      shadow.material.dispose()
      live.clear()
      pool.clear()
    },
  }
}
