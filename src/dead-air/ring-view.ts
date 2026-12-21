import type { Fighter } from './street-fight'
import type { openRing } from './ring-scene'

export interface Turn {
  field: Fighter[]
  elapsed: number
  offset: number
  wave: number
  round: number
  transition: number
  victor?: Fighter
  alarm: number
  lane: number
  current?: { age: number; lane: number; grounded: boolean }
  shake: number
  stop: number
  focus?: number
  audience?: number
  reduced?: boolean
  entrance?: number
}
let open: typeof openRing | undefined
let waiting = false
export function booth(duel: boolean) {
  let rig: ReturnType<typeof openRing>,
    failed = false
  function draw(c: CanvasRenderingContext2D, turn: Turn) {
    const target = c.canvas
    if (!target || !['game', 'preview', 'spar', 'entrance'].includes(target.id)) return false
    if (!open && !waiting && !failed) {
      waiting = true
      import('./ring-scene')
        .then((m) => (open = m.openRing))
        .catch(() => {
          failed = true
        })
        .finally(() => {
          waiting = false
        })
    }
    let live = false
    if (open && !failed) {
      try {
        if (!rig) {
          rig = open(duel, target.id === 'preview')
          if (!rig) failed = true
        }
        live = rig?.draw(c, turn) ?? false
      } catch {
        failed = true
      }
    }
    const layer = live ? 'webgl' : !open && waiting && !failed ? 'loading' : 'canvas'
    if (target.dataset.layer !== layer) target.dataset.layer = layer
    return live
  }
  function dispose() {
    try {
      rig?.dispose()
    } catch {
      /* Lost contexts are disposable. */
    }
    rig = undefined
  }
  return { draw, dispose }
}
