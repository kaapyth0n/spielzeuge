import { seawallSound } from './breakwater-voice'
import { rolling } from './race-rolling'
import { clearance } from './race-friction'
import { clamp, type Race, type Driver } from './races'
import { bus } from './synth'
import { approach } from './race-hearing'
import { airTape, fabric, rush, set, vehicle, type Motor } from './motor-voice'

export function gear(v: number) {
  const edges = [0, 0.47, 0.68, 0.89, 1.08, 1.31, 1.8]
  let i = 1
  while (i < 6 && v > edges[i]) i++
  return { i, rpm: clamp((v - edges[i - 1]) / (edges[i] - edges[i - 1]), 0, 1) }
}

// Cable vibration follows position, wake cuts follow the stern.
function surface(kind: Motor, p: Driver, wire: boolean, gate: boolean) {
  if (wire) {
    const sway = p.branch?.lean ?? 0
    return { gain: 0.081 + 0.031 * Math.abs(sway), hz: 493 + 157 * Math.sin(p.s * 0.32), pan: 0.29 * sway }
  }
  if (kind === 'side') return { gain: p.duck ? 0.075 : 0, hz: 229, pan: -0.16 }
  const pan = clamp(-p.vx * 15 + p.x * 0.15, -0.55, 0.55)
  if (gate || p.cooling) return { gain: 0.129, hz: 734 + 109 * Math.sin(p.s * 0.22), pan }
  const skid = Math.max((p.branch?.turn ?? 0) / 21, Math.abs(p.vx) * 16)
  const jet = p.branch?.sign === 'cut' ? clamp(p.branch.note / 39, 0, 1) : 0
  const wash = 0.031 + 0.09 * skid + 0.072 * jet
  return { gain: wash, hz: 720 + 137 * jet + 136 * Math.cos(p.s * 0.113), pan }
}

