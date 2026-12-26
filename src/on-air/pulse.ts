// Anonymous statistics: which scene, which ride, won or lost, how long it took.
// Nothing here says who plays. The number of the visit lives only in the memory
// of the open page and is gone with it, so nobody can be recognised tomorrow.
// The server writes down the day and these fields, see server/pulse.
type Value = string | number | boolean | undefined

const OFF = 'on-air.quiet'
const HOME = 'spielzeuge.kapitonov.su'
const visit = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), (n) => n.toString(16).padStart(2, '0')).join('')
let id = ''

// Whoever asks sites not to track gets no counting either. A bot is not a player.
const refused = () => {
  const n = navigator as Navigator & { globalPrivacyControl?: boolean }
  return n.webdriver || n.globalPrivacyControl === true || n.doNotTrack === '1'
}
export function counting() {
  try {
    return !refused() && localStorage.getItem(OFF) === null
  } catch {
    // Without storage nobody could switch it off, so it stays off.
    return false
  }
}
export function setCounting(on: boolean) {
  try {
    if (on) localStorage.removeItem(OFF)
    else localStorage.setItem(OFF, '1')
  } catch {
    // Then it is off anyway.
  }
}
// Exactly what goes over the wire: short names and whole numbers.
export function letterOf(event: string, fields: Record<string, Value> = {}) {
  const out: Record<string, string | number> = { visit: (id ||= visit()), event }
  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined) continue
    out[key] = typeof value === 'string' ? value : Math.max(0, Math.min(99999, Math.round(Number(value)) || 0))
  }
  return JSON.stringify(out)
}
export function pulse(event: string, fields?: Record<string, Value>) {
  // Trying the game out on one's own computer does not count.
  if (location.hostname !== HOME || !counting()) return
  try {
    navigator.sendBeacon('/on-air/pulse', letterOf(event, fields))
  } catch {
    // The game never waits for its statistics.
  }
}
