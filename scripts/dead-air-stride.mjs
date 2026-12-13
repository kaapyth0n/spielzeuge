import { createServer } from 'vite'
import { Vector3, Scene } from 'three'
import assert from 'node:assert/strict'

// Sample real skinned vertices. Looking at just a single origin (the ankle)
// counts a normal heel-to-toe roll as sliding, and misses twisting over a toe.
const server = await createServer({
  configFile: false,
  optimizeDeps: { entries: ['dead-air/index.html'] },
  cacheDir: 'tmp/dead-air/stride',
  logLevel: 'error',
  server: { middlewareMode: true, ws: false, watch: null, hmr: false },
})
let Tide, fresh, createActor, encounter, floatAt
try {
  ;({ Tide, fresh } = await server.ssrLoadModule('/src/dead-air/tide.ts'))
  ;({ createActor } = await server.ssrLoadModule('/src/dead-air/actors.ts'))
  ;({ encounter } = await server.ssrLoadModule('/src/dead-air/port-duel.ts'))
  ;({ floatAt } = await server.ssrLoadModule('/src/dead-air/port-leap.ts'))
} finally {
  await server.close()
}
const scene = new Scene()
const duel = encounter(scene)
const hz = process.argv.includes('--stress')
  ? [18, 20, 24, 25, 30, 40, 45, 48, 50, 59, 60, 72, 75, 80, 90, 100, 120, 144, 165, 240]
  : [30, 60, 120]
const ids = [0, 1, 2]
const rates = new Map()
const blank = () => ({ n: 0, pairs: 0, frames: 0, support: 0, glide: 0, depth: 0, boot: 0, hip: 0, knee: 0, hand: 0 })
const samples = (name) => {
  if (!rates.has(name)) rates.set(name, blank())
  return rates.get(name)
}
const v = () => new Vector3()
const makeGame = (hero, x, z) => {
  const p = Object.assign(fresh(), { x, z, clock: 22, bearing: 0, yaw: Math.PI })
  return new Tide(p, { hero, cash: 0, xp: 0, gear: [0, 0, 0], relations: Array(6).fill(0) }, () => {})
}
function recorder(g, id, fps, name) {
  const actor = createActor(id)
  const { body, root } = actor
  const sk = body.pelvis.parent
  const { position, skinIndex } = sk.geometry.attributes
  const feet = body.limbs.map((l) => {
    const index = sk.skeleton.bones.indexOf(l.ankle)
    const points = []
    for (let j = 0; j < position.count; j++) {
      if (skinIndex.getX(j) === index && position.getY(j) < 0.08) points.push({ j, now: v(), old: v() })
    }
    assert(points.length >= 4, 'Missing skinned boot sole')
    return { l, points, x: 0, z: 0, boot: v(), knee: 0, hand: v() }
  })
  const out = samples(name),
    dt = 1 / fps
  out.n++
  const { p, leap } = g
  let was,
    prior,
    stepped,
    y,
    seen = false
  const buf = v()
  const marks = []
  const record = (input, track) => {
    for (let left = dt; left > 1e-9; left -= 1 / 60) g.tick(Math.min(left, 1 / 60), input)
    assert(!g.battle.active && !g.loft.active)
    const support = leap.deck >= 0 ? floatAt(leap.deck, p.clock) : undefined
    // The two hero branches in port-view, including live transitions
    // between hand-authored air poses and the running support solver.
    if (leap.air || leap.landing > 0) duel.pose(g, actor, dt, false)
    else {
      root.position.set(p.x, 0.045, p.z)
      root.rotation.y = p.yaw
      actor.animate(g.speed < 0.25 ? 'idle' : g.speed > 3 ? 'run' : 'walk', p.clock * 60, {
        dt,
        speed: g.speed,
        support,
      })
      root.position.y += leap.y
    }
    root.rotation.set(0, p.yaw, g.lean, 'YXZ')
    root.updateMatrixWorld(true)
    sk.skeleton.update()
    const step = root.userData.step
    if (track && step && step !== stepped && !leap.air) marks.push({ z: p.z, side: step.side })
    stepped = step
    const stable = seen && !leap.air && !was && leap.deck === prior
    let contact = false
    if (track) {
      out.frames++
      if (seen) out.hip = Math.max(out.hip, Math.abs(body.pelvis.position.y - y) * 0.01 * fps)
    }
    for (const foot of feet) {
      const { l, points, hand, boot } = foot
      let lowest = points[0]
      for (const sample of points) {
        const point = sk.getVertexPosition(sample.j, sample.now).applyMatrix4(sk.matrixWorld)
        point.y -= root.position.y
        // Distance relative to the moving floor, including when a foot
        // remains on the same plank while the float changes direction.
        if (support) {
          point.x -= support.x
          point.z -= support.z
        }
        if (point.y < lowest.now.y) lowest = sample
      }
      const { now, old } = lowest
      const grounded = now.y < 0.004
      if (!leap.air && grounded) contact = true
      if (track && stable && grounded && old.y < 0.004) {
        foot.x += now.x - old.x
        foot.z += now.z - old.z
        out.glide = Math.max(out.glide, Math.hypot(foot.x, foot.z))
        out.pairs++
      } else foot.x = foot.z = 0
      if (track && !leap.air) {
        out.depth = Math.min(out.depth, now.y)
      }
      for (const s of points) s.old.copy(s.now)
      buf.setFromMatrixPosition(l.ankle.matrixWorld)
      if (track && seen) out.boot = Math.max(out.boot, buf.distanceTo(boot) * fps)
      boot.copy(buf)
      buf.setFromMatrixPosition(l.wrist.matrixWorld)
      if (track && seen) {
        out.hand = Math.max(out.hand, buf.distanceTo(hand) * fps)
        out.knee = Math.max(out.knee, Math.abs(l.knee.rotation.x - foot.knee) * fps)
      }
      hand.copy(buf)
      foot.knee = l.knee.rotation.x
    }
    if (track && contact) out.support++
    prior = leap.deck
    was = leap.air
    y = body.pelvis.position.y
    seen = true
  }
  return {
    record,
    marks,
    body,
    close() {
      actor.dispose()
    },
  }
}

