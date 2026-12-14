import type * as T from 'three'
import { Stage } from './cut-places-kit'
import { studio, cinema, broadcast } from './cut-places-radio'
import { garage, metro } from './cut-places-track'
import { date, diner } from './cut-places-window'

const rooms = { studio, cinema, broadcast, date, diner, garage }
export function placeShot(
  scene: T.Scene,
  camera: T.PerspectiveCamera,
  key: keyof typeof rooms | 'metro',
  phase: 'in' | 'win' | 'loss'
) {
  const stage = new Stage(scene, camera)
  return key === 'metro' ? metro(stage, phase === 'win') : rooms[key](stage)
}
