// Only these slots belong to a playthrough. The mixer, controls, graphics,
// language, other games and any future unrelated entries must survive.
export const slots = {
  profile: 'dead-air.tape.1',
  port: 'dead-air.port.1',
  cup: 'dead-air.midnight.1',
  sunset: 'dead-air.sunset.3',
  sunsetArchive: 'dead-air.sunset.2',
  breakwater: 'dead-air.breakwater.2',
  breakwaterArchive: 'dead-air.breakwater.1',
  song: 'dead-air.89.9.side.1',
} as const
type Slot = (typeof slots)[keyof typeof slots]
const all = Object.values(slots)

// An older tab may resume from the back/forward cache or save the city
// on pagehide. It must not be able to put a deleted playthrough back.
export const resetMarker = 'dead-air.reset'
function revision() {
  try {
    return localStorage.getItem(resetMarker)
  } catch {
    return undefined
  }
}
let current = revision()
let played = false
export function replacedSave() {
  const latest = revision()
  return latest !== undefined && current !== undefined && latest !== current
}
export function hasProgress() {
  if (current === undefined) return played
  try {
    return played || all.some((key) => localStorage.getItem(key) !== null)
  } catch {
    return played
  }
}
export function writeProgress(key: Slot, value: unknown) {
  played = true
  try {
    if (current !== undefined && revision() === current) localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Keep playing in memory when the browser refuses a write.
  }
}

export function sessionOnly() {
  return current === undefined || revision() === undefined
}

export function eraseProgress(eraseSong: boolean, memoryOnly: boolean) {
  if (memoryOnly) {
    current = undefined
    played = false
    return true
  }
  const backup = new Map<Slot, string>()
  const next = String(Date.now()) + '-' + Math.random().toString(36).slice(2)
  try {
    if (current === undefined || revision() !== current) return false
    for (const key of all) {
      if (key === slots.song && !eraseSong) continue
      const data = localStorage.getItem(key)
      if (data !== null) backup.set(key, data)
    }
    // Invalidate writers before clearing any slot. A browser may permit
    // read/remove but reject setItem, leaving no way to restore a backup.
    localStorage.setItem(resetMarker, next)
    if (revision() !== next) throw Error('Could not mark the reset')
    for (const key of backup.keys()) {
      localStorage.removeItem(key)
      if (localStorage.getItem(key) !== null) throw Error('Could not erase ' + key)
    }
    current = next
    played = false
    return true
  } catch {
    // Storage has no multi-key transaction. Keep the current in-memory
    // game intact and restore any files already removed before the failure.
    for (const [key, data] of backup) {
      try {
        if (localStorage.getItem(key) === null) localStorage.setItem(key, data)
      } catch {}
    }
    try {
      if (revision() === next) {
        if (current == null) localStorage.removeItem(resetMarker)
        else localStorage.setItem(resetMarker, current)
      }
    } catch {}
    return false
  }
}
