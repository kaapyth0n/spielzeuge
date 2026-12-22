import { block, bikeAt, mountBike, type Spot } from './block'
import { scene, type Step } from './drama'
import { card, choose, fade, say, tr, wait, bars } from './shell'
import { rideScene, type RideOptions } from './ride-scene'
import { sideScene } from './side-scene'
import { sound } from './sound'
import { ui } from './text'
import type { Tape } from './ride'

export const order = ['prologue', 'base', 'highway', 'under', 'kai', 'evening'] as const
export type SceneId = (typeof order)[number]
export interface Save {
  at: SceneId
  // Scenes that may be replayed from the menu.
  open: SceneId[]
  level: 0 | 1 | 2
  tape: Tape
  drums: boolean
  longSolo: boolean
  answers: Record<string, number>
  finished?: boolean
}
const KEY = 'on-air.save'
export const fresh = (level: 0 | 1 | 2 = 1): Save => ({
  at: 'prologue',
  open: ['prologue'],
  level,
  tape: 'graze',
  drums: false,
  longSolo: false,
  answers: {},
})
export function loadSave(): Save | undefined {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Save> | null
    if (!raw || !order.includes(raw.at as SceneId)) return
    const level = ([0, 1, 2] as const).find((l) => l === raw.level) ?? 1
    return {
      ...fresh(level),
      ...raw,
      level,
      open: order.filter((o) => raw.open?.includes(o)),
      tape: raw.tape === 'ram' ? 'ram' : 'graze',
      answers: raw.answers && typeof raw.answers === 'object' ? raw.answers : {},
    }
  } catch {
    return
  }
}
export function store(save: Save) {
  try {
    localStorage.setItem(KEY, JSON.stringify(save))
  } catch {
    // Without storage the evening still goes on.
  }
}

// --- prologue ---------------------------------------------------------------

async function prologue(save: Save) {
  void sound.play('anthem', { drums: 1, bass: 1, synth: 0.85, guitar: 0, voice: 0 }, 1.2)
  await fade(1, 0.4)
  await card(tr(ui.harbour), tr(ui.lastNight), 2.2)
  const options: RideOptions = { level: save.level, gentle: true, teach: true, first: { perfect: 'tut-perfect', full: 'tut-solo' } }
  const one = await rideScene('pro-1', options)
  sound.stems({ guitar: 1, voice: 0.55 }, 1.5)
  const two = await rideScene('pro-2', options, one.carry)
  sound.stems({ voice: 1 }, 0.2)
  await rideScene(
    'pro-3',
    {
      level: 0,
      gentle: true,
      beside: async () => {
        // The whole song is playing, and then it simply is not.
        await wait(2.6)
        sound.hit('cut')
        sound.hush(0.35)
        await wait(1.7)
        await say('pro-07')
        await wait(1)
        sound.whisper(0.55)
        await say('pro-08')
        sound.whisper(0.8)
        await wait(0.5)
        await say('pro-09')
        await wait(0.9)
        sound.whisper(1)
        sound.hit('crash')
      },
    },
    two.carry
  )
  sound.motor(0, false, false)
  bars(true)
  await scene([
    { art: 'cut-raid', from: [0.68, 0.45, 1.5], to: [0.46, 0.52, 1.06], time: 7 },
    { say: 'pro-10', radio: true },
    { wait: 0.4 },
    { art: 'cut-silent', from: [0.5, 0.62, 1.5], to: [0.5, 0.46, 1.02], time: 9, weather: 'signal' },
    { wait: 1.6 },
    { say: 'pro-11' },
    { wait: 1.6 },
  ])
  bars(false)
  sound.whisper(0)
  await logo(3.4)
  await card('', tr(ui.years), 2.2)
}
export async function logo(seconds: number) {
  const el = document.createElement('div')
  el.id = 'splash'
  el.innerHTML = '<img src="/on-air/art/logo.webp" alt="DEAD AIR">'
  document.querySelector('#card')!.before(el)
  sound.hit('solo')
  await wait(seconds)
  el.classList.add('off')
  await wait(0.5)
  el.remove()
}

// --- block 89 ---------------------------------------------------------------

