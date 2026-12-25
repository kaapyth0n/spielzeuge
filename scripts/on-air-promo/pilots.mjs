// Hands for the camera: they play well and calmly, and always the same way.
// `kit` holds the buttons and `warning` of the game, so that Node can scout a
// ride and the browser can film it with one and the same pilot.
export function rider(kit, { steady = 0.07, solo = true, hunt = true } = {}) {
  const { L, R, A, B, SOLO, warning } = kit
  let way = 0
  return (ride, h) => {
    let k = 0
    const threat = ride.foes.find((f) => f.phase === 'tell' && (f.target === h.id || f.kind === 'kai'))
    if (threat && threat.kind !== 'iskra' && threat.kind !== 'jammer' && threat.aim !== 9)
      if (warning(threat, ride.setup.level) - threat.age <= 9) k |= B
    const wave = ride.things.find((o) => o.kind === 'wave' && !(o.passed & (1 << h.id)) && o.s > h.s)
    if (wave && (wave.s - h.s - 0.6) / (h.v - wave.v) <= 9) k |= B
    const mine = ride.things.find((o) => o.kind === 'mine' && o.live && o.s > h.s && Math.abs(o.x - h.x) < 0.3)
    if (mine) {
      const eta = (mine.s - h.s - 1.1) / Math.max(0.05, h.v - mine.v)
      if (eta > 0 && eta <= 8) k |= B
    }
    if (h.key & B) k &= ~B
    if (solo && h.drive >= 100 && !h.solo) return SOLO
    let goal = 0
    const block = ride.things.filter((o) => o.live && (o.kind === 'barrier' || o.kind === 'mine') && o.s > h.s && o.s < h.s + (o.v ? 24 : 70))
    if (block.length) {
      const near = Math.min(...block.map((o) => o.s))
      const row = block.filter((o) => o.s < near + 4)
      goal = [-0.68, -0.52, -0.26, 0, 0.26, 0.52, 0.68].filter((x) => row.every((o) => Math.abs(o.x - x) > 0.33)).sort((a, b) => Math.abs(a - h.x) - Math.abs(b - h.x))[0] ?? 0
    } else {
      const open = ride.foes.find((f) => f.phase === 'stagger' && Math.abs(f.s - h.s) < 14 && f.s > h.s - 1)
      const prey = open ?? ride.foes.find((f) => ((f.kind === 'van' || f.kind === 'jammer') && f.phase === 'cruise') || (f.kind === 'iskra' && f.phase !== 'stagger'))
      const note = ride.things.find((o) => o.live && o.kind === 'note' && o.s > h.s + 4 && o.s < h.s + 40)
      if (prey && hunt) {
        goal = prey.x
        if (h.gas > 30 || h.boost) k |= A
      } else if (note) goal = note.x
    }
    // Starts to steer late and stops early, so the bike does not tremble.
    const off = goal - h.x
    if (way && Math.sign(off) === way && Math.abs(off) > 0.02) k |= way < 0 ? L : R
    else {
      way = Math.abs(off) > steady ? Math.sign(off) : 0
      if (way) k |= way < 0 ? L : R
    }
    return k
  }
}
// Under the bridge: every press on its beat, and now and then not quite, as a
// good player would.
export function runner(kit, { solo = false } = {}) {
  const { A, B, SOLO, speed } = kit
  const after = (s, c) => (s.x - c.x) / speed + 1
  return (s) => {
    if (s.back) return 0
    if (solo && s.drive >= 100 && !s.solo) return SOLO
    let k = 0
    for (const c of s.cues) {
      const d = after(s, c)
      if (c.move === 'off' || Math.abs(d) > 30) continue
      if (c.move === 'rail' && c.state === 'hit' && !s.rail && d > 0 && d < 30) k |= B
      if (c.state === 'ahead' && d >= 0 && d < 1.01) k |= c.button
    }
    if (s.rail && after(s, s.rail.mate) < 0) k |= B
    return k
  }
}