// Trigger corners at four different offsets, so an impressive average
// cannot hide one bad frame at the transition from flight to contact.
const trials = [
  'walk',
  'cruise',
  'sprint',
  'accel',
  'brake',
  'turn45',
  'turn90',
  'turn180',
  'landRun',
  'landStop',
  'landIdle',
]
const styles = []
for (const fps of hz)
  for (const id of ids)
    for (const name of trials) {
      const shifted = ['brake', 'turn45', 'turn90', 'turn180', 'landRun', 'landStop'].includes(name)
      for (let offset = 0; offset < (shifted ? 4 : 1); offset++) {
        const g = makeGame(id, 0, 54)
        const { record, marks, body, close } = recorder(g, id, fps, name)
        const start = Math.round((1.05 + offset * 0.0667) * fps)
        const jump = name.startsWith('land')
        const time = jump ? 1.32 : name.startsWith('turn') ? 0.42 : name === 'brake' ? 0.6 : 1.55
        const angles = []
        let air = false,
          landed = false
        for (let n = 0; n < start + time * fps; n++) {
          const t = (n - start) / fps
          const input = {
            x: 0,
            z: name === 'landIdle' || (name === 'accel' && n < start) ? 0 : name === 'walk' ? -0.31 : -1,
            sprint: name !== 'walk' && name !== 'cruise',
            jump: jump && n === start,
          }
          if (t >= 0) {
            if (name === 'turn45') input.x = 1
            if (name === 'turn90') {
              input.x = 1
              input.z = 0
            }
            if (name === 'turn180') input.z = 1
            if (name === 'brake' || (name === 'landStop' && t >= 0.48)) {
              input.z = 0
              input.sprint = false
            }
          }
          record(input, t >= 0)
          if (air && !g.leap.air) landed = true
          air = g.leap.air
          if (t >= 0 && name === 'sprint') angles.push((body.chest.rotation.x * 180) / Math.PI)
        }
        if (jump) assert(landed, 'Expected touchdown at ' + fps)
        if (['walk', 'cruise', 'sprint'].includes(name)) {
          assert(marks.length >= 2, name + ' missing contacts')
          assert(
            marks.every((m, i) => !i || marks[i - 1].side !== m.side),
            'Stuttering contacts in ' + name
          )
        }
        if (name === 'sprint') {
          const span = Math.abs(marks.at(-1).z - marks[0].z) / (marks.length - 1)
          const angle = angles.reduce((a, b) => a + b) / angles.length
          styles.push({ id, fps, span, angle })
        }
        close()
      }
    }

// Land on the oscillating ferry. Wait, repeat the jump while it is
// moving, settle again, then leave the deck and return to the bank.
for (const fps of hz)
  for (const id of ids) {
    const g = makeGame(id, -65, 8.44)
    const { record, close } = recorder(g, id, fps, 'ferry')
    const { p, leap } = g
    let jumps = 0,
      landings = 0,
      wait = 0,
      back = false,
      path = 0,
      old
    for (let n = 0; n < fps * 10; n++) {
      const jump = !leap.air && !back && wait <= 0
      if (jump) jumps++
      const lead = Math.max(0.04, 0.81 - (leap.air ? leap.flight : 0))
      const q = jumps === 3 ? { x: -65, z: 9.15 } : floatAt(5, p.clock + lead)
      const dx = q.x - p.x,
        dz = q.z - p.z,
        dist = Math.hypot(dx, dz)
      const sprint = dist > lead * 4.49
      const control = jump || leap.air ? Math.min(1, dist / (sprint ? 1.14 : 0.73)) / Math.max(0.001, dist) : 0
      const was = leap.air
      record({ x: dx * control, z: dz * control, sprint, jump }, true)
      if (was && !leap.air) {
        if (leap.deck === 5) {
          landings++
          wait = Math.ceil(fps * 1.53)
        } else if (jumps === 3 && leap.lane < 0 && leap.landing > 0) back = true
        else assert.fail('Unexpected landing at ' + fps + ', jump ' + jumps)
      }
      if (leap.deck === 5) {
        const deck = floatAt(5, p.clock)
        if (old) path += Math.hypot(deck.x - old.x, deck.z - old.z)
        old = deck
        wait--
      } else old = undefined
      if (back && leap.landing === 0) break
    }
    assert(landings === 2 && back && path > 1.3, 'Expected two supported landings and return at ' + fps)
    close()
  }

