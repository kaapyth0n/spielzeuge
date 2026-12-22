import type { Mood } from './road/types'
import type { Beat, Leg } from './ride'

// What waits on each stretch of road. Distances are metres; at cruising speed
// a second is about 55 m. A leg is one mood and roughly one minute, with a
// tunnel and a few spoken lines between two of them.
export type Song = 'anthem' | 'chase' | 'kai' | 'base'
export interface RideLeg extends Leg {
  mood: Mood
  song: Song
}

const say = (at: number, id: string): Beat => ({ at, do: 'say', id })

export const legs = {
  // Prologue. Teaches boost, dodge, perfect dodge and Solo, in that order.
  'pro-1': {
    seed: 3,
    length: 3300,
    goal: 'chase',
    song: 'anthem',
    mood: { dark: [0, 0.3], dawn: [0, 0], rain: [0, 0] },
    beats: [
      say(70, 'pro-01'),
      { at: 90, do: 'notes', x: 0, to: 0.45, n: 9 },
      { at: 330, do: 'notes', x: 0.45, to: -0.45, n: 10 },
      say(560, 'pro-02'),
      { at: 620, do: 'block', x: 0.52 },
      { at: 700, do: 'block', x: -0.52 },
      { at: 780, do: 'wall', gap: 0 },
      { at: 800, do: 'notes', x: 0, n: 7 },
      say(980, 'pro-03'),
      { at: 1040, do: 'van', x: 0.1 },
      say(1190, 'pro-04'),
      say(1290, 'tut-boost'),
      { at: 1640, do: 'notes', x: -0.4, to: 0.4, n: 8 },
      { at: 1760, do: 'wall', gap: 1 },
      { at: 1900, do: 'van', x: -0.3 },
      { at: 2140, do: 'notes', x: 0.4, to: 0, n: 7 },
      { at: 2280, do: 'drone' },
      { at: 2500, do: 'wall', gap: -1 },
      { at: 2560, do: 'notes', x: -0.5, to: 0.4, n: 9 },
    ],
  },
  'pro-2': {
    seed: 8,
    length: 3300,
    goal: 'chase',
    song: 'anthem',
    mood: { dark: [0.3, 1], dawn: [0, 0], rain: [0, 0.35] },
    beats: [
      { at: 60, do: 'notes', x: -0.3, to: 0.3, n: 8 },
      { at: 120, do: 'gang', side: -1 },
      say(190, 'tut-dodge'),
      { at: 760, do: 'van', x: 0.2 },
      { at: 900, do: 'wall', gap: 1 },
      { at: 1080, do: 'drone' },
      say(1350, 'pro-05'),
      { at: 1560, do: 'notes', x: 0, n: 12 },
      { at: 1700, do: 'gang', side: 1, n: 2 },
      { at: 1960, do: 'gift' },
      { at: 2100, do: 'van', x: 0 },
      { at: 2180, do: 'van', x: 0.4 },
      { at: 2260, do: 'wall', gap: 0 },
      say(2500, 'pro-06'),
      { at: 2600, do: 'notes', x: -0.3, to: 0.3, n: 12 },
      { at: 2700, do: 'drone' },
    ],
  },

  // The song breaks off. Nothing attacks any more, which is worse.
  'pro-3': {
    seed: 11,
    length: 6000,
    goal: 'chase',
    song: 'anthem',
    mood: { dark: [1, 1], dawn: [0, 0], rain: [0.4, 0.9] },
    beats: [],
  },

  // Level one, Kai's highway.
  'kai-1': {
    seed: 14,
    length: 3300,
    goal: 'chase',
    song: 'chase',
    mood: { dark: [0.75, 1], dawn: [0, 0], rain: [0, 0.2] },
    beats: [
      { at: 90, do: 'notes', x: 0.3, to: -0.3, n: 9 },
      { at: 300, do: 'block', x: 0 },
      { at: 700, do: 'gang', side: 1 },
      say(900, 'l1-05'),
      { at: 1080, do: 'wall', gap: -1 },
      { at: 1200, do: 'gang', side: -1, n: 2 },
      { at: 1640, do: 'notes', x: 0, to: 0.5, n: 8 },
      { at: 1780, do: 'mines', row: [-0.52, 0] },
      { at: 1900, do: 'gang', side: 1, n: 2 },
      { at: 2100, do: 'wall', gap: 1 },
      { at: 2300, do: 'van', x: 0 },
      { at: 2460, do: 'gang', side: -1 },
      { at: 2560, do: 'notes', x: 0.5, to: -0.5, n: 10 },
    ],
  },
  'kai-2': {
    seed: 21,
    length: 3300,
    goal: 'chase',
    song: 'chase',
    mood: { dark: [1, 1], dawn: [0, 0], rain: [0.75, 1] },
    beats: [
      { at: 60, do: 'gang', side: 1, n: 2 },
      { at: 260, do: 'wall', gap: 0 },
      say(420, 'l1-06'),
      { at: 520, do: 'drone' },
      { at: 600, do: 'gang', side: -1 },
      { at: 800, do: 'mines', row: [0, 0.52] },
      { at: 860, do: 'notes', x: -0.5, n: 8 },
      { at: 1000, do: 'wall', gap: -1 },
      { at: 1060, do: 'wall', gap: 0 },
      { at: 1180, do: 'gang', side: 1, n: 2 },
      { at: 1640, do: 'drone' },
      { at: 1660, do: 'drone', x: 0.4 },
      { at: 1900, do: 'van', x: 0.3 },
      { at: 2040, do: 'gang', side: -1, n: 2 },
      { at: 2220, do: 'notes', x: 0, to: 0.5, n: 10 },
      { at: 2400, do: 'wall', gap: 1 },
      { at: 2560, do: 'gang', side: 1 },
      { at: 2680, do: 'mines', row: [-0.52, 0.52] },
    ],
  },
  iskra: {
    seed: 27,
    length: 9000,
    goal: 'boss',
    song: 'chase',
    mood: { dark: [1, 1], dawn: [0, 0], rain: [0.5, 0.1] },
    beats: [
      { at: 40, do: 'boss', kind: 'iskra' },
      { at: 60, do: 'notes', x: -0.4, to: 0.4, n: 9 },
      { at: 900, do: 'wall', gap: 0 },
      { at: 1300, do: 'notes', x: 0.4, to: -0.4, n: 9 },
      { at: 1800, do: 'wall', gap: 1 },
      { at: 2300, do: 'gang', side: 1 },
      { at: 2700, do: 'notes', x: 0, n: 9 },
      { at: 3400, do: 'wall', gap: -1 },
      { at: 4200, do: 'notes', x: 0.3, to: -0.3, n: 9 },
      { at: 5000, do: 'gang', side: -1 },
      { at: 6000, do: 'notes', x: 0.3, to: -0.3, n: 9 },
    ],
  },
  kai: {
    seed: 33,
    length: 16000,
    goal: 'boss',
    song: 'kai',
    mood: { dark: [1, 1], dawn: [0, 0], rain: [0, 0] },
    beats: [
      { at: 40, do: 'boss', kind: 'kai' },
      ...Array.from({ length: 16 }, (_, i): Beat => ({
        at: 600 + i * 900,
        do: 'notes',
        x: i % 2 ? 0.4 : -0.4,
        to: i % 2 ? -0.2 : 0.2,
        n: 7,
      })),
    ],
  },
} satisfies Record<string, RideLeg>
export type LegId = keyof typeof legs
