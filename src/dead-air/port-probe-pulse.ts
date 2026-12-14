import type { RadioSave } from './port-probe-state'

// Every bulb and every audible edge use the same local transport. An
// unpowered set goes silent even when a different case is open in the log.
export function lineChoice(id: number, r: RadioSave) {
  return id === 0 ? r.bus : id === 1 ? r.relay : id === 2 ? r.vera : Number(r.muted)
}
function tap(t: number, duration: number, attack = 0.067) {
  if (t <= 0 || t >= duration) return 0
  if (t < attack) return t / attack
  const k = (duration - t) / (duration - attack)
  return k * k
}

export function signalStep(id: number, r: RadioSave, clock: number): number {
  if (lineChoice(id, r)) return 0
  switch (id) {
    case 0: {
      const t = (clock + 0.6) % 4.8
      return tap(t, 0.37) + tap(t - 0.39, 0.37) + tap(t - 0.78, 0.57)
    }
    case 1: {
      const t = (clock + 2.3) % 5.85
      return tap(t, 1.21, 0.39) + tap(t - 1.27, 0.32) + tap(t - 1.66, 0.48)
    }
    case 2: {
      const t = (clock + 1.65) % 5.15
      return tap(t, 0.87, 0.13) + tap(t - 1.21, 1.13, 0.13)
    }
    case 3: {
      const t = (clock + 0.96) % 4.32
      return tap(t, 0.35) + 0.73 * tap(t - 0.38, 0.39)
    }
    default:
      return 0
  }
}