console.table(
  [...rates].map(([name, s]) => ({
    name,
    runs: s.n,
    contact: Math.round((s.support * 100) / s.frames) + '%',
    mm: +(s.glide * 1000).toFixed(2),
    floor: +(s.depth * 1000).toFixed(2),
    ankle: +s.boot.toFixed(2),
    hip: +s.hip.toFixed(2),
    knee: +s.knee.toFixed(2),
    hand: +s.hand.toFixed(2),
  }))
)
for (const [name, s] of rates) {
  assert(s.pairs >= s.n, name + ' has no sustained contacts')
  assert(s.glide <= 0.0035, 'Planted shoe drift in ' + name + ' ' + JSON.stringify(s))
  assert(s.depth >= -0.003, 'Underground boot in ' + name + ' ' + JSON.stringify(s))
  assert(s.support > s.frames * 0.14, 'Floaty gait in ' + name + ' ' + JSON.stringify(s))
  assert(s.boot < 23 && s.hand < 32 && s.knee < 49, 'Abrupt limb transition in ' + name + ' ' + JSON.stringify(s))
  if (name === 'sprint' || name === 'cruise') assert(s.hip < 1.9, 'Vertical jerk at foot strike')
}
for (const fps of hz) {
  const [vega, ruslan, kira] = styles.filter((q) => q.fps === fps)
  assert(vega.angle > ruslan.angle + 3 && ruslan.angle > kira.angle + 2, 'Torso lean at ' + fps)
  assert(ruslan.span > vega.span + 0.05 && vega.span > kira.span + 0.09, 'Stride length at ' + fps)
}
console.log(
  'Distinct gait at all sample rates',
  styles.filter((q) => q.fps === 60)
)

// A listener's glove must stay outside the high collar during free
// roaming. In a long rest Vega follows the moving headset, Ruslan folds
// both arms and Kira reaches for the collar on her racing jacket.
for (const id of ids) {
  const actor = createActor(id)
  const { chest, head, limbs } = actor.body
  const hands = limbs.map(() => v())
  const last = limbs.map(() => v())
  const at = (o) => new Vector3().setFromMatrixPosition(o.matrixWorld)
  let relaxed,
    cup = Infinity,
    peak = 0,
    quick = 0
  for (let n = 0; n < 60 * 6; n++) {
    const moving = n >= 285
    const speed = moving ? 7.2 * (1 - Math.exp(-0.25 * (n - 284))) : 0
    actor.root.position.z += speed / 60
    actor.animate(moving ? 'run' : 'idle', n, { dt: 1 / 60, speed })
    actor.root.updateMatrixWorld(true)
    for (let j = 0; j < 2; j++) {
      hands[j].setFromMatrixPosition(limbs[j].wrist.matrixWorld)
      if (n > 0) {
        const velocity = 60 * hands[j].distanceTo(last[j])
        if (moving) quick = Math.max(quick, velocity)
        else peak = Math.max(peak, velocity)
      }
      last[j].copy(hands[j])
    }
    if (n === 100) relaxed = hands.map((h) => chest.worldToLocal(h.clone()))
    if (n < 285) cup = Math.min(cup, head.worldToLocal(hands[0].clone()).distanceTo(new Vector3(-23.3, 7.6, 3.8)))
  }
  for (let n = 360; n < 420; n++) actor.animate('listen', n, { dt: 1 / 60, speed: 0 })
  actor.root.updateMatrixWorld(true)
  const wrist = chest.worldToLocal(at(limbs[1].wrist))
  assert(wrist.z > 23, 'Glove intersects jacket')
  assert(peak < 5 && quick < 18, 'Abrupt hand motion after rest')
  const [left, right] = relaxed
  if (id === 0) assert(right.x > 20 && right.z > 9 && cup < 2, 'Hip and earpiece')
  if (id === 1) assert(left.x > 0 && right.x < 0 && right.z > 20, 'Folded arms')
  if (id === 2) assert(left.z > 20 && left.y > 20 && right.y < 0, 'Raised collar')
  actor.dispose()
}
