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
  marks: Mark[]
  /** Which real objects have been seen. Does not reveal a source on a new save. */
  seen: number
  /** Log of evidence, never used to consume an item. */
  clues: number
  bus: number
  relay: number
  vera: number
  muted: boolean
  patch: number
  taps: string
  pattern: string
  round: number
  mistake: boolean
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
export const stage = (r: RadioSave) => (!r.bus ? 0 : !r.relay ? 1 : !r.vera ? 2 : 3)
export function frequencies(r: RadioSave): readonly number[] {
  return stations[stage(r)] ?? []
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
  // Only an ordered run can have made a later routing decision. Keep other
  // parts of a legacy checkpoint even if a receiver record was truncated.
  const bus = int(v.bus, 2),
    relay = bus ? int(v.relay, 2) : 0,
    vera = relay ? int(v.vera, 2) : 0
  const data: RadioSave = {
    on: v.on === true,
    freq: int(v.freq, maxFreq, minFreq, 899),
    marks: [],
    seen: int(v.seen, 15),
    clues: int(v.clues, 65535),
    bus,
    relay,
    vera,
    muted: v.muted === true,
    patch: int(v.patch, 7, 0, 7),
    round: int(v.round, 2),
    pattern:
      typeof v.pattern === 'string' && (v.round === 1 ? /^[.\-]{5}$/ : /^[.\-]{3}$/).test(v.pattern) ? v.pattern : '',
    mistake: v.mistake === true,
    taps: typeof v.taps === 'string' && /^[.\-]{0,4}$/.test(v.taps) ? v.taps : '',
    loadUntil: time(v.loadUntil),
    nextCover: time(v.nextCover),
    lock: 0,
    peak: 0,
  }
  if (!relay) {
    data.round = 0
    data.pattern = ''
    data.taps = !bus && /^\.{0,2}$/.test(data.taps) ? data.taps : ''
    data.mistake = false
  } else if (data.round === 2 || vera) {
    data.taps = data.pattern = ''
    data.mistake = false
  } else {
    const reply = [...data.pattern].reverse().join('')
    if (!reply.startsWith(data.taps) || data.taps.length >= reply.length) data.taps = ''
  }
  if (Array.isArray(v.marks)) {
    for (const m of v.marks.slice(-6)) {
      if (
        !m ||
        typeof m !== 'object' ||
        ![m.x, m.z, m.bearing, m.range].every(Number.isFinite) ||
        Math.abs(m.x) > 93 ||
        Math.abs(m.z) > 84 ||
        Math.abs(m.bearing) > Math.PI * 2 ||
        m.range < 0 ||
        m.range > 260 ||
        !frequencies(data).includes(m.freq)
      )
        continue
      data.marks.push({ x: m.x, z: m.z, bearing: m.bearing, range: m.range, freq: m.freq })
    }
  }
  return data
}