const studio: Step[] = [
  {
    art: 'bg-studio',
    from: [0.56, 0.45, 1.24],
    to: [0.5, 0.5, 1.04],
    time: 20,
    weather: 'dust',
    light: 'rgba(255,150,70,.2)',
  },
  { wait: 1.3 },
  {
    art: 'bg-studio',
    from: [0.5, 0.5, 1.04],
    to: [0.53, 0.46, 1.16],
    time: 40,
    weather: 'dust',
    light: 'rgba(255,150,70,.2)',
    cast: [{ who: 'nika', mood: 4 }],
  },
  { say: 'base-01' },
  {
    art: 'bg-studio',
    from: [0.53, 0.46, 1.1],
    to: [0.45, 0.46, 1.2],
    time: 60,
    weather: 'dust',
    light: 'rgba(255,150,70,.2)',
    cast: [
      { who: 'vega', mood: 5, x: 0.27 },
      { who: 'nika', mood: 4, x: 0.73, flip: true },
    ],
  },
  { say: 'base-02', mood: 1 },
  { say: 'base-03', mood: 1 },
  { say: 'base-04', mood: 0, others: { vega: 0 } },
  { say: 'base-05', mood: 3 },
  { say: 'base-06', mood: 0 },
  { say: 'base-07', mood: 1 },
  { say: 'base-08', mood: 1 },
  { say: 'base-09', mood: 2, others: { nika: 2 } },
  { say: 'base-10', mood: 1, others: { vega: 1 } },
]
const garage: Step[] = [
  {
    art: 'bg-garage',
    from: [0.4, 0.5, 1.2],
    to: [0.52, 0.48, 1.06],
    time: 40,
    weather: 'rain',
    light: 'rgba(255,170,60,.26)',
    cast: [
      { who: 'vega', mood: 0, x: 0.27 },
      { who: 'kira', mood: 0, x: 0.73, flip: true },
    ],
  },
  { say: 'kira-01', mood: 1, others: { vega: 1 } },
  { say: 'kira-02', mood: 1 },
  { say: 'kira-03', mood: 5 },
  { say: 'kira-04', mood: 0, others: { vega: 0 } },
]
const bar: Step[] = [
  {
    art: 'bg-bar',
    from: [0.42, 0.5, 1.2],
    to: [0.56, 0.48, 1.05],
    time: 34,
    weather: 'dust',
    light: 'rgba(60,220,200,.22)',
    cast: [
      { who: 'vega', mood: 0, x: 0.27 },
      { who: 'ruslan', mood: 0, x: 0.73, flip: true },
    ],
  },
  { say: 'rus-01', mood: 1 },
  { say: 'rus-02', mood: 0 },
  { say: 'rus-03', mood: 5 },
  { mood: { vega: 5 } },
  { wait: 0.6 },
]

export async function pickTape(save: Save) {
  const pick = await choose(
    [
      { label: tr(ui.graze), note: tr(ui.grazeText), value: 'graze' },
      { label: tr(ui.ram), note: tr(ui.ramText), value: 'ram' },
    ],
    { kind: 'panel', title: tr(ui.tapeTitle) }
  )
  save.tape = pick as Tape
  store(save)
}

async function base(save: Save) {
  void sound.play('base', { night: 1, beat: 0 }, 2)
  await scene(studio)
  let met = false,
    drank = false
  const spots: Spot[] = [
    {
      id: 'kira',
      x: 735,
      label: () => tr(ui.talk),
      act: async () => {
        await scene([
          ...(met ? [garage[0]] : [...garage, { run: () => pickTape(save) }]),
          { say: 'kira-05', mood: 4, others: { vega: 5 } },
          { mood: { vega: 1 } },
          { wait: 0.5 },
        ])
        met = true
        spots[0].x = 700
        await fade(0, 0.4)
      },
    },
    {
      id: 'bike',
      x: bikeAt,
      // Nobody leaves without Kira's tape: at the bike she speaks up first.
      label: () => tr(met ? ui.ride : ui.talk),
      act: async () => {
        if (!met) return void (await spots[0].act!())
        await mountBike()
        return 'ride'
      },
    },
    {
      id: 'bar',
      x: 1378,
      label: () => tr(ui.talk),
      act: async () => {
        if (drank) return
        drank = true
        await scene(bar)
        await fade(0, 0.4)
      },
    },
    { id: 'club', x: 1912, label: () => tr(ui.closed) },
  ]
  await block({ at: 330, spots, goal: () => tr(met ? ui.goalRide : ui.goalStudio), hintWalk: true })
}

// --- episode one ------------------------------------------------------------

