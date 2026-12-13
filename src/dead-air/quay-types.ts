import { line } from './story'
import type { Point } from './port'

export const packs = [
  { x: -14, z: 49, name: line('Красный рынок', 'Roter Markt', 'Red Market') },
  { x: 67, z: 19, name: line('Дети отлива', 'Kinder der Ebbe', 'Ebb Children') },
  { x: -34, z: -49, name: line('Лунный суд', 'Mondgericht', 'Moon Court') },
  { x: -22, z: 14, name: line('Смотритель', 'Der Wächter', 'The Warden') },
]
export type QuayInput = {
  x: number
  z: number
  attack: boolean
  heavy: boolean
  guard: boolean
  pulse: boolean
  jump: boolean
}
export type QuayMove =
  | 'idle'
  | 'walk'
  | 'run'
  | 'ready'
  | 'jump'
  | 'land'
  | 'dash'
  | 'guard'
  | 'parry'
  | 'jab'
  | 'cross'
  | 'kick'
  | 'heavy'
  | 'wind'
  | 'hurt'
  | 'down'
  | 'stun'
  | 'sweep'
  | 'dodge'
  | 'charge'
export type QuayEvent = Point & {
  kind:
    | 'start'
    | 'win'
    | 'flee'
    | 'hurt'
    | 'hit'
    | 'parry'
    | 'break'
    | 'dodge'
    | 'pulse'
    | 'slam'
    | 'wave'
    | 'charge'
    | 'fail'
    | 'rescued'
    | 'settled'
    | 'clatter'
    | 'rupture'
    | 'reactor'
    | 'splash'
    | 'block'
    | 'combo'
    | 'rage'
  pack: number
  amount: number
  key: number
}
export type QuayFighter = Point & {
  key: number
  model: number
  pack: number
  yaw: number
  hp: number
  maxHp: number
  role: 'hero' | 'rush' | 'wall' | 'echo'
  move: QuayMove
  progress: number
  impact: number
  side: -1 | 1
  flash: number
  guard: number
  speed: number
}
export type QuayThreat = Point & {
  key: number
  kind: 'jab' | 'rush' | 'heavy' | 'sweep' | 'wave' | 'slam'
  yaw: number
  reach: number
  radius: number
  arc: number
  progress: number
  eta: number
  live: boolean
}
export type QuayBoss = Point & {
  phase: 'idle' | 'wake' | 'tell' | 'slam' | 'recover' | 'wave' | 'stun' | 'rest' | 'down'
  progress: number
  side: -1 | 1
  hp: number
  vulnerable: boolean
  flash: number
}
export type QuayPod = Point & { side: -1 | 1; hp: number; maxHp: number; active: boolean; open: boolean; flash: number }

// Seconds from the fatal contact. These keys are shared by the world,
// the rig, the chart and the soundtrack. The encounter clock is stopped.
export const release = {
  crack: 0.39,
  breaker: 1.22,
  blast: 1.56,
  water: 2.98,
  service: 3.36,
  clear: 4.28,
  rescue: 1.17,
  wake: 1.72,
  street: 1.54,
  clatter: 0.73,
} as const

export interface Outcome {
  kind: 'win' | 'fail'
  pack: number
  elapsed: number
  duration: number
  bearing: number
  recovered: boolean
}
