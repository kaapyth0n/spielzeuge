import type { Point } from './port'

// Heading yaw: Math.atan2(dx, dz). Clock and timers are in seconds.
// x points east, z points south. Surface of Port Aurora. All bridges open.
export interface Runner extends Point {
  voted?: boolean
  id: number // index in runners, same as the character (0 Vega, 1 Ruslan, 2 Kira)
  yaw: number // body
  bearing: number // motion heading, atan2(dx, dz), camera looks along it, starts at PI facing north
  speed: number
  energy: number // 0..100
  life: number // 0..100
  points: number
  hurt: number // flash decays from .5 to 0
  down: number // 0 alive, >0 incapacitated
  shell: number // shield timer
  stun: number // 0..0.65 short stun
  rush: number // dash timer 0..0.48
  cooldown: number
  wave: number // pulse 0..0.75
  link: number // -1 or index of a teammate within 6m
  rescued: number
  charge: number // 0..1 hold A at a station or by a downed teammate
  revives: number
}
export interface Family extends Point {
  id: number
  size: number // 1..3
  saved: boolean
  leader: number // -1 waiting or index of the runner guiding this family
  members: (Point & { yaw: number; speed: number })[]
  panic: number // 0..1
  boarded: number // .9..0 flash at the bus when just delivered
}
export interface Hunter extends Point {
  yaw: number
  mark: number // -1 patrol, >=0 chasing this runner
  warn: number // 0 inactive, >0 locking on, .84 down to 0
  strike: number // .32..0 visual
  hit: Point // locked target
  stun: number // 0 or time remaining
}
export interface Stop extends Point {
  id: number // 0 boosts speed, 1 illumination, 2 jam patrols
  active: number // 0 or perk timer
  cooldown: number
}
export interface Bus extends Point {
  yaw: number
  speed: number
  dwell: number // 0..12, remaining time at this stop
  next: Point
  pickup: number // 0..1 when just delivered
}
export interface Surge {
  clock: number // starts at 0, up to 174s
  duration: number
  runners: Runner[]
  groups: Family[]
  drones: Hunter[]
  stations: Stop[]
  bus: Bus
  siren: number // remaining seconds of storm warning (0..5)
  storm: number // storm duration remaining (0..9)
  total: number // number of people saved
  goal: number
  seed: number
  lit: number // bit per repaired station
  required: number // how many station repairs open the flood gate
}

export const limit = (n: number) => [158, 116, 91][Math.max(0, Math.min(2, n - 1))]
