import { bell, clamp, mix, pose, ramp, towards, type Frame } from './actors-pose'
import type { Body } from './actors-motion'
import type { Fighter } from './street-fight'
import type { Cue } from './ring-cast-moves'

// Three opponents, three lines of attack. The runner presents her lead
// shoulder, the dock suit hunches over the motor, the Warden stands open.
export const runner = pose(
  [5, 74, -4, 8, 31, 7],
  [20, 57, 9],
  [2, 17, -4],
  [-14, 111, 58, -1, -0.77, 0.44, 37, 0.67],
  [27, 130, 21, 0.76, -1, -0.66, -18, 0.16],
  [-14, 0, 29, 1, -29, 0, -38],
  [21, 0, -31, 17, 51, 0, 44]
)
export const dock = pose(
  [0, 71, 0, 12, 5, 1],
  [28, 14, -3],
  [8, 6, 6],
  [-25, 112, 47, -0.66, -1, -0.62, 13, 0.08],
  [28, 98, 51, 0.93, -1, -0.46, -18, 0.06],
  [-23, 0, 17, 0, -20, 0, -32],
  [22, 0, -14, 0, 34, 0, 38]
)
export const signal = pose(
  [-1, 85, 2, 0, 22, -4],
  [2, 38, -8],
  [7, 15, 2],
  [-35, 92, 42, -1, -0.33, 0.16, 39, 0.63],
  [21, 65, 6, 1, -1, -0.9, -8, 0.14],
  [-19, 0, 24, 0, -23, 0, -31],
  [20, 0, -26, 0, 45, 0, 48]
)

const slip = pose(
  [5, 74, -10, 5, 5, 4],
  [12, 7, 5],
  [6, -2, 0],
  [-23, 113, 17, -0.55, -1, -0.75, 4, 0.3],
  [7, 135, 38, 0.68, -1, -0.53, -28, 0],
  [-16, 0, 25, 0, -13, 0, -26],
  [17, 0, -29, 0, 38, 0, 43]
)
const reach = pose(
  [-6, 82, 17, 5, 31, -7],
  [19, 58, -6],
  [5, 4, 4],
  [-2, 139, 102, -0.64, -0.83, -0.21, -57, 0],
  [13, 139, 28, 0.76, -0.85, -0.83, -18, 0],
  [-16, 0, 23, 0, -14, 0, -23],
  [17, 0, -24, 36, 16, 0, 22]
)
const coil = pose(
  [8, 69, -12, 8, 40, -5],
  [18, 57, -12],
  [4, 14, 2],
  [-17, 132, 54, -0.8, -1, 0.49, 9, 0.48],
  [28, 103, -13, 0.88, -0.43, -0.86, 12, 0],
  [-15, 0, 21, 0, -16, 0, -21],
  [17, 0, -24, 7, 38, 0, 39]
)
const follow = pose(
  [-11, 79, 21, 9, -38, 6],
  [24, -64, 10],
  [6, -9, -6],
  [-22, 136, 18, -1, -0.86, -0.77, -24, 0.06],
  [-1, 136, 110, 0.97, -0.51, -0.14, 66, 0],
  [-16, 0, 21, 0, -9, 0, -21],
  [16, 0, -19, 44, -29, 0, 2]
)