async function highway(save: Save) {
  sound.hush(0.8)
  await card(tr(ui.chapterOne), tr(ui.kaiRoad))
  void sound.play('chase', undefined, 1.5)
  sound.loudness(100)
  await scene([
    { art: 'bg-highway', from: [0.8, 0.3, 1.5], to: [0.5, 0.5, 1.04], time: 8, weather: 'rain' },
    { say: 'l1-01', radio: true },
    {
      art: 'bg-highway',
      from: [0.62, 0.42, 1.14],
      to: [0.7, 0.4, 1.22],
      time: 26,
      weather: 'rain',
      cast: [{ who: 'kai', mood: 0, x: 0.7, flip: true }],
    },
    { say: 'l1-02', mood: 2, radio: true },
    {
      art: 'bg-highway',
      from: [0.62, 0.42, 1.14],
      to: [0.7, 0.4, 1.22],
      time: 26,
      weather: 'rain',
      cast: [
        { who: 'vega', mood: 0, x: 0.27 },
        { who: 'kai', mood: 0, x: 0.73, flip: true },
      ],
    },
    { say: 'l1-03', mood: 1 },
    { say: 'l1-04', mood: 1, radio: true, others: { vega: 3 } },
  ])
  const options: RideOptions = {
    level: save.level,
    tapes: [save.tape],
    longSolo: save.longSolo,
    teach: true,
    onLevel: (level) => ((save.level = level), store(save)),
  }
  const one = await rideScene('kai-1', options)
  const two = await rideScene('kai-2', options, one.carry)
  await scene([
    {
      art: 'bg-highway',
      from: [0.3, 0.55, 1.35],
      to: [0.36, 0.5, 1.2],
      time: 24,
      weather: 'rain',
      light: 'rgba(255,140,50,.3)',
      cast: [{ who: 'iskra', mood: 0, x: 0.3 }],
    },
    { say: 'l1-07', mood: 0, radio: true },
    {
      art: 'bg-highway',
      from: [0.36, 0.5, 1.2],
      to: [0.42, 0.5, 1.12],
      time: 24,
      weather: 'rain',
      light: 'rgba(255,140,50,.3)',
      cast: [
        { who: 'iskra', mood: 0, x: 0.27 },
        { who: 'vega', mood: 0, x: 0.73, flip: true },
      ],
    },
    { say: 'l1-08', mood: 1 },
    { say: 'l1-09', mood: 1, radio: true, others: { vega: 2 } },
  ])
  await rideScene('iskra', options, two.carry)
  bars(true)
  await scene([
    { art: 'cut-iskra', from: [0.6, 0.6, 1.36], to: [0.47, 0.42, 1.04], time: 10, weather: 'rain' },
    { say: 'l1-10', radio: false },
    { wait: 0.5 },
  ])
  bars(false)
}

async function under(save: Save) {
  await card(tr(ui.chapterOne), tr(ui.under))
  await sideScene({ level: save.level, longSolo: save.longSolo, onLevel: (level) => ((save.level = level), store(save)) })
}

async function kai(save: Save) {
  void sound.play('kai', undefined, 1.5)
  sound.loudness(100)
  await scene([
    { art: 'bg-highway', from: [0.8, 0.22, 1.9], to: [0.72, 0.34, 1.35], time: 6, weather: 'embers' },
    { wait: 1.6 },
    {
      art: 'bg-highway',
      from: [0.72, 0.34, 1.35],
      to: [0.66, 0.4, 1.2],
      time: 34,
      weather: 'embers',
      cast: [
        { who: 'vega', mood: 0, x: 0.27 },
        { who: 'kai', mood: 3, x: 0.73, flip: true },
      ],
    },
    { say: 'kai-01', mood: 3 },
    { say: 'kai-02', mood: 3 },
    { say: 'kai-03', mood: 3, others: { vega: 5 } },
    { say: 'kai-04', mood: 0, others: { vega: 1 } },
  ])
  await rideScene('kai', {
    level: save.level,
    tapes: [save.tape],
    longSolo: save.longSolo,
    first: { ram: 'kai-hit', down: 'kai-lose' },
    phases: ['kai-two', 'kai-three'],
    onLevel: (level) => ((save.level = level), store(save)),
  })
  sound.hush(1.5)
  bars(true)
  await scene([
    { art: 'cut-kai', from: [0.32, 0.62, 1.55], to: [0.5, 0.5, 1.04], time: 12, weather: 'dust' },
    { wait: 0.8 },
    { say: 'kai-05' },
    { say: 'kai-06' },
    { say: 'kai-07' },
    { wait: 0.6 },
  ])
  bars(false)
  save.drums = true
  store(save)
}

