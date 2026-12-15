import { clamp, type Point } from './port'

// Right-hand lanes offset from the same rounded centreline. The outer line
// runs in reverse. Progress is arc length in metres, including the bends.
function circuit(x: number, z: number, height: number, direction = 1) {
  const corner = 5.6,
    radius = corner - direction * 1.86
  const w = 44 - corner,
    h = height - corner,
    bend = (radius * Math.PI) / 2
  const half = 2 * (w + h + bend)
  function sample(car: Car) {
    const s = direction > 0 ? car.progress : (2 * half - car.progress) % (2 * half)
    const f = s >= half ? -1 : 1
    let d = s % half,
      angle = 0,
      u = w,
      v = -h
    car.turn = 0
    car.bend = 0
    car.straight = 0
    if (d < 2 * w) {
      u = d - w
      car.straight = Math.min(d, 2 * w - d)
      car.bend = direction > 0 ? 2 * w - d : d
      car.turn = car.straight < 6 ? direction : 0
    } else if ((d -= 2 * w) < bend) {
      angle = d / radius
      car.turn = direction
    } else if ((d -= bend) < 2 * h) {
      angle = Math.PI / 2
      v = d - h
      car.straight = Math.min(d, 2 * h - d)
      car.bend = direction > 0 ? 2 * h - d : d
      car.turn = car.straight < 6 ? direction : 0
    } else {
      angle = Math.PI / 2 + (d - 2 * h) / radius
      v = h
      car.turn = direction
    }
    const a = Math.cos(angle),
      b = Math.sin(angle)
    car.x = x + f * (u + b * radius)
    car.z = z + f * (v - a * radius)
    car.dx = f * a * direction
    car.dz = f * b * direction
    car.x -= car.dz * (car.offset || 0)
    car.z += car.dx * (car.offset || 0)
    car.yaw = Math.atan2(car.dx, car.dz) - (car.steer || 0)
    car.hx = Math.sin(car.yaw)
    car.hz = Math.cos(car.yaw)
  }
  return { length: half * 2, sample, loop: height === 44 }
}

type Car = Point & {
  road: ReturnType<typeof circuit>
  progress: number
  turn: number
  offset: number
  bend: number
  straight: number
  steer: number
  hx: number
  hz: number
  dx: number
  dz: number
  yaw: number
  kind: number
  speed: number
  cruise: number
  brake: boolean
  next: number
  prev: number
  blocked: number
  reverse: number
  repositioned: number
  hidden: boolean
  spin: number
}

export const crossings = [
  [0, 44],
  [0, -44],
  [-44, -14],
  [-44, 14],
  [44, -14],
  [44, 14],
]

export function phase(time: number, junction: number, across: boolean) {
  return (time + junction * 4.7 + (across ? 0 : 9)) % 18
}

