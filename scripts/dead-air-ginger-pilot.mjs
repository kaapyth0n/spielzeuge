import { createServer } from 'vite'
import { fileURLToPath } from 'node:url'

const base = fileURLToPath(new URL('../', import.meta.url))
const root = base
const server = await createServer({
  root,
  cacheDir: 'tmp/ginger-pilot-cache',
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
})
const load = (name) => server.ssrLoadModule('/src/dead-air/' + name + '.ts')
export const { Tide, fresh } = await load('tide')
export const { GingerTrail, den } = await load('ginger-trail')
export const { pt, open, dist } = await load('port')
await server.close()

const steer = (a, t, sprint = false) => {
  const dx = t.x - a.x,
    dz = t.z - a.z
  const r = Math.max(Math.abs(dx), Math.abs(dz))
  const scale = Math.max(0.31, r * 0.37)
  return { x: Math.abs(dx) < scale ? 0 : Math.sign(dx), z: Math.abs(dz) < scale ? 0 : Math.sign(dz), sprint }
}
const keys = { x: 0, z: 0, jump: false, sprint: false }
function decide(a, route, mode) {
  // 'hunt' knows the three patrol areas. 'scent' relies on the nearest
  // target and periodically stops to recover its direction as a player must.
  const m = ['watch', 'mash', 'scent', 'trail'].includes(mode) ? a.closest : a.mice.find((m) => !m.found)
  const d = dist(a, m)
  if (a.elapsed < 0.57) return keys
  if (a.air > 0) return keys
  if (mode === 'watch') return d < 3.86 && !a.cooldown ? { ...keys, jump: true } : keys
  if (mode === 'mash') return { ...steer(a, m, true), jump: !a.cooldown }
  if (mode === 'scent' && d > 6.8 && a.sniff <= 0) return keys
  if (d < 3.8 && !a.cooldown && !m.alarm) return { ...keys, jump: true }
  if (mode === 'trail') {
    if (!a.sniff && d > 6.8) return keys
    if (a.charge < 0.14) route.rest = true
    if (a.charge > 0.65) route.rest = false
    return steer(a, a.scent, d > 9 && !route.rest)
  }
  if (a.count !== route.n) {
    route.n = a.count
    if (mode === 'scent') {
      // Cross between the two avenues through the central alley and then
      // follow the on-screen arrow directly as soon as the street opens.
      route.way =
        m.z < 49 && a.z >= 50
          ? [...(a.z > 65 ? [pt(0, 72)] : []), pt(0, 46)]
          : m.z > 68 && a.z < 68
          ? [...(a.z < 50 ? [pt(0, 46)] : []), pt(0, 72)]
          : []
    } else route.way = m.id === 1 ? [pt(-1, 46.6)] : m.id === 2 ? [pt(0, 46), pt(0, 72)] : []
  }
  if (a.charge < 0.14) route.rest = true
  if (a.charge > 0.65) route.rest = false
  while (route.way.length && dist(a, route.way[0]) < 1.38) route.way.shift()
  const fast = mode === 'loud' || (mode !== 'walk' && !route.rest && d > 9)
  return steer(a, route.way[0] || m, fast)
}
export function gingerDemo(seed = 0, hard = false, { period = 6, fps = 60, mode = 'hunt', check } = {}) {
  if (!Number.isInteger(period) || period < 1 || !Number.isFinite(fps) || fps < 1)
    throw new Error('Bad replay interval')
  const clips = [],
    events = [],
    route = { n: -1, way: [], rest: false }
  const state = new GingerTrail(hard, seed, (note, id) => events.push({ note, id, t: state.elapsed }))
  while (!state.result) {
    const input = { ...keys, ...decide(state, route, mode) }
    const last = clips.at(-1),
      merge = last && Object.keys(keys).every((k) => last[k] === input[k])
    const action = merge ? last : { ...input, ticks: 0 }
    if (!merge) clips.push(action)
    for (let i = 0; i < period && !state.result; i++) {
      state.tick(1 / fps, i === 0 ? input : { ...input, jump: false })
      action.ticks++
      check?.(state)
    }
  }
  return { clips, events, state }
}