// One cab, one approaching rival and a stereo air recording. The same three
// running sources cover one pilot, split screen, online play and replays.
function engine(out: AudioNode, kind: Motor, car: number, coast: boolean) {
  const ctx = out.context
  const master = bus(out, 0)
  const side = kind === 'side',
    canal = kind === 'top'
  const inside = bus(master, 1)
  const delay = ctx.createDelay(0.18)
  delay.delayTime.value = canal ? 0.047 : 0.092
  const reflection = bus(master, 0)
  const stone = ctx.createBiquadFilter()
  stone.frequency.value = 690
  inside.connect(delay).connect(stone).connect(reflection)
  const mine = vehicle(inside, kind, car),
    other = vehicle(inside, kind)
  const air = ctx.createBufferSource()
  const tape = airTape(ctx)
  air.buffer = tape
  air.loop = true
  const coastal = coast ? seawallSound(inside, air, tape) : undefined
  const asphalt = kind === 'drive' ? rolling(inside, air, tape) : undefined
  const slip = asphalt ? undefined : fabric(inside)
  const wind = fabric(master, 'lowpass', -3)
  const wake = fabric(inside)
  if (slip) air.connect(slip.filter)
  air.connect(wind.filter)
  air.connect(wake.filter)
  const sources = [air, mine.motor, other.motor]
  const start = ctx.currentTime
  try {
    air.start(start)
    mine.motor.start(start)
    other.motor.start(start, 1.34)
  } catch (error) {
    master.disconnect()
    for (const src of sources) {
      try {
        src.stop()
      } catch {
        /* The device rejected this start. */
      }
    }
    throw error
  }
  let last = -1,
    frame = -1,
    listener = -1,
    prev = 0,
    airborne = false,
    hot = false,
    load = 0,
    vent = -3,
    shift = -1,
    prevV = 0,
    place = 0
  let rival: Driver | undefined
  let pass = -1,
    margin = 0,
    focus = 0
  return {
    out,
    kind,
    coast,
    car,
    sound(p: Driver, race: Race, countdown: number) {
      const t = ctx.currentTime
      if (t - last < 0.02) return
      const dt = clamp(t - last, 0.01, 0.15)
      last = t
      const { i, rpm } = gear(p.v)
      const wire = side && (p.branch?.lane ?? -1) >= 0
      const gate = canal && (p.branch?.lane ?? -1) >= 0
      const flying = side ? !!p.jump && !wire : canal ? p.flight > 0.45 : clearance(p) > 0.082
      const tunnel = kind === 'drive' && ((p.s > 875 && p.s < 1210) || (p.s > 2395 && p.s < 2675))
      const pushed = p.boost || !!p.burst
      const first = listener !== p.id || race.t < frame || race.t - frame > 23
      const track = clamp(p.v / 1.49, 0, 1.15)
      const hotNow = p.heat > 81 || (!first && hot && p.heat > 63)
      const grid = countdown > 0
      const attack = clamp((p.v - prevV) / dt, 0, 1)
      if (first) {
        hot = hotNow
        rival = undefined
        shift = t - 1
        load = focus = 0
      } else if (!grid) {
        if (!hot && hotNow && t > vent + 2.42) {
          // A short pressure valve exhale. The hysteresis keeps riding
          // the edge of the limiter from sounding a repeated alarm.
          vent = t
          rush(inside, tape, t, 0.112, 0.44, 1210, 371, 0.29, 0.26)
        }
        if (!flying && airborne && !wire && !p.hit) {
          rush(inside, tape, t, 0.25, 0.21, 314, 77, p.x * 0.26, 0.09)
          rush(inside, tape, t + 0.029, 0.105, 0.21, 947, 305, -p.x * 0.22)
        } else if (!canal && !flying && i > prev && t > shift + 0.49 && !p.hit) {
          shift = t
          rush(inside, tape, t, 0.083, 0.17, 349, 112, 0, 0.122)
        }
      }
      const change = !first && !grid && p.place !== place
      // The lead opens up after a clean pass. Approaching the line,
      // chasing an opponent keeps the engine present, even off boost.
      const chase = race.relay ? race.relay.express > p.s : p.place > 1
      const finish = clamp(1 - (race.finish - p.s) / 390, 0, 1)
      if (change) focus = p.place < place ? 1 : -0.57
      focus *= Math.exp(-dt * 1.52)
      const intent = grid ? 0 : p.hit || p.lock ? 0.05 : flying ? 0.09 : pushed ? 0.76 : 0.16
      const pressure = clamp(
        intent + (first || grid ? 0 : attack * 0.29) + 0.21 * finish * Number(chase) + Math.max(0, focus) * 0.24,
        0,
        1
      )
      load += (pressure - load) * (1 - Math.exp(-dt / (pressure > load ? 0.057 : 0.31)))
      // Idle revs breathe in the gaps of the count-in. Pull the clutch on
      // shifts, lose tyre contact on the ramp, and unload in a slipstream.
      const clutch = 1 - 0.55 * clamp(1 - (t - shift) / 0.113, 0, 1)
      const ready = grid ? Math.sin((countdown / 40) * Math.PI) ** 2 * (1 - countdown / 202) : 0
      const spin = canal ? 0.53 + track * 0.7 : side ? 0.54 + track * 0.34 + rpm * 0.34 : 0.48 + 0.057 * i + rpm * 0.41
      const loose = flying ? 0.085 + 0.059 * p.pitch : 0
      const rate = grid ? 0.54 + ready * 0.42 : spin + 0.13 * load + loose
      const quiet = p.draft ? 0.65 : 1
      const launch = clamp(1 - race.t / 88, 0, 1)
      const torque = grid
        ? 0.044 + ready * 0.062
        : (flying ? 0.039 : 0.078 + 0.057 * load) * quiet * clutch * (1 + 0.11 * focus + 0.18 * launch)
      const opening = grid ? 340 + ready * 353 : 314 + 728 * load + 244 * track + (wire ? 235 : 0)
      // The slow, uneven engine leans on its low exhaust note under
      // load. The faster six opens up in the high gears. Vary colour,
      // never the acceleration of a chassis or its tyre feedback.
      const low = !canal && car === 1
      const high = !canal && car === 2
      const emphasis = low ? 1.09 + 0.1 * load : high ? 0.88 + 0.08 * rpm : 1
      const filter = low ? 0.85 : high ? 1 + 0.22 * rpm : 1
      mine.drive(t, rate, torque * emphasis, opening * filter, side ? 0 : -p.vx * 2, 0.048)
      set(master.gain, p.hit > 23 ? 0.54 : 0.97, t, 0.051)
      set(reflection.gain, tunnel ? 0.38 : gate ? 0.23 : wire ? 0.1 : 0, t, 0.11)
      const road = grid
        ? 0
        : track * (flying ? 0.099 : canal ? 0.077 : 0.052) * quiet * (1 - 0.18 * focus + 0.12 * finish)
      wind.move(t, road, 340 + track * 290 + (flying ? 235 : 0), side ? -0.06 : clamp(p.vx * 5, -0.24, 0.24), 0.11)
      coastal?.(t, race, p, first || grid)
      if (asphalt) asphalt.move(p, race.t, t, grid, first)
      if (slip) {
        const patch = surface(kind, p, wire, gate)
        slip.move(t, grid || flying ? 0 : patch.gain, patch.hz, patch.pan, 0.038)
      }
      const q = approach(race, p, rival)
      const train = race.relay
      const distance = train ? train.express - p.s : Infinity
      const rail = clamp(1 - Math.abs(distance) / 41, 0, 1) ** 2
      const trainAhead = rail > q.gain && !!train
      const gain = grid ? 0 : (trainAhead ? rail : q.gain) * (1 - 0.19 * focus)
      const pan = trainAhead ? clamp(distance * 0.042, -0.68, 0.68) : q.pan
      const pitch = trainAhead ? 0.76 : (0.56 + 0.47 * (q.target?.v ?? 0)) * q.doppler
      other.drive(t, pitch, 0.056 * gain, 274 + gain * 377, pan, 0.076)
      wake.move(t, gain * (trainAhead ? 0.113 : 0.067), trainAhead ? 189 : 454 + 276 * gain, pan, 0.068)
      if (!first && !grid && !trainAhead && q.target && rival?.id === q.target.id && t > pass + 0.56) {
        const ahead = q.target.s - p.s
        if (margin * ahead <= 0 && Math.abs(q.target.v - p.v) > 0.11) {
          pass = t
          rush(inside, tape, t, 0.139, 0.47, q.doppler > 1 ? 509 : 863, 233, pan, 0.26)
        }
      }
      rival = q.target
      margin = rival ? rival.s - p.s : 0
      prev = i
      airborne = flying
      prevV = p.v
      frame = race.t
      place = p.place
      hot = hotNow
      listener = p.id
    },
    close() {
      const now = ctx.currentTime
      master.gain.cancelScheduledValues(now)
      set(master.gain, 0, now, 0.008)
      master.gain.setValueAtTime(0, now + 0.058)
      air.onended = () => master.disconnect()
      for (const src of sources) src.stop(now + 0.058)
    },
  }
}

export class MotorMix {
  private stream?: ReturnType<typeof engine>
  private silent = new WeakSet<AudioNode>()
  play(out: AudioNode | undefined, p: Driver, race: Race, countdown: number) {
    const kind = race.mode
    const car = (kind === 'drive' || kind === 'side') && p.chassis >= 0 ? p.chassis % 3 : 0
    const coast = !!race.breakwater
    if (
      !out ||
      this.stream?.out !== out ||
      this.stream?.kind !== kind ||
      this.stream?.car !== car ||
      this.stream?.coast !== coast
    )
      this.stop()
    if (!out || this.silent.has(out) || (kind !== 'top' && kind !== 'side' && kind !== 'drive')) return
    try {
      this.stream ??= engine(out, kind, car, coast)
      this.stream.sound(p, race, countdown)
    } catch {
      this.silent.add(out)
      this.stop()
    }
  }
  stop() {
    try {
      this.stream?.close()
    } catch {
      /* A closed context has no running loop. */
    }
    this.stream = undefined
  }
}
