import { berth } from './port-reunion'
import { StreetKit } from './kit-control'
import { Leap } from './port-leap'
import { readLoft } from './loft-state'
import { Loft } from './loft-wing'
import { Quay, packs, type QuayEvent } from './quay'
import { radioTick } from './port-probe-scan'
import { roomStep, type InteriorId } from './port-indoors'
import { isRoomId, roomOpen } from './room-plan'
import { readRadioSave } from './port-probe-state'
import {
  unpark,
  onPlatform,
  stations,
  stopFor,
  pumps,
  tunnel,
  clearView,
  clamp,
  counts,
  dist,
  lineOfSight,
  mix,
  open,
  pt,
  route,
  sites,
  turn,
  type Point,
} from './port'
import { line, type Text } from './story'
import type { Fx } from './engine'

export const PORT_SAVE = 'dead-air.port.1'
export const fresh = () => ({
  x: 0,
  z: 58,
  yaw: Math.PI,
  bearing: 0,
  clock: 0,
  ride: false,
  out: -1,
  memories: 0,
  answers: 0,
  heard: 0,
  found: 0,
  power: 0,
  cleared: 0,
  saved: 0,
  packages: 0,
  ending: -1,
  target: 0,
  escort: -1,
  job: -1,
  seconds: 0,
  integrity: 100,
  van: [] as Point[],
  below: false,
  crossing: 0,
  train: -1,
  drained: false,
  trainUsed: false,
  waiting: false,
  jams: 0,
  reserve: 0,
  known: 0,
  best: 0,
  moves: 0,
  room: 0 as InteriorId,
  rx: 0,
  rz: 3.12,
  ra: 0,
  ry: Math.PI,
  entered: 0,
  wired: 0,
  keepsakes: 0,
  props: 0,
  berth: 0,
  course: 0,
  victory: 0,
  ferries: 0,
  radio: readRadioSave(undefined),
  loft: readLoft(),
})
export type Port = ReturnType<typeof fresh>
export type Crew = {
  hero: number
  gear: number[]
  relations: number[]
  cash: number
  xp: number
  kit?: number
  purr?: number
}
export function readPort(): Port {
  const p = fresh()
  try {
    const obj = { ...p, ...JSON.parse(localStorage.getItem(PORT_SAVE) || 'null') }
    obj.radio = readRadioSave(obj.radio)
    obj.loft = readLoft(obj.loft)
    if (!Number.isInteger(obj.course) || obj.course < 0 || obj.course > 25 || obj.course === 8) obj.course = 0
    if (!Number.isInteger(obj.berth) || obj.berth < 0 || obj.berth > 2 || !obj.radio.vera || !(obj.victory & 8))
      obj.berth = 0
    if (
      !Object.entries(p).every(([key, v]) =>
        key === 'radio' || key === 'loft'
          ? true
          : Array.isArray(v)
          ? Array.isArray(obj[key]) &&
            obj[key].length <= 256 &&
            obj[key].every((q: Point) => q && Number.isFinite(q.x) && Number.isFinite(q.z))
          : typeof v === 'boolean'
          ? typeof obj[key] === 'boolean'
          : Number.isFinite(obj[key])
      )
    )
      return p
    if (obj.room) {
      if (
        !isRoomId(obj.room) ||
        obj.below ||
        obj.out >= 0 ||
        obj.train >= 0 ||
        obj.job >= 0 ||
        obj.escort >= 0 ||
        obj.ride ||
        dist(obj, sites[obj.room]) > 3.5
      )
        obj.room = 0
      else if (!roomOpen(obj.room, obj.rx, obj.rz, 0.319)) Object.assign(obj, { rx: 0, rz: 3.12, ra: 0, ry: Math.PI })
    }
    if (!obj.below) {
      unpark(obj, !!(obj.power & 32))
      for (const q of obj.van) unpark(q, !!(obj.power & 32))
    }
    if (
      obj.out < -1 ||
      obj.out > 5 ||
      ![obj.out, obj.escort, obj.job, obj.target].every(Number.isInteger) ||
      obj.escort < -1 ||
      obj.escort > 2 ||
      obj.job < -1 ||
      obj.job > 2 ||
      !sites[obj.target] ||
      obj.ending < -1 ||
      obj.ending > 2 ||
      !Number.isInteger(obj.train) ||
      obj.train < -1 ||
      obj.train > 2 ||
      obj.moves > 2 ||
      obj.moves < 0 ||
      !Number.isInteger(obj.moves) ||
      !(obj.below ? tunnel(obj.x, obj.z, 0.34) : open(obj.x, obj.z, !!(obj.power & 32), 0.34))
    )
      return p
    return { ...p, ...obj }
  } catch {
    return p
  }
}
export const bit = (n: number, i: number) => !!(n & (1 << i))
export const rescued = (p: Port) => counts.reduce((s, n, i) => s + (bit(p.saved, i) ? n : 0), 0)
export const countBits = (n: number) => {
  let b = 0
  for (; n; n = n & (n - 1)) b++
  return b
}
export const night = (p: Port) => Math.max(0, Math.sin((p.clock * Math.PI) / 230)) ** 2
export const hour = (p: Port) => (18 + (p.clock * 12) / 230) % 24
export const relays = [4, 5, 6, ...pumps]
export const cells = (p: Port) =>
  2 + p.reserve - countBits(p.power) - (p.escort >= 0 ? 1 : 0) - Number(p.radio.loadUntil > p.clock)
