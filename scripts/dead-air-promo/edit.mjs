// Edit in simulation ticks (60 Hz). Redline Ferry lands on frame 1242,
// then one quarter note every 27 frames. The last knock brings the title in.
export const drop = 1242
export const beat = 27
export const quiet = drop + 32 * beat
export const end = 42 * 60
export const seconds = end / 60

export const line = {
  window: 0.18,
  morning: 4.78,
  tide: 11.46,
  'in-drive': 17.76,
  'after-fly': quiet / 60 + 0.2,
}

export const gate = (n) => Math.max(0, Math.min(1, n))
export function flood(t) {
  // Hold on the crest before it reaches the glass.
  if (t <= 3.01) return 0
  if (t <= 3.49) return (t - 3.01) * 0.5
  if (t <= 4.19) return 0.24 + (0.18 * (t - 3.49)) / 0.7
  const u = gate((t - 4.19) / 0.69)
  return 0.42 + u * (0.18 + u * 0.4)
}

const cuts = [
  [0, 'glass'],
  [294, 'bay'],
  [433, 'tape', { prop: 'studio' }],
  [498, 'nika'],
  [684, 'rising'],
  [798, 'works', { rider: 0 }],
  [838, 'cinema', { rider: 1 }],
  [884, 'dock', { rider: 2 }],
  [925, 'voices', { prop: 'jump', voice: 'after-jump' }],
  [1062, 'vega'],
  [1129, 'grid'],
  [drop, 'highway', { match: 'drive', skip: 2339, angle: 0 }],
  [drop + 3 * beat, 'dash', { match: 'drive', skip: 2339 + 3 * beat, angle: 4 }],
  [drop + 6 * beat, 'bike', { match: 'side', skip: 600 }],
  [drop + 9 * beat, 'roofs', { skip: 64 }],
  [drop + 13 * beat, 'knockout', { match: 'duel', skip: 969 }],
  [drop + 17 * beat, 'rail', { match: 'run', skip: 173 }],
  [drop + 20 * beat, 'wings', { match: 'fly', skip: 2582 }],
  [drop + 24 * beat, 'bus', { skip: 1769 }],
  [drop + 28 * beat, 'radio', { prop: 'fly', voice: 'after-fly' }],
  [quiet, 'window', { prop: 'seat' }],
  [quiet + 198, 'signoff', { prop: 'bridge' }],
]

export const shots = cuts.map(([from, id, preset], i) => ({
  id,
  from,
  frames: (cuts[i + 1]?.[0] ?? end) - from,
  ...preset,
}))

// These setups must agree with the input recordings made by the gameplay pilots.
export const cast = {
  drive: { hero: 0, chapter: 0, power: 0 },
  side: { hero: 2, chapter: 1, power: 1 },
  duel: { hero: 2, chapter: 4, power: 3 },
  run: { hero: 2, chapter: 5, power: 3 },
  fly: { hero: 2, chapter: 7, power: 3 },
}
