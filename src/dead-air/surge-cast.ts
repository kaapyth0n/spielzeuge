import { type Scene, Vector2, Vector3 } from 'three'
import type { Surge, Runner } from './surge-model'
import { signals } from './surge-cast-signal'
import { machines } from './surge-cast-machines'
import { families } from './surge-cast-family'
import { runner } from './surge-cast-runner'
import { coach } from './surge-cast-coach'

export function surgeCast(scene: Scene, low: boolean) {
  const time = { value: 0 },
    alarm = new Vector2(),
    hero = new Vector3(0, -100, 0)
  const reduced = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const cast: ReturnType<typeof runner>[] = []
  const bus = coach(scene, low, time, alarm, hero)
  const crowd = families(scene, low, time, alarm, hero)
  const hardware = machines(scene, low, time, alarm, hero)
  const fx = signals(scene, low, reduced, time)
  let then = -1
  function update(sim: Surge, t: number) {
    const dt = then < 0 ? 0 : Math.min(0.1, Math.max(0, t - then))
    then = t
    time.value = t
    alarm.set(Math.min(1, sim.siren), Math.min(1, sim.storm))
    bus.update(sim, t, dt)
    crowd.update(sim, dt)
    hardware.update(sim, t)

    while (cast.length < sim.runners.length) cast.push(runner(scene, cast.length, low, reduced, hero))
    for (const a of cast) a.update(sim, t, dt)
    fx.update(sim, t, cast)
  }
  // A new object marks a new footfall, in world coordinates.
  function step(id: number): { x: number; z: number; side: number } | undefined {
    const root = cast[id]?.root
    return root?.visible ? root.userData.step : undefined
  }
  function focus(p: Runner) {
    hero.set(p.x, p.voted ? -100 : p.down ? 0.41 : 1.04, p.z)
    for (let j = 0; j < cast.length; j++) cast[j].focus(j === p.id)
  }
  return {
    update,
    step,
    focus,
    dispose() {
      fx.dispose()
      hardware.dispose()
      crowd.dispose()
      bus.dispose()
      for (const a of cast) a.dispose()
    },
  }
}
