// How late the hands, the headphones and the screen of this player usually are,
// in ticks. Measured while playing on the beat, kept on the device.
const HANDS = 'on-air.hands'
export function hands() {
  try {
    return Number(localStorage.getItem(HANDS)) || 0
  } catch {
    return 0
  }
}
export function remember(shift: number) {
  try {
    localStorage.setItem(HANDS, shift.toFixed(2))
  } catch {
    // Private mode: measured again next time.
  }
}
