// Offline Web Audio render. No OS audio devices or realtime scheduling.
import { FirstLightAudio } from '../../src/dead-air/first-light-audio'
import { FilmSound } from '../../src/dead-air/cut-foley'
import { impulse } from '../../src/dead-air/line-foley'
import { drumKit, play, bus, tone } from '../../src/dead-air/synth'
import { MotorMix } from '../../src/dead-air/race-motor'
import { races } from '../../src/dead-air/races'
import { line, drop, cast, shots, flood, seconds, quiet } from './edit.mjs'

const hz = 48000
const cue = (name) => shots.find((c) => c.id === name)
const at = (name) => cue(name).from / 60
const gain = (db) => 10 ** (db / 20)
function automate(param, points) {
  for (const [t, value] of points) param.linearRampToValueAtTime(value, t)
}

export async function soundtrack(keys) {
  const ctx = new OfflineAudioContext(2, hz * seconds, hz)
  const out = ctx.destination
  const master = bus(out, 1)
  master.gain.setValueAtTime(1, seconds - 0.29)
  master.gain.linearRampToValueAtTime(0, seconds - 0.046)
  const library = new Map()
  async function load(name) {
    const raw = name.startsWith('/__music/')
    const res = await fetch(name)
    if (!res.ok) throw Error('Missing audio ' + name)
    const bytes = await res.arrayBuffer()
    if (!raw) library.set(name, await ctx.decodeAudioData(bytes))
    else {
      const data = new Float32Array(bytes)
      const pcm = ctx.createBuffer(2, data.length / 2, hz)
      for (let ear = 0; ear < 2; ear++) {
        const channel = pcm.getChannelData(ear)
        for (let i = 0; i < channel.length; i++) channel[i] = data[i * 2 + ear]
      }
      library.set(name, pcm)
    }
  }
  const voice = (id) => '/dead-air/voices/ru/' + id + '.mp3'
  const foley = (id) => '/dead-air/foley/' + id + '.mp3'
  const fx = ['splash', 'slipstream', 'knockout', 'catapult', 'reactor', 'rupture', 'brace', 'crowd']
  await Promise.all(
    [...Object.keys(line).map(voice), ...fx.map(foley), '/__music/platform', '/__music/redline', '/__music/end'].map(
      load
    )
  )
  function bank(points) {
    const channel = bus(master, 0)
    automate(
      channel.gain,
      points.map(([t, d]) => [t, gain(d)])
    )
    return channel
  }
  function filter(out, type, frequency) {
    const node = ctx.createBiquadFilter()
    node.type = type
    node.frequency.value = frequency
    node.Q.value = 0.67
    node.connect(out)
    return node
  }
  const late = filter(master, 'lowpass', 2860)
  function echo(src, amount, delay, pan) {
    const tail = ctx.createDelay(1)
    tail.delayTime.value = delay
    src.connect(tail).connect(bus(late, amount, pan))
  }

  for (const [id, t] of Object.entries(line)) {
    const take = library.get(voice(id))
    if (t + take.duration > Math.min(...Object.values(line).filter((v) => v > t), at('signoff')))
      throw Error('Dialogue cut off: ' + id)
    const actor = bus(master, id === 'window' ? 1.09 : 1)
    echo(actor, 0.082, 0.062, -0.36)
    echo(actor, 0.051, 0.098, 0.49)
    const mic = filter(actor, 'highpass', id === 'window' ? 162 : 82)
    play(id === 'window' ? filter(mic, 'lowpass', 7700) : mic, take, t, 1)
  }

  const turn = drop / 60,
    hush = at('radio')
  const platform = bank([
    [0, -22],
    [0.8, -10],
    [2.5, -11],
    [3.32, -5],
    [4.5, -9],
    [4.8, -12],
    [9.6, -11],
    [11.68, -40],
    [12.32, -90],
  ])
  play(platform, library.get('/__music/platform'), 0, 1)
  // 21.834 s in the master is the downbeat after the drum fill.
  const chase = bank([
    [0, -90],
    [9.75, -66],
    [11.43, -15],
    [13.2, -11],
    [16.2, -9],
    [17.71, -13],
    [19.9, -11],
    [turn - 0.12, -10],
    [turn, 0],
    [hush - 0.15, 0],
    [hush + 0.24, -8],
    [hush + 0.52, -19],
    [quiet / 60, -52],
    [quiet / 60 + 0.2, -90],
  ])
  const sweep = filter(chase, 'lowpass', 420)
  automate(sweep.frequency, [
    [10.03, 420],
    [13.31, 6400],
    [18.65, 12800],
    [turn - 0.1, 18000],
    [hush - 0.16, 18000],
    [hush + 0.12, 930],
    [hush + 0.52, 238],
  ])
  play(sweep, library.get('/__music/redline'), turn - 21.834 + 7.25, 1)
  const glass = bank([
    [0, -90],
    [33, -90],
    [34.6, -13],
    [35.2, -11],
    [37.58, -10],
    [38.3, -13],
    [39.34, -90],
  ])
  play(glass, library.get('/__music/platform'), 32.01, 1)
  play(master, library.get('/__music/end'), at('signoff') - 0.011, gain(-0.7))

  const rain = bank([
    [0, -6],
    [2.42, -6],
    [2.6, -2],
    [3.3, 1],
    [4.22, 1],
    [4.65, -7],
    [6.88, -9],
    [7.61, -18],
    [8.5, -90],
    [32.9, -90],
    [33.5, -5],
    [35.11, -9],
    [37.8, -8],
    [38.6, -90],
  ])
  const pane = new FirstLightAudio()
  const glassHits = new Map([
    [2, 'window'],
    [161, 'pane'],
    [180, 'pane'],
    [181, 'flood'],
    [Math.round((at('signoff') - 0.26) * 60), 'answerGlass'],
  ])
  const decks = ['tape', 'grid', 'radio', 'signoff'].map((id) => ({
    cut: cue(id),
    film: new FilmSound(),
    mix: bus(master, id === 'radio' ? 1.4 : id === 'grid' ? 0.66 : 0.52),
  }))
  const engines = ['drive', 'side'].map((match) => ({
    game: races(match, {
      count: 1,
      seed: 42,
      hero: cast[match].hero,
      level: cast[match].chapter,
      power: cast[match].power,
      convoy: true,
      tide: true,
      fx() {},
    }),
    i: 0,
    motor: new MotorMix(),
    mix:
      match === 'drive'
        ? bank([
            [0, -90],
            [at('grid'), -8],
            [turn - 0.1, -4],
            [turn, 3],
            [at('bike'), 3],
            [at('bike') + 0.08, -90],
          ])
        : bank([
            [0, -90],
            [at('bike'), 2],
            [at('roofs') - 0.04, 2],
            [at('roofs') + 0.13, -90],
          ]),
  }))
  function f(id, t, dB, pan = 0, rate = 1) {
    const node = bus(master, gain(dB), pan)
    play(node, library.get(foley(id)), t, 1, rate)
  }
  f('splash', 4.077, -8, 0.04, 0.867)
  // The telephone rings across the time jump. Leave the low end free
  // for the wave and for the first note of Platform Underwater.
  for (let i = 0; i < 4; i++) impulse(master, 'clapper', 6.225 + 0.046 * i, -0.37, 0.104, i % 2 ? 0.77 : 1)
  impulse(master, 'handset', 7.23, -0.27, 0.166)
  for (let i = 0; i <= 42; i++)
    impulse(master, 'switch', at('voices') + 0.15 + i * 0.031, 0.21, i === 42 ? 0.17 : 0.036, 0.8 + (i / 42) * 0.6)
  f('slipstream', turn - 0.054, -14, 0.34)
  f('catapult', turn + 0.63, -14, -0.09, 0.86)
  f('slipstream', at('dash') + 0.09, -13, 0.36, 1.15)
  impulse(master, 'hull', at('dash') + 0.78, 0.04, 0.56)
  f('catapult', at('bike') + 0.31, -12, 0.19, 1.06)
  f('slipstream', at('roofs') + 0.49, -12, -0.42, 0.84)
  f('crowd', at('knockout') - 0.04, -18, 0.07, 0.922)
  f('brace', at('knockout') + 0.43, -11, 0.28)
  f('knockout', at('knockout') + 0.92, -6, -0.21, 0.93)
  const kit = drumKit(ctx)
  for (let i = 0; i < 10; i++) {
    const t = at('rail') + 0.04 + (i * 8) / 60
    const node = bus(master, 0.81, -0.44 + 0.067 * i)
    tone(node, t, 724, 0.105, 0.112, { wave: 'triangle', to: 134, glide: 0.085, hold: 0.025 })
    play(node, kit.hat, t, 0.095, 1.72)
  }
  for (const [i, t] of [2601, 2611, 2622].entries())
    f('rupture', at('wings') + (t - cue('wings').skip) / 60, -13, [0.4, -0.37, 0.16][i], 1.18 - i * 0.16)
  f('reactor', at('wings') + 0.9, -6, -0.18, 0.945)
  f('splash', at('wings') + 1.37, -12, 0.29, 1.17)
  f('slipstream', at('bus') + 0.16, -13, -0.37, 1.24)
  for (const [i, n] of [277, 415, 552].entries())
    tone(master, at('bus') + 0.89 + i * 0.057, n, 0.84, 0.075, { attack: 0.007, pan: 0.13 })
  impulse(master, 'ceramic', 35.169, -0.38, 0.22, 0.8)
  const signal = at('radio')
  for (const [i, t] of [0.31, 0.4, 0.59].entries()) {
    const reply = i === 2
    const pos = signal + (t * cue('radio').frames) / 60
    impulse(master, 'oak', pos, reply ? -0.44 : 0.28, 0.45, reply ? 0.94 : 1.32)
    impulse(master, 'ceramic', pos + 0.006, reply ? -0.44 : 0.28, 0.103, reply ? 0.89 : 0.61)
  }

  // Pause the offline clock on a render quantum, not wall-clock intervals.
  function step(i) {
    const t = i / 60
    if (t < 8.5 || t >= 33) {
      pane.update(
        rain,
        flood(t),
        Number(t >= 4.9),
        t >= 7.15 && t < 7.58 ? Math.min(899, 886 + Math.floor((t - 7.15) * 39)) : undefined
      )
      if (glassHits.has(i)) pane.cue(glassHits.get(i))
    }
    for (const { cut, film, mix } of decks)
      if (i >= cut.from && i < cut.from + cut.frames) {
        film.frame(
          { shot: cut.id === 'grid' ? 'drive' : cut.prop, phase: cut.voice ? 'win' : 'in', voice: cut.voice },
          (i - cut.from) / (cut.frames - 1),
          mix
        )
      }
    for (const [n, obj] of engines.entries()) {
      const match = n ? 'side' : 'drive'
      const cut = cue(n ? 'bike' : 'highway')
      if (i < (n ? cut.from : cue('grid').from) || i >= (n ? cue('roofs') : cue('bike')).from) continue
      const { race } = obj.game
      if (i >= cut.from) while (obj.i < cut.skip + i - cut.from) obj.game.tick([keys[match][obj.i++]])
      obj.motor.play(obj.mix, race.cars[0], race, Math.max(0, cut.from - i))
    }
  }
  step(0)
  let marker = ctx.suspend(1 / 60)
  const result = ctx.startRendering()
  for (let i = 1; i < seconds * 60; i++) {
    await marker
    step(i)
    if (i + 1 < seconds * 60) marker = ctx.suspend((i + 1) / 60)
    await ctx.resume()
  }
  const rendered = await result
  const left = rendered.getChannelData(0),
    right = rendered.getChannelData(1)
  const pcm = new Float32Array(rendered.length * 2)
  for (let i = 0; i < left.length; i++) {
    pcm[2 * i] = left[i]
    pcm[2 * i + 1] = right[i]
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result.split(',')[1])
    reader.onerror = reject
    reader.readAsDataURL(new Blob([pcm]))
  })
}
