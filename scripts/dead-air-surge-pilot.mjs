export function pilot(sim, model, how = 'normal', focus = false, delay = 8, noise = 0.11) {
  const { assignment, opportunity, waypoints, straight } = model
  let next = -1
  const poses = sim.runners.map(() => ({ path: [], aim: null, prev: 0 }))
  const dist = (q, p) => Math.hypot(q.x - p.x, q.z - p.z)
  const log = (...x) => focus && console.log(Math.round(sim.clock), ...x)
  let seed = sim.seed
  const random = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296
  function action(p) {
    if (p.down || how === 'idle' || (how === 'lone' && p.id)) return 0
    if (how === 'up') return 4 | 16 | 32
    const driver = sim.drivers[p.id]
    const opp = opportunity(sim, p)
    if (opp >= 0 && opp < 3 && how !== 'single') return 16
    if (opp === 6 && (how !== 'clear' || sim.total === 18)) return driver.voted ? 0 : 16
    if (opp >= 3 && opp < 6 && !sim.stations[opp - 3].cooldown && how !== 'single') return 16
    const state = poses[p.id]
    let aim = assignment(sim, p)
    if (how === 'clear' && sim.total < 18 && driver.convoy < 0 && model.canDepart(sim))
      aim = sim.groups.filter((q) => !q.saved && q.leader === -1).sort((a, b) => dist(p, a) - dist(p, b))[0] || aim
    if (
      state.aim !== aim ||
      !state.path.length ||
      dist(aim, state.path.at(-1)) > 4 ||
      (!straight(p, state.path[0]) && sim.tick % 30 < delay)
    ) {
      state.path = waypoints(p, aim)
      if (state.aim !== aim)
        log(
          'P' + p.id,
          aim === sim.bus ? 'bus' : '#' + aim.id,
          'd',
          Math.round(dist(aim, p)),
          'route',
          state.path.length,
          sim.total
        )
      state.aim = aim
    }
    const way = state.path
    while (way.length > 1 && (dist(p, way[0]) < 1.53 || straight(p, way[1]))) way.shift()
    const to = way[0]
    const a = Math.atan2(to.x - p.x, to.z - p.z) - p.bearing + noise * (random() - 0.5)
    const angle = Math.atan2(Math.sin(a), Math.cos(a))
    let mask = Math.abs(angle) < 1 ? 4 : 0
    if (Math.abs(angle) > Math.max(0.09, delay * 0.024)) mask |= angle < 0 ? 2 : 1
    const danger = sim.drones.some((d) => d.warn > 0 && d.warn < 0.16 + delay / 60 && dist(p, d.hit) < 7)
    if (danger && how !== 'single' && !p.cooldown) mask |= 32
    if (
      how !== 'single' &&
      ((danger && p.cooldown) || (Math.abs(angle) < 0.2 && dist(p, to) > 10)) &&
      !p.rush &&
      p.energy >= 33
    )
      mask |= 16
    return mask
  }
  return () => {
    if (sim.tick >= next) {
      for (const p of sim.runners) poses[p.id].prev = action(p)
      next = sim.tick + delay
    }
    return poses.map((p) => p.prev)
  }
}