export const jobs = [
  [8, 4, 11],
  [10, 2, 13],
  [6, 9, 7],
]
export const extra = (p: Port) => Math.min(3, countBits(p.saved))
export const report = (ru: string, de: string, en: string, fx: Fx = 'coin') => ({ message: line(ru, de, en), fx })
export type Notice = { message: Text; fx: Fx }
export type DriverInput = {
  x: number
  z: number
  sprint: boolean
  jump?: boolean
  attack?: boolean
  heavy?: boolean
  guard?: boolean
}
const patrols = [
  [-44, 44, 0, 44],
  [44, 14, 44, -14],
  [-44, 14, -44, -14],
  [-88, -44, -21, -44],
  [70, -44, 8, -44],
  [44, 44, 88, 44],
  [-88, 14, 0, 14],
  [0, -14, 88, -14],
  [-44, -76, -44, -40],
  [0, 14, 0, 53],
  [0, -44, 0, -12],
  [88, -76, 88, -14],
  [-88, 14, -88, 76],
  [44, -76, 44, -44],
]
export function patrol(id: number, clock: number) {
  const [x, z, u, v] = patrols[id],
    length = Math.hypot(u - x, v - z)
  const t = ((clock * (2.5 + (id % 3) * 0.42)) / length + id * 0.43 + 0.55) % 2,
    forward = t < 1
  return {
    ...pt(mix(x, u, forward ? t : 2 - t), mix(z, v, forward ? t : 2 - t)),
    yaw: Math.atan2(u - x, v - z) + (forward ? 0 : Math.PI),
  }
}
function guard(id: number) {
  return { ...patrol(id, 0), id, stun: 0, alert: 0, lock: 0, pursuit: 0 }
}
export type Guard = ReturnType<typeof guard>
export const reach = (g: Guard) => (g.pursuit ? 17 : 13)
export class Tide {
  trafficFree?: (x: number, z: number) => boolean
  p: Port
  crew: Crew
  inform: (note: Notice) => void
  leap = new Leap()
  loft = new Loft()
  kit = new StreetKit()
  battle = new Quay((e) => this.record(e))
  events: (QuayEvent & { time: number })[] = []
  private bursting = false
  guards = patrols.map((_, i) => guard(i))
  stamina = 100
  cooldown = 0
  flash = 0
  grace = 0
  scan = 0
  speed = 0
  damage = 0
  sprint = false
  lean = 0
  bank = 0
  companionTide = 0
  overdrive = 0
  impact = 0
  cameraFree = 0
  vx = 0
  vz = 0
  walk = 0
  get waiting() {
    return this.p.waiting
  }
  set waiting(b: boolean) {
    this.p.waiting = b
  }
  exhaustion = false
  constructor(p: Port, crew: Crew, inform: (note: Notice) => void) {
    this.p = p
    this.crew = crew
    this.inform = inform
    this.kit.sync(this)
    this.loft.restore(this)
    for (const g of this.guards) Object.assign(g, patrol(g.id, p.clock))
    if ((p.escort >= 0 || p.out >= 0) && !p.van.length) p.van.push(pt(p.x, p.z))
  }
  private record(e: QuayEvent) {
    const p = this.p
    if (e.kind === 'parry') this.kit.add(2)
    this.events.push({ ...e, time: p.clock })
    if (this.events.length > 52) this.events.shift()
    if (e.kind === 'start') {
      p.radio.on = false
      this.inform({
        message:
          e.pack === 3
            ? line(
                'Помехи Смотрителя заглушили местный дрон.',
                'Der Wächter stört die Drohne am Kai.',
                'The Warden is jamming the local drone.'
              )
            : packs[e.pack].name,
        fx: 'boost',
      })
    } else if (e.kind === 'rage') {
      this.inform(
        report(
          'Двойной удар! Бей второй кулак. Две волны — два прыжка.',
          'Doppelschlag! Triff die zweite Faust. Zweimal springen.',
          'Double strike! Punish the second fist. Jump both waves.',
          'boom'
        )
      )
    } else if (e.kind === 'fail') {
      this.recover()
      this.inform(
        report(
          'Тебя вытащили. Сменишь тактику?',
          'Du bist in Sicherheit. Andere Taktik?',
          'They pulled you out. Try another approach?',
          'boom'
        )
      )
    } else if (e.kind === 'flee') {
      this.inform(report('Погоня сорвалась', 'Verfolger abgeschüttelt', 'You shook them off', 'select'))
    } else if (e.kind === 'win') {
      if (p.course === 1 + e.pack) p.course = 0
      p.victory |= 1 << e.pack
      this.gain(e.pack === 3 ? 720 : 230, e.pack === 3 ? 410 : 140)
      if (e.pack === 3) {
        if (p.radio.vera) p.course = 9
        this.inform(
          report(
            'Смотритель чистит канал. Восточный и западный мосты свободны.',
            'Der Wächter räumt den Kanal. Beide Außenbrücken sind frei.',
            'The Warden dredges the canal. East and west crossings are clear.'
          )
        )
      } else if (p.victory === 7) {
        this.inform(
          report(
            'Три передатчика молчат. Смотритель ждёт у канала.',
            'Drei Sender sind still. Der Wächter wartet am Kanal.',
            'Three transmitters are silent. The Warden awaits by the canal.'
          )
        )
      } else
        this.inform(
          report(
            'Передатчик заглушён. Патруль ушёл. +140 ₡',
            'Sender still. Patrouille abgezogen. +140 ₡',
            'Transmitter down. Patrol recalled. +140 ₡'
          )
        )
    }
  }
  private recover() {
    this.kit.clear()
    const p = this.p,
      refuge = this.active(4) && p.z < 0 ? sites[4] : pt(0, 58)
    this.abandon()
    this.leap.reset()
    this.grace = 6
    p.ride = false
    p.x = refuge.x
    p.z = refuge.z
    p.integrity = 100
    p.bearing = 0
    p.yaw = Math.PI
    p.target = this.goal()
    this.vx = this.vz = 0
  }
  get crossingBridge() {
    return [this.p, ...this.p.van].some((a) => Math.abs(a.z) < 8 && Math.abs(a.x) < 5)
  }
  get bridge() {
    return bit(this.p.power, 5)
  }
  get radius() {
    return (
      9 +
      (this.p.berth === 2 ? 4 : 0) +
      this.crew.gear[1] +
      Number(this.crew.hero === 2) * 2 +
      Number(this.crew.purr === 2) * 2
    )
  }
  get destination() {
    const p = this.p
    if (p.out >= 0) return p.out + 28
    if (p.train >= 0) return stopFor[p.train]
    if (p.job >= 0) return jobs[p.job][p.moves]
    if (p.below && p.target < 19)
      return stations.reduce((a, b) => (dist(sites[a], sites[p.target]) < dist(sites[b], sites[p.target]) ? a : b))
    if (!p.below && p.target >= 23) return stations.reduce((a, b) => (dist(sites[a], p) < dist(sites[b], p) ? a : b))
    return p.target
  }
  get swell() {
    return this.p.drained ? 0 : clamp((Math.cos((this.p.clock * Math.PI) / 12) + 0.12) * 2, 0, 1)
  }
  get surgeIn() {
    const p = this.p
    return Math.ceil(((this.swell > 0.58 ? 5.4 : 18.6) - (p.clock % 24) + 24) % 24)
  }
  flooded(q: Point) {
    if (this.p.drained || onPlatform(q)) return false
    if (
      (this.active(23) && Math.abs(q.x + 44) < 5) ||
      (this.active(24) && Math.abs(q.x - 44) < 5) ||
      (this.active(25) && Math.abs(q.z + 44) < 5)
    )
      return false
    return true
  }
  get inWater() {
    if (this.p.clock < this.companionTide || !this.p.below) return false
    return (
      (!this.kit.protectedWater(this) && this.flooded(this.p)) ||
      (this.tail && !this.kit.protectedWater(this, true) && this.flooded(this.tail))
    )
  }
  get circuit() {
    return pumps.filter((id) => this.active(id)).length
  }
  cross(i: number) {
    const p = this.p
    if (p.out >= 0 || !stations.includes(i) || this.range > 8 || p.job >= 0 || p.train >= 0) return
    p.below = !p.below
    this.kit.sync(this)
    p.ride = false
    p.x = sites[i].x
    p.z = sites[i].z
    p.bearing = p.z > 0 ? 0 : Math.PI
    p.yaw = p.z > 0 ? Math.PI : 0
    if (p.escort >= 0) p.van = [pt(p.x, p.z)]
    this.waiting = false
    this.grace = 3
    this.vx = this.vz = 0
    if (p.below && p.escort < 0) p.target = this.circuit >= 2 ? 26 : p.x < 0 ? 23 : 24
    else if (p.target === i || (p.target >= 23 && !p.below)) p.target = this.goal()
    this.inform(
      p.below
        ? report(
            'Прилив каждые 24 секунды. На платформах сухо.',
            'Alle 24 Sekunden Flut. Die Bahnsteige bleiben trocken.',
            'Surges every 24 seconds. Platforms stay dry.',
            'select'
          )
        : report('Снова на воздухе', 'Wieder an der Luft', 'Back above ground', 'jump')
    )
  }
  dispatch(id: number) {
    const p = this.p
    if (!p.below || this.circuit < 2 || p.escort >= 0 || p.drained || p.train >= 0 || p.trainUsed) return
    if (id === 3) {
      p.drained = true
      this.gain(180, 120)
      this.inform(
        report(
          'Тоннели осушены. Поезд остался на дне.',
          'Tunnel trocken. Der Zug bleibt am Grund.',
          'Tunnels drained. The train stays on the bottom.'
        )
      )
    } else if (!bit(p.saved, id)) {
      p.train = id
      p.crossing = 29
      this.inform(
        report('Успей к последнему вагону!', 'Erreiche den letzten Wagen!', 'Reach the last carriage!', 'boost')
      )
    }
  }
  private underground(dt: number) {
    const p = this.p
    if (p.train >= 0) {
      p.crossing -= dt
      if (p.crossing <= 0) {
        p.train = -1
        this.inform(
          report(
            'Поезд ушёл. Вызови его повторно из центра.',
            'Zug verpasst. Erneut in der Mitte rufen.',
            'Train missed. Call it again at the hub.',
            'hit'
          )
        )
      } else if (dist(p, sites[this.destination]) <= 3.3) {
        p.saved |= 1 << p.train
        p.train = -1
        p.trainUsed = true
        p.target = this.goal()
        this.gain(280, 150)
        this.inform(
          report(
            'Пассажиры в безопасности. Рельсы под водой.',
            'Fahrgäste in Sicherheit. Die Gleise sind überflutet.',
            'Passengers safe. Tracks lost to the flood.'
          )
        )
      }
    }
    if (this.inWater && this.swell > 0.58) {
      p.integrity -= dt * (p.keepsakes & 8 ? 8 : 16)
      this.flash = 0.22
      this.damage = 5
      if (p.integrity <= 0) {
        const station = stations.reduce((a, b) => (dist(p, sites[a]) < dist(p, sites[b]) ? a : b))
        this.kit.clear()
        this.abandon()
        p.train = -1
        p.target = station
        p.integrity = 100
        p.x = sites[station].x
        p.z = sites[station].z
        this.inform(
          report(
            'Волна смыла след. Возврат на платформу.',
            'Welle zu stark. Zurück am Bahnsteig.',
            'Lost in the surge. Back on the platform.',
            'boom'
          )
        )
      }
    }
  }
  get tail() {
    return this.p.van[0]
  }
  get range() {
    return this.tail ? dist(this.p, this.tail) : 0
  }
  get crowd() {
    const arr = this.p.van
    if (!arr.length) return []
    if (this.p.out >= 0) return [arr[0]]
    const targets = [arr[0]]
    for (const q of arr) if (dist(q, targets[targets.length - 1]) > 1.3 && targets.length < 3) targets.push(q)
    return targets
  }
  active(id: number) {
    return (
      bit(this.p.power, id === 12 ? 5 : id) ||
      (id === 6 && this.p.ending === 1) ||
      (id === 4 && this.crew.relations[3] === 3)
    )
  }
  visible(id: number) {
    if (id >= 28) return this.p.out === id - 28
    if (this.p.below) return id >= 19
    if (id >= 23) return false
    return !sites[id].secret || bit(this.p.known, id) || dist(this.p, sites[id]) < 8
  }
  nearest() {
    if (this.p.room || this.battle.active || this.leap.elevated) return -1
    let best = 3.45,
      index = -1
    sites.forEach((s, i) => {
      const d = dist(s, this.p)
      if (d < best && this.visible(i) && (!s.secret || !bit(this.p.found, i)) && clearView(s, this.p, this.p.below)) {
        best = d
        index = i
      }
    })
    return index
  }
  goal() {
    const p = this.p
    if (p.escort >= 0) return this.active(4) && dist(p, sites[4]) < dist(p, sites[3]) ? 4 : 3
    if (p.saved === 7) {
      if (p.ending >= 0 && p.ending !== 2 && [14, 15, 16].some((i) => !bit(p.found, i))) return 13
      return p.ending === 2 ? 9 : 7
    }
    return [0, 1, 2].filter((i) => !bit(p.saved, i)).sort((a, b) => dist(p, sites[a]) - dist(p, sites[b]))[0]
  }
  gain(xp: number, cash: number) {
    this.crew.cash += cash
    this.crew.xp += xp
  }
  ride() {
    if (this.p.room || this.battle.active || !this.leap.canRide) return
    if (this.p.escort >= 0 || this.p.out >= 0) {
      this.waiting = !this.waiting
      this.inform(
        this.waiting
          ? report('Группа ждёт в укрытии.', 'Gruppe wartet in Deckung.', 'Group taking cover.', 'select')
          : report('За мной!', 'Folgt mir!', 'Follow me!', 'select')
      )
      return
    }
    if (this.p.below) return
    this.p.ride = !this.p.ride
    this.kit.releaseBike()
    this.vx = this.vz = this.lean = this.cameraFree = this.bank = this.overdrive = 0
    if (this.p.ride) this.p.yaw = Math.PI - this.p.bearing
    this.inform(
      this.p.ride
        ? report('Мотор запущен', 'Motor an', 'Engine online', 'boost')
        : report('Пешком', 'Zu Fuß', 'On foot', 'select')
    )
  }
  switch(id: number) {
    const p = this.p
    if (id === 12) id = 5
    if (
      p.train >= 0 ||
      (id === 6 && p.ending === 1) ||
      (id === 5 && this.bridge && this.crossingBridge) ||
      !relays.includes(id) ||
      (!this.active(id) && cells(p) < 1) ||
      (id === 4 && this.crew.relations[3] === 3)
    )
      return
    p.wired |= 1 << id
    p.power ^= 1 << id
    this.inform(
      this.active(id)
        ? report('Питание есть', 'Strom an', 'Power connected')
        : report('Батарея снята', 'Zelle entnommen', 'Cell recovered', 'select')
    )
    if (p.below && p.escort < 0 && this.active(id)) p.target = this.circuit >= 2 ? 26 : 25 === id ? 23 : 25
    else if (p.escort >= 0) p.target = this.goal()
  }
  escort(id: number) {
    const p = this.p
    if (id > 2 || id < 0 || p.out >= 0 || p.escort >= 0 || p.job >= 0 || bit(p.saved, id) || !cells(p)) return
    p.ride = false
    p.escort = id
    p.course = 0
    if (p.berth === 1 && dist(berth, p) < dist(sites[this.goal()], p)) p.course = 9
    p.van = [pt(p.x, p.z)]
    this.waiting = false
    p.target = this.goal()
    this.grace = 3
    this.inform(
      report(
        'Не отрывайся от группы. Веди к зелёному кресту.',
        'Bleib bei der Gruppe. Zum grünen Kreuz.',
        'Stay close. Lead the group to a green cross.',
        'select'
      )
    )
  }
  deposit(id: number) {
    const p = this.p
    const dock = id === -1 && p.berth === 1 && dist(berth, p) < 3.05
    if (
      p.escort < 0 ||
      !(dock || id === 3 || (id === 4 && this.active(4))) ||
      !this.tail ||
      dist(dock ? berth : sites[id], this.tail) > 10
    )
      return
    p.course = 0
    p.saved |= 1 << p.escort
    this.gain(240, 150)
    p.escort = -1
    p.van = []
    this.waiting = false
    p.integrity = 100
    p.target = this.goal()
    this.inform(
      report('Перекличка окончена. Все здесь!', 'Appell beendet. Alle da!', 'Roll call complete. Everyone made it!')
    )
  }
  discover(id: number) {
    const p = this.p
    if ((!sites[id]?.secret && id !== 27) || bit(p.found, id)) return
    p.known |= 1 << id
    p.found |= 1 << id
    if (id >= 17) p.reserve++
    this.gain(60, 40)
    if (p.target === id) p.target = p.below ? 26 : this.goal()
  }
  win(id: number) {
    const p = this.p
    if (bit(p.cleared, id)) return
    p.cleared |= 1 << id
    if (id > 2) p.reserve++
  }
  deliveryTime(job: number) {
    return [51, 48, 38][job] + (this.crew.relations[2] === 3 ? 8 : 0) + (this.p.keepsakes & 4 ? 5 : 0)
  }
  delivery(job: number) {
    const p = this.p
    if (p.out >= 0 || p.escort >= 0 || p.job >= 0) return
    p.job = job
    p.seconds = this.deliveryTime(job)
    p.moves = 0
    this.inform(
      report(
        'Доставь три посылки по меткам.',
        'Drei Pakete an den Markierungen abliefern.',
        'Three drops. Follow the markers.',
        'boost'
      )
    )
  }
  stroll(id: number) {
    const p = this.p
    if (p.room || p.out >= 0 || p.below || p.escort >= 0 || p.job >= 0 || this.crew.hero === id || bit(p.memories, id))
      return
    p.out = id
    p.ride = false
    p.van = [pt(p.x, p.z)]
    this.waiting = false
    this.grace = 3
    this.inform(report('Пойдём пешком. Не спеши.', 'Zu Fuß. Lass dir Zeit.', 'Let’s walk. Take your time.', 'select'))
  }
  remember(answer: number) {
    const p = this.p,
      id = p.out
    if (id < 0 || this.nearest() !== 28 + id || this.range >= 8) return
    p.memories |= 1 << id
    if (answer === 1) {
      p.answers |= 1 << id
      p.reserve++
    }
    this.crew.relations[id] = Math.min(3, this.crew.relations[id] + 1)
    this.gain(100, answer === 0 ? 150 : 0)
    this.abandon()
  }
  abandon() {
    const p = this.p
    p.van = []
    p.out = -1
    if (p.escort >= 0 && p.course === 9) p.course = 0
    p.escort = -1
    p.train = -1
    p.job = -1
    p.moves = 0
    p.target = this.goal()
    this.waiting = false
  }
  get pulsePeriod() {
    return 8 - this.crew.gear[1] * 0.6 - Number(this.crew.relations[5] === 3) * 1.5 + this.kit.extraPeriod
  }
  pulse() {
    if (this.p.room) return
    if (this.loft.active) return this.loft.pulse(this)
    this.kit.sync(this)
    if (this.cooldown > 0 && !this.kit.second(this, night(this.p))) return
    this.cooldown = this.pulsePeriod
    this.scan = 0.75
    if (this.kit.deploy(this)) return
    this.bursting = true
    let n = 0
    if (!this.p.below)
      for (const g of this.guards)
        if (!g.stun && dist(g, this.p) < this.radius && lineOfSight(g, this.p)) {
          g.stun = 5.5
          g.pursuit = g.alert = 0
          n++
        }
    this.p.jams += n
    this.inform(
      n
        ? report('Патруль оглушён', 'Patrouille betäubt', 'Patrol stunned', 'boost')
        : report('Поиск эха', 'Echosuche', 'Echo scan', 'jump')
    )
  }
  tick(dt: number, input: DriverInput) {
    const p = this.p,
      c = this.crew
    if (c.relations[3] === 3) p.power &= ~(1 << 4)
    p.clock += dt
    this.kit.tick(this, dt)
    this.cooldown = Math.max(0, this.cooldown - dt)
    this.scan = Math.max(0, this.scan - dt)
    this.flash = Math.max(0, this.flash - dt)
    this.grace = Math.max(0, this.grace - dt)
    if (this.events.length && p.clock - this.events[0].time > 1.3) this.events.shift()
    if (p.room) {
      this.bursting = false
      roomStep(this, dt, input)
      return
    }
    if (this.loft.tick(this, dt, input)) {
      this.bursting = false
      this.damage = Math.max(0, this.damage - dt)
      for (const g of this.guards) this.watch(g, dt)
      return
    }
    this.leap.start(this, dt, !!input.jump && (!this.battle.active || this.battle.speed > 0.1))
    const len = Math.hypot(input.x, input.z)
    this.sprint = input.sprint && len > 0.1 && !this.exhaustion
    if (this.sprint) {
      this.stamina = Math.max(0, this.stamina - dt * this.kit.cost(this) * (c.purr === 1 ? 0.78 : 1))
      if (this.stamina === 0) this.exhaustion = true
    } else {
      this.stamina = Math.min(100, this.stamina + dt * (13 + c.gear[2] * 2) * this.kit.regen)
      if (this.stamina >= 26) this.exhaustion = false
    }
    const speed = p.ride
      ? (this.sprint ? 19 : 11.5) +
        c.gear[0] +
        Number(c.relations[0] === 3) * 2 +
        (c.hero === 0 ? 1 : 0) +
        (c.purr === 3 ? 2 : 0)
      : this.sprint
      ? 7.2
      : 4.65
    const a = p.bearing,
      k = 1 - Math.exp(-dt * (this.leap.air ? (len < 0.02 ? 1.95 : 10.4) : 15)),
      scale = (speed * this.battle.speed) / Math.max(1, len)
    if (p.ride) {
      const steer = clamp(input.x, -1, 1)
      const throttle = clamp(-input.z, -1, 1)
      const forward = this.vx * Math.sin(p.yaw) + this.vz * Math.cos(p.yaw)
      this.kit.steer(this, dt, steer, throttle, forward, input.sprint)
      this.overdrive = Math.max(0, this.overdrive - dt)
      // Vega's corner exit. Hold boost through the corner and straighten up
      // under power. A collision, braking or releasing boost cancels the line.
      if (bit(p.cleared, 8) && this.sprint && forward > 8 && throttle > 0.45 && !this.impact) {
        if (Math.abs(steer) > 0.54 && !this.overdrive) this.bank = Math.min(0.57, this.bank + dt)
        else if (Math.abs(steer) < 0.29 && this.bank) {
          if (this.bank >= 0.24) {
            this.overdrive = 0.41 + this.bank * 0.77
            this.stamina = Math.min(100, this.stamina + 14)
          }
          this.bank = 0
        }
      } else this.overdrive = this.bank = 0
      const burst = this.overdrive ? 9 : this.kit.launch && this.sprint ? 7 : 0
      const target = throttle >= 0 ? (speed + burst) * throttle : 4.2 * throttle
      const rate = throttle !== 0 && target * forward >= 0 ? 2.65 : 6.5
      const velocity = this.kit.coast
        ? Math.hypot(this.vx, this.vz) * Math.exp(-dt * 0.24)
        : mix(forward, target, 1 - Math.exp(-dt * rate))
      const turnRate = this.kit.coast ? 3.35 : 2.76 - clamp(Math.abs(velocity) / 16, 0, 1) * 0.86
      p.yaw -= steer * turnRate * dt
      this.lean = mix(this.lean, steer * clamp(velocity / 25, -0.13, 0.37), 1 - Math.exp(-dt * 7))
      const grip = 1 - Math.exp(-dt * (this.kit.coast ? 4.3 : this.sprint ? 6 : 11))
      const slip = (this.vx * Math.cos(p.yaw) - this.vz * Math.sin(p.yaw)) * (1 - grip)
      // On an unpowered slide the side-slip comes out of the remaining
      // momentum. Steering by itself cannot accelerate the bike.
      const drive = this.kit.coast ? Math.sqrt(Math.max(0, velocity ** 2 - slip ** 2)) : velocity
      this.vx = drive * Math.sin(p.yaw) + slip * Math.cos(p.yaw)
      this.vz = drive * Math.cos(p.yaw) - slip * Math.sin(p.yaw)
      this.cameraFree = Math.max(0, this.cameraFree - dt)
      if (!this.cameraFree && (Math.abs(velocity) > 0.3 || Math.abs(steer) > 0.01))
        p.bearing = turn(a, Math.PI - p.yaw, 1 - Math.exp(-dt * 10))
    } else {
      this.lean = this.bank = this.overdrive = 0

      this.vx = mix(this.vx, (input.x * Math.cos(a) - input.z * Math.sin(a)) * scale, k)
      this.vz = mix(this.vz, (input.z * Math.cos(a) + input.x * Math.sin(a)) * scale, k)
    }
    const prev = pt(p.x, p.z)
    const before = Math.hypot(this.vx, this.vz)
    let yielded = false
    const free = (x: number, z: number) => {
      if (p.below) return tunnel(x, z)
      if (!this.leap.free(this, x, z)) return false
      if (!this.trafficFree || this.trafficFree(x, z)) return true
      yielded = true
      return false
    }
    if (free(p.x + dt * this.vx, p.z)) p.x += dt * this.vx
    else this.vx = 0
    if (free(p.x, p.z + dt * this.vz)) p.z += dt * this.vz
    else this.vz = 0
    this.speed = dist(p, prev) / dt
    this.impact = Math.max(0, this.impact - dt)
    if (p.ride && !yielded && before - this.speed > 6 && this.impact <= 0) {
      this.overdrive = this.bank = 0
      this.impact = 0.38
      this.kit.crash()
      this.stamina = Math.max(0, this.stamina - 24)
      if (p.job >= 0) p.seconds -= 1.5
      this.inform(
        p.job >= 0
          ? report('Удар! −1,5 с', 'Aufprall! −1,5 s', 'Impact! −1.5 s', 'hit')
          : report('Сбавь скорость', 'Tempo runter', 'Slow down', 'hit')
      )
    }
    this.kit.travel(this, this.speed * dt)
    if (!p.ride && this.speed > 0.1) p.yaw = turn(p.yaw, Math.atan2(this.vx, this.vz), k)
    this.leap.end(this)
    const size = Math.max(1, len)
    this.battle.step(this, dt, {
      x: (input.x * Math.cos(a) - input.z * Math.sin(a)) / size,
      z: (input.z * Math.cos(a) + input.x * Math.sin(a)) / size,
      jump: !!input.jump,
      attack: !!input.attack,
      heavy: !!input.heavy,
      guard: !!input.guard,
      pulse: this.bursting,
    })
    this.bursting = false
    this.walk += this.speed * dt
    if (p.escort >= 0 || p.out >= 0) this.follow(dt)
    if (p.job >= 0) {
      p.seconds -= dt
      if (p.seconds <= 0) {
        this.abandon()
        this.inform(
          report('Срок вышел. Вернись в кафе.', 'Zeit um. Zurück zum Imbiss.', 'Time up. Return to the diner.', 'hit')
        )
      } else if (dist(p, sites[this.destination]) < 4) {
        p.moves++
        if (p.moves === 3) {
          if (!bit(p.packages, p.job)) p.reserve++
          p.packages |= 1 << p.job
          p.best = Math.max(p.best, Math.ceil(p.seconds))
          this.gain(130, 100)
          this.abandon()
          this.inform(
            report('Посылки доставлены! +100 ₡', 'Alle Pakete zugestellt! +100 ₡', 'Delivery complete! +100 ₡')
          )
        } else this.inform(report('Есть! Дальше.', 'Weiter!', 'Delivered. Next stop.'))
      }
    }
    if (!p.below) for (let i = 14; i < 19; i++) if (dist(sites[i], p) < (this.scan > 0 ? 24 : 7)) p.known |= 1 << i
    this.damage = Math.max(0, this.damage - dt)
    if (!this.damage && !this.battle.active) p.integrity = Math.min(100, p.integrity + dt * (p.escort >= 0 ? 1 : 3))
    radioTick(this, dt)
    if (p.below) this.underground(dt)
    else for (const g of this.guards) this.watch(g, dt)
  }
  private follow(dt: number) {
    const p = this.p
    let tail = this.tail
    if (dist(p, p.van[p.van.length - 1]) > 0.42) p.van.push(pt(p.x, p.z))
    if (p.van.length > 180) {
      p.van = route(tail, p, this.bridge, p.below)
      p.van.unshift(tail)
    }
    if (this.waiting) return
    let step = (p.out >= 0 ? 5.1 : this.kit.tow ? 7.7 : 4.15 + Number(this.crew.relations[1] === 3) * 0.65) * dt
    while (step > 0 && p.van.length > 2 && this.range > 2.2) {
      tail = this.tail
      const target = p.van[1],
        d = dist(tail, target)
      if (d <= step) {
        p.van.shift()
        step -= d
      } else {
        tail.x = mix(tail.x, target.x, step / d)
        tail.z = mix(tail.z, target.z, step / d)
        break
      }
    }
  }
  private watch(g: Guard, dt: number) {
    const p = this.p,
      crew = this.crew
    const home = patrol(g.id, p.clock),
      local = g.id < 3 ? g.id : -1
    const safe =
      p.ending === 2 ||
      (p.ending === 1 && night(p) > 0.56) ||
      (g.id >= 10 && extra(p) < 2) ||
      (local >= 0 && bit(p.cleared, local)) ||
      (g.id === 0 && this.battle.active && this.battle.pack === 0 && this.battle.elapsed < 10) ||
      (bit(p.victory, 3) && dist(p, berth) < 9 && dist(g, berth) < 17) ||
      (g.id === 6 && ((this.battle.active && this.battle.pack === 3) || bit(p.victory, 3))) ||
      (g.id === 0 && bit(p.victory, 0)) ||
      (g.id === 1 && bit(p.victory, 1)) ||
      (g.id === 3 && bit(p.victory, 2)) ||
      ((g.id === 1 || g.id === 2 || g.id === 0) && bit(p.victory, 3)) ||
      (g.id === 9 && !p.saved) ||
      (g.id === 2 && crew.relations[4] === 3)
    g.stun = safe ? 1 : Math.max(0, g.stun - dt)
    g.lock = Math.max(0, g.lock - dt)
    if (g.stun) {
      g.alert = g.pursuit = 0
      return
    }
    const tail = this.tail
    const hidden = this.kit.phase > 0 || this.loft.active
    const group =
      p.escort >= 0 &&
      tail &&
      (!this.waiting || dist(tail, g) < 5) &&
      (hidden ? !this.kit.linked(this) : dist(tail, g) < dist(p, g))
    const q = group ? tail : p
    if (this.kit.distract(this, g, q, dt)) return
    const d = dist(q, g)
    const angle = Math.atan2(q.x - g.x, q.z - g.z)
    const noise = p.ride ? 10 : this.sprint ? 6 : 2.6
    if (hidden && !group) g.pursuit = g.alert = 0
    const spot =
      (!hidden || group) &&
      (g.pursuit || d < noise || Math.cos(g.yaw - angle) > 0.65) &&
      d < reach(g) &&
      lineOfSight(g, q)
    const jam = this.active(6)
    g.alert = clamp(g.alert + dt * (spot ? (jam ? 0.65 : 1.55) : -1.1), 0, 1)
    if (g.alert >= 1) g.pursuit = 3.2
    else g.pursuit = Math.max(0, g.pursuit - dt)
    const hunt = g.pursuit > 0
    const target = hunt ? q : home
    g.yaw = turn(g.yaw, hunt ? angle : home.yaw, dt * 6)
    const k = Math.min(1, (dt * (hunt ? (jam ? 4.1 : 6.7 + extra(p) * 0.4) : 5)) / Math.max(0.01, dist(g, target)))
    g.x = mix(g.x, target.x, k)
    g.z = mix(g.z, target.z, k)
    if (hunt && d < 2.8 && !this.grace && !g.lock && spot) {
      if (this.kit.reflect(this, !!group)) {
        g.stun = 5.5
        g.alert = g.pursuit = 0
        p.jams++
        return
      }
      g.lock = p.escort === 0 && !p.saved ? 2.85 : 2.2
      this.flash = 0.5
      this.damage = 9
      this.grace = 1.35
      p.integrity -= Math.round(
        (group ? 41 : p.escort < 0 && p.job < 0 ? 22 : 35) -
          (p.escort === 0 && !p.saved ? 8 : 0) -
          (g.id === 0 && this.battle.active && this.battle.pack === 0 ? 11 : 0) -
          crew.gear[2] * 3 -
          (crew.hero === 1 ? 4 : 0)
      )
      if (p.integrity <= 0) {
        const escort = p.escort >= 0
        this.battle.reset()
        this.recover()
        this.inform(
          escort
            ? report(
                'Сигнал потерян. Группа вернулась в укрытие.',
                'Signal weg. Gruppe wieder im Schutzraum.',
                'Signal lost. Group back at the shelter.',
                'boom'
              )
            : report(
                'Связь потеряна. Возврат в безопасную зону.',
                'Signal weg. Zurück im sicheren Gebiet.',
                'Signal lost. Returned to safety.',
                'boom'
              )
        )
      } else
        this.inform(
          report(
            'Обрыв связи! Уходи за угол или дай импульс.',
            'Störung! Um die Ecke oder Puls auslösen.',
            'Signal dropping! Turn a corner or pulse.',
            'hit'
          )
        )
    }
  }
}
