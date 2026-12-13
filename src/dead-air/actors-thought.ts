import type { ActorPerformance } from './actors-performance'
import type { Line, Pause } from './actors-voice'
import { ease, eyelids, spring } from './actors-attention'

const limit = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n))
const sustain = (t: number, start: number, attack: number, hold: number, release: number) =>
  ease((t - start) / attack) * ease((start + attack + hold + release - t) / release)

const importance: Record<Pause['kind'], number> = {
  comma: 0.32,
  end: 0.66,
  cut: 0.72,
  turn: 0.95,
  question: 0.8,
  surprise: 0.84,
  hesitation: 1,
}

// Choose the moment the idea turns. A late 'but', silence, or
// question can matter more than the first comma. Suppress the final stop.
function hinge(line: Line, duration: number, id: number) {
  const last = (line.spoken || 1) * duration
  let best = -Infinity,
    at = -1,
    key: Pause['kind'] | undefined
  // Only react to the sister's actual name in the spoken line. Respect
  // case and word boundaries ("вера" can just be a common noun).
  const match =
    id === 8
      ? /(?:^|[^\p{L}])(Вер(?:а|е|ы|у|ой|ою)|Veras?)(?!\p{L})/u.exec(line.text)
      : id === 9
      ? /(?:^|[^\p{L}])(Ник(?:а|е|и|у|ой|ою)|Nikas?)(?!\p{L})/u.exec(line.text)
      : undefined
  const name = match ? line.index[match.index + match[0].length - match[1].length] * duration : -1
  for (const p of line.pauses) {
    const t = (p.from * 0.63 + p.until * 0.37) * duration
    if (t < 0.32 || t > last - 0.24 || (name >= 0 && Math.abs(t - name) < 1.07)) continue
    const weight = importance[p.kind] - 0.41 * Math.abs(0.48 - t / last)
    if (weight > best) {
      best = weight
      at = t
      key = p.kind
    }
  }
  // A second, smaller thought on a long line. Leave real silence between
  // the two and avoid competing with the name or the closing question.
  let echo = -1
  if (last > 6.2) {
    best = -Infinity
    for (const p of line.pauses) {
      const t = (p.from + p.until) * 0.5 * duration
      if (t < 1.17 || t > last - 0.91 || Math.abs(t - at) < 2.57 || (name >= 0 && Math.abs(t - name) < 1.86)) continue
      if (importance[p.kind] > best) {
        best = importance[p.kind]
        echo = t
      }
    }
  }
  return { at, key, last, name, echo }
}

