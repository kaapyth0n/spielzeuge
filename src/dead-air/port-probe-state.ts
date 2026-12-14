import { line, type Text } from './story'

export type Mark = {
  x: number
  z: number
  /** Clockwise from north, just like p.bearing. */
  bearing: number
  freq: number
  /** Metres. Passive bearings do not measure range. */
  range: number
}

export type RadioSave = {
  on: boolean
  freq: number
  /** Active notebook. Other notebooks stay intact when changing the dial. */
  marks: Mark[]
  focus: number
  archive: Mark[][]
  /** Which real objects have been seen. Does not reveal a source on a new save. */
  seen: number
  /** Log of evidence, never used to consume an item. */
  clues: number
  bus: number
  relay: number
  vera: number
  muted: boolean
  patch: number
  fuse: boolean
  taps: string
  pattern: string
  round: number
  mistake: boolean
  /** Check individual notes only after an entire answer has missed. */
  assist: boolean
  loadUntil: number
  nextCover: number
  lock: number
  /** Best signal seen since stepping onto the street or moving the dial. */
  peak: number
}

const stations: readonly number[][] = [[892], [913], [888, 910]]
export const minFreq = 880,
  maxFreq = 929
export const chapters = [
  line('Обратный звонок', 'Der Rückruf', 'Return call'),
  line('Нулевой билет', 'Fahrkarte Null', 'Ticket zero'),
  line('По ту сторону воды', 'Jenseits des Wassers', 'Across the water'),
  line('Две чашки', 'Zwei Tassen', 'Two cups'),
]
/** A lead is a physical transmitter, not a chapter number. You may log the
 * hydrophone on sight, but both land circuits are needed to talk back. */
export function openLine(r: RadioSave, n: number): boolean {
  if (r.vera) return false
  if (n === 0) return !r.bus
  if (n === 1) return !r.relay
  return n === 2 && (!!(r.seen & 4) || !!(r.bus && r.relay))
}
export function nextLine(r: RadioSave) {
  return r.vera ? 3 : !r.bus ? 0 : !r.relay ? 1 : 2
}
export const stage = (r: RadioSave) => (openLine(r, r.focus) ? r.focus : nextLine(r))
export function frequencies(r: RadioSave, n = stage(r)): readonly number[] {
  return stations[n] ?? []
}
export function readings(r: RadioSave, n: number): Mark[] {
  return n === stage(r) ? r.marks : r.archive[n] ?? []
}
/** Called also just after routing a circuit. Use the actual notebook index
 * here, not stage(), which may already point to the next unresolved circuit. */
export function switchLine(r: RadioSave, n: number) {
  if (n === r.focus || (n !== 3 ? !openLine(r, n) : !r.vera)) return
  if (r.focus < 3) r.archive[r.focus] = r.marks
  r.marks = r.archive[n] ?? []
  if (n < 3) r.archive[n] = []
  r.focus = n
  r.lock = r.peak = 0
}

export type FieldObject = {
  id: 'callbox' | 'relay' | 'buoy' | 'horn'
  name: Text
  x: number
  z: number
  yaw: number
}
export const fieldObjects: FieldObject[] = [
  { id: 'callbox', x: -57, z: 20.96, yaw: Math.PI, name: line('Аварийный телефон', 'Notrufsäule', 'Emergency phone') },
  { id: 'relay', x: 31, z: -22.03, yaw: 0, name: line('Шкаф диспетчера', 'Schaltkasten', 'Dispatch cabinet') },
  { id: 'buoy', x: 56, z: 8.44, yaw: 0, name: line('Портовый гидрофон', 'Hafenhydrofon', 'Harbour hydrophone') },
  {
    id: 'horn',
    x: -13,
    z: 22.07,
    yaw: Math.PI,
    name: line('Уличный репродуктор', 'Straßenlautsprecher', 'Street loudspeaker'),
  },
]

export function readRadioSave(value: unknown): RadioSave {
  const v = (value && typeof value === 'object' ? value : {}) as Partial<RadioSave>
  const int = (n: unknown, max: number, min = 0, fallback = 0) =>
    typeof n === 'number' && Number.isInteger(n) && n >= min && n <= max ? n : fallback
  const time = (n: unknown) => (typeof n === 'number' && Number.isFinite(n) && n >= 0 ? n : 0)
  // Older saves always include bus. A valid zero can now mean the north
  // circuit was repaired first. Reject later decisions for corrupt roots.
  const bus = int(v.bus, 2),
    relay = bus || v.bus === 0 ? int(v.relay, 2) : 0,
    vera = bus && relay ? int(v.vera, 2) : 0
  const data: RadioSave = {
    on: v.on === true,
    freq: int(v.freq, maxFreq, minFreq, 899),
    marks: [],
    focus: int(v.focus, 3),
    archive: [[], [], []],
    seen: int(v.seen, 15),
    clues: int(v.clues, 65535),
    bus,
    relay,
    vera,
    muted: v.muted === true,
    fuse: v.fuse === true,
    patch: int(v.patch, 7, 0, 7),
    round: int(v.round, 2),
    pattern:
      typeof v.pattern === 'string' && (v.round === 1 ? /^[.\-]{5}$/ : /^[.\-]{3}$/).test(v.pattern) ? v.pattern : '',
    mistake: v.mistake === true,
    assist: false,
    taps: typeof v.taps === 'string' && /^[.\-]{0,4}$/.test(v.taps) ? v.taps : '',
    loadUntil: time(v.loadUntil),
    nextCover: time(v.nextCover),
    lock: 0,
    peak: 0,
  }
  if (!bus || !relay) {
    data.round = 0
    data.pattern = ''
    data.taps = !bus && /^\.{0,2}$/.test(data.taps) ? data.taps : ''
    data.mistake = false
  } else if (data.round === 2 || vera) {
    data.taps = data.pattern = ''
    data.mistake = false
  } else {
    const reply = [...data.pattern].reverse().join('')
    // An old in-flight response was already checked one note at a time.
    // On new first attempts even an incorrect, incomplete answer survives.
    data.assist = !!reply && v.assist !== false
    data.mistake = data.assist && data.mistake
    if ((data.assist && !reply.startsWith(data.taps)) || data.taps.length >= reply.length) data.taps = ''
  }
  data.focus = stage(data)
  // Legacy saves have only their current marks. A bad archived angle or
  // carrier must never pollute a good notebook or create an extra source.
  for (let n = 0; n < 3; n++) {
    const active = n === data.focus
    const input = active ? v.marks : Array.isArray(v.archive) ? v.archive[n] : undefined
    if (!Array.isArray(input)) continue
    const marks = active ? data.marks : data.archive[n]
    for (const m of input.slice(-6)) {
      if (
        !m ||
        typeof m !== 'object' ||
        ![m.x, m.z, m.bearing, m.range].every(Number.isFinite) ||
        Math.abs(m.x) > 93 ||
        Math.abs(m.z) > 84 ||
        Math.abs(m.bearing) > Math.PI * 2 ||
        m.range < 0 ||
        m.range > 260 ||
        !frequencies(data, n).includes(m.freq)
      )
        continue
      marks.push({ x: m.x, z: m.z, bearing: m.bearing, range: m.range, freq: m.freq })
    }
  }
  return data
}