// Move the pelvis first, then the shoulder blade and lastly the fist.
// Preserve a short overshoot instead of parking a straight limb for 5 ticks.
export function box(out: Frame, f: Fighter, jab: boolean, pre: number, post: number) {
  const j = jab ? 3 : 4,
    hand = out[j],
    cover = out[jab ? 4 : 3]
  const profile = f.id
  const heavy = profile === 1 || profile === 4
  const open = (profile === 0 && jab) || profile === 2 || profile === 3
  const cycle = pre + post
  const load = bell(0, 0.41, 0.83, pre)
  const turn = ramp(0.43, 0.97, pre) * (1 - ramp(jab ? 0.024 : 0.12, heavy ? 0.85 : 0.78, post))
  const whip = ramp(0.58, 1, pre) * (1 - ramp(jab ? 0.042 : 0.12, heavy ? 0.72 : 0.57, post))
  const trail = bell(0, 0.22, 0.71, post)
  const draw = bell(0.03, 0.46, 0.88, cycle)
  const start = jab ? slip : coil,
    end = jab ? reach : follow
  towards(out, start, load)
  const x = hand[0],
    y = hand[1],
    z = hand[2]
  towards(out, end, turn)
  hand[0] = mix(x, end[j][0], whip)
  hand[1] = mix(y, end[j][1], whip)
  hand[2] = mix(z, end[j][2], whip)
  const snap = bell(0.65, 0.97, 1.31, cycle)
  out[0][2] += 3.5 * trail
  out[1][1] += (jab ? 7 : -15) * trail
  out[2][1] += (jab ? -7 : 12) * bell(0.45, 0.83, 1.05, cycle)
  hand[0] += (jab ? 9 : -26) * trail
  hand[1] -= (jab ? 13 : 18) * trail
  cover[1] += 5.5 * draw
  hand[7] = mix(hand[7], open ? 0.89 : 0.012, snap)
  if (profile === 0) {
    // Vega uses a palm stop, shifting her weight into the checking hand.
    out[0][1] += 3 * turn
    out[1][2] -= 6 * turn
    cover[2] -= 11 * turn
    if (jab) {
      hand[1] += 5 * turn
      hand[6] = -27 * whip
      cover[1] -= 28 * turn
    } else hand[1] += 9 * turn
  } else if (heavy) {
    // Ruslan folds low and drives the rear glove in at rib height.
    out[0][1] -= 8 * turn + 3 * draw
    out[1][0] += 7 * turn
    out[1][2] += (jab ? 9 : -14) * turn
    hand[1] -= (jab ? 27 : 16) * whip
    hand[3] += (jab ? -0.85 : 1.04) * snap
    hand[4] += 0.38 * snap
    hand[6] *= 1 - 0.63 * snap
    cover[2] += 7 * turn
    cover[7] *= 0.23
  } else if (profile === 2 || profile === 3) {
    out[1][2] += (jab ? -9 : 9) * turn
    out[0][2] += 6 * turn
    hand[1] += 13 * whip
    hand[0] += (jab ? -1 : 1) * 27 * bell(0.36, 0.74, 1, pre)
    hand[6] += (jab ? 42 : -21) * whip
    cover[0] += (jab ? 32 : -30) * turn
    cover[2] -= 34 * turn
    cover[1] -= 44 * turn
    cover[7] = mix(cover[7], 0.89, turn)
    out[6][1] += 9 * bell(0.6, 1, 1.47, cycle)
  } else {
    out[1][0] += 8 * turn
    out[2][0] -= 9 * draw
    cover[0] += (jab ? 16 : -19) * turn
    cover[7] = mix(cover[7], 0.79, turn)
  }
}

