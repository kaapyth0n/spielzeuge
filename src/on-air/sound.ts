import { VoiceTrack } from '../voice-track'
import type { Lang } from '../languages'
import type { LineId } from './voice-lines'
import { Foley, type Air } from './foley'

// Everything audible. The music is the health of the rider: `mute` 0 is the
// full song, 1 is only the Signal. Songs made of stems can lose and regain
// single tracks while they play.
type Stem = 'band' | 'guitar' | 'voice' | 'night' | 'beat'
type Song = {
  bpm: number
  // Time of the first beat in the file.
  first: number
  stems?: Stem[]
  file?: string
  // Stems start one bar into the file and then repeat this part of it. The
  // unit is a bar. See scripts/on-air-music.py.
  loop?: [number, number]
  // Kept in memory as a whole, so many bars long. Such a song can start at any
  // beat, to the millisecond, see `wind`, and jump on a beat, see `leap`.
  tape?: number
  // The bass alone, as long as the tape to the sample. It stays closed until
  // somebody plays it, see `bass`.
  bass?: string
  // After the last bar comes the first one again.
  round?: boolean
  // Semitones from A, where the notes of the game are written down.
  key?: number
  // Places to jump to, in beats of the file.
  marks?: Record<string, number>
  gain: number
}
// Right after the seam the last notes of the old round still ring.
const SEAM = 0.32
export const songs = {
  // The chorus begins with a pickup, "Stay | on air".
  anthem: { bpm: 121, first: 0, stems: ['band', 'guitar', 'voice'], loop: [9, 49], marks: { verse: 38, chorus: 115 }, gain: 0.9 },
  // The track that was cut out of the anthem, alone.
  drums: { bpm: 121, first: 0, stems: ['beat'], loop: [1, 9], gain: 0.8 },
  base: { bpm: 84.5, first: 0, stems: ['night', 'beat'], loop: [1, 24], gain: 0.76 },
  chase: { bpm: 135.11, first: 0, file: '/on-air/music/chase.mp3', tape: 94, round: true, key: -5, gain: 0.62 },
  // The runner under the bridge stands on these beats, see BPM in side.ts.
  under: { bpm: 106.22, first: 0, file: '/on-air/music/under.mp3', tape: 76, gain: 0.62 },
  kai: { bpm: 140.995, first: 0, file: '/on-air/music/kai.mp3', tape: 110, round: true, key: -5, gain: 0.62 },
  // The fight in the cloakroom, see BPM in brawl.ts. Vega is the bass.
  brawl: { bpm: 109, first: 0, file: '/on-air/music/brawl.mp3', bass: '/on-air/music/brawl-bass.mp3', tape: 76, round: true, gain: 0.66 },
} satisfies Record<string, Song>
export type SongId = keyof typeof songs
export type Fx =
  | 'boost' | 'choke' | 'dodge' | 'perfect' | 'hurt' | 'kill' | 'ram' | 'clank' | 'tell' | 'strike' | 'shot'
  | 'full' | 'solo' | 'soloEnd' | 'note' | 'smash' | 'jump' | 'land' | 'mine' | 'wave' | 'down' | 'back'
  | 'punch' | 'stray' | 'mark' | 'clean' | 'touch' | 'phase' | 'jam' | 'clear' | 'select' | 'move' | 'back-out' | 'step' | 'door' | 'crash' | 'cut' | 'ignite' | 'tick'
  | 'splash' | 'crowd' | 'ring' | 'chord' | 'fluff' | 'stab' | 'final' | 'blast' | 'fall'
  | 'thump' | 'tumble' | 'rack' | 'table' | 'squeak' | 'swish' | 'slap' | 'bell'

// What has a recording, how loud it is and what the synthesizer adds below it.
// Notes stay synthetic: they have to fit the key of the song.
// `node scripts/on-air-hear.mjs <folder>` measures the result.
export const recorded: Partial<Record<Fx, { as?: string; gain: number; thud?: number; plus?: string }>> = {
  boost: { gain: 0.19, plus: 'nitro' },
  choke: { gain: 0.91 },
  dodge: { gain: 0.44 },
  hurt: { gain: 0.81, thud: 0.5 },
  kill: { gain: 0.50, thud: 0.6 },
  ram: { gain: 0.55, thud: 0.3 },
  touch: { as: 'ram', gain: 0.43, thud: 0.3 },
  clank: { gain: 0.65 },
  strike: { gain: 0.55 },
  shot: { gain: 0.39 },
  smash: { gain: 0.70, thud: 0.3 },
  splash: { gain: 0.70, thud: 0.4 },
  crash: { gain: 0.75, thud: 0.8 },
  jump: { gain: 0.22 },
  land: { gain: 0.62, thud: 0.3 },
  wave: { gain: 0.60, thud: 0.8 },
  down: { gain: 0.51 },
  jam: { gain: 0.68 },
  step: { as: 'steps', gain: 0.48 },
  ignite: { gain: 0.55 },
  crowd: { gain: 0.44 },
  thump: { gain: 0.6, thud: 0.34 },
  tumble: { gain: 0.6, thud: 0.3 },
  rack: { gain: 0.6 },
  table: { gain: 0.6 },
  swish: { gain: 0.3 },
}

// Notes and hits stay in the key of the song that is playing.
const scale = [57, 60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84]
// What the notes on the road play, sixteenth by sixteenth.
const riff = [69, 76, 81, 76, 79, 76, 74, 76, 69, 76, 81, 83, 86, 83, 81, 76]
// The chords of a Solo on the road, one for every beat, four bars long.
const solo = [57, 57, 60, 62, 57, 57, 64, 62, 57, 57, 60, 62, 65, 64, 62, 60]
// A sound that comes this much after its beat is still on it, in seconds.
const LATE = 0.035
// Where in the song a sound belongs: so many beats from now, for the ear, or on
// the next sixteenth.
export type When = number | 'next'
// A note of the melody that is written down before its beat comes.
export type Pluck = { open: (exact: boolean) => void; close: () => void }
const hz = (n: number) => 440 * 2 ** ((n - 69) / 12)
const MUTED = 'on-air.mute'

export class Sound {
  ctx?: AudioContext
  muted = false
  private master!: GainNode
  private music!: GainNode
  private tone!: BiquadFilterNode
  private fx!: GainNode
  private speech!: GainNode
  private meter!: AnalyserNode
  private noise!: AudioBuffer
  private signal?: { gain: GainNode; stop: () => void }
  private now?: {
    id: SongId
    // At `started` the tape was at second `from` of the file.
    started: number
    from: number
    stems: Map<string, GainNode>
    sources: { node: AudioBufferSourceNode; edge: GainNode; name: string }[]
    // The jump it is about to make, or has made while the ear is still behind.
    next?: { started: number; from: number }
    loading?: boolean
    // Silence at the start of a decoded file.
    head?: number
    bus: GainNode
    // Where the tape goes in, and the tap of its bass.
    into: AudioNode
    low?: GainNode
    // What the scene asked for, also while the parts are still loading.
    want: Partial<Record<Stem, number>>
  }
  // The game is paused on purpose, so a stray click must not wake the sound.
  private held = false
  private engine?: { osc: OscillatorNode[]; gain: GainNode; filter: BiquadFilterNode; wind: GainNode }
  private foley?: Foley
  private readonly buffers = new Map<string, Promise<AudioBuffer | undefined>>()
  private readonly track = new VoiceTrack('on-air', '5')
  private readonly bytes = new Uint8Array(1024)
  private readonly freq = new Uint8Array(512)
  private step = 0
  private level = 0
  private duck = 1
  // How loud the song stays below a voice.
  under = 0.5
  // Seconds until the sound that is being made should start.
  private after = 0