export function circulation() {
  const cars: Car[] = []
  const passingMargin = 0.19
  function fleet(road: Car['road'], count: number, phase: number) {
    const first = cars.length
    for (let i = 0; i < count; i++) {
      const kind = (first + 3 * i + (count === 6 ? 4 : 0)) % 5
      const car = {
        x: 0,
        z: 0,
        dx: 0,
        dz: 0,
        yaw: 0,
        turn: 0,
        offset: 0,
        bend: 0,
        straight: 0,
        steer: 0,
        hx: 0,
        hz: 0,
        speed: 5,
        cruise: [10, 8.5, 7.5, 11, 9.6][kind],
        spin: 0,
        road,
        kind,
        progress: ((i + phase) * road.length) / count,
        blocked: 0,
        reverse: 0,
        repositioned: -10,
        prev: first + ((i + count - 1) % count),
        next: first + ((i + 1) % count),
        brake: false,
        hidden: false,
      }
      road.sample(car)
      cars.push(car)
    }
  }
  for (const x of [-44, 44]) for (const z of [-45, 45]) fleet(circuit(x, z, 31), 6, x === 44 ? 0.73 : 0.29)
  fleet(circuit(0, 0, 44), 9, 0.18)
  fleet(circuit(0, 0, 44, -1), 9, 0.71)
  // A pair of separating axes for each body, including a turning rider's
  // front wheel. A pedestrian has the same radius in every direction.
  let headingX = 0,
    headingZ = 0
  function clearance(c: Car, x: number, z: number, ride: boolean) {
    const a = x - c.x,
      b = z - c.z
    const u = c.hx,
      v = c.hz
    const width = c.kind === 3 ? 0.44 : 1.075,
      length = c.kind === 3 ? 1.27 : 2.17
    const front = Math.abs(a * u + b * v) - length
    const side = Math.abs(a * v - b * u) - width
    if (!ride) return Math.max(front, side) - 0.36
    const f = Math.abs(u * headingX + v * headingZ),
      t = Math.abs(v * headingX - u * headingZ)
    return Math.max(
      front - 1.27 * f - 0.44 * t,
      side - 1.27 * t - 0.44 * f,
      Math.abs(a * headingX + b * headingZ) - 1.27 - length * f - width * t,
      Math.abs(a * headingZ - b * headingX) - 0.44 - length * t - width * f
    )
  }
  function free(x: number, z: number, p: Point, ride: boolean, yaw = 0) {
    headingX = Math.sin(yaw)
    headingZ = Math.cos(yaw)
    for (const c of cars) {
      if (c.hidden || Math.abs(c.x - x) > 4 || Math.abs(c.z - z) > 4) continue
      const gap = clearance(c, x, z, ride)
      // Leave room for the wheels to straighten without pinning a walker.
      // The kerb has 9.5 cm of clearance beside a car at full offset.
      if (gap < (ride ? 0 : 0.07) && (ride || gap < clearance(c, p.x, p.z, false) - 0.00001)) return false
    }
    return true
  }
  // The collision hull remains conservative at the corners, but the
  // bumper sheds glancing contact along a rounded surface. A head-on
  // impact gets no lateral force and the rider must steer or reverse.
  function contact(x: number, z: number, yaw: number) {
    headingX = Math.sin(yaw)
    headingZ = Math.cos(yaw)
    for (const c of cars) {
      if (c.hidden || Math.abs(c.x - x) > 4 || Math.abs(c.z - z) > 4 || clearance(c, x, z, true) >= 0) continue
      const u = c.hx,
        v = c.hz
      const front = (x - c.x) * u + (z - c.z) * v
      const side = (x - c.x) * v - (z - c.z) * u
      const along = Math.abs(u * headingX + v * headingZ),
        cross = Math.abs(v * headingX - u * headingZ)
      const length = (c.kind === 3 ? 1.27 : 2.17) + 1.27 * along + 0.44 * cross
      const width = (c.kind === 3 ? 0.44 : 1.075) + 0.44 * along + 1.27 * cross
      const a = Math.sign(front) * Math.max(0, Math.abs(front) - length + 0.64)
      const b = Math.sign(side) * Math.max(0, Math.abs(side) - width + 0.64)
      const scale = Math.hypot(a, b)
      if (scale > 0.05) return { x: (u * a + v * b) / scale, z: (v * a - u * b) / scale }
    }
  }
  function reset(p: Point, ride: boolean, yaw = 0) {
    headingX = Math.sin(yaw)
    headingZ = Math.cos(yaw)
    // When loading a checkpoint, don't put a vehicle on top of the player.
    // Rejoin the visible queue on the far side of the district.
    for (const c of cars) if (clearance(c, p.x, p.z, ride) < 0.12) c.hidden = true
  }
  // Hold the opposing lights if a pedestrian has stopped a driver inside
  // a junction. The stop line is before the zebra, never across it.
  let moved = 0,
    px = 0,
    pz = 0
  function advance(time: number, dt: number, people: Point[], mounted: boolean, yaw = 0) {
    headingX = Math.sin(yaw)
    headingZ = Math.cos(yaw)
    const player = people[0]
    if (Math.hypot(player.x - px, player.z - pz) > 0.055) {
      moved = time
      px = player.x
      pz = player.z
    }
    for (const c of cars) {
      // A walker can be waiting several blocks behind the player when
      // a checkpoint reloads. Let the car clear them before rejoining.
      if (
        c.hidden &&
        (c.x - player.x) ** 2 + (c.z - player.z) ** 2 > 65 * 65 &&
        people.every((person) => clearance(c, person.x, person.z, false) >= 0.12)
      )
        c.hidden = false
      const front = cars[c.next]
      let space = ((front.progress - c.progress + c.road.length) % c.road.length) - 7.25
      // Anticipate curvature and the end of the green phase. Brake to the
      // stop line, not in a single frame when the lamps change colour.
      let limit = Math.min(c.cruise, Math.sqrt(25 + 8.6 * c.bend))
      for (let i = 0; i < crossings.length; i++) {
        const [x, z] = crossings[i]
        const across = Math.abs(c.dx) > 0.999
        const d = (x - c.x) * c.dx + (z - c.z) * c.dz
        if (d < 8.95 || d > 28 || Math.abs((x - c.x) * c.dz - (z - c.z) * c.dx) > 3.8) continue
        const green = phase(time, i, across) + (d - 9) / Math.max(4, c.speed) < 8
        if (
          !green ||
          cars.some(
            (o) => Math.abs(o.x - x) < 8.9 && Math.abs(o.z - z) < 8.9 && Math.abs(o.dx * c.dx + o.dz * c.dz) < 0.5
          )
        )
          space = Math.min(space, d - 9)
      }
      // The four flyover exits are unsignalled. Keep the bend clear
      // when a rider is approaching a crossing through the centre gap.
      if (mounted && time - moved < 2.8 && c.road.loop && c.bend > 1.95 && c.bend < 24) {
        const x = Math.sign(c.x) * 44,
          z = Math.sign(c.z) * 44
        const a = x - player.x,
          b = z - player.z
        const range = a * headingX + b * headingZ
        if (
          (Math.abs(a) < 12 && Math.abs(b) < 12) ||
          (range > 0 && range < 39 && Math.abs(a * headingZ - b * headingX) < 7)
        )
          space = Math.min(space, c.bend - 2)
      }
      const margin = Math.min(1, clamp((c.straight - 1) / 7, 0, 1), clamp((Math.abs(c.z) - 9) / 8, 0, 1) * 0.45 + 0.55)
      let shoulder = margin * (c.kind === 3 ? 0.25 : 0.61)
      for (let i = 0; !c.hidden && i < people.length; i++) {
        const a = people[i].x - c.x,
          b = people[i].z - c.z
        const ahead = a * c.dx + b * c.dz
        const side = b * c.dx - a * c.dz
        const bike = i === 0 && mounted
        if (ahead < (bike ? -19 : -4) || ahead > 26 || Math.abs(side) > 4) continue
        const along = Math.abs(c.dx * headingX + c.dz * headingZ)
        const across = Math.abs(c.dz * headingX - c.dx * headingZ)
        // Give a passing bike room on straight roads. Ease back in before
        // bends and bridge rails. A stationary queue cannot slide sideways.
        if (bike && along > 0.68 && side + c.offset >= -2.35 && side + c.offset < 0.32) {
          shoulder = margin * (c.kind === 3 ? 0.66 : 1.18)
        }
        const extent = (c.kind === 3 ? 1.27 : 2.17) + (bike ? 1.27 * along + 0.44 * across : 0.36)
        const width = (c.kind === 3 ? 0.44 : 1.075) + (bike ? 1.27 * across + 0.44 * along : 0.36)
        // On a straight, hold the lane if drifting to the shoulder would
        // squeeze someone waiting beside us. Keep the normal brake and
        // final hull check, including while the wheels straighten.
        if (
          !bike &&
          c.straight > 3 &&
          ahead < extent + 4 &&
          Math.abs(side - (shoulder - c.offset)) < width + passingMargin
        )
          shoulder = c.offset
        if (ahead < extent || Math.abs(side) > width + passingMargin) continue
        space = Math.min(space, ahead - extent - (bike ? 1.48 : 0.83))
      }
      space = Math.max(0, space)
      limit = Math.min(limit, Math.sqrt(10 * space))
      c.brake = c.speed > limit + 0.09 || limit < 1
      c.speed = Math.min(Math.max(limit, c.speed - dt * 7.8), c.speed + dt * 3.25, space / Math.max(1e-6, dt))
      // Two noses occasionally meet when the bike arrives mid-bend.
      // Let the driver check the mirrors, show reversing lamps, then make
      // room. Only on the flyover curves with no crossing lane behind us.
      const close =
        !c.hidden &&
        mounted &&
        c.road.loop &&
        c.straight < 8 &&
        Math.abs(c.x - player.x) < 4.5 &&
        Math.abs(c.z - player.z) < 4.5
      const gap = close ? clearance(c, player.x, player.z, true) : Infinity
      c.blocked = gap < 0.24 && c.speed < 0.5 ? c.blocked + dt : 0
      if (c.blocked > 0.26 && time - c.repositioned > 7) {
        c.reverse = 2.2
        c.repositioned = time
      }
      const rear = cars[c.prev]
      const room = ((c.progress - rear.progress + c.road.length) % c.road.length) - 5.7
      if (gap > 1.8 || room < 0.02) c.reverse = 0
      let travel = c.speed * dt
      if (c.reverse > 0) {
        c.reverse = Math.max(0, c.reverse - dt)
        c.speed = 0
        c.brake = false
        travel = -Math.min(room, 1.65 * dt * clamp((2.0 - c.reverse) * 4, 0, 1))
      }
      const prev = c.progress,
        old = c.offset,
        steer = c.steer
      const shift = travel > 0 ? clamp(shoulder - old, -travel * 0.19, travel * 0.19) : 0
      c.offset += shift
      c.steer += (Math.atan2(shift, Math.max(travel, 0.07)) - c.steer) * (1 - Math.exp(-dt * 12))
      c.progress = (c.progress + travel + c.road.length) % c.road.length
      c.road.sample(c)
      let unsafe = !c.hidden && clearance(c, player.x, player.z, mounted) < -0.00001
      if (!unsafe && !c.hidden && (c.turn || c.offset || c.reverse))
        for (let j = 1; j < people.length; j++) {
          const person = people[j]
          if (Math.abs(person.x - c.x) > 3 || Math.abs(person.z - c.z) > 3) continue
          if (clearance(c, person.x, person.z, false) < 0) {
            unsafe = true
            break
          }
        }
      if (unsafe) {
        c.reverse = 0
        c.progress = prev
        c.speed = 0
        c.offset = old
        c.steer = steer
        c.brake = true
        c.road.sample(c)
      } else c.spin += travel
    }
  }
  return { cars, advance, free, reset, contact }
}