export function accent(frame: Frame, cue: Cue, f: Fighter, at: number) {
  const s = f.swing!
  const { pre, post } = cue
  const load = bell(0, 0.49, 0.93, pre)
  const impulse = bell(-4, 1, 13, at)
  const { id } = f
  const h = frame[0],
    spine = frame[1],
    neck = frame[2],
    lead = frame[3],
    rear = frame[4]
  if (cue.arc === 'roundhouse' && !f.skill) {
    const whip = bell(0.6, 0.98, 1.48, pre + post)
    const swing = bell(0.68, 0.88, 1, pre)
    h[2] += 3 * whip
    // Keep the rear boot chambered until the last two frames.
    frame[6][1] -= 13 * swing
    frame[6][2] -= 21 * swing
    frame[6][3] += 34 * swing
    spine[2] += (id === 1 ? -6 : 11) * whip
    if (id === 2) {
      spine[0] -= 13 * whip
      h[1] += 6 * whip
      rear[2] -= 37 * whip
      rear[1] += 31 * whip
      lead[2] += 12 * whip
      lead[7] = mix(lead[7], 0.98, whip)
      frame[6][1] += 21 * whip
      frame[5][2] -= 29 * whip
      frame[5][1] += 20 * whip
      frame[5][3] += 24 * whip
    } else if (id === 1) {
      lead[1] += 6 * whip
      rear[7] = mix(rear[7], 0.05, whip)
      spine[0] += 9 * whip
      frame[6][1] -= 8 * whip
    }
  }
  if (cue.arc === 'dash') {
    const travel = ramp(-3, 4, at) * (1 - ramp(8, 15, at))
    const late = bell(4, 11, 17, at)
    const heavy = id === 1 || id === 4
    h[1] += travel * (heavy ? 4 : 8)
    spine[2] += (heavy ? 8 : -11) * travel
    neck[0] += 9 * late
    frame[5][2] += travel * (heavy ? 18 : 30)
    frame[5][1] += travel * (heavy ? 9 : 17)
    frame[6][2] -= 22 * travel
    frame[6][1] += 17 * late
    frame[6][3] += 21 * travel
    rear[1] -= 10 * late
    lead[7] = mix(lead[7], 0.68, late)
    if (id === 4) {
      lead[1] += 12 * load
      spine[0] += 19 * load
      h[1] -= 9 * load
    }
    if (id === 5) {
      const second = s.volley === 2
      h[1] -= load * (second ? 21 : 8)
      spine[1] += (second ? 31 : -12) * load
      spine[0] += 18 * load
      lead[1] += load * (second ? -29 : 48)
      lead[2] += load * (second ? 25 : 5)
      rear[0] += 28 * load
      rear[1] += load * (second ? 86 : 39)
      rear[2] -= 24 * load
      rear[7] = mix(rear[7], 0.91, load)
      if (second) {
        h[1] -= 21 * impulse
        rear[1] -= 19 * impulse
        spine[0] += 10 * impulse
      }
    }
  }
  if (f.ai && s.wind > 13) {
    // The active side commits early enough to read it in a crowd.
    const threat = bell(0.04, 0.44, 0.79, pre)
    cue.charge = Math.max(cue.charge, threat * 0.84)
    neck[0] -= 6 * threat
    h[2] -= 6 * threat
    if (cue.point === 'boot') {
      frame[6][1] += 18 * threat
      frame[6][2] += 16 * threat
      lead[0] -= 9 * threat
    }
  }
  if (s.bounce && f.skill === 'air') {
    // Kira folds the striking knee on rebound. Her near arm winds down
    // while the split leg counterbalances the change in vertical velocity.
    const tuck = bell(0, 5, 16, at)
    if (s.landed) {
      frame[6][1] -= 11 * tuck
      frame[6][2] -= 36 * tuck
      frame[6][3] += 57 * tuck
      frame[5][2] -= 13 * tuck
      spine[2] += 18 * tuck
      rear[2] -= 28 * tuck
      rear[1] += 49 * tuck
      neck[0] += 17 * tuck
    }
    cue.strength *= 1.32
    cue.flare = Math.max(cue.flare, tuck)
  }
  if (!s.signature) return
  cue.strength *= 1.46
  cue.flare = Math.max(cue.flare, impulse)
  cue.charge = Math.max(cue.charge, 0.98 * bell(0, 0.59, 1.65, pre + post))
  if (id === 0 && f.skill === 'elbow') {
    // A passing elbow. Torso crosses first, the rear leg trails the cloth.
    const blur = bell(-5, 3, 14, at)
    h[1] -= 12 * load + 9 * blur
    h[2] += 10 * blur
    spine[0] += 24 * blur
    neck[0] += 11 * blur
    lead[1] -= 55 * blur
    lead[2] -= 46 * blur
    lead[7] = mix(lead[7], 1, blur)
    rear[1] += 12 * blur
    rear[7] = mix(rear[7], 0.66, blur)
    frame[5][1] += 21 * blur
    frame[5][2] += 14 * blur
    frame[6][2] -= 42 * blur
    frame[6][1] += 16 * blur
    frame[6][3] += 28 * blur
  }
  if (id === 2 && f.skill === 'uppercut') {
    const leap = bell(-2, 6, 21, at)
    h[1] -= 9 * load
    spine[0] -= 11 * leap
    spine[2] += 19 * leap
    neck[0] -= 18 * leap
    lead[1] -= 36 * leap
    lead[2] -= 28 * leap
    lead[7] = mix(lead[7], 1, leap)
    rear[1] += 11 * leap
    frame[5][1] += 41 * leap
    frame[5][2] += 6 * leap
    frame[6][2] -= 21 * leap
    frame[6][3] += 22 * leap
  }
}

export function hands(body: Body, frame: Frame, mirror: number, f: Fighter, cue: Cue) {
  for (const limb of body.limbs) {
    const { hand, s, wrist } = limb
    if (!hand) continue
    const front = s === -mirror
    const open = clamp(frame[front ? 3 : 4][7])
    const check = front && cue.arc === 'jab' && f.id === 0 ? bell(0.61, 0.96, 1.42, cue.pre + cue.post) : 0
    // Extend the heel of the palm, flex the outer fingers first and let
    // the index linger. The thumb wraps across a closed fist, clear of it.
    wrist.rotation.z += s * 0.93 * check
    wrist.rotation.y = clamp(wrist.rotation.y, -1.34, 1.34)
    const tension = 4 * open * (1 - open)
    hand.thumb.rotation.x += 0.12 * (1 - open)
    hand.thumb.rotation.y += s * (0.12 * tension - 0.14 * check)
    for (let j = 0; j < 4; j++) {
      const { base, tip } = hand.digits[j]
      const curl = (3 - j) * 0.11 * tension
      base.rotation.z -= s * curl
      tip.rotation.z -= s * (0.29 * (1 - open) + 0.55 * curl)
    }
  }
}
