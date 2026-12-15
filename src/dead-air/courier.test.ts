import { describe, it, expect, afterEach, vi } from 'vitest'
import { fresh, jobs, readPort, Tide, type Port } from './tide'
import { pt, sites } from './port'
import { courierHint, emptyCourier, mailStretch, radioRange } from './courier'

const spawn = (p: Port = fresh(), kit = 0) =>
  new Tide(p, { gear: [0, 0, 0], hero: 0, kit, relations: Array(6).fill(0), cash: 0, xp: 0 }, () => {})
function restore(p: unknown) {
  vi.stubGlobal('localStorage', { getItem: () => JSON.stringify(p) })
  return readPort()
}
afterEach(() => vi.unstubAllGlobals())
function run(g: Tide, seconds: number, x = 0, z = 0, sprint = false, fps = 60) {
  for (let i = 0; i < Math.round(fps * seconds); i++) g.tick(1 / fps, { x, z, sprint })
}
function go(g: Tide, id: number) {
  const { x, z } = sites[id]
  Object.assign(g.p, pt(x, z))
  g.vx = g.vz = 0
}
// Start one frame from a marker to isolate the rules at each stop.
// scripts/dead-air-port-traffic.mjs also rides whole routes with traffic.
function stop(g: Tide, kmh = 0) {
  go(g, g.destination)
  g.p.ride = !!kmh
  g.p.yaw = Math.PI
  if (g.destination === 8 && kmh > 0) {
    g.p.x -= 3.5
    g.p.yaw = Math.PI / 2
    g.vx = kmh / 3.6
  } else g.vz = -kmh / 3.6
  run(g, 1 / 60, 0, -kmh / (3.6 * 12.5))
}
describe('Salt courier runs', () => {
  it('rejects invalid or competing orders and preserves an ongoing run', () => {
    const g = spawn()
    for (const n of [-1, 3, 0.1, NaN, Infinity]) g.delivery(n)
    expect(g.p.job).toBe(-1)
    for (const active of [{ escort: 0 }, { out: 0 }, { train: 0 }, { room: 9 }, { below: true }]) {
      const busy = spawn()
      Object.assign(busy.p, active)
      busy.delivery(0)
      expect(busy.p.job).toBe(-1)
    }
    g.delivery(2)
    run(g, 1)
    const saved = structuredClone(g.p)
    g.delivery(0)
    expect(g.p).toEqual(saved)
    g.abandon()
    expect(g.p.courier).toEqual(emptyCourier())
  })
  it('separates the three clocks from boosts, perks, abandonment and repeat rewards', () => {
    const p = fresh(),
      g = spawn(p)
    p.favours = 2
    p.keepsakes = 4
    g.crew.relations[2] = 3
    g.delivery(0)
    expect(p.seconds).toBe(68)
    stop(g, 30)
    expect(g.lastHandoff?.boost).toBe(true)
    expect(g.lastHandoff?.until).toBeCloseTo(p.clock + 1.5)
    expect(p.seconds).toBeCloseTo(71 - 1 / 60)
    run(g, 2)
    stop(g, 18)
    expect(g.lastHandoff?.boost).toBe(false)
    expect(courierHint(g).phase).toBe('done')
    expect(p.courier.stars).toBe(0)
    stop(g)
    expect(g.lastDelivery).toMatchObject({
      status: 'win',
      star: true,
      first: true,
      cell: true,
      best: true,
      elapsed: 2.05,
    })
    expect(g.lastDelivery?.until).toBeCloseTo(p.clock + 6)
    expect(p.courier.best).toEqual([2.05, 0, 0])
    expect([p.best, p.packages, p.reserve, g.crew.cash, g.crew.xp]).toEqual([69, 1, 1, 100, 130])
    for (const t of [3, 1]) {
      g.delivery(0)
      expect(g.lastDelivery).toBeUndefined()
      expect(g.lastHandoff).toBeUndefined()
      run(g, t)
      stop(g)
      stop(g)
      stop(g)
      expect(g.lastDelivery).toMatchObject({ first: false, star: true, cell: false, best: t < 2 })
      expect(p.reserve).toBe(1)
    }
    g.delivery(1)
    run(g, 2)
    stop(g)
    stop(g)
    stop(g)
    expect(p.courier.best).toEqual([1.05, 2.05, 0])
    expect([p.courier.stars, p.packages, p.reserve, g.crew.cash, g.crew.xp]).toEqual([1, 3, 2, 400, 520])
  })
  it('keeps hand-off bonuses independent of the fragile-cell option', () => {
    for (const kmh of [0, 18, 19, 21, 22, 37]) {
      const g = spawn()
      g.delivery(0)
      stop(g)
      stop(g, kmh)
      expect(g.lastHandoff?.boost).toBe(kmh >= 22)
      expect(g.lastHandoff?.reason).toBe(!kmh ? 'foot' : kmh < 22 ? 'slow' : undefined)
      expect(courierHint(g).phase).toBe(kmh <= 18 ? 'done' : 'missed')
      stop(g)
      expect(g.p.packages).toBe(1)
      expect(g.p.courier.stars).toBe(kmh <= 18 ? 1 : 0)
    }
  })
  it('damages fragile cells only on a wall impact between the garage and clinic', () => {
    const g = spawn({ ...fresh(), job: 0, moves: 1, seconds: 40, courier: { ...emptyCourier(), elapsed: 11 } })
    g.ride()
    run(g, 3.1, 0, -1, true)
    expect(courierHint(g).phase).toBe('missed')
    expect(g.p.seconds).toBeCloseTo(40 - 3.1 - 1.5)
    const after = spawn(restore(g.p))
    stop(after)
    stop(after)
    expect(after.lastDelivery).toMatchObject({ star: false, status: 'win', elapsed: 14.13 })
    expect(after.lastHandoff).toMatchObject({ job: 0, move: 3, boost: false })
    expect(after.lastHandoff?.reason).toBeUndefined()
  })
  it('requires one continuous ride and a rolling hand-off to deliver the post', () => {
    for (const fast of [true, false]) {
      const g = spawn({
        ...fresh(),
        x: 0,
        z: 44,
        bearing: Math.PI / 2,
        job: 1,
        moves: 1,
        seconds: 42,
        courier: { ...emptyCourier(), elapsed: 6 },
      })
      g.ride()
      run(g, 0.65, 0, -1, true)
      expect(courierHint(g).meters).toBeGreaterThan(0)
      run(g, 1 / 60, 0, -1)
      expect(courierHint(g).meters).toBe(0)
      run(g, 1.6, 0, -1, true)
      expect(courierHint(g)).toMatchObject({ phase: 'ready', meters: mailStretch })
      const after = spawn(restore(g.p))
      expect(courierHint(after).phase).toBe('ready')
      stop(after, fast ? 22 : 21)
      expect(courierHint(after).phase).toBe(fast ? 'done' : 'missed')
      stop(after)
      expect(after.p.courier.stars).toBe(fast ? 2 : 0)
    }
  })
  it('resets an unfinished boost on dismount or restore and an earned goal on cancellation', () => {
    const g = spawn({
      ...fresh(),
      x: 0,
      z: 44,
      bearing: Math.PI / 2,
      job: 1,
      moves: 1,
      seconds: 42,
      courier: { ...emptyCourier(), elapsed: 6 },
    })
    g.ride()
    run(g, 0.65, 0, -1, true)
    expect(courierHint(g).meters).toBeGreaterThan(0)
    const restored = spawn(restore(g.p))
    expect(courierHint(restored)).toMatchObject({ step: 1, phase: 'pending', meters: 0 })
    expect(restored.p.courier.elapsed).toBeCloseTo(6.65)
    g.ride()
    expect(courierHint(g).meters).toBe(0)
    g.abandon()
    g.delivery(0)
    stop(g)
    stop(g)
    expect(courierHint(g).phase).toBe('done')
    g.abandon()
    expect(g.p.courier).toEqual(emptyCourier())
    expect(g.p.packages).toBe(0)
    expect(g.lastDelivery).toBeUndefined()
    expect(g.lastHandoff).toBeUndefined()
  })
  it('carries depletion and collision lockout across a checkpoint without clamping the delivery clock', () => {
    const g = spawn()
    g.impact = 0.31
    g.stamina = 8
    g.exhaustion = true
    g.delivery(0)
    const active = spawn(restore(g.p))
    expect(active.stamina).toBe(8)
    expect(active.exhaustion).toBe(true)
    stop(active, 32)
    expect(active.lastHandoff).toMatchObject({ move: 1, boost: false, reason: 'impact' })
    expect(active.p.seconds).toBeCloseTo(51 - 1 / 60)
    const next = spawn(restore(active.p))
    expect(next.stamina).toBeCloseTo(active.stamina)
    expect(next.impact).toBeCloseTo(active.impact)
    expect(next.exhaustion).toBe(true)
  })
  it('interrupts turbo on a refit without losing a completed stretch or clearing the pulse cooldown', () => {
    const g = spawn({
      ...fresh(),
      x: 0,
      z: 44,
      bearing: Math.PI / 2,
      job: 1,
      moves: 1,
      seconds: 42,
      courier: { ...emptyCourier(), elapsed: 6 },
    })
    g.ride()
    run(g, 0.55, 0, -1, true)
    expect(courierHint(g).meters).toBeGreaterThan(2)
    g.crew.kit = 3
    g.pulse() // triggers a sync even before the next frame
    run(g, 1 / 60, 0, -1, true)
    expect(courierHint(g).meters).toBe(0)
    run(g, 1.6, 0, -1, true)
    expect(courierHint(g).phase).toBe('ready')
    g.crew.kit = 0
    run(g, 0.05)
    expect(courierHint(g).phase).toBe('ready')
    expect(g.cooldown).toBeGreaterThan(6)
  })
  it.each([30, 60, 120])('rewards the coasting gyro exit, but never a held input at rest, at %i Hz', (fps) => {
    const g = spawn({ ...fresh(), job: 1, moves: 1, seconds: 40, courier: { ...emptyCourier(), elapsed: 8 } }, 16)
    g.ride()
    run(g, 0.4, 0, 0, true, fps)
    expect(courierHint(g).meters).toBe(0)
    run(g, 0.65, 0, -1, true, fps)
    run(g, 0.5, 1, 0, true, fps)
    expect(courierHint(g).phase).toBe('pending')
    run(g, 0.1, 0, -1, true, fps)
    expect(g.kit.launch).toBeGreaterThan(0)
    expect(courierHint(g).phase).toBe('ready')
  })
  it('requires two actual scans in order, including after reload', () => {
    for (let kit = 0; kit < 27; kit++) {
      const g = spawn(fresh(), kit)
      g.delivery(2)
      go(g, 6)
      g.p.x += radioRange + 0.1
      expect(courierHint(g).pulse).toBe(false)
      g.pulse()
      go(g, 6)
      expect(courierHint(g).pulse).toBe(true)
      g.pulse()
      expect(g.p.courier.progress).toBe(0)
      const active = spawn(restore(g.p), kit)
      expect(active.cooldown).toBeCloseTo(g.cooldown)
      stop(active)
      active.pulse()
      expect(active.p.courier.progress).toBe(0)
      run(active, 10.1)
      active.pulse()
      expect(active.p.courier.progress).toBe(1)
      go(active, 7)
      expect(courierHint(active).pulse).toBe(false)
      stop(active)
      run(active, 10.1)
      go(active, 7)
      expect(courierHint(active).pulse).toBe(true)
      active.pulse()
      expect(courierHint(active).phase).toBe('done')
      const finish = spawn(restore(active.p), kit)
      stop(finish)
      expect(finish.lastDelivery).toMatchObject({ job: 2, status: 'win', star: true })
      expect(finish.p.courier.stars).toBe(4)
    }
  })
  it('accepts the banked repeat at the edge of the jammer zone before the first hand-off', () => {
    const g = spawn(fresh(), 9)
    g.delivery(2)
    g.pulse()
    g.kit.add(3)
    run(g, 0.75)
    go(g, 6)
    g.p.x += radioRange
    expect(courierHint(g).pulse).toBe(true)
    g.pulse()
    expect(g.kit.charge).toBe(0)
    expect(courierHint(g)).toMatchObject({ phase: 'ready', pulse: false, step: 0 })
    stop(g)
    stop(g)
    expect(courierHint(g).phase).toBe('ready')
    stop(g)
    expect(g.lastDelivery).toMatchObject({ star: false, status: 'win' })
  })
  it('does not count a phase dodge as a second transmission', () => {
    const g = spawn(fresh(), 24)
    g.delivery(2)
    g.pulse()
    g.kit.add(3)
    go(g, 6)
    run(g, 0.75)
    g.pulse()
    expect(g.kit.phase).toBeGreaterThan(0)
    expect(g.p.courier.progress).toBe(0)
    stop(g)
    expect(courierHint(g).phase).toBe('missed')
  })
  it('expires before the last drop, keeps earlier results and resets all transient progress', () => {
    const previous = { ...emptyCourier(), stars: 2, best: [0, 33.6, 0] }
    const g = spawn({ ...fresh(), packages: 2, courier: structuredClone(previous) })
    g.delivery(0)
    stop(g)
    stop(g)
    go(g, g.destination)
    g.p.seconds = 1 / 60
    g.tick(1 / 60, { x: 0, z: 0, sprint: false })
    expect(g.lastDelivery).toMatchObject({
      job: 0,
      status: 'timeout',
      best: false,
      cell: false,
      star: false,
      first: false,
    })
    expect(g.p.courier).toEqual(previous)
    expect([g.p.job, g.p.packages, g.p.reserve, g.crew.xp]).toEqual([-1, 2, 0, 0])
  })
  it('keeps a newly witnessed objective on an unmeasured legacy trip without inventing a time', () => {
    const old = spawn(restore({ ...fresh(), job: 0, moves: 0, seconds: 45, courier: undefined }))
    stop(old)
    const after = spawn(restore(old.p))
    stop(after)
    stop(after)
    expect(after.lastDelivery).toMatchObject({ status: 'win', elapsed: -1, star: true, best: false })
    expect(after.p.courier.best).toEqual([0, 0, 0])
  })
  it('loads old orders without manufacturing a best time and limits new records to completed jobs', () => {
    const p = { ...fresh(), job: 1, moves: 2, seconds: 12, packages: 1, best: 31, courier: undefined }
    const g = spawn(restore(p))
    expect(g.destination).toBe(jobs[1][2])
    stop(g)
    expect(g.p.packages).toBe(3)
    expect(g.p.best).toBe(31)
    expect(g.p.courier.best).toEqual([0, 0, 0])
    expect(g.lastDelivery).toMatchObject({ elapsed: -1, best: false, star: false })
    for (const malformed of [null, 27, [], { stars: -1, best: ['7', 1.4, 3] }, { progress: 2, stars: 9, best: [75] }]) {
      const restored = restore({ ...p, job: -1, courier: malformed })
      expect(restored.packages).toBe(1)
      expect(restored.courier).toEqual(emptyCourier())
    }
    const forged = restore({
      ...p,
      job: 2,
      moves: 1,
      seconds: 50,
      courier: { progress: 2, elapsed: 19, streak: 90, cooldown: 12, stamina: 109, impact: 3, exhaustion: true },
    })
    expect(forged.courier).toEqual({ ...emptyCourier(), progress: -1 })
    expect(forged.packages).toBe(1)
    const sanitised = restore({ ...p, job: -1, courier: { best: [13, 20, 38], stars: 7, progress: 2, cooldown: 4 } })
    expect(sanitised.courier).toEqual({ ...emptyCourier(), stars: 1, best: [13, 0, 0] })
  })
})
