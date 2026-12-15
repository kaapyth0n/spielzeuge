// The studio stores button choices and a score. No recorded audio or
// synthesizer objects are part of the save. Old profiles have no sleeve.
export const emptySleeve = () => ({
  found: 0,
  selected: -1,
  ready: 0,
  scenes: Array.from({ length: 6 }, () => ({
    memory: 0,
    slight: 0,
    replied: false,
    pledge: 0,
    cut: 0,
    heart: 0,
    trust: 0,
    mix: 0,
    bpm: 0,
    pattern: [0, 0, 0, 0, 0],
  })),
})
export type Sleeve = ReturnType<typeof emptySleeve>
export type Pressing = Sleeve['scenes'][number]
export function readSleeve(input: unknown): Sleeve {
  const fresh = emptySleeve()
  if (!input || typeof input !== 'object') return fresh
  const obj = input as Sleeve
  const int = (val: number, n: number, min = 0) => Number.isInteger(val) && val >= min && val <= n
  if (!Array.isArray(obj.scenes) || obj.scenes.length !== 6) return fresh
  const parsed = emptySleeve()
  parsed.found = int(obj.found, 4095) ? obj.found : 0
  parsed.ready = Number.isFinite(obj.ready) && obj.ready > 0 ? obj.ready : 0
  parsed.selected = int(obj.selected, 5, -1) ? obj.selected : -1
  for (const [id, q] of obj.scenes.entries()) {
    if (
      !q ||
      !int(q.cut, 3) ||
      !int(q.slight, 3) ||
      !int(q.pledge, 2) ||
      !int(q.heart, 2) ||
      !int(q.trust, 2) ||
      !int(q.mix, 1) ||
      !int(q.bpm, 3)
    )
      continue
    const { slight, pledge, cut, heart, trust, mix, bpm, pattern } = q
    if (!Array.isArray(pattern) || pattern.length !== 5 || pattern.some((v) => !int(v, 255))) continue
    const owned = (parsed.found >> (id * 2)) & 3
    if (cut ? !pledge || (owned & cut) !== cut || !trust || (heart && trust !== 2) : heart || trust) continue
    if ((pattern[3] && !(owned & 1)) || (pattern[4] && !(owned & 2))) continue
    parsed.scenes[id] = {
      memory: int(q.memory, 3) ? q.memory : 0,
      replied: q.replied === true,
      slight,
      pledge,
      cut,
      heart,
      trust,
      mix,
      bpm,
      pattern: pattern.slice(),
    }
  }
  if (parsed.selected >= 0 && !canCall(parsed.scenes[parsed.selected])) parsed.selected = -1
  return parsed
}
export const canCall = (q: Pressing) => q.cut !== 0 && q.trust === 2
export const collection = (s: Sleeve, id: number) => (s.found >>> (id * 2)) & 3
export function recordField(s: Sleeve, i: number) {
  if (!Number.isInteger(i) || i < 0 || i > 11 || s.found & (1 << i)) return false
  s.found |= 1 << i
  return true
}
export const speed = [102, 114, 124, 138]
export const initialPattern = [
  [0x55, 0xea, 0x55, 0x28, 0x80],
  [0x11, 0x99, 0x45, 0x04, 0x20],
  [0x55, 0xdd, 0x92, 0x44, 0x80],
  [0x11, 0x25, 0x53, 0x08, 0x80],
  [0x45, 0x1d, 0x69, 0x42, 0x20],
  [0x55, 0x95, 0xcd, 0x20, 0x88],
]
// Use at least one note on two different tracks. Silent rests elsewhere
// are valid. Both street recordings must be audible for the third cut.
export function playable(pattern: number[]) {
  return pattern.filter(Boolean).length >= 2
}
export function both(q: Pressing) {
  return q.mix === 1 && !!q.pattern[3] && !!q.pattern[4]
}
export function choose(s: Sleeve, id: number, cut: number) {
  const q = s.scenes[id]
  if (!q || q.cut || !q.pledge || cut < 1 || cut > 3 || !Number.isInteger(cut)) return false
  const heard = collection(s, id)
  if ((heard & cut) !== cut || (cut === 3 && !signature(q, id))) return false
  q.cut = cut
  q.trust = q.pledge === cut || cut === 3 ? 2 : 1
  return true
}
export function reconcile(s: Sleeve, id: number) {
  const q = s.scenes[id]
  if (!q || q.trust !== 1 || collection(s, id) !== 3 || !both(q)) return false
  q.trust = 2
  return true
}

// A musical signature only fixes the interval between the two field
// tracks. Moving both around the beat preserves it. A rest and a hit
// must remain, so saturating every pad never qualifies.
export const answerAfter = [1, 4, 3, 5, 2, 6]
export function answerTo(v: number, id: number) {
  const n = answerAfter[id]
  return ((v << n) | (v >>> (8 - n))) & 255
}
export function fitsPhrase(pattern: number[], id: number) {
  const [, , , a, b] = pattern
  return !!(a && b && a !== 255 && a !== b && answerTo(a, id) === b)
}
export const signature = (q: Pressing, id: number) => !!q.mix && fitsPhrase(q.pattern, id)