  constructor() {
    try {
      this.muted = localStorage.getItem(MUTED) === '1'
    } catch {
      // Private mode: the switch works for this visit.
    }
  }

  // Must be called inside a click or key press.
  wake() {
    if (this.ctx) {
      if (this.held) return
      if (this.ctx.state !== 'running') void this.ctx.resume().catch(() => {})
      return
    }
    if (performance.now() < this.broken) return
    try {
      this.build()
    } catch {
      // No sound for now. Captions carry the story, a later touch tries again.
      this.broken = performance.now() + 2000
      const half = this.ctx as AudioContext | undefined
      this.ctx = undefined
      void half?.close?.().catch(() => {})
    }
  }
  private broken = 0
  private build() {
    const Context = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!Context) return
    const ctx = (this.ctx = new Context())
    this.master = ctx.createGain()
    this.master.gain.value = this.muted ? 0 : 1
    const limit = ctx.createDynamicsCompressor()
    limit.threshold.value = -9
    limit.ratio.value = 9
    limit.attack.value = 0.003
    limit.release.value = 0.16
    this.master.connect(limit).connect(ctx.destination)
    this.tone = ctx.createBiquadFilter()
    this.tone.type = 'lowpass'
    this.tone.frequency.value = 20000
    this.music = ctx.createGain()
    this.music.connect(this.tone).connect(this.master)
    this.fx = ctx.createGain()
    this.fx.gain.value = 0.62
    this.fx.connect(this.master)
    this.speech = ctx.createGain()
    this.speech.gain.value = 1.35
    this.speech.connect(this.master)
    const air = ctx.createGain()
    air.connect(this.master)
    this.foley = new Foley(ctx, this.fx, air)
    this.meter = ctx.createAnalyser()
    this.meter.fftSize = 1024
    this.noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
    const d = this.noise.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    void ctx.resume()
    setInterval(() => this.around(), 700)
  }
  toggle(on = !this.muted) {
    this.muted = on
    try {
      localStorage.setItem(MUTED, on ? '1' : '0')
    } catch {
      // See above.
    }
    if (this.ctx) this.master.gain.setTargetAtTime(on ? 0 : 1, this.ctx.currentTime, 0.02)
  }
  suspend() {
    this.held = true
    void this.ctx?.suspend().catch(() => {})
  }
  resume() {
    this.held = false
    void this.ctx?.resume().catch(() => {})
  }

  // --- music --------------------------------------------------------------

  private buffer(url: string) {
    let b = this.buffers.get(url)
    if (!b) {
      const patience = typeof AbortSignal.timeout === 'function' ? { signal: AbortSignal.timeout(20_000) } : {}
      b = fetch(url, patience)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(url))))
        .then((a) => this.ctx!.decodeAudioData(a))
        .catch(() => {
          this.buffers.delete(url)
          return undefined
        })
      this.buffers.set(url, b)
    }
    return b
  }
  // A song in memory. Its bass goes onto a third track of the same tape, so the
  // two can never drift apart, however often the song jumps.
  private reel(song: Song) {
    if (!song.bass) return this.buffer(song.file!)
    let b = this.buffers.get(song.file! + '+')
    if (!b) {
      b = Promise.all([this.buffer(song.file!), this.buffer(song.bass)]).then(([rest, bass]) => {
        this.buffers.delete(song.file!)
        this.buffers.delete(song.bass!)
        if (!rest) this.buffers.delete(song.file! + '+')
        if (!rest || !bass) return rest
        const all = this.ctx!.createBuffer(3, rest.length, rest.sampleRate)
        for (const side of [0, 1]) all.copyToChannel(rest.getChannelData(side), side)
        all.copyToChannel(bass.getChannelData(0).subarray(0, rest.length), 2)
        return all
      })
      this.buffers.set(song.file! + '+', b)
    }
    return b
  }
  async prepare(id: SongId) {
    const song: Song = songs[id]
    if (this.ctx && song.tape) await this.reel(song)
    if (this.ctx && song.stems) await Promise.all(song.stems.map((s) => this.buffer(`/on-air/music/${id}-${s}.mp3`)))
  }
  get song() {
    return this.now?.id
  }
  // Is the song really to be heard, or still loading or blocked?
  get running() {
    return this.ctx?.state === 'running' && !!this.now?.sources.length
  }
  async play(id: SongId, stems?: Partial<Record<Stem, number>>, fade = 0.5) {
    if (!this.ctx) return
    if (this.now?.id === id) {
      if (stems) this.stems(stems)
      if (this.now.sources.length || !(songs[id] as Song).tape) {
        // Parts that did not arrive the first time get another chance.
        return this.fill(this.now, !!stems)
      }
    }
    this.hush(fade)
    const ctx = this.ctx
    const song: Song = songs[id]
    const bus = ctx.createGain()
    bus.gain.value = 0.0001
    bus.connect(this.music)
    const now = (this.now = { id, started: ctx.currentTime, from: 240 / song.bpm, stems: new Map<string, GainNode>(), sources: [], bus, ...this.tap(song, bus), want: { ...stems } } as NonNullable<
      Sound['now']
    >)
    if (song.tape) await this.wind(id, 0)
    else await this.fill(now, !!stems)
    if (this.now === now) bus.gain.setTargetAtTime(song.gain, ctx.currentTime, Math.max(0.01, fade / 3))
  }
  // The way of the tape to the speakers. A third track gets a gate of its own.
  private tap(song: Song, bus: GainNode): { into: AudioNode; low?: GainNode } {
    if (!song.bass) return { into: bus }
    const ctx = this.ctx!
    const into = ctx.createChannelSplitter(3),
      sides = ctx.createChannelMerger(2),
      low = ctx.createGain()
    for (const side of [0, 1]) into.connect(sides, side, side)
    low.gain.value = 0
    into.connect(low, 2)
    sides.connect(bus)
    low.connect(bus)
    return { into, low }
  }
  // Opens the bass of the song on the beat `ahead` beats from now for the ear,
  // and closes it right before the next one. Too late for its start, it opens at
  // once: in this song the kick has the first sixteenth, the bass the other three.
  bass(ahead: number, beats = 1, level = 1.2) {
    const { now, ctx } = this
    if (!now?.low || !ctx) return
    const length = 60 / songs[now.id].bpm
    const at = ctx.currentTime - this.lag
    const from = Math.max(ctx.currentTime, at + ahead * length - 0.012)
    const to = at + (ahead + beats) * length - 0.016
    if (to <= from) return
    const { gain } = now.low
    // Two beats in a row make one long note, without a hole in between.
    gain.cancelScheduledValues(from)
    gain.setTargetAtTime(level, from, 0.004)
    gain.setTargetAtTime(0, to, 0.006)
  }
  // Starts a song that is kept in memory at one of its beats, `after` seconds
  // from now for the ear. Answers false as long as there is nothing to hear.
  async wind(id: SongId, beat: number, after = 0.1): Promise<boolean> {
    if (!this.ctx) return false
    const ctx = this.ctx
    const song: Song = songs[id]
    if (this.now?.id !== id) {
      this.hush(0.2)
      const bus = ctx.createGain()
      bus.gain.value = song.gain
      bus.connect(this.music)
      this.now = { id, started: ctx.currentTime, from: 0, stems: new Map(), sources: [], bus, ...this.tap(song, bus), want: {} }
    }
    const now = this.now
    // Read before the wait: whoever asks last decides where the tape starts.
    const turn = (this.winding = {})
    const due = ctx.currentTime + after
    const buffer = await this.reel(song)
    if (!buffer || this.now !== now || this.winding !== turn) return false
    // Late, because the file had to come first: the tape is that much further on.
    const at = Math.max(ctx.currentTime + 0.01, due - this.lag)
    now.next = undefined
    for (const old of now.sources) {
      old.edge.gain.cancelScheduledValues(ctx.currentTime)
      old.edge.gain.setTargetAtTime(0, ctx.currentTime, 0.03)
      old.node.stop(ctx.currentTime + 0.25)
    }
    const node = ctx.createBufferSource()
    node.buffer = buffer
    const edge = ctx.createGain()
    node.connect(edge).connect(now.into)
    now.started = at
    now.from = (beat * 60) / song.bpm + at - (due - this.lag)
    // Some browsers leave the silence in that every MP3 starts with.
    now.head = buffer.duration > (song.tape! * 240) / song.bpm + 0.012 ? 0.025 : 0
    node.start(at, Math.max(0, now.from + now.head))
    now.sources = [{ node, edge, name: 'tape' }]
    return true
  }
  private winding?: object
  // A jump inside a song in memory, with no gap and no stumble: the groove goes
  // on, only the place in the song is another one. It leaves on beat `at` and
  // goes on at beat `to`, both on the same beat of a bar.
  leap(at: number, to: number): boolean {
    const { now, ctx } = this
    if (!ctx || !now?.sources.length || !(songs[now.id] as Song).tape) return false
    this.settle()
    const length = 60 / songs[now.id].bpm
    // One jump at a time: the last word counts.
    while (now.sources.length > 1) {
      const wrong = now.sources.pop()!
      wrong.edge.gain.cancelScheduledValues(0)
      wrong.edge.gain.setValueAtTime(0, ctx.currentTime)
      wrong.node.stop()
    }
    now.next = undefined
    // The level begins before the song does.
    if (to < 0) {
      at -= to
      to = 0
    }
    let start = now.started + at * length - now.from
    // Too late for this beat, the next one will do.
    while (start < ctx.currentTime + 0.03) {
      start += length
      to++
    }
    const old = now.sources[0]
    const node = ctx.createBufferSource()
    node.buffer = old.node.buffer
    const edge = ctx.createGain()
    node.connect(edge).connect(now.into)
    // The change is over right before the drum, so its attack stays whole.
    const from = to * length + (now.head ?? 0)
    const early = Math.min(0.018, from)
    const { gain } = old.edge
    gain.cancelScheduledValues(0)
    gain.setValueAtTime(1, start - 0.018)
    gain.linearRampToValueAtTime(0, start)
    old.node.stop(start + 0.05)
    edge.gain.setValueAtTime(early ? 0 : 1, 0)
    if (early) {
      edge.gain.setValueAtTime(0, start - early)
      edge.gain.linearRampToValueAtTime(1, start - early / 3)
    }
    node.start(start - early, from - early)
    now.sources.push({ node, edge, name: 'tape' })
    now.next = { started: start, from: to * length }
    return true
  }
  // Is a jump still ahead of the ear?
  get leaping() {
    this.settle()
    return !!this.now?.next
  }
  private settle() {
    const { now, ctx } = this
    if (!now?.next || !ctx || ctx.currentTime - this.lag < now.next.started) return
    Object.assign(now, now.next)
    now.next = undefined
    now.sources = now.sources.slice(-1)
  }
  // Drops a long song from the memory.
  forget(id: SongId) {
    const song: Song = songs[id]
    if (song.tape) for (const key of [song.file!, song.file! + '+']) this.buffers.delete(key)
  }
  // Seconds between the clock of the browser and the ear. A wireless
  // headphone takes much longer than the speaker.
  get lag() {
    const ctx = this.ctx as (AudioContext & { outputLatency?: number }) | undefined
    return Math.min(0.4, ctx?.outputLatency || ctx?.baseLatency || 0)
  }
  // The beat of the song that reaches the ear right now.
  get beat() {
    this.settle()
    const { now, ctx } = this
    if (!now?.sources.length || ctx?.state !== 'running') return undefined
    return (this.place(now, ctx.currentTime - this.lag) * songs[now.id].bpm) / 60
  }
  // Seconds from now until a moment of the song: the sixteenth next to it, so
  // whatever is played stands on the grid. Without a song it is now.
  private due(when?: When) {
    const beat = when === undefined ? undefined : this.beat
    if (beat === undefined) return 0
    const length = 60 / songs[this.now!.id].bpm
    const ahead = when === 'next' ? 0.125 : (when as number)
    let to = Math.round((beat + ahead) * 4) / 4
    const wait = () => (to - beat) * length - this.lag
    while (wait() < -LATE) to += 0.25
    return Math.max(0, wait())
  }
  private turn = 0
  // A thirty-second of the song: the step of every little run of notes.
  private get step32() {
    return 7.5 / (this.now ? songs[this.now.id].bpm : 121)
  }
  // Loads the parts of a song that are not playing yet and starts them in step
  // with the others.
  private async fill(now: NonNullable<Sound['now']>, some: boolean) {
    const song: Song = songs[now.id]
    const missing = (song.stems ?? []).filter((s) => !now.stems.has(s))
    if (now.loading || !missing.length) return
    now.loading = true
    const parts = await Promise.all(missing.map(async (s) => [s, await this.buffer(`/on-air/music/${now.id}-${s}.mp3`)] as const))
    now.loading = false
    if (this.now !== now) return
    const ctx = this.ctx!
    const at = ctx.currentTime + 0.05
    if (!now.sources.length) now.started = at
    for (const [name, buffer] of parts) {
      if (!buffer) continue
      const gain = ctx.createGain()
      gain.gain.value = now.want[name] ?? (some ? 0 : 1)
      gain.connect(now.bus)
      now.stems.set(name, gain)
      this.roll(now, name, buffer, at)
    }
  }
  // Where the tape of a song made of stems is at that moment, in seconds.
  private place(now: NonNullable<Sound['now']>, time: number) {
    const song: Song = songs[now.id]
    const at = now.from + time - now.started
    if (!song.loop) return at
    const [from, to] = song.loop.map((bar) => (bar * 240) / song.bpm + SEAM)
    return at < to ? at : from + ((at - from) % (to - from))
  }
  private roll(now: NonNullable<Sound['now']>, name: string, buffer: AudioBuffer, time: number) {
    const song: Song = songs[now.id]
    const node = this.ctx!.createBufferSource()
    node.buffer = buffer
    node.loop = true
    node.loopStart = (song.loop![0] * 240) / song.bpm + SEAM
    node.loopEnd = (song.loop![1] * 240) / song.bpm + SEAM
    const edge = this.ctx!.createGain()
    node.connect(edge).connect(now.stems.get(name)!)
    node.start(time, this.place(now, time))
    now.sources.push({ node, edge, name })
    return edge
  }
  // Jumps to a marked place of the song, and the levels change with it. The
  // jump waits for the same beat of a bar, or of a longer phrase, so neither
  // the groove nor a sung line is torn apart.
  cue(beat: number, levels: Partial<Record<Stem, number>> = {}, phrase = 4) {
    const { now, ctx } = this
    if (!now || !ctx) return
    const length = 60 / songs[now.id].bpm
    Object.assign(now.want, levels)
    // Still loading: it will start there.
    if (!now.sources.length) return void (now.from = beat * length)
    const soon = ctx.currentTime + 0.08
    const here = this.place(now, soon) / length
    // The song got there by itself.
    if (here >= beat && here < beat + 32) return this.stems(levels)
    const at = soon + ((((beat - here) % phrase) + phrase) % phrase) * length
    const old = now.sources
    now.sources = []
    now.started = at
    now.from = beat * length
    const edge = 0.012
    for (const { node, edge: gain, name } of old) {
      gain.gain.setValueAtTime(1, at - edge)
      gain.gain.linearRampToValueAtTime(0, at + edge)
      node.stop(at + 0.1)
      const next = this.roll(now, name, node.buffer!, at - edge)
      next.gain.setValueAtTime(0, at - edge)
      next.gain.linearRampToValueAtTime(1, at + edge)
      const level = levels[name as Stem]
      if (level !== undefined) now.stems.get(name)!.gain.setTargetAtTime(level, at - edge, 0.02)
    }
  }
  stems(levels: Partial<Record<Stem, number>>, time = 0.4) {
    if (!this.ctx || !this.now) return
    Object.assign(this.now.want, levels)
    for (const [name, gain] of this.now.stems) {
      const v = levels[name as Stem]
      if (v !== undefined) gain.gain.setTargetAtTime(v, this.ctx.currentTime, Math.max(0.005, time / 3))
    }
  }
  hush(fade = 0.5) {
    const old = this.now
    this.now = undefined
    if (!old || !this.ctx) return
    old.bus.gain.cancelScheduledValues(this.ctx.currentTime)
    old.bus.gain.setTargetAtTime(0, this.ctx.currentTime, Math.max(0.004, fade / 4))
    setTimeout(() => {
      for (const s of old.sources) s.node.stop()
      old.bus.disconnect()
    }, fade * 1000 + 120)
  }
  // The song breaks off right on a beat, and what is meant for that beat can
  // still be heard.
  halt(when: When) {
    const { ctx, now } = this
    if (!ctx || !now) return
    const wait = this.due(when)
    now.bus.gain.setTargetAtTime(0, ctx.currentTime + wait, 0.012)
    this.now = undefined
    setTimeout(() => {
      for (const s of now.sources) s.node.stop()
      now.bus.disconnect()
    }, wait * 1000 + 200)
  }
  // Position inside the current beat, 0 right on it.
  phase() {
    const beat = this.beat ?? performance.now() / 500
    return ((beat % 1) + 1) % 1
  }
  // The rider's volume 0–100, the ears of the whole game. While the tape runs
  // back the song goes on behind a wall.
  loudness(volume: number, solo = false, wall = false) {
    if (!this.ctx) return
    const quiet = Math.max(0, Math.min(1, 1 - volume / 100))
    const t = this.ctx.currentTime
    const deep = quiet < 0.25 ? 0 : (quiet - 0.25) / 0.75
    this.tone.frequency.setTargetAtTime(20000 * (320 / 20000) ** Math.max(deep ** 0.8, wall ? 0.9 : 0), t, wall ? 0.03 : 0.08)
    this.music.gain.setTargetAtTime((solo ? 1.18 : 1) * this.duck * (1 - 0.62 * deep), t, 0.12)
    this.whisper(deep > 0.05 ? deep : 0)
  }

  // A song without an end jumps to its first bar in time.
  private around() {
    const { now } = this
    const song = now && (songs[now.id] as Song)
    if (!song?.round || now!.next || !now!.sources.length) return
    const end = song.tape! * 4
    if ((this.beat ?? 0) > end - 6) this.leap(end, 0)
  }

  // The Signal: a perfectly smooth chord and somebody else's calm breath.
  whisper(amount: number) {
    try {
      this.breathe(amount)
    } catch {
      // The silence is just as frightening.
    }
  }
  private breathe(amount: number) {
    if (!this.ctx) return
    const ctx = this.ctx
    if (!this.signal) {
      if (!amount) return
      const gain = ctx.createGain()
      gain.gain.value = 0
      gain.connect(this.master)
      const osc = [196, 246.94, 293.66, 392.2].map((f, i) => {
        const o = ctx.createOscillator()
        o.frequency.value = f + i * 0.4
        const g = ctx.createGain()
        g.gain.value = 0.1
        o.connect(g).connect(gain)
        o.start()
        return o
      })
      const hiss = ctx.createBufferSource()
      hiss.buffer = this.noise
      hiss.loop = true
      const f = ctx.createBiquadFilter()
      f.type = 'bandpass'
      f.frequency.value = 2400
      f.Q.value = 0.8
      const breath = ctx.createGain()
      breath.gain.value = 0.045
      const lfo = ctx.createOscillator()
      lfo.frequency.value = 0.24
      const depth = ctx.createGain()
      depth.gain.value = 0.036
      lfo.connect(depth).connect(breath.gain)
      hiss.connect(f).connect(breath).connect(gain)
      hiss.start()
      lfo.start()
      this.signal = {
        gain,
        stop: () => {
          for (const o of [...osc, lfo, hiss]) o.stop()
          gain.disconnect()
        },
      }
    }
    this.signal.gain.gain.setTargetAtTime(amount * 0.42, ctx.currentTime, 0.25)
    if (!amount) {
      const old = this.signal
      this.signal = undefined
      setTimeout(() => old.stop(), 1600)
    }
  }

  // --- voices -------------------------------------------------------------

  ready(lang: Lang, ...ids: LineId[]) {
    if (this.ctx) this.track.prepare(this.ctx, lang, ...ids)
  }
  // Resolves when the line is over. Without sound it lasts as long as the
  // caption needs to be read.
  say(id: LineId, lang: Lang, text: string, radio = false): Promise<void> {
    return new Promise((done) => {
      // Counts down only while the game is not paused.
      const after = (ms: number, run: () => void) => {
        const timer = setInterval(() => {
          if (this.held || (ms -= 50) > 0) return
          clearInterval(timer)
          run()
        }, 50)
        return () => clearInterval(timer)
      }
      const silent = () => {
        this.duck = 1
        this.setDuck()
        const stop = after(900 + text.length * 55, done)
        this.cancel = () => {
          stop()
          done()
        }
      }
      this.cancel()
      let over = false
      const finish = () => {
        if (over) return
        over = true
        late()
        this.duck = 1
        this.setDuck()
        done()
      }
      let late = () => {}
      if (!this.ctx || (this.ctx.state !== 'running' && !this.held)) return silent()
      // A call or a locked screen can stop the voice without a word. The story
      // goes on when the line should long be over.
      late = after(5000 + text.length * 130, () => {
        this.track.stop()
        finish()
      })
      this.duck = this.under
      this.setDuck()
      this.cancel = () => {
        this.track.stop()
        finish()
      }
      const start = () => void this.track.play(id, lang, this.speech, {
        fallback: () => {
          if (over) return
          // Loaded during a pause: it speaks when the game goes on.
          if (this.held) return void after(1, () => !over && start())
          over = true
          late()
          silent()
        },
        loadTimeoutMs: 2500,
        connect: (source, gain) => {
          source.connect(this.meter)
          if (!radio) return void source.connect(gain)
          // A helmet radio: narrow, a little crushed, close to the ear.
          const a = this.ctx!.createBiquadFilter()
          a.type = 'highpass'
          a.frequency.value = 380
          const b = this.ctx!.createBiquadFilter()
          b.type = 'peaking'
          b.frequency.value = 1900
          b.gain.value = 5
          const c = this.ctx!.createBiquadFilter()
          c.type = 'lowpass'
          c.frequency.value = 4300
          source.connect(a).connect(b).connect(c).connect(gain)
        },
        onEnd: finish,
      })
      start()
    })
  }
  private cancel: () => void = () => {}
  // Cut the current line short, e.g. when the player presses on.
  skip() {
    this.cancel()
    this.cancel = () => {}
  }
  private setDuck() {
    if (this.ctx) this.music.gain.setTargetAtTime(this.duck, this.ctx.currentTime, 0.1)
  }
  // Mouth for the drawn faces: 0 closed, 1 slightly open, 2 "ah", 3 "oh", 4 "ee".
  mouth() {
    if (!this.ctx) return 0
    this.meter.getByteTimeDomainData(this.bytes)
    let sum = 0
    for (const v of this.bytes) sum += (v - 128) ** 2
    const loud = Math.sqrt(sum / this.bytes.length) / 128
    this.level = Math.max(loud, this.level * 0.72)
    if (this.level < 0.018) return 0
    if (this.level < 0.05) return 1
    this.meter.getByteFrequencyData(this.freq)
    let lowest = 0,
      top = 0
    for (let i = 4; i < 18; i++) lowest += this.freq[i]
    for (let i = 36; i < 78; i++) top += this.freq[i]
    const bright = top / 42 / Math.max(1, lowest / 14)
    if (bright > 0.72) return 4
    return this.level > 0.12 || bright > 0.5 ? 2 : 3
  }

  // --- effects ------------------------------------------------------------

  private out(gain: number, pan = 0) {
    const g = this.ctx!.createGain()
    g.gain.value = gain
    if (pan && "createStereoPanner" in this.ctx!) {
      const p = this.ctx!.createStereoPanner()
      p.pan.value = Math.max(-1, Math.min(1, pan))
      g.connect(p).connect(this.fx)
    } else g.connect(this.fx)
    return g
  }
  private osc(type: OscillatorType, from: number, to: number, time: number, gain: number, pan = 0, delay = 0) {
    const ctx = this.ctx!
    const t = ctx.currentTime + this.after + delay
    const o = ctx.createOscillator()
    o.type = type
    o.frequency.setValueAtTime(from, t)
    o.frequency.exponentialRampToValueAtTime(Math.max(10, to), t + time)
    const g = this.out(0, pan)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(gain, t + 0.006)
    g.gain.exponentialRampToValueAtTime(0.0008, t + time)
    o.connect(g)
    o.start(t)
    o.stop(t + time + 0.03)
  }
  private hiss(from: number, to: number, time: number, gain: number, q = 0.7, pan = 0, delay = 0, type: BiquadFilterType = 'bandpass') {
    const ctx = this.ctx!
    const t = ctx.currentTime + this.after + delay
    const n = ctx.createBufferSource()
    n.buffer = this.noise
    n.loop = true
    const f = ctx.createBiquadFilter()
    f.type = type
    f.Q.value = q
    f.frequency.setValueAtTime(from, t)
    f.frequency.exponentialRampToValueAtTime(to, t + time)
    const g = this.out(0, pan)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(gain, t + 0.008)
    g.gain.exponentialRampToValueAtTime(0.0008, t + time)
    n.connect(f).connect(g)
    n.start(t, Math.random())
    n.stop(t + time + 0.03)
  }
  // A distorted guitar: all strings into one overdriven amplifier. The chord
  // stands until the next one, so chords on every beat make one long solo.
  private strum(strings: number[], time: number) {
    const ctx = this.ctx!
    const t = ctx.currentTime + this.after
    if (!this.amp) {
      this.amp = new Float32Array(257)
      for (let i = 0; i < 257; i++) this.amp[i] = Math.tanh(((i - 128) / 128) * 3.2)
    }
    const drive = ctx.createWaveShaper()
    drive.curve = this.amp
    const box = ctx.createBiquadFilter()
    box.type = 'lowpass'
    box.frequency.setValueAtTime(5200, t)
    box.frequency.exponentialRampToValueAtTime(2300, t + time)
    const g = this.out(0, 0)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.32, t + 0.006)
    g.gain.exponentialRampToValueAtTime(0.2, t + time * 0.8)
    g.gain.exponentialRampToValueAtTime(0.0008, t + time)
    drive.connect(box).connect(g)
    for (const [i, f] of strings.entries())
      for (const d of [0.997, 1.004]) {
        const o = ctx.createOscillator()
        const v = ctx.createGain()
        v.gain.value = [0.2, 0.17, 0.14, 0.07, 0.06][i] ?? 0.05
        o.type = 'sawtooth'
        // The pick bends the strings a little.
        o.frequency.setValueAtTime(f * d * 0.985, t)
        o.frequency.exponentialRampToValueAtTime(f * d, t + 0.05)
        o.connect(v).connect(drive)
        o.start(t)
        o.stop(t + time + 0.03)
      }
  }
  private amp?: Float32Array<ArrayBuffer>
  private thud(gain: number, pan = 0) {
    this.osc('sine', 150, 38, 0.34, gain, pan)
    this.hiss(900, 120, 0.22, gain * 0.7, 0.6, pan, 0, 'lowpass')
  }
  // A sound that fails must never stop the game. With `when` it waits for its
  // place in the song.
  hit(name: Fx, pan = 0, power = 1, when?: When) {
    this.later(when, () => this.strike(name, pan, power))
  }
  private later(when: When | undefined, make: () => void) {
    try {
      this.after = this.due(when)
      make()
    } catch {
      // Silence, then.
    }
    this.after = 0
  }
  private strike(name: Fx, pan: number, power: number) {
    if (!this.ctx || this.ctx.state !== 'running') return
    const real = recorded[name]
    if (real && this.foley?.blow(real.as ?? name, real.gain * power, pan, this.after)) {
      if (real.plus) this.foley.blow(real.plus, real.gain * 0.6, pan, this.after)
      if (real.thud) this.osc('sine', 150, 38, 0.34, real.thud * power, pan)
      return
    }
    const o = this.osc.bind(this),
      n = this.hiss.bind(this)
    const key = (this.now && (songs[this.now.id] as Song).key) || 0
    const run = this.step32
    if (name === 'boost') {
      n(300, 3200, 0.55, 0.3, 0.8)
      o('sawtooth', 70, 210, 0.5, 0.16)
    } else if (name === 'choke') for (const d of [0, 0.12, 0.23]) n(600, 180, 0.09, 0.4, 2, 0, d)
    else if (name === 'dodge') n(700, 3800, 0.2, 0.26, 1.2, pan)
    else if (name === 'perfect') {
      // The accent of every good move. A rising fifth from the song's scale.
      this.turn = (this.turn + 1) % 4
      const root = [69, 72, 74, 76][this.turn] + key
      for (const [i, k] of [0, 7, 12, 19].entries()) o('triangle', hz(root + k), hz(root + k), 0.62 - i * 0.07, 0.24, pan * 0.5, i * 0.022)
      n(6200, 1400, 0.5, 0.2, 0.5, pan)
      o('sine', 90, 42, 0.4, 0.5)
    } else if (name === 'hurt') {
      this.thud(0.95, pan)
      n(2600, 500, 0.4, 0.42, 3)
      for (const d of [0.05, 0.11, 0.2]) n(1800, 1700, 0.035, 0.42, 6, 0, d)
    } else if (name === 'kill') {
      this.thud(1, pan)
      n(1600, 70, 0.9, 0.85, 0.4, pan, 0.02, 'lowpass')
      for (let i = 0; i < 5; i++) o('square', 900 + Math.random() * 1900, 500, 0.09, 0.05, pan, 0.05 + Math.random() * 0.3)
    } else if (name === 'smash' || name === 'crash' || name === 'splash') {
      this.thud(name === 'crash' ? 1.2 : 0.8, pan)
      n(3800, 260, name === 'crash' ? 1.6 : 0.5, 0.65, 0.5, pan)
    } else if (name === 'ram' || name === 'touch') {
      this.thud(0.75 * power, pan)
      o('square', 340, 90, 0.13, 0.16, pan)
    } else if (name === 'clank') for (const f of [830, 1240, 2090]) o('square', f, f * 0.96, 0.11, 0.06, pan)
    else if (name === 'tell') {
      // The warning is a sound first, and it counts in: a note where it begins,
      // a higher one half way. The dodge is the third. `power` is its length in
      // beats.
      const half = (this.step32 * 8 * power) / 2
      for (const [i, k] of [76, 83].entries())
        for (const [j, gain] of [0.13, 0.07].entries()) o('square', hz(k + key), hz(k + key), 0.1, gain, pan, i * half + j * run * 2)
    } else if (name === 'strike') n(2200, 420, 0.17, 0.5, 1.4, pan)
    else if (name === 'shot') {
      o('sawtooth', 1900, 90, 0.26, 0.3, pan)
      n(5200, 900, 0.22, 0.3, 0.8, pan)
    } else if (name === 'full') for (const [i, k] of [0, 4, 5, 7].entries()) o('sawtooth', hz(scale[k] + key), hz(scale[k] + key), 0.24, 0.11, 0, i * run)
    else if (name === 'solo') {
      n(200, 8200, 0.9, 0.42, 0.6)
      for (const [i, k] of [57, 64, 69, 76, 81].entries()) o('sawtooth', hz(k + key) * 0.94, hz(k + key), 0.95, 0.12, (i - 2) * 0.3)
      this.thud(1)
    } else if (name === 'soloEnd') n(4200, 260, 0.6, 0.2, 0.7)
    else if (name === 'note') {
      // Row after row the notes on the road play the same line. Which note it
      // is depends on the place in the bar, so it always fits.
      const place = this.beat === undefined ? this.step + 1 : Math.round((this.beat + (this.after + this.lag) / (run * 8)) * 4)
      if (place === this.step) return
      this.step = place
      const f = hz(riff[((place % riff.length) + riff.length) % riff.length] + key)
      o('triangle', f * 2, f * 2, 0.24, 0.27, pan)
      o('sawtooth', f, f, 0.16, 0.1, pan)
    } else if (name === 'chord') {
      // One beat of the Solo: a power chord with all the strings open. `power`
      // is the beat, so that sixteen of them in a row are a real solo.
      const f = hz(solo[((power % solo.length) + solo.length) % solo.length] + key)
      this.strum([1, 1.498, 2, 2.997, 4].map((k) => f * k), run * 7.4)
      n(2600, 900, 0.07, 0.3, 1.2, pan)
      o('sine', 120, 46, 0.22, 0.42)
    } else if (name === 'final') {
      // The last blow: the air goes out of the world for a moment.
      this.thud(1.3, pan)
      n(6400, 180, 0.9, 0.6, 0.5, pan)
      o('sine', 74, 31, 1.1, 0.7)
    } else if (name === 'blast') {
      // A loudspeaker bursts on the beat, one step higher every time.
      this.foley?.blow('smash', 0.5, pan, this.after)
      const f = hz([57, 60, 62, 64, 65, 67][Math.min(5, power - 1)] + key)
      this.strum([1, 1.498, 2, 2.997].map((k) => f * k), run * 6)
    } else if (name === 'fall') {
      // The last chord of the song, and it is allowed to ring.
      this.foley?.blow('crash', 0.8, pan, this.after)
      this.thud(1.4, pan)
      const f = hz(45 + key)
      this.strum([1, 1.498, 2, 2.997, 4].map((k) => f * k), 3.4)
    } else if (name === 'stab') {
      // Under a hit on the road: its place in the song.
      const f = hz(57 + key)
      for (const [i, k] of [2, 3, 4].entries()) o('sawtooth', f * k, f * k, 0.26 - i * 0.03, 0.26, pan * 0.6)
    } else if (name === 'fluff') {
      n(320, 140, 0.09, 0.5, 1.6, pan, 0, 'lowpass')
      o('square', 92, 70, 0.07, 0.09)
    } else if (name === 'ring') {
      // Up through the ring in thirty-seconds of the song.
      for (const [i, k] of [57, 64, 69, 72, 76, 81, 84, 88].entries()) {
        o('triangle', hz(k + key), hz(k + key), 0.34, 0.25, (i - 3.5) * 0.16, i * run)
        o('sawtooth', hz(k + key) * 2, hz(k + key) * 2, 0.12, 0.028, (i - 3.5) * 0.16, i * run)
      }
      n(500, 7600, run * 9, 0.3, 0.7)
    } else if (name === 'jump') n(420, 2600, 0.7, 0.28, 0.9)
    else if (name === 'land') this.thud(0.66 * power)
    else if (name === 'punch') {
      this.thud(0.55, pan)
      n(2600, 180, 0.24, 0.4, 0.6, pan, 0, 'lowpass')
    } else if (name === 'stray') {
      // No note, only the string that was damped.
      n(320, 140, 0.09, 0.5, 1.6, pan, 0, 'lowpass')
      o('square', 92, 70, 0.07, 0.09)
    } else if (name === 'mark') for (const [i, k] of [76, 81].entries()) o('triangle', hz(k), hz(k), 0.3, 0.13, 0, i * run * 2)
    else if (name === 'clean') for (const [i, k] of [69, 73, 76, 81, 85].entries()) o('triangle', hz(k), hz(k), 0.7, 0.2, 0, i * run)
    else if (name === 'jam') {
      // Somebody turns a big switch and the air goes flat.
      n(4200, 500, 0.9, 0.34, 1.4)
      o('sine', 392, 196, 0.8, 0.22)
      for (const d of [0.1, 0.34, 0.58]) o('square', 1900, 1900, 0.06, 0.05, pan, d)
    } else if (name === 'clear') {
      n(400, 7000, 0.5, 0.3, 0.8)
      for (const [i, k] of [57, 64, 69, 76].entries()) o('sawtooth', hz(k + key), hz(k + key), 0.5, 0.11, 0, i * run)
    } else if (name === 'mine') o('square', 1250, 1250, 0.07, 0.9, pan)
    else if (name === 'wave') {
      this.osc('sine', 210, 44, 0.5, 1, 0)
      n(1900, 200, 0.28, 0.6, 0.5)
    } else if (name === 'down') {
      o('sawtooth', 320, 34, 1.5, 0.3)
      n(3000, 90, 1.4, 0.3, 0.6)
    } else if (name === 'cut') {
      // Tape running out: everything drops within half a second.
      o('sawtooth', 420, 24, 0.6, 0.4)
      n(7000, 160, 0.5, 0.4, 0.5)
    } else if (name === 'phase') {
      this.thud(1)
      o('sawtooth', 110, 440, 0.7, 0.24)
    } else if (name === 'back') o('triangle', 330, 660, 0.3, 0.2)
    else if (name === 'select') {
      o('square', hz(69), hz(69), 0.06, 0.09)
      o('square', hz(76), hz(76), 0.13, 0.09, 0, 0.055)
    } else if (name === 'move') o('square', hz(64), hz(64), 0.045, 0.05)
    else if (name === 'back-out') o('square', hz(64), hz(57), 0.1, 0.07)
    else if (name === 'tick') o('square', 1700, 1500, 0.02, 0.05)
    else if (name === 'thump') {
      this.thud(0.7 * power, pan)
      n(1500, 200, 0.12, 0.5 * power, 0.7, pan, 0, 'lowpass')
    } else if (name === 'tumble') {
      this.thud(0.8 * power, pan)
      n(500, 90, 0.3, 0.5, 0.6, pan, 0.05, 'lowpass')
    } else if (name === 'rack' || name === 'table') {
      this.thud(0.8, pan)
      for (let i = 0; i < 9; i++) o('square', 1200 + Math.random() * 2600, 900, 0.07, 0.05, pan, 0.03 + Math.random() * 0.45)
    } else if (name === 'squeak') o('sine', 720, 1250, 0.16, 0.12, pan)
    else if (name === 'swish') n(500, 3200, 0.12, 0.22 * power, 1.1, pan)
    else if (name === 'slap') {
      // The string of a bass, pulled and let go against the neck.
      const f = hz([45, 57, 52, 55][Math.floor(power) % 4] + key)
      o('sawtooth', f * 2, f * 2, 0.2, 0.3, pan)
      o('square', f * 4, f * 4, 0.07, 0.16, pan)
      n(3800, 1500, 0.035, 0.6, 1.6, pan)
    } else if (name === 'bell') for (const [i, k] of [1, 2.76, 5.4].entries()) o('sine', 1975 * k, 1975 * k, 1.1 - i * 0.3, 0.16 - i * 0.05, pan)
    else if (name === 'step') n(420 + Math.random() * 160, 160, 0.07, 0.17, 1.2, pan, 0, 'lowpass')
    else if (name === 'door') {
      this.thud(0.34)
      n(1300, 500, 0.2, 0.12, 2)
    } else if (name === 'ignite') {
      for (let i = 0; i < 5; i++) o('sawtooth', 62, 48, 0.09, 0.26, 0, i * 0.115)
      o('sawtooth', 50, 165, 0.9, 0.34, 0, 0.6)
      n(240, 1100, 0.9, 0.36, 0.8, 0, 0.6)
    }
  }

  // The tape runs back in sixteenths of the song and snaps in on the beat where
  // it goes on, so many beats from now.
  rewind(beats: number) {
    this.later(undefined, () => {
      if (this.ctx?.state !== 'running') return
      const end = this.beat === undefined ? 0.7 : this.due(beats)
      const step = this.step32 * 2
      this.osc('sawtooth', 300, 40, 0.16, 0.2)
      for (let t = end - step, i = 0; t > 0.06; t -= step, i++) {
        this.osc('triangle', 2100 - i * 170, 2900 - i * 190, step * 0.6, 0.11, 0, t)
        this.hiss(5200, 2600, step * 0.5, 0.16, 1.4, 0, t)
      }
      this.osc('square', 1500, 1200, 0.03, 0.12, 0, end)
      this.osc('sine', 150, 48, 0.2, 0.4, 0, end)
    })
  }

  // The melody that the rider plays herself. Every move has its own voice.
  //
  // The note is written down before its beat comes. Quiet, it shows where the
  // beat is. The press of the rider only opens it: pressed too early it waits for
  // the beat, too late it swells up inside the note, and the attack is on the
  // grid either way. A note nobody answers stays a shadow.
  pluck(note: number, move: string, when: number): Pluck | undefined {
    const { ctx } = this
    if (!ctx || this.beat === undefined) return undefined
    try {
      const t = ctx.currentTime + this.due(when)
      const f = hz(note)
      const gate = (level: number) => {
        const g = ctx.createGain()
        g.gain.value = level
        g.connect(this.fx)
        return g
      }
      const guide = gate(1),
        voice = gate(0)
      const reed = (type: OscillatorType, from: number, to: number, stay: number, time: number, gain: number, into: AudioNode, delay = 0) => {
        const o = ctx.createOscillator()
        const at = t + delay
        o.type = type
        o.frequency.setValueAtTime(from, at)
        if (to !== from) o.frequency.exponentialRampToValueAtTime(to, at + 0.12)
        const g = ctx.createGain()
        g.gain.setValueAtTime(0.0001, at)
        g.gain.exponentialRampToValueAtTime(gain, at + 0.005)
        g.gain.setValueAtTime(gain, at + stay)
        g.gain.exponentialRampToValueAtTime(0.0008, at + time)
        o.connect(g).connect(into)
        o.start(at)
        o.stop(at + time + 0.02)
      }
      reed('triangle', f, f, 0.02, 0.2, 0.085, guide)
      if (move === 'kick') {
        for (const [k, gain] of [[0.5, 0.2], [0.749, 0.13], [1, 0.15]]) reed('sawtooth', f * k, f * k, 0.12, 0.36, gain, voice) // prettier-ignore
        reed('triangle', f, f, 0.12, 0.4, 0.2, voice)
      } else if (move === 'slide') {
        reed('sawtooth', f * 1.5, f, 0.14, 0.4, 0.17, voice)
        reed('triangle', f * 1.5, f, 0.14, 0.46, 0.24, voice)
      } else if (move === 'ramp') {
        for (const [i, k] of [1, 1.5, 2].entries()) reed('triangle', f * k, f * k, 0.14, 0.46, 0.22 - i * 0.04, voice)
      } else {
        reed('triangle', f, f, 0.14, 0.46, 0.34, voice)
        reed('square', f * 2, f * 2, 0.04, 0.16, 0.06, voice)
      }
      return {
        open: (exact) => {
          const now = ctx.currentTime
          if (now < t) voice.gain.setValueAtTime(1, now)
          else voice.gain.setTargetAtTime(1, now, 0.006)
          if (exact) {
            // Too late for the beat, the sparkle answers on the next sixteenth.
            const step = this.step32 * 2
            this.after = t + Math.max(0, Math.ceil((now - t) / step - 0.2)) * step - now
            for (const [i, k] of [2, 3, 4].entries()) this.osc('sine', f * k, f * k, 0.5 - i * 0.09, 0.09 - i * 0.02, 0.2 * i)
            this.after = 0
          }
        },
        close: () => {
          for (const g of [guide, voice]) g.gain.setTargetAtTime(0, ctx.currentTime, 0.008)
        },
      }
    } catch {
      return undefined
    }
  }
  tune(note: number, move: string, exact = false, when?: When) {
    if (!this.ctx || this.ctx.state !== 'running') return
    this.later(when, () => {
      const o = this.osc.bind(this)
      const f = hz(note)
      if (move === 'kick') {
        for (const [k, gain] of [[0.5, 0.2], [0.749, 0.13], [1, 0.15]]) o('sawtooth', f * k, f * k, 0.3, gain) // prettier-ignore
        o('triangle', f, f, 0.36, 0.2)
      } else if (move === 'slide') {
        o('sawtooth', f * 1.5, f, 0.34, 0.17)
        o('triangle', f * 1.5, f, 0.42, 0.24)
      } else if (move === 'ramp') {
        for (const [i, k] of [1, 1.5, 2, 3].entries()) o('triangle', f * k, f * k, 0.4, 0.22 - i * 0.03, 0, i * 0.045)
      } else if (move === 'solo') {
        for (const [k, gain] of [[1, 0.17], [1.498, 0.1], [2, 0.09]]) o('sawtooth', f * k * 0.97, f * k, 0.34, gain) // prettier-ignore
      } else {
        o('triangle', f, f, 0.42, 0.34)
        o('square', f * 2, f * 2, 0.12, 0.06)
      }
      if (exact) for (const [i, k] of [2, 3, 4].entries()) o('sine', f * k, f * k, 0.5 - i * 0.09, 0.09 - i * 0.02, 0.2 * i)
    })
  }
  // The note of the rail lasts as long as she holds on.
  private string?: (at: number) => void
  hold(note?: number, when?: When) {
    const t = (this.ctx?.currentTime ?? 0) + this.due(when)
    this.string?.(t)
    this.string = undefined
    if (note === undefined || !this.ctx || this.ctx.state !== 'running') return
    try {
      const ctx = this.ctx
      const out = this.out(0)
      const tone = ctx.createBiquadFilter()
      tone.type = 'lowpass'
      tone.frequency.setValueAtTime(700, t)
      tone.frequency.linearRampToValueAtTime(3400, t + 1.4)
      tone.connect(out)
      out.gain.setValueAtTime(0.0001, t)
      out.gain.exponentialRampToValueAtTime(0.2, t + 0.03)
      const shake = ctx.createOscillator()
      shake.frequency.value = 5.6
      const depth = ctx.createGain()
      depth.gain.setValueAtTime(0, t)
      depth.gain.linearRampToValueAtTime(14, t + 0.7)
      shake.connect(depth)
      const all: OscillatorNode[] = [shake]
      for (const [k, cents] of [[1, -6], [1, 7], [2, 0]]) { // prettier-ignore
        const o = ctx.createOscillator()
        o.type = 'sawtooth'
        o.frequency.value = hz(note) * k
        o.detune.value = cents
        depth.connect(o.detune)
        o.connect(tone)
        all.push(o)
      }
      for (const o of all) o.start(t)
      this.string = (end) => {
        // Let go before it even began.
        if (end <= t) out.gain.cancelScheduledValues(0)
        out.gain.setTargetAtTime(0, end, 0.03)
        for (const o of all) o.stop(Math.max(end, t) + 0.4)
      }
    } catch {
      // A silent rail.
    }
  }

  // The air of a place: rain, a neon sign, water under the bridge.
  air(name?: Air) {
    this.foley?.breathe(name)
  }

  // The motorcycle. One call per frame, silence stops it.
  motor(speed: number, boost: boolean, on = true) {
    if (!this.ctx) return
    const ctx = this.ctx
    // Five gears make the pitch climb and fall back.
    const g = Math.min(4.99, Math.max(0, speed * 3.2))
    const pitch = 46 + 9 * Math.floor(g) + 34 * (g % 1) + (boost ? 26 : 0)
    if (!this.engine && this.foley?.motor(on ? { pitch, speed, boost } : undefined)) return
    if (!on) {
      if (this.engine) {
        const e = this.engine
        this.engine = undefined
        e.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.08)
        e.wind.gain.setTargetAtTime(0, ctx.currentTime, 0.08)
        setTimeout(() => {
          for (const o of e.osc) o.stop()
        }, 500)
      }
      return
    }
    if (!this.engine) {
      const gain = ctx.createGain(),
        filter = ctx.createBiquadFilter(),
        wind = ctx.createGain()
      gain.gain.value = 0
      wind.gain.value = 0
      filter.type = 'lowpass'
      filter.Q.value = 2
      const osc = [1, 1.498, 2.02].map((k, i) => {
        const o = ctx.createOscillator()
        o.type = i === 1 ? 'square' : 'sawtooth'
        o.frequency.value = 50 * k
        const g = ctx.createGain()
        g.gain.value = [0.5, 0.17, 0.3][i]
        o.connect(g).connect(filter)
        o.start()
        return o
      })
      filter.connect(gain).connect(this.fx)
      const air = ctx.createBufferSource()
      air.buffer = this.noise
      air.loop = true
      const f = ctx.createBiquadFilter()
      f.type = 'bandpass'
      f.frequency.value = 900
      f.Q.value = 0.4
      air.connect(f).connect(wind).connect(this.fx)
      air.start()
      this.engine = { osc: [...osc, air as unknown as OscillatorNode], gain, filter, wind }
    }
    const { osc, gain, filter, wind } = this.engine
    const t = ctx.currentTime
    for (const [i, k] of [1, 1.498, 2.02].entries()) osc[i].frequency.setTargetAtTime(pitch * k, t, 0.05)
    filter.frequency.setTargetAtTime(330 + 700 * speed + (boost ? 900 : 0), t, 0.08)
    gain.gain.setTargetAtTime(boost ? 0.17 : 0.1, t, 0.07)
    wind.gain.setTargetAtTime(0.045 * speed * speed + (boost ? 0.05 : 0), t, 0.1)
  }
}
export const sound = new Sound()
