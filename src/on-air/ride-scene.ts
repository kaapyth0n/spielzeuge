import { clearSeats, pace, padded, padless, playing, readKeys, readSteer, touchUi } from './controls'
import { picture } from './faces'
import { legs, type LegId, type RideLeg } from './levels'
import { Ride, type Hero, type RideEvent, type Tape } from './ride'
import { createRideView, type RideView } from './ride-view'
import { RideHud } from './ride-hud'
import { airs } from './foley'
import { pulse } from './pulse'
import { away, bars, choose, fade, hint, pauser, reduced, root, say, silence, stage, tr, wait } from './shell'
import { songs, sound, type Fx, type When } from './sound'
import { ui } from './text'
import type { LineId } from './voice-lines'

export interface RideOptions {
  players?: number
  level: 0 | 1 | 2
  tapes?: Tape[]
  longSolo?: boolean
  gentle?: boolean
  // Lines for the first time something happens.
  first?: Partial<Record<RideEvent['type'], LineId>>
  phases?: LineId[]
  teach?: boolean
  // Runs beside the ride. When it ends, the ride ends with it.
  beside?: (clock: { wait: (seconds: number) => Promise<void>; say: (line: LineId) => Promise<void> }) => Promise<void>
  onLevel?: (level: 0 | 1 | 2) => void
}
export interface RideResult {
  won: boolean
  seconds: number
  perfects: number
  hurts: number
  // One entry per player, for the board after a ride with friends.
  riders?: { perfects: number; kills: number; hurts: number }[]
}
export class Quit extends Error {}

// Where a sound belongs. What the road does is heard at once, what is music
// waits for its place in the song: on the beat itself or on the next sixteenth.
const place: Partial<Record<RideEvent['type'], When>> = {
  tell: 0,
  strike: 0,
  shot: 0,
  wave: 0,
  perfect: 'next',
  full: 'next',
  solo: 'next',
  soloEnd: 'next',
  note: 'next',
  mine: 'next',
  phase: 'next',
  jam: 'next',
  clear: 'next',
  ring: 'next',
}
// Which try of a ride this is, until it is won. Only for the statistics.
const tries: Record<string, number> = {}
const seen = new Set<string>()
const once = (id: string) => !seen.has(id) && !!seen.add(id)
// A new story starts with a new pupil.
export const forget = () => seen.clear()

// The Signal has caught her. The city smiles until somebody tries again.
export async function silenced(options: Pick<RideOptions, 'level' | 'onLevel'>, advice = tr(ui.silentHint)) {
  const back = document.createElement('div')
  back.className = 'silenced'
  await picture('cut-silent').catch(() => undefined)
  stage.append(back)
  sound.air()
  void fade(0, 1.2, '#cfe6ee')
  const answer = await choose(
    [
      { label: tr(ui.retry), value: 'again' },
      ...(options.level ? [{ label: tr(ui.easier), value: 'easier' }] : []),
      { label: tr(ui.menu), value: 'menu' },
    ],
    { kind: 'panel', title: tr(ui.silent), text: advice }
  )
  // A last word still being spoken does not belong to the next attempt.
  silence()
  await fade(1, 0.25)
  back.remove()
  if (answer === 'menu') throw new Quit()
  if (answer === 'easier') {
    pulse('easier', { level: options.level })
    options.level = Math.max(0, options.level - 1) as 0 | 1 | 2
    options.onLevel?.(options.level)
  }
}

export async function rideScene(id: LegId, options: RideOptions, carry?: Ride['setup']['carry']) {
  const leg: RideLeg = legs[id]
  clearSeats()
  for (let mercy = 0; ; ) {
    const out = await attempt(id, leg, options, carry, mercy)
    if (out.result.won) return out
    if (!options.level) mercy++
    await silenced(options)
    // A second attempt starts with the music turned up.
    carry = carry?.map((c) => ({ ...c, volume: 100 }))
  }
}

