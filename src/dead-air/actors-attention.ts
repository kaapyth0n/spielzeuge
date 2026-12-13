// Scheduling uses acted events. The eyelid itself runs in real seconds so a
// delayed speech boundary can neither pin it shut nor replay the same blink.
export const ease = (t: number) => {
  const x = Math.min(1, Math.max(0, t))
  return x * x * (3 - 2 * x)
}
// A continuously damped follow-through without a frame-rate dependent force.
// Same form for gaze, the end of the ponytail and the free tab on the belt.
export function spring(k: number) {
  let x = 0,
    v = 0
  return (goal: number, dt: number, snap: boolean) => {
    const f = Math.exp(-k * dt)
    const err = x - goal,
      a = v + k * err
    x = snap ? goal : goal + (err + dt * a) * f
    v = snap ? 0 : (v - dt * k * a) * f
    return x
  }
}

function noise(n: number) {
  let x = Math.imul(n ^ (n >>> 16), 0x45d9f3b)
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b)
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296
}

export function eyelids(seed: number) {
  let age = 2,
    interval = 6,
    serial = 0,
    drop = 0.05,
    rise = 0.12,
    rest = 0.04
  return function blink(dt: number, reset: boolean, change: boolean, reflect = false, hold = false) {
    if (reset) {
      age = 2
      serial = seed * 97 + 278
      interval = 4.47 + noise(serial++) * 2.82
    } else age += dt
    // Deliberate eye contact can postpone a natural blink for a moment.
    if ((change && age > 1.31) || age > interval + (hold ? 1.38 : 0)) {
      interval = 3.28 + noise(serial++) * 2.75
      drop = 0.046 + noise(serial++) * 0.021
      rest = 0.034 + (reflect ? 0.046 : 0)
      rise = 0.1 + noise(serial++) * 0.036 + (reflect ? 0.06 : 0)
      // Preserve a readable contact frame even on a 12–15 Hz phone.
      age = dt > 0.052 ? drop + 0.014 : Math.min(dt * 0.5, 0.026)
    }
    if (age >= drop + rest + rise) return 1
    return 1 - ease(age / drop) + ease((age - drop - rest) / rise)
  }
}

// Unhurried glances along the quay. A real look target, a sprint or a
// greeting takes precedence, with a lid catch on a big change of direction.
export function lookout(seed: number) {
  const blink = eyelids(seed)
  const result = { yaw: 0, pitch: 0, open: 1, notice: 0, accent: 0 }
  let clock = 0,
    serial = 0,
    at = 0,
    dwell = 0,
    high = 0,
    across = 0,
    oldYaw = 0,
    oldPitch = 0
  let attention = 0,
    noticed = 2,
    tracked = false
  function aim() {
    across = (0.14 + 0.24 * noise(serial++)) * (noise(serial++) > 0.5 ? -1 : 1)
    high = (noise(serial++) - 0.32) * 0.17
    dwell = 0.79 + noise(serial++) * 1.52
  }
  return function step(
    dt: number,
    reset: boolean,
    tracking: boolean,
    yaw: number,
    pitch: number,
    still: number,
    turn: number
  ) {
    if (reset) {
      serial = (seed + 3) * 117
      at = 1.1 + noise(serial++) * 2.4
      aim()
      clock = 0
      noticed = 2
    } else {
      clock += dt
      noticed += dt
    }
    if (clock > at + dwell) {
      at += dwell + 2.41 + noise(serial++) * 3.48
      aim()
    }
    const age = clock - at
    const weight = ease(age / 0.081) * ease((dwell - age) / 0.098)
    const target = tracking ? 0 : weight * still
    result.yaw = yaw + target * across
    result.pitch = pitch + target * high
    // A small correction of the eyes is enough for a passing pedestrian.
    const delta = Math.abs(result.yaw - oldYaw) + 0.73 * Math.abs(result.pitch - oldPitch)
    const catchLook = tracking && (!tracked || delta > 0.23) && noticed > 0.84
    if (!reset && catchLook) noticed = 0
    const large =
      (!reset && (Math.abs(turn) > 0.62 || delta > 0.52)) ||
      (!tracking && age >= 0 && age < dt && Math.abs(across) > 0.27 && still > 0.76)
    result.notice = ease(noticed / 0.17) * ease((0.66 - noticed) / 0.41)
    const cue = ease((age - 0.12) / 0.21) * ease((dwell - age + 0.21) / 0.35) * still
    attention += (cue - attention) * (reset ? 1 : 1 - Math.exp(-dt * 12))
    result.accent = attention
    result.open = blink(dt, reset, large)
    tracked = tracking
    oldYaw = result.yaw
    oldPitch = result.pitch
    return result
  }
}
