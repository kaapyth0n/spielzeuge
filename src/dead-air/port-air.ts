import { rng } from './engine'
import { launch, windAt } from './loft-plan'
import { blocks, clamp, dist, sites, type Point } from './port'
import { roomSpots } from './room-plan'
import { fabric, rush, touch, vehicle } from './motor-voice'
import { night, type Tide } from './tide'

// Project the gust onto each nearby wall. Behind a building the soft
// pressure drops out before the finer sound of rain on the pavement.
export function shelter(point: Point, wind: Point) {
  let lee = 0
  for (const block of blocks) {
    const dx = point.x - block.x,
      dz = point.z - block.z
    const x = dx - clamp(dx, -block.w * 0.5, block.w * 0.5)
    const z = dz - clamp(dz, -block.d * 0.5, block.d * 0.5)
    const reach = clamp(block.h * 0.63, 4, 10)
    if (Math.abs(x) > reach || Math.abs(z) > reach) continue
    const d = Math.hypot(x, z)
    const projection = (wind.x * x + wind.z * z) / Math.max(0.4, d)
    lee = Math.max(lee, Math.min(1, projection) * (1 - d / reach))
  }
  return lee
}

// Single acoustic perspective. Two bands of the same stereo recording
// exchange roles at the waterline, indoors and above the roofline.
export function atmosphere(mix: AudioNode, noise: AudioBufferSourceNode) {
  const wind = fabric(mix, 'lowpass', -3)
  const detail = fabric(mix)
  const bike = vehicle(mix, 'side')
  const texture = noise.buffer!
  noise.connect(wind.filter)
  noise.connect(detail.filter)
  let priorSpeed = 0
  let priorTime = -1
  let idle = 0
  let pull = 0,
    high = false,
    clutch = -1,
    brake = -1
  let room = -1
  let next = 0
  let stride = 0

  function interior(g: Tide, t: number, breath: number) {
    const p = g.p
    if (!p.room) return 0
    const anchor = p.room === 9 ? { x: -5.5, z: 0.15 } : roomSpots[p.room].main
    const x = anchor.x - p.rx,
      z = anchor.z - p.rz
    const proximity = 1 / (1 + Math.hypot(x, z) * 0.14)
    const pan = clamp((x * Math.cos(p.ra) + z * Math.sin(p.ra)) * 0.16, -0.65, 0.65)
    const frontDoor = clamp((p.rz - 1) / 5, 0, 1)
    wind.move(t, 0.019 + 0.017 * frontDoor, 232 + 66 * breath)
    // Projector at the back, quiet studio transports, a compressor in the
    // garage or steam at the diner counter, panned around the player.
    if (p.room === 1) {
      const reel = 0.74 + 0.26 * Math.cos(p.clock * 47)
      detail.move(t, 0.057 * proximity * reel, 324, pan, 0.031)
    } else if (p.room === 8) {
      detail.move(t, (0.033 + 0.031 * breath) * proximity, 178 + 32 * breath, pan, 0.17)
    } else if (p.room === 7) {
      detail.move(t, (0.016 + 0.012 * breath) * proximity, 516, pan, 0.21)
    } else {
      detail.move(t, (0.039 + 0.043 * breath) * proximity, 927 + 145 * breath, pan, 0.18)
    }
    return pan
  }
  function update(g: Tide, t: number) {
    const { p, loft, speed, kit } = g
    const time = p.clock,
      dt = clamp(t - priorTime, 0, 0.14)
    const windVector = windAt(g)
    const cross = windVector.x * Math.cos(p.bearing) + windVector.z * Math.sin(p.bearing)
    const breeze = clamp(0.19 + Math.hypot(windVector.x, windVector.z) * 0.46, 0, 1)
    const breath = 0.5 + 0.3 * Math.sin(time * 0.91 + p.x * 0.03) + 0.2 * Math.sin(time * 0.42 - p.z * 0.05)
    const near = clamp(1 - (Math.abs(p.z) - 7) / 18, 0, 1)
    const rpm = clamp(speed / 24, 0, 1.22)
    const mounted = p.ride && !p.below && !p.room && !loft.active
    const rain = night(p) ** 2
    let pan = 0
    // A coast cuts engine torque but the tyres keep moving. An idle bike
    // settles back into the street after two seconds, even in a quiet room.
    if (mounted) {
      idle = speed < 0.7 ? idle + dt : 0
      const over = !!g.overdrive || !!kit.launch
      const demand = kit.coast || g.impact || speed < 0.32 ? 0 : over ? 1 : g.sprint ? 0.67 : 0.29
      const throttle = clamp((speed - priorSpeed) / Math.max(0.5, dt * 31) + demand, 0, 1)
      pull += (throttle - pull) * (1 - Math.exp(-dt / (throttle > pull ? 0.073 : 0.18)))
      // Shift once under load. Let the revs fall with the clutch open
      // before torque returns. Separate thresholds prevent chatter.
      const up = speed > 15.9
      if (up && !high) clutch = t
      high = up || (high && speed > 12.2)
      const dip = clamp(1 - (t - clutch) / 0.21, 0, 1)
      const body = (0.041 + 0.046 * rpm + 0.031 * pull) * (1 - 0.34 * dip)
      const spin = 0.457 + rpm * (high ? 0.54 : 0.83) + 0.207 * pull + 0.012 * breath + (over ? 0.137 : 0)
      if (!g.impact && priorSpeed > 7 && priorSpeed - speed > dt * 30 && t > brake + 0.82) {
        brake = t
        rush(mix, texture, t, 0.064, 0.38, 676, 253, -g.lean, 0.29)
      }
      const fade = kit.coast ? 0.23 : 1 - 0.74 * clamp((idle - 1) / 2, 0, 1)
      bike.drive(t, spin, body * fade, 266 + 467 * pull + 322 * rpm, -g.lean * 0.32)
    } else {
      idle = pull = 0
      high = false
      bike.drive(t, 0.5, 0, 190, 0, 0.032)
    }
    priorSpeed = speed
    priorTime = t

    if (p.room) pan = interior(g, t, breath)
    else if (p.below) {
      // A low roar grows before the water rises at each platform, then
      // drains with the actual 24-second tide. Pumped corridors stay drier.
      const tide = g.swell * (g.airPocket > p.clock ? 0.26 : g.flooded(p) ? 1 : 0.76)
      const flow = p.drained ? 0.022 : 0.039 + 0.108 * tide
      wind.move(t, flow * (0.75 + 0.35 * breath), 146 + 147 * tide, 0, 0.2)
      detail.move(
        t,
        (0.012 + tide * 0.038) * (0.58 + breath * 0.6),
        216 + tide * 235,
        -0.28 * Math.sin(time * 0.56),
        0.15
      )
    } else if (loft.active) {
      const lift = loft.lift >= 0
      const gust = lift ? 1 : loft.diving ? 1 : loft.gliding ? 0.24 + 0.67 * rpm : 0
      const buffeting = loft.boost ? 0.98 : 0.56 + 0.19 * Math.cos(time * 7.9) + 0.25 * breath
      wind.move(t, 0.025 + 0.019 * breeze + 0.082 * gust, 258 + 389 * gust + 115 * breeze, cross * 0.18, 0.12)
      detail.move(
        t,
        0.021 * breeze + 0.067 * gust * buffeting,
        lift ? 275 : 497 + 248 * gust,
        clamp(-loft.bank + cross * 0.19, -0.7, 0.7),
        0.059
      )
    } else {
      const moving = clamp(speed / 18, 0, 1)
      const current = near * (0.61 + 0.28 * Math.sin(time * 1.35 + p.x * 0.089) + 0.11 * Math.sin(time * 3.4))
      const lee = shelter(p, windVector)
      const gust = (0.21 + breeze * 0.44 + 0.35 * breath) * (1 - 0.63 * lee)
      let shaft = 0
      if (!mounted && !p.radio.on && !g.battle.active)
        for (const q of launch) shaft = Math.max(shaft, 1 - dist(q, p) / 6.7)
      const strength = gust * (0.021 + 0.042 * current + 0.038 * rain) + 0.032 * moving + 0.063 * shaft
      wind.move(t, strength, 260 + gust * 226 + moving * 174 + rain * 172 - 92 * lee, cross * 0.17, 0.17)
      const slide = mounted ? clamp(Math.abs(g.lean) * 1.3 + (kit.coast ? 0.59 : 0) + g.bank * 0.3, 0, 1) : 0
      const rustle = 0.006 * gust + 0.039 * rain * (1 - 0.32 * lee) + 0.034 * current + 0.061 * slide + 0.024 * shaft
      const high = shaft ? 343 : slide ? 634 : rain > 0.38 ? 1226 : near > 0.45 ? 737 : 489
      detail.move(
        t,
        rustle,
        high + breath * 116,
        slide ? -g.lean : near > 0.45 ? Math.sin(p.bearing) * Math.sign(-p.z) * 0.47 : -cross * 0.23,
        0.109
      )
    }

    // A free-running, seeded cue clock. No backlog on arrival, on a room
    // change or after closing the map. Shut it out during calls and combat.
    const here = p.room || (p.below ? 10 : loft.active ? 11 : 0)
    if (room !== here) {
      next = time + 2.7
      room = here
    }
    if (time >= next) {
      const random = rng(9081 + Math.floor(time) * 1879 + 17 * here)
      next = time + 5 + random() * 8
      if (mounted || g.scan || g.battle.active || g.battle.outcome || g.patrol.threat || p.radio.on || loft.gliding)
        return
      const d = random() * 0.48 + 0.74
      if (p.room === 9) {
        rush(mix, texture, t, 0.052, 0.25, 734, 393, pan, 0.41)
        touch(mix, 'ceramic', t + 0.076, 0.023, d, pan)
        touch(mix, 'ceramic', t + 0.141, 0.015, d * 1.14, pan)
        touch(mix, 'plate', t + 0.24, 0.019, d * 0.94, pan)
      } else if (p.room === 1 || p.room === 7) {
        rush(mix, texture, t, 0.049, 0.169, 716, 245, pan)
        rush(mix, texture, t + 0.104, 0.04, 0.113, 536, 233, pan)
      } else if (p.room === 8) {
        rush(mix, texture, t, 0.097, 0.63, 726, 319, pan, 0.18)
        touch(mix, 'plate', t + 0.38, 0.029, d, pan)
      } else if (p.below) {
        const edge = random() > 0.5 ? 0.57 : -0.57
        touch(mix, 'drop', t, 0.036, d, edge)
        touch(mix, 'drop', t + 0.119, 0.013, d, -edge)
        if (!p.drained) touch(mix, 'drop', t + 0.41, 0.024, d * 1.19, edge)
      } else if (dist(sites[13], p) < 12) {
        touch(mix, 'ceramic', t, 0.027, 0.79, cross * 0.29)
        touch(mix, 'ceramic', t + 0.249, 0.016, 0.59, -cross * 0.21)
      } else if (near > 0.46) {
        // Mooring rope taking the load and a wash across the landing.
        const side = clamp(Math.sin(p.bearing) * Math.sign(-p.z), -0.62, 0.62)
        touch(mix, 'beam', t, 0.034 * near, d, side)
        rush(mix, texture, t + 0.072, 0.093 * near, 1.36, 347, 789, side, 0.37)
      } else if (rain > 0.43) {
        for (let i = 0; i < 4; i++)
          touch(
            mix,
            'drop',
            t + 0.16 * i + random() * 0.1,
            0.012 + random() * 0.007,
            0.85 + 0.4 * random(),
            random() - 0.5
          )
      } else if (loft.active || breeze > 0.47) {
        // Loose fabric snapping in a gust, then an open pocket of air.
        rush(mix, texture, t, 0.041, 1.28, 248, 610, 0.33 * cross, 0.41)
        rush(mix, texture, t + 0.49, 0.033, 0.24, 437, 137, 0.31 * cross)
      }
    }
  }

  function step(g: Tide, t: number, side: number) {
    const { p, leap, loft } = g
    const hard = leap.deck >= 0 || loft.active || p.room === 8 || (!p.below && !p.room && Math.abs(p.z) < 8)
    const cloth = p.room === 7 || p.room === 1
    const wet = p.below ? g.airPocket <= p.clock && g.flooded(p) : !p.room && night(p) > 0.6
    // Ruslan's long planted step rolls through the sole. Kira lands
    // further forward on a lighter shoe. Let concrete, cloth and grating
    // soften or lengthen each contact without a separate looping foot track.
    const hero = g.crew.hero
    const weight = hero === 1 ? 1.14 : hero === 2 ? 0.86 : 1
    const swing = Math.sin(++stride * 5.13)
    const v = (g.sprint ? 1 : 0.79) * (cloth ? 0.63 : 1) * weight * (0.92 + 0.08 * swing)
    const pan = side * 0.16
    const pitch = (1 + 0.087 * swing + side * 0.047) / weight
    const roll = (g.sprint ? 0.024 : 0.04) * weight + 0.009 * swing
    touch(mix, 'shoe', t, 0.102 * v, pitch, pan)
    rush(mix, texture, t + roll, 0.141 * v, cloth ? 0.127 : 0.141, cloth ? 447 : 1144 * pitch, 239, pan, 0.153)
    if (hard) touch(mix, 'plate', t + 0.018, 0.029 * v, pitch * 0.88, pan)
    if (wet) rush(mix, texture, t + 0.035, 0.102 * v, 0.202, 581, 1260, pan, 0.21)
    if (p.below) touch(mix, 'shoe', t + 0.097, 0.024 * v, pitch * 0.81, -side * 0.39)
  }
  return { motor: bike.motor, update, step }
}