// Eyes acquire a new target in one quick movement. A damped neck
// follows it later, and the rib cage catches up only on a sustained look.
export function thoughts(id: number, delay: number, tempo: number, side: number, neighbour?: number) {
  const blink = eyelids((neighbour === undefined ? id : neighbour + 17) + 61)
  const neck = spring(12.4 * tempo),
    tilt = spring(11.9 * tempo),
    spinePitch = spring(8),
    spineYaw = spring(7.4)
  const eye = spring(58),
    drop = spring(57)
  const result = {
    start: 0,
    pickup: 0,
    turn: 0,
    focus: 0,
    glance: 0,
    lower: 0,
    tilt: 0,
    spinePitch: 0,
    spineYaw: 0,
    nod: 0,
    open: 1,
    listen: 0,
    accent: 0,
    finish: 0,
    thought: 0,
    hand: 0,
    grip: 0,
    stamp: 0,
    inspect: 0,
    phrase: 0,
    recall: 0,
  }
  let source: Line | undefined,
    duration = -1,
    previous = -1,
    elapsed = 0,
    waiting = 0,
    shift = 0
  let actionAt = -1,
    ending = 0,
    kind: Pause['kind'] | undefined
  let name = -1,
    echo = -1,
    again = 0,
    sideGlance = side
  let spoke = false,
    heard = false
  return function sample(a: ActorPerformance, line: Line, span: number, dt: number, snap: boolean) {
    const { role, mood, focus } = a
    const talking = role === 'speak',
      listening = role === 'listen',
      quiet = role === 'wait'
    const concerned = mood === 'sad' || mood === 'guarded'
    const pointed = mood === 'angry' || mood === 'urgent'
    const uneasy = mood === 'guarded'
    const changed =
      snap || source !== line || a.elapsed + 0.04 < elapsed || (talking && !spoke) || (listening && !heard)
    if (source !== line || span !== duration) {
      const h = hinge(line, span, neighbour === undefined ? id : -1)
      name = h.name
      echo = h.echo
      actionAt = h.at
      ending = h.last
      kind = h.key
      source = line
      duration = span
    }
    if (changed) {
      previous = -1
      waiting = 0
      sideGlance = side
      again = 1.68 + delay * 9
      spoke = talking
      heard = listening
    }
    elapsed = a.elapsed
    // A word callback can slide the line relative to the film. If the
    // voice ends early, let the reaction and gesture follow-through finish.
    let t = Math.max(0, a.speech ?? elapsed)
    if (quiet || t >= duration) {
      waiting += dt
      t = Math.max(t, duration + waiting)
    }
    const finish = ending || duration
    const reaction = 0.138 + delay
    const shiftTime = actionAt + (heard ? reaction : 0)
    const hasTurn = actionAt > 0
    const short = duration < 1.38
    const held = kind === 'hesitation' || kind === 'turn'
    const weight = heard ? 0.63 : 1
    const where = hasTurn ? shiftTime : Math.max(0.38, Math.min(1.43 + delay, finish * 0.59))
    const primary = limit(line.stress * duration, 0.21, 0.76) + delay
    const answers = heard ? (hasTurn ? shiftTime : finish - 0.26 + reaction) : primary
    const surprise = kind === 'surprise' || kind === 'question'
    const reply = hasTurn && surprise && heard
    const accents = spoke || heard
    const echoAt = echo + (heard ? reaction : 0)
    const after = accents && echo >= 0 ? sustain(t, echoAt - 0.09, 0.147, 0.105, 0.32) : 0
    const mention = name + (heard ? reaction + 0.12 : 0.092)
    const object = focus ? limit(focus.weight ?? 1, 0, 1) : 0
    const personal = name >= 0 && accents && !object
    const relieved = !!a.reunion && name >= 0
    const hopeful = mood === 'warm'
    const caught = personal ? sustain(t, mention, 0.183, relieved ? 0.16 : 0.38, relieved ? 0.74 : 0.53) : 0
    result.recall = caught
    // Allow a quiet eye-to-eye adjustment while waiting for a choice.
    // The eyes settle each time; there is no continuous sinusoidal drift.
    if (waiting > again + 1.6) {
      again += 3.83 + ((again * 1.721) % 2.87)
      sideGlance = -sideGlance
    }
    const settled = sustain(waiting, again, 0.094, 0.36 + delay, 0.09) * sideGlance
    result.listen = heard ? 1 : 0
    result.start = accents
      ? sustain(t, heard ? reaction : 0.01, heard ? 0.44 : 0.26, Math.max(0, finish - 0.37), 0.68)
      : 0
    result.pickup = accents ? sustain(t, answers - 0.165, 0.16, 0.054, 0.31) : 0
    result.thought = accents && hasTurn ? sustain(t, where - 0.21, 0.24, held ? 0.42 : 0.16, 0.44) : 0
    result.finish =
      accents && line.question
        ? sustain(t, finish - (heard ? 0.12 : 0.49), heard ? 0.34 : 0.27, 0.16, heard ? 0.62 : 0.47)
        : 0
    // The listener's first response belongs to the line that just landed.
    // Surprise draws the chin back. Reassurance answers with a single nod.
    const nodAt = answers + (heard ? 0.22 : 0.07)
    const nod = sustain(t, nodAt - 0.14, 0.155, 0.052, 0.27)
    result.nod =
      (heard ? (reply ? -0.89 : uneasy ? -0.43 : 1) : spoke ? (pointed ? 0.83 : 0.44) : 0) * nod +
      after * (heard ? 0.58 : -0.26) +
      (relieved ? 0.31 : hopeful ? -0.42 : 0) * caught
    result.accent = weight * (result.pickup + 0.57 * result.finish + 0.28 * result.thought + 0.54 * after)

    // Preserve eye contact on a challenge or when waiting for an answer.
    // Look away while finding the difficult word, then lead the return.
    const away = hasTurn ? where - (heard ? 0.054 : held ? 0.46 : 0.28) : where - 0.15
    const dwell = Math.min(held ? 0.96 : concerned ? 0.66 : 0.43, Math.max(0.14, finish - away - 0.44))
    const look = accents && !short ? sustain(t, away, 0.074, dwell, 0.089) : 0
    const amplitude = pointed ? 0.16 : heard ? (concerned ? 0.59 : 0.31) : concerned ? 1 : held ? 0.72 : 0.46
    const recall = look * amplitude * (1 - caught)
    const inspect = accents ? sustain(t, primary * 0.58 + (heard ? reaction : 0), 0.074, 0.34, 0.078) : 0
    const turn = object * limit(focus?.yaw ?? 0, -0.8, 0.8)
    const pitch = object * limit(focus?.pitch ?? 0, -0.44, 0.68)
    const check = !short || heard
    const closeOn = hasTurn ? shiftTime - (heard ? 0.032 : held ? 0.32 : 0.116) : where
    const primaryCue =
      check && accents && previous < closeOn && t >= closeOn && (hasTurn || concerned) && !pointed && t - closeOn < 0.28
    const secondaryCue = accents && echo >= 0 && previous < echoAt && t >= echoAt && t - echoAt < 0.23
    const nameAt = mention + (relieved ? 0.34 : hopeful ? 0.63 : 0.153)
    const remember = personal && previous < nameAt && t >= nameAt && t - nameAt < 0.24
    const cue = primaryCue || secondaryCue || remember
    const swap = object > 0.23 && shift <= 0.23 && Math.abs(turn) + Math.abs(pitch) > 0.37
    const returnLook = object < 0.17 && shift >= 0.17
    result.open = blink(
      dt,
      snap,
      (cue && !object) || ((swap || returnLook) && !snap),
      concerned && (held || remember),
      !!(result.finish || (pointed && result.start) || (personal && t < nameAt && t > nameAt - 1.1))
    )
    previous = Math.max(previous, t)
    shift = object
    result.inspect = inspect
    const aside = recall * (1 - object)
    const across =
      side *
        ((uneasy ? 0.3 : mood === 'sad' ? 0.118 : 0.205) * aside -
          caught * (relieved ? 0.043 : hopeful ? 0.072 : 0.174)) +
      0.046 * settled * (1 - object)
    const down =
      (mood === 'sad' ? 0.242 : uneasy ? 0.107 : 0.148) * aside + caught * (relieved ? 0.018 : hopeful ? -0.027 : 0.136)
    const impulse = a.reduced ? 0.29 : 1
    const external = a.reduced ? 0.49 : 1
    const yaw = across * impulse + turn * external
    const angle = down * impulse + pitch * external
    result.turn = neck(yaw, dt, snap)
    result.tilt = tilt(angle, dt, snap)
    result.spinePitch = spinePitch(result.tilt * 0.21, dt, snap)
    result.spineYaw = spineYaw(result.turn * 0.21, dt, snap)
    result.focus = object
    // Correct towards the original eyeline as the head catches up. Small
    // eye-to-eye shifts remain visible even during a firm held stare.
    const read =
      (side * (0.0148 * inspect - 0.0092 * result.finish - 0.016 * after) + settled * 0.013) * (1 - object) * impulse
    result.glance = eye(limit(0.38 * (yaw - result.turn) + yaw * 0.125 + read, -0.063, 0.063), dt, snap)
    result.lower = drop(
      limit(0.31 * (angle - result.tilt) + angle * 0.11 - 0.009 * result.nod * impulse, -0.041, 0.041),
      dt,
      snap
    )

    // Prepare, arrive, hold, release. Short lines still get a full recovery,
    // a sentence with a turn can redirect a held hand without re-raising it.
    const on = heard ? Math.max(0.18, answers - 0.23) : delay + (pointed ? 0.004 : 0.038)
    const up = (heard ? 0.68 : pointed ? 0.43 : neighbour === 16 ? 0.66 : 0.554) / tempo
    const last = heard
      ? Math.max(1.12, Math.min(2.58, finish - on - up - 0.23))
      : Math.max(0.51, Math.min(pointed ? 1.18 : 2.41, finish - on - up - 0.27))
    const main = sustain(t, on, up, last, heard ? 0.83 : 0.69)
    const second = Math.max(shiftTime, echoAt)
    const extra =
      spoke && hasTurn && second > 4.31 && finish - second > 1.46
        ? sustain(t, second - 0.06, 0.56, Math.min(1.61, finish - second - 0.58), 0.74)
        : 0
    result.hand = accents ? Math.max(main, extra) : 0
    // Keep specialists on their characteristic first gesture. For the
    // principals a question offers the hand, an order asserts a direction.
    const sharing = mood === 'warm' && relieved
    const ask = line.question && (mood === 'warm' || mood === 'calm')
    const offer = sharing || (ask && mood === 'warm')
    const direct = (ask && mood === 'calm') || (pointed && hasTurn)
    result.phrase = extra > main ? 1 : neighbour !== undefined ? 0 : offer ? 2 : direct ? 1 : 0
    result.grip = accents ? sustain(t, on + 0.081, up, 0.19, 0.53) : 0
    result.stamp = accents && hasTurn ? sustain(t, where - 0.047, 0.24, 0.14, 0.42) : 0
    return result
  }
}
