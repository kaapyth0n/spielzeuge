// The trailer of ON AIR as a list of shots. It does what the game does: the song
// breaks off in the middle, the city goes quiet, and the rider brings it back.
//
// Lengths are counted in beats of the song that plays, so every cut sits on one.
// `at` inside a shot is a frame of it. `from` is on the clock of the scene: ticks
// of a ride (see scout.mjs), beats under the bridge, seconds elsewhere.
export const FPS = 60
const anthem = 121
const chase = 135.11
const under = 106.22
export const parts = [
  { id: 'last-night', song: 'anthem', bpm: anthem, beat: 108, beats: 24 },
  { id: 'cut', seconds: 8.15 },
  { id: 'three-years', song: 'drums', bpm: anthem, beat: 4, beats: 12 },
  { id: 'highway', song: 'chase', bpm: chase, beat: 232, beats: 24 },
  { id: 'bridge', song: 'under', bpm: under, beat: 152, beats: 12 },
  { id: 'chorus', song: 'anthem', bpm: anthem, beat: 144, beats: 26 },
  { id: 'good-night', seconds: 3.2 },
]
let time = 0
for (const p of parts) {
  p.from = time
  p.seconds ??= (p.beats * 60) / p.bpm
  time += p.seconds
}
export const length = time

const ride = (id, leg, from, setup = {}) => ({ id, kind: 'ride', setup: { leg, ...setup }, from })
const side = (id, stage, from) => ({ id, kind: 'side', setup: { from: stage, until: stage }, from })
const art = (id, from, step, more = {}) => ({ id, kind: 'drama', setup: { steps: [step] }, from, ...more })
const night = { art: 'bg-highway', weather: 'rain', time: 26 }

// [part, beats or seconds, shot]
const list = [
  // Out of the tunnel into the sunset. The van goes on the first beat of the chorus.
  ['last-night', 10, { ...ride('open', 'pro-1', 1117), lines: [{ at: 8, say: 'pro-03', radio: true }, { at: 128, say: 'pro-04' }] }],
  ['last-night', 2, ride('gang', 'pro-2', 202)],
  ['last-night', 4, { ...ride('solo', 'pro-1', 2240), title: { small: 'Порт Аврора', big: 'Последняя ночь музыки', at: 28 } }],
  ['last-night', 4, ride('van', 'pro-2', 1010)],
  ['last-night', 4, ride('all', 'pro-2', 2476)],

  ['cut', 3, art('raid', 1.4, { art: 'cut-raid', from: [0.68, 0.45, 1.5], to: [0.46, 0.52, 1.06], time: 6 }, {
    torn: 16, lines: [{ at: 12, who: 'nika', text: 'Вега, они в студии! Они режут плёнку!', voice: 'pro-10', radio: true, cut: [0, 3], seconds: 2.8 }],
  })],
  ['cut', 1.95, { ...ride('grey', 'pro-3', 446, { options: { beside: true } }), lines: [{ at: 12, say: 'pro-07' }] }],
  ['cut', 0, art('smile', 2, { art: 'cut-silent', from: [0.5, 0.62, 1.42], to: [0.5, 0.46, 1.02], time: 7, weather: 'signal' }, {
    lines: [{ at: 4, who: 'signal', text: 'Теперь тихо. Сбросьте скорость и улыбнитесь.', voice: 'pro-08', cut: [1.56, 4.58], seconds: 3.1 }],
  })],

  ['three-years', 4, { id: 'years', kind: 'black', from: 0, card: ['Три', 'года', 'спустя'] }],
  ['three-years', 8, { id: 'mount', kind: 'mount', from: 1.2, sharp: 2, zoom: { x: 0.5, y: 0.86, from: 1.5, to: 1.72 }, lines: [{ at: 0, who: 'nika', text: 'Вернёшь ударные, и город вспомнит ритм.', voice: 'base-10', radio: true, cut: [0, 2.42], seconds: 2.5 }] }],

  ['highway', 8, art('kai', 2.2, { ...night, from: [0.62, 0.42, 1.14], to: [0.7, 0.4, 1.22], cast: [{ who: 'vega', mood: 0, x: 0.27 }, { who: 'kai', mood: 3, x: 0.73, flip: true }] }, {
    lines: [{ at: 6, say: 'l1-02' }, { at: 150, say: 'l1-03' }],
  })],
  ['highway', 3, { ...ride('chain', 'kai-2', 122), title: { big: 'Здоровья нет.', at: 3 } }],
  ['highway', 4, { ...ride('jam', 'kai-3', 632), title: { big: 'Есть громкость.', at: 0, gauge: true } }],
  ['highway', 3, ride('mine', 'iskra', 84)],
  ['highway', 3, ride('leap', 'iskra', 1192)],
  ['highway', 3, ride('storm', 'kai-2', 1828)],

  ['bridge', 4, side('ramp', 3, 152)],
  ['bridge', 2, { ...side('pipes', 2, 116), next: true, title: { big: 'Жми в такт', at: 0 } }],
  ['bridge', 2, { ...side('men', 1, 66), title: { big: 'Жми в такт', at: -60 } }],
  ['bridge', 4, side('rail', 4, 240)],

  ['chorus', 4, ride('wave', 'kai', 3007)],
  ['chorus', 4, { ...ride('three', 'kai-1', 1449, { players: 3 }), title: { big: 'Втроём на одном экране', at: 2, place: 'top' } }],
  ['chorus', 2, art('drums', 2, { art: 'cut-drums', from: [0.62, 0.5, 1.6], to: [0.5, 0.5, 1.03], time: 3.4 })],
  ['chorus', 2, art('dance', 1.6, { art: 'cut-dance', from: [0.48, 0.3, 1.5], to: [0.5, 0.42, 1.03], time: 3.4, weather: 'lights' })],
  ['chorus', 4, { ...ride('last', 'kai', 5148), lines: [{ at: 0, say: 'kai-three' }] }],
  // The end card runs on through the good night, only its colours leave.
  ['chorus', 0, { id: 'end', kind: 'end', from: 1.5, until: length }],
]

const spent = Object.fromEntries(parts.map((p) => [p.id, 0]))
export const shots = list.map(([id, long, shot]) => {
  const part = parts.find((p) => p.id === id)
  const unit = part.bpm ? 60 / part.bpm : 1
  const begin = part.from + spent[id] * unit
  const end = shot.until ?? (long ? begin + long * unit : part.from + part.seconds)
  const start = Math.round(begin * FPS)
  // The lights of the city follow the song of the trailer.
  const beat = part.bpm && { at: part.beat + (start / FPS - part.from) / unit, bpm: part.bpm }
  spent[id] += long
  // From here on the end card belongs to the Signal.
  const quiet = shot.kind === 'end' ? Math.round(parts.at(-1).from * FPS) - start : undefined
  return { ...shot, quiet, start, frames: Math.round(end * FPS) - start, beat }
})