async function attempt(id: LegId, leg: RideLeg, options: RideOptions, carry?: Ride['setup']['carry'], mercy = 0): Promise<{ result: RideResult; carry: Ride['setup']['carry'] & object }> {
  const players = options.players ?? 1
  const ride = new Ride(leg, {
    players,
    level: options.level,
    bpm: songs[leg.song].bpm,
    tapes: options.tapes ?? [],
    longSolo: options.longSolo,
    gentle: options.gentle,
    mercy,
    carry,
  })
  ride.race.mood = leg.mood
  void fade(1, 0.25)
  const view: RideView = await createRideView(ride)
  const flat = new RideHud(players)
  stage.append(view.canvas)
  root.classList.add('riding')
  root.classList.toggle('many', players > 1)
  const size = () => {
    const k = Math.min(devicePixelRatio || 1, innerWidth * innerHeight > 2_000_000 ? 1 : 1.5)
    const w = Math.round(innerWidth * k),
      h = Math.round(innerHeight * k)
    view.resize(w, h)
    flat.resize(Math.round(innerWidth * Math.min(2, devicePixelRatio || 1)), Math.round(innerHeight * Math.min(2, devicePixelRatio || 1)))
  }
  size()
  window.addEventListener('resize', size)

  // Radio lines wait for each other, at most two of them.
  const all = ride.heroes.map((h) => h.id)
  const shown: string[] = []
  const hinted = (name: string) => once(name) && !!shown.push(name)
  let chain = Promise.resolve(),
    waiting = 0
  const talk = (line: LineId) => {
    if (waiting > 2) return
    waiting++
    chain = chain.then(async () => {
      if (!over) await say(line, !line.startsWith('kai') && !['l1-06', 'l1-08'].includes(line))
      waiting--
    })
  }
  let over = false,
    paused = false,
    quit = false,
    restart = false
  let raf = 0,
    before = 0,
    debt = 0,
    slow = 0,
    solos = 0,
    look = { mute: [0], beat: 0 }
  let solo = document.querySelector('#touch .solo')

  async function pause() {
    if (paused || over || quit || restart || (ride.result === 'lost' && !options.beside)) return
    paused = true
    playing(false)
    sound.suspend()
    const answer = await choose(
      [
        { label: tr(ui.carry), value: 'go' },
        { label: tr(ui.again), value: 'again' },
        { label: tr(ui.menu), value: 'menu' },
      ],
      { kind: 'panel', title: tr(ui.paused), cancel: 'go', pad: true }
    )
    sound.resume()
    paused = false
    playing(true)
    if (answer === 'menu') quit = true
    if (answer === 'again') restart = true
  }
  const onKey = (e: KeyboardEvent) => {
    if ((e.code === 'Escape' || e.code === 'KeyP') && (e.code === 'Escape' || players < 3)) void pause()
  }
  window.addEventListener('keydown', onKey)
  const back = away(() => void pause())
  pauser(() => void pause())

  function react(events: RideEvent[]) {
    view.react(events)
    for (const e of events) {
      const lead = ride.heroes[0]
      const pan = Math.max(-1, Math.min(1, (e.x - lead.x) * 1.4))
      if (e.type === 'say') {
        talk(e.id as LineId)
        if (e.id === 'tut-boost') hint(tr(ui.boostHint), 7, all, players)
        if (e.id === 'tut-ring') hint(tr(ui.ringHint), 7, all, players)
        continue
      }
      if (ride.finale && ['final', 'blast', 'fall'].includes(e.type)) {
        bow(e, pan)
        continue
      }
      const line = options.first?.[e.type]
      // Coaching is heard once, a rival's remark once per ride.
      const news = line && once(line.startsWith('tut') ? line : id + e.type)
      // The very first warning runs at half speed: twice as many beats.
      const lesson = news && line === 'tut-dodge'
      if (lesson) slow = (e.power! * 2 * 60) / songs[leg.song].bpm
      if (news) talk(line)
      if (e.type === 'tell') sound.hit('tell', pan, (e.power ?? 2) * (lesson ? 2 : 1), 0)
      // The chord stands on the beat it was meant for.
      else if (e.type === 'chord') sound.hit('chord', pan, e.power!, e.power! - ride.beat)
      else if (e.type !== 'back' || players > 1) sound.hit(e.type as Fx, pan, 1, place[e.type])
      if (['ram', 'kill', 'touch'].includes(e.type) && !ride.heroes[e.hero]?.solo) sound.hit('stab', pan, 1, 'next')
      if (e.type === 'hurt') flat.flash(e.hero)
      if (e.type === 'perfect') {
        const m = (e.hero + 0.5) / players
        flat.pop({ x: m, y: 0.42 }, tr(ui.perfect), '#7df9ff')
      }
      if (e.type === 'ring') flat.pop({ x: (e.hero + 0.5) / players, y: 0.36 }, tr(ui.ring), '#ffd23f')
      if (e.type === 'touch' && id === 'iskra' && options.teach && (e.power === 1 || e.power === 3)) talk(e.power === 1 ? 'l1-22' : 'l1-23')
      if (e.type === 'phase' && options.phases?.[e.power! - 1]) talk(options.phases[e.power! - 1])
      const own = [Math.max(0, e.hero)]
      if (e.type === 'jam' && hinted(id + 'jam')) hint(tr(ui.jamHint), 7, all, players)
      if (e.type === 'solo') {
        flat.blink(reduced ? 0 : 0.35)
        // Three times it says how a Solo is played.
        hint(solos++ < 1 || hinted('riff' + solos) ? tr(ui.riffHint) : '', 6, [e.hero], players)
      }
      // Nobody has to dodge in a Solo.
      if ((options.teach || id === 'iskra' || id === 'kai') && !(e.type === 'tell' && ride.heroes.some((h) => h.solo))) {
        if (e.type === 'tell' && e.id === 'drums' && hinted('wave')) {
          hint(tr(ui.waveHint), 6, all, players)
          talk('kai-09')
        }
        else if (e.type === 'tell' && e.hero >= 0 && hinted('dodge')) hint(tr(ui.dodgeHint), 4, own, players)
        else if (e.type === 'tell' && e.hero >= 0 && id === 'kai' && hinted('kai')) hint(tr(ui.kaiHint), 5)
        else if (e.type === 'full' && hinted('solo')) hint(tr(ui.soloHint), 8, own, players)
        else if (e.type === 'perfect' && id !== 'kai' && ride.foes.some((f) => f.phase === 'stagger') && hinted('ram')) hint(tr(ui.ramHint), 4)
      }
    }
  }

  // The victory is shown before the story goes on, see finale.ts.
  function bow(e: RideEvent, pan: number) {
    const kai = e.id === 'kai'
    if (e.type === 'final') {
      hint('')
      // Whatever somebody was saying, it is over now.
      silence()
      sound.hit(kai ? 'final' : 'touch', pan)
      if (!kai) {
        if (!reduced) flat.blink(0.3)
        flat.title(tr(ui.caught))
      }
    } else if (e.type === 'blast') sound.hit(kai ? 'blast' : 'stab', pan, e.power!, 0)
    else {
      sound.hit('fall', pan, 1, 0)
      sound.halt(0)
      bars(true)
      flat.title(tr(ui.knockout), tr(ride.heroes.some((h) => h.hurts) ? ui.beaten : ui.flawless), 0.5)
      sound.air(airs['cut-kai'])
    }
  }

  // These keep the ride's own time, so a pause holds them and leaving ends them.
  let ended = false,
    timers: { left: number; done: () => void; stop?: () => void }[] = []
  if (id === 'pro-1') timers.push({ left: 1.2, done: () => hint(tr(padded() ? ui.steerPad : touchUi() ? ui.steerTouch : padless() ? ui.steerDeck : ui.steerHint), 5) })
  if (id === 'iskra') timers.push({ left: 0.9, done: () => hint(tr(ui.touchHint), 7, all, players) })
  // The end of the prologue is a little play beside the ride.
  class Gone extends Error {}
  const live = () => {
    if (quit || restart || over) throw new Gone()
  }
  const beside = options
    .beside?.({
      wait: async (seconds) => {
        live()
        await new Promise<void>((done, fail) => timers.push({ left: seconds, done, stop: () => fail(new Gone()) }))
        live()
      },
      say: async (line) => {
        live()
        await say(line)
        live()
      },
    })
    .then(
      () => void (ended = true),
      (e: unknown) => {
        if (e instanceof Gone) return
        // Whatever broke there, the story goes on.
        console.error(e)
        ended = true
      }
    )
  playing(true)
  const finish = new Promise<'won' | 'lost' | 'quit' | 'again'>((done) => {
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(0.1, (now - (before || now)) / 1000)
      before = now
      if (paused) return
      // Whoever leaves has left: no blow and no finish line after that.
      if (!over && (quit || restart)) return done(quit ? 'quit' : 'again')
      // The very first blow of the game comes in slow motion.
      slow = Math.max(0, slow - dt)
      debt = Math.min(6 * pace(), debt + dt * 60 * pace() * (slow ? 0.5 : 1))
      // During the fade at the end the picture stays, but nothing happens any more.
      if (over) return view.draw(dt * 60, look)
      // The rules keep the beat of what is heard, one frame ahead of it, so that
      // a sound that belongs on the beat is still in time for it.
      if (!slow && pace() === 1 && sound.song === leg.song && sound.beat !== undefined) ride.hear(sound.beat + 0.05)
      while (debt >= 1) {
        debt--
        const keys = readKeys(players)
        // Start on a gamepad opens the pause menu from in there.
        if (paused) return
        if (!ride.result || !options.beside) ride.tick(keys, readSteer(players))
        react(ride.drain())
      }
      const due = timers.filter((t) => (t.left -= dt * pace()) <= 0)
      timers = timers.filter((t) => t.left > 0)
      for (const t of due) t.done()
      const alive = ride.heroes.filter((h) => !h.down)
      const volume = alive.length ? Math.max(...alive.map((h) => h.volume)) : 0
      const any = ride.heroes.some((h) => h.solo)
      const first = ride.heroes[0]
      // Under a jammer even a loud rider sounds as if through a wall.
      if (!options.beside) sound.loudness(ride.jammed && !any ? Math.max(6, volume * 0.72 - 6) : volume, any)
      sound.motor(first.v, first.boost || !!first.solo)
      solo ??= document.querySelector('#touch .solo')
      solo?.classList.toggle('ready', first.drive >= 100)
      const grey = (h: Hero) => Math.max(ride.jammed && !h.solo ? 0.3 : 0, (1 - h.volume / 55) * 0.92)
      look = {
        mute: ride.heroes.map((h) => (options.beside ? Math.min(1, ride.t / 500) : grey(h))),
        beat: ride.finale?.man ? 0 : (1 - sound.phase()) ** 3,
      }
      view.draw(dt * 60 * pace() * (ride.finale?.flow ?? 1), look)
      flat.draw(ride, view.marks, dt, { bare: !!options.beside || ride.finale?.kind === 'kai' })
      // The little play decides when its ride is over.
      if (ended) done('won')
      else if (!options.beside && (ride.result === 'lost' || ride.finale?.over)) done(ride.result!)
    }
    raf = requestAnimationFrame(loop)
  })
  if (!options.beside) void sound.play(leg.song as never)
  await wait(0.12)
  void fade(0, 0.5)
  // The road under the wheels is all one hears here.
  sound.air()
  Object.assign(window, { ride, view })
  const end = await finish
  over = true
  tries[id] = (tries[id] ?? 0) + 1
  const sum = (f: 'hurts' | 'perfects' | 'kills') => ride.heroes.reduce((n, h) => n + h[f], 0)
  if (!options.beside)
    pulse('ride', {
      leg: id, level: options.level, players, end, try: tries[id], seconds: (ride.finale?.since ?? ride.t) / 60,
      hurts: sum('hurts'), perfects: sum('perfects'), kills: sum('kills'), solos,
    }) // prettier-ignore
  if (end === 'won') tries[id] = 0
  hint('')
  playing(false)
  pauser()
  window.removeEventListener('keydown', onKey)
  back()
  sound.motor(0, false, false)
  if (end === 'quit' || end === 'again') silence()
  for (const t of timers) t.stop?.()
  // A second try may explain itself again.
  if (end === 'again') for (const s of shown) seen.delete(s)
  if (end === 'lost') {
    silence()
    if (options.first?.down) void say(options.first.down)
    await fade(1, 1.4, '#cfe6ee')
  } else {
    await fade(1, options.beside ? 0.08 : 0.5, options.beside ? '#f4fbff' : '#05020d')
    await chain.then(() => undefined)
  }
  await beside
  if (ride.finale) bars(false)
  cancelAnimationFrame(raf)
  window.removeEventListener('resize', size)
  view.canvas.remove()
  view.dispose()
  flat.dispose()
  Object.assign(window, { ride: undefined, view: undefined })
  root.classList.remove('riding', 'many')
  if (end === 'quit') throw new Quit()
  if (end === 'again') return attempt(id, leg, options, carry, mercy)
  const h = ride.heroes
  const result: RideResult = {
    won: end === 'won',
    seconds: (ride.finale?.since ?? ride.t) / 60,
    perfects: h.reduce((n, o) => n + o.perfects, 0),
    hurts: h.reduce((n, o) => n + o.hurts, 0),
    riders: h.map(({ perfects, kills, hurts }) => ({ perfects, kills, hurts })),
  }
  return {
    result,
    carry: h.map((o) => ({ volume: Math.max(55, o.volume), drive: Math.min(99, o.drive), gas: 100 })),
  }
}
