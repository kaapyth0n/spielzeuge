import {
  carry,
  deliverySeconds,
  emptyCourier,
  emptyRun,
  parcelImpact,
  readCourier,
  relayPulse,
  type Handoff,
  type DeliveryResult,
} from './courier'
import { courierNotice } from './courier-copy'
import { readAfterglow } from './cab-aftermath'
import { complete } from './cab-lines'
import { script } from './voice-lines'
import { Companion } from './port-companion'
import { walkLine, writeBeat } from './walk-phrase'
import { byTrace } from './port-walk-spots'
import { parkAngle, roomForBike, steerBike } from './port-chassis'
import { guard, patrol, patrols, Patrol } from './port-patrol'
import { emptyAirwaves, readAirwaves, repair } from './port-airwaves'
import { berth } from './port-reunion'
import { StreetKit } from './kit-control'
import { Leap, recoverBank } from './port-leap'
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

import { neighbours, readDaywalk } from './street-life'
import { lightHere, remember, noticeWork, stationEffects, tidyStreet, clipsEquipment } from './street-work'
export { patrol, reach, type Guard } from './port-patrol'
export const PORT_SAVE = 'dead-air.port.1'
export const fresh = () => ({
  x: 0,
  z: 58,
  yaw: Math.PI,
  bearing: 0,
  clock: 0,
  visitedPort: false,
  windowSeat: 0, // 1 over the air, 2 side by side
  ride: false,
  out: -1,
  memories: 0,
  answers: 0,
  motifs: 0,
  heard: 0,
  inbox: 0,
  lastCall: -1,
  romanticCalls: 0,
  street: 0,
  listensOnFoot: 0,
  fitted: 0,
  tried: 0,
  daywalk: [] as number[],
  landing: 0, // 2 bits per group. 0 bus (incl. legacy saves), 1 clinic, 2 ferry, 3 metro
  knocks: 0,
  synchrony: 0,
  sluice: 0, // Each of the three pressure valves can answer once.
  favours: 0,
  found: 0,
  power: 0,
  cleared: 0,
  saved: 0,
  packages: 0,
  ending: -1,
  airwaves: emptyAirwaves(),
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
  lifted: false,
  rangeLights: 0,
  damBest: 0,
  dispatch: 0,
  taxi: 0,
  courier: emptyCourier(),
  afterglow: 0, // Two bits per taxi destination. 1 and 2 are the two installations.
  radio: readRadioSave(undefined),
  loft: readLoft(),
})
export type Port = ReturnType<typeof fresh>
export type Crew = {
  dockLights?: number
  dockCut?: number
  hero: number
  gear: number[]
  relations: number[]
  cash: number
  xp: number
  kit?: number
  purr?: number
  sleeve?: { scenes: { heart: number; trust?: number }[] }
}
export function readPort(): Port {
  const p = fresh()
  try {
    const save = JSON.parse(localStorage.getItem(PORT_SAVE) || 'null')
    const obj = { ...p, ...save }
    obj.memories = Number.isInteger(obj.memories) ? obj.memories & 63 : 0
    obj.answers = Number.isInteger(obj.answers) ? obj.answers & obj.memories : 0
    obj.motifs = Number.isInteger(obj.motifs) && obj.motifs >= 0 ? obj.motifs & 0x3fffffff : 0
    if (
      obj.out >= 0 &&
      (bit(obj.memories, obj.out) || obj.below || obj.train >= 0 || obj.job >= 0 || obj.escort >= 0)
    ) {
      obj.out = -1
      if (obj.escort < 0) {
        obj.van = []
        obj.waiting = false
      }
    }
    if (obj.out < 0 && obj.target >= 28 && (!bit(obj.memories, obj.target - 28) || obj.below)) obj.target = 0
    obj.inbox = (obj.inbox | obj.heard) & 0x7fffffff
    if (!Number.isInteger(obj.lastCall) || obj.lastCall < 0 || obj.lastCall > 30 || !(obj.inbox & (1 << obj.lastCall)))
      obj.lastCall = -1
    obj.romanticCalls &= obj.inbox
    obj.listensOnFoot &= 15
    tidyStreet(obj)
    obj.daywalk = readDaywalk(obj.daywalk)
    obj.lifted = obj.lifted === true
    obj.rangeLights = [1, 2].includes(obj.rangeLights) ? obj.rangeLights : 0
    if (obj.rangeLights) obj.known |= 1 << 15
    obj.damBest = Number.isSafeInteger(obj.damBest) && obj.damBest > 0 && obj.damBest < 100000000 ? obj.damBest : 0
    obj.dispatch = Number.isInteger(obj.dispatch) ? obj.dispatch & 511 : 0
    obj.taxi = Number.isInteger(obj.taxi)
      ? obj.taxi & 7 & (obj.dispatch | (obj.dispatch >> 3) | (obj.dispatch >> 6))
      : 0
    obj.courier = readCourier(save?.courier, obj)
    obj.afterglow = readAfterglow(obj)
    obj.landing &= 63
    obj.knocks &= 7
    obj.sluice = Number.isInteger(obj.sluice) && obj.sluice >= 0 && obj.sluice <= 7 ? obj.sluice : 0
    obj.synchrony = Number.isInteger(obj.synchrony) ? obj.synchrony & obj.sluice : 0
    obj.favours &= obj.saved & 7
    obj.radio = readRadioSave(obj.radio)
    obj.loft = readLoft(obj.loft)
    if (!Number.isInteger(obj.ending) || obj.ending < -1 || obj.ending > 2) obj.ending = -1
    obj.airwaves = readAirwaves(obj.airwaves, obj)
    if (repair(obj, 0)) obj.wired |= 112
    if (!Number.isInteger(obj.course) || obj.course < 0 || obj.course > 28 || obj.course === 8) obj.course = 0
    if (!Number.isInteger(obj.berth) || obj.berth < 0 || obj.berth > 2 || !obj.radio.vera || !(obj.victory & 8))
      obj.berth = 0
    if (![1, 2].includes(obj.windowSeat) || obj.saved !== 7 || obj.ending < 0 || !obj.radio.vera) obj.windowSeat = 0
    if (obj.windowSeat === 2 && !obj.berth) obj.windowSeat = 1
    if (
      !Object.entries(p).every(([key, v]) =>
        key === 'courier' || key === 'radio' || key === 'loft' || key === 'airwaves' || key === 'daywalk'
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
      recoverBank(obj)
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
function landed(p: Port, group: number, stop: number) {
  const pos = group * 2
  return (p.landing & ~(3 << pos)) | (stop << pos)
}
export const rescued = (p: Port) => counts.reduce((s, n, i) => s + (bit(p.saved, i) ? n : 0), 0)
export const countBits = (n: number) => {
  let b = 0
  for (; n; n = n & (n - 1)) b++
  return b
}
export const trainWindow = (p: Port) => 29 + countBits(p.synchrony || 0)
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
export class Tide {
  private courierKit = -1
  lastHandoff?: Handoff
  lastDelivery?: DeliveryResult
  readonly partner = new Companion()
  trafficFree?: {
    (x: number, z: number, yaw?: number): boolean
    contact?(x: number, z: number, yaw: number): Point | undefined
  }
  p: Port
  crew: Crew
  inform: (note: Notice) => void
  leap = new Leap()
  loft = new Loft()
  kit = new StreetKit()
  battle = new Quay((e) => this.record(e))
  events: (QuayEvent & { time: number })[] = []
  private bursting = false
  patrol = new Patrol()
  guards = patrols.map((_, i) => guard(i))
  tune = -1
  gold = false
  takeOff = 0
  flyingStart = 0
  straight = 0
  recharging = false
  stamina = 100
  // A walk to a moving person is temporary. Keep the saved itinerary.
  visiting = -1
  tea = 0
  reliefUntil = 0
  cooldown = 0
  flash = 0
  grace = 0
  scan = 0
  speed = 0
  damage = 0
  sprint = false
  lean = 0
  bars = 0
  braking = false
  roll = 0
  private pinned = 0
  get reverseHint() {
    return this.p.ride && this.pinned >= 0.68
  }
  bank = 0
  companionTide = 0
  airPocket = 0
  vented = -1
  overdrive = 0
  impact = 0
  cameraFree = 0
  cameraDistance = 1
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
    if (p.job >= 0) {
      this.cooldown = p.courier.cooldown
      this.stamina = p.courier.stamina
      this.exhaustion = p.courier.exhaustion
      this.impact = p.courier.impact
    }
    this.crew = crew
    this.inform = inform
    this.checkWalk()
    this.kit.sync(this)
    this.loft.restore(this)
    if (bit(p.victory, 3)) this.battle.restoreDredger()
    for (const g of this.guards) Object.assign(g, patrol(g.id, p.clock))
    if ((p.escort >= 0 || p.out >= 0) && !p.van.length) p.van.push(pt(p.x, p.z))
    if (p.out >= 0) this.partner.join(this)
    // Initialise street positions before either camera or map samples the save.
    neighbours(this)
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
    } else if (e.kind === 'rescued') {
      this.recover()
    } else if (e.kind === 'settled' && e.amount) {
      this.inform(
        report(
          'Рыбаки вытащили тебя на берег. Сменишь тактику?',
          'Die Fischer haben dich an Land gezogen. Andere Taktik?',
          'The fishers pulled you ashore. Try another approach?',
          'boom'
        )
      )
    } else if (e.kind === 'flee') {
      this.inform(report('Погоня сорвалась', 'Verfolger abgeschüttelt', 'You shook them off', 'select'))
    } else if (e.kind === 'win') {
      if (p.course === 1 + e.pack) p.course = 0
      this.gain(e.pack === 3 ? 720 : 230, e.pack === 3 ? 410 : 140)
      if (e.pack === 3 && p.radio.vera) p.course = 9
    } else if (e.kind === 'settled') {
      if (e.pack === 3) {
        this.inform(
          report(
            'Ника в эфире. Передатчик на дне. Смотритель снова чистит канал.',
            'Hier ist Nika. Der Sender ist versunken. Der Wächter räumt den Kanal.',
            'Nika on air. The jammer sank. The Warden is clearing the canal again.'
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
      } else if (e.pack === 0) {
        this.inform(
          report(
            'Просят передать с рынка. «Голубой огонь видим. Открываем лавки».',
            'Eine Meldung vom Markt. „Wir sehen das blaue Licht. Die Stände öffnen wieder.“',
            'Word from the market. “We see the blue light. Opening the stalls.”'
          )
        )
      } else if (e.pack === 1) {
        this.inform(
          report(
            'Рыбаки услышали друг друга. На восточном пирсе снова ловят их волну.',
            'Die Fischer hören einander. Am Ostpier ist ihre Frequenz wieder frei.',
            'The fishers can hear each other. Their channel is clear at the east pier.'
          )
        )
      } else {
        this.inform(
          report(
            'Старая дамба на связи. На частоте суда теперь перекличка ночной смены.',
            'Der alte Deich meldet sich. Auf der Frequenz des Gerichts ruft die Nachtschicht ihre Leute auf.',
            'Old Levee calling. The night shift is taking roll on the Court’s frequency.'
          )
        )
      }
    }
  }
  // A checkpoint during the fade must never load a dead avatar into a
  // fresh encounter. The ordinary checkpoint of an airborne win stays valid.
  battleCheckpoint() {
    const p = this.p
    if (this.battle.outcome?.kind !== 'fail' || this.battle.outcome.recovered) return this.leap.saved(p)
    const home = this.active(4) && p.z < 0 ? sites[4] : pt(0, 58)
    return { ...p, x: home.x, z: home.z, integrity: 100, bearing: 0, yaw: Math.PI, target: this.goal() }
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
  get cacheRadius() {
    return (repair(this.p, 1) ? 42 : 24) + (this.p.rangeLights === 2 ? 10 : 0)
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
    if (!p.below && p.target >= 23 && p.target < 28)
      return stations.reduce((a, b) => (dist(sites[a], p) < dist(sites[b], p) ? a : b))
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
    if (this.p.clock < Math.max(this.companionTide, this.airPocket) || !this.p.below) return false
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
    this.patrol.dismiss()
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
    if (p.below && p.sluice === 7 && p.target === 19 && i === 19 && !bit(p.found, 27) && p.escort < 0) p.target = 27
    else if (p.below && p.escort < 0) p.target = this.circuit >= 2 ? 26 : p.x < 0 ? 23 : 24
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
      p.crossing = trainWindow(p)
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
        p.landing = landed(p, p.train, 3)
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
      const lit = lightHere(p)
      if (lit) remember(p, 0)
      p.integrity -= dt * (p.keepsakes & 8 ? 8 : 16) * (bit(p.favours, 2) ? 0.6 : 1) * (lit ? 0.42 : 1)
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
    if (id >= 28) return !this.p.below && this.p.out === id - 28
    if (this.p.below) return id >= 19
    if (id >= 23) return false
    return !sites[id].secret || bit(this.p.known, id) || dist(this.p, sites[id]) < 8
  }
  nearest() {
    if (this.p.room || this.battle.active || this.battle.outcome || this.leap.elevated) return -1
    let best = 3.45,
      index = -1
    sites.forEach((s, i) => {
      const d = dist(s, this.p)
      if (d < best && this.visible(i) && (!s.secret || !bit(this.p.found, i)) && clearView(s, this.p, this.p.below)) {
        best = d
        index = i
      }
    })
    if (index < 0 && this.p.out >= 0 && !this.p.below && byTrace(this.p, this.p.out)) return 28 + this.p.out
    return index
  }
  // Keepsakes never become map pins or steal the main use button.
  walkTrace() {
    const p = this.p
    if (
      !p.memories ||
      p.below ||
      p.room ||
      p.ride ||
      p.out >= 0 ||
      p.escort >= 0 ||
      p.job >= 0 ||
      p.train >= 0 ||
      this.battle.active ||
      this.battle.outcome ||
      this.leap.elevated ||
      this.loft.active ||
      p.radio.on ||
      this.nearest() >= 0
    )
      return -1
    for (let id = 0; id < 6; id++) {
      const place = sites[id + 28]
      if (bit(p.memories, id) && ((dist(place, p) < 3.45 && clearView(place, p, false)) || byTrace(p, id))) return id
    }
    return -1
  }
  goal() {
    const p = this.p
    if (p.escort >= 0) return this.active(4) && dist(p, sites[4]) < dist(p, sites[3]) ? 4 : 3
    if (p.saved === 7) {
      if (p.radio.vera && p.ending >= 0 && (!p.windowSeat || (p.berth && p.windowSeat === 1))) return 3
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
    if (this.p.room || this.battle.active || this.battle.outcome || !this.leap.canRide) return
    if (this.p.escort >= 0 || this.p.out >= 0) {
      this.waiting = !this.waiting
      if (this.p.out >= 0) {
        this.inform({ message: walkLine(this.p.out, this.waiting ? 'wait' : 'follow'), fx: 'select' })
        return
      }
      if (this.p.escort === 0) {
        this.inform({ message: script[this.waiting ? 'lada-halt' : 'lada-go'], fx: 'select' })
        return
      }
      this.inform(
        this.waiting
          ? report('Группа ждёт в укрытии.', 'Gruppe wartet in Deckung.', 'Group taking cover.', 'select')
          : report('За мной!', 'Folgt mir!', 'Follow me!', 'select')
      )
      return
    }
    if (this.p.below) return
    if (!this.p.ride) {
      const yaw = parkAngle(this, Math.PI - this.p.bearing)
      if (yaw === undefined) {
        this.inform(
          report(
            'Здесь тесно. Выйди на дорогу.',
            'Zu eng. Geh auf die Straße.',
            'Too tight. Step into the street.',
            'select'
          )
        )
        return
      }
      this.p.yaw = yaw
    }
    this.p.ride = !this.p.ride
    if (this.p.job === 1 && this.p.courier.progress === 0) this.p.courier.streak = 0
    this.kit.releaseBike()
    this.vx = this.vz = this.lean = this.cameraFree = this.bank = this.overdrive = 0
    this.pinned = this.bars = 0
    this.braking = false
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
    this.patrol.dismiss()
    p.escort = id
    p.course = 0
    if (p.berth === 1 && dist(berth, p) < dist(sites[this.goal()], p)) p.course = 9
    p.van = [pt(p.x, p.z)]
    this.waiting = false
    p.target = this.goal()
    this.grace = 3
    if (id === 0) {
      this.inform({ message: script['lada-lead'], fx: 'select' })
      return
    }
    this.inform(
      report(
        ['Лада', 'Майя', 'Егор'][id] + ' · Мы за тобой. Ищи зелёный крест.',
        ['Lada', 'Maya', 'Egor'][id] + ' · Wir folgen dir. Zum grünen Kreuz.',
        ['Lada', 'Maya', 'Egor'][id] + ' · Right behind you. Look for a green cross.',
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
    this.patrol.dismiss()
    const group = p.escort
    p.landing = landed(p, group, dock ? 2 : id === 4 ? 1 : 0)
    p.saved |= 1 << p.escort
    this.gain(240, 150)
    p.escort = -1
    p.van = []
    this.waiting = false
    p.integrity = 100
    p.target = this.goal()
    if (id === 3 && p.saved === 1 && !p.radio.vera) {
      this.inform({ message: script['cue-lada'], fx: 'coin' })
      return
    }
    this.inform(
      report(
        [
          'Лада · Все одиннадцать. Слышишь? Опять стучат.',
          'Майя · Четырнадцать. Весь театр в сборе!',
          'Егор · Семнадцать. Теперь можно спать.',
        ][group],
        [
          'Lada · Alle elf. Hörst du? Es klopft wieder.',
          'Maya · Vierzehn. Die ganze Truppe ist da!',
          'Egor · Siebzehn. Endlich schlafen.',
        ][group],
        [
          'Lada · All eleven. Hear that? More tapping.',
          'Maya · Fourteen. The whole cast made it!',
          'Egor · Seventeen. Now we can sleep.',
        ][group]
      )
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
    return (
      deliverySeconds[job] +
      (bit(this.p.favours, 1) ? 4 : 0) +
      (this.crew.relations[2] === 3 ? 8 : 0) +
      (this.p.keepsakes & 4 ? 5 : 0)
    )
  }
  delivery(job: number) {
    const p = this.p
    if (
      !Number.isInteger(job) ||
      !jobs[job] ||
      p.out >= 0 ||
      p.escort >= 0 ||
      p.job >= 0 ||
      p.train >= 0 ||
      p.below ||
      p.room ||
      this.battle.active ||
      this.loft.active
    )
      return
    this.lastDelivery = this.lastHandoff = undefined
    Object.assign(p.courier, emptyRun(this))
    p.job = job
    p.seconds = this.deliveryTime(job)
    p.moves = 0
    this.inform({ message: courierNotice(job, 'start'), fx: 'boost' })
  }
  private eligibleCompanion(id: number) {
    return (
      Number.isInteger(id) &&
      id >= 0 &&
      id < 6 &&
      this.crew.hero !== id &&
      this.crew.sleeve?.scenes[id]?.trust !== 1 &&
      !bit(this.p.memories, id)
    )
  }
  checkWalk() {
    const p = this.p
    if (p.out >= 0 && !this.eligibleCompanion(p.out)) {
      p.out = -1
      if (p.escort < 0) {
        p.van = []
        this.waiting = false
      }
      if (p.target >= 28) p.target = this.goal()
    }
  }
  private freeForWalk() {
    const p = this.p
    return (
      !p.room &&
      p.out < 0 &&
      !p.below &&
      p.escort < 0 &&
      p.job < 0 &&
      p.train < 0 &&
      !this.loft.active &&
      !this.leap.elevated &&
      !this.battle.active &&
      !this.battle.outcome
    )
  }
  canStroll(id: number) {
    return this.eligibleCompanion(id) && this.freeForWalk()
  }
  canFollowTrace(id: number) {
    return Number.isInteger(id) && id >= 0 && id < 6 && bit(this.p.memories, id) && this.freeForWalk()
  }
  followTrace(id: number) {
    if (!this.canFollowTrace(id)) return
    this.p.target = id + 28
    this.visiting = -1
    this.p.course = 0
    this.p.radio.on = false
    this.p.ride = false
    return sites[id + 28].name
  }
  stroll(id: number) {
    const p = this.p
    if (!this.canStroll(id)) return false
    this.patrol.dismiss()
    p.out = id
    p.radio.on = false
    p.ride = false
    p.van = [pt(p.x, p.z)]
    this.waiting = false
    this.partner.join(this)
    this.grace = 3
    this.inform({ message: walkLine(id, 'go'), fx: 'select' })
    return true
  }
  canAnswer(id: number) {
    const p = this.p
    return (
      p.out === id &&
      this.eligibleCompanion(id) &&
      p.escort < 0 &&
      p.job < 0 &&
      p.train < 0 &&
      !!this.tail &&
      this.nearest() === 28 + id &&
      this.range < 8
    )
  }
  duet(id: number, high: 0 | 1) {
    if (!this.canAnswer(id)) return -1
    return writeBeat(this.p, id, high)
  }
  remember(answer: number) {
    const p = this.p,
      id = p.out
    if ((answer !== 0 && answer !== 1) || !this.canAnswer(id)) return false
    p.memories |= 1 << id
    p.answers &= ~(1 << id)
    if (answer === 1) {
      p.answers |= 1 << id
      p.reserve++
    }
    this.crew.relations[id] = Math.min(3, this.crew.relations[id] + 1)
    this.gain(100, answer === 0 ? 150 : 0)
    this.abandon()
    return true
  }
  abandon() {
    this.patrol.dismiss()
    const p = this.p
    p.van = []
    p.out = -1
    if (p.escort >= 0 && p.course === 9) p.course = 0
    p.escort = -1
    p.train = -1
    if (p.job >= 0) {
      if (p.moves < 3) this.lastHandoff = undefined
      Object.assign(p.courier, emptyRun())
    }
    p.job = -1
    p.moves = 0
    p.target = this.goal()
    this.waiting = false
  }
  // A passenger can volunteer at a receiving point. Each favour applies
  // to a specific situation, even if the group came home by train.
  get pulsePeriod() {
    return (
      8 -
      this.crew.gear[1] * 0.6 -
      Number(this.crew.relations[5] === 3) * 1.5 +
      this.kit.extraPeriod -
      Number(bit(this.p.favours, 0) && this.p.escort >= 0)
    )
  }
  pulse() {
    if (this.p.room || this.battle.outcome) return
    if (this.loft.active) return this.loft.pulse(this)
    this.kit.sync(this)
    if (this.cooldown > 0 && !this.kit.second(this, night(this.p))) return
    this.cooldown = this.pulsePeriod
    relayPulse(this)
    this.scan = 0.75
    if (
      this.p.rangeLights === 1 &&
      !this.p.below &&
      !this.battle.active &&
      this.p.job < 0 &&
      this.p.escort < 0 &&
      this.p.out < 0 &&
      dist(this.p, sites[15]) <= 9
    ) {
      this.p.rangeLights = 2
      this.gain(90, 60)
      // The lamp responds from nine metres away. A taxi lead to the
      // same beacon still needs its recording picked up at the base.
      if (this.p.target === 15 && (!complete(this.p, 2) || bit(this.p.found, 15))) this.p.target = this.goal()
      this.inform(
        report(
          'Кира · Оба огня! Мама вела по ним паром домой. Поиск +10 м.',
          'Kira · Beide Lichter! So fand Mama mit der Fähre heim. Suche +10 m.',
          'Kira · Both lights! Mum used those to steer the ferry home. Scan +10 m.',
          'clear'
        )
      )
      return
    }
    const tideNo = Math.floor((this.p.clock + 12) / 24)
    if (this.p.below && this.p.sluice === 7 && this.swell > 0.58 && this.vented !== tideNo && this.inWater) {
      this.vented = tideNo
      this.airPocket = this.p.clock + 4.5
      this.inform(
        report(
          'Шлюз держит воду · 4,5 с',
          'Schleuse hält die Flut · 4,5 s',
          'Sluice holding the water · 4.5 s',
          'splash'
        )
      )
      return
    }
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
    const previousLaunch = this.kit.launch
    this.kit.tick(this, dt)
    if (
      this.visiting >= 0 &&
      (p.room ||
        p.below ||
        p.escort >= 0 ||
        p.out >= 0 ||
        p.job >= 0 ||
        p.radio.on ||
        this.loft.active ||
        this.battle.active)
    )
      this.visiting = -1
    noticeWork(this)
    stationEffects(this, dt)
    this.cooldown = Math.max(0, this.cooldown - dt)
    this.scan = Math.max(0, this.scan - dt)
    this.flash = Math.max(0, this.flash - dt)
    this.grace = Math.max(0, this.grace - dt)
    if (this.events.length && p.clock - this.events[0].time > 1.3) this.events.shift()
    if (this.battle.outcome) {
      this.bursting = false
      this.leap.start(this, dt, false)
      this.leap.end(this)
      this.battle.aftermath(this, dt)
      return
    }
    if (p.room) {
      this.patrol.dismiss()
      this.bursting = false
      roomStep(this, dt, input)
      return
    }
    if (this.loft.tick(this, dt, input)) {
      this.bursting = false
      this.damage = Math.max(0, this.damage - dt)
      this.watch(dt)
      return
    }
    this.leap.start(this, dt, !!input.jump && (!this.battle.active || this.battle.speed > 0.1))
    if (p.ride && !roomForBike(p.x, p.z, p.yaw, this.bridge)) {
      const yaw = parkAngle(this, p.yaw)
      if (yaw === undefined) this.ride()
      else p.yaw = yaw
    }
    const len = Math.hypot(input.x, input.z)
    this.sprint = input.sprint && len > 0.1 && !this.exhaustion
    // League parts only affect the city bike, never the spec motors on the grid.
    this.flyingStart = Math.max(0, this.flyingStart - dt)
    this.recharging = false
    this.straight =
      p.ride && this.tune === 2 && input.z < -0.6 && Math.abs(input.x) < 0.17 && !this.impact && this.speed > 8
        ? this.straight + dt
        : 0
    const towline = repair(p, 2) && !p.ride && !this.battle.active && (p.below || Math.abs(p.z) < 14)
    if (this.sprint && !towline && !(this.tea > 0 && !p.ride)) {
      this.stamina = Math.max(
        0,
        this.stamina - dt * (this.straight >= 1 ? 0.5 : 1) * this.kit.cost(this) * (c.purr === 1 ? 0.78 : 1)
      )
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
      if (
        this.tune === 0 &&
        this.sprint &&
        throttle > 0.6 &&
        !this.impact &&
        Math.abs(forward) < 0.8 &&
        !this.flyingStart
      ) {
        this.flyingStart = 3.5
        this.takeOff = 0.5
      }
      if (!this.sprint || this.impact || throttle <= 0 || this.tune !== 0) this.takeOff = 0
      // Rolling off the throttle carries momentum. Reverse first brakes,
      // then backs the bike out with steering reversed at the handlebar.
      const rate = !throttle ? 2.55 + 1.9 * Math.abs(steer) : target * forward < 0 ? 6.5 : this.takeOff > 0 ? 5.3 : 2.65
      this.takeOff = Math.max(0, this.takeOff - dt)
      const velocity = this.kit.coast
        ? Math.hypot(this.vx, this.vz) * Math.exp(-dt * 0.24)
        : forward + clamp((target - forward) * (1 - Math.exp(-dt * rate)), -dt * 59, dt * 85)
      if (this.tune === 1 && !this.impact && throttle < -0.32 && forward > 6 && !this.kit.coast) {
        this.stamina = Math.min(100, this.stamina + Math.max(0, forward - Math.max(6, velocity)) * 1.45)
        this.recharging = true
      }
      const turnRate = this.kit.coast ? 3.35 : 2.76 - clamp(Math.abs(velocity) / 16, 0, 1) * 0.86
      const delta = -steer * turnRate * dt * (velocity < -0.3 ? -1 : 1)
      if (steerBike(this, delta)) p.yaw += delta
      this.bars = mix(this.bars, -steer * (0.46 - 0.26 * clamp(Math.abs(velocity) / 17, 0, 1)), 1 - Math.exp(-dt * 16))
      this.braking = throttle * forward < -0.12 || Math.abs(velocity) < Math.abs(forward) - dt * 22
      this.lean = mix(this.lean, steer * clamp(velocity / 25, -0.13, 0.37), 1 - Math.exp(-dt * 7))
      const grip = 1 - Math.exp(-dt * (this.kit.coast ? 4.3 : this.sprint ? 6 : 11))
      const slip = (this.vx * Math.cos(p.yaw) - this.vz * Math.sin(p.yaw)) * (1 - grip)
      // The tyres share their grip between turning and acceleration. A
      // powered turn cannot add speed by stacking slip on the straight-line
      // limit. Preserve a little rear-wheel drift after closing the throttle.
      const cap = this.kit.coast ? velocity : Math.max(Math.abs(forward), Math.abs(target))
      const drive =
        this.kit.coast || (throttle && velocity ** 2 + slip ** 2 > cap ** 2)
          ? Math.sign(velocity) * Math.sqrt(Math.max(0, cap ** 2 - slip ** 2))
          : velocity
      this.vx = drive * Math.sin(p.yaw) + slip * Math.cos(p.yaw)
      this.vz = drive * Math.cos(p.yaw) - slip * Math.sin(p.yaw)
      this.cameraFree = Math.max(0, this.cameraFree - dt)
      if (!this.cameraFree && (Math.abs(velocity) > 0.3 || Math.abs(steer) > 0.01))
        p.bearing = turn(a, Math.PI - p.yaw, 1 - Math.exp(-dt * 10))
    } else {
      this.lean = this.bank = this.overdrive = this.takeOff = 0

      this.vx = mix(this.vx, (input.x * Math.cos(a) - input.z * Math.sin(a)) * scale, k)
      this.vz = mix(this.vz, (input.z * Math.cos(a) + input.x * Math.sin(a)) * scale, k)
    }
    const prev = pt(p.x, p.z)
    const before = Math.hypot(this.vx, this.vz)
    let yielded = false
    const free = (x: number, z: number) => {
      if (p.below) return tunnel(x, z)
      if (p.ride ? !roomForBike(x, z, p.yaw, this.bridge) : !this.leap.free(this, x, z)) return false
      if (clipsEquipment(this, x, z)) return false
      if (!this.trafficFree || this.trafficFree(x, z)) return true
      yielded = true
      return false
    }
    const steps = p.ride ? Math.max(1, Math.ceil((before * dt) / 0.18)) : 1
    for (let i = 0; i < steps; i++) {
      const x = p.x + (this.vx * dt) / steps,
        z = p.z + (this.vz * dt) / steps
      if (p.ride && free(x, z)) {
        p.x = x
        p.z = z
      } else {
        const n = p.ride && yielded ? this.trafficFree?.contact?.(x, z, p.yaw) : undefined
        if (n) {
          const inward = this.vx * n.x + this.vz * n.z
          const vx = this.vx - 1.06 * inward * n.x,
            vz = this.vz - 1.06 * inward * n.z
          const tx = p.x + (vx * dt) / steps,
            tz = p.z + (vz * dt) / steps
          if (inward < 0 && inward > -0.97 * Math.hypot(this.vx, this.vz) && free(tx, tz)) {
            p.x = tx
            p.z = tz
            this.vx = vx
            this.vz = vz
            continue
          }
        }
        if (free(x, p.z)) p.x = x
        else this.vx = 0
        if (free(p.x, z)) p.z = z
        else this.vz = 0
      }
    }
    if (p.ride) this.roll += (p.x - prev.x) * Math.sin(p.yaw) + (p.z - prev.z) * Math.cos(p.yaw)
    this.speed = dist(p, prev) / dt
    if (p.ride && yielded && before - this.speed > 2) this.braking = true
    if (!p.ride || this.speed >= 1.1 || input.z > 0.1) this.pinned = 0
    else if (input.z < -0.23 && this.speed < 0.35) this.pinned += dt
    else this.pinned = Math.max(0, this.pinned - dt * 0.4)
    this.impact = Math.max(0, this.impact - dt)
    if (p.ride && !yielded && before - Math.hypot(this.vx, this.vz) > 6 && this.impact <= 0) {
      this.overdrive = this.bank = 0
      this.impact = 0.38
      this.kit.crash()
      this.stamina = Math.max(0, this.stamina - 24)
      if (p.job >= 0) {
        p.seconds -= 1.5
        parcelImpact(p)
      }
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
    if (this.battle.outcome) return
    this.walk += this.speed * dt
    if (p.out >= 0 || p.target >= 28) this.partner.traffic(dt, yielded && this.speed < 0.4)
    if (p.escort >= 0 || p.out >= 0) this.follow(dt)
    if (p.job >= 0) {
      // Refitting interrupts a turbo run. Keep any already completed leg.
      if (p.job === 1 && p.courier.progress === 0 && this.courierKit !== this.kit.code) p.courier.streak = 0
      this.courierKit = this.kit.code
      const update = carry(this, dt, -input.z, this.kit.launch > previousLaunch)
      if (update) this.inform({ message: courierNotice(update.job, update.stage), fx: update.fx })
    }
    if (!p.below) {
      const reveal = this.scan > 0 ? this.cacheRadius : 7
      for (let i = 14; i < 19; i++) if (dist(sites[i], p) < reveal) p.known |= 1 << i
    }
    this.damage = Math.max(0, this.damage - dt)
    if (!this.damage && !this.battle.active) p.integrity = Math.min(100, p.integrity + dt * (p.escort >= 0 ? 1 : 3))
    radioTick(this, dt)
    if (p.below) this.underground(dt)
    else this.watch(dt)
  }
  private follow(dt: number) {
    const p = this.p
    let tail = this.tail
    if (dist(p, p.van[p.van.length - 1]) > 0.42) p.van.push(pt(p.x, p.z))
    if (p.van.length > 180) {
      p.van = route(tail, p, this.bridge, p.below)
      p.van.unshift(tail)
    }
    const light = !this.waiting && lightHere(p) && this.range > 2.2 ? 1.65 : 0
    if (light) remember(p, 0)
    if (p.out >= 0) return this.partner.step(this, dt, light)
    if (this.waiting) return
    const speed = this.kit.tow ? 7.7 : 4.15 + Number(this.crew.relations[1] === 3) * 0.65 + (p.ending === 0 ? 0.95 : 0)
    let step = (speed + light) * dt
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
  private watch(dt: number) {
    const { p, crew } = this
    const impact = this.patrol.step(this, dt, extra(p), night(p) > 0.56)
    if (!impact) return
    const group = impact.group
    this.flash = 0.5
    this.damage = 9
    this.grace = 1.35
    const lost = Math.round(
      (group ? 41 : p.escort < 0 && p.job < 0 ? 22 : 35) -
        (p.escort === 0 && !p.saved ? 8 : 0) -
        crew.gear[2] * 3 -
        (crew.hero === 1 ? 4 : 0)
    )
    p.integrity -= lost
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
          'Сигнал −' + lost + '. Дрон уходит.',
          'Signal −' + lost + '. Drohne zieht ab.',
          'Signal dropping by ' + lost + '. Drone pulling away.',
          'hit'
        )
      )
  }
}
