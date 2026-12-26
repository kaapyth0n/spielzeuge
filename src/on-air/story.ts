import { block, bikeAt, mountBike, type Spot } from './block'
import { scene, type Step } from './drama'
import { card, choose, fade, stage as stageOf, tr, wait, bars } from './shell'
import { rideScene, type RideOptions } from './ride-scene'
import { places, sideScene } from './side-scene'
import { songs, sound } from './sound'
import { names, ui } from './text'
import { pulse } from './pulse'
import { copyOf, keepScore, order, store, type Save, type SceneId } from './save'

// --- prologue ---------------------------------------------------------------

async function prologue(save: Save) {
  void sound.play('anthem', { band: 1, guitar: 0.8, voice: 0.4 }, 1.2)
  await fade(1, 0.4)
  await card(tr(ui.harbour), tr(ui.lastNight), 2.2)
  const options: RideOptions = { level: save.level, gentle: true, teach: true, first: { tell: 'tut-dodge', perfect: 'tut-perfect', full: 'tut-solo', solo: 'tut-riff' } }
  const one = await rideScene('pro-1', options)
  // The singer finishes her line, then the chorus takes over at full volume.
  sound.cue(songs.anthem.marks.chorus, { guitar: 1, voice: 0.9 }, 16)
  const two = await rideScene('pro-2', options, one.carry)
  sound.stems({ voice: 1 }, 0.2)
  await rideScene(
    'pro-3',
    {
      level: 0,
      gentle: true,
      beside: async ({ wait, say }) => {
        // A second try starts with the music back on.
        sound.whisper(0)
        if (sound.song !== 'anthem') {
          void sound.play('anthem', { band: 1, guitar: 1, voice: 1 }, 0.2)
          sound.cue(songs.anthem.marks.verse)
        }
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

// What happened in the three years: she drove for STILL, and somebody ordered
// slippers every day until the right courier rang.
const years: Step[] = [
  { art: 'cut-courier', from: [0.5, 0.4, 1.5], to: [0.5, 0.5, 1.04], time: 9, weather: 'signal' },
  { wait: 1 },
  { say: 'yr-01', radio: true },
  { say: 'yr-02' },
  { say: 'yr-03' },
  { run: () => sound.whisper(0) },
  { run: () => sound.hit('solo') },
  { art: 'cut-wake', from: [0.52, 0.42, 1.36], to: [0.5, 0.5, 1.04], time: 12, weather: 'dust' },
  { wait: 1.2 },
  { say: 'yr-04' },
  { say: 'yr-05' },
  { say: 'yr-06' },
  { art: 'cut-wake', from: [0.3, 0.45, 1.2], to: [0.7, 0.45, 1.2], time: 26, weather: 'dust' },
  { say: 'yr-07' },
  { say: 'yr-08' },
  { say: 'yr-09' },
  { say: 'yr-10' },
  { say: 'yr-11' },
  { wait: 0.5 },
]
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
  save.tape = pick === 'ram' ? 'ram' : 'graze'
  pulse('pick', { what: 'tape', value: save.tape })
  store(save)
}

async function base(save: Save) {
  sound.whisper(0.55)
  void sound.play('base', { night: 1, beat: 0 }, 6)
  await scene(years)
  sound.whisper(0)
  await scene(studio)
  let met = false
  const spots: Spot[] = [
    {
      id: 'kira',
      x: 735,
      label: () => tr(ui.talk) + ' · ' + tr(names.kira),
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
      label: () => (met ? tr(ui.ride) : tr(ui.talk) + ' · ' + tr(names.kira)),
      act: async () => {
        if (!met) return void (await spots[0].act!())
        await mountBike()
        return 'ride'
      },
    },
    {
      id: 'bar',
      x: 1378,
      label: () => tr(ui.talk) + ' · ' + tr(names.ruslan),
      act: async () => {
        await scene(bar)
        // One talk is enough: the bar closes behind her.
        spots.splice(spots.findIndex((s) => s.id === 'bar'), 1)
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
  void sound.prepare('chase')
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
  options.first = { clear: 'l1-17' }
  const three = await rideScene('kai-3', options, two.carry)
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
  await rideScene('iskra', options, three.carry)
  bars(true)
  await scene([
    { art: 'cut-iskra', from: [0.44, 0.2, 1.5], to: [0.47, 0.42, 1.04], time: 9, weather: 'rain' },
    { say: 'l1-10', radio: false },
    { wait: 0.5 },
  ])
  bars(false)
}

async function under(save: Save) {
  sound.forget('chase')
  void sound.prepare('under')
  await card(tr(ui.chapterOne), tr(ui.under))
  await sideScene({
    ...rider(save),
    // Whoever left in the middle goes on at the stage she had reached.
    from: save.side.at,
    onStage: (at) => {
      save.side.at = at
      store(save)
    },
  })
  save.side.at = 0
  store(save)
}
const rider = (save: Save) => ({
  level: save.level,
  longSolo: save.longSolo,
  onLevel: (level: 0 | 1 | 2) => {
    save.level = level
    store(save)
  },
  onScore: (stage: number, percent: number) => keepScore(save, stage, percent),
})
// One stage of the runner by itself, from the menu, as often as she likes.
export async function practise(save: Save, stage: number) {
  for (;;) {
    void sound.prepare('under')
    const { scores } = await sideScene({ ...rider(save), from: stage, until: stage })
    const { got, of, percent } = scores[stage]
    void sound.play('base', { night: 1, beat: save.drums ? 1 : 0 }, 1.5)
    sound.loudness(100)
    const back = document.createElement('div')
    back.className = 'passed'
    back.style.backgroundImage = `url(/on-air/art/${places[stage]}.webp)`
    stageOf.append(back)
    void fade(0, 0.4)
    const next = stage + 1 < ui.stages.length
    const pick = await choose(
      [
        ...(next ? [{ label: tr(ui.nextStage), note: tr(ui.stages[stage + 1]), value: 'next' }] : []),
        { label: tr(ui.retry), value: 'again' },
        { label: tr(ui.menu), value: 'menu' },
      ],
      {
        kind: 'panel',
        title: `${tr(ui.stages[stage])}${percent === 100 ? ' · ' + tr(ui.clean) : ''}`,
        text: `${tr(ui.melody)}: ${got}/${of} · ${percent} %. ${tr(ui.best)}: ${save.side.best[stage]} %`,
        cancel: 'menu',
      }
    )
    await fade(1, 0.25)
    back.remove()
    if (pick === 'menu') return
    if (pick === 'next') stage++
  }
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
    first: { ram: 'kai-hit', solo: 'kai-08', down: 'kai-lose' },
    phases: ['kai-two', 'kai-three'],
    onLevel: (level) => ((save.level = level), store(save)),
  })
  sound.hush(1.5)
  sound.forget('kai')
  bars(true)
  await scene([
    { art: 'cut-kai', from: [0.42, 0.44, 1.7], to: [0.5, 0.4, 1.04], time: 10, weather: 'dust' },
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
  sound.hush(0.1)
  await Promise.race([sound.prepare('drums'), wait(4)])
  bars(true)
  await fade(1, 0.2)
  await wait(0.6)
  // Exactly the track that was cut in the prologue, with nothing around it.
  void sound.play('drums', undefined, 0.02)
  await card(tr(ui.chapterOne), tr(ui.drumsBack), 2.6)
  await scene([
    { art: 'cut-drums', from: [0.76, 0.86, 2], to: [0.5, 0.5, 1.03], time: 8 },
    { run: () => sound.hit('crowd') },
    { wait: 1.2 },
    { say: 'city-01', radio: true },
    { say: 'city-02', radio: true },
    { wait: 1.6 },
  ])
  bars(false)
  void sound.play('base', { night: 1, beat: 1 }, 1.5)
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
    { ...night, from: [0.42, 0.44, 1.2], to: [0.5, 0.4, 1.1], time: 40, cast: [{ ...both[0], mood: 4 }, { ...both[1], mood: 5 }] },
    { say: 'eve-05', mood: 5 },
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
            { art: 'cut-dance', from: [0.48, 0.3, 1.5], to: [0.5, 0.42, 1.03], time: 11, weather: 'lights' },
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
  for (const [what, value] of Object.entries(answers)) pulse('pick', { what, value })
  save.longSolo = true
  store(save)
  sound.hush(1.2)
  bars(true)
  await scene([
    { art: 'cut-director', from: [0.2, 0.42, 1.6], to: [0.42, 0.46, 1.15], time: 8 },
    { wait: 1 },
    { say: 'end-01' },
    { art: 'cut-director', from: [0.78, 0.62, 2], to: [0.77, 0.2, 1.7], time: 3.6, cut: true },
    { say: 'end-02' },
    { wait: 1.6 },
  ])
  bars(false)
  await card(tr(ui.thanks), tr(ui.toBe), 3.4)
}

const scenes: Record<SceneId, (save: Save) => Promise<void>> = { prologue, base, highway, under, kai, evening }
// How many people get into a scene, and how many out of it at the other end.
async function counted(id: SceneId, save: Save, old: boolean) {
  const since = performance.now()
  pulse('scene', { id, step: 'in', level: save.level, old })
  await scenes[id](save)
  pulse('scene', { id, step: 'out', level: save.level, old, seconds: (performance.now() - since) / 1000 })
}
// Plays from one scene to the end of the episode.
export async function play(save: Save, from: SceneId = save.at) {
  // Watching an old scene again changes nothing in the story. Only whoever
  // plays on to where the story stands keeps the new cassette and level.
  let copy: Save | undefined
  for (const id of order.slice(order.indexOf(from))) {
    if (order.indexOf(id) < order.indexOf(save.at)) {
      await counted(id, (copy ??= copyOf(save)), true)
      continue
    }
    if (copy) Object.assign(save, { tape: copy.tape, level: copy.level })
    copy = undefined
    save.at = id
    if (!save.open.includes(id)) save.open.push(id)
    store(save)
    await counted(id, save, !!save.finished)
  }
  save.finished = true
  store(save)
}