async function evening(save: Save) {
  // The city has not heard a drum for three years.
  await sound.play('base', { night: 0, beat: 0 }, 0.1)
  bars(true)
  await fade(1, 0.2)
  await wait(0.6)
  sound.stems({ beat: 1 }, 0.05)
  await card(tr(ui.chapterOne), tr(ui.drumsBack), 2.6)
  sound.stems({ night: 1 }, 1.5)
  await scene([
    { art: 'cut-drums', from: [0.2, 0.62, 1.7], to: [0.5, 0.5, 1.03], time: 9 },
    { wait: 1.2 },
    { say: 'city-01', radio: true },
    { wait: 1.6 },
  ])
  bars(false)
  await block({
    at: 1330,
    awake: true,
    kira: true,
    goal: () => tr(ui.goalRoof),
    spots: [{ id: 'roof', x: 420, label: () => tr(ui.climb), act: async () => 'roof' }],
  })
  sound.stems({ night: 0.9, beat: 0.34 }, 2)
  const night = { art: 'bg-roof', weather: 'lights' as const, light: 'rgba(120,130,255,.26)' }
  const both = [
    { who: 'nika' as const, x: 0.27 },
    { who: 'vega' as const, x: 0.73, flip: true },
  ]
  const answers = await scene([
    { ...night, from: [0.72, 0.3, 1.5], to: [0.5, 0.5, 1.04], time: 8 },
    { wait: 1.8 },
    { ...night, from: [0.5, 0.5, 1.04], to: [0.46, 0.46, 1.14], time: 40, cast: both },
    { say: 'eve-01', mood: 1, others: { vega: 0 } },
    {
      id: 'why',
      ask: [
        { line: 'eve-a1', then: [{ mood: { vega: 5 } }, { say: 'eve-a1r', mood: 1 }] },
        { line: 'eve-b1', then: [{ mood: { vega: 1 } }, { say: 'eve-b1r', mood: 2 }] },
      ],
    },
    { art: 'cut-listen', from: [0.46, 0.62, 1.5], to: [0.5, 0.42, 1.04], time: 8, weather: 'lights' },
    { say: 'eve-02' },
    { say: 'eve-03' },
    { say: 'eve-04' },
    {
      id: 'vera',
      ask: [
        { line: 'eve-a2', then: [{ say: 'eve-a2r' }] },
        { line: 'eve-b2', then: [{ say: 'eve-b2r' }] },
      ],
    },
    { ...night, from: [0.42, 0.44, 1.2], to: [0.5, 0.4, 1.1], time: 40, cast: [{ ...both[0], mood: 4 }, { ...both[1], mood: 4 }] },
    { say: 'eve-05', mood: 4 },
    { say: 'eve-06', mood: 4 },
    {
      id: 'dance',
      ask: [
        {
          line: 'eve-a3',
          then: [
            { mood: { vega: 1 } },
            { say: 'eve-a3r', mood: 2 },
            { say: 'eve-a3v', mood: 5 },
            { run: () => sound.stems({ night: 1, beat: 0.8 }, 1.5) },
            { art: 'cut-dance', from: [0.5, 0.66, 1.42], to: [0.5, 0.42, 1.03], time: 11, weather: 'lights' },
            { wait: 4.2 },
          ],
        },
        {
          line: 'eve-b3',
          then: [
            { mood: { vega: 5 } },
            { say: 'eve-b3r', mood: 5 },
            { art: 'bg-roof', from: [0.5, 0.52, 1.06], to: [0.72, 0.26, 1.34], time: 10, weather: 'lights' },
            { wait: 3.6 },
          ],
        },
      ],
    },
    { say: 'eve-07' },
    { wait: 0.6 },
  ])
  Object.assign(save.answers, answers)
  save.longSolo = true
  store(save)
  sound.hush(1.2)
  bars(true)
  await scene([
    { art: 'cut-director', from: [0.2, 0.42, 1.6], to: [0.42, 0.46, 1.15], time: 8 },
    { wait: 1 },
    { say: 'end-01' },
    { art: 'cut-director', from: [0.76, 0.6, 1.9], to: [0.74, 0.3, 1.55], time: 8, cut: true },
    { say: 'end-02' },
    { wait: 1.6 },
  ])
  bars(false)
  await card(tr(ui.thanks), tr(ui.toBe), 3.4)
}

const scenes: Record<SceneId, (save: Save) => Promise<void>> = { prologue, base, highway, under, kai, evening }
// Plays from one scene to the end of the episode.
export async function play(save: Save, from: SceneId = save.at) {
  for (const id of order.slice(order.indexOf(from))) {
    save.at = id
    if (!save.open.includes(id)) save.open.push(id)
    store(save)
    await scenes[id](save)
  }
  save.finished = true
  save.at = 'evening'
  store(save)
}
