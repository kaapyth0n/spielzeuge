import { createServer } from 'vite'
import { pathToFileURL } from 'node:url'

const app = await createServer({
  cacheDir: 'tmp/loft-08/pilot-vite',
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
})
const load = (name) => app.ssrLoadModule('/src/dead-air/' + name + '.ts')
export const { Tide, fresh, readPort, PORT_SAVE } = await load('tide')
export const { launch, locals, roofs, rings, windAt, toward } = await load('loft-plan')
export const { open, dist, route, blocks } = await load('port')
export const { residentAt, nearUpdraft } = await load('loft-wing')
export const { post, envelopes } = await load('loft-mail')
await app.close()

export const crew = () => ({ hero: 0, cash: 0, xp: 0, gear: [0, 0, 0], relations: Array(6).fill(0) })
export function pilot(start = {}, log = false) {
  const events = [],
    clips = []
  const g = new Tide(Object.assign(fresh(), start), crew(), (note) => events.push(note))
  const { p, loft: q, leap: l } = g
  function state() {
    const round = (n) => +n.toFixed(2)
    return [p.clock, p.x, p.z, l.y, p.bearing, g.speed, l.vy, q.lift, q.roof, p.loft.rings, p.loft.visits].map(round)
  }
  function step(input = {}, ticks = 1, label) {
    input = { x: 0, z: 0, sprint: false, ...input }
    const previous = clips.at(-1)
    if (previous && !label && JSON.stringify(input) === JSON.stringify(previous.input)) previous.ticks += ticks
    else clips.push({ ticks, input, label })
    for (let i = 0; i < ticks; i++) {
      const before = q.roof
      g.tick(1 / 60, input)
      if (log && (i === ticks - 1 || before !== q.roof || (ticks > 32 && i % 40 === 0)))
        console.log(label || '', state().join(' '))
    }
  }
  function aim(at, fast = false, compensate = true) {
    const c = Math.cos(p.bearing),
      s = Math.sin(p.bearing)
    const wind = q.gliding && compensate ? windAt(g) : { x: 0, z: 0 }
    const dx = at.x - p.x - g.vx * 0.12,
      dz = at.z - p.z - g.vz * 0.12
    const scale = Math.max(0.78, Math.hypot(dx, dz))
    const speed = q.gliding ? (fast ? 19.9 : 12.9) : 4.15
    const ux = dx / scale - wind.x / speed,
      uz = dz / scale - wind.z / speed
    return { x: c * ux + s * uz, z: c * uz - s * ux, sprint: fast }
  }
  function track(at, ticks, until = () => false, fast = false, period = 6) {
    for (let t = 0; t < ticks && !until(); t += period) step(aim(at, fast), Math.min(period, ticks - t))
  }
  return { g, p, q, l, start, state, step, aim, track, clips, events }
}
export function rooftopDemo({ seed = 0, delivery = false } = {}) {
  const run = pilot({ clock: seed })
  const { g, p, q, start, step, clips, track, events, state } = run
  track(launch[0], 110, () => dist(p, launch[0]) < 0.6, true)
  step({}, 10)
  step({ jump: true }, 12, 'updraft')
  step({ z: -1 }, 132)
  step({}, 56, 'studio')
  track(locals[0], 120, () => residentAt(g)?.id === 0)
  step({}, 42, 'Lina')
  if (delivery) {
    const path = [{ x: -18, z: 59 }, { x: -26, z: 49 }, roofs[6]]
    const look = (at) => {
      const bearing = toward(p, at)
      p.bearing = bearing
      return bearing
    }
    for (const [i, at] of path.entries()) {
      const before = clips.length,
        bearing = look(at)
      step({ ...run.aim(at), jump: i === 0 }, 1, i === 0 ? 'ring' : 'turn')
      clips[before].bearing = bearing
      track(at, 420, () => dist(p, at) < 1.9 || q.roof >= 0 || !q.active, false, 6)
    }
    step({}, 104, 'cafe')
    track(locals[1], 108, () => residentAt(g)?.id === 1)
    step({}, 42, 'Ivo')
  }
  return { start, clips, events, state: state() }
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  for (const a of launch) {
    const { step, state, events } = pilot({ x: a.x, z: a.z }, true)
    step({ jump: true })
    step({ z: -1 }, Math.round((a.y / 17 + 0.52 + dist(a, roofs[locals[a.id].roof]) / 13) * 60))
    step({}, 124)
    console.log(
      a.id,
      state(),
      events.map((e) => e.message.ru)
    )
  }
  const { clips, events, state } = rooftopDemo()
  console.log(
    'Demo',
    state,
    events.map((e) => e.message.ru),
    clips.reduce((n, a) => a.ticks + n, 0),
    clips.length
  )
}
