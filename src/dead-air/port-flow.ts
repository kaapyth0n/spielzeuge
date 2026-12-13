import type { Point } from './port'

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
    const s = direction > 0 ? car.progress : 2 * half - car.progress
    const f = s >= half ? -1 : 1
    let d = s % half,
      angle = 0,
      u = w,
      v = -h
    car.turn = 0
    if (d < 2 * w) {
      u = d - w
      car.turn = Math.min(d, 2 * w - d) < 6 ? direction : 0
    } else if ((d -= 2 * w) < bend) {
      angle = d / radius
      car.turn = direction
    } else if ((d -= bend) < 2 * h) {
      angle = Math.PI / 2
      v = d - h
      car.turn = Math.min(d, 2 * h - d) < 6 ? direction : 0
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
    car.yaw = Math.atan2(car.dx, car.dz)
  }
  return { length: half * 2, sample }
}

type Car = Point & {
  road: ReturnType<typeof circuit>
  progress: number
  turn: number
  dx: number
  dz: number
  yaw: number
  kind: number
  speed: number
  cruise: number
  brake: boolean
  next: number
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
        speed: 5,
        cruise: [10, 8.5, 7.5, 11, 9.6][kind],
        spin: 0,
        road,
        kind,
        progress: ((i + phase) * road.length) / count,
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
  // Measure clearance in the local frame of the car. When a rider mounts
  // immediately beside a door, always let them move out of a tight space.
  let headingX = 0,
    headingZ = 0
  function clearance(c: Car, x: number, z: number, ride: boolean) {
    const a = x - c.x,
      b = z - c.z
    const front = Math.abs(a * c.dx + b * c.dz) - (c.kind === 3 ? 1.66 : 2.55)
    const side = Math.abs(a * c.dz - b * c.dx) - (c.kind === 3 ? 0.85 : 1.36)
    if (!ride) return Math.max(front, side)
    return Math.max(
      front - 0.84 * Math.abs(c.dx * headingX + c.dz * headingZ),
      side - 0.84 * Math.abs(c.dz * headingX - c.dx * headingZ)
    )
  }
  function free(x: number, z: number, p: Point, ride: boolean, yaw = 0) {
    headingX = Math.sin(yaw)
    headingZ = Math.cos(yaw)
    for (const c of cars) {
      if (c.hidden || Math.abs(c.x - x) > 4 || Math.abs(c.z - z) > 4) continue
      const gap = clearance(c, x, z, ride)
      if (gap < 0 && gap < clearance(c, p.x, p.z, ride) - 0.00001) return false
    }
    return true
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
  function advance(time: number, dt: number, people: Point[], mounted: boolean, yaw = 0) {
    headingX = Math.sin(yaw)
    headingZ = Math.cos(yaw)
    for (const c of cars) {
      if (c.hidden && (c.x - people[0].x) ** 2 + (c.z - people[0].z) ** 2 > 65 * 65) c.hidden = false
      const front = cars[c.next]
      let space = ((front.progress - c.progress + c.road.length) % c.road.length) - 7.25
      let limit = c.turn ? 5 : c.cruise
      for (let i = 0; i < crossings.length; i++) {
        const [x, z] = crossings[i]
        const across = Math.abs(c.dx) > 0.999
        const d = (x - c.x) * c.dx + (z - c.z) * c.dz
        if (d < 8.95 || d > 25 || Math.abs((x - c.x) * c.dz - (z - c.z) * c.dx) > 2) continue
        const green = phase(time, i, across) < 8
        if (
          !green ||
          cars.some(
            (o) => Math.abs(o.x - x) < 8.9 && Math.abs(o.z - z) < 8.9 && Math.abs(o.dx * c.dx + o.dz * c.dz) < 0.5
          )
        )
          space = Math.min(space, d - 9)
      }
      for (let i = 0; !c.hidden && i < people.length; i++) {
        const a = people[i].x - c.x,
          b = people[i].z - c.z
        const ahead = a * c.dx + b * c.dz
        const extra = i === 0 && mounted ? 0.84 : 0
        if (
          ahead < (c.kind === 3 ? 1.66 : 2.55) + extra * Math.abs(c.dx * headingX + c.dz * headingZ) ||
          ahead > 20 ||
          Math.abs(a * c.dz - b * c.dx) >
            (c.kind === 3 ? 1.12 : 1.67) + extra * Math.abs(c.dz * headingX - c.dx * headingZ)
        )
          continue
        space = Math.min(space, ahead - (c.kind === 3 ? 2.36 : 3.37) - extra)
      }
      space = Math.max(0, space)
      limit = Math.min(limit, Math.sqrt(11 * space))
      c.brake = c.speed > limit + 0.14 || limit < 1
      c.speed = Math.min(limit, c.speed + dt * 3.25)
      const travel = Math.min(space, c.speed * dt)
      const prev = c.progress,
        player = people[0]
      c.progress = (c.progress + travel) % c.road.length
      c.road.sample(c)
      if (!c.hidden && clearance(c, player.x, player.z, mounted) < -0.00001) {
        c.progress = prev
        c.speed = 0
        c.brake = true
        c.road.sample(c)
      } else c.spin += travel
    }
  }
  return { cars, advance, free, reset }
}
